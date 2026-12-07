import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const base = new URL(process.env.TEST_BASE_URL || "http://localhost:3000");
const output = process.env.PHOTO_TEST_OUTPUT || "public/tmp/header-photo-review";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH,
});

try {
  for (const [width, height] of [[320, 740], [390, 844], [768, 900], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 761 });
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort(),
    );
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));

    async function visit(path) {
      assert.equal((await page.goto(new URL(path, base).href)).status(), 200);
      await page.evaluate(() => document.fonts.ready);
    }

    async function scroll(y, hidden) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await page.waitForFunction((isHidden) => {
        const bar = document.querySelector(".topbar");
        return isHidden ? bar.getBoundingClientRect().bottom <= 0 : bar.getBoundingClientRect().bottom > 40;
      }, hidden);
    }

    await visit("/");
    const art = page.locator(".hero-art");
    const motion = await art.evaluate(async (img) => {
      await img.decode();
      const animation = img.getAnimations().find((item) => item.animationName === "hero-glide");
      if (!animation) return null;
      animation.pause();
      animation.currentTime = 0;
      const start = getComputedStyle(img).transform;
      animation.currentTime = 1500;
      const middle = getComputedStyle(img).transform;
      return { start, middle, iterations: animation.effect.getTiming().iterations };
    });
    assert.ok(motion && motion.start !== motion.middle && motion.iterations === 1);
    assert.equal(await page.locator(".hero-copy").evaluate((copy) => getComputedStyle(copy).opacity), "1");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    await page.locator(".editorial-hero").screenshot({ path: `${output}/hero-${width}.png` });

    await scroll(750, true);
    await scroll(930, true);
    await scroll(640, false);
    const logo = page.locator(".topbar .brand");
    if (width <= 1100) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.locator("#mobile-nav").waitFor();
    }
    if (width < 761) await logo.tap();
    else await logo.click();
    await page.waitForFunction(() => window.scrollY === 0);
    assert.equal(new URL(page.url()).pathname, "/");
    assert.equal(await page.locator("#mobile-nav").isVisible(), false);

    const thumbnail = page.getByRole("button", { name: "View Res / Rei eyewear close-up" });
    await thumbnail.click();
    const modal = page.getByRole("dialog", { name: "Res / Rei eyewear close-up" });
    await modal.locator("img").evaluate((img) => img.decode());
    await modal.getByRole("button", { name: "Zoom in" }).click();
    assert.ok(await modal.locator(".frame-detail-view").evaluate((view) =>
      view.scrollWidth > view.clientWidth && view.scrollHeight > view.clientHeight,
    ));
    if (width === 390 || width === 1440)
      await modal.screenshot({ path: `${output}/eyewear-detail-${width}.png` });
    await page.keyboard.press("Escape");
    await modal.waitFor({ state: "hidden" });
    assert.ok(await thumbnail.evaluate((button) => document.activeElement === button));
    await thumbnail.click();
    await modal.getByRole("button", { name: "Zoom in" }).waitFor();
    await modal.getByRole("button", { name: "Close photo" }).click();
    await modal.waitFor({ state: "hidden" });

    await visit("/services/");
    await scroll(500, true);
    await scroll(250, false);
    await logo.press("Enter");
    await page.waitForURL(new URL("/", base).href);
    await page.waitForFunction(() => window.scrollY === 0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit("/");
    assert.equal(await art.evaluate((img) => getComputedStyle(img).animationName), "none");
    assert.deepEqual(errors, []);
    console.log(`PASS ${width}px: hero movement and reduced motion, scroll-up menu, logo home/top, close-up and zoom`);
    await context.close();
  }
} finally {
  await browser.close();
}
