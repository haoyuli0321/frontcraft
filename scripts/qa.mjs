#!/usr/bin/env node
/**
 * frontcraft — browser QA executor (self-check render gate).
 *
 * Plain Node (>= 22, for the global WebSocket), no dependencies.
 * Drives a headless Chromium over CDP, renders the page at each
 * width, and runs the correctness checks the self-check skill
 * asks for: screenshots as evidence, horizontal overflow, console
 * and network errors, dead controls (static scan plus a click
 * probe), form smoke, contrast sampling, and tap-target sizes.
 * It detects errors; it does not score design quality.
 *
 *   node scripts/qa.mjs <dist-dir | http(s)://url> [options]
 *
 * Options:
 *   --out <dir>              report dir for screenshots
 *                            (default ./qa-report).
 *   --widths <w,w,...>       viewport widths
 *                            (default 1440,1024,768,390).
 *   --json                   machine-readable report on stdout.
 *
 * Browser discovery: $CHROME, else the Playwright browser cache
 * (~/.cache/ms-playwright, headless shell preferred), else common
 * system paths. Exit 1 when any check FAILs, 2 on a runtime error
 * (no browser, target unreachable), 0 otherwise. WARN rows are
 * reported and never block.
 *
 * Method notes (what the checks can and cannot prove):
 * - Static scans see the page as loaded, before interaction.
 *   Content that only appears after a click (dialogs, menus) is
 *   covered only by the click probe opening it, not re-scanned.
 * - The click probe dispatches a synthetic focus/pointerdown/up/
 *   click sequence, not hit-tested pointer input: a control covered
 *   by an overlay still receives the click here. "Something changed" (DOM mutation, URL, scroll,
 *   focus landing elsewhere, dialog/expanded/checked state) is
 *   evidence the control is wired, not that it did the right
 *   thing. No observable change is SUSPECT (WARN), not proof of
 *   death: clipboard copies, downloads and canvas-only updates
 *   are invisible to the probe. At most 40 controls per width are
 *   probed, in DOM order; the report says when the cap is hit.
 * - Form smoke blocks real submission: a capture-phase submit
 *   listener preventDefaults every submit, and CDP Fetch fails
 *   any non-localhost request the submit triggers, so nothing
 *   leaves the machine. A form declaring data-endpoint="" sends
 *   nothing by design; that is a pass, not a failure.
 * - Contrast composites the effective background up the ancestor
 *   chain. Gradient, image, or transparent-to-canvas backgrounds
 *   cannot be reduced to one colour, so those samples are
 *   INDETERMINATE (WARN, listed), never FAIL. Text over a
 *   photograph still needs a human look at the screenshot.
 * - Overflow FAILs on documentElement.scrollWidth exceeding the
 *   viewport. Elements sticking out but clipped by an ancestor
 *   (off-canvas drawers, scrollers) are listed as WARN evidence,
 *   not failures, because the page itself does not scroll sideways.
 * - Tap targets use the WCAG inline exception: a link flowing
 *   inside paragraph text is exempt. Checkbox/radio targets count
 *   their associated label, which is what a finger actually hits.
 * - A third-party font stylesheet that fails to load is a WARN,
 *   not a FAIL: the token file must carry a fallback stack that
 *   renders the same roles, and that fallback is what rendered.
 *   First-party load failures stay FAIL.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";

const HEIGHTS = { 1440: 900, 1024: 768, 768: 1024, 390: 844, 320: 700 };
const PROBE_CAP = 40;
const FORM_CAP = 5;

// ---------------------------------------------------------------------
// In-page checks. installQa is serialized and injected before page
// script runs; it must stay self-contained (no closure references).
// ---------------------------------------------------------------------
function installQa() {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const text = (el) => (el.textContent || "").replace(/\s+/g, " ").trim();
  const snippet = (s, n = 48) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

  function describe(el, withText = true) {
    if (!el || !el.tagName) return String(el);
    let d = el.tagName.toLowerCase();
    if (el.id) d += "#" + el.id;
    const cls = [...el.classList].slice(0, 3);
    if (cls.length) d += "." + cls.join(".");
    // el.type defaults to "submit" for <button> even outside a form;
    // only report a type the markup actually declared (inputs: text).
    const type = el.getAttribute && el.getAttribute("type");
    if (type) d += `[type=${type}]`;
    else if (el.tagName === "INPUT") d += "[type=text]";
    if (withText) {
      const t = snippet(text(el), 40);
      if (t) d += ` "${t}"`;
    }
    return d;
  }

  function selectorPath(el) {
    const parts = [];
    for (let n = el; n && n.tagName && n !== document.documentElement; n = n.parentElement) {
      let part = n.tagName.toLowerCase();
      if (n.id) { parts.unshift(part + "#" + n.id); break; }
      const parent = n.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.tagName === n.tagName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(n) + 1})`;
      }
      parts.unshift(part);
    }
    return parts.join(" > ");
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    if (r.width < 2 && r.height < 2) return false; // visually-hidden (sr-only) pattern
    if (el.checkVisibility) {
      return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    }
    for (let n = el; n && n.tagName; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false;
    }
    return true;
  }

  function accessibleName(el) {
    const aria = (el.getAttribute("aria-label") || "").trim();
    if (aria) return aria;
    const labelledby = el.getAttribute("aria-labelledby");
    if (labelledby) {
      const t = labelledby.split(/\s+/)
        .map((id) => document.getElementById(id))
        .filter(Boolean).map(text).join(" ").trim();
      if (t) return t;
    }
    if (el.tagName === "INPUT" && el.value) return String(el.value).trim();
    const own = text(el);
    if (own) return own;
    const img = el.querySelector && el.querySelector("img[alt]");
    if (img && img.alt.trim()) return img.alt.trim();
    return (el.getAttribute("title") || "").trim();
  }

  // ---- overflow + text clipping ------------------------------------
  function overflow() {
    const cw = document.documentElement.clientWidth;
    const sw = document.documentElement.scrollWidth;
    const offenders = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      const over = Math.max(r.right - cw, -r.left);
      if (over <= 1) continue;
      if (!isVisible(el)) continue;
      // Nearest clipping ancestor decides: an auto/scroll ancestor is
      // an intentional scroller (wide table in a scroll region) and
      // not a finding; hidden/clip means content is cut off or parked
      // off-canvas, which is WARN evidence when the page itself fits.
      let clipped = false, inScroller = false;
      for (let n = el.parentElement; n && n.tagName; n = n.parentElement) {
        const ox = getComputedStyle(n).overflowX;
        if (ox === "auto" || ox === "scroll") { inScroller = true; break; }
        if (ox === "hidden" || ox === "clip") { clipped = true; break; }
      }
      if (inScroller) continue;
      offenders.push({
        el: describe(el), path: selectorPath(el),
        overflowPx: Math.round(over), clipped,
      });
    }
    offenders.sort((a, b) => b.overflowPx - a.overflowPx);
    // Drop descendants of an already-listed offender: one culprit
    // subtree is one finding, not one per nested box.
    const kept = [];
    for (const o of offenders) {
      if (kept.some((k) => o.path.startsWith(k.path + " > "))) continue;
      kept.push(o);
      if (kept.length >= 10) break;
    }
    const clipping = [];
    for (const el of document.querySelectorAll("body *")) {
      if (clipping.length >= 10) break;
      if (el.clientWidth <= 0 || el.scrollWidth <= el.clientWidth + 1) continue;
      if (!text(el)) continue;
      const s = getComputedStyle(el);
      if (s.overflowX !== "hidden" && s.overflowX !== "clip") continue;
      if (s.textOverflow === "ellipsis") continue; // designed truncation
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue; // visually-hidden helpers
      clipping.push({
        el: describe(el),
        clippedPx: el.scrollWidth - el.clientWidth,
      });
    }
    return { clientWidth: cw, scrollWidth: sw, offenders: kept, clipping };
  }

  // ---- dead controls, static ---------------------------------------
  function deadStatic() {
    const findings = [];
    for (const a of document.querySelectorAll("a")) {
      if (!isVisible(a)) continue;
      const href = a.getAttribute("href");
      if (href === null) findings.push({ kind: "anchor-no-href", el: describe(a) });
      else if (href.trim() === "" || href.trim() === "#")
        findings.push({ kind: "anchor-dead-href", el: describe(a), href });
      else if (/^\s*javascript:/i.test(href))
        findings.push({ kind: "anchor-javascript-href", el: describe(a), href: snippet(href, 60) });
    }
    const named = "button, a[href], [role=button], [role=link], input[type=button], input[type=submit]";
    for (const el of document.querySelectorAll(named)) {
      if (!isVisible(el)) continue;
      if (!accessibleName(el)) findings.push({ kind: "no-accessible-name", el: describe(el) });
    }
    for (const img of document.images) {
      if (img.complete && img.naturalWidth === 0) {
        findings.push({
          kind: "broken-image", el: describe(img),
          src: snippet(img.getAttribute("src") || "(no src)", 80),
        });
      }
    }
    return findings;
  }

  // ---- contrast ------------------------------------------------------
  function parseColor(str) {
    if (!str) return null;
    str = str.trim().toLowerCase();
    if (str === "transparent") return [0, 0, 0, 0];
    let m = str.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
      return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
    m = str.match(/^hsla?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean);
      const h = parseFloat(p[0]) / 360, s = parseFloat(p[1]) / 100, l = parseFloat(p[2]) / 100;
      const a = p.length > 3 ? parseFloat(p[3]) : 1;
      const f = (n) => {
        const k = (n + h * 12) % 12;
        return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      };
      return [f(0) * 255, f(8) * 255, f(4) * 255, a];
    }
    m = str.match(/^okl(ch|ab)\(([^)]+)\)$/);
    if (m) {
      // Tailwind v4 tokens are oklch; opacity modifiers and color-mix
      // serialize as oklab. Both share the OKLab -> sRGB matrix.
      const p = m[2].split(/[\s/]+/).filter(Boolean);
      const L = parseFloat(p[0]) > 1 ? parseFloat(p[0]) / 100 : parseFloat(p[0]);
      const a = p.length > 3 ? parseFloat(p[3]) : 1;
      let labA, labB;
      if (m[1] === "ch") {
        const C = parseFloat(p[1]);
        const H = (parseFloat(p[2]) || 0) * Math.PI / 180;
        labA = C * Math.cos(H); labB = C * Math.sin(H);
      } else {
        labA = parseFloat(p[1]); labB = parseFloat(p[2]);
      }
      const l = (L + 0.3963377774 * labA + 0.2158037573 * labB) ** 3;
      const mm = (L - 0.1055613458 * labA - 0.0638541728 * labB) ** 3;
      const s = (L - 0.0894841775 * labA - 1.2914855480 * labB) ** 3;
      const lin = [
        4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * mm + 1.7076147010 * s,
      ];
      const gamma = (v) => {
        v = Math.max(0, Math.min(1, v));
        return (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255;
      };
      return [gamma(lin[0]), gamma(lin[1]), gamma(lin[2]), a];
    }
    m = str.match(/^color\(srgb\s+([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s/]+/).filter(Boolean).map(Number);
      return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1];
    }
    return null; // lab(), color-mix leftovers, etc: indeterminate
  }

  function composite(top, bottom) {
    const a = top[3] + bottom[3] * (1 - top[3]);
    if (a === 0) return [0, 0, 0, 0];
    const ch = (i) => (top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / a;
    return [ch(0), ch(1), ch(2), a];
  }

  function luminance([r, g, b]) {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function effectiveBackground(el) {
    let acc = [0, 0, 0, 0];
    for (let n = el; n && n.tagName; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== "none" && acc[3] < 0.999) {
        return { indeterminate: s.backgroundImage.includes("gradient") ? "gradient background" : "image background" };
      }
      const layer = parseColor(s.backgroundColor);
      if (layer === null && acc[3] < 0.999) return { indeterminate: "unparseable background colour" };
      if (layer) acc = composite(acc, layer);
      if (acc[3] >= 0.999) return { color: acc };
    }
    return { indeterminate: "transparent to canvas" };
  }

  function contrast() {
    const failures = [], indeterminate = [];
    let sampled = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    for (let node = walker.nextNode(); node && sampled < 2000; node = walker.nextNode()) {
      const t = node.textContent.replace(/\s+/g, " ").trim();
      if (!t) continue;
      const el = node.parentElement;
      if (!el || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(el.tagName)) continue;
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue; // visually-hidden helpers
      sampled++;
      const style = getComputedStyle(el);
      const fg = parseColor(style.color);
      const bg = effectiveBackground(el);
      const key = describe(el) + "|" + snippet(t, 32);
      if (!fg || bg.indeterminate) {
        if (!seen.has("i" + key)) {
          seen.add("i" + key);
          indeterminate.push({
            el: describe(el, false), text: snippet(t, 40),
            reason: !fg ? "unparseable text colour" : bg.indeterminate,
          });
        }
        continue;
      }
      const fgSolid = fg[3] < 0.999 ? composite(fg, bg.color) : fg;
      const ratio = (Math.max(luminance(fgSolid), luminance(bg.color)) + 0.05) /
        (Math.min(luminance(fgSolid), luminance(bg.color)) + 0.05);
      const size = parseFloat(style.fontSize);
      const weight = style.fontWeight === "bold" ? 700 : parseInt(style.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      if (ratio < need && !seen.has(key)) {
        seen.add(key);
        failures.push({
          el: describe(el, false), text: snippet(t, 40),
          ratio: Math.round(ratio * 100) / 100, need,
          fontSize: Math.round(size * 10) / 10, large,
        });
      }
    }
    failures.sort((a, b) => a.ratio - b.ratio);
    return {
      sampled,
      failures: failures.slice(0, 15), failureCount: failures.length,
      indeterminate: indeterminate.slice(0, 5), indeterminateCount: indeterminate.length,
    };
  }

  // ---- tap targets ---------------------------------------------------
  function tapTargets() {
    const sel = "a[href], button, input, select, textarea, summary, " +
      "[role=button], [role=link], [role=tab], [role=switch], [role=checkbox]";
    const fail = [], warn = [];
    let measured = 0, exemptInline = 0;
    for (const el of document.querySelectorAll(sel)) {
      if (el.tagName === "INPUT" && el.type === "hidden") continue;
      if (el.disabled || el.getAttribute("aria-disabled") === "true") continue;
      if (!isVisible(el)) continue;
      // WCAG inline exception: link flowing inside surrounding text.
      const parent = el.parentElement;
      if (el.tagName === "A" && getComputedStyle(el).display === "inline" &&
          parent && text(parent).length > text(el).length + 2) {
        exemptInline++;
        continue;
      }
      let r = el.getBoundingClientRect();
      // A checkbox/radio's label is part of the real hit area.
      if (el.tagName === "INPUT" && (el.type === "checkbox" || el.type === "radio") && el.labels && el.labels[0]) {
        const lr = el.labels[0].getBoundingClientRect();
        if (lr.width * lr.height > r.width * r.height) r = lr;
      }
      measured++;
      const w = Math.round(r.width), h = Math.round(r.height);
      if (w < 24 || h < 24) fail.push({ el: describe(el), w, h });
      else if (w < 44 || h < 44) warn.push({ el: describe(el), w, h });
    }
    return { measured, exemptInline, fail: fail.slice(0, 15), failCount: fail.length,
             warn: warn.slice(0, 15), warnCount: warn.length };
  }

  // ---- click probe -----------------------------------------------------
  function probeCandidates() {
    const sel = "button, [role=button], [role=tab], [role=switch], [role=checkbox], " +
      "[role=menuitem], summary, input[type=button], input[type=checkbox], input[type=radio], a[href^='#']";
    const out = [];
    for (const el of document.querySelectorAll(sel)) {
      if (!isVisible(el)) continue;
      if (el.disabled || el.getAttribute("aria-disabled") === "true") continue;
      if (el.tagName === "BUTTON") {
        const type = (el.getAttribute("type") || (el.form ? "submit" : "button")).toLowerCase();
        if (type === "submit" || type === "reset") continue; // forms are their own check
      }
      if (el.tagName === "A") {
        const href = el.getAttribute("href") || "";
        if (href.length < 2) continue; // dead hrefs are the static check's finding
      }
      const id = out.length;
      el.setAttribute("data-qa-probe", String(id));
      out.push({ id, el: describe(el) });
    }
    return out;
  }

  // A real activation is focus + pointerdown/up + click. Menus and
  // tabs commonly open on pointerdown, so el.click() alone would
  // report live controls as dead.
  function fireClick(el) {
    if (el.focus) el.focus({ preventScroll: true });
    const opts = { bubbles: true, cancelable: true, view: window, button: 0 };
    el.dispatchEvent(new PointerEvent("pointerdown", { ...opts, pointerId: 1, pointerType: "mouse", isPrimary: true }));
    el.dispatchEvent(new MouseEvent("mousedown", opts));
    el.dispatchEvent(new PointerEvent("pointerup", { ...opts, pointerId: 1, pointerType: "mouse", isPrimary: true }));
    el.dispatchEvent(new MouseEvent("mouseup", opts));
    el.click();
  }

  async function probeOne(id) {
    const el = document.querySelector(`[data-qa-probe="${id}"]`);
    if (!el) return { missing: true };
    el.scrollIntoView({ block: "center" });
    await sleep(60);
    const openCount = () =>
      document.querySelectorAll("dialog[open]").length +
      [...document.querySelectorAll("[role=dialog], [role=alertdialog]")].filter(isVisible).length;
    const expandedCount = () => document.querySelectorAll("[aria-expanded=true]").length;
    const before = {
      url: location.href, scrollY: Math.round(scrollY),
      focus: document.activeElement, dialogs: openCount(), expanded: expandedCount(),
      checked: "checked" in el ? el.checked : el.getAttribute("aria-checked"),
      pressed: el.getAttribute("aria-pressed"),
    };
    let mutations = 0;
    const observer = new MutationObserver((records) => {
      for (const rec of records) {
        if (rec.type === "attributes" && rec.attributeName === "data-qa-probe") continue;
        mutations++;
      }
    });
    observer.observe(document.documentElement, {
      subtree: true, childList: true, attributes: true, characterData: true,
    });
    let clickError = null;
    try { fireClick(el); } catch (e) { clickError = String(e && e.message || e); }
    await sleep(180);
    observer.disconnect();
    const afterFocus = document.activeElement;
    const changed = {
      url: location.href !== before.url,
      scroll: Math.abs(Math.round(scrollY) - before.scrollY) > 2,
      mutations,
      // Focus landing on the clicked control itself proves nothing;
      // focus moving somewhere else (dialog, field) is a response.
      focus: afterFocus !== before.focus && afterFocus !== el && afterFocus !== document.body,
      dialogs: openCount() !== before.dialogs,
      expanded: expandedCount() !== before.expanded,
      checked: ("checked" in el ? el.checked : el.getAttribute("aria-checked")) !== before.checked,
      pressed: el.getAttribute("aria-pressed") !== before.pressed,
    };
    const alive = changed.url || changed.scroll || changed.mutations > 0 || changed.focus ||
      changed.dialogs || changed.expanded || changed.checked || changed.pressed;
    // Restore where feasible: close dialogs this click opened,
    // collapse what it expanded, send Escape for menus/popovers.
    for (const d of document.querySelectorAll("dialog[open]")) {
      if (before.dialogs === 0) { try { d.close(); } catch { /* already closed */ } }
    }
    if (el.getAttribute("aria-expanded") === "true" && before.expanded < expandedCount()) {
      try { fireClick(el); } catch { /* leave as-is */ }
      await sleep(60);
    }
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    if (document.activeElement) {
      document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    }
    await sleep(40);
    return { alive, changed, clickError, urlAfter: location.href };
  }

  function probeCleanup() {
    for (const el of document.querySelectorAll("[data-qa-probe]")) el.removeAttribute("data-qa-probe");
    return true;
  }

  // ---- forms -----------------------------------------------------------
  function fieldLabelled(el) {
    if (el.labels && el.labels.length && [...el.labels].some((l) => text(l))) return true;
    if ((el.getAttribute("aria-label") || "").trim()) return true;
    const labelledby = el.getAttribute("aria-labelledby");
    if (labelledby && labelledby.split(/\s+/).some((id) => {
      const n = document.getElementById(id);
      return n && text(n);
    })) return true;
    return false;
  }

  function formFields(form) {
    return [...form.querySelectorAll("input, select, textarea")].filter((el) => {
      if (el.tagName === "INPUT" && ["hidden", "submit", "button", "reset", "image"].includes(el.type)) return false;
      return true;
    });
  }

  function formsCollect() {
    // Capture-phase guard: no native submission ever leaves, while
    // the page's own submit handlers still run and stay observable.
    if (!window.__qaFormGuard) {
      window.__qaFormGuard = true;
      window.__qaSubmits = 0;
      document.addEventListener("submit", (e) => {
        window.__qaSubmits++;
        e.preventDefault();
      }, true);
    }
    return [...document.forms].map((form, i) => {
      const fields = formFields(form).map((el) => {
        const hint = `${el.type || ""} ${el.name || ""} ${el.id || ""}`.toLowerCase();
        const wantsAutocomplete =
          ["email", "tel", "password"].includes(el.type) ||
          /(^|[\s_-])(e-?mail|tel|phone|user(name)?|full-?name|first-?name|last-?name|name)([\s_-]|$)/.test(hint);
        return {
          el: describe(el), type: el.type || el.tagName.toLowerCase(),
          labelled: fieldLabelled(el),
          autocomplete: el.getAttribute("autocomplete"),
          wantsAutocomplete,
          required: !!el.required,
        };
      });
      return {
        index: i, el: describe(form), fields,
        requiredCount: fields.filter((f) => f.required).length,
        novalidate: form.noValidate,
        dataEndpoint: form.getAttribute("data-endpoint"),
        hasSubmit: !!form.querySelector("button[type=submit], input[type=submit], button:not([type])"),
      };
    });
  }

  function errorTexts(form) {
    const out = new Set();
    const scope = form.parentElement || form;
    for (const el of scope.querySelectorAll("[role=alert], [aria-invalid=true], [class*=error i], [class*=invalid i]")) {
      if (isVisible(el) && text(el)) out.add(snippet(text(el), 80));
    }
    return [...out];
  }

  async function formSubmit(form, fill) {
    const fields = formFields(form);
    if (fill) {
      const samples = {
        email: "qa@example.com", tel: "5550101234", password: "QaTest123!",
        url: "https://example.com", number: "42", date: "2026-01-15",
        time: "10:30", search: "qa", text: "QA test",
      };
      for (const el of fields) {
        if (el.tagName === "SELECT") {
          const opt = [...el.options].find((o) => o.value) || el.options[0];
          if (opt) el.value = opt.value;
        } else if (el.type === "checkbox" || el.type === "radio") {
          el.checked = true;
        } else {
          let value = samples[el.type] || "QA test";
          const hint = `${el.name || ""} ${el.id || ""}`.toLowerCase();
          if (/name/.test(hint) && el.type === "text") value = "QA Tester";
          if (/e-?mail/.test(hint)) value = samples.email;
          // Native setter so framework-controlled inputs see the change.
          const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
          if (setter) setter.call(el, value); else el.value = value;
        }
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else {
      for (const el of fields) {
        if (el.type === "checkbox" || el.type === "radio") el.checked = false;
        else if (el.tagName === "SELECT") el.selectedIndex = 0;
        else el.value = "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    const errorsBefore = new Set(errorTexts(form));
    const submitsBefore = window.__qaSubmits || 0;
    const urlBefore = location.href;
    let mutations = 0;
    const observer = new MutationObserver((records) => { mutations += records.length; });
    observer.observe(document.documentElement, {
      subtree: true, childList: true, attributes: true, characterData: true,
    });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const submitBtn = form.querySelector("button[type=submit], input[type=submit], button:not([type])");
    let triggerError = null;
    try {
      if (submitBtn && isVisible(submitBtn)) submitBtn.click();
      else form.requestSubmit();
    } catch (e) { triggerError = String(e && e.message || e); }
    await sleep(600);
    observer.disconnect();
    const invalid = fields.filter((el) => !el.validity.valid).map(describe);
    const firstInvalid = fields.find((el) => !el.validity.valid) || null;
    return {
      submitFired: (window.__qaSubmits || 0) > submitsBefore,
      mutations,
      urlChanged: location.href !== urlBefore,
      valid: form.checkValidity(),
      invalid,
      focusOnFirstInvalid: !!firstInvalid && document.activeElement === firstInvalid,
      ariaInvalid: form.querySelectorAll("[aria-invalid=true]").length,
      newErrors: errorTexts(form).filter((t) => !errorsBefore.has(t)),
      triggerError,
    };
  }

  window.__qa = {
    overflow, deadStatic, contrast, tapTargets,
    probeCandidates, probeOne, probeCleanup,
    formsCollect,
    formEmptySubmit: (i) => formSubmit(document.forms[i], false),
    formFillSubmit: (i) => formSubmit(document.forms[i], true),
  };
}

// ---------------------------------------------------------------------
// Harness: same shape as scripts/perf.mjs.
// ---------------------------------------------------------------------
function parseArgs(argv) {
  const opts = { out: "./qa-report", widths: [1440, 1024, 768, 390], json: false, target: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") opts.out = argv[++i];
    else if (a === "--widths") opts.widths = argv[++i].split(",").map(Number);
    else if (a === "--json") opts.json = true;
    else if (!a.startsWith("--")) opts.target = a;
    else throw new Error(`unknown option ${a}`);
  }
  if (!opts.target) throw new Error("usage: node scripts/qa.mjs <dist-dir | url> [--out <dir>] [--widths 1440,1024,768,390] [--json]");
  if (!opts.widths.length || opts.widths.some((w) => !Number.isFinite(w) || w <= 0))
    throw new Error(`--widths must be positive numbers, got ${opts.widths}`);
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
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "frontcraft-qa-"));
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
  proc.kill();
  throw new Error("Chromium did not start (no DevToolsActivePort)");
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

// ---------------------------------------------------------------------
// Check bookkeeping: evidence lines carry a level; a check's status
// is the worst level it collected. PASS < WARN < FAIL.
// ---------------------------------------------------------------------
const LEVEL_RANK = { info: 0, warn: 1, fail: 2 };
function makeCheck(id, label) {
  return { id, label, status: "PASS", evidence: [] };
}
function addEvidence(check, level, text, width) {
  check.evidence.push({ level, ...(width ? { width } : {}), text });
  const status = level === "fail" ? "FAIL" : level === "warn" ? "WARN" : "PASS";
  if (LEVEL_RANK[level] > { PASS: 0, WARN: 1, FAIL: 2 }[check.status]) check.status = status;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function evaluate(S, expression) {
  const { result, exceptionDetails } = await S("Runtime.evaluate", {
    expression, returnByValue: true, awaitPromise: true,
  });
  if (exceptionDetails) {
    const desc = exceptionDetails.exception?.description || exceptionDetails.text || "evaluate failed";
    throw new Error(desc.split("\n")[0]);
  }
  return result.value;
}

// Open one page at one width, collecting console/network evidence
// for the whole session (load, static scans, click probe).
async function openPage(cdp, url, width, tag) {
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const S = (m, p) => cdp.send(m, p, sessionId);
  const events = []; // { level: fail|warn, kind, text, tag }
  const push = (level, kind, text) => events.push({ level, kind, text: String(text).slice(0, 300), tag });

  cdp.on("Runtime.consoleAPICalled", (p, sid) => {
    if (sid !== sessionId || (p.type !== "error" && p.type !== "warning")) return;
    const text = p.args.map((a) => a.value ?? a.description ?? a.type).join(" ");
    push(p.type === "error" ? "fail" : "warn", `console.${p.type === "error" ? "error" : "warn"}`, text);
  });
  cdp.on("Runtime.exceptionThrown", (p, sid) => {
    if (sid !== sessionId) return;
    const d = p.exceptionDetails;
    push("fail", "uncaught exception", d.exception?.description?.split("\n")[0] || d.text);
  });
  cdp.on("Log.entryAdded", (p, sid) => {
    if (sid !== sessionId || p.entry.level !== "error") return;
    // Failed-resource log lines duplicate the Network evidence below.
    if (p.entry.source === "network") return;
    push("fail", "log error", p.entry.text);
  });
  // A third-party font stylesheet that cannot load (restricted
  // network, CDN down) is a WARN, not a page defect: the token file
  // is required to carry a fallback stack that renders the same
  // roles (design-tokens §2.4), and that is what rendered. First-party
  // failures and every other resource type stay FAIL.
  const pageHost = (() => { try { return new URL(url).host; } catch { return ""; } })();
  const requestUrls = new Map();
  const isThirdPartyFont = (reqUrl, type) => {
    if (type !== "Stylesheet" && type !== "Font") return false;
    try { return new URL(reqUrl).host !== pageHost; } catch { return false; }
  };
  cdp.on("Network.requestWillBeSent", (p, sid) => {
    if (sid !== sessionId) return;
    requestUrls.set(p.requestId, p.request.url);
  });
  cdp.on("Network.responseReceived", (p, sid) => {
    if (sid !== sessionId || p.response.status < 400) return;
    if (isThirdPartyFont(p.response.url, p.type)) {
      push("warn", `HTTP ${p.response.status} (third-party font)`,
        `${p.response.url} — fallback stack rendered; verify in an unrestricted network`);
      return;
    }
    push("fail", `HTTP ${p.response.status}`, p.response.url);
  });
  cdp.on("Network.loadingFailed", (p, sid) => {
    if (sid !== sessionId) return;
    if (p.errorText === "net::ERR_ABORTED") return; // cancelled loads are routine
    if (p.errorText === "net::ERR_BLOCKED_BY_CLIENT") return; // our own form guard
    const reqUrl = requestUrls.get(p.requestId) || "";
    if (isThirdPartyFont(reqUrl, p.type)) {
      push("warn", "third-party font failed to load",
        `${p.errorText} ${reqUrl} — fallback stack rendered; verify in an unrestricted network`);
      return;
    }
    push("fail", "failed load", `${p.errorText} (${p.type || "resource"}) ${reqUrl}`.trim());
  });
  cdp.on("Page.javascriptDialogOpening", (p, sid) => {
    if (sid !== sessionId) return;
    push("warn", "dialog", `${p.type} dialog opened during QA and was dismissed: ${p.message}`);
    S("Page.handleJavaScriptDialog", { accept: false }).catch(() => {});
  });

  await S("Page.enable"); await S("Network.enable"); await S("Runtime.enable"); await S("Log.enable");
  await S("Network.setCacheDisabled", { cacheDisabled: true });
  await S("Emulation.setDeviceMetricsOverride", {
    width, height: HEIGHTS[width] || 900, deviceScaleFactor: 1, mobile: width < 600,
  });
  await S("Page.addScriptToEvaluateOnNewDocument", { source: `(${installQa.toString()})();` });

  async function navigate(target) {
    const loaded = new Promise((res) =>
      cdp.on("Page.loadEventFired", (p, sid) => { if (sid === sessionId) res(); }));
    const nav = await S("Page.navigate", { url: target });
    if (nav.errorText) throw new Error(`target unreachable: ${nav.errorText} (${target})`);
    await Promise.race([loaded, sleep(30000)]);
    await sleep(1200); // settle: hydration, late errors, lazy media
    const ready = await evaluate(S, "typeof window.__qa === 'object'").catch(() => false);
    if (!ready) throw new Error(`target did not render a page QA can inspect (${target})`);
  }
  await navigate(url);
  return {
    S, events, navigate,
    close: () => cdp.send("Target.closeTarget", { targetId }).catch(() => {}),
  };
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
  const outDir = path.resolve(opts.out);
  fs.mkdirSync(outDir, { recursive: true });

  const checks = {
    screenshots: makeCheck("screenshots", "Screenshots"),
    overflow: makeCheck("overflow", "Horizontal overflow"),
    console: makeCheck("console-network", "Console / network errors"),
    deadStatic: makeCheck("dead-controls-static", "Dead controls (static)"),
    probe: makeCheck("dead-controls-probe", "Dead controls (click probe)"),
    forms: makeCheck("forms", "Form smoke"),
    contrast: makeCheck("contrast", "Contrast sampling"),
    tap: makeCheck("tap-targets", "Tap targets"),
  };
  const screenshots = [];
  const consoleSeen = new Map(); // dedupe identical errors across widths
  const deadSeen = new Map();
  const primaryWidth = opts.widths.includes(1440) ? 1440 : Math.max(...opts.widths);
  const tapWidth = opts.widths.includes(390) ? 390 : Math.min(...opts.widths);
  const contrastWidths = [...new Set([primaryWidth, ...(opts.widths.includes(390) ? [390] : [])])];

  const chrome = findChrome();
  const { proc, userDataDir, wsUrl } = await launchChrome(chrome);
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener("open", res); ws.addEventListener("error", rej); });
  const cdp = new CDP(ws);

  const collectConsole = (page) => {
    for (const e of page.events) {
      const key = `${e.kind}|${e.text}`;
      if (!consoleSeen.has(key)) consoleSeen.set(key, { ...e, tags: new Set() });
      consoleSeen.get(key).tags.add(e.tag);
    }
  };

  try {
    for (const width of opts.widths) {
      const page = await openPage(cdp, url, width, `${width}px`);
      try {
        // 1. Screenshot first, before any probe mutates the page.
        try {
          const { data } = await page.S("Page.captureScreenshot", { format: "png", fromSurface: true });
          const file = path.join(outDir, `screenshot-${width}.png`);
          fs.writeFileSync(file, Buffer.from(data, "base64"));
          screenshots.push(file);
          addEvidence(checks.screenshots, "info", file, width);
        } catch (err) {
          addEvidence(checks.screenshots, "fail", `capture failed: ${err.message}`, width);
        }

        // 2. Overflow + clipping.
        const ov = await evaluate(page.S, "window.__qa.overflow()");
        if (ov.scrollWidth > ov.clientWidth + 1) {
          addEvidence(checks.overflow, "fail",
            `page scrolls sideways: scrollWidth ${ov.scrollWidth}px > viewport ${ov.clientWidth}px`, width);
        } else {
          addEvidence(checks.overflow, "info",
            `no sideways scroll (scrollWidth ${ov.scrollWidth}px, viewport ${ov.clientWidth}px)`, width);
        }
        for (const o of ov.offenders) {
          const level = ov.scrollWidth > ov.clientWidth + 1 && !o.clipped ? "fail" : "warn";
          addEvidence(checks.overflow, level,
            `${o.el} sticks out ${o.overflowPx}px${o.clipped ? " (clipped by ancestor)" : ""}`, width);
        }
        for (const c of ov.clipping) {
          addEvidence(checks.overflow, "warn",
            `text clipping candidate: ${c.el} hides ${c.clippedPx}px of content`, width);
        }

        // 4. Dead controls, static (deduped across widths).
        const dead = await evaluate(page.S, "window.__qa.deadStatic()");
        for (const d of dead) {
          const detail = d.href ? ` href=${JSON.stringify(d.href)}` : d.src ? ` src=${d.src}` : "";
          const key = `${d.kind}|${d.el}${detail}`;
          if (!deadSeen.has(key)) deadSeen.set(key, { ...d, detail, widths: new Set() });
          deadSeen.get(key).widths.add(width);
        }

        // 7. Contrast at the primary width (and 390 when requested).
        if (contrastWidths.includes(width)) {
          const ct = await evaluate(page.S, "window.__qa.contrast()");
          addEvidence(checks.contrast, "info",
            `sampled ${ct.sampled} text nodes; ${ct.failureCount} below threshold, ${ct.indeterminateCount} indeterminate`, width);
          for (const f of ct.failures) {
            addEvidence(checks.contrast, "fail",
              `${f.el} "${f.text}" ratio ${f.ratio}:1 < ${f.need}:1 (${f.fontSize}px${f.large ? ", large" : ""})`, width);
          }
          for (const f of ct.indeterminate) {
            addEvidence(checks.contrast, "warn",
              `indeterminate: ${f.el} "${f.text}" (${f.reason}) — check the screenshot`, width);
          }
        }

        // 8. Tap targets at phone width.
        if (width === tapWidth) {
          const tap = await evaluate(page.S, "window.__qa.tapTargets()");
          addEvidence(checks.tap, "info",
            `measured ${tap.measured} targets (${tap.exemptInline} inline links exempt); ` +
            `${tap.failCount} below 24px, ${tap.warnCount} below 44px`, width);
          for (const t of tap.fail)
            addEvidence(checks.tap, "fail", `${t.el} is ${t.w}×${t.h}px (< 24×24)`, width);
          for (const t of tap.warn)
            addEvidence(checks.tap, "warn", `${t.el} is ${t.w}×${t.h}px (< 44×44)`, width);
        }

        // 5. Click probe, last: it mutates page state.
        let candidates = await evaluate(page.S, "window.__qa.probeCandidates()");
        const total = candidates.length;
        candidates = candidates.slice(0, PROBE_CAP);
        let suspects = 0, navigated = 0;
        for (const cand of candidates) {
          let result;
          try {
            result = await evaluate(page.S, `window.__qa.probeOne(${cand.id})`);
          } catch {
            // The click destroyed the execution context: it navigated.
            navigated++;
            await page.navigate(url);
            await evaluate(page.S, "window.__qa.probeCandidates()");
            continue;
          }
          if (result.missing) {
            // An earlier probe re-rendered the page; reload and re-tag.
            await page.navigate(url);
            await evaluate(page.S, "window.__qa.probeCandidates()");
            result = await evaluate(page.S, `window.__qa.probeOne(${cand.id})`).catch(() => ({ missing: true }));
            if (result.missing) continue;
          }
          if (!result.alive) {
            suspects++;
            addEvidence(checks.probe, "warn",
              `SUSPECT no observable change on click: ${cand.el}`, width);
          }
        }
        await evaluate(page.S, "window.__qa.probeCleanup()").catch(() => {});
        addEvidence(checks.probe, "info",
          `probed ${candidates.length} of ${total} controls` +
          (total > PROBE_CAP ? ` (cap ${PROBE_CAP})` : "") +
          `; ${suspects} suspect, ${navigated} navigated away`, width);
      } finally {
        collectConsole(page);
        await page.close();
      }
    }

    // 4 (evidence): static dead controls, once, with widths seen.
    if (deadSeen.size === 0) {
      addEvidence(checks.deadStatic, "info", "no dead hrefs, unnamed controls, or broken images");
    }
    for (const d of deadSeen.values()) {
      addEvidence(checks.deadStatic, "fail",
        `${d.kind}: ${d.el}${d.detail} (at ${[...d.widths].join(", ")}px)`);
    }

    // 6. Form smoke on a fresh page at the primary width.
    const page = await openPage(cdp, url, primaryWidth, "forms");
    try {
      const forms = await evaluate(page.S, "window.__qa.formsCollect()");
      if (forms.length === 0) {
        addEvidence(checks.forms, "info", "no <form> elements on the page");
      }
      // Block non-localhost requests from here on: a submit handler
      // must not send anything off this machine during the smoke.
      const blocked = [];
      cdp.on("Fetch.requestPaused", (p, sid) => {
        // Session filter is by closure below via page tag check:
        // only the forms page enables Fetch, so every pause is ours.
        const host = (() => { try { return new URL(p.request.url).hostname; } catch { return ""; } })();
        if (host === "127.0.0.1" || host === "localhost" || host === "") {
          cdp.send("Fetch.continueRequest", { requestId: p.requestId }, sid).catch(() => {});
        } else {
          blocked.push(host);
          cdp.send("Fetch.failRequest", { requestId: p.requestId, errorReason: "BlockedByClient" }, sid).catch(() => {});
        }
      });
      await page.S("Fetch.enable", { patterns: [{ urlPattern: "*" }] });

      for (const form of forms.slice(0, FORM_CAP)) {
        const label = `form ${form.index} ${form.el}`;
        for (const f of form.fields) {
          if (!f.labelled)
            addEvidence(checks.forms, "fail", `${label}: field ${f.el} has no associated label`);
          if (f.wantsAutocomplete && (!f.autocomplete || f.autocomplete === "off"))
            addEvidence(checks.forms, "warn",
              `${label}: field ${f.el} missing autocomplete${f.autocomplete ? ` (autocomplete="${f.autocomplete}")` : ""}`);
        }
        if (form.index > 0) {
          await page.navigate(url);
          await page.S("Fetch.enable", { patterns: [{ urlPattern: "*" }] }).catch(() => {});
          await evaluate(page.S, "window.__qa.formsCollect()");
        }
        // Empty submit: only meaningful when something is required.
        if (form.requiredCount > 0) {
          const empty = await evaluate(page.S, `window.__qa.formEmptySubmit(${form.index})`);
          const feedback = empty.newErrors.length > 0 || empty.ariaInvalid > 0 ||
            (!empty.valid && !empty.submitFired);
          if (!feedback) {
            addEvidence(checks.forms, "fail",
              `${label}: empty submit produced no validation feedback ` +
              `(submit ${empty.submitFired ? "fired" : "blocked"}, validity ${empty.valid ? "valid" : "invalid"}, no error text)`);
          } else if (!empty.focusOnFirstInvalid && empty.newErrors.length === 0 && empty.ariaInvalid === 0) {
            addEvidence(checks.forms, "warn",
              `${label}: empty submit blocked natively but focus did not move to the first invalid field`);
          } else {
            addEvidence(checks.forms, "info",
              `${label}: empty submit gives validation feedback` +
              (empty.newErrors.length ? ` ("${empty.newErrors[0]}")` : " (native)") +
              (empty.focusOnFirstInvalid ? ", focus on first invalid field" : ""));
          }
        } else {
          addEvidence(checks.forms, "info", `${label}: no required fields, empty-submit check n/a`);
        }
        // Filled submit.
        const filled = await evaluate(page.S, `window.__qa.formFillSubmit(${form.index})`);
        if (form.dataEndpoint === "") {
          addEvidence(checks.forms, "info",
            `${label}: data-endpoint="" — declared no endpoint, nothing sent is correct`);
        } else if (filled.invalid.length > 0 && !filled.submitFired) {
          addEvidence(checks.forms, "fail",
            `${label}: filled submit still invalid (${filled.invalid.join(", ")}) — sample values rejected or validation unsatisfiable`);
        } else if (filled.submitFired || filled.mutations > 0 || filled.urlChanged) {
          addEvidence(checks.forms, "info",
            `${label}: filled submit responded (` +
            [filled.submitFired && "submit event", filled.mutations > 0 && `${filled.mutations} DOM mutations`,
             filled.urlChanged && "URL change"].filter(Boolean).join(", ") + ")");
        } else {
          addEvidence(checks.forms, "fail",
            `${label}: filled submit produced no observable response`);
        }
        if (filled.newErrors.length)
          addEvidence(checks.forms, "info", `${label}: message after submit: "${filled.newErrors[0]}"`);
      }
      if (forms.length > FORM_CAP)
        addEvidence(checks.forms, "info", `smoked first ${FORM_CAP} of ${forms.length} forms (cap)`);
      if (blocked.length)
        addEvidence(checks.forms, "info",
          `blocked ${blocked.length} non-localhost request(s) during form smoke (${[...new Set(blocked)].join(", ")})`);
    } finally {
      collectConsole(page);
      await page.close();
    }
  } finally {
    ws.close(); proc.kill();
    if (server) server.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  // 3 (evidence): console/network, deduped, worst first.
  if (consoleSeen.size === 0) {
    addEvidence(checks.console, "info", "no console errors, exceptions, or failed loads");
  }
  for (const e of [...consoleSeen.values()].sort((a, b) => LEVEL_RANK[b.level] - LEVEL_RANK[a.level])) {
    addEvidence(checks.console, e.level, `${e.kind}: ${e.text} (at ${[...e.tags].join(", ")})`);
  }

  const checkList = Object.values(checks);
  const failCount = checkList.filter((c) => c.status === "FAIL").length;
  const warnCount = checkList.filter((c) => c.status === "WARN").length;
  const report = {
    timestamp: new Date().toISOString(),
    target: opts.target, url, widths: opts.widths, reportDir: outDir,
    screenshots, checks: checkList,
    verdict: failCount ? "FAIL" : "PASS",
    failChecks: failCount, warnChecks: warnCount,
  };

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`qa: ${opts.target}`);
    console.log(`  time: ${report.timestamp}`);
    console.log(`  url: ${url}  widths: ${opts.widths.join(", ")}px  report dir: ${outDir}`);
    for (const check of checkList) {
      const counts = { fail: 0, warn: 0, info: 0 };
      for (const e of check.evidence) counts[e.level]++;
      console.log(`\n  [${check.status}] ${check.label}` +
        ` — ${counts.fail} fail, ${counts.warn} warn, ${counts.info} info`);
      const shown = check.evidence.slice(0, 25);
      for (const e of shown) {
        console.log(`    ${e.level.toUpperCase().padEnd(4)} ${e.width ? `[${e.width}px] ` : ""}${e.text}`);
      }
      if (check.evidence.length > shown.length)
        console.log(`    … ${check.evidence.length - shown.length} more (use --json for all)`);
    }
    console.log(failCount
      ? `\nqa: FAIL — ${failCount} check(s) failed, ${warnCount} with warnings`
      : `\nqa: PASS — no FAIL checks (${warnCount} with warnings, not blocking)`);
  }
  process.exit(failCount ? 1 : 0);
}

main().catch((err) => { console.error(`qa: ${err.message}`); process.exit(2); });
