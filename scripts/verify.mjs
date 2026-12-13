#!/usr/bin/env node
/**
 * frontcraft — repo-wide verification gate.
 *
 * Plain Node, no dependencies. Run from the repo root:
 *
 *   node scripts/verify.mjs
 *
 * Exits 0 only when every check passes; exits 1 and lists every failure
 * otherwise. Checks:
 *
 *   1. No TODO / FIXME / XXX / lorem / "placeholder text" in tracked source
 *      and markdown.
 *   2. No "made by AI" / "AI agent" / "built by an AI" wording anywhere in
 *      repo text files (benchmarks/control excluded — deliberately
 *      unpolished benchmark material, not shipped copy).
 *   3. Every relative Markdown link in the listed docs resolves to a real
 *      file.
 *   4. Every app builds: `npx tsc -b` and `npm run build` in each example,
 *      treatment and control app.
 *   5. No `href="#"` in any shipped example or treatment app src
 *      (control excluded, same reason as check 2).
 *   6. Documentation consistency (scripts/check-docs.mjs): skill
 *      frontmatter is valid YAML and every stated count (anti-slop
 *      rules, decisions, pattern files, examples) matches the files.
 *
 * `llms.txt` (repo root, extension `.txt`) is outside the scanned
 * extensions, so it is included explicitly: in checks 1 and 2 via
 * `allTextFiles` below, and in check 3 via `LINK_FILES`. It is the
 * one-click web-AI entry point, so placeholder / AI-attribution
 * wording and its relative links are gated exactly like the
 * Markdown docs.
 *
 * Whitelists (explicit, with reasons — a whitelist hides a real problem if
 * it is broader than the intentional occurrence, so each entry names the
 * exact lines it covers):
 *
 * Check 1:
 * - A line that quotes a detection grep (`grep -rniE ...`), joins the
 *   pattern names with | or / (`TODO|FIXME|...`, `TODO/FIXME/lorem`),
 *   names the self-check by its title ("No TODO / placeholder / lorem"),
 *   names the S14 table row ("S14 lorem / TODO"), or names the grep
 *   itself ("TODO grep") is documenting the detection rule, not an
 *   instance of it. This covers the CHECKS.md records of the self-check
 *   greps, the `Detect:` lines, and the AB-REPORT.md tables that name
 *   the checks.
 * - rules/anti-slop.md, section S14 (from `## S14` to the next `## S..`
 *   heading): the section documents the lorem/placeholder ban — its
 *   Detect grep, its Why prose, and its Bad-vs-Good examples, which
 *   intentionally contain "Lorem ipsum".
 * - rules/anti-slop.md, lines inside fenced code blocks: Bad-vs-Good
 *   examples elsewhere in the file (e.g. the S03 Bad example) also
 *   intentionally contain "Lorem ipsum" as the banned copy.
 * - skills/self-check/SKILL.md, section Check 2 (from `## Check 2` to
 *   `## Check 3`): the section documents the check and its grep, and
 *   explains the allowed `placeholder="e.g. acme"` exception.
 * - skills/self-check/SKILL.md, lines inside fenced code blocks: the
 *   handover-verdict template quotes check 2's name.
 * - The two-word phrase "placeholder text" is also the name of a UI
 *   concept (the grey example value inside an input). Lines that use it
 *   that way — stating the contrast rule ("placeholder text is not
 *   exempt", "placeholder text is an example value"), naming a contrast
 *   pair ("placeholder text on input background", "Placeholder text ≥
 *   4.5:1"), or recording a check outcome ("Placeholder text: N/A",
 *   "no placeholder text exists") — are concept references, not
 *   shipped placeholder copy, and are whitelisted by exact phrasing.
 * - .cursor/rules/anti-slop.mdc states the ban by naming it
 *   (`no generic "Lorem ipsum" ... copy`); that one line is whitelisted
 *   by exact phrasing.
 *
 * Check 2:
 * - Lines that state the ban itself are whitelisted by exact phrasing:
 *   DECISIONS.md D13 ("states the work was made by an AI or AI agent")
 *   and the CHECKS.md records (`No "made by AI / AI agent" wording ...`).
 *   They talk about the wording rule; they do not claim authorship.
 * - "AI-generated" (adjective, e.g. "AI-generated UI" in DECISIONS.md,
 *   "AI-generated frontend" in .cursor/rules/frontcraft.mdc) is NOT in
 *   the banned list: it describes generated UI in general, not a claim
 *   about this repo's authorship, so it is not flagged.
 *
 * Check 3 also covers benchmarks treatment/control READMEs in addition
 * to the examples, because they are docs a reader follows.
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const failures = [];
const notes = [];

function fail(check, message) {
  failures.push(`[${check}] ${message}`);
}

function note(message) {
  notes.push(message);
}

// ---------------------------------------------------------------------------
// File collection
// ---------------------------------------------------------------------------

const TEXT_EXTS = new Set([
  ".md",
  ".mdc",
  ".tsx",
  ".ts",
  ".jsx",
  ".js",
  ".mjs",
  ".css",
  ".html",
  ".json",
]);
const SKIP_DIRS = new Set(["node_modules", "dist", ".git"]);
const SKIP_FILES = new Set(["package-lock.json", "verify.mjs", "check.mjs", "qa.mjs", "check-docs.mjs"]); // lockfile hashes
// and the checker scripts themselves: they necessarily quote the patterns they detect.

function collectTextFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectTextFiles(full, out);
    } else if (entry.isFile()) {
      if (SKIP_FILES.has(entry.name)) continue;
      if (TEXT_EXTS.has(path.extname(entry.name))) out.push(full);
    }
  }
  return out;
}

const rel = (p) => path.relative(ROOT, p);
const allTextFiles = collectTextFiles(ROOT);
// llms.txt and llms-lite.txt are the repo-root entry points for web
// AIs; their extension (.txt) is outside TEXT_EXTS, so include them
// explicitly in checks 1 and 2 (check 3 covers them via LINK_FILES).
for (const name of ["llms.txt", "llms-lite.txt"]) {
  const full = path.join(ROOT, name);
  if (fs.existsSync(full)) allTextFiles.push(full);
}

/** [start, end) line range (0-based) of the section starting at startRe. */
function sectionRange(lines, startRe, endRe) {
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (startRe.test(lines[i])) {
      start = i;
      break;
    }
  }
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (endRe.test(lines[i])) {
      end = i;
      break;
    }
  }
  return [start, end];
}

