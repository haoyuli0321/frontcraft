#!/usr/bin/env node
/**
 * frontcraft — source checker (the greppable half of the self-check).
 *
 * Plain Node (>= 22), no dependencies. Run against a built page's
 * project directory:
 *
 *   node scripts/check.mjs <project-dir> [--json] [--src <dir>]
 *
 * Scans the project's source (default <project-dir>/src when it
 * exists, else the project dir; --src overrides) for
 * .tsx/.ts/.jsx/.js/.css/.html, skipping node_modules and dist.
 * The project-root index.html is always included when present, and
 * package.json plus the CSS entry are read to detect the Tailwind
 * major version (rules/design-tokens.md section 1).
 *
 * What this consolidates: the Detect greps scattered through
 * rules/anti-slop.md, the copy lists in rules/copy.md (C04, C08,
 * C09, C12.3, C14), and the grep-based parts of
 * skills/self-check/SKILL.md Checks 2, 3, 6, 7, 8 and 15. One run
 * replaces roughly thirty hand-run grep snippets, with the same
 * thresholds and the exceptions those files record.
 *
 * Two kinds of check:
 *
 * - auto: the pattern is decidable from source alone. A match is a
 *   FAIL with file:line evidence. Copy checks (ban words, stock
 *   lines, default cast and companies, process talk, filler copy,
 *   emoji) run over the copy surface only — string literals and
 *   JSX/HTML text — so identifiers and comments do not trip them.
 *   Unfinished markers are the one exception: they are scanned in
 *   comments too, because a marker in a comment is still unfinished.
 * - semi-auto: a candidate finder. The pattern needs a human to
 *   confirm (nested cards, card grids, shadowed resting cards,
 *   repeated calls to action, round unsourced stats, section
 *   grounds, carousel autoplay). Matches are WARN and never fail
 *   the run; read each candidate and judge it against the rule.
 *
 * Limits, stated plainly: this is a source scan, not a render. It
 * cannot see contrast, layout at a width, keyboard order, or
 * whether a heading hierarchy works — Checks 4, 9 and 10 stay
 * manual, and scripts/perf.mjs owns Check 13. Class strings built
 * by concatenation, labels assembled from fragments, and copy held
 * in a CMS or a JSON file are invisible here. Counts are per
 * project, not per rendered page: a multi-page project should be
 * checked per page directory, or the per-page caps (S04, C12.3)
 * will read high. A PASS means "none of the greppable patterns
 * matched", not "the page is done".
 *
 * Exit codes: 0 when no auto check FAILs (WARNs allowed), 1 on any
 * FAIL, 2 on a usage or runtime error. --json prints the same
 * result as structured JSON for tooling.
 *
 * Verifiable output: both modes carry generatedAt (ISO timestamp of
 * the run) and contentHash — a deterministic sha256 over exactly
 * the files scanned (sorted project-relative paths + bytes; see
 * contentHashOfFiles). scripts/verdict.mjs recomputes it to prove
 * a pasted verdict describes the source on disk, not an older edit.
 * qa.mjs and perf.mjs use the same hash construction over the dist
 * tree, so their hashes must match each other for one build.
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

// ---------------------------------------------------------------------------
// Copy lists — exact lists from rules/copy.md. Keep in sync with that file;
// do not edit a list here without editing copy.md first.
// ---------------------------------------------------------------------------

// C08 ban words (47).
const BAN_WORDS = [
  "delve", "tapestry", "testament to", "realm", "embark", "beacon",
  "multifaceted", "paradigm", "myriad", "plethora", "meticulous",
  "intricate", "interplay", "garner", "boasts", "elevate", "unlock",
  "unleash", "empower", "harness", "supercharge", "turbocharge",
  "seamless", "effortless", "cutting-edge", "revolutionary",
  "transformative", "holistic", "next-level", "next-generation",
  "world-class", "best-in-class", "game-changer", "game-changing",
  "state-of-the-art", "bespoke", "synergy", "leverage", "reimagine",
  "powerful", "robust", "nestled", "unparalleled", "unrivalled",
  "industry-leading", "mission-critical", "future-proof",
];

// C08 literal-use exceptions: the word stays when the collocation is
// the literal thing (a climbing harness, a seamless knit, ...).
// Matched against a window of copy around the hit, lower-cased.
const BAN_LITERAL_USES = [
  /\b(climbing|safety) harness\b/,
  /\bseamless (knit|seam|weld|join)\b/,
  /\bbespoke (tailoring|tailor|suit|shirt)\b/,
  /\bbespoke (sans|serif|mono)\b/, // a font family name, not copy
  /\bgame'?s realm\b/,
];

// C08 stock lines (18), in the regex form copy.md's Detect grep uses.
const STOCK_LINES = [
  /in today'?s fast-paced world/i,
  /unlock the power of/i,
  /the future of .{1,60}? is here/i,
  /say goodbye to/i,
  /whether you'?re .{1,60}? or\b/i,
  /join thousands of/i,
  /trusted by teams worldwide/i,
  /imagine a world where/i,
  /ready to transform your/i,
  /look no further/i,
  /one-stop shop/i,
  /\bmade simple\b/i,
  /at your fingertips/i,
  /in just a few clicks/i,
  /it'?s not just a\b/i,
  /not only .{1,60}? but also/i,
  /here'?s the thing/i,
  /let that sink in/i,
];

// C09 default cast. copy.md counts 17 names (Daniel and Amara share
// the surname Okafor); its Detect grep lists the 16 patterns below,
// and this checker follows the grep — a bare "Daniel" is a common
// name in real data and is not flagged on its own.
const DEFAULT_CAST = [
  "Priya", "Okafor", "Marcus", "Dana", "Aisha", "Lena M.", "Tomas",
  "Nora", "Maya", "Mara", "Theo", "Isla", "Ines", "Jess", "Sarah J.",
  "Elara",
];

// C09 default companies (11).
const DEFAULT_COMPANIES = [
  "Fieldnote", "Kestrel", "Halcyon", "Brightloop", "Acme", "Northwind",
  "Lumen", "Nimbus", "Apex", "Zenith", "Vertex",
];

// C09 process talk.
const PROCESS_TALK = [
  /this section shows/i,
  /below, you'?ll find/i,
  /here are [0-9]+ reasons/i,
  /we'?ve added/i,
];

// C04 banned button labels, as the full label text.
const BANNED_LABELS = new Set([
  "learn more", "read more", "discover", "explore", "more",
  "click here", "ok!", "let's go!", "let’s go!",
]);

// K10/K11 Chinese copy lists — exact lists from rules/cjk.md. Keep
// in sync with that file; do not edit a list here without editing
// cjk.md first. Matching is by substring (Chinese has no word
// boundaries); tier-2 hits inside a tier-1 span are suppressed.
const CJK_BAN_TIER1 = [
  "赋能", "一站式", "极致", "重新定义", "生态闭环", "颠覆", "引领",
  "匠心", "沉浸式", "全场景", "多维度", "抓手", "打法", "组合拳",
  "护城河", "颗粒度", "流量池", "品效合一", "降本增效", "重磅",
  "震撼", "惊艳", "破圈", "种草", "保姆级", "干货", "未来已来",
  "开启新篇章", "砥砺前行", "不忘初心", "臻选", "尊享", "卓越",
  "非凡", "黑科技", "神器", "遥遥领先", "yyds", "绝绝子",
];
const CJK_BAN_TIER2 = [
  "打造", "助力", "闭环", "调性", "对齐", "触达", "场景化", "智能化",
  "数字化", "全链路", "私域", "心智", "天花板", "旗舰", "标杆",
  "奢华", "高级感", "氛围感", "仪式感", "松弛感", "宝藏", "颜值",
  "丝滑",
];
const CJK_STOCK_LINES = [
  /不(?:仅|只是)[^。]{1,30}(?:更|而是|而且)/,
  /无论你(?:是|在)/,
  /告别[^，。]{1,20}拥抱/,
  /为[^，。]{1,12}而生/,
  /在[^，。]{1,16}的今天/,
  /随着[^，。]{1,16}的发展/,
  /不二之选/,
  /您身边的[^，。]{1,10}专家/,
  /专注[^，。]{1,16}只为/,
  /触手可及/,
  /(?:一键|轻松)搞定/,
  /开启[^，。]{1,12}新时代/,
  /值得信赖/,
  /全新升级/,
];
const CJK_BANNED_LABELS = new Set([
  "了解更多", "查看更多", "了解详情", "点击这里", "点击查看",
  "立即体验", "开启之旅", "立即行动", "马上抢购", "探索", "发现",
  "更多",
]);

// ---------------------------------------------------------------------------
// Check registry. Order is report order. mode: "auto" FAILs on a match,
// "semi" only WARNs (candidate finder, human confirms).
//
// Extension point: a new rule registers here with registerCheck(id,
// mode, label) and reports through fail()/warn() with the same id;
// the report, JSON, summary counts and the test suite's auto-rule
// coverage assertion all read this registry, so a registered rule
// is reported and coverage-checked with no further wiring. An
// additional copy list (for example a CJK ban list supplied
// separately) plugs in exactly this way: one registerCheck line
// beside the other copy checks, one detector beside the other
// copy-surface detectors, one positive fixture case in tests/.
// ---------------------------------------------------------------------------

const CHECKS = [];
function registerCheck(id, mode, label) {
  if (CHECKS.some((c) => c.id === id)) throw new Error(`duplicate check id ${id}`);
  CHECKS.push({ id, mode, label });
}

registerCheck("S01", "auto", "gradient wash (bg-gradient-to-* with purple/violet/indigo/blue/fuchsia stops)");
registerCheck("S02", "auto", "emoji in shipped copy");
registerCheck("S03", "semi", "more than one card-grid section (grid-cols-3/4)");
registerCheck("S04", "auto", "ALL-CAPS eyebrow labels (cap 1 per page)");
registerCheck("S05", "auto", "rounded-full on a button");
registerCheck("S06", "semi", "nested cards (card element inside a card element)");
registerCheck("S07", "semi", "round stat with no Source caption in the file");
registerCheck("S12", "semi", "shadow class on a resting card");
registerCheck("S13", "semi", "hover scale");
registerCheck("S14", "auto", "filler copy / unfinished markers in shipped source");
registerCheck("CHK2", "auto", "dead links and empty handlers (self-check Check 2)");
registerCheck("S15", "semi", "identical icon + heading + sentence feature triples");
registerCheck("S17", "semi", "gradient text (bg-clip-text + text-transparent)");
registerCheck("S19/C05", "semi", "same CTA label 3+ times, or more than 10 distinct button labels");
registerCheck("S24", "auto", "backdrop-blur / backdrop-filter utility in a component file");
registerCheck("S25/C08-ban", "auto", "ban words (copy.md C08, 47)");
registerCheck("S25/C08-stock", "auto", "stock lines (copy.md C08, 18)");
registerCheck("C09-cast", "auto", "default cast names (copy.md C09)");
registerCheck("C09-company", "auto", "default company names (copy.md C09, 11)");
registerCheck("C09-process", "auto", "process talk (copy.md C09)");
registerCheck("C04", "auto", "banned button labels (copy.md C04)");
registerCheck("CHK6-framer", "auto", "framer-motion import (self-check Check 6)");
registerCheck("CHK6-layout", "auto", "animating layout properties (self-check Check 6)");
registerCheck("CHK6-duration", "auto", "feedback duration over 0.5s (self-check Check 6)");
registerCheck("CHK6-spring", "auto", "inline spring object outside the presets file (self-check Check 6)");
registerCheck("CHK7-colour", "auto", "hard-coded colour literal in a component file (self-check Check 7)");
registerCheck("CHK7-arbitrary", "auto", "more than 3 unjustified arbitrary values in one file (self-check Check 7)");
registerCheck("FOCUS", "auto", "bare outline-none with no focus replacement (self-check Check 8)");
registerCheck("DT1", "auto", "Tailwind version mismatch (design-tokens section 1)");
registerCheck("S29", "semi", "section grounds: more than 2 distinct, or a ground on a card");
registerCheck("S30", "auto", "font token with no recorded source and licence");
registerCheck("S31", "semi", "carousel autoplay interval with no pause control in the file");
registerCheck("S32", "semi", "nav hidden at mobile widths with no aria-expanded toggle in the project");
registerCheck("C12.3", "auto", "data-fill slots (cap 2 per page)");
registerCheck("K10-ban", "auto", "Chinese ban terms, tier 1 (cjk.md K10, 39)");
registerCheck("K10-stock", "auto", "Chinese stock constructions (cjk.md K10, 14)");
registerCheck("K11-cta", "auto", "Chinese banned button labels (cjk.md K11, 12)");
registerCheck("K10-warn", "semi", "Chinese marketing terms, tier 2 (cjk.md K10, 23)");

const results = new Map(
  CHECKS.map((c) => [c.id, { ...c, findings: [], notes: [] }]),
);

function add(id, severity, file, line, text, detail) {
  // One finding per rule/line/detail: a cast name in both a name and
  // an email string on one line is one instance, not two.
  const dupe = results
    .get(id)
    .findings.some(
      (f) =>
        f.file === file &&
        f.line === line &&
        f.detail.toLowerCase() === (detail ?? "").toLowerCase(),
    );
  if (dupe) return;
  results.get(id).findings.push({
    severity,
    file,
    line,
    text: (text ?? "").trim().slice(0, 140),
    detail: detail ?? "",
  });
}
const fail = (id, file, line, text, detail) =>
  add(id, "fail", file, line, text, detail);
const warn = (id, file, line, text, detail) =>
  add(id, "warn", file, line, text, detail);
function note(id, text) {
  results.get(id).notes.push(text);
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

function usageError(message) {
  console.error(`check.mjs: ${message}`);
  console.error(
    "usage: node scripts/check.mjs <project-dir> [--json] [--src <dir>]",
  );
  process.exit(2);
}

const args = process.argv.slice(2);
let projectDir = null;
let srcArg = null;
let jsonOut = false;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--json") jsonOut = true;
  else if (a === "--src") {
    if (i + 1 >= args.length) usageError("--src needs a directory");
    srcArg = args[++i];
  } else if (a === "--help" || a === "-h") {
    console.log(
      "usage: node scripts/check.mjs <project-dir> [--json] [--src <dir>]",
    );
    process.exit(0);
  } else if (a.startsWith("-")) usageError(`unknown option ${a}`);
  else if (projectDir === null) projectDir = a;
  else usageError(`unexpected argument ${a}`);
}
if (projectDir === null) usageError("no project directory given");

projectDir = path.resolve(projectDir);
if (!fs.existsSync(projectDir) || !fs.statSync(projectDir).isDirectory()) {
  usageError(`project directory not found: ${projectDir}`);
}
let srcDir;
if (srcArg !== null) {
  srcDir = path.resolve(projectDir, srcArg);
  if (!fs.existsSync(srcDir)) usageError(`--src directory not found: ${srcDir}`);
} else {
  const candidate = path.join(projectDir, "src");
  srcDir =
    fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()
      ? candidate
      : projectDir;
}

// ---------------------------------------------------------------------------
// File collection
// ---------------------------------------------------------------------------

const SOURCE_EXTS = new Set([".tsx", ".ts", ".jsx", ".js", ".css", ".html"]);
const SKIP_DIRS = new Set([
  "node_modules", "dist", ".git", ".next", "build", "coverage",
]);

function collect(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collect(full, out);
    } else if (entry.isFile() && SOURCE_EXTS.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

const filePaths = collect(srcDir, []);
const rootIndex = path.join(projectDir, "index.html");
if (fs.existsSync(rootIndex) && !filePaths.includes(rootIndex)) {
  filePaths.push(rootIndex);
}
filePaths.sort();

const rel = (p) => path.relative(projectDir, p) || path.basename(p);

// ---------------------------------------------------------------------------
// Source preparation: blank out comments (keeping line numbers), and
// extract the copy surface (string literals + JSX/HTML text).
// ---------------------------------------------------------------------------

function lineStartsOf(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\n") starts.push(i + 1);
  }
  return starts;
}
function lineAt(starts, index) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= index) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

/**
 * Scan JS/TS/JSX source once. Returns the source with comments
 * replaced by spaces (newlines kept, so line numbers hold) and the
 * string-literal segments [{text, index}]. A quote only opens a
 * string where a string can start, so an apostrophe in JSX text
 * ("don't") does not swallow the rest of the file. Regex literals
 * containing comment markers are not handled; they are rare in
 * component source and the failure mode is a missed comment.
 */
