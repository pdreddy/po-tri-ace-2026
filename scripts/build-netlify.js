// Creates dist (static site) and build/api.js (bundled function code).
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { assets, pageHtml, pages } from "../server/page.js";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const file of Object.keys(assets)) cpSync("public" + file, "dist" + file);
for (const page of pages)
  writeFileSync("dist/" + page + ".html", pageHtml("Firebase"));
await build({
  entryPoints: ["server/netlify.js"],
  outfile: "build/api.js",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
});
