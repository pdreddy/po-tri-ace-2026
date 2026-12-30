// Preloaded by hosted.test.js. Replaces Google services with an in-memory database.
const db = { triace2: { metadata: { season: "triace2" }, private: "hidden" } };
let reads = 0;
globalThis.fetch = async (input, options = {}) => {
  const url = new URL(input);
  if (url.hostname === "metadata.google.internal") {
    if (options.headers["Metadata-Flavor"] !== "Google") throw Error("header");
    return Response.json({ access_token: "service", expires_in: 3600 });
  }
  if (options.headers.Authorization !== "Bearer service" || url.search)
    throw Error("Expected service account access");
  const parts = url.pathname.replace(/\.json$/, "").slice(1).split("/");
  const last = parts.pop();
  let node = db;
  for (const p of parts) node = node[p] ??= {};
  if (options.method === "PUT") node[last] = JSON.parse(options.body);
  if (options.method === "DELETE") delete node[last];
  if (options.method === "GET" && !parts.length) console.log("READ", ++reads);
  return Response.json(node[last] ?? null, { headers: { etag: "tag" } });
};
