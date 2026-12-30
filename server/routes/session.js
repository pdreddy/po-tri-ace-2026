// /api/session · who is signed in on this browser
import { fail, json } from "../http.js";

export default {
  "GET /session": ({ role }) => json({ role: role ?? null }),
  "POST /session": ({ auth, ip, input }) => {
    const role = auth.attempt(ip, () => auth.roleFor(input.code));
    if (!role) throw fail(403, "That password is not right.");
    return json({ role }, { "Set-Cookie": auth.issue(role) });
  },
  "DELETE /session": ({ auth }) =>
    json({ role: null }, { "Set-Cookie": auth.clear() }),
};
