import { GOAT_TEAMS, RISING_TEAMS, tier } from "./tiers";
import * as store from "./store";
export default function mount(stage) {
  const matchesRef = store.ref("playoff");

  const goatStandingsBody = document.getElementById("goatStandingsBody");
  const risingStandingsBody = document.getElementById("risingStandingsBody");

  /**
   * CORRECTED SCORING SYSTEM
   * Priority 1: Match Points (3-0/+3, 3-1/+2, 3-2/+1)
   * Priority 2: Game Difference = Base Games + Doubles Bonus
   *   - Base: Sum of all games
   *   - Bonus: +5 for D1 straight sets (2-0), +5 for D2 straight sets (2-0)
   *   - NO bonus for D3
   * Priority 3: Singles Game Difference (tiebreaker)
   */

  function getCourtWins(match) {
    let courts1 = 0,
      courts2 = 0;
    if (Array.isArray(match.lines) && match.lines.length) {
      match.lines.forEach((line) => {
        if (line.winnerTeamNum === 1) courts1++;
        else if (line.winnerTeamNum === 2) courts2++;
      });
    } else if (match.win === match.t1) {
      courts1 = 2;
      courts2 = 1;
    } else if (match.win === match.t2) {
      courts1 = 1;
      courts2 = 2;
    }
    return { courts1, courts2 };
  }

  function getMatchPointDelta(match) {
    const { courts1, courts2 } = getCourtWins(match);
    const margin = Math.abs(courts1 - courts2);

    if (!margin) return { p1: 0, p2: 0 };

    let points = 0;
    if (courts1 > courts2) {
      if (margin === 3)
        points = 3; // 3-0
      else if (margin === 2)
        points = 2; // 3-1
      else if (margin === 1) points = 1; // 3-2
      return { p1: points, p2: -points };
    } else {
      if (margin === 3) points = 3;
      else if (margin === 2) points = 2;
      else if (margin === 1) points = 1;
      return { p1: -points, p2: points };
    }
  }

  function getDoublesBonus(match) {
    let b1 = 0,
      b2 = 0;
    if (!Array.isArray(match.lines)) return { b1, b2 };

    match.lines.forEach((line) => {
      if (line.type !== "doubles") return;

      // Only D1 and D2 get bonus, NOT D3
      const doubleNum = parseInt(line.label.substring(1));
      if (doubleNum > 2) return;

      // Straight sets = 2-0 (only 2 sets played)
      if (Array.isArray(line.sets) && line.sets.length === 2) {
        if (line.winnerTeamNum === 1) {
          b1 += 5;
          b2 -= 5;
        } else if (line.winnerTeamNum === 2) {
          b1 -= 5;
          b2 += 5;
        }
      }
    });
    return { b1, b2 };
  }

  function computeStandings(matches, teamNames) {
    const teamSet = new Set(teamNames);
    const stats = {};
    teamNames.forEach(
      (name) =>
        (stats[name] = {
          team: name,
          matches: 0,
          wins: 0,
          losses: 0,
          points: 0,
          baseGameDiff: 0, // Base games only
          bonusGames: 0, // Bonus from doubles
          gameDiff: 0, // TOTAL: base + bonus
          singlesGameDiff: 0,
        }),
    );

    matches.forEach((m) => {
      if (!stats[m.t1] || !stats[m.t2]) return;
      stats[m.t1].matches++;
      stats[m.t2].matches++;

      // Priority 1: Match Points
      const mp = getMatchPointDelta(m);
      stats[m.t1].points += mp.p1;
      stats[m.t2].points += mp.p2;

      if (mp.p1 > mp.p2) {
        stats[m.t1].wins++;
        stats[m.t2].losses++;
      } else if (mp.p2 > mp.p1) {
        stats[m.t2].wins++;
        stats[m.t1].losses++;
      }

      // Priority 2: Game Difference
      const baseGameDiff = (m.g1 || 0) - (m.g2 || 0);
      const bonus = getDoublesBonus(m);

      // Track base and bonus separately
      stats[m.t1].baseGameDiff += baseGameDiff;
      stats[m.t2].baseGameDiff -= baseGameDiff;

      stats[m.t1].bonusGames += bonus.b1;
      stats[m.t2].bonusGames += bonus.b2;

      // TOTAL game diff = base + bonus (this is what displays and sorts)
      stats[m.t1].gameDiff = stats[m.t1].baseGameDiff + stats[m.t1].bonusGames;
      stats[m.t2].gameDiff = stats[m.t2].baseGameDiff + stats[m.t2].bonusGames;

      // Priority 3: Singles Game Difference
      if (Array.isArray(m.lines)) {
        m.lines.forEach((line) => {
          if (line.type !== "singles") return;
          stats[m.t1].singlesGameDiff += (line.g1 || 0) - (line.g2 || 0);
          stats[m.t2].singlesGameDiff += (line.g2 || 0) - (line.g1 || 0);
        });
      }
    });

    function headToHeadDelta(teamA, teamB) {
      let delta = 0;
      matches.forEach((m) => {
        if (!teamSet.has(m.t1) || !teamSet.has(m.t2)) return;
        const isPair =
          (m.t1 === teamA && m.t2 === teamB) ||
          (m.t1 === teamB && m.t2 === teamA);
        if (!isPair) return;
        const mp = getMatchPointDelta(m);
        delta += m.t1 === teamA ? mp.p1 - mp.p2 : mp.p2 - mp.p1;
      });
      return delta;
    }

    // Sort by: Points → Game Diff → Singles Game Diff → Head-to-Head
    return Object.values(stats).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gameDiff !== a.gameDiff) return b.gameDiff - a.gameDiff; // TOTAL (base + bonus)
      if (b.singlesGameDiff !== a.singlesGameDiff)
        return b.singlesGameDiff - a.singlesGameDiff;
      const h2h = headToHeadDelta(a.team, b.team);
      if (h2h !== 0) return h2h > 0 ? -1 : 1;
      return a.team.localeCompare(b.team);
    });
  }

  function renderStandings(tbody, rows) {
    tbody.innerHTML = rows
      .map((r, i) => {
        // Calculate what was actually earned vs total
        const totalPoints = r.points;
        const totalGameDiff = r.gameDiff;

        return `<tr>
          <td>${i + 1}</td>
          <td style="font-weight:600;color:#1a202c">${r.team.replace("Team ", "")}</td>
          <td>${r.matches}</td>
          <td>${r.wins}</td>
          <td>${r.losses}</td>
          <td class="points-cell"><strong>${r.points > 0 ? "+" : ""}${r.points}</strong></td>
          <td class="game-diff-cell"><strong>${r.gameDiff > 0 ? "+" : ""}${r.gameDiff}</strong></td>
          <td>${r.singlesGameDiff > 0 ? "+" : ""}${r.singlesGameDiff}</td>
          <td class="total-pts-cell"><strong>${totalPoints + totalGameDiff > 0 ? "+" : ""}${totalPoints + totalGameDiff}</strong></td>
        </tr>`;
      })
      .join("");
  }

  Promise.resolve()
    .then(() =>
      matchesRef.on(
        "value",
        (snap) => {
          const raw = snap.val() || {};
          const inTier = (group) =>
            Object.values(raw).filter(
              (m) => tier(m.t1) === group && tier(m.t2) === group,
            );
          const goatMatches = inTier("GOAT");
          const risingMatches = inTier("RISING");

          renderStandings(
            goatStandingsBody,
            computeStandings(goatMatches, GOAT_TEAMS),
          );
          renderStandings(
            risingStandingsBody,
            computeStandings(risingMatches, RISING_TEAMS),
          );
        },
        (err) => {
          goatStandingsBody.innerHTML =
            risingStandingsBody.innerHTML = `<tr><td colspan="8">Failed to load standings: ${err.message}</td></tr>`;
        },
      ),
    )
    .catch((err) => {
      goatStandingsBody.innerHTML =
        risingStandingsBody.innerHTML = `<tr><td colspan="8">Auth failed: ${err.message}</td></tr>`;
    });
}
