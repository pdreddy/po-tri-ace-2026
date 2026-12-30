import { tier } from "./tiers";
import * as store from "./store";
export default function mount(stage) {
  let team = null;
  let admin = false;
  let lastKey = null;

  const PASSWORDS = {
    "A1#": "A1",
    "A2#": "A2",
    "A3#": "A3",
    "A4#": "A4",
    "A5#": "A5",
    "A6#": "A6",
    "A7#": "A7",
    "A8#": "A8",
    "A9#": "A9",
    "B1#": "B1",
    "B2#": "B2",
    "B3#": "B3",
    "B4#": "B4",
    "B5#": "B5",
    "B6#": "B6",
    "B7#": "B7",
    "B8#": "B8",
    "B9#": "B9",
    "ADMIN#2026": "ADMIN",
  };

  const groupA = [
    {
      name: "Team A1",
      abbreviation: "A1",
      tier: "GOAT",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A2",
      abbreviation: "A2",
      tier: "GOAT",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A3",
      abbreviation: "A3",
      tier: "GOAT",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A4",
      abbreviation: "A4",
      tier: "RISING",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A5",
      abbreviation: "A5",
      tier: "RISING",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A6",
      abbreviation: "A6",
      tier: "GROUP_A",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A7",
      abbreviation: "A7",
      tier: "RISING",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A8",
      abbreviation: "A8",
      tier: "GROUP_A",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team A9",
      abbreviation: "A9",
      tier: "GROUP_A",
      players: ["P1", "P2", "P3"],
    },
  ];

  const groupB = [
    {
      name: "Team B1",
      abbreviation: "B1",
      tier: "GOAT",
      players: ["Manish", "Biju", "Ritesh"],
    },
    {
      name: "Team B2",
      abbreviation: "B2",
      tier: "GROUP_B",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team B3",
      abbreviation: "B3",
      tier: "GOAT",
      players: ["Kails", "Raja M", "Vivek Reddy"],
    },
    {
      name: "Team B4",
      abbreviation: "B4",
      tier: "GROUP_B",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team B5",
      abbreviation: "B5",
      tier: "RISING",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team B6",
      abbreviation: "B6",
      tier: "RISING",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team B7",
      abbreviation: "B7",
      tier: "RISING",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team B8",
      abbreviation: "B8",
      tier: "GROUP_B",
      players: ["P1", "P2", "P3"],
    },
    {
      name: "Team B9",
      abbreviation: "B9",
      tier: "GROUP_B",
      players: ["P1", "P2", "P3"],
    },
  ];

  const TEAMS = new Map(
    [...groupA, ...groupB].map((t) => [t.abbreviation.toUpperCase(), t]),
  );

  // Helper function to get team tier
  function getTeamTier(teamName) {
    for (const team of TEAMS.values()) {
      if (team.name === teamName) {
        return team.tier;
      }
    }
    return "UNKNOWN";
  }

  document.getElementById("unlockBtn").addEventListener("click", () => {
    const pwd = document
      .getElementById("passwordInput")
      .value.trim()
      .toUpperCase();
    const t = PASSWORDS[pwd];

    if (t) {
      team = t === "ADMIN" ? null : t;
      admin = t === "ADMIN";

      document.getElementById("accessSection").classList.add("hidden");
      document.getElementById("entrySection").classList.remove("hidden");
      document.getElementById("teamBadge").textContent = admin ? "ADMIN" : t;

      loadLast();
    } else {
      alert("❌ Invalid password");
    }
  });

  document.getElementById("lockBtn").addEventListener("click", () => {
    team = null;
    admin = false;
    document.getElementById("accessSection").classList.remove("hidden");
    document.getElementById("entrySection").classList.add("hidden");
    document.getElementById("passwordInput").value = "";
    document.getElementById("scoreText").value = "";
    document.getElementById("deleteCard").style.display = "none";
    updatePreview();
  });

  function parse(txt) {
    const res = [],
      errs = [];
    const rawLines = txt
      .trim()
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (!rawLines.length)
      return { res: [], errs: ["Empty"], t1: null, t2: null };

    const tm = rawLines[0].match(/^(\w+)\s+vs\.?\s+(\w+)$/i);
    if (!tm) {
      errs.push("First line: TEAM1 vs TEAM2");
      return { res: [], errs, t1: null, t2: null };
    }

    const t1 = TEAMS.get(tm[1].toUpperCase());
    const t2 = TEAMS.get(tm[2].toUpperCase());

    if (!t1) errs.push(`Unknown: ${tm[1]}`);
    if (!t2) errs.push(`Unknown: ${tm[2]}`);
    if (errs.length) return { res: [], errs, t1: null, t2: null };

    // Merge lines where "(won) TEAM" is on the next line
    const mergedLines = [];
    for (let i = 1; i < rawLines.length; i++) {
      const currentLine = rawLines[i];
      const nextLine = i + 1 < rawLines.length ? rawLines[i + 1] : null;

      // Check if current line starts with S/D and next line is just "(won) TEAM"
      if (
        currentLine.match(/^(S|D)(\d+):/i) &&
        nextLine &&
        nextLine.match(/^\(won\)\s*(\w+)/i)
      ) {
        mergedLines.push(currentLine + " " + nextLine);
        i++; // Skip the next line since we merged it
      } else {
        mergedLines.push(currentLine);
      }
    }

    for (let i = 0; i < mergedLines.length; i++) {
      try {
        const p = parseLine(mergedLines[i], t1, t2);
        if (p) res.push(p);
      } catch (e) {
        errs.push(`Line ${i + 2}: ${e.message}`); // +2 because line 1 is the team vs team line
      }
    }

    return { res, errs, t1, t2 };
  }

  function parseLine(line, t1, t2) {
    const typ = line.match(/^(S|D)(\d+):\s*/i);
    if (!typ) throw new Error("Start with S1:, S2:, or D1:");

    const mt = typ[1].toUpperCase();
    const num = typ[2];
    let rem = line.slice(typ[0].length).trim();

    // Look for "(won) TEAM" anywhere in the line (not just at the end)
    const won = rem.match(/\(won\)\s*(\w+)/i);
    if (!won) throw new Error("Need (won) TEAM");

    const win = won[1].toUpperCase();
    rem = rem.slice(0, won.index).trim();

    let wn = null;
    if (win === t1.abbreviation.toUpperCase()) wn = 1;
    else if (win === t2.abbreviation.toUpperCase()) wn = 2;
    else throw new Error(`Winner: ${t1.abbreviation} or ${t2.abbreviation}`);

    const vs = rem.match(/\s+vs\.?\s+/i);
    if (!vs) throw new Error('Need "vs"');

    const left = rem
      .slice(0, vs.index)
      .trim()
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean);
    const right = rem.slice(vs.index + vs[0].length).trim();

    const sc = right.match(/\s+(\d+-\d+)/);
    if (!sc) throw new Error("No scores");

    const rp = right
      .slice(0, sc.index)
      .trim()
      .split("/")
      .map((p) => p.trim())
      .filter(Boolean);
    const scores = right.slice(sc.index).trim();

    if (mt === "S") {
      const sm = scores.match(/^(\d+)-(\d+)\((\d+)-(\d+)\)$/);
      if (!sm) throw new Error("Format: 1-0(8-5)");

      const s1 = +sm[1],
        s2 = +sm[2],
        g1 = +sm[3],
        g2 = +sm[4];
      if (s1 + s2 !== 1) throw new Error("Singles: 1-0 or 0-1");

      return {
        label: `S${num}`,
        type: "singles",
        players: { team1: left, team2: rp },
        sets: [{ set: 1, team1: g1, team2: g2 }],
        g1,
        g2,
        sets1: s1,
        sets2: s2,
        winnerTeamNum: wn,
      };
    } else {
      const sets = [];
      const sp = /(\d+)-(\d+)/g;
      let m;
      while ((m = sp.exec(scores))) {
        sets.push({ team1: +m[1], team2: +m[2] });
      }
      if (sets.length !== 3) throw new Error("Doubles: 3 sets");

      let g1 = 0,
        g2 = 0,
        s1 = 0,
        s2 = 0;
      const sd = [];
      for (let i = 0; i < 3; i++) {
        const s = sets[i];
        g1 += s.team1;
        g2 += s.team2;
        if (s.team1 > s.team2) s1++;
        else if (s.team2 > s.team1) s2++;
        sd.push({ set: i + 1, team1: s.team1, team2: s.team2 });
      }

      return {
        label: `D${num}`,
        type: "doubles",
        players: { team1: left, team2: rp },
        sets: sd,
        g1,
        g2,
        sets1: s1,
        sets2: s2,
        winnerTeamNum: wn,
      };
    }
  }

  const scoreText = document.getElementById("scoreText");
  const preview = document.getElementById("preview");

  scoreText.addEventListener("input", updatePreview);

  function updatePreview() {
    const txt = scoreText.value;
    if (!txt.trim()) {
      preview.innerHTML =
        '<div class="preview-content">Enter scores above to see preview</div>';
      return;
    }

    const { res, errs, t1, t2 } = parse(txt);
    let h = "";

    if (t1 && t2) {
      h += `<div style="font-weight:700;font-size:1.1rem;color:#1a202c;margin-bottom:.75rem;padding-bottom:.5rem;border-bottom:1px solid #e2e8f0;">
                ${t1.abbreviation} vs ${t2.abbreviation}
            </div>`;
    }

    if (errs.length) {
      h +=
        '<div class="error-box"><strong>⚠️ Errors:</strong><ul style="margin:.5rem 0 0 1.25rem;font-size:.875rem;">';
      errs.forEach((e) => (h += `<li style="margin:.25rem 0;">${e}</li>`));
      h += "</ul></div>";
    }

    if (res.length > 0 && t1 && t2) {
      // Calculate summary
      let s1 = 0,
        s2 = 0,
        g1 = 0,
        g2 = 0,
        courtsWon1 = 0,
        courtsWon2 = 0;

      res.forEach((r) => {
        s1 += r.sets1;
        s2 += r.sets2;
        g1 += r.g1;
        g2 += r.g2;
        if (r.winnerTeamNum === 1) courtsWon1++;
        else courtsWon2++;
      });

      const winner =
        courtsWon1 > courtsWon2
          ? t1.abbreviation
          : courtsWon2 > courtsWon1
            ? t2.abbreviation
            : "TIE";

      h += `<div style="background:#e0f2fe;border-radius:6px;padding:.875rem;margin-bottom:.75rem;border-left:3px solid #3b82f6;font-size:.875rem;">
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:.5rem;">
                    <div><strong>Points:</strong> ${t1.abbreviation} ${courtsWon1} - ${courtsWon2} ${t2.abbreviation}</div>
                    <div><strong>Sets:</strong> ${s1}-${s2} | <strong>Games:</strong> ${g1}-${g2}</div>
                    <div style="grid-column:1/-1;margin-top:.5rem;padding-top:.5rem;border-top:1px solid #bae6fd;"><strong>Winner:</strong> <span style="color:#059669;font-weight:700;">${winner}</span></div>
                </div>
            </div>`;
    }

    res.forEach((r) => {
      const w = r.winnerTeamNum === 1 ? t1.abbreviation : t2.abbreviation;
      const ss = r.sets.map((s) => `${s.team1}-${s.team2}`).join(", ");
      const typeIcon = r.type === "singles" ? "🎾" : "👥";

      h += `<div class="match-item">
                <div style="display:flex;align-items:center;gap:.5rem;margin-bottom:.5rem;flex-wrap:wrap;">
                    <span>${typeIcon}</span>
                    <strong style="color:#667eea;">${r.label}</strong>
                    <span class="winner-tag">${w}</span>
                </div>
                <div style="color:#64748b;font-size:.85rem;">
                    ${r.players.team1.join("/")} vs ${r.players.team2.join("/")}<br>
                    <strong>${ss}</strong>
                </div>
            </div>`;
    });

    if (!res.length && !errs.length) {
      h = '<div class="preview-content">No matches parsed</div>';
    }

    preview.innerHTML = h;
  }

  document.getElementById("saveBtn").addEventListener("click", () => {
    const { res, errs, t1, t2 } = parse(scoreText.value);

    if (errs.length) {
      alert("❌ Errors:\n\n" + errs.join("\n"));
      return;
    }

    if (!res.length) {
      alert("❌ No matches");
      return;
    }

    if (!admin && team !== t1.abbreviation && team !== t2.abbreviation) {
      alert(`❌ Only for your team (${team})`);
      return;
    }

    let s1 = 0,
      s2 = 0,
      g1 = 0,
      g2 = 0,
      courtsWon1 = 0,
      courtsWon2 = 0;
    res.forEach((r) => {
      s1 += r.sets1;
      s2 += r.sets2;
      g1 += r.g1;
      g2 += r.g2;
      if (r.winnerTeamNum === 1) courtsWon1++;
      else courtsWon2++;
    });

    // Determine overall match winner for display purposes (team that wins 2 out of 3 matches)
    const winner =
      courtsWon1 > courtsWon2
        ? t1.name
        : courtsWon2 > courtsWon1
          ? t2.name
          : null;
    if (!winner) {
      alert("❌ Match is tied. Winner must win 2 out of 3 matches.");
      return;
    }

    // Get tier information
    const t1Tier = getTeamTier(t1.name);
    const t2Tier = getTeamTier(t2.name);

    // Format data to match what standings.html and history.html expect
    const data = {
      t1: t1.name, // Full team name (e.g., 'Team A1')
      t2: t2.name, // Full team name
      t1Tier: t1Tier, // Tier for team 1
      t2Tier: t2Tier, // Tier for team 2
      isPlayoff: stage.current === "playoff", // Whether this is a playoff match
      win: winner, // Overall match winner (for display/history purposes)
      s1: s1, // Sets won by team 1
      s2: s2, // Sets won by team 2
      g1: g1, // Total games won by team 1
      g2: g2, // Total games won by team 2
      ts: Date.now(),
      lines: res, // Match details with individual winners (used for point calculation)
      submittedBy: admin ? "Admin" : team,
    };

    const group = stage.current;
    if (group === "playoff") {
      if (!tier(data.t1) || tier(data.t1) !== tier(data.t2)) {
        return alert("Super Six requires two teams in the same playoff tier.");
      }
      data.t1Tier = data.t2Tier = tier(data.t1);
    }
    const ref = store.ref(group).push();
    ref
      .set(data)
      .then(() => {
        lastKey = group + "/" + ref.key;
        localStorage.setItem(store.season + ":lastKey", lastKey);
        localStorage.setItem(store.season + ":lastData", JSON.stringify(data));

        alert("✅ Match saved!");
        scoreText.value = "";
        updatePreview();

        // Only show delete option for admins
        if (admin) {
          document.getElementById("deleteCard").style.display = "block";
          document.getElementById("deleteInfo").textContent =
            `${data.t1} (${t1Tier}) vs ${data.t2} (${t2Tier}) - Winner: ${data.win}`;
        }
      })
      .catch((e) => {
        alert("❌ Failed: " + e.message);
      });
  });

  function loadLast() {
    lastKey = localStorage.getItem(store.season + ":lastKey");
    const last = localStorage.getItem(store.season + ":lastData");

    // Only show delete option for admins
    if (admin && lastKey && last) {
      const d = JSON.parse(last);
      document.getElementById("deleteCard").style.display = "block";
      document.getElementById("deleteInfo").textContent =
        `${d.t1} vs ${d.t2} - Winner: ${d.win} (${d.s1}-${d.s2})`;
    }
  }

  function deleteLast() {
    // Admin-only protection
    if (!admin) {
      alert("❌ Only admins can delete matches");
      return;
    }

    if (!lastKey) {
      alert("❌ No match to delete");
      return;
    }

    if (!confirm("⚠️ Delete last match? This action cannot be undone.")) return;

    store
      .ref(lastKey)
      .remove()
      .then(() => {
        alert("✅ Match deleted successfully");
        localStorage.removeItem(store.season + ":lastKey");
        localStorage.removeItem(store.season + ":lastData");
        lastKey = null;
        document.getElementById("deleteCard").style.display = "none";
      })
      .catch((e) => {
        alert("❌ Failed to delete: " + e.message);
      });
  }

  document.getElementById("clearBtn").addEventListener("click", () => {
    scoreText.value = "";
    updatePreview();
  });

  window.deleteLast = deleteLast;
}
