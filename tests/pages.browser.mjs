// Opens every page, then checks sign-in, teams, fixtures and the home page.
import assert from "node:assert/strict";
import { withSite } from "./site.mjs";

await withSite(async ({ page, base, api, as, open, signIn, fits }) => {
  assert.deepEqual((await api("GET", "/season")).body, {
    results: {}, playoffs: {}, completed: {}, teams: {},
  });
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const name of [
      "", "index", "schedule", "schedule-b", "standings", "playoffs",
      "scoring", "scorecard", "history", "teams", "rules",
    ]) {
      await open(name && name + ".html");
      assert.doesNotMatch(await page.innerText("main"), /Loading|undefined|NaN/);
      await fits();
    }
  }
  assert.equal(await page.locator("#siteNav a").count(), 8);
  assert.equal((await page.goto(base + "/nothing.html")).status(), 404);
  await page.goto(base + "/playoff-super-six.html");
  await page.waitForURL("**/playoffs.html");

  await page.setViewportSize({ width: 390, height: 844 });
  await open("index.html");
  await page.click("#menuBtn");
  await page.click('.menu a[href="rules.html"]');
  await page.waitForURL("**/rules.html");
  const tiers = (await page.locator(".bracket").allInnerTexts()).map((t) => t.replace(/\s+/g, " "));
  assert.match(tiers[0], /Match 1 A 3rd in Group A B 2nd in Group B Match 2 A 2nd in Group A B 3rd in Group B/);
  assert.match(tiers[0], /Semifinal 1 A 1st in Group A Winner of Match 1 Semifinal 2 B 1st in Group B Winner of Match 2/);
  assert.match(tiers[1], /Match 1 A 6th in Group A B 5th in Group B/);

  // Balls and fees are read-only until a captain signs in, then only their own.
  await open("teams.html");
  const editable = () => page.locator(".team input, .team button.pill").count();
  assert.equal(await editable(), 0);
  await page.click("#account");
  await page.fill("dialog[open] input", "wrong");
  await page.press("dialog[open] input", "Enter");
  await page.waitForSelector("dialog[open] [role=alert]");
  await page.click('dialog[open] [aria-label="Close"]');
  await signIn("A1#");
  assert.equal(await editable(), 2);
  await page.click('[data-team="A1"] button.pill');
  await page.waitForSelector('[data-team="A1"] .pill.paid');
  await page.fill('[data-team="A1"] input', "3");
  await page.press('[data-team="A1"] input', "Enter");
  await page.waitForSelector("text=Balls saved.");
  assert.deepEqual((await api("GET", "/teams")).body.A1, { balls: 3, fees: true });
  await page.reload(); // Still signed in.
  await page.waitForSelector('[data-team="A1"] input');
  await signIn("ADMIN#2026");
  await page.waitForFunction(() => document.querySelectorAll(".team input").length === 9);

  // A captain marks their own fixture as played.
  await signIn("A2#");
  await page.clock.setFixedTime(new Date("2027-01-12T12:00:00Z"));
  await open("schedule.html");
  assert.match(await page.innerText("#round-5 h2"), /This week/);
  await page.click('.rounds [aria-label="Round 5"]');
  await page.waitForFunction(() => {
    const { top } = document.querySelector("#round-5").getBoundingClientRect();
    return top >= 0 && top < 200;
  });
  const first = page.locator("#round-1 .match").first();
  await first.locator("summary").click();
  await first.locator("text=Mark as played").click();
  await first.locator("text=Played, score to come").waitFor();
  const other = page.locator("#round-1 .match").nth(1);
  await other.locator("summary").click();
  assert.equal(await other.locator("text=Mark as played").count(), 0);
  await page.click('.choice button:text-is("Played")');
  assert.equal(await page.locator(".match").count(), 1);
  await page.click('.choice button:text-is("Group B")');
  await page.waitForSelector("text=No matches here");

  // Every team in a match shows its three players, never one name alone.
  const allThree = async () => {
    for (const side of await page.locator(".match .side").all())
      assert.equal(await side.locator(".team-players > span").count(), 3);
    assert(await page.locator(".match .side").count());
  };
  await open("schedule.html?group=A");
  await page.waitForSelector(".match");
  await allThree();
  assert.equal(await page.locator(".match .side").count(), 72);

  // Home follows the captain's team, or the one a visitor picks.
  await open("index.html");
  await page.waitForSelector(".facts");
  assert.match(await page.innerText(".my-team"), /Durga Kalavakolanu/);
  assert.match(await page.innerText(".hero"), /Round 5 of 9, Jan 11 to Jan 17/);
  await page.selectOption("#myTeam", "B3");
  await page.reload();
  await page.waitForSelector('.my-team:has-text("Sankara Lakshmanan")');

  await allThree();

  // White is the default. A chosen theme stays on every page and after a reload.
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const [day, night] = ["rgb(255, 255, 255)", "rgb(7, 19, 31)"];
  assert.equal(await background(), day);
  assert.match(await page.innerText("#theme"), /Night/);
  await page.click('[aria-label="Night theme"]');
  assert.equal(await background(), night);
  await open("teams.html");
  assert.equal(await background(), night);
  await page.reload();
  await page.waitForSelector('[aria-label="Day theme"]');
  assert.equal(await background(), night);
  await page.click('[aria-label="Day theme"]');
  assert.equal(await background(), day);
  await open("index.html");
  await page.waitForSelector(".match");

  // A page that never got scores gives the server's reason, not a web page.
  for (const [contentType, body, reason] of [
    ["text/plain", "Server setup problem: test reason", /Server setup problem: test reason/],
    ["text/html", "<h1>Not found</h1>", /score server did not answer \(503\)/],
  ]) {
    await page.route("**/api/season", (r) => r.fulfill({ status: 503, contentType, body }));
    await open("standings.html");
    assert.match(await page.innerText("#loadProblem"), reason);
    await page.unroute("**/api/season");
  }
  await open("index.html");
  await page.waitForSelector(".match");

  // A lost connection shows one notice and keeps the scores on screen.
  await page.route("**/api/season", (r) => r.fulfill({ status: 502, body: "Firebase request failed" }));
  await page.waitForSelector("#connectionStatus");
  assert.equal(await page.locator(".match").count() > 7, true);
  await page.unroute("**/api/season");
  await page.waitForSelector("#connectionStatus", { state: "detached" });

  // Only this site may send changes, and unknown addresses are refused.
  await as("ADMIN#2026");
  assert.equal((await api("PATCH", "/teams/C1", { fees: true })).status, 404);
  assert.equal((await api("POST", "/nothing", {})).status, 404);
  assert.equal((await api("PUT", "/fixtures/A1-B1", { done: true })).status, 404);
  console.log("Page checks passed");
});
