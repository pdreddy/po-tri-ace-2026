// The live database behind the three calls that every route uses.
//   read(fresh)          all season tables, fresh skips the shared copy
//   write(key, value)    one value, such as TeamData/A1/fees
//   merge(table, change) read, change and save one table without losing
//                        anyone else's edit
import { fail } from "../http.js";

const tables = ["regular", "playoff", "Schedule", "ScheduleB", "TeamData"];

// A positive ttl lets viewers share a short-lived read.
export function firebaseStore(firebase, ttl = 0) {
  let cache;
  const unavailable = (e) => {
    if (e.status) throw e;
    console.error(e.message);
    throw fail(502, "Firebase request failed");
  };
  async function change(input) {
    try {
      return await firebase(input);
    } finally {
      cache = undefined;
    }
  }
  return {
    async read(fresh) {
      if (fresh || !cache || cache.until <= Date.now()) {
        const entry = { until: Date.now() + ttl };
        entry.data = firebase().catch((e) => {
          if (cache === entry) cache = undefined;
          throw e;
        });
        cache = entry;
      }
      const data = await cache.data.catch(unavailable);
      return Object.fromEntries(
        tables.filter((t) => data[t]).map((t) => [t, data[t]]),
      );
    },
    write: (key, value) => change({ key, value }).catch(unavailable),
    // Two saves at the same moment: read the newer table and try again.
    async merge(table, merge) {
      for (let tries = 1; ; tries++)
        try {
          return await change({ merge, table });
        } catch (e) {
          if (!e.conflict || tries === 5) throw e;
          await new Promise((done) => setTimeout(done, Math.random() * 100 * tries));
        }
    },
  };
}
