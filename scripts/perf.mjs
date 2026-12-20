#!/usr/bin/env node
/**
 * frontcraft — performance budget harness (Check 13 measurement).
 *
 * Plain Node (>= 22, for the global WebSocket), no dependencies.
 * Drives a headless Chromium over CDP — the same browser the
 * screenshot checks use — injects buffered PerformanceObservers
 * before navigation, and evaluates the page against the budget
 * table in skills/self-check/SKILL.md Check 13.
 *
 *   node scripts/perf.mjs <dist-dir | http(s)://url> [options]
 *
 * Options:
 *   --profile local|mobile   local: no throttling (regression profile).
 *                            mobile: CDP Slow 4G + 4x CPU throttling.
 *                            A lab profile, not a Lighthouse score:
 *                            live CDP throttling and Lighthouse's
 *                            simulated (Lantern) throttling produce
 *                            different numbers; do not compare them.
 *   --runs <n>               timing runs per width (default 3, median).
 *   --widths <w,w>           viewport widths (default 1440,390).
 *   --json                   machine-readable report on stdout.
 *
 * Browser discovery: $CHROME, else the Playwright browser cache
 * (the Playwright browser cache, headless shell preferred), else common
 * system paths. Exit 1 when any budget row FAILs, 0 otherwise
 * (WARN rows are reported and do not fail the run).
 *
 * Method notes (why the numbers mean what they mean):
 * - Observers are injected before navigation with buffered: true,
 *   so paint/LCP/layout-shift/longtask entries recorded before
 *   page script runs are not lost. Nothing is added to the page
 *   being measured beyond the observers.
 * - CLS uses session windows (shifts grouped with <1s gaps, each
 *   window capped at 5s; the largest window sum is the score).
 *   Summing every shift over the page lifetime overstates CLS.
 * - Transfer and request counts come from CDP Network events
 *   (encodedDataLength), not Resource Timing, whose sizes read 0
 *   cross-origin without Timing-Allow-Origin. A local dist dir is
 *   served with gzip on text types so transfer is the wire size;
 *   JS/CSS "parsed" sizes are decoded sizes from Resource Timing.
 * - Blocking time is a lab approximation: sum of (duration - 50ms)
 *   over long tasks in the settle window. It is not Lighthouse TBT.
 * - Runs are sequential, fresh target per run, cache disabled.
 *   Parallel runs on one machine contaminate CPU-sensitive
 *   metrics; medians hide nothing — raw runs print beside them.
 * - Verifiable output: the report carries generatedAt, verdict,
 *   and contentHash — a deterministic sha256 over the dist tree
 *   (sorted relative paths + bytes, the same construction qa.mjs
 *   uses over dist and check.mjs over scanned source, so qa and
 *   perf hashes must match for one build). For a URL target the
 *   hash covers the URL plus the fetched main document; when that
 *   fetch fails it covers the URL descriptor alone and the scope
 *   field says so. scripts/verdict.mjs recomputes and cross-checks
 *   these.
 */

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";

// Budget table: skills/self-check/SKILL.md Check 13. Keep in sync.
const BUDGETS = [
  // key, label, warnAbove, failAbove, unit, digits
  ["transferKiB", "Transfer (text gzipped + images)", 1500, 3000, "KiB", 0],
  ["imagesKiB", "Images total", 1200, 2400, "KiB", 0],
  ["largestImageKiB", "Largest single image", 350, 700, "KiB", 0],
  ["jsParsedKiB", "JS parsed", 450, 900, "KiB", 0],
  ["cssKiB", "CSS", 120, 250, "KiB", 0],
  ["requests", "Requests", 60, 110, "", 0],
  ["fontFiles", "Font files", 4, 6, "", 0],
  ["fontKiB", "Font bytes", 160, 320, "KiB", 0],
  ["cls", "CLS (median)", 0.1, 0.25, "", 3],
  ["fcpS", "FCP (median)", 2.5, 4.5, "s", 2],
  ["lcpS", "LCP (median)", 4.5, 8, "s", 2],
  ["longTasks", "Long tasks (median)", 8, 20, "", 0],
  ["blockingS", "Blocking time, lab approx (median)", 1.5, 4, "s", 2],
  ["webglCreated", "WebGL contexts created", null, 24, "", 0],
  ["oversizedImages", "Oversized images (>2.2x shown width)", 0, 3, "", 0],
  ["imgNoSize", "<img> without width/height", 0, 3, "", 0],
  ["imgNotLazy", "<img> below fold, not lazy", 0, 3, "", 0],
];

