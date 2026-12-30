import assert from "node:assert/strict";
import test from "node:test";
import { createApi } from "../server/api.js";
import { createAuth, localCodes } from "../server/auth.js";
import { connectFirebase, firebaseRoot } from "../server/db/firebase.js";
import { firebaseStore } from "../server/db/firebaseStore.js";
test("only initializes an empty triace2 and scopes reads, writes and deletes", async () => {
  const writes = [];
  let metadata = null,
    teams = null;
  const mock = async (url, options) => {
    const u = new URL(url);
    if (u.hostname === "identitytoolkit.googleapis.com")
      return Response.json({ idToken: "mock", refreshToken: "mock" });
    assert.equal(u.hostname, "koc2-20fb8-default-rtdb.firebaseio.com");
    assert.equal(u.searchParams.get("auth"), "mock");
    assert.match(u.pathname, /^\/triace2(\/.*)?\.json$/);
    if (u.pathname === "/triace2/teams.json") {
      if (options.method === "GET") return Response.json(teams);
      assert.equal(options.headers["if-match"], "null_etag");
      teams = JSON.parse(options.body);
      assert.equal(Object.keys(teams).length, 18);
      assert.equal(teams.B9.players[2].rating, 3.5);
    }
    if (options.method === "GET") return Response.json(metadata);
    writes.push([options.method, u.pathname]);
    if (u.pathname === "/triace2/metadata.json") {
      assert.equal(options.headers["if-match"], "null_etag");
      metadata = JSON.parse(options.body);
    }
    return Response.json(null);
  };
  const api = await connectFirebase(mock, settings);
  await connectFirebase(mock, settings);
  await api({ key: "regular/123", value: { g1: 8 } });
  await api({ key: "regular/123", value: null });
  await assert.rejects(api({ key: "regular/../../old", value: null }));
  assert.deepEqual(writes, [
    ["PUT", "/triace2/metadata.json"],
    ["PUT", "/triace2/teams.json"],
    ["PUT", "/triace2/regular/123.json"],
    ["DELETE", "/triace2/regular/123.json"],
  ]);
});
test("permission denial stops startup", async () => {
  await assert.rejects(
    connectFirebase(async (url) =>
      url.includes("googleapis.com")
        ? Response.json({ idToken: "mock", refreshToken: "mock" })
        : Response.json({ error: "Permission denied" }, { status: 401 }),
    ),
    /401 Permission denied.*anonymously.*FIREBASE_SERVICE_ACCOUNT/,
  );
});

const settings = {
  path: "triace2",
  apiKey: "test",
  databaseURL: "https://koc2-20fb8-default-rtdb.firebaseio.com",
};
test("config selects one season only", () => {
  assert.equal(
    firebaseRoot({ ...settings, path: "summer" }),
    settings.databaseURL + "/summer",
  );
  for (const path of ["", "/", "../old", "one/two"])
    assert.throws(() => firebaseRoot({ ...settings, path }));
});
test("bulk writes preserve existing matches and reject stale snapshots", async () => {
  let conflict = false;
  const api = await connectFirebase(async (url, options) => {
    if (url.includes("googleapis.com"))
      return Response.json({ idToken: "mock", refreshToken: "mock" });
    if (!url.includes("/regular.json")) return Response.json({});
    if (options.method === "GET") {
      assert.equal(options.headers["X-Firebase-ETag"], "true");
      return Response.json(
        { previous: 1 },
        { headers: { etag: '"snapshot"' } },
      );
    }
    assert.equal(options.method, "PUT");
    assert.equal(options.headers["if-match"], '"snapshot"');
    assert.deepEqual(JSON.parse(options.body), { previous: 1, next: 2 });
    return conflict ? new Response(null, { status: 412 }) : Response.json({});
  }, settings);
  const change = { merge: (records) => ({ ...records, next: 2 }) };
  await api(change);
  conflict = true;
  await assert.rejects(api(change), { status: 409 });
});
test("playoff writes are conditional and use their own table", async () => {
  const calls = [];
  const api = await connectFirebase(async (url, options) => {
    if (url.includes("googleapis.com"))
      return Response.json({ idToken: "mock", refreshToken: "mock" });
    if (!url.includes("/playoff.json")) return Response.json({});
    calls.push([options.method, options.headers["if-match"]]);
    return Response.json(null, { headers: { etag: "v1" } });
  }, settings);
  await api({ merge: () => ({ "goat-m1": 1 }), table: "playoff" });
  assert.deepEqual(calls, [["GET", undefined], ["PUT", "v1"]]);
  await assert.rejects(api({ merge: () => ({}), table: "teams" }));
});
test("two saves at the same moment both succeed", async () => {
  // The other captain's score lands between the first read and its write.
  let table = { first: 1 }, version = 1, interrupted = false;
  const store = firebaseStore(
    await connectFirebase(async (url, { method, headers, body }) => {
      if (url.includes("googleapis.com"))
        return Response.json({ idToken: "mock", refreshToken: "mock" });
      if (!url.includes("/regular.json")) return Response.json({});
      if (method === "GET") return Response.json(table, { headers: { etag: "v" + version } });
      if (!interrupted) {
        interrupted = true;
        table = { ...table, other: 2 };
        version++;
      }
      if (headers["if-match"] !== "v" + version) return new Response(null, { status: 412 });
      table = JSON.parse(body);
      return Response.json(table);
    }, settings),
  );
  await store.merge("regular", (records) => ({ ...records, mine: 3 }));
  assert.deepEqual(table, { first: 1, other: 2, mine: 3 });
});
test("a saved change is not reported as failed when the next read fails", async () => {
  const auth = createAuth({ codes: localCodes, secure: false });
  let saved;
  const handle = createApi({
    auth,
    store: {
      read: async () => { throw Error("offline"); },
      write: async (key, value) => { saved = [key, value]; },
    },
  });
  const res = await handle({
    method: "PATCH",
    path: "/api/teams/A1",
    origin: "http://site",
    headers: {
      origin: "http://site",
      "content-type": "application/json",
      cookie: auth.issue("A1").split(";")[0],
    },
    text: async () => '{"balls":4}',
  });
  assert.deepEqual(saved, ["TeamData/A1/balls", 4]);
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(res.body), { season: null });
});
