/* eslint-disable */
/**
 * ARUS (TikTok Recreate) — visual capture script.
 * Produces docs/screens/*.png on the built app served at BASE_URL (default http://localhost:3500).
 *
 *   NODE_PATH="$HOME/.claude/skills/playwright-skill/node_modules" node scripts/capture-arus.cjs
 */
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");

const BASE = process.env.BASE_URL || "http://localhost:3500";
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "docs/screens");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARGS = ["--autoplay-policy=no-user-gesture-required"];

fs.mkdirSync(OUT, { recursive: true });
const issues = [];

function track(page, label) {
  page.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("THREE.Clock")) issues.push(`[${label}] console: ${m.text()}`);
  });
  page.on("pageerror", (e) => issues.push(`[${label}] pageerror: ${e.message}`));
}

async function shot(page, name, options = {}) {
  await page.screenshot({ path: path.join(OUT, name), ...options });
  console.log("  ✓", name);
}

async function scrollTo(page, selector, offset = 78) {
  await page.evaluate(
    ({ selector: sel, offset: off }) => {
      const el = document.querySelector(sel);
      if (!el) throw new Error(`Missing ${sel}`);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - off, behavior: "instant" });
    },
    { selector, offset },
  );
  await page.waitForTimeout(550);
}

async function waitPlaying(page) {
  await page.waitForFunction(
    () => {
      const v = document.querySelector('[data-testid="th-video"]');
      return v && !v.paused && v.currentTime > 0.15;
    },
    null,
    { timeout: 8000 },
  );
}

