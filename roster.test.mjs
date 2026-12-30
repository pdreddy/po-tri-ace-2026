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
  assert.deepEqual(errors, []);
  console.log("Roster entry and server checks passed");
} finally {
  server.kill();
  await browser?.close();
}
