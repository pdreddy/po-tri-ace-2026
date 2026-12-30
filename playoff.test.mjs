// Plays a full season on a temporary server, then enters playoff results.
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { seasonSchedule } from "./src/seasonSchedule.js";
import { names } from "./src/playerValidation.js";

const password = "test-bulk-only";
const server = spawn(process.execPath, ["server.js"], {
  env: {
    ...process.env,
    TRAICE_ADMIN_PASSWORD: password,
    PORT: "0",
    NODE_ENV: "test",
    SEASON: "triace2",
    TRIACE_FIREBASE: "0",
  },
  stdio: ["ignore", "pipe", "inherit"],
});
// The lower-numbered team wins every match and singles rotate.
const turns = {};
function scorecard({ home, away }) {
  const [x, y] = [home, away].map((id) => {
    const n = (turns[id] = (turns[id] ?? -1) + 1);
    const all = names(id);
    const [single, a, b] = [0, 1, 2].map((i) => all[(n + i) % 3]);
    return { D1: single + "/" + a, D2: a + "/" + b, S1: single };
  });
  const score = (s) => (home < away ? s : s.split("-").reverse().join("-"));
  return [
    home + " vs " + away,
    `D1: ${x.D1} vs ${y.D1}: ${score("4-1")},${score("4-1")}`,
    `D2: ${x.D2} vs ${y.D2}: ${score("4-1")},${score("4-1")}`,
    `S1: ${x.S1} vs ${y.S1}: ${score("8-3")}`,
  ].join("\n");
}
const fixtures = ["A", "B"].flatMap((g) =>
  Object.values(seasonSchedule(g))
    .flatMap((m) => m.weeks)
    .flatMap((w) => w.matches || []),
);
let browser;
try {
  const [log] = await once(server.stdout, "data");
  const base = log.toString().match(/http:\/\/127[.]0[.]0[.]1:\d+/)[0];
  const api = base + "/api/triace2";
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  const post = (data) =>
    p.request.post(api, { headers: { origin: base }, data });
  const bulk = async (list) => {
    const text = list.map(scorecard).join("\n\n");
    assert.equal((await post({ action: "bulk", password, text })).status(), 200);
  };
  const unlock = async (code) => {
    if (await p.locator(".playoff-entry .btn-clear", { hasText: "Lock" }).count())
      await p.click('.playoff-entry .btn-clear:has-text("Lock")');
    await p.fill(".playoff-entry input[type=password]", code);
    await p.press(".playoff-entry input[type=password]", "Enter");
    await p.waitForSelector(".playoff-entry .unlock-row b");
  };
  const enter = async (slot, scores) => {
    await p.selectOption(".playoff-entry label select", slot);
    const choice = p.locator(".singles-choice select");
    for (let i = 0; i < 4; i++) await choice.nth(i).selectOption({ index: 1 + (i % 2) });
    for (const [court, score] of Object.entries(scores))
      await p.fill(`[aria-label="${court} score"]`, score);
  };
  const save = async (text) => {
    await p.click("#savePlayoff");
    await p.waitForSelector(`.playoff-entry [role=status]:has-text("${text}")`);
  };

  await bulk(fixtures.slice(0, -1));
  await p.goto(base + "/playoffs.html");
  await p.waitForSelector("#enter-score");
  assert.match(await p.innerText("#seedStatus"), /Projected/);
  await unlock("A3#");
  assert.match(await p.innerText(".playoff-entry"), /open when all round-robin/);
  await bulk(fixtures.slice(-1));
  await p.waitForSelector('#seedStatus:has-text("Final seeds")', { timeout: 8000 });

  // A captain sees only their own match.
  assert.deepEqual(
    await p.locator(".playoff-entry label option").allInnerTexts(),
    ["Select match", "GOAT · Match 1: A3 vs B2"],
  );
  await enter("goat-m1", { D1: "4-1,4-1", S1: "8-3", D2: "4-1,4-1", S2: "8-1" });
  assert(await p.isDisabled("#savePlayoff"));
  assert.match(await p.innerText(".playoff-status"), /Leave empty/);
  await enter("goat-m1", { D1: "1-4,1-4", S1: "8-3", D2: "4-1,4-1", S2: "7-8", D3: "10-7" });
  assert.match(await p.innerText(".playoff-status"), /A3 wins 3–2/);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  await save("A3 won");
  assert.match(await p.innerText("#seedStatus"), /locked/);
  const goat = async () =>
    (await p.innerText(".tier.goat")).replace(/\s+/g, " ");
  assert.match(await goat(), /Match 1 A3 3rd 3 B2 2nd 2/);
  assert.match(await goat(), /Semi 1 A1 1st A3/);

  // The server refuses the same match twice, other teams and raw records.
  const again = {
    action: "playoff",
    slot: "goat-m1",
    teams: ["A3", "B2"],
    singles: [names("A3").slice(0, 2), names("B2").slice(0, 2)],
    scores: ["4-1,4-1", "8-3", "4-1,4-1"],
  };
  assert.equal((await post(again)).status(), 422);
  const other = {
    ...again,
    slot: "goat-m2",
    teams: ["A2", "B3"],
    singles: [names("A2").slice(0, 2), names("B3").slice(0, 2)],
  };
  assert.equal((await post(other)).status(), 403);
  assert.equal((await post({ key: "playoff/goat-m1", value: null })).status(), 403);

  await unlock("ADMIN#2026");
  assert.equal((await post({ key: "playoff/goat-f", value: { win: "x" } })).status(), 422);
  const sweep = { D1: "4-1,4-1", S1: "8-3", D2: "4-1,4-1" };
  for (const [slot, winner] of [
    ["goat-m2", "A2"],
    ["goat-s1", "A1"],
    ["goat-s2", "B1"],
    ["goat-f", "A1"],
  ]) {
    await enter(slot, sweep);
    await save(winner + " won");
  }
  assert.match(await goat(), /A1 wins GOAT!/);

  // Results are removed from the latest round back.
  assert.equal((await post({ key: "playoff/goat-s1", value: null })).status(), 422);
  await p.locator(".playoff-saved li", { hasText: "GOAT · Final" }).locator("button").click();
  await p.waitForSelector('.playoff-entry [role=status]:has-text("Final deleted")');
  assert.doesNotMatch(await goat(), /wins GOAT/);
  const data = await (await p.request.get(api)).json();
  assert.equal(Object.keys(data.playoff).length, 4);
  assert.equal(Object.keys(data.regular).length, 72);

  await p.goto(base + "/history.html");
  await p.waitForSelector("#historyBody tr:nth-child(76)");
  assert.match(await p.innerText("#historyBody tr"), /GOAT · Semifinal 2/);
  assert.deepEqual(errors, []);
  console.log("Playoff checks passed");
} finally {
  server.kill();
  await browser?.close();
}
