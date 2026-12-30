import assert from "node:assert/strict";
import test from "node:test";
import { seasonSchedule } from "./src/seasonSchedule.js";
for (const group of ["A", "B"])
  test(group + " has a balanced nine-round schedule", () => {
    const weeks = Object.values(seasonSchedule(group)).flatMap((m) => m.weeks);
    const teams = Array.from({ length: 9 }, (_, i) => group + (i + 1));
    const rounds = weeks.filter((w) => !w.buffer);
    assert.equal(weeks.length, 13);
    assert.equal(rounds.length, 9);
    assert.deepEqual(rounds.map((w) => w.bye).sort(), teams);
    for (const { matches, bye } of rounds) {
      assert.deepEqual(
        [bye, ...matches.flatMap((m) => [m.home, m.away])].sort(),
        teams,
      );
    }
    const games = rounds.flatMap((w) => w.matches);
    assert.equal(
      new Set(games.map((m) => [m.home, m.away].sort().join())).size,
      36,
    );
    for (const t of teams)
      for (const field of ["home", "away"])
        assert.equal(games.filter((m) => m[field] === t).length, 4);
  });

import {
  weekIndex,
  calendar,
  fixtureResult,
  scoreIndex,
  matchKey,
} from "./src/week.js";
test("Central time Monday boundaries, holiday weeks and makeups", () => {
  const weeks = calendar("A");
  assert.equal(weekIndex(new Date("2026-11-30T05:59:00Z")), -1);
  assert.equal(weekIndex(new Date("2026-11-30T06:00:00Z")), 0);
  assert.equal(weekIndex(new Date("2026-12-07T06:00:00Z")), 1);
  assert.match(
    weeks[weekIndex(new Date("2026-12-29T18:00:00Z"))].date,
    /Holiday/,
  );
  assert.match(
    weeks[weekIndex(new Date("2027-01-11T06:00:00Z"))].date,
    /Round 5/,
  );
  assert.match(
    weeks[weekIndex(new Date("2027-02-28T21:00:00Z"))].date,
    /Makeup/,
  );
  assert.equal(weekIndex(new Date("2027-03-01T06:00:00Z")), 13);
});
test("scores match either fixture order and do not double-count manual flags", () => {
  const scores = scoreIndex({
    a: {
      t1: "Team B2",
      t2: "Team B1",
      win: "Team B2",
      lines: [1, 1, 1].map((winnerTeamNum) => ({ winnerTeamNum })),
    },
  });
  const flags = { [matchKey("date", "B1", "B2")]: true };
  assert.equal(fixtureResult(scores, flags, "date", "B1", "B2").label, "0–3");
  assert.equal(fixtureResult(scores, {}, "date", "B1", "B2").done, true);
  assert.equal(
    fixtureResult(new Map(), flags, "date", "B1", "B2").label,
    "Completed",
  );
  assert.equal(fixtureResult(new Map(), {}, "date", "B1", "B2").done, false);
});
