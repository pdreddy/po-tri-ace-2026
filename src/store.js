export const season = document.body.dataset.season;
export const backend = document.body.dataset.backend;
export const storageKey =
  backend === "Firebase" ? "firebase-" + season : season;
const endpoint = "/api/" + storageKey;
async function request(options) {
  const res = await fetch(endpoint, options);
  if ([401, 403, 409, 422, 429, 502, 503].includes(res.status)) throw Error(await res.text());
  if (!res.ok)
    throw Error("Cannot access season " + season + ". Check the server connection.");
  return res.json();
}
// The server checks the code and keeps the session in an HttpOnly cookie.
export async function login(code, adminOnly = false) {
  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (!res.ok) throw Error(await res.text());
    const { role } = await res.json();
    if (!adminOnly || role === "ADMIN") return role;
    await logout();
    alert("❌ Invalid admin password.");
  } catch (e) {
    alert("❌ " + e.message);
  }
  return null;
}
export function logout() {
  return fetch("/api/logout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  }).catch(() => {});
}
const listeners = new Map();
let revision = 0;
async function refresh(options) {
  const id = ++revision;
  const data = await request(options);
  if (id < revision) return;
  for (const [key, notify] of listeners) notify(data[key]);
}
export function ref(key) {
  const set = (value) =>
    refresh({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
  return {
    key: key.split("/").at(-1),
    set,
    remove: () => set(null),
    push: () => ref(key + "/" + crypto.randomUUID()),
    async once(event, callback) {
      const data = await request();
      const snap = { val: () => data[key] };
      callback?.(snap);
      return snap;
    },
    on(event, callback, fail = (err) => alert(err.message)) {
      let previous;
      listeners.set(key, (value) => {
        const next = JSON.stringify(value ?? null);
        if (next !== previous) {
          previous = next;
          callback({ val: () => value });
        }
      });
      refresh().catch(fail);
      return () => listeners.delete(key);
    },
  };
}
setInterval(() => {
  if (listeners.size && !document.hidden) refresh().catch(console.error);
}, backend === "Firebase" ? 30000 : 2500);
