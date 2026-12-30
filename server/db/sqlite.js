// Local practice database. Same three calls as the Firebase store.
import { DatabaseSync } from "node:sqlite";

export function sqliteStore(file) {
  const sql = new DatabaseSync(file);
  sql.exec(
    "CREATE TABLE IF NOT EXISTS records(path TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  const save = sql.prepare("INSERT OR REPLACE INTO records VALUES(?,?)");
  const drop = sql.prepare("DELETE FROM records WHERE path=?");
  const all = sql.prepare("SELECT * FROM records ORDER BY rowid");
  function read() {
    const data = {};
    for (const row of all.all()) {
      const [group, key, field] = row.path.split("/");
      const table = (data[group] ??= {});
      const value = JSON.parse(row.value);
      if (field) (table[key] ??= {})[field] = value;
      else table[key] = value;
    }
    return data;
  }
  return {
    read,
    write: (key, value) => void save.run(key, JSON.stringify(value)),
    merge(table, change) {
      sql.exec("BEGIN IMMEDIATE");
      try {
        const existing = read()[table] ?? {};
        const merged = change(existing);
        for (const [id, record] of Object.entries(merged))
          if (existing[id] !== record)
            save.run(table + "/" + id, JSON.stringify(record));
        for (const id of Object.keys(existing))
          if (!Object.hasOwn(merged, id)) drop.run(table + "/" + id);
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