/** Set of 0-based line indexes that fall inside a fenced code block. */
function fencedLineIndexes(lines) {
  const inside = new Set();
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trimStart().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) inside.add(i);
  }
  return inside;
}

// ---------------------------------------------------------------------------
// Check 1 — no TODO / FIXME / XXX / lorem / "placeholder text"
// ---------------------------------------------------------------------------

const CHECK1_PATTERNS = [
  { name: "TODO", re: /\bTODO\b/i },
  { name: "FIXME", re: /\bFIXME\b/i },
  { name: "XXX", re: /\bXXX\b/i },
  { name: "lorem", re: /lorem/i },
  { name: '"placeholder text"', re: /placeholder text/i },
];

// A line documenting the detection rule, not an instance of it: it quotes
// a grep command, joins the pattern names with | or / (the self-check's
// own pattern lists, e.g. `TODO|FIXME|...`, `TODO/FIXME/lorem`, and the
// check-2 title "No TODO / placeholder / lorem"), names the S14 table row
// ("S14 lorem / TODO"), or names the grep itself ("TODO grep").
function isGrepQuotation(line) {
  return (
    line.includes("grep -rniE") ||
    /TODO\|FIXME/.test(line) ||
    /TODO\s*\/\s*(placeholder|lorem|FIXME)/i.test(line) ||
    /lorem\s*\/\s*TODO/i.test(line) ||
    /TODO grep/i.test(line)
  );
}

// Concept references to "placeholder text" (the UI element), not shipped copy.
const PLACEHOLDER_CONCEPT_RES = [
  /placeholder text is \*?not\*? exempt/i,
  /placeholder text is an example value/i,
  /placeholder text on input background/i,
  /placeholder text ≥ 4\.5:1/i,
  /placeholder text: N\/A/i,
  // The interaction-showcase CHECKS.md sentence "so no / placeholder text
  // exists" wraps across two lines; the second line alone reads
  // "placeholder text exists." — still a check-outcome record, not copy.
  /placeholder text exists/i,
];

// The .cursor rule states the ban by naming the banned copy.
const LOREM_BAN_PHRASE_RE = /no generic "lorem ipsum"/i;

