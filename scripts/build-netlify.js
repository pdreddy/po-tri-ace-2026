// Creates dist (static site) and build/api.js (bundled function code).
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { firebasePath } from "../firebase.js";
import { pageHtml } from "../page.js";
const pages = [
  "index",
  "rules",
  "schedule",
  "schedule-b",
  "standings",
  "playoffs",
  "scoring",
  "scorecard",
  "history",
  "teams",
];
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const file of [
  "app.js",
  "styles.css",
  "triace-logo.png",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "manifest.webmanifest",
  "sw.js",
])
  cpSync("public/" + file, "dist/" + file);
for (const page of pages)
  writeFileSync(
    "dist/" + page + ".html",
    pageHtml(firebasePath, "Firebase")
      .replace(
        "<title>",
        '<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icon-180.png"><title>',
      )
      .replace(
        "<body ",
        `<body data-installable="true" data-hosted="${process.env.TRIACE_AUTH_MODE === "email"}" data-google="${process.env.TRIACE_GOOGLE === "true"}" `,
      ),
  );
await build({
  entryPoints: ["netlify/api.js"],
  outfile: "build/api.js",
  bundle: true,
  external: ["firebase-admin/*"],
  platform: "node",
  format: "esm",
  target: "node22",
});
