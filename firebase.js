import roster from "./src/triace2.json" with { type: "json" };
// The public web API key identifies the original tournament Firebase project.
// Access is controlled by Firebase Auth and Realtime Database rules.
import config from "./firebase.config.json" with { type: "json" };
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
export async function connectFirebase(send = fetch, settings = config) {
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
    const url = root + path + ".json?auth=" + encodeURIComponent(await token());
    const response = await send(url, {
      method,
      redirect: "error",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "application/json",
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
        Error("Results changed. Refresh the preview and retry."),
        { status: 409 },
      );
    if (!response.ok)
      throw Error(
        "Firebase " +
          method +
          " /" +
          season +
          " failed (" +
          response.status +
          "). Check database rules.",
      );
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
      const { tag, records } = await call(
        "/regular",
        "GET",
        undefined,
        false,
        "read",
      );
      return call("/regular", "PUT", change.merge(records), false, tag);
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
