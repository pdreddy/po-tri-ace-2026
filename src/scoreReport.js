import { validateLine } from "./playerValidation.js";
import { seasonSchedule } from "./seasonSchedule.js";

const heading = /^(?:t?riace\s*2\s+)?group\s+([AB])\s+round\s+(\d+)$/i;
const pairing = /^([AB][1-9])\s+vs\.?\s+([AB][1-9])$/i;
const summary = /^([AB][1-9])\s+won\s+(\d+)\s*-\s*(\d+)$/i;

// Keep line positions and team tags so a picker edit changes only the selected player.
export function readRows(text) {
  const lines = text.replace(/[–—]/g, "-").split("\n");
  const content = lines
    .map((s, index) => ({ s: s.trim(), index }))
    .filter((l) => l.s);
  const title = content[0]?.s.match(heading);
  if (title) content.shift();
  const header = content.shift()?.s.match(pairing);
  if (!header) return null;
  const ids = header.slice(1).map((s) => s.toUpperCase());
  const result = content[0]?.s.match(summary);
  if (result) content.shift();
  const rows = [],
    errs = [];
  for (const { s, index } of content) {
    if (/^\(won\)\s*[AB][1-9]$/i.test(s) && rows.length) {
      rows.at(-1).score += " " + s;
      continue;
    }
    const m = s.match(
      /^(([SD]\d+)\s*:\s*)(.+?)\s+vs\.?\s+(.+?)((?:\s*:\s*|\s+)(?:\d+\s*-|\[score\]).*)$/i,
    );
    if (!m) {
      errs.push("Check the format on line " + (index + 1) + ".");
      continue;
    }
    const tags = [];
    const sides = [m[3], m[4]].map((side, i) => {
      const tag = side.match(/\s*\(([AB][1-9])\)\s*$/i);
      if (tag && tag[1].toUpperCase() !== ids[i])
        errs.push(m[2] + " lists the wrong team for " + ids[i] + ".");
      tags.push(tag?.[0] ?? "");
      return side
        .replace(/\s*\([AB][1-9]\)\s*$/i, "")
        .split("/")
        .map((n) => n.trim());
    });
    rows.push({
      index,
      label: m[2].toUpperCase(),
      prefix: m[1],
      sides,
      tags,
      suffix: m[5],
      score: m[5].replace(/^\s*:?\s*/, ""),
    });
  }
  return { ids, lines, rows, errs, title, result };
}

function court(row, ids) {
  const { label, sides } = row;
  const singles = label.startsWith("S");
  const winner = row.score.match(/\s*\(won\)\s*([AB][1-9])$/i);
  const raw = (winner ? row.score.slice(0, winner.index) : row.score).replace(
    /\s/g,
    "",
  );
  const legacy = singles && raw.match(/^(1-0|0-1)\((\d+-\d+)\)$/);
  const parts = (legacy ? legacy[2] : raw).split(",");
  if (singles ? parts.length !== 1 : ![2, 3].includes(parts.length))
    throw Error("Check the number of sets.");
  let sets1 = 0,
    sets2 = 0,
    g1 = 0,
    g2 = 0;
  const sets = parts.map((part, i) => {
    if (!/^\d{1,2}-\d{1,2}$/.test(part))
      throw Error("Enter a score for each set.");
    const [a, b] = part.split("-").map(Number);
    if (a === b) throw Error("A set cannot be tied.");
    if (a > b) sets1++;
    else sets2++;
    g1 += a;
    g2 += b;
    return { set: i + 1, team1: a, team2: b };
  });
  if (sets1 === sets2)
    throw Error("A split doubles match needs the deciding set.");
  const winnerTeamNum = sets1 > sets2 ? 1 : 2;
  if (
    (winner && winner[1].toUpperCase() !== ids[winnerTeamNum - 1]) ||
    (legacy && legacy[1] !== sets1 + "-" + sets2)
  )
    throw Error("Winner does not match the scores.");
  return validateLine(
    {
      label,
      type: singles ? "singles" : "doubles",
      players: { team1: sides[0], team2: sides[1] },
      sets,
      g1,
      g2,
      sets1,
      sets2,
      winnerTeamNum,
    },
    ids,
  );
}

export function parseReport(text) {
  const draft = readRows(text);
  if (!draft)
    return {
      errs: ["Enter a team pairing such as B2 vs B1."],
      res: [],
      ids: [],
    };
  const { rows, ids, errs, title, result } = draft;
  const [a, b] = ids;
  const round = title ? Number(title[2]) : undefined;
  if (a === b || a[0] !== b[0])
    errs.push("Choose two different teams in the same group.");
  if (title) {
    const weeks = Object.values(seasonSchedule(a[0]))
      .flatMap((m) => m.weeks)
      .filter((w) => !w.buffer);
    if (
      title[1].toUpperCase() !== a[0] ||
      !weeks[round - 1]?.matches.some(
        (m) => ids.includes(m.home) && ids.includes(m.away),
      )
    )
      errs.push("The teams do not match the stated group and round.");
  }
  const res = [];
  for (const row of rows) {
    try {
      res.push(court(row, ids));
    } catch (e) {
      errs.push(row.label + " · " + e.message);
    }
  }
  const labels = rows
    .map((r) => r.label)
    .sort()
    .join();
  if (!["D1,D2,S1", "D1,S1,S2"].includes(labels))
    errs.push("Include S1, D1 and either D2 or S2 exactly once.");
  if (!errs.length && result) {
    const wins = res.filter((r) => r.winnerTeamNum === 1).length;
    if (
      result[1].toUpperCase() !== (wins > 1 ? a : b) ||
      Number(result[2]) !== Math.max(wins, 3 - wins) ||
      Number(result[3]) !== Math.min(wins, 3 - wins)
    )
      errs.push(
        "The reported team result conflicts with the three court scores.",
      );
  }
  return { ids, res, errs, round };
}
