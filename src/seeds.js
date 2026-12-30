import { countedGames } from "./games.js";
import { computeStandings } from "./ranking.js";
import { singlesDays } from "./singles.js";
import { teamIds } from "./playerValidation.js";

// The top six eligible teams of each group, in finishing order.
export function playoffSeeds(records) {
  const matches = Object.values(records || {})
    .filter((m) => m?.t1 && m.t2)
    .map(countedGames);
  const singles = singlesDays(matches);
  const group = (letter) => {
    const own = singles.filter((t) => t.id[0] === letter);
    const started = matches.some((m) => m.t1.startsWith("Team " + letter));
    // Without results the order would only be alphabetical.
    if (!started) return { teams: [], skipped: [], complete: false };
    const ranked = computeStandings(
      matches,
      teamIds.filter((id) => id[0] === letter).map((id) => "Team " + id),
    ).map((r) => r.team.slice(5));
    const out = own.filter((t) => t.status === "short").map((t) => t.id);
    const teams = ranked.filter((id) => !out.includes(id)).slice(0, 6);
    const last = ranked.indexOf(teams.at(-1));
    return {
      teams,
      // Only teams that would otherwise have had a place.
      skipped: ranked.filter((id, i) => out.includes(id) && i < Math.max(6, last)),
      complete: own.every((t) => t.left === 0),
    };
  };
  return { A: group("A"), B: group("B") };
}
