// The installed app: manifest, icons and opening without a connection.
import assert from "node:assert/strict";
import { fixtures } from "../core/schedule.js";
import { scorecards, withSite } from "./site.mjs";

await withSite(async ({ browser, base, api, as }) => {
  await as("ADMIN#2026");
  const [card] = scorecards(fixtures.slice(0, 1));
  assert.equal((await api("POST", "/results", { text: card })).status, 200);

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await phone.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(base + "/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);

  const manifest = await (await phone.request.get(base + "/manifest.webmanifest")).json();
  assert.equal(manifest.display, "standalone");
  for (const { src, sizes } of manifest.icons) {
    const size = await page.evaluate(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image.naturalWidth + "x" + image.naturalHeight;
    }, src);
    assert.equal(size, sizes);
  }
  // Chrome's own list of reasons why a site cannot be installed.
  const devtools = await phone.newCDPSession(page);
  const { installabilityErrors } = await devtools.send("Page.getInstallabilityErrors");
  assert.deepEqual(
    installabilityErrors.map((e) => e.errorId).filter((id) => id !== "in-incognito"),
    [],
  );

  // Online once, then every page opens offline with the last scores.
  await page.goto(base + "/standings.html");
  await page.waitForSelector("#tableA");
  const points = () => page.innerText("#tableA tbody tr:first-child td:last-child");
  const before = await points();
  assert.equal(before, "+3");
  await phone.setOffline(true);
  await page.goto(base + "/schedule.html");
  await page.waitForSelector(".match");
  assert.match(await page.innerText("#connectionStatus"), /last scores saved on this device/);
  await page.goto(base + "/standings.html");
  await page.waitForSelector("#tableA");
  assert.equal(await points(), before);

  // Back online the notice goes away. Sign-in answers are never stored.
  await phone.setOffline(false);
  await page.reload();
  await page.waitForSelector("#tableA");
  assert.equal(await page.locator("#connectionStatus").count(), 0);
  const stored = await page.evaluate(async () => {
    const cache = await caches.open((await caches.keys())[0]);
    return (await cache.keys()).map((r) => new URL(r.url).pathname);
  });
  assert.deepEqual(stored.filter((p) => p.startsWith("/api")), ["/api/season"]);
  console.log("App checks passed");
});
