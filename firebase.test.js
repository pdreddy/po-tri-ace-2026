import assert from "node:assert/strict";
import test from "node:test";
import { connectFirebase, firebaseRoot } from "./firebase.js";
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
      assert.equal(teams.B9.players[2].rating, null);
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
        : new Response(null, { status: 403 }),
    ),
    /403/,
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
