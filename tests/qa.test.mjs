// qa.mjs and perf.mjs tests against generated dist fixtures:
// a good page passes (including the keyboard traversal: Tab stops,
// visible focus, Escape closing a dialog and returning focus), a
// broken page fails with named checks, and both executors emit
// generatedAt plus a matching contentHash for the same dist.
//
// Run from the repo root:  node --test tests/*.test.mjs
// Browser tests skip with a clear message when no Chromium is
// available; set $CHROME to point at one.

import assert from "node:assert/strict";
import { test } from "node:test";

import { brokenDist, findChrome, goodDist, hashTree, runScript, tmpDir } from "./helpers.mjs";

const chrome = findChrome();
const browserTest = (name, fn) =>
  test(name, { timeout: 180_000 }, async (t) => {
    if (!chrome) {
      t.skip("no Chromium found — set $CHROME to run browser tests");
      return;
    }
    await fn(t);
  });

function qaOn(dist) {
  return runScript("qa.mjs", [dist, "--widths", "390", "--out", tmpDir("qa-out"), "--json"]);
}

browserTest("good fixture passes qa, keyboard traversal included", () => {
  const dist = goodDist();
  const run = qaOn(dist);
  assert.equal(run.status, 0, run.stderr);
  const report = run.json();
  assert.equal(report.verdict, "PASS",
    JSON.stringify(report.checks.filter((c) => c.status === "FAIL"), null, 2));
  assert.ok(!Number.isNaN(Date.parse(report.generatedAt)), "generatedAt parses");
  assert.equal(report.timestamp, report.generatedAt, "legacy timestamp field kept");
  assert.match(report.contentHash, /^[0-9a-f]{64}$/);
  assert.equal(report.contentHash, hashTree(dist),
    "hash matches an independent recomputation over the dist tree");

  const keyboard = report.checks.find((c) => c.id === "keyboard");
  assert.ok(keyboard, "keyboard check present");
  assert.equal(keyboard.status, "PASS",
    keyboard.evidence.map((e) => `${e.level}: ${e.text}`).join("\n"));
  const evidence = keyboard.evidence.map((e) => e.text).join("\n");
  assert.match(evidence, /Tab walk: \d+ stops visited/);
  assert.match(evidence, /visible focus confirmed/);
  assert.match(evidence, /skip link is the first Tab stop/);
  assert.match(evidence, /Escape closed the overlay .* focus returned to the trigger/);
});

browserTest("broken fixture fails qa with named checks", () => {
  const run = qaOn(brokenDist());
  assert.equal(run.status, 1, "broken fixture must exit 1");
  const report = run.json();
  assert.equal(report.verdict, "FAIL");
  const byId = new Map(report.checks.map((c) => [c.id, c]));
  for (const id of ["overflow", "console-network", "dead-controls-static", "contrast", "tap-targets", "keyboard"]) {
    assert.equal(byId.get(id)?.status, "FAIL", `${id} should FAIL on the broken fixture`);
  }
  const keyboardEvidence = byId.get("keyboard").evidence.map((e) => e.text).join("\n");
  assert.match(keyboardEvidence, /no visible focus/);
  assert.match(keyboardEvidence, /Escape N\/A/,
    "no overlay triggers means Escape is reported N/A, not passed");
});

browserTest("perf emits generatedAt, verdict, and the same dist hash as qa", () => {
  const dist = goodDist();
  const qa = qaOn(dist).json();
  const run = runScript("perf.mjs", [dist, "--runs", "1", "--widths", "390", "--json"]);
  assert.equal(run.status, 0, run.stderr);
  const report = run.json();
  assert.equal(report.verdict, "PASS");
  assert.ok(!Number.isNaN(Date.parse(report.generatedAt)), "generatedAt parses");
  assert.match(report.contentHash, /^[0-9a-f]{64}$/);
  assert.equal(report.contentHash, qa.contentHash,
    "qa and perf hashes match for the same dist");
  assert.equal(report.contentHash, hashTree(dist));
});