function scanJs(text) {
  const out = text.split("");
  const strings = [];
  const n = text.length;
  let i = 0;
  const blank = (from, to) => {
    for (let k = from; k < to; k++) if (out[k] !== "\n") out[k] = " ";
  };
  const stringCanStart = (pos) => {
    for (let k = pos - 1; k >= 0; k--) {
      const c = text[k];
      if (c === " " || c === "\t" || c === "\n" || c === "\r") continue;
      if ("=({[,;:!&|?+-*%<>~^".includes(c)) return true;
      // Keyword positions: return "...", case "...", typeof x ...
      const word = text.slice(Math.max(0, k - 7), k + 1).match(/[A-Za-z]+$/);
      return (
        word !== null &&
        ["return", "case", "typeof", "in", "of", "new", "yield", "await"].includes(
          word[0],
        )
      );
    }
    return true;
  };
  while (i < n) {
    const c = text[i];
    const next = text[i + 1] ?? "";
    if (c === "/" && next === "/") {
      let j = i;
      while (j < n && text[j] !== "\n") j++;
      blank(i, j);
      i = j;
    } else if (c === "/" && next === "*") {
      let j = i + 2;
      while (j < n && !(text[j] === "*" && text[j + 1] === "/")) j++;
      j = Math.min(n, j + 2);
      blank(i, j);
      i = j;
    } else if ((c === '"' || c === "'") && stringCanStart(i)) {
      let j = i + 1;
      while (j < n && text[j] !== c && text[j] !== "\n") {
        if (text[j] === "\\") j++;
        j++;
      }
      strings.push({ text: text.slice(i + 1, j), index: i });
      i = Math.min(n, j + 1);
    } else if (c === "`" && stringCanStart(i)) {
      // Template literal: collect the literal parts; ${...} holes are
      // scanned as code so nested strings still register.
      let j = i + 1;
      let partStart = j;
      let depth = 0;
      while (j < n) {
        if (text[j] === "\\") {
          j += 2;
          continue;
        }
        if (depth === 0 && text[j] === "`") break;
        if (text[j] === "$" && text[j + 1] === "{") {
          if (depth === 0) {
            strings.push({ text: text.slice(partStart, j), index: partStart });
          }
          depth++;
          j += 2;
          continue;
        }
        if (depth > 0 && text[j] === "{") depth++;
        else if (depth > 0 && text[j] === "}") {
          depth--;
          if (depth === 0) partStart = j + 1;
        }
        j++;
      }
      if (depth === 0 && j > partStart) {
        strings.push({ text: text.slice(partStart, j), index: partStart });
      }
      i = Math.min(n, j + 1);
    } else {
      i++;
    }
  }
  return { code: out.join(""), strings };
}

