// Enters, pastes, corrects and deletes round-robin scores.
import assert from "node:assert/strict";
import { withSite } from "./site.mjs";

const card = `B2 vs B1
B2 won 3-0
S1: Vivek(B2) vs Volkan (B1): 8-4

D1: Vivek/Dinesh (B2) vs Volkan/Bernard (B1): 4-1,4-2

D2: Raja/Dinesh (B2) vs Rajib/Bernard(B1): 4-1,4-2`;
const batch = `TriAce 2 Group A
A1 vs A5
A1 won 3-0
S1: Sudarshan vs Jitender: 8-3
D1: Dinkar/Sudarshan vs Jitender/Biju: 4-0,4-2
D2: Yogesh/Dinkar vs Manish/Biju: 4-2,4-1

B4 vs B3
S1: Ganesh vs Ravi: 8-6
D1: Karthik/Ganesh vs Sankara/Ravi: 2-4,4-2,1-0(10-5)
D2: Karthik/Dinesh vs Sankara/Anand: 0-4,4-1,1-0(10-5)`;

await withSite(async ({ page, api, as, open, signIn, fits }) => {
  const results = async () => (await api("GET", "/results")).body;

  // The form. Signing in on the page itself, then two choices per team.
  await open("scoring.html?match=A2-A9");
  await page.fill("main input[type=password]", "A2#");
  await page.press("main input[type=password]", "Enter");
  await page.waitForSelector(".score-form");
  assert.equal(await page.locator("#matchSelect option").count(), 9); // 8 matches.
  const choose = (label, name) => page.selectOption(`[aria-label="${label}"]`, name);
  const fill = async (court, sets) => {
    for (const [i, pair] of sets.entries())
      for (const [n, id] of ["A2", "A9"].entries()) {
        const set = i === 2 ? "decider" : "set " + (i + 1);
        await page.fill(`[aria-label="${court} ${id} ${set}"]`, String(pair[n]));
      }
  };
  await choose("A2 played singles", "Durga Kalavakolanu");
  assert.equal(
    await page.locator('[aria-label="A2 doubles 1 partner"] option').count(),
    3, // The singles player cannot be their own partner.
  );
  await choose("A2 doubles 1 partner", "Srinath Elitem");
  await choose("A9 played singles", "Vikas Reddy");
  await choose("A9 doubles 1 partner", "Vinod Reddy");
  const rows = await page.locator(".court-row > span").allInnerTexts();
  assert.deepEqual(rows, [
    "Durga Kalavakolanu / Srinath Elitem", "Vikas Reddy / Vinod Reddy",
    "Satish Orugunta / Srinath Elitem", "Sivaji Vikram / Vinod Reddy",
    "Durga Kalavakolanu", "Vikas Reddy",
  ]);
  await fill("D1", [[4, 2], [2, 4]]);
  assert.match(await page.innerText(".problems"), /needs the deciding set/);
  assert.doesNotMatch(await page.innerText(".problems"), /D2|S1/);
  await fill("D1", [[4, 2], [2, 4], [10, 7]]);
  await fill("D2", [[4, 1], [4, 2]]);
  await fill("S1", [[6, 9]]);
  assert(await page.isDisabled("#saveScore"));
  await fill("S1", [[6, 8]]);
  assert.match(await page.innerText(".save-bar"), /A2 wins 2–1/);
  await fits();
  // A reload or an ended sign-in keeps what was typed.
  await page.reload();
  await page.waitForSelector(".score-form");
  assert.match(await page.innerText(".save-bar"), /A2 wins 2–1/);
  await page.context().clearCookies();
  await page.click("#saveScore");
  await page.fill("main input[type=password]", "A2#");
  await page.press("main input[type=password]", "Enter");
  await page.waitForSelector(".score-form");
  assert.match(await page.innerText(".save-bar"), /A2 wins 2–1/);
  await page.click("#saveScore");
  await page.waitForSelector('#saved:has-text("A2 won 2–1")');
  const shared = (scope) =>
    page.locator(scope + " .share").first().getAttribute("href")
      .then((href) => new URL(href).searchParams.get("text"));
  assert.match(await shared(".saved"), /Round 1\*\n\*Team A2 beat Team A9 2-1\*\nA2: Durga, Satish, Srinath/);
  await fits();
  const [saved] = Object.values(await results());
  assert.deepEqual(
    [saved.t1, saved.win, saved.round, saved.group, saved.g1, saved.g2, saved.s1, saved.s2, saved.submittedBy],
    ["Team A2", "Team A2", 1, "A", 20, 17, 4, 2, "A2"],
  );
  assert.deepEqual(saved.lines[0].sets[2], { set: 3, team1: 1, team2: 0, tieBreak: { team1: 10, team2: 7 } });
  assert.equal(await page.locator("#matchSelect option").count(), 8); // One fewer to enter.

  // A match the other captain already saved says so.
  await open("scoring.html?match=A2-A9");
  await page.waitForSelector("#taken");
  assert.equal(await page.locator(".score-form").count(), 0);

  // Text entry checks the same rules and a captain's own team.
  await page.click('.choice button:text-is("Paste text")');
  await page.fill("#scoreText", card);
  assert.match(await page.innerText(".score-form"), /scores for A2 only/);
  assert(await page.isDisabled("#saveText"));
  await signIn("B2#");
  await page.click('.choice button:text-is("Paste text")');
  for (const bad of [
    card.replace("won 3-0", "won 2-1"),
    card.replace("Vivek(B2)", "Vivek(B1)"),
    card.replace("4-1,4-2", "4-1,2-4"),
    card.replace("Raja/", "Raj/"),
    card.replace("8-4", "9-4"),
    card.replace("S1: Vivek", "S1: Dinesh"),
    card.replace("B2 vs B1", "B2 vs A1"),
  ]) {
    await page.fill("#scoreText", bad);
    assert(await page.isDisabled("#saveText"), bad);
  }
  await page.fill("#scoreText", card);
  assert.match(await page.innerText(".previews"), /Round 1 · B2 wins 3–0/);
  assert.match(await page.innerText(".previews"), /Rajasekhar Mangalampally/);
  await page.click("#saveText");
  await page.waitForSelector('#saved:has-text("Saved 1 match.")');

  // The server repeats every check.
  const post = (text) => api("POST", "/results", { text });
  assert.equal((await post(batch)).status, 401);
  await as("B4#");
  assert.equal((await post(batch)).status, 422); // One match at a time.
  assert.equal((await post(card)).status, 403);
  await as("ADMIN#2026");
  for (const bad of [
    card, // Already saved.
    batch + "\n" + batch,
    batch.replace("Ganesh", "Unknown"),
    batch.replace("10-5", "5-10"),
    batch.replace("S1: Ganesh", "S1: Dinesh"),
  ])
    assert.equal((await post(bad)).status, 422);
  assert.equal(Object.keys(await results()).length, 2);

  // An admin pastes many. Saved ones are skipped.
  await signIn("ADMIN#2026");
  await page.click('.choice button:has-text("Paste text")');
  await page.fill("#scoreText", batch + "\n\n" + card);
  assert.match(await page.innerText(".previews"), /B2 vs B1 · Already saved/);
  await page.click('button:has-text("Save 2 matches")');
  await page.waitForSelector('#saved:has-text("Saved 2 matches.")');

  // Correct one on Results.
  const before = await results();
  const id = Object.keys(before).find((k) => before[k].t1 === "Team B4");
  await open("history.html");
  const row = page.locator(".match", { hasText: "Karthik Ragunathan" });
  await row.locator("summary").click();
  await row.locator('button:text-is("Edit")').click();
  const draft = await page.inputValue("#scoreText");
  await page.fill("#scoreText", draft.replace("B4 vs B3", "B3 vs B4"));
  assert(await page.isDisabled("#saveText"));
  await page.fill("#scoreText", draft.replace("8-6", "6-8"));
  await page.click("#saveText");
  await page.waitForSelector('#saved:has-text("Score updated.")');
  const after = await results();
  assert.deepEqual(Object.keys(after), Object.keys(before));
  assert.equal(after[id].ts, before[id].ts);
  assert.equal(after[id].g1, before[id].g1 - 2);
  // An older copy cannot overwrite the newer score.
  const stale = { text: draft, original: before[id] };
  assert.equal((await api("PUT", "/results/" + id, stale)).status, 409);
  await as("B4#");
  assert.equal((await api("PUT", "/results/" + id, { text: draft, original: after[id] })).status, 403);
  assert.equal((await api("DELETE", "/results/" + id, { original: after[id] })).status, 403);

  // B4: 6-8, 6-6 and 4-5 in games. Both deciding tiebreaks count as none.
  await open("standings.html");
  assert.equal(await page.innerText('#tableB [data-team="B4"] [data-col=games]'), "−3");
  await open("standings.html#singles-days");
  await page.reload();
  await page.click('.choice button:text-is("Group B")');
  const b2 = (await page.innerText('.singles-days [data-team="B2"]')).replace(/\s+/g, " ");
  assert.match(b2, /5 to go 7 matches left Vivekvardhan Mereddy 1 of 2/);

  // Performance follows the saved scores.
  await open("performance.html");
  await page.waitForSelector("#players");
  assert.equal(await page.locator("#players tbody tr").count(), 54);
  await fits();
  await page.selectOption("#teamFilter", "B2");
  assert.equal(await page.locator("#players tbody tr").count(), 3);
  await page.click('.choice button:text-is("Team vs team")');
  assert.equal(await page.locator('[aria-label="Team B2 against Team B1: 3 to 0"].won').count(), 1);
  assert.equal(await page.locator('[aria-label="Team B1 against Team B2: 0 to 3"].lost').count(), 1);
  await fits();

  await open("standings.html");
  await page.waitForSelector("#tableB");
  assert.match(await shared(".standings"), /Group A standings/);
  await fits();

  // Delete asks first.
  await open("history.html");
  await row.locator("summary").click();
  await row.locator('button:text-is("Delete")').click();
  await row.locator('button:text-is("Delete score")').click();
  await page.waitForSelector('#saved:has-text("Score deleted.")');
  assert.equal(Object.keys(await results()).length, 3);
  console.log("Score checks passed");
});
