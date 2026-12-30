import { isDeepStrictEqual } from "node:util";
import { mergeBatch, addSingle, editScore } from "./src/bulk.js";
import { validateRecord } from "./src/playerValidation.js";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { createAuth, authorize, localCodes, parseCodes } from "./auth.js";
import {
  connectFirebase,
  firebasePath,
  serviceAccountToken,
} from "./firebase.js";
import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import { mkdirSync, readFileSync } from "node:fs";

// Cloud Run always sets K_SERVICE.
const hosted = !!process.env.K_SERVICE;
const live = process.env.TRIACE_FIREBASE === "1";
const season = live ? firebasePath : process.env.SEASON || "2026";
if (!/^[\w-]{1,40}$/.test(season)) throw Error("Invalid season ID");
let firebase, save, drop, all, sql;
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
// Hosted sessions survive instance restarts and end when the codes change.
const auth = createAuth({
  codes,
  secure: hosted,
  key: hosted
    ? createHash("sha256").update("session:" + JSON.stringify(codes)).digest()
    : undefined,
});
const bulkPassword = hosted
  ? codes.ADMIN
  : process.env.TRAICE_ADMIN_PASSWORD || crypto.randomUUID();
if (live) {
  console.log("Connecting to Firebase /" + season);
  try {
    firebase = await connectFirebase(
      fetch,
      undefined,
      hosted ? serviceAccountToken() : undefined,
    );
  } catch (e) {
    console.error("Cannot start Firebase season:", e.message);
    process.exit(1);
  }
} else {
  mkdirSync("data", { recursive: true });
  sql = new DatabaseSync(
    process.env.NODE_ENV === "test" ? ":memory:" : "data/" + season + ".sqlite",
  );
  sql.exec(
    "CREATE TABLE IF NOT EXISTS records(path TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  save = sql.prepare("INSERT OR REPLACE INTO records VALUES(?,?)");
  drop = sql.prepare("DELETE FROM records WHERE path=?");
  all = sql.prepare("SELECT * FROM records ORDER BY rowid");
}
const port = Number(process.env.PORT || 5173);
const assets = {
  "/app.js": "text/javascript",
  "/styles.css": "text/css",
  "/triace-logo.png": "image/png",
};
const tables = ["regular", "playoff", "Schedule", "ScheduleB", "TeamData"];
// One instance serves everyone, so viewers can share a short-lived read.
let cache;
function readLive() {
  if (!hosted) return firebase();
  if (!cache || cache.until < Date.now()) {
    const entry = { until: Date.now() + 30000 };
    entry.data = firebase().catch((e) => {
      if (cache === entry) cache = undefined;
      throw e;
    });
    cache = entry;
  }
  return cache.data;
}
async function writeLive(change) {
  try {
    return await firebase(change);
  } finally {
    cache = undefined;
  }
}
function send(req, res, type, body) {
  const tag = createHash("sha256").update(body).digest("base64url");
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("ETag", 'W/"' + tag + '"');
  if (req.headers["if-none-match"]?.includes(tag))
    return res.writeHead(304).end();
  if (
    !type.startsWith("image/") &&
    /\bgzip\b/.test(req.headers["accept-encoding"])
  ) {
    res.setHeader("Content-Encoding", "gzip");
    res.setHeader("Vary", "Accept-Encoding");
    body = gzipSync(body);
  }
  return res.end(body);
}
async function readJson(req) {
  if (
    req.headers.origin !==
      (hosted ? "https://" : "http://") + req.headers.host ||
    req.headers["content-type"] !== "application/json"
  )
    throw Error("Rejected request origin or type");
  let body = "";
  req.setEncoding("utf8");
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 100000) throw Error("Request too large");
  }
  return JSON.parse(body);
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
    res.setHeader("Cache-Control", "no-store");
    if (path === "/playoff-super-six.html")
      return res.writeHead(302, { Location: "/standings.html" }).end();
    if (path === "/api/login" && req.method === "POST") {
      const { code } = await readJson(req);
      const role = auth.attempt(ip, () => auth.roleFor(code));
      if (!role) return res.writeHead(403).end("Invalid password");
      res.setHeader("Set-Cookie", auth.issue(role));
      return res.end(JSON.stringify({ role }));
    }
    if (path === "/api/logout" && req.method === "POST") {
      await readJson(req);
      res.setHeader("Set-Cookie", auth.clear());
      return res.end("{}");
    }
    if (path === "/api/" + (live ? "firebase-" : "") + season) {
      let change;
      if (req.method === "POST") {
        const input = await readJson(req);
        const adminAction =
          season === "triace2" && ["bulk", "edit"].includes(input.action);
        if (adminAction) {
          const allowed = auth.attempt(
            ip,
            () => bulkPassword.length >= 8 && input.password === bulkPassword,
          );
          if (!allowed)
            return res.writeHead(403).end("Check the server admin password.");
          if (input.action === "bulk" && input.text === undefined)
            return res.end("{}");
          if (typeof input.text !== "string") throw Error();
        }
        let { key, value } = input;
        if (
          !adminAction &&
          (typeof key !== "string" ||
            !/^(?:(regular|playoff|ScheduleB?)\/[a-zA-Z0-9_. -]+|TeamData\/[AB][1-9]\/(balls|fees))$/.test(
              key,
            ))
        )
          throw Error("Rejected record");
        const role = auth.session(req.headers.cookie);
        if (!adminAction) value = authorize(role, key, value);
        if (
          adminAction ||
          (key.startsWith("regular/") &&
            value !== null &&
            (season === "triace2" || role !== "ADMIN"))
        ) {
          const stats = {};
          const merge = (records) => {
            const existing = records ?? {};
            try {
              if (!adminAction)
                return addSingle(
                  existing,
                  key.slice(8),
                  season === "triace2" ? validateRecord(value) : value,
                );
              if (input.action === "bulk")
                return mergeBatch(input.text, existing, stats);
              if (
                typeof input.id !== "string" ||
                !Object.hasOwn(existing, input.id) ||
                !isDeepStrictEqual(input.original, existing[input.id])
              )
                throw Error(
                  "Saved score changed or was removed. Reload before editing.",
                );
              return editScore(existing, input.id, input.text);
            } catch (e) {
              throw Object.assign(e, { status: 422 });
            }
          };
          try {
            if (live) await writeLive({ merge });
            else {
              sql.exec("BEGIN IMMEDIATE");
              try {
                const existing = Object.fromEntries(
                  all
                    .all()
                    .filter((r) => r.path.startsWith("regular/"))
                    .map((r) => [r.path.slice(8), JSON.parse(r.value)]),
                );
                const merged = merge(existing);

                for (const [id, record] of Object.entries(merged))
                  if (existing[id] !== record)
                    save.run("regular/" + id, JSON.stringify(record));
                sql.exec("COMMIT");
              } catch (e) {
                sql.exec("ROLLBACK");
                throw e;
              }
            }
            if (adminAction) return res.end(JSON.stringify(stats));
          } catch (e) {
            return res
              .writeHead(e.status || 502)
              .end(
                e.status
                  ? e.message
                  : "Save unconfirmed. Check History before retrying.",
              );
          }
        } else if (live) change = { key, value };
        else if (value === null) drop.run(key);
        else save.run(key, JSON.stringify(value));
      } else if (req.method !== "GET") throw Error();
      if (live) {
        try {
          const data = await (change ? writeLive(change) : readLive());
          const shared = Object.fromEntries(
            tables.filter((t) => data[t]).map((t) => [t, data[t]]),
          );
          return send(req, res, "application/json", JSON.stringify(shared));
        } catch (e) {
          console.error(e.message);
          return res.writeHead(502).end("Firebase request failed");
        }
      }
      const data = {};
      for (const row of all.all()) {
        const [group, key, field] = row.path.split("/");
        const table = (data[group] ??= Object.create(null));
        const value = JSON.parse(row.value);
        if (field) (table[key] ??= {})[field] = value;
        else table[key] = value;
      }
      return send(req, res, "application/json", JSON.stringify(data));
    }
    if (Object.hasOwn(assets, path)) {
      return send(req, res, assets[path], readFileSync("public" + path));
    }
    if (path !== "/" && !/^\/[a-z-]+\.html$/.test(path)) throw Error();
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(
      '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/styles.css"><body data-backend="' +
        (live ? "Firebase" : "Local") +
        '" data-season="' +
        season +
        '"><div id="root"></div><script src="/app.js"></script></body></html>',
    );
  } catch (e) {
    if (res.headersSent) return res.destroy();
    if (e.status) return res.writeHead(e.status).end(e.message);
    console.error(e.message);
    res.writeHead(400).end("Request failed");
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
