// Serves /api on Netlify. Pages and assets are static files.
import { createApi, failure, firebaseStore } from "../api.js";
import { createHostedAuth, parseCodes } from "../auth.js";
import { connectFirebase, firebasePath, serviceKeyToken } from "../firebase.js";

async function setup() {
  const codes = parseCodes(process.env.TRIACE_ACCESS_CODES);
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  const firebase = await connectFirebase(
    fetch,
    undefined,
    key ? serviceKeyToken(key) : undefined,
  );
  return createApi({
    auth: createHostedAuth(codes),
    bulkPassword: codes.ADMIN,
    season: firebasePath,
    endpoint: "/api/firebase-" + firebasePath,
    // Instances do not share memory, so keep reads only briefly.
    store: firebaseStore(firebase, 5000),
  });
}
let ready;
export default async function handler(req, context) {
  let result;
  try {
    ready ??= setup();
    const handle = await ready;
    const url = new URL(req.url);
    result = await handle({
      method: req.method,
      path: url.pathname,
      headers: Object.fromEntries(req.headers),
      ip: context.ip,
      origin: url.origin,
      text: () => req.text(),
    });
  } catch (e) {
    ready = undefined; // Retry setup on the next request.
    console.error("Setup failed:", e.message);
    result = failure(
      Object.assign(Error("Server setup problem: " + e.message), { status: 503 }),
    );
  }
  return new Response(result.body, result);
}