function scanCss(text) {
  const strings = [];
  const code = text.replace(/\/\*[\s\S]*?\*\//g, (m) =>
    m.replace(/[^\n]/g, " "),
  );
  for (const m of code.matchAll(/"([^"\n]*)"|'([^'\n]*)'/g)) {
    strings.push({ text: m[1] ?? m[2] ?? "", index: m.index });
  }
  return { code, strings };
}

function scanHtml(text) {
  const code = text.replace(/<!--[\s\S]*?-->/g, (m) =>
    m.replace(/[^\n]/g, " "),
  );
  const strings = [];
  for (const m of code.matchAll(/"([^"\n]*)"|'([^'\n]*)'/g)) {
    strings.push({ text: m[1] ?? m[2] ?? "", index: m.index });
  }
  return { code, strings };
}

/** JSX/HTML text nodes: character data between > and <. */
function textNodes(code) {
  const nodes = [];
  for (const m of code.matchAll(/>([^<>{}]+)</g)) {
    if (m[1].trim() === "") continue;
    nodes.push({ text: m[1], index: m.index + 1 });
  }
  return nodes;
}

const files = filePaths.map((full) => {
  const raw = fs.readFileSync(full, "utf8");
  const ext = path.extname(full);
  const scanned =
    ext === ".css" ? scanCss(raw) : ext === ".html" ? scanHtml(raw) : scanJs(raw);
  const starts = lineStartsOf(raw);
  const copy =
    ext === ".css"
      ? []
      : [...scanned.strings, ...textNodes(scanned.code)];
  return {
    full,
    rel: rel(full),
    ext,
    raw,
    code: scanned.code,
    rawLines: raw.split("\n"),
    codeLines: scanned.code.split("\n"),
    strings: scanned.strings,
    copy,
    lineOf: (index) => lineAt(starts, index),
    isComponent: ext === ".tsx" || ext === ".jsx",
    isScript: ext === ".tsx" || ext === ".ts" || ext === ".jsx" || ext === ".js",
  };
});

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordListRe = (words) =>
  new RegExp(`\\b(?:${words.map(escapeRe).join("|")})\\b`, "gi");

