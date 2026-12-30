import roster from "./triace2.json" with { type: "json" };

const normalized = (text) => text.trim().replace(/\s+/g, " ").toLowerCase();
export const teamIds = Object.keys(roster);
export function names(id) {
  return teamIds.includes(id) ? roster[id].players.map((p) => p.name) : [];
}
export function resolvePlayer(id, input) {
  if (typeof input !== "string" || !input.trim()) return null;
  const value = normalized(input);
  // Confirmed B2 short names. Never guess a player based on spelling similarity.
  if (id === "B2" && ["vivek", "raja"].includes(value)) {
    const matches = names(id).filter((name) =>
      normalized(name).startsWith(value),
    );
    return matches.length === 1 ? matches[0] : null;
  }
  const candidates = names(id).filter(
    (name) =>
      normalized(name) === value || normalized(name).split(" ")[0] === value,
  );
  return candidates.length === 1 ? candidates[0] : null;
}
export function validateLine(line, ids) {
  const count = line.type === "singles" ? 1 : line.type === "doubles" ? 2 : 0;
  if (!count) throw Error("Unknown court type");
  const players = {};
  for (const [index, id] of ids.entries()) {
    const field = "team" + (index + 1);
    const values = line.players?.[field];
    if (!Array.isArray(values) || values.length !== count)
      throw Error(
        id +
          " needs " +
          count +
          " player" +
          (count === 1 ? "" : "s") +
          " for " +
          line.type +
          ".",
      );
    const full = values.map((v) => resolvePlayer(id, v));
    if (full.includes(null))
      throw Error(
        "Check " + id + " names. Choose from " + names(id).join(", ") + ".",
      );
    if (new Set(full).size !== count)
      throw Error("Select two different players for " + id + ".");
    players[field] = full;
  }
  return { ...line, players };
}
// Round robin: D1 any pair, D2 a different pair, S1 the player who sat out D2.
// Expects lines whose names are already resolved by validateLine.
export function lineupErrors(lines, ids) {
  const courts = Object.fromEntries(lines.map((l) => [l.label, l]));
  if (
    lines.length !== 3 ||
    courts.D1?.type !== "doubles" ||
    courts.D2?.type !== "doubles" ||
    courts.S1?.type !== "singles"
  )
    return ["Enter D1, D2 and S1 once each. A match is two doubles and one singles."];
  const errs = [],
    swapped = [];
  for (const [i, id] of ids.entries()) {
    const [d1, d2, [single]] = ["D1", "D2", "S1"].map(
      (label) => courts[label].players["team" + (i + 1)],
    );
    const rested = names(id).find((n) => !d2.includes(n));
    if (d2.every((n) => d1.includes(n)))
      errs.push(id + " used the same pair in D1 and D2. Change one D2 player.");
    else if (single !== rested) {
      if (!d1.includes(single)) swapped.push(id);
      errs.push(
        id + " singles must be " + rested + ", who sat out D2, not " + single + ".",
      );
    }
  }
  if (swapped.length === ids.length)
    return ["D1 and D2 look swapped. Exchange the D1 and D2 labels."];
  return errs;
}
export function validateRecord(record) {
  const ids = [record?.t1, record?.t2].map((t) =>
    teamIds.find((id) => t === "Team " + id),
  );
  if (!ids[0] || !ids[1] || ids[0] === ids[1] || ids[0][0] !== ids[1][0])
    throw Error("Choose two different teams in one group.");
  if (!Array.isArray(record.lines) || !record.lines.length)
    throw Error("Player details required.");
  const lines = record.lines.map((line) => validateLine(line, ids));
  const [error] = lineupErrors(lines, ids);
  if (error) throw Error(error);
  return { ...record, lines };
}