const OBSERVER = `
window.__perf = { fcp: null, lcp: null, lcpEl: null, shifts: [], longtasks: [], webglCreated: 0 };
try {
  new PerformanceObserver((l) => {
    for (const e of l.getEntries())
      if (e.name === 'first-contentful-paint') window.__perf.fcp = e.startTime;
  }).observe({ type: 'paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      window.__perf.lcp = e.startTime;
      window.__perf.lcpEl = e.element
        ? e.element.tagName + (e.element.className ? '.' + String(e.element.className).split(' ')[0] : '')
        : (e.url || null);
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries())
      if (!e.hadRecentInput) window.__perf.shifts.push({ t: e.startTime, v: e.value });
  }).observe({ type: 'layout-shift', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__perf.longtasks.push({ t: e.startTime, d: e.duration });
  }).observe({ type: 'longtask', buffered: true });
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    if (/webgl/i.test(type)) window.__perf.webglCreated++;
    return orig.call(this, type, ...rest);
  };
} catch (e) { window.__perf.error = String(e); }
`;

function parseArgs(argv) {
  const opts = { profile: "local", runs: 3, widths: [1440, 390], json: false, target: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--profile") opts.profile = argv[++i];
    else if (a === "--runs") opts.runs = Number(argv[++i]);
    else if (a === "--widths") opts.widths = argv[++i].split(",").map(Number);
    else if (a === "--json") opts.json = true;
    else if (!a.startsWith("--")) opts.target = a;
    else throw new Error(`unknown option ${a}`);
  }
  if (!opts.target) throw new Error("usage: node scripts/perf.mjs <dist-dir | url> [--profile local|mobile] [--runs 3] [--widths 1440,390] [--json]");
  if (!["local", "mobile"].includes(opts.profile)) throw new Error(`--profile must be local or mobile, got ${opts.profile}`);
  return opts;
}

function findChrome() {
  if (process.env.CHROME && fs.existsSync(process.env.CHROME)) return process.env.CHROME;
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (fs.existsSync(cache)) {
    const dirs = fs.readdirSync(cache).sort().reverse();
    for (const d of dirs) {
      for (const rel of [
        "chrome-headless-shell-linux64/chrome-headless-shell",
        "chrome-linux/chrome",
        "chrome-linux64/chrome",
      ]) {
        const p = path.join(cache, d, rel);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  for (const p of ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"]) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("no Chromium found: set $CHROME to a chrome/headless-shell binary");
}

const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".gif": "image/gif", ".woff2": "font/woff2",
  ".woff": "font/woff", ".json": "application/json", ".ico": "image/x-icon",
};
const GZIP_TYPES = new Set(["text/html", "text/javascript", "text/css", "image/svg+xml", "application/json"]);

function serveDir(dir) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p === "/") p = "/index.html";
    const file = path.join(dir, p);
    if (!file.startsWith(path.resolve(dir))) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) {
        // SPA fallback: unknown paths serve index.html.
        fs.readFile(path.join(dir, "index.html"), (e2, index) => {
          if (e2) { res.writeHead(404); res.end(); return; }
          send(req, res, index, "text/html");
        });
        return;
      }
      send(req, res, data, MIME[path.extname(file)] || "application/octet-stream");
    });
  });
  function send(req, res, data, type) {
    if (GZIP_TYPES.has(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) {
      const gz = zlib.gzipSync(data);
      res.writeHead(200, { "content-type": type, "content-encoding": "gzip", "content-length": gz.length });
      res.end(gz);
    } else {
      res.writeHead(200, { "content-type": type, "content-length": data.length });
      res.end(data);
    }
  }
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` })));
}

async function launchChrome(chrome) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "frontcraft-perf-"));
  const proc = spawn(chrome, [
    "--headless", "--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage",
    "--remote-debugging-port=0", `--user-data-dir=${userDataDir}`, "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const portFile = path.join(userDataDir, "DevToolsActivePort");
  for (let i = 0; i < 150; i++) {
    if (fs.existsSync(portFile)) {
      const [port, wsPath] = fs.readFileSync(portFile, "utf8").trim().split("\n");
      return { proc, userDataDir, wsUrl: `ws://127.0.0.1:${port}${wsPath}` };
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  await closeChrome(null, proc, userDataDir);
  throw new Error("Chromium did not start (no DevToolsActivePort)");
}

