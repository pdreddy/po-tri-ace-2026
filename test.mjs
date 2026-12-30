import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { unlinkSync } from "node:fs";
const season = "qa-" + randomUUID();
const server = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, PORT: "0", TRIACE_FIREBASE: "0", SEASON: season },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  const [startup] = await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Test server exited");
    }),
  ]);
  const base =
    startup.toString().match(/http:\/\/127[.]0[.]0[.]1:\d+/)[0] + "/";
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const p = await browser.newPage();
  const errors = [];
  p.setDefaultTimeout(4000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", async (d) => {
    console.log(d.message().slice(0, 60));
    await d.accept();
  });
  const goto = async (route) => {
    await p.goto(base + route + ".html");
    await p.waitForSelector("main");
  };
  const data = async () =>
    await (await p.request.get(base + "api/" + season)).json();
  const admin = async (button) => {
    await p.fill("#adminAccessCode", "ADMIN#2026");
    await p.click("#" + button);
  };
  const write = async (selector) => {
    const done = p.waitForResponse((r) => r.request().method() === "POST" && r.url().endsWith(season),
    );
    await p.click(selector);
    assert.ok((await done).ok());
    if (selector === "#saveBtn")
      await p.waitForFunction(
        () => document.querySelector("#scoreText").value === "",
      );
  };
  assert.deepEqual(await data(), {});
  await p.goto(base + "playoff-super-six.html");
  await p.waitForURL("**/standings.html");
  for (const route of [
    "index",
    "rules",
    "history",
    "standings",
    "teams",
    "scorecard",
    "scoring",
    "schedule",
    "schedule-b",
  ]) {
    await goto(route);
    assert.equal(await p.locator("#siteNav a").count(), 8);
    const words = await p.locator("body").innerText();
    assert.doesNotMatch(words, /super six/i);
    if (route === "rules") {
      const tiers = await p.locator(".tier").allInnerTexts();
      const flat = tiers.map((t) => t.replace(/\s+/g, " "));
      // First round, then each group winner meets a first-round winner.
      assert.match(flat[0], /Match 1 A 3rd B 2nd Match 2 A 2nd B 3rd/);
      assert.match(flat[0], /Semi 1 A 1st Winner M1 Semi 2 B 1st Winner M2/);
      assert.match(flat[1], /Match 1 A 6th B 5th Match 2 A 5th B 6th/);
      assert.match(flat[1], /Semi 1 A 4th Winner M1 Semi 2 B 4th Winner M2/);
    }
    if (route.startsWith("schedule")) {
      await p.fill("input[name=password]", "ADMIN#2026");
      await p.click("form button");
      await write(".match-status button");
      await p.reload();
      await p.selectOption("#statusFilter", "completed");
      await p.waitForSelector(".match-status .completed");
      assert.equal(await p.locator(".match-item").count(), 1);
    }
  }
  await goto("teams");
  const editable = () =>
    p.locator("[id^=balls_]:is(input), [id^=fees_]:is(button)").count();
  assert.equal(await editable(), 0); // Read-only until unlocked.
  await admin("unlockAdminBtn");
  await p.waitForSelector("input#balls_B9");
  assert.equal(await editable(), 36);
  await p.click("#lockAdminBtn");
  assert.equal(await editable(), 0);
  await p.fill("#adminAccessCode", "A1#");
  await p.click("#unlockAdminBtn");
  await p.waitForSelector("input#balls_A1");
  assert.equal(await editable(), 2); // Only the captain's own row.
  await write("#fees_A1");
  await p.fill("#balls_A1", "3");
  await p.press("#balls_A1", "Tab");
  await p.waitForTimeout(300);
  assert.deepEqual((await data()).TeamData.A1, { balls: 3, fees: true });
  await p.reload();
  await p.waitForFunction(
    () => document.querySelector("#balls_A1")?.textContent === "3",
  );
  for (const route of ["scorecard", "scoring"]) {
    await goto(route);
    await p.fill("#passwordInput", "ADMIN#2026");
    await p.click("#unlockBtn");
    const input = await p.getAttribute("#scoreText", "placeholder");
    await p.fill("#scoreText", input);
    await write("#saveBtn");
    if (route === "scorecard") {
      await write(".undo-btn");
      assert.equal(Object.keys((await data()).regular || {}).length, 0);
    } else {
      assert.equal(await p.locator("#entrySection select").count(), 0);
      await p.fill(
        "#scoreText",
        input.replaceAll("A1", "B1").replaceAll("A2", "B2"),
      );
      await write("#saveBtn");
    }
  }
  for (const route of ["standings"]) {
    await goto(route);
    await p.waitForFunction(
      () =>
        document
          .querySelector("tbody tr td:nth-child(3)")
          ?.textContent.trim() === "1",
    );
  }
  await goto("history");
  await p.waitForFunction(
    () => document.querySelectorAll("#historyBody tr").length === 2,
  );
  await admin("adminUnlockBtn");
  const key = Object.keys((await data()).regular)[0];
  await p.selectOption("#adminMatchSelect", key);
  await p.click("#adminLoadBtn");
  const record = JSON.parse(await p.inputValue("#adminJson"));
  await p.fill("#adminJson", JSON.stringify({ ...record, g1: 25 }));
  await write("#adminSaveBtn");
  assert.equal((await data()).regular[key].g1, 25);
  await write("#adminDeleteBtn");
  assert.equal((await data()).playoff, undefined);
  assert.equal(Object.keys((await data()).regular).length, 1);
  await p.setViewportSize({ width: 390, height: 844 });
  await goto("index");
  await p.click("#menuBtn");
  await p.click('nav a[href="rules.html"]');
  await p.waitForURL("**/rules.html");
  assert.deepEqual(errors, []);
  console.log("Tournament checks passed");
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    server.kill();
    await once(server, "exit");
  }
  try {
    unlinkSync("data/" + season + ".sqlite");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
}
