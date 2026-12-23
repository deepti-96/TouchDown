// Artifact validation for the Touchdown compiled build.
// Run with: node test/check.mjs
// Exits non-zero if any check fails. This is a regression guard for the
// manual edits this repo receives against its compiled assets.

import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const JS = "assets/index-CRLi9VJE.js";
const CSS = "assets/index-CVMP6SqA.css";

let failures = 0;
function check(name, fn) {
  try {
    const result = fn();
    if (result === false) throw new Error("assertion returned false");
    console.log(`ok   - ${name}`);
  } catch (err) {
    failures++;
    console.error(`FAIL - ${name}: ${err.message}`);
  }
}

const read = (p) => readFileSync(join(root, p), "utf8");

// 1. Core files exist.
for (const f of ["index.html", "README.md", JS, CSS, "favicon.svg"]) {
  check(`file exists: ${f}`, () => {
    if (!existsSync(join(root, f))) throw new Error("missing");
  });
}

// 2. The JS bundle parses (would have caught the nesting break).
check("js bundle parses", () => {
  execFileSync(process.execPath, ["--check", join(root, JS)], {
    stdio: ["ignore", "ignore", "pipe"],
  });
});

// 3. HTML references resolve to files that exist on disk.
check("html asset references resolve", () => {
  const html = read("index.html");
  const refs = [...html.matchAll(/assets\/index-[A-Za-z0-9]+\.(?:js|css)/g)].map(
    (m) => m[0]
  );
  if (refs.length === 0) throw new Error("no asset references found in index.html");
  for (const ref of refs) {
    if (!existsSync(join(root, ref))) throw new Error(`referenced asset missing: ${ref}`);
  }
});

// 4. Key data-testid hooks are present exactly once.
check("key data-testids present", () => {
  const js = read(JS);
  for (const id of [
    "export-data-btn",
    "td-import-data",
    "file-input",
    "demo-account-login",
    "task-export-csv",
    "task-complete-all",
    "task-skip-all",
    "profile-collapse-all",
    "profile-expand-all",
    "reset-document-filters",
    "profile-export-json",
  ]) {
    const n = js.split(`"data-testid":"${id}"`).length - 1;
    if (n !== 1) throw new Error(`expected ${id} once, found ${n}`);
  }
});

// 5. Reduced-motion guard still present in the stylesheet.
check("reduced-motion guard present", () => {
  if (!read(CSS).includes("prefers-reduced-motion"))
    throw new Error("prefers-reduced-motion rule missing from stylesheet");
});

// 6. Retired terminology has not crept back in.
check("no stale terminology", () => {
  const text = read(JS) + read("README.md");
  for (const term of ["document vault", "move summary", "Sign in to demo account"]) {
    if (text.includes(term)) throw new Error(`stale term present: "${term}"`);
  }
});

// 7. HTML document has a lang attribute and a non-empty title.
check("html has lang and title", () => {
  const html = read("index.html");
  if (!/<html[^>]*\blang="[^"]+"/.test(html)) throw new Error("missing <html lang>");
  if (!/<title>[^<]+<\/title>/.test(html)) throw new Error("missing or empty <title>");
});

// 8. The stylesheet has balanced braces (catches a truncated or broken CSS edit).
check("css braces balanced", () => {
  const css = read(CSS);
  const open = (css.match(/{/g) || []).length;
  const close = (css.match(/}/g) || []).length;
  if (open !== close) throw new Error(`unbalanced braces: ${open} open vs ${close} close`);
});

// 9. Every target="_blank" link carries rel="noopener" (tab-nabbing guard).
check("blank-target links use noopener", () => {
  const js = read(JS);
  const matches = [...js.matchAll(/target:"_blank"/g)];
  if (matches.length === 0) return; // nothing to check
  for (const m of matches) {
    const window = js.slice(Math.max(0, m.index - 140), m.index + 140);
    if (!window.includes("noopener"))
      throw new Error("a _blank link is missing rel=noopener");
  }
});

// 10. No duplicate static aria-labels, except intentionally shared ones.
// "Sign in" is shared by several sign-in controls on purpose.
check("no unexpected duplicate aria-labels", () => {
  const js = read(JS);
  const allowed = new Set(["Sign in"]);
  const counts = {};
  for (const m of js.matchAll(/"aria-label":"([^"$}]+)"/g)) {
    counts[m[1]] = (counts[m[1]] || 0) + 1;
  }
  const dups = Object.entries(counts).filter(([k, v]) => v > 1 && !allowed.has(k));
  if (dups.length)
    throw new Error(`duplicate aria-labels: ${dups.map(([k, v]) => `${k} (${v})`).join(", ")}`);
});

// 11. The import feature's key hooks are present exactly once.
check("import feature hooks present", () => {
  const js = read(JS);
  for (const id of [
    "td-import-data",
    "td-import-summary",
    "td-import-error",
    "td-import-copy",
    "td-import-download",
  ]) {
    const n = js.split(`"data-testid":"${id}"`).length - 1;
    if (n !== 1) throw new Error(`expected ${id} once, found ${n}`);
  }
});

// 12. Favicon is a valid SVG.
check("favicon is svg", () => {
  const svg = read("favicon.svg");
  if (!svg.includes("<svg")) throw new Error("favicon.svg has no <svg> root");
});

// 13. Responsive viewport meta is present.
check("viewport meta present", () => {
  if (!/name="viewport"/.test(read("index.html")))
    throw new Error("missing <meta name=viewport>");
});

// 14. Open Graph tags present for link previews.
check("open graph tags present", () => {
  const html = read("index.html");
  const n = (html.match(/property="og:/g) || []).length;
  if (n < 1) throw new Error("no Open Graph meta tags found");
});

// 15. theme-color meta present for browser chrome.
check("theme-color meta present", () => {
  if (!/name="theme-color"/.test(read("index.html")))
    throw new Error("missing <meta name=theme-color>");
});

// 16. Stylesheet defines :root theme tokens.
check("root theme tokens present", () => {
  const css = read(CSS);
  if (!css.includes(":root")) throw new Error("no :root block in stylesheet");
  if (!css.includes("--primary")) throw new Error("--primary token missing");
});

// 17. No duplicate static data-testid values (dynamic template ones are ignored).
check("static data-testids unique", () => {
  const js = read(JS);
  const counts = {};
  for (const m of js.matchAll(/"data-testid":"([^"$`}]+)"/g)) {
    counts[m[1]] = (counts[m[1]] || 0) + 1;
  }
  const dups = Object.entries(counts).filter(([, v]) => v > 1);
  if (dups.length)
    throw new Error(`duplicate testids: ${dups.map(([k, v]) => `${k} (${v})`).join(", ")}`);
});

// 18. No stray console.log left in the shipped bundle.
check("no console.log in bundle", () => {
  const n = (read(JS).match(/console\.log/g) || []).length;
  if (n > 0) throw new Error(`found ${n} console.log call(s) in bundle`);
});

console.log(`\n${failures === 0 ? "PASS" : "FAIL"} - ${failures} failing check(s)`);
process.exit(failures === 0 ? 0 : 1);
