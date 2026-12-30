import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { unlinkSync } from "node:fs";
const season = "qa-" + randomUUID();
const server = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, PORT: "5188", SEASON: season },
  stdio: ["ignore", "pipe", "inherit"],
});
const base = "http://127.0.0.1:5188/";
let browser;
try {
  await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(() => {
      throw Error("Test server exited");
    }),
  ]);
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
    const done = p.waitForResponse((r) => r.request().method() === "POST");
    await p.click(selector);
    assert.ok((await done).ok());
  };
  assert.deepEqual(await data(), {});
  for (const route of [
    "index",
    "rules",
    "history",
    "standings",
    "teams",
    "scorecard",
    "scoring",
    "playoff-super-six",
    "schedule",
    "schedule-b",
  ]) {
    await goto(route);
    assert.equal(await p.locator("nav a").count(), 9);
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
  await admin("unlockAdminBtn");
  await p.waitForTimeout(200);
  await write("#fees_A1");
  await p.fill("#balls_A1", "3");
  await p.press("#balls_A1", "Tab");
  await p.waitForTimeout(300);
  assert.deepEqual((await data()).TeamData.A1, { balls: 3, fees: true });
  await p.reload();
  await p.waitForFunction(
    () => document.querySelector("#balls_A1")?.value === "3",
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
      await p.selectOption("#entrySection select", "playoff");
      await p.fill("#scoreText", input.replaceAll("A2", "B1"));
      await write("#saveBtn");
    }
  }
  for (const route of ["standings", "playoff-super-six"]) {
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
  const key = Object.keys((await data()).playoff)[0];
  await p.selectOption("#adminMatchSelect", key);
  await p.click("#adminLoadBtn");
  const record = JSON.parse(await p.inputValue("#adminJson"));
  await p.fill("#adminJson", JSON.stringify({ ...record, g1: 25 }));
  await write("#adminSaveBtn");
  assert.equal((await data()).playoff[key].g1, 25);
  assert.equal((await data()).playoff[key].t1Tier, "GOAT");
  await goto("playoff-super-six");
  await p.waitForFunction(
    () =>
      document.querySelector("tbody tr td:nth-child(3)")?.textContent.trim() ===
      "1",
  );
  await goto("history");
  await admin("adminUnlockBtn");
  await p.selectOption("#adminMatchSelect", key);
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
