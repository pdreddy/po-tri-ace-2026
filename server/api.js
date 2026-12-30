// Finds the route for a request and runs it. Used by Node and by Netlify.
// Every change answers with the fresh season, so pages update at once. It is
// null when the change was saved but the season could not be read again.
import { fail, failure, json } from "./http.js";
import fixtures from "./routes/fixtures.js";
import playoffs from "./routes/playoffs.js";
import results from "./routes/results.js";
import season, { seasonView } from "./routes/season.js";
import session from "./routes/session.js";
import teams from "./routes/teams.js";

const routes = { ...session, ...season, ...results, ...playoffs, ...fixtures, ...teams };
const limit = 100000;

function find(method, path) {
  const [, name, id, more] = decodeURIComponent(path).replace(/^\/api/, "").split("/");
  if (more !== undefined || (id !== undefined && !/^[\w. -]{1,100}$/.test(id))) return {};
  return { route: routes[method + " /" + name + (id ? "/:id" : "")], id };
}
async function body({ headers, origin, text }) {
  // Only this site's own pages may change anything.
  if (headers.origin !== origin || headers["content-type"] !== "application/json")
    throw Error("Rejected request origin or type");
  const content = await text();
  if (content.length > limit) throw Error("Request too large");
  const input = JSON.parse(content);
  if (!input || typeof input !== "object") throw Error("Rejected body");
  return input;
}

export function createApi({ auth, store }) {
  async function save(table, change) {
    try {
      await store.merge(table, change);
    } catch (e) {
      if (e.status) throw e;
      console.error(e.message);
      throw fail(502, "Save unconfirmed. Check Results before trying again.");
    }
  }
  // origin is the site's own origin. text() reads the request body.
  return async function handle(request) {
    try {
      const { method, path, headers, ip } = request;
      const { route, id } = find(method, path);
      if (!route) throw fail(404, "Unknown address");
      const input = method === "GET" ? {} : await body(request);
      const role = auth.session(headers.cookie);
      const result = await route({ auth, store, save, role, id, input, headers, ip });
      if (result?.status) return result;
      // The change is saved by now, so a failed read must not look like a failed save.
      const fresh = await Promise.resolve().then(() => store.read(true)).then(seasonView).catch(() => null);
      return json({ ...result, season: fresh });
    } catch (e) {
      return failure(e);
    }
  };
}
