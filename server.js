import { isDeepStrictEqual } from "node:util";
import { mergeBatch, addSingle, editScore } from "./src/bulk.js";
import { validateRecord } from "./src/playerValidation.js";
import { connectFirebase, firebasePath } from "./firebase.js";
import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import { mkdirSync, readFileSync } from "node:fs";

const live = process.env.TRIACE_FIREBASE === "1";
const season = live ? firebasePath : process.env.SEASON || "2026";
if (!/^[\w-]{1,40}$/.test(season)) throw Error("Invalid season ID");
let firebase, save, drop, all, sql;
const bulkPassword = process.env.TRAICE_ADMIN_PASSWORD || crypto.randomUUID();
if (live) {
  console.log("Connecting to Firebase /" + season);
  try {
    firebase = await connectFirebase();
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
const server = createServer(async (req, res) => {
  try {
    const path = req.url.split("?")[0];
    if (!["localhost", "127.0.0.1"].includes(req.headers.host.split(":")[0]))
      throw Error();
    res.setHeader("Cache-Control", "no-store");
    if (path === "/playoff-super-six.html")
      return res.writeHead(302, { Location: "/standings.html" }).end();
    if (path === "/api/" + (live ? "firebase-" : "") + season) {
      let change;
      if (req.method === "POST") {
        if (
          req.headers.origin !== "http://" + req.headers.host ||
          req.headers["content-type"] !== "application/json"
        )
          throw Error();
        let body = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 100000) throw Error();
        }
        const input = JSON.parse(body);
        const adminAction =
          season === "triace2" && ["bulk", "edit"].includes(input.action);
        if (adminAction) {
          if (bulkPassword.length < 8 || input.password !== bulkPassword)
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
          throw Error();
        if (
          adminAction ||
          (season === "triace2" && key.startsWith("regular/") && value !== null)
        ) {
          const stats = {};
          const merge = (records) => {
            const existing = records ?? {};
            try {
              if (!adminAction)
                return addSingle(existing, key.slice(8), validateRecord(value));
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
            if (live) await firebase({ merge });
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
          const data = await firebase(change);
          res.setHeader("Content-Type", "application/json");
          return res.end(JSON.stringify(data));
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
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(data));
    }
    if (Object.hasOwn(assets, path)) {
      res.setHeader("Content-Type", assets[path]);
      return res.end(readFileSync("public" + path));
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
    console.error(e.message);
    res.writeHead(400).end("Request failed");
  }
}).listen(port, "127.0.0.1", () =>
  console.log(
    "Season " + season + " at http://127.0.0.1:" + server.address().port,
  ),
);

if (season === "triace2" && !process.env.TRAICE_ADMIN_PASSWORD)
  console.log("Bulk admin password for this session", bulkPassword);
