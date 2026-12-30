import { parseReport } from "./scoreReport.js";
import { scoreIndex } from "./week.js";

export function previewBatch(text, existing) {
  const blocks = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    if (
      !blocks.length ||
      /^\s*(?:t?riace\s*2\s+)?group\b/i.test(line) ||
      (/^\s*[AB]\d\s+vs\.?\s+[AB]\d\s*$/i.test(line) &&
        !/^\s*(?:t?riace\s*2\s+)?group[^\n]*$/i.test(blocks.at(-1)))
    )
      blocks.push(line);
    else blocks[blocks.length - 1] += "\n" + line;
  }
  const saved = scoreIndex(existing),
    seen = new Set();
  return blocks.map((block) => {
    const report = parseReport(block);
    for (const line of report.res) {
      for (const set of line.sets) {
        const high = Math.max(set.team1, set.team2);
        if (
          line.type === "singles"
            ? high !== 8
            : high !== 4 && !(set.set === 3 && high === 1 && set.tieBreak)
        )
          report.errs.push(
            line.label +
              " · Use 8 games for singles, 4 for doubles or a deciding tiebreak such as 1-0(10-5).",
          );
      }
    }
    const key = [...report.ids].sort().join("-");
    report.block = block;
    if (key && saved.has(key)) {
      report.skipped = true;
      return report;
    }
    if (key && seen.has(key))
      report.errs.push("Repeated pairing in this batch.");
    if (key) seen.add(key);
    return report;
  });
}

export function mergeBatch(text, existing, stats = {}) {
  const reports = previewBatch(text, existing);
  if (!reports.length || reports.length > 72)
    throw Error("Enter 1 to 72 matches.");
  stats.skipped = reports.filter((r) => r.skipped).length;
  stats.saved = reports.length - stats.skipped;
  if (!stats.saved)
    throw Error("All pairings already saved. Use Edit saved score.");
  const merged = { ...existing };
  for (const [i, { ids, res, errs, round, skipped }] of reports.entries()) {
    if (skipped) continue;
    if (errs.length) throw Error("Match " + (i + 1) + " · " + errs.join(" "));
    const [t1, t2] = ids.map((id) => "Team " + id);
    const sum = (k) => res.reduce((n, line) => n + line[k], 0);
    const win = res.filter((l) => l.winnerTeamNum === 1).length >= 2 ? t1 : t2;
    merged[crypto.randomUUID()] = {
      t1,
      t2,
      win,
      round,
      group: ids[0][0],
      isPlayoff: false,
      s1: sum("sets1"),
      s2: sum("sets2"),
      g1: sum("g1"),
      g2: sum("g2"),
      ts: Date.now(),
      lines: res,
      submittedBy: "Admin",
    };
  }
  return merged;
}

export function scoreText(record) {
  const { t1, t2, lines } = record;
  return [
    t1.replace(/^Team /, "") + " vs " + t2.replace(/^Team /, ""),
    ...lines.map((l) => {
      const scores = l.sets.map(
        (s) =>
          s.team1 +
          "-" +
          s.team2 +
          (s.tieBreak
            ? "(" + s.tieBreak.team1 + "-" + s.tieBreak.team2 + ")"
            : ""),
      );
      return (
        l.label +
        ": " +
        l.players.team1.join("/") +
        " vs " +
        l.players.team2.join("/") +
        ": " +
        scores.join(",")
      );
    }),
  ].join("\n");
}

export function addSingle(existing, id, record) {
  const pair = [record.t1, record.t2]
    .map((t) => t.slice(5))
    .sort()
    .join("-");
  if (Object.hasOwn(existing, id) || scoreIndex(existing).has(pair))
    throw Error("Score already saved. Use Bulk Entry → Edit saved score.");
  return { ...existing, [id]: record };
}

export function editScore(existing, id, text) {
  const original = existing[id];
  const records = Object.values(mergeBatch(text, {}));
  const [next] = records;
  if (
    records.length !== 1 ||
    next.t1 !== original.t1 ||
    next.t2 !== original.t2
  )
    throw Error("Keep the original team pairing and order.");
  return {
    ...existing,
    [id]: {
      ...original,
      ...next,
      ts: original.ts ?? next.ts,
      submittedBy: original.submittedBy ?? "Admin",
      editedAt: Date.now(),
      editedBy: "Admin",
    },
  };
}
