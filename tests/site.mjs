// Starts an empty practice site and a browser for the tests in this folder.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";
import { names } from "../core/teams.js";

export async function withSite(run) {
  const server = spawn(process.execPath, ["server/index.js"], {
    env: { ...process.env, PORT: "0", NODE_ENV: "test", TRIACE_FIREBASE: "0", K_SERVICE: "" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  let browser;
  try {
    const [log] = await once(server.stdout, "data");
    const base = log.toString().match(/http:\/\/127[.]0[.]0[.]1:\d+/)[0];
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block", // Only the app test uses it.
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // api signs in on its own, apart from the page.
    const { request } = await browser.newContext();
    const api = async (method, path, data) => {
      const res = await request.fetch(base + "/api" + path, {
        method,
        headers: { origin: base },
        ...(data && { data }),
      });
      const text = await res.text();
      return { status: res.status(), text, body: res.ok() && text ? JSON.parse(text) : null };
    };
    const as = async (code) =>
      assert.equal((await api("POST", "/session", { code })).status, 200);
    const open = async (name) => {
      await page.goto(base + "/" + name);
      await page.waitForSelector("main h1");
    };
    const signIn = async (code) => {
      await page.click("#account");
      if (await page.locator("dialog[open] .quiet").count()) {
        await page.click("dialog[open] .quiet");
        await page.waitForSelector("dialog[open]", { state: "detached" });
        await page.click("#account");
      }
      await page.fill("dialog[open] input", code);
      await page.press("dialog[open] input", "Enter");
      await page.waitForSelector("dialog[open]", { state: "detached" });
    };
    const fits = async () =>
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        0,
      );
    await run({ browser, page, base, api, as, open, signIn, fits });
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server.kill();
  }
}
// Scorecards where singles rotate and the lower-numbered team wins 3-0.
export function scorecards(list) {
  const turns = {};
  return list.map(({ home, away }) => {
    const [x, y] = [home, away].map((id) => {
      const n = (turns[id] = (turns[id] ?? -1) + 1);
      const [single, a, b] = [0, 1, 2].map((i) => names(id)[(n + i) % 3]);
      return { D1: single + "/" + a, D2: a + "/" + b, S1: single };
    });
    const score = (s) => (home < away ? s : s.split("-").reverse().join("-"));
    return [
      home + " vs " + away,
      `D1: ${x.D1} vs ${y.D1}: ${score("4-1")},${score("4-1")}`,
      `D2: ${x.D2} vs ${y.D2}: ${score("4-1")},${score("4-1")}`,
      `S1: ${x.S1} vs ${y.S1}: ${score("8-3")}`,
    ].join("\n");
  });
}
