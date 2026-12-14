// verdict.mjs tests: aggregation from synthetic executor evidence
// (pass, fail, manual pending, hash mismatch, broken schema) plus
// one run-mode smoke over the real executors when Chromium exists.
//
// Run from the repo root:  node --test tests/*.test.mjs

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

import {
  cleanProject, findChrome, goodDist, hashTree, runScript, tmpDir,
} from "./helpers.mjs";

const MANUAL = "1,3,5,6,8,9,10,11,12,14,15";

/** Real check.mjs evidence for the clean project + synthetic qa/perf. */
function evidence({ perfStatus = "ok", qaHash = null, checkData = null } = {}) {
  const project = cleanProject();
  const dist = goodDist();
  const dir = tmpDir("verdict-evidence");
  const distHash = hashTree(dist);
  const now = new Date().toISOString();

  const check = checkData ??
    runScript("check.mjs", [project, "--json"]).json();
  const qa = {
    generatedAt: now,
    timestamp: now,
    contentHash: qaHash ?? distHash,
    contentHashScope: "dist tree (1 files)",
    target: dist,
    verdict: "PASS",
    checks: [
      "screenshots", "overflow", "console-network", "dead-controls-static",
      "dead-controls-probe", "forms", "contrast", "tap-targets", "keyboard",
    ].map((id) => ({ id, label: id, status: "PASS", evidence: [] })),
  };
  const perf = {
    generatedAt: now,
    contentHash: distHash,
    contentHashScope: "dist tree (1 files)",
    target: dist,
    verdict: perfStatus === "FAIL" ? "FAIL" : "PASS",
    widths: {
      390: {
        rows: [
          { key: "transferKiB", label: "Transfer", value: 10, status: perfStatus },
          { key: "cls", label: "CLS", value: 0, status: "ok" },
        ],
      },
    },
  };
  const files = {
    check: path.join(dir, "check.json"),
    qa: path.join(dir, "qa.json"),
    perf: path.join(dir, "perf.json"),
  };
  fs.writeFileSync(files.check, JSON.stringify(check));
  fs.writeFileSync(files.qa, JSON.stringify(qa));
  fs.writeFileSync(files.perf, JSON.stringify(perf));
  return { project, dist, files };
}

function verdict(ev, extra = []) {
  return runScript("verdict.mjs", [
    ev.project, ev.dist,
    "--check-json", ev.files.check,
    "--qa-json", ev.files.qa,
    "--perf-json", ev.files.perf,
    "--json",
    ...extra,
  ]);
}

test("manual checks pending means INCOMPLETE, exit 3", () => {
  const run = verdict(evidence());
  assert.equal(run.status, 3, run.stdout);
  const report = run.json();
  assert.equal(report.overall, "INCOMPLETE");
  assert.deepEqual(report.integrity, []);
  const byN = new Map(report.checks.map((c) => [c.n, c]));
  assert.equal(byN.get(1).status, "PENDING");
  assert.equal(byN.get(2).status, "PASS", "auto check decided by machine evidence");
  assert.equal(byN.get(13).status, "PASS");
  assert.equal(byN.get(10).status, "PENDING",
    "keyboard machine pass still has a manual remainder");
});

test("attesting every manual remainder means PASS, exit 0", () => {
  const run = verdict(evidence(), ["--manual-pass", MANUAL]);
  assert.equal(run.status, 0, run.stdout);
  const report = run.json();
  assert.equal(report.overall, "PASS");
  const check1 = report.checks.find((c) => c.n === 1);
  assert.equal(check1.status, "PASS");
  assert.match(check1.note, /attested/);
  assert.match(check1.note, /not machine-verified/);
});

test("a perf FAIL row means overall FAIL, exit 1", () => {
  const run = verdict(evidence({ perfStatus: "FAIL" }), ["--manual-pass", MANUAL]);
  assert.equal(run.status, 1);
  const report = run.json();
  assert.equal(report.overall, "FAIL");
  assert.equal(report.checks.find((c) => c.n === 13).status, "FAIL");
});

test("a manual fail means overall FAIL even when machines pass", () => {
  const run = verdict(evidence(), [
    "--manual-pass", "1,3,6,8,9,10,11,12,14,15",
    "--manual-fail", "5",
  ]);
  assert.equal(run.status, 1);
  assert.equal(run.json().overall, "FAIL");
});

test("qa/perf hash mismatch is an integrity problem, INCOMPLETE", () => {
  const run = verdict(
    evidence({ qaHash: "0".repeat(64) }),
    ["--manual-pass", MANUAL],
  );
  assert.equal(run.status, 3, run.stdout);
  const report = run.json();
  assert.equal(report.overall, "INCOMPLETE");
  assert.ok(report.integrity.some((p) => /different builds/.test(p)),
    `expected a hash-mismatch integrity problem, got: ${report.integrity.join("; ")}`);
});

test("broken executor schema is INCOMPLETE, not a crash", () => {
  const run = verdict(evidence({ checkData: { nope: true } }), ["--manual-pass", MANUAL]);
  assert.equal(run.status, 3, run.stdout);
  const report = run.json();
  assert.equal(report.overall, "INCOMPLETE");
  assert.ok(report.integrity.length >= 2,
    "missing timestamp, hash and checks are each reported");
});

test("text block is mechanical and names the pending checks", () => {
  const ev = evidence();
  const run = runScript("verdict.mjs", [
    ev.project, ev.dist,
    "--check-json", ev.files.check,
    "--qa-json", ev.files.qa,
    "--perf-json", ev.files.perf,
  ]);
  assert.equal(run.status, 3);
  assert.match(run.stdout, /HANDOVER VERDICT — /);
  assert.match(run.stdout, /Integrity: OK/);
  assert.match(run.stdout, /VERDICT: INCOMPLETE/);
  assert.match(run.stdout, /hash [0-9a-f]{12}/);
});

test("usage errors exit 2", () => {
  assert.equal(runScript("verdict.mjs", []).status, 2);
  const ev = evidence();
  assert.equal(
    runScript("verdict.mjs", [ev.project, ev.dist, "--manual-pass", "99"]).status, 2);
  assert.equal(
    runScript("verdict.mjs", [ev.project, ev.dist, "--check-json", "/nonexistent.json"]).status, 2);
});

test("run mode over the real executors", { timeout: 180_000 }, (t) => {
  if (!findChrome()) {
    t.skip("no Chromium found — set $CHROME to run browser tests");
    return;
  }
  const project = cleanProject();
  const dist = goodDist();
  const run = runScript("verdict.mjs", [
    project, dist,
    "--qa-widths", "390",
    "--qa-out", tmpDir("verdict-qa-out"),
    "--perf-runs", "1",
    "--perf-widths", "390",
    "--manual-pass", MANUAL,
    "--json",
  ]);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  const report = run.json();
  assert.equal(report.overall, "PASS");
  assert.deepEqual(report.integrity, []);
  assert.equal(report.executors.qa.contentHash, report.executors.perf.contentHash);
});