function check1() {
  let checked = 0;
  for (const file of allTextFiles) {
    const content = fs.readFileSync(file, "utf8");
    const lines = content.split("\n");
    const base = rel(file);
    const isAntiSlop = base === path.join("rules", "anti-slop.md");
    const isSelfCheck = base === path.join("skills", "self-check", "SKILL.md");
    const s14 = isAntiSlop
      ? sectionRange(lines, /^## S14\b/, /^## S\d/)
      : null;
    const check2 = isSelfCheck
      ? sectionRange(lines, /^## Check 2\b/, /^## Check \d/)
      : null;
    const fenced =
      isAntiSlop || isSelfCheck ? fencedLineIndexes(lines) : new Set();

    lines.forEach((line, i) => {
      for (const { name, re } of CHECK1_PATTERNS) {
        if (!re.test(line)) continue;
        if (isGrepQuotation(line)) continue;
        if (s14 && i >= s14[0] && i < s14[1]) continue;
        if (check2 && i >= check2[0] && i < check2[1]) continue;
        if (fenced.has(i)) continue;
        if (
          name === '"placeholder text"' &&
          PLACEHOLDER_CONCEPT_RES.some((r) => r.test(line))
        )
          continue;
        if (name === "lorem" && LOREM_BAN_PHRASE_RE.test(line)) continue;
        fail("check-1", `${base}:${i + 1}: ${name} — ${line.trim()}`);
      }
    });
    checked++;
  }
  note(`check-1: scanned ${checked} text files`);
}

// ---------------------------------------------------------------------------
// Check 2 — no "made by AI" / "AI agent" / "built by an AI" wording
// ---------------------------------------------------------------------------

const CHECK2_PATTERNS = [
  { name: '"made by AI"', re: /made by an? AI/i },
  { name: '"AI agent"', re: /AI agents?\b/i },
  { name: '"built by an AI"', re: /built by an? AI/i },
];

// Lines that state the authorship ban itself, not an authorship claim.
const CHECK2_BAN_STATEMENT_RES = [
  /states the work was made by an AI or AI agent/i, // DECISIONS.md D13
  /No "made by AI \/ AI agent" wording/i, // CHECKS.md self-check records
];

function check2() {
  let checked = 0;
  for (const file of allTextFiles) {
    const base = rel(file);
    // Deliberately unpolished benchmark material, not shipped copy.
    if (base.startsWith(`benchmarks${path.sep}control${path.sep}`)) continue;
    const lines = fs.readFileSync(file, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const { name, re } of CHECK2_PATTERNS) {
        if (!re.test(line)) continue;
        if (CHECK2_BAN_STATEMENT_RES.some((r) => r.test(line))) continue;
        fail("check-2", `${base}:${i + 1}: ${name} — ${line.trim()}`);
      }
    });
    checked++;
  }
  note(`check-2: scanned ${checked} text files (benchmarks/control excluded)`);
}

// ---------------------------------------------------------------------------
// Check 3 — every relative Markdown link resolves
// ---------------------------------------------------------------------------

