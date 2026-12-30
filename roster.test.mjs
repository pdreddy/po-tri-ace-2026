import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { chromium } from "playwright";
const server = spawn(process.execPath, ["server.js"], {
  env: {
    ...process.env,
    PORT: "0",
    NODE_ENV: "test",
    SEASON: "triace2",
    TRIACE_FIREBASE: "0",
  },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  const [log] = await once(server.stdout, "data");
  const base = log.toString().match(/http:\/\/127[.]0[.]0[.]1:\d+/)[0];
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  for (const route of ["scorecard", "scoring"]) {
    await p.goto(base + "/" + route + ".html");
    await p.fill("#passwordInput", "A2#");
    await p.click("#unlockBtn");
    const first = p.locator(".picker-teams select").first();
    assert.equal(await first.inputValue(), "A2");
    await p.selectOption(".picker-teams select >> nth=1", "A9");
    await p.click(".picker button");
    await p
      .locator(".picker-row select")
      .first()
      .selectOption("Durga Kalavakolanu");
    assert.match(await p.inputValue("#scoreText"), /S1: Durga Kalavakolanu vs/);
    const input = await p.getAttribute("#scoreText", "placeholder");
    for (const bad of [
      input.replace("Durga", "Vikas"),
      input.replace("Srinath", "Durga"),
      input.replace("S1: Durga", "S1: Durga/Satish"),
      input.replace("Durga", "Durgga"),
    ]) {
      await p.fill("#scoreText", bad);
      assert(await p.isDisabled("#saveBtn"));
    }
    await p
      .locator(".picker-row select")
      .first()
      .selectOption("Durga Kalavakolanu");
    assert(await p.isEnabled("#saveBtn"));
    assert.match(await p.innerText("#preview"), /Vikas Reddy/);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
  }
  await p.click("#saveBtn");
  await p.waitForFunction(
    () => document.querySelector("#scoreText").value === "",
  );
  const api = base + "/api/triace2";
  const data = await (await p.request.get(api)).json();
  const saved = Object.values(data.regular)[0];
  assert.deepEqual(saved.lines[2].players.team1, [
    "Durga Kalavakolanu",
    "Srinath Elitem",
  ]);
  assert.deepEqual(saved.lines[2].players.team2, [
    "Vikas Reddy",
    "Vinod Reddy",
  ]);
  saved.lines[0].players.team1 = ["Vikas"];
  assert.equal(
    (
      await p.request.post(api, {
        headers: { Origin: base },
        data: { key: "regular/bad", value: saved },
      })
    ).status(),
    422,
  );
  assert.deepEqual(
    Object.keys((await (await p.request.get(api)).json()).regular),
    Object.keys(data.regular),
  );
  const report = `riace 2 Group B Round 1
B2 vs B1
B2 won 3-0
S1: Vivek(B2) vs Volkan (B1): 8-4

D1: Raja/Dinesh (B2) vs Rajib/Bernard(B1): 4-1,4-2

D2: Vivek/Dinesh (B2) vs Volkan/Bernard (B1): 4-1,4-2`;
  await p.goto(base + "/scoring.html");
  await p.fill("#passwordInput", "B2#");
  await p.click("#unlockBtn");
  for (const invalid of [
    report.replace("won 3-0", "won 2-1"),
    report.replace("Round 1", "Round 2"),
    report.replace("Vivek(B2)", "Vivek(B1)"),
    report.replace("4-1,4-2", "4-1,2-4"),
    report.replace("Raja/", "Raj/"),
  ]) {
    await p.fill("#scoreText", invalid);
    assert(await p.isDisabled("#saveBtn"));
  }
  await p.fill("#scoreText", report);
  assert.equal(
    await p.locator(".picker-teams select").last().inputValue(),
    "B1",
  );
  assert.equal(await p.locator(".picker-row select").count(), 10);
  const preview = await p.innerText("#preview");
  for (const name of [
    "Vivekvardhan Mereddy",
    "Rajasekhar Mangalampally",
    "Dinesh Reddy Timmareddy",
    "Rajib Sarkar",
    "Volkan Bal",
    "Bernard Salvosa",
    "B2 3–0",
    "Group B · Round 1",
    "24-10",
    "5-0",
  ])
    assert(preview.includes(name), name);
  assert(await p.isEnabled("#saveBtn"));
  await p.click("#saveBtn");
  await p.waitForFunction(
    () => document.querySelector("#scoreText").value === "",
  );
  const match = Object.values(
    (await (await p.request.get(api)).json()).regular,
  ).find((m) => m.t1 === "Team B2");
  assert.deepEqual(
    [
      match.group,
      match.round,
      match.win,
      match.s1,
      match.s2,
      match.g1,
      match.g2,
    ],
    ["B", 1, "Team B2", 5, 0, 24, 10],
  );
  assert.deepEqual(match.lines[1].players.team1, [
    "Rajasekhar Mangalampally",
    "Dinesh Reddy Timmareddy",
  ]);
  assert.deepEqual(
    match.lines.map((l) => l.label),
    ["S1", "D1", "D2"],
  );
  await p.clock.setFixedTime(new Date("2027-01-12T12:00:00Z"));
  await p.goto(base + "/index.html");
  await p.waitForSelector(".draw-B .finished");
  const groupB = await p.innerText(".draw-B");
  assert.match(groupB, /Round 5/);
  assert.match(groupB, /B2 won 3–0/);
  assert.match(groupB, /1 \/ 36 played/);
  await p.click('[aria-label="Previous week"]');
  assert.match(await p.innerText(".draw-B"), /Holiday break/);
  await p.click(".week-nav button:nth-child(2)");
  assert.match(await p.innerText(".week-bar"), /Jan 11 to Jan 17/);
  await p.goto(base + "/schedule-b.html");
  await p.waitForSelector(".match-status .completed");
  await p.selectOption("#statusFilter", "completed");
  assert.equal(await p.locator(".match-item").count(), 1);
  assert.deepEqual(errors, []);
  console.log("Roster entry and server checks passed");
} finally {
  server.kill();
  await browser?.close();
}