async function closeChrome(ws, proc, userDataDir) {
  try { ws?.close(); } catch {}
  if (proc && proc.exitCode === null && proc.signalCode === null) {
    const exited = new Promise((res) => proc.once("exit", res));
    proc.kill();
    await Promise.race([exited, new Promise((r) => setTimeout(r, 3000))]);
    if (proc.exitCode === null && proc.signalCode === null) {
      try { proc.kill("SIGKILL"); } catch {}
      await Promise.race([exited, new Promise((r) => setTimeout(r, 1000))]);
    }
  }
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  } catch {}
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      } else if (msg.method) {
        for (const fn of this.listeners.get(msg.method) || []) fn(msg.params, msg.sessionId);
      }
    });
  }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
}

const HEIGHTS = { 1440: 900, 1024: 768, 768: 1024, 390: 844, 320: 700 };

async function measureOnce(cdp, url, width, profile) {
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const S = (m, p) => cdp.send(m, p, sessionId);
  const responses = new Map();
  const net = { requests: 0, transfer: 0, images: 0, largestImage: 0, fontFiles: 0, fontBytes: 0 };
  cdp.on("Network.responseReceived", (p, sid) => {
    if (sid === sessionId) responses.set(p.requestId, { mime: p.response.mimeType, type: p.type });
  });
  cdp.on("Network.loadingFinished", (p, sid) => {
    if (sid !== sessionId) return;
    const bytes = p.encodedDataLength || 0;
    net.requests++; net.transfer += bytes;
    const r = responses.get(p.requestId);
    if (r && (r.type === "Image" || r.mime.startsWith("image/"))) {
      net.images += bytes; net.largestImage = Math.max(net.largestImage, bytes);
    }
    if (r && (r.type === "Font" || r.mime.startsWith("font/"))) {
      net.fontFiles++; net.fontBytes += bytes;
    }
  });
  try {
    await S("Page.enable"); await S("Network.enable"); await S("Runtime.enable");
    await S("Network.setCacheDisabled", { cacheDisabled: true });
    await S("Emulation.setDeviceMetricsOverride", {
      width, height: HEIGHTS[width] || 900, deviceScaleFactor: 1, mobile: width < 600,
    });
    if (profile === "mobile") {
      // Lighthouse DevTools Slow 4G live preset + 4x CPU. Lab profile,
      // not a Lighthouse-equivalent score (see header).
      await S("Network.emulateNetworkConditions", {
        offline: false, latency: 562.5,
        downloadThroughput: (1474.56 * 1024) / 8,
        uploadThroughput: (675 * 1024) / 8,
      });
      await S("Emulation.setCPUThrottlingRate", { rate: 4 });
    }
    await S("Page.addScriptToEvaluateOnNewDocument", { source: OBSERVER });
    const loaded = new Promise((res) =>
      cdp.on("Page.loadEventFired", (p, sid) => { if (sid === sessionId) res(); }));
    await S("Page.navigate", { url });
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 30000))]);
    // Settle window: late shifts, long tasks and lazy media land here.
    await new Promise((r) => setTimeout(r, 2500));
    const { result } = await S("Runtime.evaluate", {
      expression: `JSON.stringify({
        perf: window.__perf,
        resources: performance.getEntriesByType('resource').map(r => ({
          name: r.name, initiatorType: r.initiatorType,
          decoded: r.decodedBodySize, transfer: r.transferSize,
        })),
        imgs: [...document.images].map(i => ({
          naturalWidth: i.naturalWidth,
          renderedWidth: i.getBoundingClientRect().width,
          loading: i.loading,
          hasSize: i.hasAttribute('width') && i.hasAttribute('height'),
          belowFold: i.getBoundingClientRect().top + scrollY > innerHeight,
        })),
      })`,
      returnByValue: true,
    });
    const data = JSON.parse(result.value);
    let cls = 0, winStart = null, winSum = 0, lastT = null;
    for (const s of data.perf.shifts) {
      if (winStart === null || s.t - lastT >= 1000 || s.t - winStart >= 5000) {
        winStart = s.t; winSum = 0;
      }
      winSum += s.v; lastT = s.t; cls = Math.max(cls, winSum);
    }
    const jsParsed = data.resources
      .filter((r) => r.initiatorType === "script" || /\.m?js($|\?)/.test(r.name))
      .reduce((a, r) => a + r.decoded, 0);
    const css = data.resources
      .filter((r) => r.initiatorType === "css" || r.initiatorType === "link" && /\.css($|\?)/.test(r.name))
      .reduce((a, r) => a + r.decoded, 0);
    return {
      fcpS: data.perf.fcp == null ? null : data.perf.fcp / 1000,
      lcpS: data.perf.lcp == null ? null : data.perf.lcp / 1000,
      lcpEl: data.perf.lcpEl,
      cls,
      longTasks: data.perf.longtasks.length,
      blockingS: data.perf.longtasks.reduce((a, t) => a + Math.max(0, t.d - 50), 0) / 1000,
      requests: net.requests,
      transferKiB: net.transfer / 1024,
      imagesKiB: net.images / 1024,
      largestImageKiB: net.largestImage / 1024,
      jsParsedKiB: jsParsed / 1024,
      cssKiB: css / 1024,
      fontFiles: net.fontFiles,
      fontKiB: net.fontBytes / 1024,
      webglCreated: data.perf.webglCreated,
      oversizedImages: data.imgs.filter((i) => i.renderedWidth > 0 && i.naturalWidth > 2.2 * i.renderedWidth).length,
      imgNoSize: data.imgs.filter((i) => !i.hasSize).length,
      imgNotLazy: data.imgs.filter((i) => i.belowFold && i.loading !== "lazy").length,
    };
  } finally {
    await cdp.send("Target.closeTarget", { targetId }).catch(() => {});
  }
}