const LINK_FILES = [
  "README.md",
  "AGENTS.md",
  "CLAUDE.md",
  "DECISIONS.md",
  "llms.txt",
  "llms-lite.txt",
  ...fs
    .readdirSync(path.join(ROOT, "rules"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join("rules", f)),
  ...fs
    .readdirSync(path.join(ROOT, "rules", "presets"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join("rules", "presets", f)),
  ...["landing-page", "saas-dashboard", "micro-interactions", "website-rebuild", "presentation-deck", "self-check"].map(
    (s) => path.join("skills", s, "SKILL.md"),
  ),
  ...fs
    .readdirSync(path.join(ROOT, "patterns"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join("patterns", f)),
  ...fs
    .readdirSync(path.join(ROOT, "examples"))
    .map((d) => path.join("examples", d, "README.md")),
  // (benchmark image-only dirs such as treatment/shots have no README.md
  // and are filtered out below.)
  ...fs
    .readdirSync(path.join(ROOT, "benchmarks", "treatment"))
    .map((d) => path.join("benchmarks", "treatment", d, "README.md")),
  ...fs
    .readdirSync(path.join(ROOT, "benchmarks", "control"))
    .map((d) => path.join("benchmarks", "control", d, "README.md")),
].filter((f) => fs.existsSync(path.join(ROOT, f)));

function check3() {
  let checked = 0;
  let links = 0;
  for (const file of LINK_FILES) {
    const full = path.join(ROOT, file);
    if (!fs.existsSync(full)) {
      fail("check-3", `${file}: listed doc does not exist`);
      continue;
    }
    const lines = fs.readFileSync(full, "utf8").split("\n");
    const fenced = fencedLineIndexes(lines);
    lines.forEach((line, i) => {
      if (fenced.has(i)) return;
      const re = /\[[^\]]*\]\(([^)]+)\)/g;
      let m;
      while ((m = re.exec(line)) !== null) {
        let target = m[1].trim();
        if (!target) continue;
        if (/^(https?:|mailto:|#)/i.test(target)) continue;
        target = target.split("#")[0];
        if (!target) continue;
        links++;
        const resolved = target.startsWith("/")
          ? path.join(ROOT, target.slice(1))
          : path.resolve(path.dirname(full), target);
        if (!fs.existsSync(resolved)) {
          fail(
            "check-3",
            `${file}:${i + 1}: dead link → ${m[1]} (resolves to ${rel(resolved)})`,
          );
        }
      }
    });
    checked++;
  }
  note(`check-3: checked ${links} relative links in ${checked} docs`);
}

// ---------------------------------------------------------------------------
// Check 4 — every app builds
// ---------------------------------------------------------------------------

const APPS = [
  "examples/editorial-landing",
  "examples/saas-console",
  "examples/interaction-showcase",
  "examples/presentation-deck",
  "examples/scroll-narrative",
  "examples/diagrams",
  "examples/type-specimen",
  "examples/cinematic-hero",
  "examples/carousel",
  "benchmarks/treatment/coffee-landing",
  "benchmarks/treatment/podcast-dashboard",
  "benchmarks/treatment/podcast-dashboard-dark",
  "benchmarks/control/coffee-landing",
  "benchmarks/control/podcast-dashboard",
];

function run(cmd, cwd) {
  try {
    execSync(cmd, {
      cwd,
      stdio: "pipe",
      encoding: "utf8",
      timeout: 300_000,
    });
    return { ok: true, output: "" };
  } catch (err) {
    return { ok: false, output: (err.stdout || "") + (err.stderr || "") };
  }
}

function check4() {
  for (const app of APPS) {
    const dir = path.join(ROOT, app);
    if (!fs.existsSync(path.join(dir, "node_modules"))) {
      note(`check-4: ${app} has no node_modules — running npm install`);
      const installed = run("npm install", dir);
      if (!installed.ok) {
        fail("check-4", `${app}: npm install failed\n${installed.output}`);
        continue;
      }
    }
    for (const cmd of ["npx tsc -b", "npm run build"]) {
      const r = run(cmd, dir);
      if (!r.ok) {
        const tail = r.output.trim().split("\n").slice(-25).join("\n");
        fail("check-4", `${app}: \`${cmd}\` exited non-zero\n${tail}`);
      }
    }
  }
  note(`check-4: built ${APPS.length} apps (tsc -b + npm run build each)`);
}

// ---------------------------------------------------------------------------
// Check 5 — no href="#" in shipped example / treatment app src
// ---------------------------------------------------------------------------

const HREF_APPS = [
  "examples/editorial-landing",
  "examples/saas-console",
  "examples/interaction-showcase",
  "examples/presentation-deck",
  "examples/scroll-narrative",
  "examples/diagrams",
  "examples/type-specimen",
  "examples/cinematic-hero",
  "examples/carousel",
  "benchmarks/treatment/coffee-landing",
  "benchmarks/treatment/podcast-dashboard",
  "benchmarks/treatment/podcast-dashboard-dark",
];

function check5() {
  const srcExts = new Set([".tsx", ".ts", ".jsx", ".js", ".html", ".css"]);
  let files = 0;
  for (const app of HREF_APPS) {
    const srcDir = path.join(ROOT, app, "src");
    if (!fs.existsSync(srcDir)) {
      fail("check-5", `${app}: src/ missing`);
      continue;
    }
    const srcFiles = collectTextFiles(srcDir).filter((f) =>
      srcExts.has(path.extname(f)),
    );
    for (const file of srcFiles) {
      files++;
      const lines = fs.readFileSync(file, "utf8").split("\n");
      lines.forEach((line, i) => {
        if (/href\s*=\s*["']#["']/.test(line)) {
          fail("check-5", `${rel(file)}:${i + 1}: href="#" — ${line.trim()}`);
        }
      });
    }
  }
  note(`check-5: scanned ${files} src files in ${HREF_APPS.length} apps`);
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

function check6() {
  try {
    const out = execSync("node scripts/check-docs.mjs", {
      cwd: ROOT,
      encoding: "utf8",
    });
    for (const line of out.trim().split("\n")) {
      if (line.includes("check-docs:")) note(line.trim().replace("check-docs:", "check-6:"));
    }
  } catch (err) {
    fail("check-6", `check-docs.mjs failed:\n${err.stdout ?? err.message}`);
  }
}

check1();
check2();
check3();
check4();
check5();
check6();

for (const n of notes) console.log(`  ${n}`);
if (failures.length === 0) {
  console.log("\nverify: PASS — all 6 checks passed");
  process.exit(0);
} else {
  console.log(`\nverify: FAIL — ${failures.length} failure(s):`);
  for (const f of failures) console.log(`\n${f}`);
  process.exit(1);
}
