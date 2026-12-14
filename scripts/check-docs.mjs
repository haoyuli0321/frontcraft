#!/usr/bin/env node
/**
 * frontcraft — documentation consistency check.
 *
 * Plain Node, no dependencies. Run from the repo root:
 *
 *   node scripts/check-docs.mjs
 *
 * Two failure classes, both of which have shipped before:
 *
 *   1. Skill frontmatter that is not valid YAML. An unquoted ": "
 *      inside a description value breaks parsing on GitHub and in
 *      skill loaders, silently. Every skills/*\/SKILL.md must open
 *      with a frontmatter block whose name/description values are
 *      either quoted or free of ": " and leading YAML indicators.
 *
 *   2. Stated counts that drift from the files. The anti-slop rule
 *      count, decision count, pattern file count, preset count, and
 *      example count are stated in README.md, DECISIONS.md, llms.txt,
 *      AGENTS.md and friends; each statement is compared against the
 *      actual files.
 *
 *   3. Preset chooser coverage. Every rules/presets/*.md file must be
 *      linked from both the category map and the preset table in
 *      rules/aesthetic-presets.md, and named in llms.txt — a preset
 *      file with no chooser row is unreachable in practice.
 *
 * Exit 1 and list every failure; exit 0 when consistent. Wired into
 * scripts/verify.mjs as check 6.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const notes = [];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

// ---------------------------------------------------------------------------
// 1. Skill frontmatter
// ---------------------------------------------------------------------------

const skillsDir = path.join(root, "skills");
const skillNames = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();

for (const name of skillNames) {
  const rel = `skills/${name}/SKILL.md`;
  const text = read(rel);
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) {
    failures.push(`${rel}: no frontmatter block at top of file`);
    continue;
  }
  const fields = {};
  for (const line of match[1].split("\n")) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s?(.*)$/);
    if (!kv) {
      failures.push(`${rel}: frontmatter line is not key: value — "${line}"`);
      continue;
    }
    fields[kv[1]] = kv[2];
  }
  for (const key of ["name", "description"]) {
    if (!fields[key]) {
      failures.push(`${rel}: frontmatter missing "${key}"`);
      continue;
    }
    const value = fields[key];
    const quoted =
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"));
    if (!quoted && value.includes(": ")) {
      failures.push(
        `${rel}: unquoted ": " in ${key} breaks YAML parsing — quote the value`,
      );
    }
    if (!quoted && /^[!&*?|>%@`#[\]{},-]/.test(value)) {
      failures.push(
        `${rel}: ${key} starts with a YAML indicator character — quote the value`,
      );
    }
  }
  if (fields.name && fields.name.replace(/^["']|["']$/g, "") !== name) {
    failures.push(
      `${rel}: frontmatter name "${fields.name}" does not match directory "${name}"`,
    );
  }
}
notes.push(`frontmatter: ${skillNames.length} skills checked`);

// ---------------------------------------------------------------------------
// 2. Stated counts vs actual files
// ---------------------------------------------------------------------------

const antiSlop = read("rules/anti-slop.md");
const ruleCount = (antiSlop.match(/^## S\d+/gm) ?? []).length;
const ruleMax = Math.max(
  ...[...antiSlop.matchAll(/^## S(\d+)/gm)].map((m) => Number(m[1])),
);
const decisions = read("DECISIONS.md");
const decisionCount = (decisions.match(/^## D\d+/gm) ?? []).length;
const patternCount = fs
  .readdirSync(path.join(root, "patterns"))
  .filter((f) => f.endsWith(".md")).length;
const exampleCount = fs
  .readdirSync(path.join(root, "examples"), { withFileTypes: true })
  .filter((e) => e.isDirectory()).length;
const presetCount = fs
  .readdirSync(path.join(root, "rules", "presets"))
  .filter((f) => f.endsWith(".md")).length;
const checkRegistryCount = (read("scripts/check.mjs").match(/^registerCheck\("/gm) ?? []).length;

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, "twenty-one": 21, "twenty-two": 22,
  "twenty-three": 23, "twenty-four": 24, "twenty-five": 25,
};

function statedNumber(raw) {
  const lower = raw.toLowerCase();
  return NUMBER_WORDS[lower] ?? Number(raw);
}

// Each entry: file, regex with one capture group for the stated
// number, the actual count, and what is being counted.
const COUNT_STATEMENTS = [
  ["README.md", /bans (\d+) specific template patterns/, ruleCount, "anti-slop rules"],
  ["README.md", /bans (\d+) specific instances/, ruleCount, "anti-slop rules (glossary)"],
  ["README.md", /(\w+(?:-\w+)?) files, and they deal in parameters/i, patternCount, "pattern files"],
  ["README.md", /examples\/` is (\w+) runnable Vite apps/i, exampleCount, "examples"],
  ["llms.txt", /Anti-slop bans \(S01–S(\d+)/, ruleMax, "anti-slop range"],
  ["llms.txt", /(\d+) banned patterns \(S01–S\d+\)/, ruleCount, "anti-slop rules"],
  ["llms.txt", /the (\d+) architecture decisions/, decisionCount, "decisions"],
  ["AGENTS.md", /(\d+) banned cheap-AI-page patterns/, ruleCount, "anti-slop rules"],
  ["AGENTS.md", /patterns\/` holds (\d+) recipes/, patternCount, "pattern files"],
  ["AGENTS.md", /examples\/` \((\w+) apps/i, exampleCount, "examples"],
  ["rules/aesthetic-presets.md", /anti-slop\.md` \(S01–S(\d+)\)/, ruleMax, "anti-slop range"],
  [".cursor/rules/anti-slop.mdc", /lists (\d+) banned/, ruleCount, "anti-slop rules"],
  ["DECISIONS.md", /# (\d+) banned slop patterns/, ruleCount, "anti-slop rules"],
  ["llms-lite.txt", /The (\d+) bans \(S01–S\d+\)/, ruleCount, "anti-slop rules (lite)"],
  ["llms-lite.txt", /The \d+ bans \(S01–S(\d+)\)/, ruleMax, "anti-slop range (lite)"],
  ["rules/core.md", /## The (\d+) bans/, ruleCount, "anti-slop rules (core)"],
  ["rules/aesthetic-presets.md", /## The (\w+) presets/i, presetCount, "preset files"],
  ["README.md", /chooser for (\w+) named directions/i, presetCount, "preset files (README)"],
  ["README.md", /records the (\d+) decisions/, decisionCount, "decisions (README)"],
  ["README.md", /Two of the (\w+) examples/i, exampleCount, "examples (README intro)"],
  ["DECISIONS.md", /The (\w+) presets moved/i, presetCount, "preset files (D34)"],
  ["rules/core.md", /source rules, (\d+) checks/, checkRegistryCount, "check.mjs registry (core)"],
  ["llms.txt", /source checker: (\d+) rules/, checkRegistryCount, "check.mjs registry (llms)"],
  ["DECISIONS.md", /source checker \((\d+) rules, no deps\)/, checkRegistryCount, "check.mjs registry (tree)"],
];

for (const [rel, pattern, actual, what] of COUNT_STATEMENTS) {
  const text = read(rel);
  const match = text.match(pattern);
  if (!match) {
    failures.push(
      `${rel}: could not find the stated ${what} count (pattern ${pattern}) — statement moved or reworded; update check-docs.mjs`,
    );
    continue;
  }
  const stated = statedNumber(match[1]);
  if (stated !== actual) {
    failures.push(
      `${rel}: states ${match[1]} ${what}, actual is ${actual} — sync the count`,
    );
  }
}
notes.push(
  `counts: ${ruleCount} anti-slop rules (S01–S${ruleMax}), ${decisionCount} decisions, ${patternCount} pattern files, ${exampleCount} examples, ${presetCount} presets, ${checkRegistryCount} source checks`,
);

// ---------------------------------------------------------------------------
// 3. Preset chooser coverage
// ---------------------------------------------------------------------------

const presetFiles = fs
  .readdirSync(path.join(root, "rules", "presets"))
  .filter((f) => f.endsWith(".md"))
  .sort();
const chooser = read("rules/aesthetic-presets.md");
// llms.txt names presets in prose, not links, so coverage there is
// checked by display name. A preset file with no entry here fails
// on purpose: add its display name when adding the preset.
const PRESET_DISPLAY_NAMES = {
  "precision-saas.md": "Precision SaaS",
  "editorial-warm.md": "Editorial Warm",
  "dark-technical.md": "Dark Technical",
  "swiss-modern.md": "Swiss Modern",
  "paper-and-ink.md": "Paper & Ink",
  "paper-desk.md": "Paper Desk",
  "type-specimen.md": "Type Specimen",
};
const mapStart = chooser.indexOf("Category → preset map");
const mapEnd = chooser.indexOf("\n---", mapStart);
const tableStart = chooser.search(/^## The \w+ presets/im);
if (mapStart === -1 || mapEnd === -1 || tableStart === -1) {
  failures.push(
    "rules/aesthetic-presets.md: category map or preset table heading not found — coverage check cannot run; update check-docs.mjs",
  );
} else {
  const categoryMap = chooser.slice(mapStart, mapEnd);
  const presetTable = chooser.slice(tableStart);
  const llms = read("llms.txt");
  for (const file of presetFiles) {
    const link = `(presets/${file})`;
    if (!categoryMap.includes(link)) {
      failures.push(
        `rules/aesthetic-presets.md: category map has no row linking presets/${file} — every preset file needs a category row`,
      );
    }
    if (!presetTable.includes(link)) {
      failures.push(
        `rules/aesthetic-presets.md: preset table has no row linking presets/${file}`,
      );
    }
    const displayName = PRESET_DISPLAY_NAMES[file];
    if (!displayName) {
      failures.push(
        `scripts/check-docs.mjs: no display name recorded for preset ${file} — add one to PRESET_DISPLAY_NAMES`,
      );
    } else if (!llms.includes(displayName)) {
      failures.push(`llms.txt: preset "${displayName}" (${file}) is not named`);
    }
  }
  notes.push(`preset coverage: ${presetFiles.length} presets in chooser + llms.txt`);
}

// ---------------------------------------------------------------------------

for (const note of notes) console.log(`  check-docs: ${note}`);
if (failures.length === 0) {
  console.log("check-docs: PASS");
  process.exit(0);
}
console.log(`check-docs: FAIL — ${failures.length} failure(s):`);
for (const failure of failures) console.log(`  ${failure}`);
process.exit(1);
