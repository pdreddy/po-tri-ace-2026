import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    serviceWorkers: "block",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4500);
  let role = "B2";
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.host === "identitytoolkit.googleapis.com") {
      const user = {
        localId: "id",
        email: "demo@example.com",
        emailVerified: true,
      };
      if (url.pathname.endsWith("signInWithEmailLink"))
        return route.fulfill({
          json: {
            ...user,
            idToken: "mock",
            refreshToken: "test",
            expiresIn: "3600",
          },
          headers: { "access-control-allow-origin": "*" },
        });
      return route.fulfill({
        json: { users: [user] },
        headers: { "access-control-allow-origin": "*" },
      });
    }
    if (url.host !== "triace.test") return route.abort();
    if (url.pathname.startsWith("/api/"))
      return route.fulfill({
        json: url.pathname === "/api/session" ? { role } : {},
      });
    const file = ["/app.js", "/styles.css", "/triace-logo.png"].includes(
      url.pathname,
    )
      ? url.pathname
      : "/index.html";
    return route.fulfill({ path: "dist" + file });
  });
  const site = "https://triace.test";
  for (const path of [
    "/",
    "/schedule",
    "/schedule-b.html",
    "/standings",
    "/history.html",
    "/teams",
    "/rules.html",
    "/playoffs.html",
    "/scoring",
  ]) {
    await page.goto(site + path);
    await page.waitForSelector(".web-login");
    assert.equal(
      await page.locator("input[type=password]:visible").count(),
      0,
      path,
    );
  }
  await page.getByLabel("Email address").fill("demo@example.com");
  await page.getByText("Email me a link").click();
  await page.waitForSelector("text=Check your inbox");
  await page.goto(site + "/scoring.html?mode=signIn&oobCode=fake&apiKey=fake");
  await page.waitForSelector("#scoreText");
  assert.equal(await page.textContent("#teamBadge"), "B2");
  assert.equal(await page.locator("text=Bulk Entry · Admin").count(), 0);
  role = "ADMIN";
  await page.reload();
  await page.getByText("Bulk Entry · Admin").click();
  await page.getByText("Load saved scores").click();
  await page.waitForSelector(".bulk textarea");
  assert.deepEqual(errors, []);
  console.log("Hosted mobile routes, mocked email link and roles passed");
} finally {
  await browser.close();
}