(async () => {
  const browser = await chromium.launch({ headless: false, executablePath: CHROME, args: ARGS });

  /* ----------------------------- Desktop ----------------------------- */
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  track(page, "desktop");

  console.log("Desktop captures…");
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(520);
  await shot(page, "00-preloader.png");
  await page.waitForSelector('[data-testid="onboarding"]', { timeout: 9000 });
  await page.waitForFunction(() => !document.querySelector(".arus-preloader"), null, { timeout: 5000 });
  await page.waitForTimeout(350);
  await shot(page, "01-onboarding.png");

  // Personalise: Alam + Kuliner → Santai → start.
  await page.click('[data-testid="onboarding-interest-Alam"]');
  await page.click('[data-testid="onboarding-interest-Kuliner"]');
  await page.click('[data-testid="onboarding-next"]');
  await page.waitForSelector('[data-testid="onboarding-mode-santai"]');
  await page.click('[data-testid="onboarding-mode-santai"]');
  await page.click('[data-testid="onboarding-next"]');
  await page.waitForSelector('[data-testid="onboarding-start"]');
  await page.click('[data-testid="onboarding-start"]');
  await page.waitForSelector('[data-testid="onboarding"]', { state: "detached" });
  await waitPlaying(page);
  await page.waitForTimeout(450);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(650);
  await shot(page, "02-hero.png");

  await scrollTo(page, "#tonton");
  await waitPlaying(page);
  await page.waitForTimeout(300);
  await shot(page, "03-tonton.png");
  await page.setViewportSize({ width: 1440, height: 1180 });
  await page.waitForTimeout(500);
  await page.locator("#tonton").screenshot({ path: path.join(OUT, "04-tonton-grid.png") });
  console.log("  ✓ 04-tonton-grid.png");
  await page.setViewportSize({ width: 1440, height: 900 });
  await scrollTo(page, "#tonton");
  await page.waitForTimeout(450);

  // Comments panel with a freshly added comment.
  await page.click('[data-testid="th-comment"]');
  await page.waitForSelector('[data-testid="th-comments"]');
  await page.fill('[aria-label="Tulis komentar"]', "Penjelasannya jujur banget, lanjut terus!");
  await page.click('[aria-label="Kirim komentar"]');
  await page.waitForTimeout(500);
  await scrollTo(page, "#tonton");
  await page.waitForTimeout(250);
  await shot(page, "05-komentar.png");

  // Healthy break.
  for (let i = 0; i < 6; i += 1) {
    await page.click('[data-testid="th-next"]');
    await page.waitForTimeout(300);
    if ((await page.locator('[data-testid="break-modal"]').count()) > 0) break;
  }
  await page.waitForSelector('[data-testid="break-modal"]');
  await page.evaluate(() => window.scrollTo({ top: Math.max(0, window.scrollY - 130), behavior: "instant" }));
  await page.waitForTimeout(400);
  await shot(page, "06-jeda-modal.png");
  await page.click('[data-testid="break-take"]');
  await page.waitForSelector('[data-testid="th-break"]');
  await page.waitForTimeout(350);
  await shot(page, "07-jeda-overlay.png");
  await page.click('[data-testid="break-resume"]');
  await page.waitForTimeout(600);
  await waitPlaying(page);
  if ((await page.locator('[aria-label="Jeda Sebentar"]').getAttribute("aria-checked")) === "true") {
    await page.click('[aria-label="Jeda Sebentar"]');
    await page.waitForTimeout(200);
  }

  // Share sheet.
  await scrollTo(page, "#tonton");
  await page.waitForTimeout(2800);
  await page.click('[data-testid="th-share"]');
  await page.waitForSelector('[data-testid="share-modal"]');
  await page.waitForTimeout(350);
  await shot(page, "08-share.png");
  await page.click('[aria-label="Tutup dialog bagikan"]');
  await page.waitForSelector('[data-testid="share-modal"]', { state: "detached" });

  // Create Studio with a demo clip & caption.
  await scrollTo(page, "#tantangan");
  await page.waitForTimeout(250);
  await shot(page, "10-tantangan.png");
  await page.click('[data-testid="challenge-join"]');
  await page.waitForSelector('[data-testid="create-modal"]');
  await page.click('[data-testid="create-clip-v4"]');
  await page.waitForSelector('[data-testid="create-preview-video"]');
  await page.waitForTimeout(500);
  await page.fill('[data-testid="create-caption"]', "Senja di pantai sore, pulang bawa cerita. #pantai");
  await page.click('[aria-label="Tag saran #fyp"]');
  await page.click('[aria-label="Kategori video Alam"]');
  await page.waitForTimeout(400);
  await shot(page, "09-create.png");
  await page.getByRole("button", { name: "Batal" }).click();
  await page.waitForSelector('[data-testid="create-modal"]', { state: "detached" });

  // Discover.
  await scrollTo(page, "#jelajah");
  await page.waitForTimeout(300);
  await shot(page, "11-jelajah.png");
  await page.fill("#arus-search", "kopi");
  await page.waitForTimeout(650);
  await shot(page, "12-jelajah-search.png");
  await page.click(".disc-reset").catch(() => {});

  // Creators & sheet.
  await scrollTo(page, "#kreator");
  await page.waitForTimeout(300);
  await shot(page, "13-kreator.png");
  await page.locator(".creator-card-open").first().click();
  await page.waitForSelector('[data-testid="creator-sheet"]');
  await page.waitForTimeout(500);
  await shot(page, "14-creator-sheet.png");
  await page.click('[aria-label="Tutup profil kreator"]');
  await page.waitForSelector('[data-testid="creator-sheet"]', { state: "detached" });

  // How it works.
  await scrollTo(page, "#cara-kerja");
  await page.waitForTimeout(300);
  await shot(page, "15-cara-kerja.png");
  await scrollTo(page, ".how-lower");
  await page.waitForTimeout(350);
  await shot(page, "16-cara-kerja-bawah.png");

  // Growth.
  await scrollTo(page, "#pertumbuhan");
  await page.waitForTimeout(300);
  await shot(page, "17-pertumbuhan.png");
  await scrollTo(page, ".growth-lab");
  await page.waitForTimeout(350);
  await shot(page, "18-pertumbuhan-lab.png");

  // Footer.
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(550);
  await shot(page, "19-footer.png");

  // Share landing.
  const landing = await ctx.newPage();
  track(landing, "landing");
  await landing.goto(`${BASE}/v/v1`, { waitUntil: "domcontentloaded" });
  await landing.waitForSelector(".share-page-player video");
  await landing.waitForTimeout(1300);
  await shot(landing, "20-share-landing.png");
  await landing.close();
  await ctx.close();

  /* ----------------------------- Mobile ------------------------------ */
  console.log("Mobile captures…");
  const mctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const mobile = await mctx.newPage();
  track(mobile, "mobile");
  await mobile.goto(BASE, { waitUntil: "domcontentloaded" });
  await mobile.waitForSelector('[data-testid="onboarding"]', { timeout: 9000 });
  await mobile.waitForFunction(() => !document.querySelector(".arus-preloader"), null, { timeout: 5000 });
  await mobile.waitForTimeout(300);
  await shot(mobile, "21-mobile-onboarding.png");
  await mobile.click('[data-testid="onboarding-skip"]');
  await mobile.waitForSelector('[data-testid="onboarding"]', { state: "detached" });
  await mobile.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await mobile.waitForTimeout(700);
  await shot(mobile, "22-mobile-hero.png");

  await mobile.click(".arus-nav-burger");
  await mobile.waitForSelector(".arus-mobile-menu");
  await mobile.waitForTimeout(300);
  await shot(mobile, "23-mobile-menu.png");
  await mobile.locator(".arus-mobile-menu .arus-mobile-link").filter({ hasText: /^Jelajah$/ }).click();
  await mobile.waitForTimeout(850);
  await shot(mobile, "24-mobile-jelajah.png");

  await scrollTo(mobile, "#tonton");
  await waitPlaying(mobile).catch(() => {});
  await mobile.waitForTimeout(500);
  await shot(mobile, "25-mobile-tonton.png");

  await scrollTo(mobile, "#tantangan");
  await mobile.waitForTimeout(350);
  await shot(mobile, "26-mobile-tantangan.png");

  await scrollTo(mobile, ".growth-lab");
  await mobile.waitForTimeout(400);
  await shot(mobile, "27-mobile-pertumbuhan.png");

  await mctx.close();
  await browser.close();

  const files = fs.readdirSync(OUT).filter((f) => f.endsWith(".png")).sort();
  const bytes = files.reduce((sum, f) => sum + fs.statSync(path.join(OUT, f)).size, 0);
  console.log(`\nCaptured ${files.length} PNGs (${(bytes / 1024 / 1024).toFixed(1)} MB) into ${OUT}`);
  if (issues.length) {
    console.log(`Console issues (${issues.length}):`);
    for (const issue of issues) console.log("  -", issue);
    process.exitCode = 1;
  } else {
    console.log("No console errors or page errors during capture.");
  }
})();

async function chapterShot(page, name) {
  await page.waitForTimeout(200);
  await shot(page, name);
}
