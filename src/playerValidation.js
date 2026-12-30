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
export function validateRecord(record) {
  const ids = [record?.t1, record?.t2].map((t) =>
    teamIds.find((id) => t === "Team " + id),
  );
  if (!ids[0] || !ids[1] || ids[0] === ids[1] || ids[0][0] !== ids[1][0])
    throw Error("Choose two different teams in one group.");
  if (!Array.isArray(record.lines) || !record.lines.length)
    throw Error("Player details required.");
  return {
    ...record,
    lines: record.lines.map((line) => validateLine(line, ids)),
  };
}
