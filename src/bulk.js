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
    if (key && saved.has(key))
      report.errs.push("Already saved. Remove this match from the batch.");
    if (key && seen.has(key))
      report.errs.push("Repeated pairing in this batch.");
    if (key) seen.add(key);
    return report;
  });
}

export function mergeBatch(text, existing) {
  const reports = previewBatch(text, existing);
  if (!reports.length || reports.length > 72)
    throw Error("Enter 1 to 72 matches.");
  const merged = { ...existing };
  for (const [i, { ids, res, errs, round }] of reports.entries()) {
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
