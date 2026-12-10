/**
 * Builds a fully self-contained HTML file from the static bundle.
 *
 * Why: some preview hosts and proxies serve a `.html` file with the wrong
 * Content-Type (GitHub raw and jsDelivr both send `text/plain`), and Vite's
 * default output loads the JS as a cross-origin ES module, which needs CORS
 * headers the preview hosts do not send.
 *
 * Inlining the CSS and the JS removes both problems: the page becomes one
 * request that any host can serve as `text/html`.
 *
 * Run with: node scripts/build-standalone.mjs [outDir]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const srcDir = join(root, "dist-static");
const outDir = join(root, process.argv[2] || "docs");
const outFile = join(outDir, "index.html");

const html = readFileSync(join(srcDir, "index.html"), "utf8");

const jsMatch = html.match(/<script[^>]*src="\.?\/?([^"]+\.js)"[^>]*><\/script>/);
const cssMatch = html.match(/<link[^>]*href="\.?\/?([^"]+\.css)"[^>]*>/);

if (!jsMatch || !cssMatch) {
  console.error("FAIL: could not find the script/style tags in dist-static/index.html");
  process.exit(1);
}

const jsSource = readFileSync(join(srcDir, jsMatch[1].replace(/^\//, "")), "utf8");
const cssSource = readFileSync(join(srcDir, cssMatch[1].replace(/^\//, "")), "utf8");

// Turn the ES module bundle into a classic script so it can live inline in a
// plain <script> tag without any module/CORS semantics.
const { code } = await esbuild.transform(jsSource, {
  format: "iife",
  target: "es2019",
  loader: "js",
  minify: true,
});

// A literal "</script>" inside a string would close the tag early.
const safeJs = code.replace(/<\/script/gi, "<\\/script");

// NOTE: use replacer *functions* — a string replacement would interpret `$&`
// and `$'` inside the CSS/JS as substitution patterns and duplicate content.
let out = html.replace(jsMatch[0], () => "");
out = out.replace(cssMatch[0], () => `<style>${cssSource}</style>`);

// A classic inline <script> runs immediately, so it must sit *after* the
// #root element — in <head> it would run before the DOM exists and React
// would throw "Target container is not a DOM element".
const inlineTag = `<script>${safeJs}</script>`;
if (out.includes("</body>")) {
  out = out.replace("</body>", () => `  ${inlineTag}\n  </body>`);
} else {
  out += inlineTag;
}

// Drop the now-unused module preload hints.
out = out.replace(/<link[^>]*rel="modulepreload"[^>]*>/g, "");

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, out);

const kb = (n) => `${(n / 1024).toFixed(1)} kB`;
console.log(`Wrote ${outFile}`);
console.log(`  total ${kb(out.length)} (css ${kb(cssSource.length)} + js ${kb(safeJs.length)} inline)`);

// Verify against the real DOM rather than a regex over the raw text.
const { JSDOM, VirtualConsole } = await import("jsdom");
const vc = new VirtualConsole();
// jsdom's CSS parser (cssom) cannot parse modern Tailwind v4 syntax
// (@layer, @property, oklch). Real browsers handle it; silence the noise.
vc.on("jsdomError", () => {});
const dom = new JSDOM(out, { virtualConsole: vc });
const doc = dom.window.document;

const externalScripts = [...doc.querySelectorAll("script[src]")];
// Only local stylesheets matter — the Google Fonts link is intentionally remote.
const localStyles = [...doc.querySelectorAll('link[rel="stylesheet"]')].filter((l) =>
  /^\.\//.test(l.getAttribute("href") || "") || l.getAttribute("href")?.startsWith("/")
);
const inlineScripts = [...doc.querySelectorAll("script:not([src])")];
const inlineStyles = [...doc.querySelectorAll("style")];

console.log(`  inline <script>: ${inlineScripts.length}, inline <style>: ${inlineStyles.length}`);
console.log(`  local script[src]: ${externalScripts.length}, local stylesheet: ${localStyles.length}`);

const ok = externalScripts.length === 0 && localStyles.length === 0 &&
  inlineScripts.length === 1 && inlineStyles.length === 1;
console.log(ok ? "  self-contained: YES" : "  self-contained: NO");
if (!ok) process.exit(1);
