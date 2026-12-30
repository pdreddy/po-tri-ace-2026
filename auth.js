import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const roles = [
  "ADMIN",
  ...["A", "B"].flatMap((g) => Array.from({ length: 9 }, (_, i) => g + (i + 1))),
];
export const localCodes = Object.fromEntries(
  roles.map((r) => [r, r === "ADMIN" ? "ADMIN#2026" : r + "#"]),
);
const cookieName = "__session";
const lifetime = 12 * 60 * 60 * 1000;
const fail = (status, message) => Object.assign(Error(message), { status });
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

function safe(value) {
  if (typeof value === "string") return !/[<>"]/.test(value);
  if (value && typeof value === "object")
    return Object.entries(value).every(([k, v]) => safe(k) && safe(v));
  return true;
}

// Admin may write anything the API accepts. A team may only add its own new
// result, change the completion flag on its own fixture, or update its own
// balls and fees.
export function authorize(role, key, value) {
  if (!role) throw fail(401, "Session expired. Unlock with your password again.");
  if (role === "ADMIN") return value;
  const [table, id, field] = key.split("/");
  if (table === "regular" && value && typeof value === "object") {
    const teams = [value.t1, value.t2];
    if (
      teams.every((t) => /^Team [AB][1-9]$/.test(t)) &&
      teams.includes("Team " + role) &&
      safe(value)
    )
      return { ...value, submittedBy: role };
  }
  if (table === "Schedule" || table === "ScheduleB") {
    const pair = id.match(/_([AB][1-9])_vs_([AB][1-9])$/);
    if (typeof value === "boolean" && pair?.slice(1).includes(role)) return value;
  }
  if (table === "TeamData" && id === role) {
    if (field === "fees" && typeof value === "boolean") return value;
    if (field === "balls" && Number.isInteger(value) && value >= 0 && value <= 100)
      return value;
  }
  throw fail(403, "Not allowed for team " + role + ".");
}