/** Run a regex over a file's copy surface; cb(match, line, segment). */
function eachCopyMatch(file, re, cb) {
  for (const seg of file.copy) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(seg.text)) !== null) {
      const line = file.lineOf(seg.index + m.index);
      cb(m, line, seg);
      if (m[0] === "") re.lastIndex++;
    }
  }
}

// ---------------------------------------------------------------------------
// Per-file checks
// ---------------------------------------------------------------------------

const EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu;
const BAN_RE = wordListRe(BAN_WORDS);
const CAST_RE = wordListRe(DEFAULT_CAST);
const COMPANY_RE = wordListRe(DEFAULT_COMPANIES);
// Filler copy on the copy surface. The placeholder attribute with a
// format example is not matched: only the two-word phrase is.
const FILLER_RE =
  /\blorem(?:\s+ipsum)?\b|\bipsum\b|placeholder text|coming soon|\bTBD\b/gi;
// Unfinished markers, scanned raw (comments included).
const MARKER_RE = /\b(TODO|FIXME|XXX|HACK)\b/g;
const STAT_RES = [
  /\b\d{1,3}(?:,\d{3})+\+/g, // 10,000+
  /\b99\.\d%/g, // 99.9%
  /\b\d\.\d\s?[★⭐]/g, // 4.9 star rating (star char also trips S02)
  /\b\d+(?:\.\d+)?k\+\s+(?:users|teams|customers|companies)\b/gi,
  /\btrusted by\b/gi,
  /#1\s+(?:in|for|rated)\b/gi,
];

let eyebrowCount = 0;
const eyebrowHits = [];
let dataFillCount = 0;
const dataFillHits = [];
const gridHits = [];
const groundKinds = new Map(); // kind -> first hit
const labels = []; // {label, file, line}

