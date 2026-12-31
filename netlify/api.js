import { emailIdentity } from "./identity.js";
// Serves /api on Netlify. Pages and assets are static files.
import { createApi, failure, firebaseStore } from "../api.js";
import { createHostedAuth, parseCodes } from "../auth.js";
import { connectFirebase, firebasePath, serviceKeyToken } from "../firebase.js";

async function setup() {
  const codes =
    process.env.TRIACE_AUTH_MODE !== "email"
      ? parseCodes(process.env.TRIACE_ACCESS_CODES)
      : null;
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!codes && !key) throw Error("Set FIREBASE_SERVICE_ACCOUNT");
  const firebase = await connectFirebase(
    fetch,
    undefined,
    key ? serviceKeyToken(key) : undefined,
  );
  return {
    identify: codes ? null : emailIdentity(key, process.env.TRIACE_ROLES),
    handle: createApi({
      auth: codes ? createHostedAuth(codes) : null,
      bulkPassword: codes?.ADMIN,
      season: firebasePath,
      endpoint: "/api/firebase-" + firebasePath,
      // Instances do not share memory, so keep reads only briefly.
      store: firebaseStore(firebase, 5000),
    }),
  };
}
let ready;
export default async function handler(req, context) {
  let result;
  try {
    ready ??= setup();
    const { handle, identify } = await ready;
    const url = new URL(req.url);
    const session = url.pathname === "/api/session";
    const identity =
      identify && (session || req.method === "POST")
        ? await identify(req.headers.get("authorization"))
        : null;
    if (session)
      return Response.json(
        { role: identity },
        { headers: { "Cache-Control": "no-store" } },
      );
    result = await handle({
      identity,
      method: req.method,
      path: url.pathname,
      headers: Object.fromEntries(req.headers),
      ip: context.ip,
      origin: url.origin,
      text: () => req.text(),
    });
  } catch (e) {
    ready = undefined; // Retry setup on the next request.
    console.error("Check Netlify authentication setup");
    result = failure(
      Object.assign(
        Error(
          process.env.TRIACE_AUTH_MODE !== "email"
            ? "Server setup problem: " + e.message
            : "Check Netlify function settings.",
        ),
        { status: 503 },
      ),
    );
  }
  return new Response(result.body, result);
}
