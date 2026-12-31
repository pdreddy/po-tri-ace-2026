// Request rules shared by server.js and the Netlify function.
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { mergeBatch, addSingle, editScore } from "./src/bulk.js";
import { validateRecord } from "./src/playerValidation.js";
import { authorize } from "./auth.js";
import { savePlayoff, removePlayoff } from "./src/playoff.js";
import { playoffSeeds } from "./src/seeds.js";

export function tagged(type, body, ifNoneMatch) {
  const tag = createHash("sha256").update(body).digest("base64url");
  const headers = {
    "Content-Type": type,
    "Cache-Control": "no-cache",
    ETag: 'W/"' + tag + '"',
  };
  return ifNoneMatch?.includes(tag)
    ? { status: 304, headers }
    : { status: 200, headers, body };
}
const reply = (status, body, headers = {}) => ({
  status,
  headers: { "Cache-Control": "no-store", ...headers },
  body,
});
export function failure(e) {
  if (!e.status) console.error(e.message);
  return reply(e.status ?? 400, e.status ? e.message : "Request failed");
}

const tables = ["regular", "playoff", "Schedule", "ScheduleB", "TeamData"];
// Firebase storage. A positive ttl lets viewers share a short-lived read.
export function firebaseStore(firebase, ttl = 0) {
  let cache;
  const shared = (data) =>
    Object.fromEntries(
      tables.filter((t) => data[t]).map((t) => [t, data[t]]),
    );
  const unavailable = (e) => {
    if (e.status) throw e;
    console.error(e.message);
    throw Object.assign(Error("Firebase request failed"), { status: 502 });
  };
  async function change(input) {
    try {
      return await firebase(input);
    } finally {
      cache = undefined;
    }
  }
  return {
    // fresh skips the shared copy.
    async read(fresh) {
      if (fresh || !cache || cache.until <= Date.now()) {
        const entry = { until: Date.now() + ttl };
        entry.data = firebase().catch((e) => {
          if (cache === entry) cache = undefined;
          throw e;
        });
        cache = entry;
      }
      return shared(await cache.data.catch(unavailable));
    },
    write: async (key, value) => shared(await change({ key, value }).catch(unavailable)),
    merge: (merge, table) => change({ merge, table }),
  };
}

// store.write may return the new data. Otherwise it is read again.
export function createApi({ auth, bulkPassword, season, endpoint, store }) {
  const refused = (e) => Object.assign(e, { status: e.status ?? 422 });
  async function commit(merge, table) {
    try {
      await store.merge(merge, table);
    } catch (e) {
      if (!e.status) console.error(e.message);
      throw Object.assign(
        Error(
          e.status
            ? e.message
            : "Save unconfirmed. Check History before retrying.",
        ),
        { status: e.status || 502 },
      );
    }
  }
  // Playoff results are built here from the bracket, never taken as sent.
  async function postPlayoff(role, input) {
    const { action, key, value } = input;
    if (action !== "playoff") {
      authorize(role, key, value);
      if (value !== null)
        throw refused(Error("Delete the result, then enter it on Playoffs."));
    } else if (!role) authorize(role);
    const seeds =
      action === "playoff" && playoffSeeds((await store.read(true)).regular);
    await commit((records) => {
      try {
        return action === "playoff"
          ? savePlayoff(records, input, role, seeds)
          : removePlayoff(records, key.slice(8));
      } catch (e) {
        throw refused(e);
      }
    }, "playoff");
  }
  async function post({ ip, headers, input, identity }) {
    if (
      season === "triace2" &&
      (input.action === "playoff" ||
        (!input.action && /^playoff\/[\w-]+$/.test(input.key)))
    )
      return postPlayoff((auth ? auth.session(headers.cookie) : identity), input);
    const adminAction =
      season === "triace2" && ["bulk", "edit"].includes(input.action);
    if (adminAction) {
      const allowed = !auth ? identity === "ADMIN" : auth.attempt(
        ip,
        () => bulkPassword.length >= 8 && input.password === bulkPassword,
      );
      if (!allowed) return { reply: reply(403, "Check the server admin password.") };
      if (input.action === "bulk" && input.text === undefined)
        return { reply: reply(200, "{}") };
      if (typeof input.text !== "string") throw Error("Missing text");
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
    const role = (auth ? auth.session(headers.cookie) : identity);
    if (!adminAction) value = authorize(role, key, value);
    if (
      !adminAction &&
      (!key.startsWith("regular/") ||
        value === null ||
        (season !== "triace2" && role === "ADMIN"))
    )
      return store.write(key, value);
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
    await commit(merge);
    if (adminAction) return { reply: reply(200, JSON.stringify(stats)) };
  }

  // origin is the site's own origin. text() reads the request body.
  return async function handle({ method, path, headers, ip, origin, text, identity }) {
    try {
      let input;
      if (method === "POST") {
        if (
          headers.origin !== origin ||
          headers["content-type"] !== "application/json"
        )
          throw Error("Rejected request origin or type");
        const body = await text();
        if (body.length > 100000) throw Error("Request too large");
        input = JSON.parse(body);
      } else if (method !== "GET") throw Error("Rejected method");
      if(!auth && path!==endpoint)return reply(403,"Use email sign-in.")
      if (path === "/api/login" && input) {
        const role = auth.attempt(ip, () => auth.roleFor(input.code));
        if (!role) return reply(403, "Invalid password");
        return reply(200, JSON.stringify({ role }), {
          "Set-Cookie": auth.issue(role),
        });
      }
      if (path === "/api/logout" && input)
        return reply(200, "{}", { "Set-Cookie": auth.clear() });
      if (path !== endpoint) throw Error("Unknown path");
      let data = input && (await post({ ip, headers, input, identity }));
      if (data?.reply) return data.reply;
      data ??= await store.read();
      return tagged(
        "application/json",
        JSON.stringify(data),
        headers["if-none-match"],
      );
    } catch (e) {
      return failure(e);
    }
  };
}
