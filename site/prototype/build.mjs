// Builds prototype/dist/unks-flagship-prototype.html: one self-contained file (scripts, styles,
// fonts and logos inlined). Run: node prototype/build.mjs
import * as esbuild from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const out = path.join(here, "dist");
rmSync(path.join(out, "tmp"), { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Every image the site uses is embedded so the file works anywhere, offline included.
const MIME = { ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg" };
const embed = {};
const add = (rel) => {
  const buf = readFileSync(path.join(root, "public", rel));
  embed["/" + rel] = `data:${MIME[path.extname(rel)]};base64,${buf.toString("base64")}`;
};
for (const dir of ["rooms", "products", "brand"]) {
  for (const f of readdirSync(path.join(root, "public", dir))) {
    if (!MIME[path.extname(f)]) continue;
    if (dir === "rooms" && !/-(1400|1600)\.webp$/.test(f)) continue; // phone/laptop sizes only
    if (dir === "brand" && f === "unks-logo-gold.webp") continue; // the PNG serves the 3D labels; webp is used on pages
    add(`${dir}/${f}`);
  }
}
add("brand/unks-logo-gold.webp");

await esbuild.build({
  entryPoints: [path.join(here, "main.tsx")],
  bundle: true,
  format: "iife",
  splitting: false,
  outdir: path.join(out, "tmp"),
  jsx: "automatic",
  target: ["es2020"],
  minify: true,
  legalComments: "none",
  loader: { ".woff2": "dataurl", ".woff": "empty" },
  alias: {
    "next/link": path.join(here, "shims/link.tsx"),
    "next/navigation": path.join(here, "shims/navigation.ts"),
    "@": root,
  },
  tsconfig: path.join(root, "tsconfig.json"),
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_DEMO_COMMERCE": '"false"',
    "process.env.NEXT_PUBLIC_POSTHOG_KEY": '""',
    "process.env.NEXT_PUBLIC_POSTHOG_HOST": '""',
  },
  logLevel: "warning",
});

const js = readFileSync(path.join(out, "tmp/main.js"), "utf8").replace(/<\/script/gi, "<\\/script");
const css = readFileSync(path.join(out, "tmp/main.css"), "utf8");
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>UNK'S by The Rich Unkle</title>
<meta name="claude:search" content="A working preview of the website of a lifestyle house and shop. Scrolling walks up to a photographed storefront, its double doors swing open, and a hall with four arches leads to a kitchen, social club, retreat and market. Visitors browse rooms, look at coffee, tea and an apron in pictures and 3D, and try the guest list form. Editorial look in ivory, hunter green and gold with large photographs.">
<meta name="theme-color" content="#1B3A2D">
<style>${css}</style>
</head>
<body>
<a href="#main" class="skip-link">Skip to content</a>
<div id="root"></div>
<script>window.__UNKS_ASSETS=${JSON.stringify(embed)};</script>
<script>${js}</script>
</body>
</html>
`;
const file = path.join(out, "unks-flagship-prototype.html");
writeFileSync(file, html);
rmSync(path.join(out, "tmp"), { recursive: true, force: true });
console.log("wrote", file, (html.length / 1024).toFixed(0) + " KB");
