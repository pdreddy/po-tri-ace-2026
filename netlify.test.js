import assert from "node:assert/strict";
import test from "node:test";
import { generateKeyPairSync, createVerify } from "node:crypto";
import { spawnSync } from "node:child_process";
import handler from "./netlify/api.js";

const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});
const db = { metadata: { season: "triace2" }, teams: {}, private: "hidden" };
globalThis.fetch = async (input, options) => {
  const url = new URL(input);
  if (url.hostname === "oauth2.googleapis.com") {
    const [head, body, mac] = options.body.get("assertion").split(".");
    const check = createVerify("RSA-SHA256").update(head + "." + body);
    assert(check.verify(publicKey, mac, "base64url"));
    const claims = JSON.parse(Buffer.from(body, "base64url"));
    assert.equal(claims.iss, "triace@example.com");
    return Response.json({ access_token: "key-token", expires_in: 3600 });
  }
  assert.equal(options.headers.Authorization, "Bearer key-token");
  const [, table, id] = url.pathname.replace(".json", "").slice(1).split("/");
  if (options.method === "PUT") {
    if (id) (db[table] ??= {})[id] = JSON.parse(options.body);
    else db[table] = JSON.parse(options.body);
  }
  return Response.json(table ? (db[table] ?? null) : db, {
    headers: { etag: "tag" },
  });
};
const site = "https://triace.netlify.app";
const call = (path, body, headers = {}) =>
  handler(
    new Request(site + path, {
      method: body ? "POST" : "GET",
      headers: body
        ? { origin: site, "content-type": "application/json", ...headers }
        : headers,
      body: body && JSON.stringify(body),
    }),
    { ip: "1.1.1.1" },
  );

test("Netlify function reports missing setup, then signs in and saves", async () => {
  process.env.TRIACE_AUTH_MODE="codes";
  const api = "/api/firebase-triace2";
  const missing = await call(api);
  assert.equal(missing.status, 503);
  assert.match(await missing.text(), /TRIACE_ACCESS_CODES/);

  const codes = JSON.parse(
    spawnSync(process.execPath, ["scripts/access-codes.js"]).stdout,
  );
  process.env.TRIACE_ACCESS_CODES = JSON.stringify(codes);
  const wrong = { client_email: "x", private_key: privateKey, project_id: "other" };
  process.env.FIREBASE_SERVICE_ACCOUNT = JSON.stringify(wrong);
  assert.match(await (await call(api)).text(), /for project other/);
  process.env.FIREBASE_SERVICE_ACCOUNT = JSON.stringify({
    project_id: "koc2-20fb8",
    client_email: "triace@example.com",
    private_key: privateKey,
  });
  const read = await call(api);
  assert.equal(await read.text(), "{}");
  const same = await call(api, undefined, { "if-none-match": read.headers.get("etag") });
  assert.equal(same.status, 304);

  assert.equal((await call("/api/login", { code: "A1#" })).status, 403);
  const login = await call("/api/login", { code: codes.A1 });
  assert.deepEqual(await login.json(), { role: "A1" });
  const cookie = login.headers.get("set-cookie").split(";")[0];
  const flag = { key: "Schedule/Dec_6_A1_vs_A2", value: true };
  assert.equal((await call(api, flag)).status, 401);
  assert.equal((await call(api, flag, { cookie, origin: "https://evil.example" })).status, 400);
  const saved = await call(api, flag, { cookie });
  assert.deepEqual(await saved.json(), { Schedule: { Dec_6_A1_vs_A2: true } });
  assert.equal(
    (await call(api, { key: "TeamData/A2/fees", value: true }, { cookie })).status,
    403,
  );
});

test("email mode trusts only verified roles and ignores legacy codes",async()=>{
 const {verifyEmail}=await import("./netlify/identity.js")
 const {createApi}=await import("./api.js")
 const identify=verifyEmail({"admin@example.org":"ADMIN","a1@example.org":"A1"},async token=>({
 email:token.split(":")[0]+"@example.org",email_verified:!token.includes("unverified"),
 firebase:{sign_in_provider:token.includes("google")?"google.com":"password"}
 }))
 const post=createApi({season:"triace2",endpoint:"/api/firebase-triace2",auth:null,store:{}})
 for(const [token,status] of [["Bearer admin:google",200],["Bearer admin",200],["Bearer admin:unverified",403],["Bearer stranger",403],["Bearer a1",403],["",403]]){
 const result=await post({method:"POST",identity:await identify(token),path:"/api/firebase-triace2",headers:{origin:site,"content-type":"application/json"},origin:site,text:async()=>JSON.stringify({action:"bulk",identity:"ADMIN",password:"ADMIN#2026"})})
 assert.equal(result.status,status)
 }
})
