// Shared helpers for the executor tests.
//
// Run from the repo root:  node --test tests/*.test.mjs
//
// Fixtures are generated into temp dirs by the test code, so the
// repo carries no fixture files. Browser tests skip with a clear
// message when no Chromium is available (set $CHROME to point at
// one); check.mjs and verdict aggregation tests always run.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SCRIPTS = path.join(ROOT, "scripts");

export function tmpDir(label) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `frontcraft-test-${label}-`));
}

export function writeFiles(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return dir;
}

export function findChrome() {
  if (process.env.CHROME && fs.existsSync(process.env.CHROME)) return process.env.CHROME;
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (fs.existsSync(cache)) {
    for (const d of fs.readdirSync(cache).sort().reverse()) {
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
  return null;
}

export function runScript(script, args, { timeout = 120_000 } = {}) {
  const chrome = findChrome();
  const result = spawnSync(process.execPath, [path.join(SCRIPTS, script), ...args], {
    encoding: "utf8",
    timeout,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...(chrome ? { CHROME: chrome } : {}) },
  });
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    json: () => JSON.parse(result.stdout),
  };
}

// Content-hash construction, mirrored from the executors so tests
// can craft synthetic executor evidence with matching hashes and
// verify the real output independently.
export function hashEntries(entries) {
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

export function hashTree(dir) {
  const entries = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules" && entry.name !== ".git") walk(full);
      } else if (entry.isFile()) {
        entries.push({ rel: path.relative(dir, full).split(path.sep).join("/"), full });
      }
    }
  };
  walk(dir);
  return hashEntries(entries);
}

