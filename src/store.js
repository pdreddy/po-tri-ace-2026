export const season = document.body.dataset.season;
export const backend = document.body.dataset.backend;
export const storageKey =
  backend === "Firebase" ? "firebase-" + season : season;
export const hosted=document.body.dataset.hosted==="true"
export let role=null
let token
export function setIdentity(value,getToken){role=value;token=getToken}
export async function apiFetch(url,options={}){
 if(!hosted||!token||options.method!=="POST"&&url!=="/api/session")return fetch(url,options)
 return fetch(url,{...options,headers:{...options.headers,Authorization:"Bearer "+await token()}})
}
const endpoint = "/api/" + storageKey;
async function request(options) {
  const res = await apiFetch(endpoint, options);
  if ([401, 403, 409, 422, 429, 502, 503].includes(res.status)) throw Error(await res.text());
  if (!res.ok)
    throw Error("Cannot access season " + season + ". Check the server connection.");
  return res.json();
}
// The server checks the code and keeps the session in an HttpOnly cookie.
export async function login(code, adminOnly = false) {
 if(hosted)return !adminOnly||role==="ADMIN"?role:null;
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
// One banner replaces repeated pop-ups. It clears when the next refresh works.
function showStatus(message) {
  let banner = document.getElementById("connectionStatus");
  if (!message) return banner?.remove();
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "connectionStatus";
    banner.setAttribute("role", "status");
    document.body.prepend(banner);
  }
  const text = "Scores may be out of date. Retrying… " + message;
  if (banner.textContent !== text) banner.textContent = text;
}
async function refresh(options) {
  const id = ++revision;
  let data;
  try {
    data = await request(options);
  } catch (e) {
    if (!options) showStatus(e.message);
    throw e;
  }
  showStatus();
  if (id < revision) return;
  for (const [key, notify] of listeners) notify(data[key]);
}
export const send = (body) =>
  refresh({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
export function ref(key) {
  const set = (value) => send({ key, value });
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
    on(event, callback) {
      let previous;
      listeners.set(key, (value) => {
        const next = JSON.stringify(value ?? null);
        if (next !== previous) {
          previous = next;
          callback({ val: () => value });
        }
      });
      refresh().catch(console.error);
      return () => listeners.delete(key);
    },
  };
}
document.addEventListener("visibilitychange", () => {
  if (listeners.size && !document.hidden) refresh().catch(console.error);
});
setInterval(() => {
  if (listeners.size && !document.hidden) refresh().catch(console.error);
}, backend === "Firebase" ? 30000 : 2500);