for (const file of files) {
  const { codeLines, rawLines } = file;

  // --- copy-surface checks -------------------------------------------
  eachCopyMatch(file, EMOJI_RE, (m, line) =>
    fail("S02", file.rel, line, rawLines[line - 1], `emoji ${m[0]}`),
  );

  eachCopyMatch(file, BAN_RE, (m, line, seg) => {
    const window = seg.text
      .slice(Math.max(0, m.index - 30), m.index + m[0].length + 30)
      .toLowerCase();
    if (BAN_LITERAL_USES.some((re) => re.test(window))) return;
    fail("S25/C08-ban", file.rel, line, rawLines[line - 1], `"${m[0]}"`);
  });
  for (const re of STOCK_LINES) {
    eachCopyMatch(file, new RegExp(re.source, "gi"), (m, line) =>
      fail("S25/C08-stock", file.rel, line, rawLines[line - 1], `"${m[0]}"`),
    );
  }
  // A format-example placeholder value (placeholder="e.g. acme") is
  // the sanctioned form, not a coined brand (self-check Check 2).
  const inPlaceholderExample = (line, word) => {
    const attr = (rawLines[line - 1] ?? "").match(
      /placeholder\s*=\s*["']([^"']*)["']/i,
    );
    return attr !== null && attr[1].toLowerCase().includes(word.toLowerCase());
  };
  eachCopyMatch(file, CAST_RE, (m, line) => {
    if (inPlaceholderExample(line, m[0])) return;
    fail("C09-cast", file.rel, line, rawLines[line - 1], `"${m[0]}"`);
  });
  eachCopyMatch(file, COMPANY_RE, (m, line) => {
    if (inPlaceholderExample(line, m[0])) return;
    fail("C09-company", file.rel, line, rawLines[line - 1], `"${m[0]}"`);
  });
  for (const re of PROCESS_TALK) {
    eachCopyMatch(file, new RegExp(re.source, "gi"), (m, line) =>
      fail("C09-process", file.rel, line, rawLines[line - 1], `"${m[0]}"`),
    );
  }
  // Chinese copy (K10): substring matching over the copy surface.
  // Tier-2 hits inside a tier-1 span (the 闭环 in 生态闭环) are
  // suppressed so the term reports once, at the higher severity.
  for (const seg of file.copy) {
    const tier1Spans = [];
    for (const term of CJK_BAN_TIER1) {
      const hay = seg.text.toLowerCase();
      const needle = term.toLowerCase();
      let at = hay.indexOf(needle);
      while (at !== -1) {
        tier1Spans.push([at, at + needle.length]);
        const line = file.lineOf(seg.index + at);
        fail("K10-ban", file.rel, line, rawLines[line - 1], `"${term}"`);
        at = hay.indexOf(needle, at + needle.length);
      }
    }
    for (const term of CJK_BAN_TIER2) {
      let at = seg.text.indexOf(term);
      while (at !== -1) {
        const end = at + term.length;
        if (!tier1Spans.some(([a, b]) => at < b && end > a)) {
          const line = file.lineOf(seg.index + at);
          warn("K10-warn", file.rel, line, rawLines[line - 1], `"${term}"`);
        }
        at = seg.text.indexOf(term, end);
      }
    }
  }
  for (const re of CJK_STOCK_LINES) {
    eachCopyMatch(file, new RegExp(re.source, "g"), (m, line) =>
      fail("K10-stock", file.rel, line, rawLines[line - 1], `"${m[0]}"`),
    );
  }
  eachCopyMatch(file, FILLER_RE, (m, line) => {
    // A marked data-fill slot is the sanctioned missing-fact form,
    // not filler (S14 / C12.3).
    if ((rawLines[line - 1] ?? "").includes("data-fill")) return;
    fail("S14", file.rel, line, rawLines[line - 1], `"${m[0]}"`);
  });
  if (!/source\s*:/i.test(file.raw)) {
    for (const re of STAT_RES) {
      eachCopyMatch(file, new RegExp(re.source, re.flags), (m, line) =>
        warn(
          "S07",
          file.rel,
          line,
          rawLines[line - 1],
          `"${m[0]}" with no Source caption in this file`,
        ),
      );
    }
  }

  // --- raw-line checks -------------------------------------------------
  rawLines.forEach((text, idx) => {
    MARKER_RE.lastIndex = 0;
    let m;
    while ((m = MARKER_RE.exec(text)) !== null) {
      fail("S14", file.rel, idx + 1, text, `marker ${m[0]}`);
    }
  });

  codeLines.forEach((text, idx) => {
    const line = idx + 1;
    // Dead links and empty handlers (Check 2).
    if (
      /href\s*=\s*["'](?:#|#!|javascript:[^"']*|)["']/.test(text) ||
      /href\s*=\s*\{\s*["'](?:#|#!|javascript:[^"']*|)["']\s*\}/.test(text)
    ) {
      fail("CHK2", file.rel, line, rawLines[idx], "dead href");
    }
    if (
      /\bon[A-Z]\w*\s*=\s*\{\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>\s*(?:\{\s*\}|undefined|null)\s*\}/.test(
        text,
      ) ||
      /\bon[A-Z]\w*\s*=\s*\{\s*undefined\s*\}/.test(text)
    ) {
      fail("CHK2", file.rel, line, rawLines[idx], "empty handler");
    }
    // Glass utilities belong in the token file, not components (S24).
    if (file.isComponent && /\bbackdrop-(?:blur|filter)\b/.test(text)) {
      fail("S24", file.rel, line, rawLines[idx], "backdrop utility in component");
    }
    // Motion (Check 6).
    if (file.isScript && /from\s+["']framer-motion["']|require\(["']framer-motion["']\)/.test(text)) {
      fail("CHK6-framer", file.rel, line, rawLines[idx], "import from motion/react instead");
    }
    if (
      file.isScript &&
      (/\btransition-\[(?:width|height|top|left|margin|padding)/.test(text) ||
        /\b(?:animate|whileInView|whileHover|exit|initial)\s*=\s*\{\{[^}]*\b(?:width|height|top|left)\s*:/.test(
          text,
        ))
    ) {
      fail("CHK6-layout", file.rel, line, rawLines[idx], "layout property animated");
    }
    if (file.isScript) {
      const durClass = text.match(/\bduration-(\d{3,})\b/);
      const durArb = text.match(/\bduration-\[(\d+(?:\.\d+)?)(ms|s)\]/);
      const durProp = text.match(/\bduration\s*:\s*(\d+(?:\.\d+)?)\b/);
      const heroComment = /hero|sanctioned exception/i.test(
        `${rawLines[idx] ?? ""} ${rawLines[idx - 1] ?? ""} ${rawLines[idx - 2] ?? ""}`,
      );
      if (durClass && Number(durClass[1]) > 500) {
        fail("CHK6-duration", file.rel, line, rawLines[idx], `duration-${durClass[1]}`);
      } else if (
        durArb &&
        (durArb[2] === "ms" ? Number(durArb[1]) : Number(durArb[1]) * 1000) > 500
      ) {
        fail("CHK6-duration", file.rel, line, rawLines[idx], durArb[0]);
      } else if (durProp && Number(durProp[1]) > 0.5 && !heroComment) {
        fail(
          "CHK6-duration",
          file.rel,
          line,
          rawLines[idx],
          `duration: ${durProp[1]}s (a deliberate hero effect or sanctioned exception needs a comment saying so)`,
        );
      }
      const inPresets = /(?:^|\/)(?:lib\/)?(?:motion|presets)\.[tj]sx?$/.test(
        file.rel,
      );
      if (!inPresets && /\b(?:stiffness|damping)\s*:\s*\d/.test(text)) {
        fail("CHK6-spring", file.rel, line, rawLines[idx], "use a named preset");
      }
    }
    // Hard-coded colours in component/script files (Check 7). Token
    // files are CSS and never reach this branch. rgb(var(--x)) and
    // friends are token references, not literals.
    if (file.isScript) {
      const colour =
        text.match(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/) ??
        text.match(/\b(?:rgb|rgba|hsl|hsla|oklch|oklab)\(\s*[\d.]/);
      if (colour && !text.includes(`url(${colour[0]}`)) {
        fail("CHK7-colour", file.rel, line, rawLines[idx], colour[0]);
      }
    }
    // Hover scale (S13, candidate).
    if (/\b(?:hover|group-hover):scale-/.test(text) || /\bwhileHover\s*=\s*\{\{[^}]*\bscale\s*:/.test(text)) {
      warn("S13", file.rel, line, rawLines[idx], "allowed only on one icon-only button");
    }
  });

  // --- class-string checks (string literals) ---------------------------
  for (let segIdx = 0; segIdx < file.strings.length; segIdx++) {
    const seg = file.strings[segIdx];
    const line = file.lineOf(seg.index);
    const s = seg.text;
    if (
      /\bbg-(?:gradient|linear)-to-[a-z]+\b/.test(s) &&
      /\b(?:from|via|to)-(?:purple|violet|indigo|blue|fuchsia)(?:-\d+)?\b/.test(s)
    ) {
      fail("S01", file.rel, line, rawLines[line - 1], "gradient wash stops");
    }
    if (/\bbg-clip-text\b/.test(s) && /\btext-transparent\b/.test(s)) {
      warn("S17", file.rel, line, rawLines[line - 1], "confirm hierarchy does not rest on the gradient");
    }
    if (
      /\buppercase\b/.test(s) &&
      /\btracking-(?:widest|\[0\.2em\])/.test(s) &&
      /\btext-xs\b/.test(s)
    ) {
      eyebrowCount++;
      eyebrowHits.push({ file: file.rel, line, text: rawLines[line - 1] });
    }
    if (file.isComponent) {
      for (const m of s.matchAll(/\b(?:[a-z]+:)?grid-cols-([34])\b/g)) {
        gridHits.push({ file: file.rel, line, text: rawLines[line - 1] });
      }
      for (const m of s.matchAll(/\bground-(mist|halo|ruled|dots|arcs)\b/g)) {
        if (!groundKinds.has(m[1])) {
          groundKinds.set(m[1], { file: file.rel, line, text: rawLines[line - 1] });
        }
      }
      // Resting-card shadow (S12, candidate). Overlay files and
      // popover surfaces are exempt; hover-only shadow is the
      // allowed link-card signal.
      const overlayFile =
        /(?:popover|dialog|toast|dropdown|menu|select)/i.test(file.rel);
      if (!overlayFile && !s.includes("bg-popover")) {
        const resting = s.replace(
          /\b(?:hover|focus|group-hover|data-\[[^\]]+\]):shadow(?:-[a-z0-9]+)?/g,
          "",
        );
        if (
          /\bshadow(?:-(?:sm|md|lg|xl|2xl))?\b/.test(resting) &&
          (/\bbg-card\b/.test(s) || /\bborder\b/.test(s))
        ) {
          warn("S12", file.rel, line, rawLines[line - 1], "resting card shadow");
        }
      }
    }
    // Bare outline-none (Check 8). A focus: or focus-visible:
    // replacement in the same class string satisfies the rule —
    // menu/select items style their focused state with focus:.
    if (/\boutline-none\b/.test(s)) {
      const bare = s
        .split(/\s+/)
        .some((tok) => tok === "outline-none");
      // cn() splits one class list across several strings; the focus
      // replacement may sit in a neighbouring argument.
      const neighbours = file.strings
        .slice(Math.max(0, segIdx - 2), segIdx + 3)
        .filter((other) => Math.abs(file.lineOf(other.index) - line) <= 2)
        .map((other) => other.text)
        .join(" ");
      const hasFocusStyle = /\bfocus(?:-visible)?:/.test(neighbours);
      if (bare && !hasFocusStyle) {
        fail("FOCUS", file.rel, line, rawLines[line - 1], "outline-none with no focus replacement");
      }
    }
  }

  // CSS outline: none with no :focus-visible in the same rule.
  if (file.ext === ".css") {
    for (const m of file.code.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/\boutline\s*:\s*none\b/.test(m[2]) && !m[1].includes(":focus-visible")) {
        const line = file.lineOf(m.index);
        fail("FOCUS", file.rel, line, rawLines[line - 1], "outline: none with no :focus-visible rule");
      }
    }
  }

  // Arbitrary values (Check 7): distinct unjustified values per file.
  // Variant selectors (data-[state=open], aria-[...]) are not values.
  if (file.isComponent || file.ext === ".html") {
    const seen = new Map(); // value -> first line
    codeLines.forEach((text, idx) => {
      for (const m of text.matchAll(/\b([A-Za-z][\w-]*)-\[([^\]]+)\]/g)) {
        const prefix = m[1];
        if (
          /(?:^|-)(?:data|aria|supports|group|peer|has|not|in)$/.test(prefix) ||
          prefix === "data" ||
          prefix === "aria" ||
          // A property list / keyframe name is not a scale value;
          // transition-[width] is already a Check 6 finding.
          prefix === "transition" ||
          prefix === "animate"
        ) {
          continue;
        }
        const value = m[0];
        if (seen.has(value)) continue;
        const justified = /arbitrary/i.test(
          `${rawLines[idx] ?? ""} ${rawLines[idx - 1] ?? ""}`,
        );
        if (!justified) seen.set(value, idx + 1);
      }
    });
    if (seen.size > 3) {
      for (const [value, line] of seen) {
        fail(
          "CHK7-arbitrary",
          file.rel,
          line,
          rawLines[line - 1],
          `${value} — ${seen.size} unjustified arbitrary values in this file (cap 3)`,
        );
      }
    }
  }

  // data-fill slots (C12.3), counted per project.
  codeLines.forEach((text, idx) => {
    for (const _m of text.matchAll(/\bdata-fill\s*=/g)) {
      dataFillCount++;
      dataFillHits.push({ file: file.rel, line: idx + 1, text: rawLines[idx] });
    }
  });

  // Button/link labels (C04 banned labels; S19/C05 counts).
  if (file.isComponent || file.ext === ".html") {
    // Attrs may contain arrow functions, so a bare [^>]* would stop
    // at the > of =>; consume => as part of the attribute text.
    const labelRe =
      /<(button|a)\b((?:=>|[^>])*)>([^<]{1,80})<\/\1>|<(button|a)\b((?:=>|[^>])*)>\s*\{\s*["']([^"']{1,80})["']\s*\}\s*<\/\4>/g;
    for (const m of file.code.matchAll(labelRe)) {
      const tag = m[1] ?? m[4];
      const attrs = m[2] ?? m[5] ?? "";
      const label = (m[3] ?? m[6] ?? "").replace(/\s+/g, " ").trim();
      if (label === "") continue;
      const line = file.lineOf(m.index);
      // C05 counts button labels; a plain text link is not a button.
      // A link counts when it is styled as one (filled or bordered
      // control classes), which is also where a repeated CTA hides.
      const buttonish =
        tag === "button" ||
        /\bbg-(?:primary|secondary|accent)\b/.test(attrs) ||
        (/\brounded-(?:sm|md|lg|full)\b/.test(attrs) && /\bpx-/.test(attrs));
      labels.push({ label, buttonish, file: file.rel, line, text: rawLines[line - 1] });
      if (BANNED_LABELS.has(label.toLowerCase())) {
        fail("C04", file.rel, line, rawLines[line - 1], `label "${label}"`);
      }
      if (CJK_BANNED_LABELS.has(label.replace(/[！!]$/, ""))) {
        fail("K11-cta", file.rel, line, rawLines[line - 1], `label "${label}"`);
      }
    }
  }

  // Carousel autoplay without a pause control (S31, candidate).
  if (file.isComponent) {
    const hasAutoplay =
      /\bautoPlay\b|\bautoplay\b/.test(file.code) ||
      (/\bsetInterval\b/.test(file.code) &&
        /carousel|slide/i.test(file.code));
    const hasPause = /pause autoplay|aria-pressed/i.test(file.code);
    if (hasAutoplay && !hasPause) {
      const idx = codeLines.findIndex((t) =>
        /\bsetInterval\b|\bautoPlay\b|\bautoplay\b/.test(t),
      );
      warn(
        "S31",
        file.rel,
        idx + 1,
        rawLines[idx],
        "autoplay with no pause control in this file",
      );
    }
  }

  // Identical feature triples (S15, candidate): one file holding a
  // 3/4-column grid, 3+ h3s and 3+ icon elements.
  if (file.isComponent) {
    const h3 = (file.code.match(/<h3\b/g) ?? []).length;
    const icons = (file.code.match(/<svg\b|<[A-Z][A-Za-z]*Icon\b/g) ?? []).length;
    const grid = /\bgrid-cols-[34]\b/.test(file.code);
    if (h3 >= 3 && icons >= 3 && grid) {
      warn(
        "S15",
        file.rel,
        1,
        `${h3} h3, ${icons} icons, card grid`,
        "confirm the items differ in content type, length or layout",
      );
    }
  }
}

// ---------------------------------------------------------------------------
// Tag-stack pass: S05 (pill button), S06 (nested card), S29 (ground
// on a card). A light scanner over JSX/HTML tags; class strings are
// the quoted strings inside the opening tag. It is a candidate
// finder for S06/S29 and exact enough for S05's button element.
// ---------------------------------------------------------------------------

const HTML_TAGS = new Set(
  ("a abbr address article aside audio b blockquote body br button canvas " +
    "caption cite code col dd details dialog div dl dt em fieldset figcaption " +
    "figure footer form h1 h2 h3 h4 h5 h6 head header hr html i iframe img " +
    "input label legend li link main meta nav ol option p picture pre progress " +
    "q s section select small source span strong sub summary sup svg table " +
    "tbody td textarea tfoot th thead time tr u ul video path circle rect " +
    "polygon ellipse line polyline text defs use g").split(" "),
);
const VOID_TAGS = new Set([
  "br", "col", "hr", "img", "input", "link", "meta", "source",
]);

function scanTags(file) {
  const code = file.code;
  const stack = []; // {tag, classes}
  let i = 0;
  while (i < code.length) {
    const lt = code.indexOf("<", i);
    if (lt === -1) break;
    const m = code.slice(lt).match(/^<(\/?)([A-Za-z][\w.]*)/);
    if (!m) {
      i = lt + 1;
      continue;
    }
    const closing = m[1] === "/";
    const tag = m[2];
    const isComponentTag = /^[A-Z]/.test(tag);
    if (!isComponentTag && !HTML_TAGS.has(tag)) {
      i = lt + m[0].length;
      continue;
    }
    // Find the end of the tag, respecting quotes and { } nesting.
    let j = lt + m[0].length;
    let depth = 0;
    let quote = null;
    while (j < code.length) {
      const c = code[j];
      if (quote) {
        if (c === quote) quote = null;
      } else if (c === '"' || c === "'" || c === "`") quote = c;
      else if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
      j++;
    }
    const tagText = code.slice(lt, j + 1);
    const selfClosing = /\/\s*>$/.test(tagText) || VOID_TAGS.has(tag);
    const line = file.lineOf(lt);
    if (closing) {
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k].tag === tag) {
          stack.length = k;
          break;
        }
      }
    } else {
      const classes = [...tagText.matchAll(/"([^"]*)"|'([^']*)'/g)]
        .map((q) => q[1] ?? q[2] ?? "")
        .join(" ");
      const isCard =
        /\bbg-card\b/.test(classes) && /\bborder\b/.test(classes);
      if (tag === "button" && /\brounded-full\b/.test(classes)) {
        const hSize = (classes.match(/\bh-(\d+)\b/) ?? [])[1];
        const wSize =
          (classes.match(/\bw-(\d+)\b/) ?? [])[1] ??
          (classes.match(/\bmin-w-(\d+)\b/) ?? [])[1];
        const iconOnly =
          /\bsize-\d/.test(classes) || (hSize && hSize === wSize);
        // Icon-only circular buttons are the one allowed pill. A square
        // hit area with an aria-label and no visible text is icon-only
        // even with small px padding for the glyph.
        const labelled = /aria-label/.test(tagText);
        if (!(iconOnly && (labelled || !/\bpx-/.test(classes)))) {
          fail("S05", file.rel, line, file.rawLines[line - 1], "pill button; buttons use rounded-md");
        }
      }
      if (isCard && stack.some((el) => el.isCard)) {
        warn("S06", file.rel, line, file.rawLines[line - 1], "card inside a card");
      }
      if (
        /\bground-(?:mist|halo|ruled|dots|arcs)\b/.test(classes) &&
        (isCard || tag === "Card")
      ) {
        warn("S29", file.rel, line, file.rawLines[line - 1], "ground class on a card element");
      }
      if (!selfClosing) stack.push({ tag, isCard });
    }
    i = j + 1;
  }
}

