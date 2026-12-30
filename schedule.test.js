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
