/**
 * End-to-end smoke test of a built bundle (the exact files that get served).
 *
 * Loads the HTML in jsdom, executes the production JavaScript and checks that
 * the React app actually mounts and renders — so a broken build is caught
 * before it is published.
 *
 * Works with both layouts:
 *   - multi-file  (dist/, dist-static/): <script src="..."> + <link href="...">
 *   - standalone  (docs/): everything inlined in one file
 *
 * Run with: node scripts/smoke-test-build.mjs [buildDir]
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const buildDir = join(root, process.argv[2] || "docs");

const html = readFileSync(join(buildDir, "index.html"), "utf8");

// The asset paths are relative in the static build (docs/) and absolute in
// the default build (dist/) — accept both.
const jsMatch = html.match(/<script[^>]*\ssrc="\.?\/([^"]+\.js)"[^>]*><\/script>/);
const cssMatch = html.match(/<link[^>]*\shref="\.?\/([^"]+\.css)"[^>]*>/);

if (!jsMatch && !html.includes("<script>")) {
  console.error("FAIL: no script tag found in", join(buildDir, "index.html"));
  process.exit(1);
}
if (!cssMatch && !html.includes("<style>")) {
  console.error("FAIL: no stylesheet found in", join(buildDir, "index.html"));
  process.exit(1);
}

const errors = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (e) => {
  // jsdom's CSS parser cannot read modern Tailwind v4 syntax; ignore it.
  if (String(e.message).includes("Could not parse CSS stylesheet")) return;
  errors.push(e);
});
virtualConsole.on("error", (...a) => errors.push(a.join(" ")));

const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "https://example.test/",
  pretendToBeVisual: true,
  virtualConsole,
});

if (jsMatch) {
  // jsdom cannot execute ES modules, and it does not fetch external scripts.
  // Convert the production bundle to a classic IIFE script and inject that.
  const esbuild = await import("esbuild");
  const iife = await esbuild.transform(
    readFileSync(join(buildDir, jsMatch[1].replace(/^\//, "")), "utf8"),
    { format: "iife", target: "es2020", loader: "js" }
  );
  const script = dom.window.document.createElement("script");
  script.textContent = iife.code;
  dom.window.document.body.appendChild(script);
}
// When the script is already inline, jsdom executed it while parsing.

await new Promise((r) => setTimeout(r, 1500));

const rootEl = dom.window.document.getElementById("root");
const text = (rootEl?.textContent || "").replace(/\s+/g, " ").trim();

const checks = [
  ["app mounts into #root", !!rootEl && rootEl.children.length > 0],
  ["hero heading rendered", /club/i.test(text)],
  ["navigation rendered", /explore clubs|home/i.test(text)],
  ["no script errors", errors.length === 0],
];

let failed = 0;
for (const [label, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  if (!ok) failed++;
}

if (errors.length) {
  console.log("\nErrors:");
  for (const e of errors.slice(0, 5)) console.log("  ", String(e).slice(0, 300));
}

console.log(`\nRendered text (first 220 chars):\n  ${text.slice(0, 220)}`);
console.log(`\n${failed === 0 ? "SMOKE TEST PASSED" : `SMOKE TEST FAILED (${failed})`}`);
process.exit(failed === 0 ? 0 : 1);
