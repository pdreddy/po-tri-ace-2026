// Runs the site on Node: locally with SQLite, or on Cloud Run with Firebase.
import { mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { gzipSync } from "node:zlib";
import { createApi } from "./api.js";
import { createAuth, createHostedAuth, localCodes, parseCodes } from "./auth.js";
import { connectFirebase, serviceAccountToken } from "./db/firebase.js";
import { firebaseStore } from "./db/firebaseStore.js";
import { sqliteStore } from "./db/sqlite.js";
import { failure, tagged } from "./http.js";
import { assets, pageHtml, pages } from "./page.js";

// Cloud Run always sets K_SERVICE.
const hosted = !!process.env.K_SERVICE;
const live = process.env.TRIACE_FIREBASE === "1";
const port = Number(process.env.PORT || 5173);

async function openStore() {
  if (live) {
    console.log("Connecting to Firebase");
    const firebase = await connectFirebase(
      fetch,
      undefined,
      hosted ? serviceAccountToken() : undefined,
    );
    return firebaseStore(firebase, hosted ? 30000 : 0);
  }
  if (process.env.NODE_ENV === "test") return sqliteStore(":memory:");
  const season = process.env.SEASON || "triace2";
  if (!/^[\w-]{1,40}$/.test(season)) throw Error("Invalid season ID");
  mkdirSync("data", { recursive: true });
  return sqliteStore("data/" + season + ".sqlite");
}
let auth, store;
try {
  if (hosted && !live)
    throw Error("Set TRIACE_FIREBASE=1. Container files are temporary");
  auth = hosted
    ? createHostedAuth(parseCodes(process.env.TRIACE_ACCESS_CODES))
    : createAuth({ codes: localCodes, secure: false });
  store = await openStore();
} catch (e) {
  console.error("Cannot start:", e.message);
  process.exit(1);
}
const handle = createApi({ auth, store });
const page = pageHtml(live ? "Firebase" : "Local");

async function text(req) {
  let body = "";
  req.setEncoding("utf8");
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 100000) throw Error("Request too large");
  }
  return body;
}
function send(req, res, { status, headers, body }) {
  if (
    body &&
    !/^(image|font)\//.test(headers["Content-Type"]) &&
    /\bgzip\b/.test(req.headers["accept-encoding"])
  ) {
    headers = { ...headers, "Content-Encoding": "gzip", Vary: "Accept-Encoding" };
    body = gzipSync(body);
  }
  res.writeHead(status, headers).end(body);
}
const isPage = (path) =>
  path === "/" || pages.some((p) => path === "/" + p + ".html");

const server = createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0];
    if (
      !hosted &&
      !["localhost", "127.0.0.1"].includes(req.headers.host.split(":")[0])
    )
      throw Error("Rejected host");
    // Cloud Run appends the caller's address as the last entry.
    const ip = hosted
      ? (req.headers["x-forwarded-for"] ?? "").split(",").at(-1).trim()
      : req.socket.remoteAddress;
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "same-origin");
    if (path === "/playoff-super-six.html")
      return res.writeHead(302, { Location: "/playoffs.html" }).end();
    if (path.startsWith("/api/"))
      return send(
        req,
        res,
        await handle({
          method: req.method,
          path,
          headers: req.headers,
          ip,
          origin: (hosted ? "https://" : "http://") + req.headers.host,
          text: () => text(req),
        }),
      );
    const tag = req.headers["if-none-match"];
    if (Object.hasOwn(assets, path))
      return send(req, res, tagged(assets[path], readFileSync("public" + path), tag));
    if (!isPage(path)) throw Object.assign(Error("Page not found"), { status: 404 });
    send(req, res, tagged("text/html; charset=utf-8", page, tag));
  } catch (e) {
    if (res.headersSent) return res.destroy();
    send(req, res, failure(e));
  }
}).listen(port, hosted ? "0.0.0.0" : "127.0.0.1", () =>
  console.log("TriAce at http://127.0.0.1:" + server.address().port),
);
if (hosted)
  process.on("SIGTERM", () => server.close(() => process.exit(0)));
