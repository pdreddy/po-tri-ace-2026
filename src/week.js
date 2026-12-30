import { seasonSchedule } from "./seasonSchedule.js";
export const calendar = (group) =>
  Object.values(seasonSchedule(group)).flatMap((m) => m.weeks);
const central = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
export function weekIndex(now = new Date()) {
  const [month, day, year] = central.format(now).split("/").map(Number);
  return Math.floor(
    (Date.UTC(year, month - 1, day) - Date.UTC(2026, 10, 30)) / 604800000,
  );
}
export function matchKey(date, home, away) {
  return (date + "_" + home + "_vs_" + away).replace(/[^\w]/g, "_");
}
const pair = (a, b) => [a, b].sort().join("-");
export function scoreIndex(records) {
  const scores = new Map();
  for (const m of Object.values(records || {})) {
    if (!m?.t1 || !m.t2) continue;
    const a = m.t1.replace(/^Team /, ""),
      b = m.t2.replace(/^Team /, "");
    const key = pair(a, b);
    if (scores.has(key) && scores.get(key).ts > m.ts) continue;
    const lines = Array.isArray(m.lines) ? m.lines : [];
    const wins = (n) => lines.filter((l) => l?.winnerTeamNum === n).length;
    const one = wins(1),
      two = wins(2);
    scores.set(key, {
      ts: m.ts || 0,
      winner: m.win?.replace(/^Team /, ""),
      courts: one + two === 3 ? { [a]: one, [b]: two } : null,
    });
  }
  return scores;
}
export function fixtureResult(scores, flags, date, home, away) {
  const score = scores?.get(pair(home, away));
  const done = !!score || !!flags?.[matchKey(date, home, away)];
  const label = score?.courts
    ? score.courts[home] + "–" + score.courts[away]
    : score?.winner
      ? score.winner + " won"
      : done
        ? "Completed"
        : "Pending";
  return { done, label, score };
}
