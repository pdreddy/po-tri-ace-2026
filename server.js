import { gzipSync } from "node:zlib";
import { createApi, failure, firebaseStore, tagged } from "./api.js";
import { createAuth, createHostedAuth, localCodes, parseCodes } from "./auth.js";
import {
  connectFirebase,
  firebasePath,
  serviceAccountToken,
} from "./firebase.js";
import { pageHtml } from "./page.js";
import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import { mkdirSync, readFileSync } from "node:fs";

// Cloud Run always sets K_SERVICE.
const hosted = !!process.env.K_SERVICE;
const live = process.env.TRIACE_FIREBASE === "1";
const season = live ? firebasePath : process.env.SEASON || "2026";
if (!/^[\w-]{1,40}$/.test(season)) throw Error("Invalid season ID");
let store;
let codes = localCodes;
if (hosted) {
  try {
    if (!live) throw Error("Set TRIACE_FIREBASE=1. Container files are temporary");
    codes = parseCodes(process.env.TRIACE_ACCESS_CODES);
  } catch (e) {
    console.error("Cannot start hosted server:", e.message);
    process.exit(1);
  }
}
const auth = hosted
  ? createHostedAuth(codes)
  : createAuth({ codes, secure: false });
const bulkPassword = hosted
  ? codes.ADMIN
  : process.env.TRAICE_ADMIN_PASSWORD || crypto.randomUUID();
if (live) {
  console.log("Connecting to Firebase /" + season);
  try {
    const firebase = await connectFirebase(
      fetch,
      undefined,
      hosted ? serviceAccountToken() : undefined,
    );
    store = firebaseStore(firebase, hosted ? 30000 : 0);
  } catch (e) {
    console.error("Cannot start Firebase season:", e.message);
    process.exit(1);
  }
} else {
  mkdirSync("data", { recursive: true });
  const sql = new DatabaseSync(
    process.env.NODE_ENV === "test" ? ":memory:" : "data/" + season + ".sqlite",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS records(path TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  const save = sql.prepare("INSERT OR REPLACE INTO records VALUES(?,?)");
  const drop = sql.prepare("DELETE FROM records WHERE path=?");
  const all = sql.prepare("SELECT * FROM records ORDER BY rowid");
  store = {
    read() {
      const data = {};
      for (const row of all.all()) {
        const [group, key, field] = row.path.split("/");
        const table = (data[group] ??= Object.create(null));
        const value = JSON.parse(row.value);
        if (field) (table[key] ??= {})[field] = value;
        else table[key] = value;
      }
      return data;
    },
    write(key, value) {
      if (value === null) drop.run(key);
      else save.run(key, JSON.stringify(value));
    },
    merge(merge, table = "regular") {
      sql.exec("BEGIN IMMEDIATE");
      try {
        const existing = this.read()[table] ?? {};
        const merged = merge(existing);
        for (const [id, record] of Object.entries(merged))
          if (existing[id] !== record)
            save.run(table + "/" + id, JSON.stringify(record));
        for (const id of Object.keys(existing))
          if (!Object.hasOwn(merged, id)) drop.run(table + "/" + id);
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
const port = Number(process.env.PORT || 5173);
const assets = {
  "/app.js": "text/javascript",
  "/styles.css": "text/css",
  "/triace-logo.png": "image/png",
};
const handle = createApi({
  auth,
  bulkPassword,
  season,
  endpoint: "/api/" + (live ? "firebase-" : "") + season,
  store,
});
const page = pageHtml(season, live ? "Firebase" : "Local");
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
    !headers["Content-Type"]?.startsWith("image/") &&
    /\bgzip\b/.test(req.headers["accept-encoding"])
  ) {
    headers = { ...headers, "Content-Encoding": "gzip", Vary: "Accept-Encoding" };
    body = gzipSync(body);
  }
  res.writeHead(status, headers).end(body);
}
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
      return res.writeHead(302, { Location: "/standings.html" }).end();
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
      return send(
        req,
        res,
        tagged(assets[path], readFileSync("public" + path), tag),
      );
    if (path !== "/" && !/^\/[a-z-]+\.html$/.test(path))
      throw Error("Unknown path");
    send(req, res, tagged("text/html; charset=utf-8", page, tag));
  } catch (e) {
    if (res.headersSent) return res.destroy();
    send(req, res, failure(e));
  }
}).listen(port, hosted ? "0.0.0.0" : "127.0.0.1", () =>
  console.log(
    "Season " + season + " at http://127.0.0.1:" + server.address().port,
  ),
);

if (hosted)
  process.on("SIGTERM", () => server.close(() => process.exit(0)));

if (!hosted && season === "triace2" && !process.env.TRAICE_ADMIN_PASSWORD)
  console.log("Bulk admin password for this session", bulkPassword);