/** Mirror of check.mjs file selection: src tree + root index.html. */
export function hashCheckSource(projectDir) {
  const candidate = path.join(projectDir, "src");
  const srcDir = fs.existsSync(candidate) ? candidate : projectDir;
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
  collect(srcDir);
  const rootIndex = path.join(projectDir, "index.html");
  if (fs.existsSync(rootIndex) && !found.includes(rootIndex)) found.push(rootIndex);
  return hashEntries(found.map((full) => ({
    rel: path.relative(projectDir, full).split(path.sep).join("/"),
    full,
  })));
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const MARKER = "TO" + "DO"; // unfinished marker, built so repo scans stay clean

export function cleanProject() {
  const dir = tmpDir("clean-project");
  return writeFiles(dir, {
    "package.json": JSON.stringify({
      name: "clean-fixture",
      private: true,
      dependencies: { tailwindcss: "^4.0.0" },
    }),
    "index.html": `<!doctype html>
<html lang="en"><head><title>Ledger</title></head>
<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>
`,
    "src/App.tsx": `export default function App() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-semibold">Invoices, reconciled weekly</h1>
      <p className="mt-4 text-base">
        Import a bank statement and match each line against open invoices.
      </p>
      <div className="mt-8 flex gap-3">
        <button type="button" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          Save changes
        </button>
        <a href="/settings" className="rounded-md border px-4 py-2">Open settings</a>
      </div>
    </main>
  );
}
`,
    "src/index.css": `@import "tailwindcss";

:root {
  --font-sans: system-ui, -apple-system, "Segoe UI", sans-serif;
}
:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
`,
  });
}

/**
 * One project carrying a positive case for every check.mjs rule:
 * auto rules must FAIL, semi-auto rules must WARN. The coverage
 * test reads the registry from check.mjs JSON output, so a newly
 * registered rule fails the suite until a case is added here.
 */
export function slopProject() {
  const dir = tmpDir("slop-project");
  return writeFiles(dir, {
    "package.json": JSON.stringify({
      name: "slop-fixture",
      private: true,
      dependencies: { tailwindcss: "^4.0.0" },
    }),
    "index.html": `<!doctype html>
<html lang="en"><head><title>Slop</title></head>
<body><div id="root"></div></body></html>
`,
    "src/App.tsx": `import { motion } from "framer-motion";

// ${MARKER} fix this later
const spring = { stiffness: 120, damping: 14 };
const autoplay = true;
const colour = "#ff0000";

export default function App() {
  return (
    <main className="bg-gradient-to-r from-purple-500 to-blue-500">
      <p className="text-xs uppercase tracking-widest">Features</p>
      <p className="text-xs uppercase tracking-widest">Pricing</p>
      <h1>Seamless power for Priya at Acme</h1>
      <p>Look no further, this section shows 10,000+ users \u{1F600}</p>
      <p>coming soon</p>
      <h1>一站式赋能餐饮行业，打造极致体验</h1>
      <p>不仅功能强大，更是您身边的排班专家。未来已来，开启新篇章！</p>
      <button type="button">了解更多</button>
      <a href="#">Dead link</a>
      <button type="button" className="rounded-full px-4 py-2" onClick={() => {}}>
        Learn more
      </button>
      <button type="button" className="backdrop-blur-md outline-none duration-700 hover:scale-105">
        Start trial
      </button>
      <button type="button">Start trial</button>
      <button type="button">Start trial</button>
      <motion.div animate={{ width: 120 }} />
      <div className="grid grid-cols-3">
        <div className="bg-card border shadow-md rounded-md">
          <svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" /></svg>
          <h3>One</h3>
          <div className="bg-card border rounded-md">nested card</div>
        </div>
        <div>
          <svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" /></svg>
          <h3>Two</h3>
        </div>
        <div>
          <svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" /></svg>
          <h3>Three</h3>
        </div>
      </div>
      <div className="grid grid-cols-3 ground-mist" />
      <div className="ground-halo" />
      <div className="ground-ruled" />
      <p className="bg-clip-text text-transparent">Gradient words</p>
      <nav className="hidden md:flex"><a href="/a">Section A</a></nav>
      <span data-fill="price" />
      <span data-fill="date" />
      <span data-fill="name" />
      <div className="w-[123px] h-[45px] mt-[7px] text-[13px]" />
      <p>{spring.stiffness}{String(autoplay)}{colour}</p>
    </main>
  );
}
`,
    "src/index.css": `@import "tailwindcss";

:root {
  --font-sans: "Inter", sans-serif;
  --foreground: 0 0% 10%;
}
body {
  color: hsl(var(--foreground));
}
button {
  outline: none;
}
`,
  });
}

export function goodDist() {
  const dir = tmpDir("good-dist");
  return writeFiles(dir, {
    "index.html": `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ledger — invoices reconciled weekly</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; color: #16181d; background: #ffffff; }
  .skip { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .skip:focus { position: static; width: auto; height: auto; clip: auto; display: inline-block; padding: 12px 16px; }
  header { display: flex; gap: 8px; align-items: center; padding: 8px 16px; border-bottom: 1px solid #d8dbe0; }
  nav a { display: inline-block; padding: 14px 12px; color: #16181d; }
  main { max-width: 720px; margin: 0 auto; padding: 32px 16px; }
  button { min-height: 48px; padding: 12px 20px; font-size: 16px; }
  input { min-height: 48px; padding: 8px 12px; font-size: 16px; display: block; margin: 8px 0 16px; }
  :focus-visible { outline: 3px solid #0b5cad; outline-offset: 2px; }
  dialog { padding: 24px; }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header>
  <nav aria-label="Primary">
    <a href="#main">Overview</a>
    <a href="#signup">Sign up</a>
  </nav>
</header>
<main id="main">
  <h1>Invoices, reconciled weekly</h1>
  <p>Import a bank statement and match each line against open invoices.
     Unmatched lines stay listed until a person resolves them.</p>
  <button type="button" id="open-dialog" aria-haspopup="dialog" aria-controls="confirm-dialog">
    Review the import
  </button>
  <dialog id="confirm-dialog" aria-labelledby="dialog-title">
    <h2 id="dialog-title">Import ready</h2>
    <p>42 lines matched, 3 need a decision.</p>
    <button type="button" id="close-dialog">Close review</button>
  </dialog>
  <form id="signup" data-endpoint="">
    <label for="email">Work email</label>
    <input id="email" name="email" type="email" autocomplete="email" required>
    <button type="submit">Request an invite</button>
    <p role="status" id="form-status"></p>
  </form>
</main>
<script>
  const dialog = document.getElementById("confirm-dialog");
  document.getElementById("open-dialog").addEventListener("click", () => dialog.showModal());
  document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
  document.getElementById("signup").addEventListener("submit", (event) => {
    event.preventDefault();
    document.getElementById("form-status").textContent = "Invite requested.";
  });
</script>
</body>
</html>
`,
  });
}

export function brokenDist() {
  const dir = tmpDir("broken-dist");
  return writeFiles(dir, {
    "index.html": `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Broken fixture</title>
<style>
  body { margin: 0; font-family: system-ui, sans-serif; color: #16181d; background: #ffffff; }
  .wide { width: 1600px; height: 40px; background: #eeeeee; }
  .faint { color: #bbbbbb; }
  .tiny { width: 16px; height: 16px; padding: 0; outline: none; }
</style>
</head>
<body>
<main>
  <h1>Broken page</h1>
  <div class="wide"></div>
  <p class="faint">This paragraph is far too faint to read.</p>
  <a href="#">Dead link</a>
  <button type="button" class="tiny"></button>
  <img src="missing.png" alt="" width="40" height="40">
</main>
<script>
  console.error("fixture console error");
</script>
</body>
</html>
`,
  });
}
