import assert from "node:assert/strict";
import test from "node:test";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { request } from "node:http";
import { createAuth, localCodes, parseCodes, requireAdmin, requireTeam, roles } from "../server/auth.js";

const generated = spawnSync(process.execPath, ["scripts/access-codes.js"], {
  encoding: "utf8",
}).stdout;

test("generated codes are accepted and local codes are refused", () => {
  assert.equal(Object.keys(parseCodes(generated)).length, 19);
  assert.throws(() => parseCodes(JSON.stringify(localCodes)), /default code for ADMIN/);
  assert.throws(() => parseCodes(undefined));
  const simple = Object.fromEntries(roles.map((r) => [r, r + "#Dhad"]));
  simple.ADMIN = "K7M2QX9TW"; // One character too short.
  assert.throws(() => parseCodes(JSON.stringify(simple)), /ADMIN/);
  simple.ADMIN = "K7M2QX9TWP";
  assert.equal(parseCodes(JSON.stringify(simple)).A1, "A1#Dhad");
  const same = Object.fromEntries(roles.map((r) => [r, "SAME-SAME-SAME-SAME"]));
  assert.throws(() => parseCodes(JSON.stringify(same)), /repeats/);
});
test("sessions reject tampering and another key", () => {
  const auth = createAuth({ codes: localCodes });
  const cookie = auth.issue("A1").split(";")[0];
  assert.equal(auth.session("x=1; " + cookie), "A1");
  assert.equal(auth.session(cookie.replace("=A1.", "=ADMIN.")), undefined);
  assert.equal(createAuth({ codes: localCodes }).session(cookie), undefined);
  for (const bad of [undefined, "", "__session=", "__session=A1.1.x"])
    assert.equal(auth.session(bad), undefined);
});
test("captains change only their own team", () => {
  requireTeam("A1");
  requireTeam("A1", ["A2", "A1"]);
  requireTeam("ADMIN", ["B9"]);
  requireAdmin("ADMIN");
  assert.throws(() => requireTeam("A3", ["A1", "A2"]), { status: 403 });
  assert.throws(() => requireAdmin("A1"), { status: 403 });
  assert.throws(() => requireTeam(undefined, ["A1"]), { status: 401 });
  assert.throws(() => requireAdmin(undefined), { status: 401 });
});

const env = { ...process.env, K_SERVICE: "triace", TRIACE_FIREBASE: "1", PORT: "0" };
test("hosted server refuses to start without private codes", () => {
  for (const extra of [{ TRIACE_ACCESS_CODES: "" }, { TRIACE_FIREBASE: "0" }]) {
    const run = spawnSync(process.execPath, ["server/index.js"], {
      env: { ...env, TRIACE_ACCESS_CODES: generated, ...extra },
      timeout: 5000,
    });
    assert.equal(run.status, 1);
  }
});
test("hosted server accepts public hosts and checks every write", async () => {
  const codes = JSON.parse(generated);
  const server = spawn(
    process.execPath,
    ["--import", "./tests/hosted.mock.mjs", "server/index.js"],
    { env: { ...env, TRIACE_ACCESS_CODES: generated }, stdio: ["ignore", "pipe", "ignore"] },
  );
  let log = "";
  server.stdout.on("data", (d) => (log += d));
  try {
    while (!/:\d+\n/.test(log)) await once(server.stdout, "data");
    const port = log.match(/127[.]0[.]0[.]1:(\d+)/)[1];
    const host = "triace-abc.a.run.app";
    const call = (path, body, { cookie, origin = "https://" + host, ip = "1.1.1.1", method, ...more } = {}) =>
      new Promise((resolve, reject) => {
        const req = request(
          {
            port, path, method: method || (body ? "POST" : "GET"),
            headers: {
              host, "x-forwarded-for": "9.9.9.9, " + ip, ...more,
              ...(cookie ? { cookie } : {}),
              ...(body ? { origin, "content-type": "application/json" } : {}),
            },
          },
          async (res) => {
            let text = "";
            for await (const chunk of res) text += chunk;
            resolve({ status: res.statusCode, headers: res.headers, text });
          },
        ).on("error", reject);
        req.end(body && JSON.stringify(body));
      });
    const api = "/api/season";
    assert.equal((await call("/")).status, 200);
    const app = await call("/app.js");
    for (const secret of ["ADMIN#2026", codes.ADMIN, codes.A1])
      assert(!app.text.includes(secret));

    const first = await call(api);
    const empty = { results: {}, playoffs: {}, completed: {}, teams: {} };
    assert.deepEqual(JSON.parse(first.text), empty); // Other database content stays private.
    const count = () => log.match(/READ/g).length;
    // Startup and the first request each read once. Wait for both log lines.
    while (count() < 2) await once(server.stdout, "data");
    const before = count();
    assert.equal((await call(api, undefined, { "if-none-match": first.headers.etag })).status, 304);
    assert.equal(count(), before);

    const login = async (role) => {
      const res = await call("/api/session", { code: codes[role].toLowerCase() });
      assert.deepEqual(JSON.parse(res.text), { role });
      const [cookie] = res.headers["set-cookie"];
      assert.match(cookie, /HttpOnly; SameSite=Strict; .*Secure/);
      return cookie.split(";")[0];
    };
    const mark = (extra) =>
      call("/api/fixtures/A9-A1", { done: true }, { method: "PUT", ...extra });
    assert.equal((await mark()).status, 401);
    const a1 = await login("A1"), a3 = await login("A3"), admin = await login("ADMIN");
    assert.equal((await mark({ cookie: a3 })).status, 403);
    assert.equal((await mark({ cookie: a1, origin: "https://evil.example" })).status, 400);
    assert.equal((await mark({ cookie: a1 })).status, 200);
    assert.deepEqual(JSON.parse((await call(api)).text).completed, { "A9-A1": true });
    const team = (body, cookie) =>
      call("/api/teams/A1", body, { method: "PATCH", cookie });
    assert.equal((await team({ fees: true }, a3)).status, 403);
    assert.equal((await team({ fees: true, balls: 3 }, a1)).status, 200);
    assert.equal((await team({ fees: false }, admin)).status, 200);
    for (const bad of [{ balls: 101 }, { balls: "3" }, { fees: null }, { name: "x" }, {}])
      assert.equal((await team(bad, a1)).status, 422);
    assert.deepEqual(JSON.parse((await call(api)).text).teams, { A1: { balls: 3, fees: false } });
    assert.equal((await call("/api/session", undefined, { cookie: a1 })).text, '{"role":"A1"}');

    for (let i = 0; i < 10; i++)
      assert.equal((await call("/api/session", { code: "ADMIN#2026" }, { ip: "2.2.2.2" })).status, 403);
    assert.equal((await call("/api/session", { code: codes.A1 }, { ip: "2.2.2.2" })).status, 429);
    await login("A1"); // Another address is unaffected.
  } finally {
    const exited = once(server, "exit");
    server.kill();
    assert.equal((await exited)[0], 0);
  }
});
