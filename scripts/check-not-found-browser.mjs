import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const base = new URL(process.env.TEST_BASE_URL || "http://localhost:3000");
const output = process.env.NOT_FOUND_TEST_OUTPUT || "public/tmp/not-found-review";
await mkdir(output, { recursive: true });

const missing = [
  "/not-a-real-page-should-404/",
  "/missing-section/no-such-page/",
  "/blog/page/99/",
];
const destinations = [
  ["Back to homepage", "/"],
  ["Browse optical services", "/services/"],
  ["Search the site", "/search/"],
];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });

try {
  for (const [width, height] of [[320, 740], [390, 844], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort(),
    );
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    for (const path of missing) {
      const url = new URL(path, base).href;
      assert.equal((await page.goto(url)).status(), 404, path);
      assert.equal(page.url(), url, "Missing URL was not redirected");
      assert.equal(await page.title(), "Page not found | Optometric Cafe");
      assert.equal(await page.getByRole("main").getByRole("heading", { name: "Page not found", level: 1 }).count(), 1);
      assert.ok(await page.locator('meta[name="robots"]').evaluateAll((tags) =>
        tags.some((tag) => tag.content.includes("noindex")),
      ));
      assert.equal(await page.locator('link[rel="canonical"]').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      const recoveryNav = page.getByRole("navigation", { name: "Find your way back" });
      for (const [name, path] of destinations) {
        const link = recoveryNav.getByRole("link", { name, exact: true });
        assert.ok(await link.isVisible(), name);
        assert.equal(await link.getAttribute("href"), path);
      }
      const art = page.getByRole("img", { name: "Eyeglasses with one amber lens lifted out of its frame" });
      assert.ok(await art.isVisible());
      const source = await art.evaluate(async (img) => {
        await img.decode();
        return { url: img.currentSrc, width: img.naturalWidth };
      });
      const artUrl = new URL(source.url);
      assert.equal(artUrl.origin, base.origin);
      assert.equal(artUrl.pathname, "/images/optical-404.svg");
      assert.ok([...artUrl.searchParams.keys()].every((key) => key === "dpl"));
      assert.equal(source.width, 520);
      if (width <= 760) {
        const artBox = await art.boundingBox();
        const linksBox = await recoveryNav.boundingBox();
        assert.ok(artBox.y >= linksBox.y + linksBox.height, "Recovery links precede the illustration on mobile");
      }
    }

    await page.screenshot({ path: `${output}/404-${width}.png` });
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    assert.ok(await skip.evaluate((link) => document.activeElement === link));
    await page.keyboard.press("Enter");
    await page.waitForURL("**/#main-content");
    const services = page.getByRole("navigation", { name: "Find your way back" })
      .getByRole("link", { name: "Browse optical services" });
    await services.press("Enter");
    await page.waitForURL(new URL("/services/", base).href);
    await page.getByRole("heading", { name: /optical services/i, level: 1 }).waitFor();
    assert.deepEqual(errors, []);

    for (const path of ["/", "/services/", "/search/", "/blog/page/2/"]) {
      assert.equal((await context.request.get(new URL(path, base).href)).status(), 200, path);
    }
    const alias = await context.request.get(new URL("/reviews/", base).href, { maxRedirects: 0 });
    assert.equal(alias.status(), 301);
    assert.equal(new URL(alias.headers().location, base).pathname, "/featured-reviews/");
    for (const path of ["/.env", "/wp-admin/", "/private-exports/"]) {
      const response = await context.request.head(new URL(path, base).href, { maxRedirects: 0 });
      assert.ok([403, 404].includes(response.status()), `${path}: ${response.status()}`);
    }
    console.log(`PASS ${width}px: three real branded 404s, local optical illustration, recovery links, keyboard access, valid routes and 301 preserved`);
    await context.close();
  }
} finally {
  await browser.close();
}
