import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { teamIds } from "../core/teams.js";
import { fail } from "./http.js";

export const roles = ["ADMIN", ...teamIds];
export const localCodes = Object.fromEntries(
  roles.map((r) => [r, r === "ADMIN" ? "ADMIN#2026" : r + "#"]),
);
const cookieName = "__session";
const lifetime = 12 * 60 * 60 * 1000;
const normalize = (code) => String(code).trim().toUpperCase();
const digest = (text) => createHash("sha256").update(text).digest();

// Hosted codes come from Secret Manager. The guessable local codes are refused.
export function parseCodes(text) {
  let codes;
  try {
    codes = JSON.parse(text);
  } catch {
    throw Error("TRIACE_ACCESS_CODES is missing or is not the full line of codes");
  }
  const seen = new Set();
  for (const role of roles) {
    const code = codes?.[role];
    if (
      typeof code !== "string" ||
      normalize(code).length < (role === "ADMIN" ? 10 : 6) ||
      normalize(code) === localCodes[role]
    )
      throw Error("TRIACE_ACCESS_CODES has a missing, short or default code for " + role);
    if (seen.has(normalize(code)))
      throw Error("TRIACE_ACCESS_CODES repeats the code for " + role);
    seen.add(normalize(code));
  }
  return codes;
}

// Hosted sessions survive restarts and end when the codes change.
export const createHostedAuth = (codes) =>
  createAuth({
    codes,
    secure: true,
    key: digest("session:" + JSON.stringify(codes)),
  });

export function createAuth({ codes, secure, key = randomBytes(32) }) {
  const known = roles.map((role) => [role, digest(normalize(codes[role]))]);
  const failures = new Map();
  const sign = (text) => createHmac("sha256", key).update(text).digest("base64url");
  const cookie = (value, age) =>
    cookieName + "=" + value + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + age +
    (secure ? "; Secure" : "");
  function limited(ip) {
    const entry = failures.get(ip);
    if (entry && entry.until < Date.now()) failures.delete(ip);
    if (failures.get(ip)?.count >= 10)
      throw fail(429, "Too many wrong passwords. Try again in 15 minutes.");
  }
  function failed(ip) {
    const now = Date.now();
    for (const [k, v] of failures) if (v.until < now) failures.delete(k);
    const entry = failures.get(ip) ?? { count: 0, until: now + 900000 };
    entry.count++;
    failures.set(ip, entry);
  }
  return {
    // Runs a password check with a shared limit on wrong guesses per address.
    attempt(ip, check) {
      limited(ip);
      const result = check();
      if (!result) failed(ip);
      return result;
    },
    roleFor(code) {
      if (typeof code !== "string") return;
      const given = digest(normalize(code));
      return known.find(([, hash]) => timingSafeEqual(hash, given))?.[0];
    },
    issue(role) {
      const body = role + "." + (Date.now() + lifetime);
      return cookie(body + "." + sign(body), lifetime / 1000);
    },
    clear: () => cookie("", 0),
    session(header = "") {
      const token = header
        .split(";")
        .map((c) => c.trim())
        .find((c) => c.startsWith(cookieName + "="))
        ?.slice(cookieName.length + 1);
      const [role, until, mac, extra] = token?.split(".") ?? [];
      if (!mac || extra !== undefined || !roles.includes(role)) return;
      if (!timingSafeEqual(digest(mac), digest(sign(role + "." + until)))) return;
      if (Number(until) > Date.now()) return role;
    },
  };
}

// Without ids any signed-in captain passes. The admin always passes.
export function requireTeam(role, ids) {
  if (!role) throw fail(401, "Sign in with your team password first.");
  if (role !== "ADMIN" && ids && !ids.includes(role))
    throw fail(403, "Team " + role + " cannot change this.");
}
export function requireAdmin(role) {
  if (!role) throw fail(401, "Sign in as admin first.");
  if (role !== "ADMIN") throw fail(403, "Only an admin can do this.");
}
