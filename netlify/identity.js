import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { roles } from "../auth.js";

export function emailIdentity(key, roleMap) {
  const map = JSON.parse(roleMap || "{}");
  if (
    !map ||
    !Object.values(map).includes("ADMIN") ||
    Object.values(map).some((r) => !roles.includes(r))
  )
    throw Error("Configure TRIACE_ROLES with an admin and valid team IDs");
  const app = initializeApp({ credential: cert(JSON.parse(key)) });
  return verifyEmail(map, (token) => getAuth(app).verifyIdToken(token, true));
}

export function verifyEmail(map, verify) {
  return async (header) => {
    if (!header?.startsWith("Bearer ")) return null;
    try {
      const claims = await verify(header.slice(7));
      if (
        !claims.email_verified ||
        !["password", "google.com"].includes(claims.firebase?.sign_in_provider)
      )
        return null;
      const email = claims.email.toLowerCase();
      return Object.hasOwn(map, email) && roles.includes(map[email])
        ? map[email]
        : null;
    } catch {
      return null;
    }
  };
}
