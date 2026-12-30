import * as store from "./store";
export default function mount(stage) {
  const matchesRef = store.ref("regular");

  let authReady = false;
  function ensureAuth() {
    if (authReady) return Promise.resolve();
    return Promise.resolve().then(() => {
      authReady = true;
    });
  }
  ensureAuth().catch((err) => console.error("Auth failed", err));

  async function guardWriteAccess() {
    try {
      await ensureAuth();
      return true;
    } catch (err) {
      alert("❌ Auth failed.");
      return false;
    }
  }

  const groupA = [
    {
      name: "Team A1",
      abbreviation: "A1",
      players: ["Yogesh", "Dinkar", "Sudarshan"],
    },
    {
      name: "Team A2",
      abbreviation: "A2",
      players: ["Prashant", "Vinoth", "Vamsi"],
    },
    {
      name: "Team A3",
      abbreviation: "A3",
      players: ["Sudhakar", "Dinesh", "Uma"],
    },
    {
      name: "Team A4",
      abbreviation: "A4",
      players: ["Sandeep G", "Damu", "Vidhya Sagar"],
    },
    { name: "Team A5", abbreviation: "A5", players: ["Hari", "Ram", "Satish"] },
    {
      name: "Team A6",
      abbreviation: "A6",
      players: ["Nagarjuna", "Mohan", "Ganesh"],
    },
    {
      name: "Team A7",
      abbreviation: "A7",
      players: ["Sreekanth B", "Uday P", "Sashi R"],
    },
    {
      name: "Team A8",
      abbreviation: "A8",
      players: ["Mayur Patel", "Chandrakant", "Pardeep K"],
    },
    {
      name: "Team A9",
      abbreviation: "A9",
      players: ["Harsha S", "Vijay V", "Kartha V"],
    },
  ];
  const groupB = [
    {
      name: "Team B1",
      abbreviation: "B1",
      players: ["Manish", "Biju", "Ritesh"],
    },
    {
      name: "Team B2",
      abbreviation: "B2",
      players: ["Kalyan", "Sandeep", "Uday"],
    },
    {
      name: "Team B3",
      abbreviation: "B3",
      players: ["Kails", "Raja M", "Vivek Reddy"],
    },
    {
      name: "Team B4",
      abbreviation: "B4",
      players: ["Venky DH", "Kalam", "Vasu"],
    },
    {
      name: "Team B5",
      abbreviation: "B5",
      players: ["Narayan P", "Ratnesh", "Jay S"],
    },
    {
      name: "Team B6",
      abbreviation: "B6",
      players: ["Vinod A", "Raj K", "Krishna"],
    },
    {
      name: "Team B7",
      abbreviation: "B7",
      players: ["Srikanth", "Bharat", "Sridhar"],
    },
    {
      name: "Team B8",
      abbreviation: "B8",
      players: ["Mahi", "Shivaji", "Vikas"],
    },
    {
      name: "Team B9",
      abbreviation: "B9",
      players: ["Chandu M", "Dinesh K", "Malla"],
    },
  ];
  const allTeams = [...groupA, ...groupB];
  const TEAM_PASSWORDS = {};
  allTeams.forEach((t) => {
    TEAM_PASSWORDS[`${t.abbreviation}#`] = t;
  });
  TEAM_PASSWORDS["ADMIN#2026"] = {
    name: "Admin",
    abbreviation: "ADMIN",
    players: [],
  };

  const TEAM_LOOKUP = new Map(allTeams.map((t) => [t.name, t]));
  const ABBR_LOOKUP = new Map(
    allTeams.map((t) => [t.abbreviation.toUpperCase(), t]),
  );
  const TEAMS_A = groupA.map((t) => t.name);
  const TEAMS_B = groupB.map((t) => t.name);
  const escapeHTML = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  let matches = [],
    matchesLoaded = false,
    currentTeam = null;
  const standingsBodyA = document.getElementById("standingsBodyA");
  const standingsBodyB = document.getElementById("standingsBodyB");
  const historyBody = document.getElementById("historyBody");
  const scoringForm = document.getElementById("scoringForm");
  const scoreInput = document.getElementById("scoreInput");
  const previewContent = document.getElementById("previewContent");
  const loggedTeamBadge = document.getElementById("loggedTeamBadge");

  function parseScoreText(text) {
    const results = [],
      errors = [];
    const rawLines = text
      .trim()
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (rawLines.length === 0)
      return { results: [], errors: [], team1: null, team2: null };
    let team1 = null,
      team2 = null,
      startLine = 0;
    const teamsMatch = rawLines[0].match(/^(\w+)\s+vs\.?\s+(\w+)$/i);
    if (teamsMatch) {
      team1 = ABBR_LOOKUP.get(teamsMatch[1].toUpperCase());
      team2 = ABBR_LOOKUP.get(teamsMatch[2].toUpperCase());
      if (!team1) errors.push(`Unknown team: ${teamsMatch[1]}`);
      if (!team2) errors.push(`Unknown team: ${teamsMatch[2]}`);
      if (team1 && team2 && team1.name === team2.name)
        errors.push("Teams must be different");
      startLine = 1;
    } else {
      errors.push("First line should be: TEAM1 vs TEAM2 (e.g., A1 vs A2)");
      return { results: [], errors, team1: null, team2: null };
    }
    if (!team1 || !team2)
      return { results: [], errors, team1: null, team2: null };
    const team1Abbr = team1.abbreviation.toUpperCase();
    const team2Abbr = team2.abbreviation.toUpperCase();
    const mergedLines = [];
    for (let i = startLine; i < rawLines.length; i++) {
      const line = rawLines[i];
      if (/^[\d\-\(\),\s]+\(won\)/i.test(line) && mergedLines.length > 0) {
        mergedLines[mergedLines.length - 1] += " " + line;
      } else if (/^(D\d?)[\s:]/i.test(line) || line.match(/vs/i)) {
        mergedLines.push(line);
      }
    }
    let doublesCount = 0;
    for (let i = 0; i < mergedLines.length; i++) {
      try {
        const parsed = parseLine(
          mergedLines[i],
          team1,
          team2,
          team1Abbr,
          team2Abbr,
        );
        if (parsed) {
          doublesCount++;
          if (!parsed.labelNum) parsed.label = `Doubles ${doublesCount}`;
          results.push(parsed);
        }
      } catch (err) {
        errors.push(`Line ${i + 1 + startLine}: ${err.message}`);
      }
    }
    return { results, errors, team1, team2 };
  }

  function parseLine(line, team1, team2, team1Abbr, team2Abbr) {
    const typeMatch = line.match(/^(D(?:oubles)?\s*(\d)?)[\s:]+/i);
    let remainder = line,
      courtNum = null,
      labelNum = false;
    if (typeMatch) {
      const numMatch = typeMatch[1].toUpperCase().match(/\d/);
      if (numMatch) {
        courtNum = numMatch[0];
        labelNum = true;
      }
      remainder = line.slice(typeMatch[0].length).trim();
    }
    const wonMatch = remainder.match(/\(won\)\s*(\w+)\s*\.?\s*$/i);
    if (!wonMatch) throw new Error("Must include (won) followed by winner");
    const winnerAbbr = wonMatch[1].toUpperCase();
    remainder = remainder.slice(0, wonMatch.index).trim();
    let winnerTeamNum = null;
    if (winnerAbbr === team1Abbr) winnerTeamNum = 1;
    else if (winnerAbbr === team2Abbr) winnerTeamNum = 2;
    else
      throw new Error(
        `Winner "${winnerAbbr}" doesn't match ${team1Abbr} or ${team2Abbr}`,
      );
    const vsMatch = remainder.match(/\s+vs\.?\s+/i);
    if (!vsMatch) throw new Error('Must include "vs" between players');
    const leftSide = remainder.slice(0, vsMatch.index).trim();
    const rightSide = remainder.slice(vsMatch.index + vsMatch[0].length).trim();
    const leftPlayers = leftSide
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean);
    const scoreStartMatch = rightSide.match(/\s+(\d+-\d+)/);
    if (!scoreStartMatch) throw new Error("Could not find scores");
    const rightPlayersStr = rightSide.slice(0, scoreStartMatch.index).trim();
    const scoresStr = rightSide.slice(scoreStartMatch.index).trim();
    const rightPlayers = rightPlayersStr
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean);
    const sets = parseScores(scoresStr);
    let g1 = 0,
      g2 = 0,
      sets1 = 0,
      sets2 = 0;
    const setsData = [];
    for (let i = 0; i < sets.length; i++) {
      const set = sets[i];
      g1 += set.left;
      g2 += set.right;
      if (set.left > set.right) sets1++;
      else if (set.right > set.left) sets2++;
      else if (set.tiebreak) {
        if (set.tiebreak.left > set.tiebreak.right) {
          sets1++;
          g1++;
        } else {
          sets2++;
          g2++;
        }
      }
      const setData = { set: i + 1, team1: set.left, team2: set.right };
      if (set.tiebreak)
        setData.tieBreak = {
          team1: set.tiebreak.left,
          team2: set.tiebreak.right,
        };
      setsData.push(setData);
    }
    return {
      label: `Doubles ${courtNum || ""}`.trim(),
      labelNum,
      type: "doubles",
      players: { team1: leftPlayers, team2: rightPlayers },
      sets: setsData,
      g1,
      g2,
      sets1,
      sets2,
      winnerTeamNum,
    };
  }

  function parseScores(scoresStr) {
    const sets = [],
      scorePattern = /(\d+)-(\d+)(?:\((\d+)-(\d+)\))?/g;
    let match;
    while ((match = scorePattern.exec(scoresStr)) !== null) {
      const set = { left: parseInt(match[1]), right: parseInt(match[2]) };
      if (match[3] && match[4])
        set.tiebreak = { left: parseInt(match[3]), right: parseInt(match[4]) };
      sets.push(set);
    }
    return sets;
  }

  function updatePreview() {
    const text = scoreInput.value;
    if (!text.trim()) {
      previewContent.innerHTML =
        '<div class="preview-empty">Enter scores above to see preview</div>';
      return;
    }
    const { results, errors, team1, team2 } = parseScoreText(text);
    let html = "";
    if (errors.length > 0)
      html += errors
        .map(
          (err) =>
            `<div class="preview-item error">❌ ${escapeHTML(err)}</div>`,
        )
        .join("");
    if (team1 && team2 && results.length > 0) {
      let totalG1 = 0,
        totalG2 = 0,
        courtsWon1 = 0,
        courtsWon2 = 0;
      results.forEach((r) => {
        totalG1 += r.g1;
        totalG2 += r.g2;
        if (r.winnerTeamNum === 1) courtsWon1++;
        else courtsWon2++;
      });
      const winner =
        courtsWon1 > courtsWon2
          ? team1.name
          : courtsWon2 > courtsWon1
            ? team2.name
            : "TIE";
      html += `<div class="preview-item total">📊 ${team1.abbreviation} ${totalG1}-${totalG2} ${team2.abbreviation} | Courts: ${courtsWon1}-${courtsWon2} | Winner: ${winner}</div>`;
      results.forEach((r) => {
        const winnerName =
          r.winnerTeamNum === 1 ? team1.abbreviation : team2.abbreviation;
        const setsDisplay = r.sets
          .map((s) => {
            let str = `${s.team1}-${s.team2}`;
            if (s.tieBreak) str += `(${s.tieBreak.team1}-${s.tieBreak.team2})`;
            return str;
          })
          .join(", ");
        html += `<div class="preview-item valid">✅ ${r.label}: ${r.players.team1.join("/")} vs ${r.players.team2.join("/")} → ${setsDisplay} (won ${winnerName})</div>`;
      });
    }
    previewContent.innerHTML =
      html || '<div class="preview-empty">No valid data</div>';
  }
  scoreInput.addEventListener("input", updatePreview);

  function upgradeMatch(m) {
    if (!m || !m.t1 || !m.t2) return null;
    const g1 = Number(m.g1),
      g2 = Number(m.g2);
    if (!Number.isFinite(g1) || !Number.isFinite(g2)) return null;
    const upgraded = {
      t1: m.t1,
      t2: m.t2,
      g1,
      g2,
      win: m.win,
      ts: Number(m.ts) || Date.now(),
      s1: Number(m.s1) || 0,
      s2: Number(m.s2) || 0,
    };
    if (Array.isArray(m.lines)) upgraded.lines = m.lines;
    return upgraded;
  }

  function handleSnapshot(snapshot) {
    const data = snapshot.val(),
      list = [];
    if (data) {
      for (const [id, entry] of Object.entries(data)) {
        const u = upgradeMatch(entry);
        if (u) {
          u.id = id;
          list.push(u);
        }
      }
    }
    matches = list.sort((a, b) => b.ts - a.ts);
    matchesLoaded = true;
    renderAll();
  }
  matchesRef.on("value", handleSnapshot, (err) => {
    console.error("localStore error", err);
    matches = [];
    matchesLoaded = true;
    renderAll();
  });

  document.getElementById("unlockBtn").addEventListener("click", () => {
    const code = document
      .getElementById("accessCode")
      .value.trim()
      .toUpperCase();
    const team = TEAM_PASSWORDS[code];
    if (team) {
      currentTeam = team;
      scoringForm.classList.remove("hidden");
      loggedTeamBadge.textContent = team.abbreviation;
      document.getElementById("accessCode").value = "";
      alert(`✅ Unlocked for ${team.name}`);
    } else {
      alert("❌ Invalid password");
    }
  });
  document.getElementById("lockBtn").addEventListener("click", () => {
    scoringForm.classList.add("hidden");
    currentTeam = null;
    loggedTeamBadge.textContent = "";
  });

  document.getElementById("submitBtn").addEventListener("click", async () => {
    if (!matchesLoaded) return alert("Please wait for data to load.");
    if (!currentTeam) return alert("Please unlock scoring first.");
    const { results, errors, team1, team2 } = parseScoreText(scoreInput.value);
    if (errors.length > 0) return alert("⚠️ Fix errors:\n" + errors.join("\n"));
    if (!team1 || !team2) return alert("⚠️ Could not detect teams.");
    if (results.length === 0) return alert("⚠️ No valid scores found.");
    if (
      currentTeam.abbreviation !== "ADMIN" &&
      currentTeam.name !== team1.name &&
      currentTeam.name !== team2.name
    )
      return alert(`⚠️ You can only submit scores for ${currentTeam.name}.`);
    let totalG1 = 0,
      totalG2 = 0,
      totalSets1 = 0,
      totalSets2 = 0,
      courtsWon1 = 0,
      courtsWon2 = 0;
    results.forEach((r) => {
      totalG1 += r.g1;
      totalG2 += r.g2;
      totalSets1 += r.sets1;
      totalSets2 += r.sets2;
      if (r.winnerTeamNum === 1) courtsWon1++;
      else courtsWon2++;
    });
    const winner =
      courtsWon1 > courtsWon2
        ? team1.name
        : courtsWon2 > courtsWon1
          ? team2.name
          : null;
    if (!winner) return alert("⚠️ Match is tied.");
    const lines = results.map((r) => ({
      label: r.label,
      type: r.type,
      g1: r.g1,
      g2: r.g2,
      sets: r.sets,
      setWins: { team1: r.sets1, team2: r.sets2 },
      players: {
        team1: r.players.team1.map((p) => p.toUpperCase()),
        team2: r.players.team2.map((p) => p.toUpperCase()),
      },
    }));
    const record = {
      t1: team1.name,
      t2: team2.name,
      g1: totalG1,
      g2: totalG2,
      s1: totalSets1,
      s2: totalSets2,
      win: winner,
      ts: Date.now(),
      lines,
      submittedBy: currentTeam.abbreviation,
    };
    if (!(await guardWriteAccess())) return;
    try {
      await matchesRef.push().set(record);
      scoreInput.value = "";
      updatePreview();
      alert(
        `✅ Saved: ${team1.abbreviation} ${totalG1}-${totalG2} ${team2.abbreviation}\nWinner: ${winner}`,
      );
    } catch (err) {
      alert("❌ Save failed: " + err.message);
    }
  });
  document.getElementById("clearInputBtn").addEventListener("click", () => {
    scoreInput.value = "";
    updatePreview();
  });

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll(".nav-tab")
        .forEach((t) => t.classList.remove("active"));
      document
        .querySelectorAll(".tab-content")
        .forEach((c) => c.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.add("active");
    });
  });

  function computeStandings(teamNames) {
    const teamSet = new Set(teamNames);
    const stats = {};
    teamNames.forEach(
      (n) =>
        (stats[n] = {
          team: n,
          matches: 0,
          wins: 0,
          losses: 0,
          gamesFor: 0,
          gamesAgainst: 0,
          points: 0,
          gameDiff: 0,
          singlesGameDiff: 0,
        }),
    );

    function getCourtWins(m) {
      let courts1 = 0,
        courts2 = 0;
      if (Array.isArray(m.lines) && m.lines.length) {
        m.lines.forEach((line) => {
          if (line.winnerTeamNum === 1) courts1++;
          else if (line.winnerTeamNum === 2) courts2++;
        });
      } else if (m.win === m.t1) {
        courts1 = 2;
        courts2 = 1;
      } else if (m.win === m.t2) {
        courts1 = 1;
        courts2 = 2;
      }
      return { courts1, courts2 };
    }

    function getMatchPointDelta(m) {
      const { courts1, courts2 } = getCourtWins(m);
      const margin = Math.abs(courts1 - courts2);
      if (!margin) return { p1: 0, p2: 0 };
      return courts1 > courts2
        ? { p1: margin, p2: -margin }
        : { p1: -margin, p2: margin };
    }

    function getDoublesBonus(m) {
      let b1 = 0,
        b2 = 0;
      if (!Array.isArray(m.lines)) return { b1, b2 };
      m.lines.forEach((line) => {
        if (line.type !== "doubles") return;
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

    for (const m of matches) {
      if (!stats[m.t1] || !stats[m.t2]) continue;
      stats[m.t1].matches++;
      stats[m.t2].matches++;
      stats[m.t1].gamesFor += m.g1;
      stats[m.t1].gamesAgainst += m.g2;
      stats[m.t2].gamesFor += m.g2;
      stats[m.t2].gamesAgainst += m.g1;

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

      const baseGameDiff = (m.g1 || 0) - (m.g2 || 0);
      const bonus = getDoublesBonus(m);
      stats[m.t1].gameDiff += baseGameDiff + bonus.b1;
      stats[m.t2].gameDiff -= baseGameDiff - bonus.b2;

      if (Array.isArray(m.lines)) {
        m.lines.forEach((line) => {
          if (line.type !== "singles") return;
          stats[m.t1].singlesGameDiff += (line.g1 || 0) - (line.g2 || 0);
          stats[m.t2].singlesGameDiff += (line.g2 || 0) - (line.g1 || 0);
        });
      }
    }

    function headToHeadDelta(teamA, teamB) {
      let delta = 0;
      for (const m of matches) {
        if (!teamSet.has(m.t1) || !teamSet.has(m.t2)) continue;
        const isPair =
          (m.t1 === teamA && m.t2 === teamB) ||
          (m.t1 === teamB && m.t2 === teamA);
        if (!isPair) continue;
        const mp = getMatchPointDelta(m);
        delta += m.t1 === teamA ? mp.p1 - mp.p2 : mp.p2 - mp.p1;
      }
      return delta;
    }

    return Object.values(stats).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gameDiff !== a.gameDiff) return b.gameDiff - a.gameDiff;
      if (b.singlesGameDiff !== a.singlesGameDiff)
        return b.singlesGameDiff - a.singlesGameDiff;
      const h2h = headToHeadDelta(a.team, b.team);
      if (h2h !== 0) return h2h > 0 ? -1 : 1;
      if (b.gamesFor !== a.gamesFor) return b.gamesFor - a.gamesFor;
      return a.team.localeCompare(b.team);
    });
  }

  function renderStandings() {
    if (!matchesLoaded) {
      standingsBodyA.innerHTML = standingsBodyB.innerHTML =
        '<tr><td colspan="9" style="text-align:center;">Loading...</td></tr>';
      return;
    }
    [
      ["A", TEAMS_A, standingsBodyA],
      ["B", TEAMS_B, standingsBodyB],
    ].forEach(([g, teams, tbody]) => {
      const rows = computeStandings(teams);
      tbody.innerHTML = rows
        .map((r, i) => {
          const team = TEAM_LOOKUP.get(r.team);
          const players = team ? team.players.join("/") : "";
          return `<tr class="${i < 3 ? "qualified" : ""}">
            <td class="rank-cell" data-label="#">${i + 1}</td>
            <td class="team-cell" data-label="Team">${team?.abbreviation || r.team}<br><small style="font-weight:400;color:var(--muted);font-size:.7rem;">${players}</small></td>
            <td data-label="M">${r.matches}</td><td data-label="W">${r.wins}</td><td data-label="L">${r.losses}</td>
            <td data-label="GF">${r.gamesFor}</td><td data-label="GA">${r.gamesAgainst}</td>
            <td data-label="+/-">${r.gameDiff > 0 ? "+" : ""}${r.gameDiff}</td>
            <td class="points-cell" data-label="Pts">${r.points}</td></tr>`;
        })
        .join("");
    });
  }

  function renderHistory() {
    if (!matchesLoaded) {
      historyBody.innerHTML =
        '<tr><td colspan="6" style="text-align:center;">Loading...</td></tr>';
      return;
    }
    if (matches.length === 0) {
      historyBody.innerHTML =
        '<tr><td colspan="6" style="text-align:center;color:var(--muted);">No matches yet.</td></tr>';
      return;
    }
    historyBody.innerHTML = matches
      .map((m, idx) => {
        const t1 = TEAM_LOOKUP.get(m.t1),
          t2 = TEAM_LOOKUP.get(m.t2),
          winTeam = TEAM_LOOKUP.get(m.win);
        let breakdown = "—";
        if (Array.isArray(m.lines) && m.lines.length) {
          const parts = m.lines
            .map((l) => {
              const scores = (l.sets || [])
                .map((s) => {
                  let str = `${s.team1}-${s.team2}`;
                  if (s.tieBreak)
                    str += `(${s.tieBreak.team1}-${s.tieBreak.team2})`;
                  return str;
                })
                .join(", ");
              const players = l.players
                ? `<div style="font-size:.7rem;color:#64748b;">${(l.players.team1 || []).join("/")} vs ${(l.players.team2 || []).join("/")}</div>`
                : "";
              return `<div class="history-line"><strong>${l.label}:</strong> ${l.g1}-${l.g2} (${scores})${players}</div>`;
            })
            .join("");
          breakdown = `<div class="history-breakdown-wrapper"><button type="button" class="history-toggle" aria-expanded="false">Details</button><div class="history-breakdown">${parts}</div></div>`;
        }
        return `<tr><td class="rank-cell" data-label="#">${matches.length - idx}</td><td data-label="Teams">${t1?.abbreviation || m.t1} vs ${t2?.abbreviation || m.t2}</td><td data-label="Score">${m.g1}-${m.g2}</td><td class="points-cell" data-label="Winner">${winTeam?.abbreviation || m.win}</td><td data-label="Details">${breakdown}</td><td data-label="Date">${new Date(m.ts).toLocaleString()}</td></tr>`;
      })
      .join("");
  }
  historyBody.addEventListener("click", (e) => {
    const toggle = e.target.closest(".history-toggle");
    if (!toggle) return;
    const panel = toggle.nextElementSibling;
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    toggle.textContent = expanded ? "Details" : "Hide";
    panel.classList.toggle("open", !expanded);
  });

  let isAdminMode = false;

  function renderTeamLists() {
    const teamTableA = document.getElementById("teamTableA");
    const teamTableB = document.getElementById("teamTableB");

    if (teamTableA) {
      teamTableA.innerHTML = groupA
        .map(
          (t, i) => `
          <tr>
            <td class="rank-cell" data-label="#">${i + 1}</td>
            <td class="team-cell" data-label="Team">${t.abbreviation}</td>
            <td data-label="Players" style="text-align:left;padding-left:1rem;">${t.players.join(", ")}</td>
            <td data-label="Balls Collected" style="text-align:center;">
              <input type="number" id="balls_${t.abbreviation}" 
                     min="0" max="100" value="0"
                     onchange="saveTeamData('${t.abbreviation}', 'balls', this.value)" 
                     style="width:70px;padding:.4rem;border:2px solid var(--ring);border-radius:6px;text-align:center;font-weight:700;"
                     ${isAdminMode ? "" : "readonly"}>
            </td>
            <td data-label="Fees Status" style="text-align:center;">
              <button id="fees_${t.abbreviation}" 
                      onclick="toggleFees('${t.abbreviation}')"
                      class="fees-toggle-btn"
                      data-paid="false"
                      ${isAdminMode ? "" : "disabled"}
                      style="padding:.5rem 1rem;border:none;border-radius:8px;font-weight:700;cursor:${isAdminMode ? "pointer" : "not-allowed"};background:#ef4444;color:#fff;min-width:80px;">
                NO
              </button>
            </td>
          </tr>
        `,
        )
        .join("");
    }

    if (teamTableB) {
      teamTableB.innerHTML = groupB
        .map(
          (t, i) => `
          <tr>
            <td class="rank-cell" data-label="#">${i + 1}</td>
            <td class="team-cell" data-label="Team">${t.abbreviation}</td>
            <td data-label="Players" style="text-align:left;padding-left:1rem;">${t.players.join(", ")}</td>
            <td data-label="Balls Collected" style="text-align:center;">
              <input type="number" id="balls_${t.abbreviation}" 
                     min="0" max="100" value="0"
                     onchange="saveTeamData('${t.abbreviation}', 'balls', this.value)" 
                     style="width:70px;padding:.4rem;border:2px solid var(--ring);border-radius:6px;text-align:center;font-weight:700;"
                     ${isAdminMode ? "" : "readonly"}>
            </td>
            <td data-label="Fees Status" style="text-align:center;">
              <button id="fees_${t.abbreviation}" 
                      onclick="toggleFees('${t.abbreviation}')"
                      class="fees-toggle-btn"
                      data-paid="false"
                      ${isAdminMode ? "" : "disabled"}
                      style="padding:.5rem 1rem;border:none;border-radius:8px;font-weight:700;cursor:${isAdminMode ? "pointer" : "not-allowed"};background:#ef4444;color:#fff;min-width:80px;">
                NO
              </button>
            </td>
          </tr>
        `,
        )
        .join("");
    }

    // Load saved data from localStore
    loadTeamData();
  }

  function toggleFees(teamAbbr) {
    if (!isAdminMode) return;

    const btn = document.getElementById("fees_" + teamAbbr);
    const isPaid = btn.dataset.paid === "true";
    const newStatus = !isPaid;

    btn.dataset.paid = String(newStatus);
    btn.textContent = newStatus ? "PAID" : "NO";
    btn.style.background = newStatus ? "#10b981" : "#ef4444";

    saveTeamData(teamAbbr, "fees", newStatus);
  }

  function saveTeamData(teamAbbr, field, value) {
    const teamDataRef = store.ref("TeamData/" + teamAbbr + "/" + field);
    teamDataRef
      .set(field === "balls" ? parseInt(value) || 0 : value)
      .then(() => {
        console.log("Saved:", teamAbbr, field, value);
      })
      .catch((err) => {
        console.error("Error saving:", err);
        alert("❌ Failed to save data");
      });
  }

  function loadTeamData() {
    const teamDataRef = store.ref("TeamData");
    teamDataRef.once("value").then((snapshot) => {
      const data = snapshot.val();
      if (data) {
        Object.keys(data).forEach((teamAbbr) => {
          const teamData = data[teamAbbr];
          const ballsInput = document.getElementById("balls_" + teamAbbr);
          const feesBtn = document.getElementById("fees_" + teamAbbr);

          if (ballsInput && teamData.balls !== undefined) {
            ballsInput.value = teamData.balls;
          }

          if (feesBtn && teamData.fees !== undefined) {
            const isPaid = teamData.fees === true;
            feesBtn.dataset.paid = String(isPaid);
            feesBtn.textContent = isPaid ? "PAID" : "NO";
            feesBtn.style.background = isPaid ? "#10b981" : "#ef4444";
          }
        });
      }
    });
  }

  // Admin unlock functionality
  document.getElementById("unlockAdminBtn").addEventListener("click", () => {
    const code = document
      .getElementById("adminAccessCode")
      .value.trim()
      .toUpperCase();
    if (code === "ADMIN#2026") {
      isAdminMode = true;
      document.getElementById("adminLockControls").classList.add("hidden");
      document.getElementById("adminUnlockControls").classList.remove("hidden");
      renderTeamLists();
      alert("✅ Admin edit mode enabled");
    } else {
      alert("❌ Invalid admin password");
    }
  });

  document.getElementById("lockAdminBtn").addEventListener("click", () => {
    isAdminMode = false;
    document.getElementById("adminLockControls").classList.remove("hidden");
    document.getElementById("adminUnlockControls").classList.add("hidden");
    document.getElementById("adminAccessCode").value = "";
    renderTeamLists();
    alert("🔒 Edit mode locked");
  });

  function renderAll() {
    renderStandings();
    renderHistory();
    renderTeamLists();
  }
  renderAll();

  // Mobile menu toggle

  window.toggleFees = toggleFees;
  window.saveTeamData = saveTeamData;
}
