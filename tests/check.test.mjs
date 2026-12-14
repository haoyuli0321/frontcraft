// check.mjs tests: clean fixture passes, slop fixture fails with
// every auto rule named, semi-auto rules warn, and the verifiable
// output fields (generatedAt, contentHash) behave.
//
// Run from the repo root:  node --test tests/*.test.mjs

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { cleanProject, hashCheckSource, runScript, slopProject, tmpDir, writeFiles } from "./helpers.mjs";

test("clean fixture passes every check", () => {
  const dir = cleanProject();
  const run = runScript("check.mjs", [dir, "--json"]);
  assert.equal(run.status, 0, run.stderr);
  const report = run.json();
  assert.equal(report.verdict, "PASS");
  assert.equal(report.summary.fail, 0);
  assert.equal(report.summary.warn, 0,
    `unexpected WARNs: ${report.checks.filter((c) => c.status !== "PASS").map((c) => c.id).join(", ")}`);
  assert.ok(report.checks.length >= 30, "registry should list every rule");
});

test("slop fixture fails every auto rule by name and warns on semi-auto", () => {
  const clean = runScript("check.mjs", [cleanProject(), "--json"]).json();
  const autoIds = clean.checks.filter((c) => c.mode === "auto").map((c) => c.id);
  const semiIds = clean.checks.filter((c) => c.mode === "semi").map((c) => c.id);
  assert.ok(autoIds.length >= 20, `expected 20+ auto rules, got ${autoIds.length}`);

  const run = runScript("check.mjs", [slopProject(), "--json"]);
  assert.equal(run.status, 1, "slop fixture must exit 1");
  const report = run.json();
  assert.equal(report.verdict, "FAIL");
  const byId = new Map(report.checks.map((c) => [c.id, c]));

  // Positive case for every auto rule in the registry. A newly
  // registered rule (for example an additional copy list) fails
  // this assertion until slopProject() gains a case for it.
  for (const id of autoIds) {
    assert.equal(byId.get(id)?.status, "FAIL",
      `auto rule ${id} did not FAIL on the slop fixture`);
    assert.ok(byId.get(id).findings.length > 0, `auto rule ${id} has no findings`);
  }
  for (const id of semiIds) {
    assert.equal(byId.get(id)?.status, "WARN",
      `semi-auto rule ${id} did not WARN on the slop fixture`);
  }
});

test("generatedAt and contentHash are present, stable, and content-bound", () => {
  const dir = cleanProject();
  const first = runScript("check.mjs", [dir, "--json"]).json();
  const second = runScript("check.mjs", [dir, "--json"]).json();

  assert.ok(!Number.isNaN(Date.parse(first.generatedAt)), "generatedAt parses");
  assert.match(first.contentHash, /^[0-9a-f]{64}$/);
  assert.equal(first.contentHash, second.contentHash, "hash is deterministic");
  assert.equal(first.contentHash, hashCheckSource(dir),
    "hash matches an independent recomputation over the scanned files");
  assert.match(first.contentHashScope, /scanned source files/);

  fs.appendFileSync(path.join(dir, "src", "App.tsx"), "\n// one more line\n");
  const edited = runScript("check.mjs", [dir, "--json"]).json();
  assert.notEqual(edited.contentHash, first.contentHash,
    "hash changes when the checked source changes");
});

test("human output shows the hash and timestamp", () => {
  const dir = cleanProject();
  const run = runScript("check.mjs", [dir]);
  assert.equal(run.status, 0);
  assert.match(run.stdout, /generated: \d{4}-\d{2}-\d{2}T/);
  assert.match(run.stdout, /content hash: [0-9a-f]{12}/);
  assert.match(run.stdout, /verdict: PASS/);
});

test("usage errors exit 2", () => {
  assert.equal(runScript("check.mjs", []).status, 2);
  assert.equal(runScript("check.mjs", ["/nonexistent/project"]).status, 2);
});

test("clean Chinese copy passes the K10/K11 checks", () => {
  const dir = writeFiles(tmpDir("cjk-clean-project"), {
    "package.json": JSON.stringify({
      name: "cjk-clean-fixture",
      private: true,
      dependencies: { tailwindcss: "^4.0.0" },
    }),
    "index.html": `<!doctype html>
<html lang="zh-CN"><head><title>排班表</title></head>
<body><div id="root"></div></body></html>
`,
    "src/App.tsx": `export default function App() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1>给小餐馆的排班表</h1>
      <p>员工在手机上换班，店长确认后自动更新考勤。杭州 214 家门店在用。</p>
      <button type="button">查看价格</button>
      <button type="button">开始试用</button>
    </main>
  );
}
`,
    "src/index.css": `@import "tailwindcss";
:root { --font-sans: system-ui, sans-serif; }
:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
`,
  });
  const run = runScript("check.mjs", [dir, "--json"]);
  assert.equal(run.status, 0, run.stderr);
  const byId = new Map(run.json().checks.map((c) => [c.id, c]));
  for (const id of ["K10-ban", "K10-stock", "K11-cta", "K10-warn"]) {
    assert.equal(byId.get(id)?.status, "PASS", `${id} should pass on clean Chinese copy`);
  }
});