// Content hash: deterministic sha256 over a directory tree (sorted
// relative POSIX paths + bytes), identical construction to
// check.mjs/qa.mjs so verdict.mjs can recompute and cross-check.
const HASH_SKIP_DIRS = new Set(["node_modules", ".git"]);
function hashTree(dir) {
  const entries = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!HASH_SKIP_DIRS.has(entry.name)) walk(full);
      } else if (entry.isFile()) entries.push(full);
    }
  };
  walk(dir);
  entries.sort();
  const hash = createHash("sha256");
  hash.update("frontcraft-content-hash-v1\n");
  for (const full of entries) {
    const rel = path.relative(dir, full).split(path.sep).join("/");
    const data = fs.readFileSync(full);
    hash.update(`${rel}\0${data.length}\0`);
    hash.update(data);
    hash.update("\0");
  }
  return { contentHash: hash.digest("hex"), files: entries.length };
}

async function hashTarget(target) {
  if (!/^https?:\/\//.test(target)) {
    const { contentHash, files } = hashTree(path.resolve(target));
    return { contentHash, contentHashScope: `dist tree (${files} files)` };
  }
  // URL target: hash the URL plus the fetched main document.
  // Subresources are not hashed, which the scope field states.
  try {
    const res = await fetch(target, {
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });
    const body = Buffer.from(await res.arrayBuffer());
    const hash = createHash("sha256");
    hash.update("frontcraft-content-hash-v1\n");
    hash.update(`url\0${target}\0${body.length}\0`);
    hash.update(body);
    hash.update("\0");
    return {
      contentHash: hash.digest("hex"),
      contentHashScope: "URL + fetched main document (subresources not hashed)",
    };
  } catch (err) {
    const hash = createHash("sha256");
    hash.update("frontcraft-content-hash-v1\n");
    hash.update(`url-descriptor\0${target}\0`);
    return {
      contentHash: hash.digest("hex"),
      contentHashScope:
        `URL descriptor only — main document fetch failed (${err.message}); ` +
        "hash proves the target string, not its content",
    };
  }
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  let server = null;
  let url = opts.target;
  if (!/^https?:\/\//.test(opts.target)) {
    if (!fs.existsSync(path.join(opts.target, "index.html")))
      throw new Error(`${opts.target} has no index.html — pass a built dist dir or a URL`);
    ({ server, url } = await serveDir(path.resolve(opts.target)));
  }
  const { contentHash, contentHashScope } = await hashTarget(opts.target);
  const chrome = findChrome();
  const { proc, userDataDir, wsUrl } = await launchChrome(chrome);
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener("open", res); ws.addEventListener("error", rej); });
  const cdp = new CDP(ws);
  const report = {
    generatedAt: new Date().toISOString(),
    contentHash,
    contentHashScope,
    target: opts.target, url, profile: opts.profile, widths: {},
  };
  let anyFail = false;
  try {
    for (const width of opts.widths) {
      const runs = [];
      for (let i = 0; i < opts.runs; i++) runs.push(await measureOnce(cdp, url, width, opts.profile));
      const medians = {};
      for (const [key] of BUDGETS) {
        const vals = runs.map((r) => r[key]).filter((v) => v != null);
        medians[key] = vals.length ? median(vals) : null;
      }
      const rows = BUDGETS.map(([key, label, warn, fail, unit, digits]) => {
        const value = medians[key];
        const status = value == null ? "n/a"
          : fail != null && value > fail ? "FAIL"
          : warn != null && value > warn ? "WARN" : "ok";
        if (status === "FAIL") anyFail = true;
        return { key, label, value, warn, fail, unit, digits, status };
      });
      report.widths[width] = { runs, medians, rows, lcpEl: runs[0].lcpEl };
    }
  } finally {
    await closeChrome(ws, proc, userDataDir);
    if (server) server.close();
  }
  report.generatedAt = new Date().toISOString();
  report.verdict = anyFail ? "FAIL" : "PASS";
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`perf: ${opts.target} (profile ${opts.profile}, median of ${opts.runs})`);
    console.log(`  time: ${report.generatedAt}  content hash: ${contentHash.slice(0, 12)}… (${contentHashScope})`);
    for (const width of opts.widths) {
      const w = report.widths[width];
      console.log(`\n  width ${width}px  LCP element: ${w.lcpEl ?? "n/a"}`);
      for (const row of w.rows) {
        const v = row.value == null ? "n/a" : row.value.toFixed(row.digits) + (row.unit ? " " + row.unit : "");
        const limits = `warn > ${row.warn ?? "—"}${row.unit ? " " + row.unit : ""}, fail > ${row.fail ?? "—"}${row.unit ? " " + row.unit : ""}`;
        console.log(`    ${row.status.padEnd(4)} ${row.label.padEnd(42)} ${v.padStart(12)}   (${limits})`);
      }
      const raw = w.runs.map((r) => `FCP ${r.fcpS?.toFixed(2)}s LCP ${r.lcpS?.toFixed(2)}s CLS ${r.cls.toFixed(3)}`).join(" | ");
      console.log(`    raw runs: ${raw}`);
    }
    console.log(anyFail ? "\nperf: FAIL — budget rows above fail Check 13" : "\nperf: PASS — no FAIL rows (WARN rows reported, not blocking)");
  }
  process.exit(anyFail ? 1 : 0);
}

main().catch((err) => { console.error(`perf: ${err.message}`); process.exit(2); });
