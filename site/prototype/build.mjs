// Builds prototype/dist/unks-flagship-prototype.html: one self-contained file (scripts, styles,
// fonts and logos inlined). Run: node prototype/build.mjs
import * as esbuild from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const out = path.join(here, "dist");
rmSync(path.join(out, "tmp"), { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const svgData = (f) => "data:image/svg+xml;base64," + readFileSync(path.join(root, "public/brand", f)).toString("base64");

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
    "process.env.NEXT_PUBLIC_LOGO_IVORY": JSON.stringify(svgData("unks-logo-ivory.svg")),
    "process.env.NEXT_PUBLIC_LOGO_GREEN": JSON.stringify(svgData("unks-logo-green.svg")),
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
<meta name="claude:search" content="An interactive prototype of a lifestyle brand's virtual flagship store: walk through illustrated rooms of a historic storefront, click objects to open product drawers, turn the products in 3D, and shop a small curated market. It resembles an immersive e-commerce site with a building map, shopping bag and private event RSVP.">
<meta name="theme-color" content="#1B3A2D">
<style>${css}</style>
</head>
<body>
<a href="#main" class="skip-link">Skip to content</a>
<div id="root"></div>
<script>${js}</script>
</body>
</html>
`;
const file = path.join(out, "unks-flagship-prototype.html");
writeFileSync(file, html);
rmSync(path.join(out, "tmp"), { recursive: true, force: true });
console.log("wrote", file, (html.length / 1024).toFixed(0) + " KB");
