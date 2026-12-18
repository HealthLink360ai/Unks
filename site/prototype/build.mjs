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
    if (dir === "rooms" && f.endsWith("-composite.webp") && !["eat-composite.webp", "welcome-composite.webp"].includes(f)) continue;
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
    "process.env.NEXT_PUBLIC_DEMO_COMMERCE": '"true"',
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
<title>UNK'S virtual flagship prototype</title>
<meta name="claude:search" content="An interactive prototype of a lifestyle brand's virtual flagship store: walk through richly illustrated rooms of a historic brick storefront at dusk, click objects to open product drawers, turn coffee and tea tins in 3D, and shop a small curated market. It resembles an immersive e-commerce site with a floor-plan map, shopping bag, guest list and an engraved-style private event invitation.">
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
