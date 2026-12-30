import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { chromium } from "playwright";
const server = spawn(process.execPath, ["server.js"], {
  env: {
    ...process.env,
    TRAICE_ADMIN_PASSWORD: "test-bulk-only",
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
    await p.waitForFunction(
      () => document.querySelector(".picker-teams select").value === "A2",
    );
    assert.equal(await first.inputValue(), "A2");
    await p.selectOption(".picker-teams select >> nth=1", "A9");
    await p.click(".picker button");
    await p
      .locator(".picker-row select")
      .first()
      .selectOption("Durga Kalavakolanu");
    assert.match(await p.inputValue("#scoreText"), /D1: Durga Kalavakolanu\/\? vs/);
    // D2 blocks the D1 pair and fills in singles with the player who sat out.
    const pick = (court, n) =>
      p.getByLabel(court + " A2 player " + n, { exact: true });
    await pick("D1", 2).selectOption("Srinath Elitem");
    await pick("D2", 1).selectOption("Durga Kalavakolanu");
    assert(
      await pick("D2", 2).locator('option:text("Srinath Elitem")').isDisabled(),
    );
    await pick("D2", 2).selectOption("Satish Orugunta");
    assert.equal(await pick("S1", 1).inputValue(), "Srinath Elitem");
    const input = await p.getAttribute("#scoreText", "placeholder");
    for (const bad of [
      input.replace("Durga", "Vikas"),
      input.replace("Srinath", "Durga"),
      input.replace("S1: Durga", "S1: Durga/Satish"),
      input.replace("D2: Satish", "D2: Durga"),
      input.replace("S1: Durga", "S1: Satish"),
      input.replace("6-8", "6-9"),
      input.replace("D2: Satish/Srinath vs Sivaji/Vinod", "S2: Satish vs Sivaji"),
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
  assert.deepEqual(saved.lines[0].players.team1, [
    "Durga Kalavakolanu",
    "Srinath Elitem",
  ]);
  assert.deepEqual(saved.lines[0].players.team2, [
    "Vikas Reddy",
    "Vinod Reddy",
  ]);
  saved.lines[2].players.team1 = ["Satish"]; // Satish played D2.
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

D1: Vivek/Dinesh (B2) vs Volkan/Bernard (B1): 4-1,4-2

D2: Raja/Dinesh (B2) vs Rajib/Bernard(B1): 4-1,4-2`;
  await p.goto(base + "/scoring.html");
  await p.fill("#passwordInput", "B2#");
  await p.press("#passwordInput", "Enter");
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
  assert.deepEqual(match.lines[2].players.team1, [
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
  // A lost connection shows one banner that clears after a good refresh.
  await p.route("**/api/triace2", (r) =>
    r.fulfill({ status: 502, body: "Firebase request failed" }),
  );
  await p.waitForSelector("#connectionStatus");
  assert.equal(await p.locator("#connectionStatus").count(), 1);
  assert.match(await p.innerText(".draw-B"), /B2 won 3–0/);
  await p.unroute("**/api/triace2");
  await p.waitForSelector("#connectionStatus", { state: "detached" });
  await p.goto(base + "/schedule-b.html");
  await p.waitForSelector(".match-status .completed");
  assert.match(await p.innerText(".jump-round"), /This week: Round 5/);
  await p.click(".jump-round");
  await p.waitForFunction(() => {
    const top = document.querySelector("#currentRound").getBoundingClientRect().top;
    return top >= 0 && top < 200;
  });
  await p.selectOption("#statusFilter", "completed");
  assert.equal(await p.locator(".match-item").count(), 1);
  await p.goto(base + "/scoring.html");
  await p.click('button:has-text("Bulk Entry")');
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
  const post = (text, password = "test-bulk-only") =>
    p.request.post(api, {
      headers: { origin: base },
      data: { action: "bulk", password, text },
    });
  assert.equal((await post(batch, "wrong")).status(), 403);
  for (const invalid of [
    batch + "\n" + batch,
    batch.replace("Ganesh", "Unknown"),
    batch.replace("10-5", "5-10"),
    batch.replace("S1: Ganesh", "S1: Dinesh"),
  ])
    assert.equal((await post(invalid)).status(), 422);
  const records = async () =>
    Object.values((await (await p.request.get(api)).json()).regular);
  assert.equal((await records()).length, 2);
  await p.fill(".bulk input", "test-bulk-only");
  await p.click(".bulk button");
  await p.fill(".bulk textarea", batch + "\n" + report);
  assert.match(await p.innerText(".bulk"), /Already saved/);
  assert.match(await p.innerText(".bulk"), /Round 6/);
  await p.click(".bulk .btn-save");
  await p.waitForSelector("text=Saved 2 matches");
  assert.equal((await post(batch)).status(), 422);
  const results = await records();
  assert.equal(results.length, 4);
  assert.deepEqual(results.at(-1).lines[1].sets[2].tieBreak, {
    team1: 10,
    team2: 5,
  });
  const before = (await (await p.request.get(api)).json()).regular;
  const id = Object.keys(before).find((k) => before[k].t1 === "Team B4");
  const original = before[id];
  // Opening Bulk Entry signed the browser out. B2 may not submit for others.
  assert.equal(
    (
      await p.request.post(base + "/api/login", {
        headers: { origin: base },
        data: { code: "B2#" },
      })
    ).status(),
    200,
  );
  assert.equal(
    (
      await p.request.post(api, {
        headers: { origin: base },
        data: { key: "regular/new", value: original },
      })
    ).status(),
    403,
  );
  await p.request.post(base + "/api/login", {
    headers: { origin: base },
    data: { code: "ADMIN#2026" },
  });
  const duplicate = {
    ...original,
    t1: original.t2,
    t2: original.t1,
    lines: original.lines.map((l) => ({
      ...l,
      players: { team1: l.players.team2, team2: l.players.team1 },
    })),
  };
  assert.equal(
    (
      await p.request.post(api, {
        headers: { origin: base },
        data: { key: "regular/new", value: duplicate },
      })
    ).status(),
    422,
  );
  await p.fill(".bulk input", "test-bulk-only");
  await p.click(".bulk button");
  await p.selectOption(".bulk select", id);
  const draft = await p.inputValue(".bulk textarea");
  assert.match(draft, /10-5/);
  const text = draft.replace("8-6", "6-8");
  await p.fill(".bulk textarea", text);
  await p.click(".bulk .btn-save");
  await p.waitForSelector("text=Score updated");
  const after = (await (await p.request.get(api)).json()).regular;
  assert.deepEqual(Object.keys(after), Object.keys(before));
  assert.equal(after[id].ts, original.ts);
  assert.equal(after[id].g1, original.g1 - 2);
  assert.equal(after[id].lines[0].winnerTeamNum, 2);
  const stale = await p.request.post(api, {
    headers: { origin: base },
    data: {
      action: "edit",
      password: "test-bulk-only",
      id,
      original,
      text: draft,
    },
  });
  assert.equal(stale.status(), 422);
  // Playoffs use the same order as Standings.
  await p.goto(base + "/playoffs.html");
  await p.waitForSelector(".qualifiers li");
  assert.match(await p.innerText("#seedStatus"), /Projected/);
  const order = async (selector) =>
    (await p.locator(selector).allInnerTexts()).map((t) => t.trim().slice(0, 2));
  const seeded = await order(".qualifiers li b");
  assert.equal(seeded.length, 12);
  assert.equal(
    (await p.locator(".tier.goat .semis .bye i").first().innerText()).trim(),
    seeded[0],
  );
  assert.equal(await p.locator("#siteNav a").count(), 9);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  await p.goto(base + "/standings.html");
  await p.waitForSelector("#standingsBodyB .team-cell");
  assert.deepEqual(
    [
      ...(await order("#standingsBodyA .team-cell")).slice(0, 6),
      ...(await order("#standingsBodyB .team-cell")).slice(0, 6),
    ],
    seeded,
  );
  // Four saved results: B2 has played once, with Vivek in singles.
  await p.goto(base + "/standings.html#singles-days");
  const b2 = p.locator('[data-team="B2"]');
  assert.match(await b2.innerText(), /5 singles days to go\s+7 matches left/);
  assert.match(await b2.innerText(), /Vivekvardhan Mereddy\s+1 of 2/);
  assert.equal(await p.locator(".singles-team").count(), 18);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390);
  // B4: 6-8, 6-6 and 4-5 in games. Both deciding tiebreaks count as none.
  await p.goto(base + "/standings.html");
  const row = p.locator("tr", { has: p.locator(".team-cell", { hasText: /^B4/ }) });
  assert.equal(await row.locator('[data-label="Game +/-"]').innerText(), "-3");
  assert.deepEqual(errors, []);
  console.log("Roster entry and server checks passed");
} finally {
  server.kill();
  await browser?.close();
}
