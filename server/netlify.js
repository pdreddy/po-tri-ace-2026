// Serves /api on Netlify. Pages and assets are static files.
import { createApi } from "./api.js";
import { createHostedAuth, parseCodes } from "./auth.js";
import { connectFirebase, serviceKeyToken } from "./db/firebase.js";
import { firebaseStore } from "./db/firebaseStore.js";
import { fail, failure } from "./http.js";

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
    result = failure(fail(503, "Server setup problem: " + e.message));
  }
  return new Response(result.body, result);
}
