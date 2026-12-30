// Creates dist (static site) and build/api.js (bundled function code).
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { firebasePath } from "../firebase.js";
import { pageHtml } from "../page.js";
const pages = [
  "index", "rules", "schedule", "schedule-b", "standings", "playoffs",
  "scoring", "scorecard", "history", "teams",
];
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const file of ["app.js", "styles.css", "triace-logo.png"])
  cpSync("public/" + file, "dist/" + file);
for (const page of pages)
  writeFileSync("dist/" + page + ".html", pageHtml(firebasePath, "Firebase"));
await build({
  entryPoints: ["netlify/api.js"],
  outfile: "build/api.js",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
});
