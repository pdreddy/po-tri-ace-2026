// Plays a full season, then enters the playoffs up to a champion.
import assert from "node:assert/strict";
import { fixtures } from "../core/schedule.js";
import { names } from "../core/teams.js";
import { scorecards, withSite } from "./site.mjs";

await withSite(async ({ page, api, as, open, signIn, fits }) => {
  const cards = scorecards(fixtures);
  const bulk = async (list) =>
    assert.equal((await api("POST", "/results", { text: list.join("\n\n") })).status, 200);
  await as("ADMIN#2026");
  await bulk(cards.slice(0, -1));
  await open("playoffs.html");
  await page.waitForSelector(".qualifiers li");
  assert.match(await page.innerText("#seedStatus"), /If the season ended today/);
  await signIn("A3#");
  await open("scoring.html");
  await page.waitForSelector("text=Playoff scores open when every group match is done");

  // The page notices the last result by itself. A captain sees only their match.
  await bulk(cards.slice(-1));
  await page.waitForSelector("#matchSelect", { timeout: 8000 });
  assert.deepEqual(await page.locator("#matchSelect option").allInnerTexts(), [
    "Choose a match", "GOAT · Match 1: A3 vs B2",
  ]);
  const enter = async (slot, scores) => {
    await page.selectOption("#matchSelect", slot);
    const players = page.locator(".two select");
    for (let i = 0; i < 4; i++) await players.nth(i).selectOption({ index: 1 + (i % 2) });
    const teams = await page.locator(".court-row b").allInnerTexts();
    for (const [court, sets] of Object.entries(scores))
      for (const [i, pair] of sets.entries())
        for (const n of [0, 1])
          await page.fill(`[aria-label="${court} ${teams[n]} set ${i + 1}"]`, String(pair[n]));
  };
  const save = async (text) => {
    await page.click("#savePlayoff");
    await page.waitForSelector(`#saved:has-text("${text}")`);
  };
  const easy = [[4, 1], [4, 1]];
  const lost = [[1, 4], [1, 4]];
  await enter("goat-m1", { D1: easy, S1: [[8, 3]], D2: easy });
  assert.equal(await page.locator(".court-input").count(), 3); // Decided, so no more courts.
  assert.match(await page.innerText(".save-bar"), /A3 wins 3–0/);
  await enter("goat-m1", { D1: lost, S1: [[8, 3]], D2: easy, S2: [[7, 8]], D3: [[10, 7]] });
  assert.match(await page.innerText(".save-bar"), /A3 wins 3–2/);
  await fits();
  await save("GOAT · Match 1: A3 won 3–2");
  const share = new URL(await page.getAttribute(".saved .share", "href")).searchParams.get("text");
  assert.match(share, /GOAT · Match 1\*\n\*Team A3 beat Team B2 3-2\*/);
  assert.match(share, /D3: .+ 10-7\n/);

  const goat = async () =>
    (await page.innerText(".bracket.goat")).replace(/\s+/g, " ");
  await open("playoffs.html");
  await page.waitForSelector(".seat.won");
  assert.match(await page.innerText("#seedStatus"), /locked/);
  assert.match(await goat(), /Match 1 A3 Vinod, Rajasekhar, Krishna 3 B2 Vivekvardhan, Dinesh, Rajasekhar 2/);
  assert.match(await goat(), /Semifinal 1 A1 Yogesh, Dinkar, Sudarshan 1st A3 Vinod, Rajasekhar, Krishna/);
  await fits();

  // The server refuses the same match twice, other teams and early deletes.
  const again = {
    slot: "goat-m1",
    teams: ["A3", "B2"],
    singles: [names("A3").slice(0, 2), names("B2").slice(0, 2)],
    scores: ["4-1,4-1", "8-3", "4-1,4-1"],
  };
  const other = {
    ...again,
    slot: "goat-m2",
    teams: ["A2", "B3"],
    singles: [names("A2").slice(0, 2), names("B3").slice(0, 2)],
  };
  const post = async (data) => (await api("POST", "/playoffs", data)).status;
  assert.equal(await post(again), 422);
  await as("A3#");
  assert.equal(await post(other), 403);
  assert.equal((await api("DELETE", "/playoffs/goat-m1", {})).status, 403);

  await signIn("ADMIN#2026");
  await open("scoring.html");
  await page.waitForSelector("#matchSelect");
  const sweep = { D1: easy, S1: [[8, 3]], D2: easy };
  for (const [slot, winner] of [
    ["goat-m2", "A2"], ["goat-s1", "A1"], ["goat-s2", "B1"], ["goat-f", "A1"],
  ]) {
    await enter(slot, sweep);
    await save(winner + " won 3–0");
  }
  await open("playoffs.html");
  await page.waitForSelector("text=Team A1 wins GOAT! Yogesh, Dinkar, Sudarshan");

  // Results are deleted from the last round back.
  await as("ADMIN#2026");
  assert.equal((await api("DELETE", "/playoffs/goat-s1", {})).status, 422);
  await open("history.html");
  await page.waitForFunction(() => document.querySelectorAll(".match").length === 77);
  await page.click('.choice button:text-is("Playoffs")');
  const row = (name) => page.locator(".match", { has: page.locator(".match-note", { hasText: name }) });
  await row("GOAT · Semifinal 1").locator("summary").click();
  assert(await row("GOAT · Semifinal 1").locator('button:text-is("Delete")').isDisabled());
  // A score is corrected in place while the winner stays the same.
  await row("GOAT · Semifinal 1").locator('button:text-is("Edit")').click();
  await page.fill('[aria-label="S1 A1 set 1"]', "5");
  await page.fill('[aria-label="S1 A3 set 1"]', "8");
  assert(await page.isDisabled("#savePlayoff")); // Now a fourth court is needed.
  await page.fill('[aria-label="S2 A1 set 1"]', "8");
  await page.fill('[aria-label="S2 A3 set 1"]', "6");
  await fits();
  await page.click("#savePlayoff");
  await page.waitForSelector('#saved:has-text("Score updated.")');
  const edited = (await api("GET", "/playoffs")).body["goat-s1"];
  assert.deepEqual([edited.win, edited.lines.length, edited.editedBy], ["Team A1", 4, "Admin"]);
  const flip = {
    singles: [names("A1").slice(0, 2), names("A3").slice(0, 2)],
    scores: ["1-4,1-4", "3-8", "1-4,1-4"],
    original: edited,
  };
  const refused = await api("PUT", "/playoffs/goat-s1", flip);
  assert.equal(refused.status, 422);
  assert.match(refused.text, /changes the winner. Delete GOAT · Final first/);
  assert.equal((await api("PUT", "/playoffs/goat-s1", { ...flip, original: {} })).status, 409);
  await as("A1#");
  assert.equal((await api("PUT", "/playoffs/goat-s1", flip)).status, 403);
  await as("ADMIN#2026");
  await row("GOAT · Final").locator("summary").click();
  await row("GOAT · Final").locator('button:text-is("Delete")').click();
  await page.click('button:text-is("Delete score")');
  await page.waitForSelector("text=Score deleted.");
  const season = (await api("GET", "/season")).body;
  assert.equal(Object.keys(season.playoffs).length, 4);
  assert.equal(Object.keys(season.results).length, 72);
  console.log("Playoff checks passed");
});