for (const file of files) {
  if (file.isComponent || file.ext === ".html") scanTags(file);
  // A rounded-full in the button primitive's variant strings is a
  // pill button even though no <button> tag carries it here.
  if (/(?:^|\/)button\.[tj]sx$/.test(file.rel)) {
    for (const seg of file.strings) {
      if (/\brounded-full\b/.test(seg.text)) {
        const line = file.lineOf(seg.index);
        fail("S05", file.rel, line, file.rawLines[line - 1], "rounded-full in button variants");
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Project-wide counts
// ---------------------------------------------------------------------------

if (eyebrowCount > 1) {
  for (const hit of eyebrowHits) {
    fail("S04", hit.file, hit.line, hit.text, `${eyebrowCount} ALL-CAPS eyebrows in the project (cap 1)`);
  }
} else {
  note("S04", `${eyebrowCount} ALL-CAPS eyebrow(s) found, cap 1`);
}

if (dataFillCount > 2) {
  for (const hit of dataFillHits) {
    fail("C12.3", hit.file, hit.line, hit.text, `${dataFillCount} data-fill slots in the project (cap 2)`);
  }
} else {
  note("C12.3", `${dataFillCount} data-fill slot(s) found, cap 2`);
}

// S03: 2-column grids are the sanctioned split layout, so only
// 3/4-column grids count as card-grid candidates.
if (gridHits.length > 1) {
  for (const hit of gridHits) {
    warn("S03", hit.file, hit.line, hit.text, `${gridHits.length} card-grid candidates (cap 1 section)`);
  }
}

if (groundKinds.size > 2) {
  for (const [kind, hit] of groundKinds) {
    warn("S29", hit.file, hit.line, hit.text, `${groundKinds.size} distinct grounds (cap 2): ${[...groundKinds.keys()].join(", ")}`);
  }
}

// S32: navigation hidden below a breakpoint needs a toggle that
// announces its state. Candidate finder: a nav/header element whose
// classes hide it on mobile, in a project with no aria-expanded
// anywhere. A toggle in another file satisfies it; whether the
// toggle works is qa.mjs plus a manual pass at 390px.
{
  const hasToggle = files.some((f) => /aria-expanded/.test(f.code));
  if (!hasToggle) {
    for (const file of files) {
      if (!file.isComponent && file.ext !== ".html") continue;
      const lines = file.code.split("\n");
      lines.forEach((text, idx) => {
        if (
          /<(nav|header)\b/.test(text) &&
          /\bhidden\b/.test(text) &&
          /\b(md|lg):(flex|block|grid)\b/.test(text)
        ) {
          warn(
            "S32",
            file.rel,
            idx + 1,
            file.rawLines[idx],
            "nav hidden at mobile widths and no aria-expanded toggle in the project",
          );
        }
      });
    }
  }
}

// S19/C05: the main CTA may repeat only in nav/hero/close/phone-bar
// slots, which source alone cannot prove — 3+ identical labels is a
// candidate, and more than 10 distinct labels is over the C05 cap.
{
  const byLabel = new Map();
  for (const entry of labels) {
    if (!byLabel.has(entry.label)) byLabel.set(entry.label, []);
    byLabel.get(entry.label).push(entry);
  }
  for (const [label, hits] of byLabel) {
    if (hits.length >= 3 && label.length >= 2) {
      for (const hit of hits) {
        warn(
          "S19/C05",
          hit.file,
          hit.line,
          hit.text,
          `label "${label}" appears ${hits.length} times; main CTA slots are nav/hero/close/phone bar only`,
        );
      }
    }
  }
  const distinctButtons = new Set(
    labels.filter((l) => l.buttonish).map((l) => l.label),
  );
  if (distinctButtons.size > 10) {
    warn(
      "S19/C05",
      rel(srcDir),
      1,
      `${distinctButtons.size} distinct button labels`,
      "C05 cap is 10 distinct labels per page",
    );
  }
}

// ---------------------------------------------------------------------------
// Tailwind version (design-tokens section 1) and mismatch check
// ---------------------------------------------------------------------------

function detectTailwind() {
  const pkgPath = path.join(projectDir, "package.json");
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      const spec =
        pkg.dependencies?.tailwindcss ?? pkg.devDependencies?.tailwindcss;
      if (typeof spec === "string") {
        const major = spec.match(/(\d+)\./);
        if (major) return { version: Number(major[1]), source: `package.json tailwindcss@${spec}` };
      }
    } catch {
      // Unreadable package.json: fall through to the CSS entry.
    }
  }
  for (const file of files) {
    if (file.ext !== ".css") continue;
    if (/@import\s+["']tailwindcss["']/.test(file.raw)) {
      return { version: 4, source: `${file.rel} @import "tailwindcss"` };
    }
    if (/@tailwind\s+base\b/.test(file.raw)) {
      return { version: 3, source: `${file.rel} @tailwind base` };
    }
  }
  for (const name of ["tailwind.config.js", "tailwind.config.ts", "tailwind.config.mjs"]) {
    if (fs.existsSync(path.join(projectDir, name))) {
      return { version: 3, source: `${name} present` };
    }
  }
  return { version: null, source: "undetected" };
}

const tailwind = detectTailwind();
if (tailwind.version === null) {
  note("DT1", "Tailwind version undetected; mismatch check skipped");
} else {
  note("DT1", `Tailwind v${tailwind.version} (${tailwind.source})`);
  for (const file of files) {
    file.codeLines.forEach((text, idx) => {
      if (tailwind.version >= 4 && /\bhsl\(\s*var\(--/.test(text)) {
        fail("DT1", file.rel, idx + 1, file.rawLines[idx], "hsl(var(--...)) colour token in a v4 project");
      }
      if (tailwind.version === 3 && /\boklch\(/.test(text)) {
        fail("DT1", file.rel, idx + 1, file.rawLines[idx], "oklch() in a v3 project");
      }
      if (tailwind.version === 3 && /@theme\s+inline\b/.test(text)) {
        fail("DT1", file.rel, idx + 1, file.rawLines[idx], "@theme inline in a v3 project");
      }
    });
  }
}

// ---------------------------------------------------------------------------
// Font tokens and webfont URLs (S30, design-tokens section 2.4)
// ---------------------------------------------------------------------------

const SYSTEM_FAMILIES = new Set([
  "system-ui", "-apple-system", "blinkmacsystemfont", "segoe ui",
  "ui-sans-serif", "ui-serif", "ui-monospace", "sans-serif", "serif",
  "monospace", "georgia", "helvetica", "helvetica neue", "arial",
  "times new roman", "consolas", "sf mono", "cascadia mono", "menlo",
  "roboto", "courier new",
]);
const LICENCE_RE =
  /licen[cs]e|ofl|apache|itf|sil\b|commercial|free font|mit\b/i;
const SOURCE_RE =
  /fontshare|google fonts|self-hosted|fontsource|foundry|github|npm|cdn|api|commercial|system/i;

const fontTokenComments = []; // comment texts recorded beside tokens
const recordedFamilies = new Set();
for (const file of files) {
  if (file.ext !== ".css") continue;
  file.rawLines.forEach((text, idx) => {
    const m = text.match(/--font-(sans|display|mono)\s*:\s*([^;]+);/);
    if (!m) return;
    const value = m[2].trim();
    if (/^var\(/.test(value)) return; // @theme inline self-mapping
    const families = value
      .split(",")
      .map((f) => f.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
    for (const fam of families) recordedFamilies.add(fam.toLowerCase());
    // The recording comment sits on the same line, the line above,
    // or the line below the token (design-tokens section 2.4 form).
    const around = [file.rawLines[idx - 1], text, file.rawLines[idx + 1]]
      .filter(Boolean)
      .join("\n");
    const comments = [...around.matchAll(/\/\*([\s\S]*?)\*\//g)].map((c) => c[1]);
    fontTokenComments.push(...comments);
    const named = families.filter(
      (f) => !SYSTEM_FAMILIES.has(f.toLowerCase()),
    );
    if (named.length === 0) return; // pure system stack: nothing to licence
    const recorded = comments.some(
      (c) => LICENCE_RE.test(c) && SOURCE_RE.test(c),
    );
    if (!recorded) {
      fail(
        "S30",
        file.rel,
        idx + 1,
        text,
        `--font-${m[1]} (${named.join(", ")}) has no source + licence comment`,
      );
    }
  });
}

// Webfont URLs must resolve to a recorded family.
const WEBFONT_RE =
  /fonts\.googleapis\.com|api\.fontshare\.com|cdn\.fontshare\.com|fonts\.gstatic\.com/;
for (const file of files) {
  file.codeLines.forEach((text, idx) => {
    if (!WEBFONT_RE.test(text)) return;
    if (fontTokenComments.length === 0) {
      fail(
        "S30",
        file.rel,
        idx + 1,
        file.rawLines[idx],
        "webfont URL with no font-token recording at all",
      );
      return;
    }
    const families = [
      ...text.matchAll(/family=([^&"'\s]+)/g),
      ...text.matchAll(/f\[\]=([^&"'\s@]+)/g),
    ].map((m) =>
      decodeURIComponent(m[1]).split(":")[0].replace(/\+/g, " ").toLowerCase(),
    );
    const recordedText = fontTokenComments.join(" ").toLowerCase();
    const unmatched = families.filter(
      (fam) => !recordedFamilies.has(fam) && !recordedText.includes(fam),
    );
    if (families.length === 0 || unmatched.length > 0) {
      warn(
        "S30",
        file.rel,
        idx + 1,
        file.rawLines[idx],
        families.length === 0
          ? "webfont URL family could not be read; confirm it is recorded"
          : `webfont family not recorded in the token file: ${unmatched.join(", ")}`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

/**
 * Deterministic content hash over the scanned files: sha256 of a
 * domain line, then per file (sorted by project-relative POSIX
 * path) "path\0<byteLength>\0<bytes>\0". qa.mjs/perf.mjs hash the
 * dist tree with the identical construction and verdict.mjs
 * recomputes both, so keep the format in sync across the three.
 */
function contentHashOfFiles(entries) {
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

const generatedAt = new Date().toISOString();
const contentHash = contentHashOfFiles(
  files.map((f) => ({ rel: f.rel.split(path.sep).join("/"), full: f.full })),
);
const contentHashScope = `scanned source files (${files.length})`;

const EVIDENCE_CAP = 10;
const checkList = CHECKS.map(({ id }) => {
  const r = results.get(id);
  const status = r.findings.some((f) => f.severity === "fail")
    ? "FAIL"
    : r.findings.length > 0
      ? "WARN"
      : "PASS";
  return { ...r, status };
});
const summary = {
  pass: checkList.filter((c) => c.status === "PASS").length,
  warn: checkList.filter((c) => c.status === "WARN").length,
  fail: checkList.filter((c) => c.status === "FAIL").length,
  findings: checkList.reduce((n, c) => n + c.findings.length, 0),
};

if (jsonOut) {
  console.log(
    JSON.stringify(
      {
        generatedAt,
        contentHash,
        contentHashScope,
        verdict: summary.fail > 0 ? "FAIL" : "PASS",
        project: projectDir,
        src: srcDir,
        filesScanned: files.length,
        tailwind,
        summary,
        checks: checkList.map((c) => ({
          id: c.id,
          mode: c.mode,
          label: c.label,
          status: c.status,
          notes: c.notes,
          findings: c.findings,
        })),
      },
      null,
      2,
    ),
  );
} else {
  console.log(`frontcraft check — ${projectDir}`);
  console.log(
    `source: ${rel(srcDir)} (${files.length} files) · Tailwind ${
      tailwind.version === null ? "undetected" : `v${tailwind.version}`
    } (${tailwind.source})`,
  );
  console.log(
    `generated: ${generatedAt} · content hash: ${contentHash.slice(0, 12)}… (${contentHashScope})`,
  );
  console.log("");
  for (const check of checkList) {
    const count =
      check.findings.length > 0 ? ` (${check.findings.length})` : "";
    console.log(`${check.status}  ${check.id} — ${check.label}${count}`);
    for (const n of check.notes) console.log(`      note: ${n}`);
    for (const f of check.findings.slice(0, EVIDENCE_CAP)) {
      const detail = f.detail ? ` — ${f.detail}` : "";
      console.log(`      ${f.file}:${f.line}  ${f.text}${detail}`);
    }
    if (check.findings.length > EVIDENCE_CAP) {
      console.log(
        `      +${check.findings.length - EVIDENCE_CAP} more (run with --json for all)`,
      );
    }
  }
  console.log("");
  console.log(
    `summary: ${summary.pass} PASS, ${summary.warn} WARN, ${summary.fail} FAIL (${summary.findings} findings)`,
  );
  console.log(
    summary.fail > 0
      ? "verdict: FAIL — fix the FAIL checks; WARN candidates need a human read"
      : "verdict: PASS on the greppable checks — WARN candidates still need a human read",
  );
}

process.exit(summary.fail > 0 ? 1 : 0);
