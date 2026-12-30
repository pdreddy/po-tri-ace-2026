// /api/playoffs · best-of-five playoff scores
import { playoffSeeds, removePlayoff, savePlayoff } from "../../core/playoffs.js";
import { resultList } from "../../core/results.js";
import { requireAdmin, requireTeam } from "../auth.js";
import { checked } from "../http.js";

export default {
  // Teams come from the bracket on the server, never from the request alone.
  "POST /playoffs": async ({ role, input, store, save }) => {
    requireTeam(role);
    const seeds = playoffSeeds(resultList((await store.read(true)).regular));
    await save("playoff", (records) =>
      checked(() => savePlayoff(records, input, role, seeds)),
    );
  },
  "DELETE /playoffs/:id": async ({ role, id, save }) => {
    requireAdmin(role);
    await save("playoff", (records) => checked(() => removePlayoff(records, id)));
  },
};
