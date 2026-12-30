import { createSign } from "node:crypto";
import roster from "../../core/roster.json" with { type: "json" };
// The public web API key identifies the original tournament Firebase project.
// Access is controlled by Firebase Auth and Realtime Database rules.
import config from "../../firebase.config.json" with { type: "json" };
export const firebasePath = config.path;
export function firebaseRoot({ path, databaseURL }) {
  if (
    !/^[a-zA-Z0-9_-]{1,40}$/.test(path) ||
    typeof path !== "string" ||
    !/https:\/\//.test(databaseURL)
  )
    throw Error(
      "Expected a single Firebase season name and HTTPS database URL",
    );
  const url = new URL(databaseURL);
  if (
    url.origin !== databaseURL.replace(/\/$/, "") ||
    !/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)?\.(firebaseio\.com|firebasedatabase\.app)$/.test(
      url.origin,
    )
  )
    throw Error("Invalid Firebase database URL");
  return url.origin + "/" + path;
}
// On Cloud Run the attached service account signs requests, so database rules
// can deny direct browser access.
export function serviceAccountToken(send = fetch) {
  let current;
  return async () => {
    if (current?.until > Date.now()) return current.token;
    const scopes = ["firebase.database", "userinfo.email"]
      .map((s) => "https://www.googleapis.com/auth/" + s)
      .join(",");
    const res = await send(
      "http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token?scopes=" +
        encodeURIComponent(scopes),
      {
        headers: { "Metadata-Flavor": "Google" },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok)
      throw Error("Service account token unavailable (" + res.status + ")");
    const data = await res.json();
    current = {
      token: data.access_token,
      until: Date.now() + Math.max(0, data.expires_in - 120) * 1000,
    };
    return current.token;
  };
}
// Netlify has no attached account, so a key from the Firebase Console signs in.
export function serviceKeyToken(text, send = fetch, project = config.projectId) {
  let key;
  try {
    key = JSON.parse(text);
  } catch {}
  if (!key?.client_email || !key.private_key)
    throw Error("FIREBASE_SERVICE_ACCOUNT is not a service account JSON key");
  if (key.project_id !== project)
    throw Error(
      "FIREBASE_SERVICE_ACCOUNT is for project " +
        key.project_id +
        ". Use a key from " +
        project,
    );
  const url = "https://oauth2.googleapis.com/token";
  const encode = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
  let current;
  return async () => {
    if (current?.until > Date.now()) return current.token;
    const now = Math.floor(Date.now() / 1000);
    const unsigned =
      encode({ alg: "RS256", typ: "JWT" }) +
      "." +
      encode({
        iss: key.client_email,
        aud: url,
        scope:
          "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email",
        iat: now,
        exp: now + 3600,
      });
    const signature = createSign("RSA-SHA256")
      .update(unsigned)
      .sign(key.private_key, "base64url");
    const res = await send(url, {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: unsigned + "." + signature,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok)
      throw Error("Firebase service account sign-in failed (" + res.status + ")");
    const data = await res.json();
    current = {
      token: data.access_token,
      until: Date.now() + Math.max(0, data.expires_in - 120) * 1000,
    };
    return current.token;
  };
}
export async function connectFirebase(
  send = fetch,
  settings = config,
  serviceToken,
) {
  const root = firebaseRoot(settings);
  const { apiKey, path: season } = settings;
  let session;
  async function token() {
    if (session && session.until > Date.now()) return session.id;
    const refresh = session?.refresh;
    const url = refresh
      ? "https://securetoken.googleapis.com/v1/token"
      : "https://identitytoolkit.googleapis.com/v1/accounts:signUp";
    const res = await send(url + "?key=" + apiKey, {
      method: "POST",
      headers: {
        "Content-Type": refresh
          ? "application/x-www-form-urlencoded"
          : "application/json",
      },
      body: refresh
        ? new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: refresh,
          })
        : JSON.stringify({ returnSecureToken: true }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok)
      throw Error(
        "Firebase authentication failed (" +
          res.status +
          "). Check Anonymous sign-in.",
      );
    const data = await res.json();
    session = {
      id: data.idToken ?? data.id_token,
      refresh: data.refreshToken ?? data.refresh_token,
      until: Date.now() + 3300000,
    };
    if (!session.id || !session.refresh)
      throw Error("Firebase session unavailable");
    return session.id;
  }
  async function call(path, method = "GET", value, create = false, condition) {
    const bearer = await serviceToken?.();
    const url =
      root +
      path +
      ".json" +
      (serviceToken ? "" : "?auth=" + encodeURIComponent(await token()));
    const response = await send(url, {
      method,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
        ...(serviceToken ? { Authorization: "Bearer " + bearer } : {}),
        ...(condition === "read"
          ? { "X-Firebase-ETag": "true" }
          : condition
            ? { "if-match": condition }
            : {}),
        ...(create ? { "if-match": "null_etag" } : {}),
      },
      body: method === "PUT" ? JSON.stringify(value) : undefined,
    });
    if (create && response.status === 412) return;
    if (condition && response.status === 412)
      throw Object.assign(
        Error("Someone else saved at the same moment. Try again."),
        { status: 409, conflict: true },
      );
    if (!response.ok) {
      const { error } = await response.json().catch(() => ({}));
      throw Error(
        "Firebase " +
          method +
          " /" +
          season +
          " failed (" +
          response.status +
          (typeof error === "string" ? " " + error.slice(0, 100) : "") +
          "). " +
          (serviceToken
            ? "Signed in with the service account. Check its database access."
            : "Signed in anonymously because no service account is set. Check database rules or set FIREBASE_SERVICE_ACCOUNT."),
      );
    }
    if (condition === "read") {
      const tag = response.headers.get("etag");
      if (!tag) throw Error("Missing Firebase ETag");
      return { tag, records: await response.json() };
    }
    return response.json();
  }
  if ((await call("")) === null) {
    await call(
      "/metadata",
      "PUT",
      { season, createdAt: { ".sv": "timestamp" } },
      true,
    );
    if ((await call("/metadata")) === null)
      throw Error("Firebase season setup could not be verified");
  }
  if (season === "triace2" && (await call("/teams")) === null) {
    await call("/teams", "PUT", roster, true);
    const uploaded = await call("/teams");
    if (
      !uploaded ||
      !Object.keys(roster).every((id) => uploaded[id]?.players?.length === 3)
    )
      throw Error("Could not verify all 18 teams in /triace2/teams");
  }
  return async (change) => {
    if (change?.merge) {
      const table = change.table ?? "regular";
      if (!["regular", "playoff"].includes(table))
        throw Error("Invalid Firebase record");
      const { tag, records } = await call(
        "/" + table,
        "GET",
        undefined,
        false,
        "read",
      );
      return call("/" + table, "PUT", change.merge(records), false, tag);
    }
    if (change) {
      const { key, value } = change;
      if (
        !/^(?:(regular|playoff|ScheduleB?)\/[a-zA-Z0-9_ -]+|TeamData\/[AB][1-9]\/(balls|fees))$/.test(
          key,
        ) ||
        value === undefined
      )
        throw Error("Invalid Firebase record");
      await call("/" + key, value === null ? "DELETE" : "PUT", value);
    }
    return (await call("")) ?? {};
  };
}
