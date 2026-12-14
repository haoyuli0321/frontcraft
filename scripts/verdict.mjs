#!/usr/bin/env node
/**
 * frontcraft — mechanical handover verdict (self-check Check 16).
 *
 * Plain Node (>= 22), no dependencies. Runs the three executors
 * (or reads their saved --json output), validates the evidence,
 * and emits the verdict block with the conclusion computed from
 * the executor results — never hand-written:
 *
 *   node scripts/verdict.mjs <project-dir> <dist-dir | http(s)://url> [options]
 *
 * Options:
 *   --check-json <file>   read check.mjs --json output instead of running it
 *   --qa-json <file>      read qa.mjs --json output instead of running it
 *   --perf-json <file>    read perf.mjs --json output instead of running it
 *   --manual-pass <n,...> attest manual checks by number (1-15)
 *   --manual-fail <n,...> record manual checks as failed
 *   --na <n:reason>       attest a check not applicable, with reason
 *                         (repeatable)
 *   --rounds <n>          fix rounds used (default 1)
 *   --page <name>         page label (default: project dir name)
 *   --qa-widths <w,...>   passed to qa.mjs when running it
 *   --qa-out <dir>        passed to qa.mjs when running it
 *   --perf-runs <n>       passed to perf.mjs when running it
 *   --perf-widths <w,...> passed to perf.mjs when running it
 *   --perf-profile <p>    passed to perf.mjs when running it
 *   --json                structured verdict JSON instead of the text block
 *
 * How the conclusion is computed:
 * - Each of the 15 self-check items maps to machine evidence
 *   (named check.mjs rules, qa.mjs checks, perf.mjs budget rows)
 *   and, where the skill says manual or semi-auto, a manual
 *   remainder. The mapping table below is the whole policy.
 * - A machine FAIL or a --manual-fail makes that check FAIL and
 *   the overall verdict FAIL.
 * - A manual remainder, a WARN candidate awaiting a human read,
 *   missing executor evidence, or an integrity problem (below)
 *   makes the overall verdict INCOMPLETE — not a pass. Attesting
 *   with --manual-pass resolves a remainder and is recorded as
 *   attested, never as machine-verified.
 * - perf.mjs WARN rows are the one exception: Check 13 reports
 *   them without blocking, so they are listed and do not hold
 *   the verdict at INCOMPLETE.
 * - Integrity: executor JSON must carry generatedAt and
 *   contentHash; qa and perf hashes must match (same build); and
 *   both hashes are recomputed from the directories given here
 *   (check.mjs over its scanned source files, qa/perf over the
 *   dist tree — identical construction in all four scripts).
 *   A mismatch means the evidence describes different content
 *   than the directories named, so the verdict is INCOMPLETE
 *   until the executors are re-run. URL targets cannot be
 *   recomputed from disk; their hash covers the URL plus the
 *   fetched main document, and only the qa/perf match is checked.
 *
 * Exit codes: 0 PASS, 1 FAIL, 3 INCOMPLETE, 2 usage error.
 * Paste the text block into the handover verbatim.
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------
// The mapping: self-check item -> machine evidence + manual remainder.
// checkRules: check.mjs rule ids. qaChecks: qa.mjs check ids.
// perf: budget rows. manual: remainder a human must attest.
// ---------------------------------------------------------------------------

const ITEMS = [
  { n: 1, name: "Build + typecheck", manual: true },
  { n: 2, name: "No unfinished markers, filler, or dead links", checkRules: ["S14", "CHK2"] },
  { n: 3, name: "No fabricated content", checkRules: ["S07", "C12.3"], manual: true },
  { n: 4, name: "Contrast computed", qaChecks: ["contrast"], manualIfIndeterminate: true },
  { n: 5, name: "Primitive usage", manual: true },
  {
    n: 6, name: "Motion budgets", manual: true,
    checkRules: ["CHK6-framer", "CHK6-layout", "CHK6-duration", "CHK6-spring", "S13"],
  },
  { n: 7, name: "Arbitrary values and token discipline", checkRules: ["CHK7-colour", "CHK7-arbitrary", "DT1"] },
  {
    n: 8, name: "Anti-slop spot-checks", manual: true,
    checkRules: ["S01", "S02", "S03", "S04", "S05", "S06", "S12", "S15", "S17", "S24", "S29", "S30", "S31", "FOCUS"],
  },
  {
    n: 9, name: "Render at four widths", manual: true,
    qaChecks: ["screenshots", "overflow", "dead-controls-static", "dead-controls-probe", "forms", "tap-targets"],
    checkRules: ["S32"],
  },
  { n: 10, name: "Keyboard walk", qaChecks: ["keyboard"], manual: true },
  { n: 11, name: "Charts, numbers and KPI context", manual: true },
  { n: 12, name: "Accessibility (WCAG 2.2)", qaChecks: ["tap-targets", "contrast", "keyboard"], manual: true },
  { n: 13, name: "Performance budgets", perf: true },
  { n: 14, name: "Gate mechanism", manual: true },
  {
    n: 15, name: "Copy-lint", manual: true,
    checkRules: ["S25/C08-ban", "S25/C08-stock", "C09-cast", "C09-company", "C09-process", "C04", "S19/C05"],
  },
];

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function usageError(message) {
  console.error(`verdict.mjs: ${message}`);
  console.error(
    "usage: node scripts/verdict.mjs <project-dir> <dist-dir | url> " +
    "[--check-json f] [--qa-json f] [--perf-json f] " +
    "[--manual-pass 1,5] [--manual-fail 3] [--na \"11:no charts\"] " +
    "[--rounds n] [--page name] [--json]",
  );
  process.exit(2);
}

function parseNumberList(raw, flag) {
  const nums = raw.split(",").map((s) => Number(s.trim()));
  if (nums.some((n) => !Number.isInteger(n) || n < 1 || n > 15)) {
    usageError(`${flag} takes check numbers 1-15, got "${raw}"`);
  }
  return nums;
}

const opts = {
  projectDir: null, distTarget: null, json: false, rounds: 1, page: null,
  checkJson: null, qaJson: null, perfJson: null,
  manualPass: new Set(), manualFail: new Set(), na: new Map(),
  qaWidths: null, qaOut: null, perfRuns: null, perfWidths: null, perfProfile: null,
};
{
  const args = process.argv.slice(2);
  const valueFlags = {
    "--check-json": "checkJson", "--qa-json": "qaJson", "--perf-json": "perfJson",
    "--page": "page", "--qa-widths": "qaWidths", "--qa-out": "qaOut",
    "--perf-runs": "perfRuns", "--perf-widths": "perfWidths", "--perf-profile": "perfProfile",
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--json") opts.json = true;
    else if (a === "--help" || a === "-h") {
      console.log("usage: node scripts/verdict.mjs <project-dir> <dist-dir | url> [options] — see the header of scripts/verdict.mjs");
      process.exit(0);
    } else if (a in valueFlags) {
      if (i + 1 >= args.length) usageError(`${a} needs a value`);
      opts[valueFlags[a]] = args[++i];
    } else if (a === "--manual-pass" || a === "--manual-fail") {
      if (i + 1 >= args.length) usageError(`${a} needs a value`);
      const target = a === "--manual-pass" ? opts.manualPass : opts.manualFail;
      for (const n of parseNumberList(args[++i], a)) target.add(n);
    } else if (a === "--na") {
      if (i + 1 >= args.length) usageError("--na needs a value");
      const raw = args[++i];
      const m = raw.match(/^(\d{1,2}):(.+)$/);
      if (!m || Number(m[1]) < 1 || Number(m[1]) > 15 || m[2].trim().length < 3) {
        usageError(`--na takes "<check>:<reason>", got "${raw}"`);
      }
      opts.na.set(Number(m[1]), m[2].trim());
    } else if (a === "--rounds") {
      if (i + 1 >= args.length) usageError("--rounds needs a value");
      opts.rounds = Number(args[++i]);
      if (!Number.isInteger(opts.rounds) || opts.rounds < 1) {
        usageError(`--rounds must be a positive integer, got ${opts.rounds}`);
      }
    } else if (a.startsWith("-")) usageError(`unknown option ${a}`);
    else if (opts.projectDir === null) opts.projectDir = a;
    else if (opts.distTarget === null) opts.distTarget = a;
    else usageError(`unexpected argument ${a}`);
  }
}
if (opts.projectDir === null || opts.distTarget === null) {
  usageError("needs <project-dir> and <dist-dir | url>");
}
for (const n of opts.manualPass) {
  if (opts.manualFail.has(n) || opts.na.has(n)) {
    usageError(`check ${n} is attested more than one way`);
  }
}
for (const n of opts.manualFail) {
  if (opts.na.has(n)) usageError(`check ${n} is attested more than one way`);
}

const projectDir = path.resolve(opts.projectDir);
const distIsUrl = /^https?:\/\//.test(opts.distTarget);
const distDir = distIsUrl ? null : path.resolve(opts.distTarget);
if (!fs.existsSync(projectDir) || !fs.statSync(projectDir).isDirectory()) {
  usageError(`project directory not found: ${projectDir}`);
}
if (!distIsUrl && (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory())) {
  usageError(`dist directory not found: ${distDir}`);
}
const page = opts.page ?? path.basename(projectDir);

// ---------------------------------------------------------------------------
// Content hash recomputation (identical construction to the executors)
// ---------------------------------------------------------------------------

function hashEntries(entries) {
  const hash = createHash("sha256");
  hash.update("frontcraft-content-hash-v1\n");
  const sorted = [...entries].sort((a, b) => (a.rel < b.rel ? -1 : 1));
  for (const entry of sorted) {
    const data = fs.readFileSync(entry.full);
    hash.update(`${entry.rel}\0${data.length}\0`);
    hash.update(data);
    hash.update("\0");
  }
  return hash.digest("hex");
}

const HASH_SKIP_DIRS = new Set(["node_modules", ".git"]);
function hashTree(dir) {
  const entries = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (!HASH_SKIP_DIRS.has(entry.name)) walk(full);
      } else if (entry.isFile()) {
        entries.push({
          rel: path.relative(dir, full).split(path.sep).join("/"),
          full,
        });
      }
    }
  };
  walk(dir);
  return hashEntries(entries);
}

/** Recompute check.mjs's hash: its scanned source files. */
function hashCheckSource(srcFromJson) {
  let srcDir;
  if (typeof srcFromJson === "string" && srcFromJson) {
    srcDir = path.resolve(srcFromJson);
  } else {
    const candidate = path.join(projectDir, "src");
    srcDir = fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()
      ? candidate
      : projectDir;
  }
  const exts = new Set([".tsx", ".ts", ".jsx", ".js", ".css", ".html"]);
  const skip = new Set(["node_modules", "dist", ".git", ".next", "build", "coverage"]);
  const found = [];
  const collect = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) collect(full);
      } else if (entry.isFile() && exts.has(path.extname(entry.name))) {
        found.push(full);
      }
    }
  };
  if (fs.existsSync(srcDir)) collect(srcDir);
  const rootIndex = path.join(projectDir, "index.html");
  if (fs.existsSync(rootIndex) && !found.includes(rootIndex)) found.push(rootIndex);
  return hashEntries(found.map((full) => ({
    rel: (path.relative(projectDir, full) || path.basename(full)).split(path.sep).join("/"),
    full,
  })));
}

// ---------------------------------------------------------------------------
// Executor evidence: run or read, then validate schema and integrity
// ---------------------------------------------------------------------------

function runExecutor(script, args) {
  const result = spawnSync(process.execPath, [path.join(SCRIPTS_DIR, script), ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) return { error: `${script} could not start: ${result.error.message}` };
  let data = null;
  try {
    data = JSON.parse(result.stdout);
  } catch {
    const tail = (result.stderr || result.stdout || "").trim().split("\n").slice(-3).join(" ");
    return { error: `${script} exited ${result.status} without JSON evidence${tail ? `: ${tail}` : ""}` };
  }
  if (result.status !== 0 && result.status !== 1) {
    return { error: `${script} exited ${result.status} (runtime error)`, data };
  }
  return { data, exitCode: result.status };
}

function readExecutor(file, label) {
  let raw;
  try {
    raw = fs.readFileSync(path.resolve(file), "utf8");
  } catch (err) {
    usageError(`cannot read ${label} JSON ${file}: ${err.message}`);
  }
  try {
    return { data: JSON.parse(raw), fromFile: file };
  } catch (err) {
    return { error: `${label} JSON in ${file} does not parse: ${err.message}` };
  }
}

const integrity = [];
const executors = {};

function validateCommon(label, ev) {
  if (ev.error) {
    integrity.push(ev.error);
    return null;
  }
  const data = ev.data;
  if (!data || typeof data !== "object") {
    integrity.push(`${label} evidence is not a JSON object`);
    return null;
  }
  if (typeof data.generatedAt !== "string" || Number.isNaN(Date.parse(data.generatedAt))) {
    integrity.push(`${label} evidence has no parseable generatedAt — freshness cannot be verified`);
  } else if (Date.parse(data.generatedAt) > Date.now() + 5 * 60 * 1000) {
    integrity.push(`${label} generatedAt ${data.generatedAt} is in the future`);
  }
  if (typeof data.contentHash !== "string" || !/^[0-9a-f]{64}$/.test(data.contentHash)) {
    integrity.push(`${label} evidence has no sha256 contentHash — content cannot be verified`);
  }
  return data;
}

// check.mjs
{
  const ev = opts.checkJson
    ? readExecutor(opts.checkJson, "check.mjs")
    : runExecutor("check.mjs", [projectDir, "--json"]);
  const data = validateCommon("check.mjs", ev);
  const byId = new Map();
  if (data) {
    if (!Array.isArray(data.checks)) {
      integrity.push("check.mjs evidence has no checks array");
    } else {
      for (const c of data.checks) {
        if (c && typeof c.id === "string" && ["PASS", "WARN", "FAIL"].includes(c.status)) {
          byId.set(c.id, c);
        }
      }
      if (byId.size === 0) integrity.push("check.mjs evidence lists no usable checks");
    }
    if (typeof data.project === "string" && path.resolve(data.project) !== projectDir) {
      integrity.push(`check.mjs evidence is for ${data.project}, not ${projectDir}`);
    }
    if (/^[0-9a-f]{64}$/.test(data.contentHash ?? "")) {
      const recomputed = hashCheckSource(data.src);
      if (recomputed !== data.contentHash) {
        integrity.push(
          `check.mjs contentHash ${data.contentHash.slice(0, 12)}… does not match the source on disk ` +
          `(${recomputed.slice(0, 12)}…) — re-run check.mjs`,
        );
      }
    }
  }
  const counts = { PASS: 0, WARN: 0, FAIL: 0 };
  for (const c of byId.values()) counts[c.status]++;
  executors.check = { data, byId, counts, error: ev.error ?? null };
}

// qa.mjs
{
  const args = [opts.distTarget, "--json"];
  if (opts.qaWidths) args.push("--widths", opts.qaWidths);
  if (opts.qaOut) args.push("--out", opts.qaOut);
  const ev = opts.qaJson ? readExecutor(opts.qaJson, "qa.mjs") : runExecutor("qa.mjs", args);
  const data = validateCommon("qa.mjs", ev);
  const byId = new Map();
  if (data) {
    if (!Array.isArray(data.checks)) {
      integrity.push("qa.mjs evidence has no checks array");
    } else {
      for (const c of data.checks) {
        if (c && typeof c.id === "string" && ["PASS", "WARN", "FAIL"].includes(c.status)) {
          byId.set(c.id, c);
        }
      }
      if (byId.size === 0) integrity.push("qa.mjs evidence lists no usable checks");
    }
    if (!distIsUrl && typeof data.target === "string" && !/^https?:\/\//.test(data.target) &&
        path.resolve(data.target) !== distDir) {
      integrity.push(`qa.mjs evidence is for ${data.target}, not ${distDir}`);
    }
  }
  const counts = { PASS: 0, WARN: 0, FAIL: 0 };
  for (const c of byId.values()) counts[c.status]++;
  executors.qa = { data, byId, counts, error: ev.error ?? null };
}

// perf.mjs
{
  const args = [opts.distTarget, "--json"];
  if (opts.perfRuns) args.push("--runs", opts.perfRuns);
  if (opts.perfWidths) args.push("--widths", opts.perfWidths);
  if (opts.perfProfile) args.push("--profile", opts.perfProfile);
  const ev = opts.perfJson ? readExecutor(opts.perfJson, "perf.mjs") : runExecutor("perf.mjs", args);
  const data = validateCommon("perf.mjs", ev);
  const rows = [];
  if (data) {
    if (!data.widths || typeof data.widths !== "object") {
      integrity.push("perf.mjs evidence has no widths object");
    } else {
      for (const w of Object.values(data.widths)) {
        for (const row of w?.rows ?? []) {
          if (row && ["ok", "WARN", "FAIL", "n/a"].includes(row.status)) rows.push(row);
        }
      }
      if (rows.length === 0) integrity.push("perf.mjs evidence lists no usable budget rows");
    }
    if (!distIsUrl && typeof data.target === "string" && !/^https?:\/\//.test(data.target) &&
        path.resolve(data.target) !== distDir) {
      integrity.push(`perf.mjs evidence is for ${data.target}, not ${distDir}`);
    }
  }
  const counts = { ok: 0, WARN: 0, FAIL: 0, "n/a": 0 };
  for (const row of rows) counts[row.status]++;
  executors.perf = { data, rows, counts, error: ev.error ?? null };
}

// Cross-executor hash consistency: qa and perf must describe one build.
{
  const qaHash = executors.qa.data?.contentHash;
  const perfHash = executors.perf.data?.contentHash;
  if (/^[0-9a-f]{64}$/.test(qaHash ?? "") && /^[0-9a-f]{64}$/.test(perfHash ?? "") &&
      qaHash !== perfHash) {
    integrity.push(
      `qa.mjs contentHash ${qaHash.slice(0, 12)}… != perf.mjs contentHash ${perfHash.slice(0, 12)}… — ` +
      "the two runs describe different builds",
    );
  }
  if (!distIsUrl) {
    const recomputed = hashTree(distDir);
    for (const [label, ex] of [["qa.mjs", executors.qa], ["perf.mjs", executors.perf]]) {
      const hash = ex.data?.contentHash;
      if (/^[0-9a-f]{64}$/.test(hash ?? "") && hash !== recomputed) {
        integrity.push(
          `${label} contentHash ${hash.slice(0, 12)}… does not match the dist on disk ` +
          `(${recomputed.slice(0, 12)}…) — re-run ${label}`,
        );
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Per-check conclusion
// ---------------------------------------------------------------------------

const RANK = { PASS: 0, WARN: 1, FAIL: 2 };
function worst(statuses) {
  return statuses.reduce((a, s) => (RANK[s] > RANK[a] ? s : a), "PASS");
}

function machineEvidence(item) {
  const parts = [];
  const statuses = [];
  let missing = false;
  for (const id of item.checkRules ?? []) {
    const c = executors.check.byId.get(id);
    if (!c) { missing = true; continue; }
    statuses.push(c.status);
    if (c.status !== "PASS") {
      parts.push(`check.mjs ${id} ${c.status} (${c.findings?.length ?? 0} findings)`);
    }
  }
  for (const id of item.qaChecks ?? []) {
    const c = executors.qa.byId.get(id);
    if (!c) { missing = true; continue; }
    statuses.push(c.status);
    if (c.status !== "PASS") parts.push(`qa.mjs ${id} ${c.status}`);
  }
  if (item.perf) {
    if (executors.perf.rows.length === 0) missing = true;
    else {
      const status = executors.perf.counts.FAIL > 0 ? "FAIL"
        : executors.perf.counts.WARN > 0 ? "WARN" : "PASS";
      statuses.push(status);
      const warnRows = [...new Set(executors.perf.rows.filter((r) => r.status === "WARN").map((r) => r.label))];
      const failRows = [...new Set(executors.perf.rows.filter((r) => r.status === "FAIL").map((r) => r.label))];
      if (failRows.length) parts.push(`perf.mjs FAIL rows: ${failRows.join(", ")}`);
      if (warnRows.length) parts.push(`perf.mjs WARN rows (not blocking): ${warnRows.join(", ")}`);
    }
  }
  const hasMachine = (item.checkRules?.length ?? 0) + (item.qaChecks?.length ?? 0) + (item.perf ? 1 : 0) > 0;
  return {
    status: hasMachine && statuses.length ? worst(statuses) : null,
    missing: hasMachine && (missing || statuses.length === 0),
    parts,
  };
}

function contrastIndeterminate() {
  const c = executors.qa.byId.get("contrast");
  if (!c) return false;
  return (c.evidence ?? []).some(
    (e) => e.level === "warn" && /indeterminate/i.test(e.text ?? ""),
  );
}

const generatedAt = new Date().toISOString();
const items = ITEMS.map((item) => {
  const machine = machineEvidence(item);
  const manualRequired = !!item.manual ||
    (item.manualIfIndeterminate && contrastIndeterminate());
  const attestedPass = opts.manualPass.has(item.n);
  const attestedFail = opts.manualFail.has(item.n);
  const naReason = opts.na.get(item.n) ?? null;

  let status;
  let note = "";
  if (attestedFail) {
    status = "FAIL";
    note = "manual check recorded as failed (--manual-fail)";
  } else if (machine.status === "FAIL") {
    status = "FAIL";
    note = machine.parts.join("; ");
  } else if (naReason !== null) {
    status = "N/A";
    note = `attested not applicable: ${naReason}`;
    if (machine.parts.length) note += `; machine: ${machine.parts.join("; ")}`;
  } else if (machine.missing) {
    status = "PENDING";
    note = "executor evidence missing or unusable — cannot verify";
  } else if (manualRequired && !attestedPass) {
    status = "PENDING";
    note = machine.parts.length
      ? `${machine.parts.join("; ")}; manual remainder pending attestation`
      : "manual check pending attestation";
  } else if (machine.status === "WARN" && !item.perf && !attestedPass) {
    status = "PENDING";
    note = `${machine.parts.join("; ")}; WARN candidates need a human read`;
  } else {
    status = "PASS";
    const bits = [];
    if (machine.status) bits.push(`machine ${machine.status}`);
    if (machine.parts.length) bits.push(machine.parts.join("; "));
    if (attestedPass) bits.push("manual remainder attested (--manual-pass), not machine-verified");
    if (!machine.status && attestedPass) bits.push("attested, not machine-verified");
    note = bits.join("; ");
  }
  return {
    n: item.n,
    name: item.name,
    status,
    machineStatus: machine.status,
    manualRequired,
    attested: attestedPass ? "pass" : attestedFail ? "fail" : naReason !== null ? "na" : null,
    note,
  };
});

const overall = items.some((i) => i.status === "FAIL")
  ? "FAIL"
  : items.some((i) => i.status === "PENDING") || integrity.length > 0
    ? "INCOMPLETE"
    : "PASS";

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

function executorLine(label, ex, countText) {
  if (!ex.data) return `  ${label.padEnd(11)} NO EVIDENCE${ex.error ? ` — ${ex.error}` : ""}`;
  const hash = /^[0-9a-f]{64}$/.test(ex.data.contentHash ?? "")
    ? `${ex.data.contentHash.slice(0, 12)}…`
    : "(none)";
  return `  ${label.padEnd(11)} ${countText} · hash ${hash} · ${ex.data.generatedAt ?? "(no timestamp)"}`;
}

if (opts.json) {
  console.log(JSON.stringify({
    generatedAt,
    page,
    projectDir,
    distTarget: opts.distTarget,
    rounds: opts.rounds,
    overall,
    integrity,
    executors: {
      check: {
        generatedAt: executors.check.data?.generatedAt ?? null,
        contentHash: executors.check.data?.contentHash ?? null,
        contentHashScope: executors.check.data?.contentHashScope ?? null,
        counts: executors.check.counts,
        error: executors.check.error,
      },
      qa: {
        generatedAt: executors.qa.data?.generatedAt ?? null,
        contentHash: executors.qa.data?.contentHash ?? null,
        contentHashScope: executors.qa.data?.contentHashScope ?? null,
        counts: executors.qa.counts,
        error: executors.qa.error,
      },
      perf: {
        generatedAt: executors.perf.data?.generatedAt ?? null,
        contentHash: executors.perf.data?.contentHash ?? null,
        contentHashScope: executors.perf.data?.contentHashScope ?? null,
        counts: executors.perf.counts,
        error: executors.perf.error,
      },
    },
    checks: items,
  }, null, 2));
} else {
  const date = generatedAt.slice(0, 10);
  console.log(`HANDOVER VERDICT — ${page} — ${date} · Fix rounds: ${opts.rounds}/3`);
  console.log("Executors (mechanical, scripts/verdict.mjs):");
  console.log(executorLine("check.mjs", executors.check,
    `${executors.check.counts.PASS} pass / ${executors.check.counts.WARN} warn / ${executors.check.counts.FAIL} fail`));
  console.log(executorLine("qa.mjs", executors.qa,
    `${executors.qa.counts.PASS} pass / ${executors.qa.counts.WARN} warn / ${executors.qa.counts.FAIL} fail`));
  console.log(executorLine("perf.mjs", executors.perf,
    `${executors.perf.counts.ok} ok / ${executors.perf.counts.WARN} warn / ${executors.perf.counts.FAIL} fail rows`));
  if (integrity.length === 0) {
    console.log("Integrity: OK — timestamps and content hashes verified against the directories above");
  } else {
    console.log("Integrity: PROBLEMS —");
    for (const problem of integrity) console.log(`  - ${problem}`);
  }
  for (const item of items) {
    console.log(`${item.n} ${item.name}: ${item.status}${item.note ? ` — ${item.note}` : ""}`);
  }
  const pending = items.filter((i) => i.status === "PENDING").map((i) => i.n);
  const failed = items.filter((i) => i.status === "FAIL").map((i) => i.n);
  if (overall === "PASS") {
    console.log("VERDICT: PASS — every machine check passed and every manual remainder is attested above");
  } else if (overall === "FAIL") {
    console.log(`VERDICT: FAIL — check(s) ${failed.join(", ")} failed`);
  } else {
    const reasons = [];
    if (pending.length) reasons.push(`check(s) ${pending.join(", ")} pending manual attestation or evidence`);
    if (integrity.length) reasons.push(`${integrity.length} integrity problem(s) above`);
    console.log(`VERDICT: INCOMPLETE — ${reasons.join("; ")}; no hand-written pass`);
  }
}

process.exit(overall === "PASS" ? 0 : overall === "FAIL" ? 1 : 3);
