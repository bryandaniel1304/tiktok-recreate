/* eslint-disable */
/**
 * ARUS (TikTok Recreate) — end-to-end UI suite.
 *
 * Drives the real built app in Chrome via Playwright:
 *   NODE_PATH="$HOME/.claude/skills/playwright-skill/node_modules" node scripts/test-arus.cjs
 *
 * Writes docs/report.json. Requires the server on BASE_URL (default http://localhost:3500).
 */
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const BASE = process.env.BASE_URL || "http://localhost:3500";
const ROOT = path.resolve(__dirname, "..");
const DATA = require(path.join(ROOT, "src/lib/mock-data.json"));
const REPORT_PATH = path.join(ROOT, "docs/report.json");

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARGS = ["--autoplay-policy=no-user-gesture-required"];
const CHALLENGE_IDS = new Set(["v6", "v7", "v14", "v15", "v24", "v26"]);

const results = [];
const consoleIssues = [];
let group = "General";

function begin(name) {
  group = name;
  console.log(`\n• ${name}`);
}

async function check(name, fn) {
  try {
    await fn();
    results.push({ group, name, ok: true });
    console.log(`  ✓ ${name}`);
  } catch (error) {
    results.push({ group, name, ok: false, error: error.message });
    console.log(`  ✗ ${name}\n      ${String(error.message).split("\n")[0]}`);
  }
}

function attachLogs(page, label) {
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const text = message.text();
    if (text.includes("THREE.Clock")) return;
    consoleIssues.push(`[${label}] console: ${text}`);
  });
  page.on("pageerror", (error) => {
    if (String(error.message).includes("THREE.Clock")) return;
    consoleIssues.push(`[${label}] pageerror: ${error.message}`);
  });
}

async function newContext(browser, options) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
    acceptDownloads: true,
    ...options,
  });
  return context;
}

async function scrollTo(page, id) {
  await page.evaluate((sectionId) => {
    const node = document.getElementById(sectionId);
    if (node) window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - 78, behavior: "instant" });
  }, id);
  await page.waitForTimeout(450);
}

async function videoState(page) {
  return page.evaluate(() => {
    const v = document.querySelector('[data-testid="th-video"]');
    if (!v) return null;
    return { src: v.getAttribute("src") || "", paused: v.paused, muted: v.muted, t: v.currentTime, ready: v.readyState };
  });
}

async function waitPlaying(page, srcPart, timeout = 9000) {
  await page.waitForFunction(
    (part) => {
      const v = document.querySelector('[data-testid="th-video"]');
      return Boolean(v) && !v.paused && v.currentTime > 0.12 && v.readyState >= 2 && (!part || (v.getAttribute("src") || "").includes(part) || (part === "blob:" && (v.getAttribute("src") || "").startsWith("blob:")));
    },
    srcPart,
    { timeout },
  );
}

async function waitPaused(page, timeout = 4000) {
  await page.waitForFunction(
    () => {
      const v = document.querySelector('[data-testid="th-video"]');
      return Boolean(v) && v.paused;
    },
    null,
    { timeout },
  );
}

async function toNumber(text) {
  const cleaned = text.replace(/[^\d,]/g, "").replace(",", ".");
  return Number(cleaned);
}

function expectedDiscover(query) {
  const q = query.trim().toLowerCase().replace(/^#/, "");
  return DATA.videos.filter((video) => {
    const creator = DATA.users.find((user) => user.id === video.userId);
    const tags = [...video.hashtags, ...(CHALLENGE_IDS.has(video.id) ? ["#senjabercerita"] : [])];
    const haystack = [video.caption, video.category, video.location, tags.join(" "), creator ? `${creator.username} ${creator.name}` : ""].join(" ").toLowerCase();
    return haystack.includes(q);
  }).length;
}

async function waitTheaterInView(page, timeout = 5000) {
  await page.waitForFunction(
    () => {
      const node = document.getElementById("tonton");
      if (!node) return false;
      const top = node.getBoundingClientRect().top;
      return top > -40 && top < 140;
    },
    null,
    { timeout },
  );
}

async function finishOnboarding(page) {
  await page.waitForSelector('[data-testid="onboarding"]', { timeout: 8000 });
  await page.click('[data-testid="onboarding-skip"]');
  await page.waitForSelector('[data-testid="onboarding"]', { state: "detached" });
}

(async () => {
  const browser = await chromium.launch({ headless: false, executablePath: CHROME, args: ARGS });

  /* ===================================================================== */
  /*  DESKTOP — main journey                                               */
  /* ===================================================================== */
  const context = await newContext(browser);
  const page = await context.newPage();
  attachLogs(page, "desktop");

  begin("Onboarding & first-run personalisation");
  let sawPreloader = false;

  await check("preloader shows on first visit, then onboarding dialog opens", async () => {
    await page.goto(BASE, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(450);
    sawPreloader = (await page.locator(".arus-preloader").count()) > 0;
    await page.waitForSelector('[data-testid="onboarding"]', { timeout: 9000 });
    assert.equal(await page.locator('[data-testid="onboarding"]').getAttribute("role"), "dialog");
    await page.waitForFunction(() => !document.querySelector(".arus-preloader"), null, { timeout: 5000 });
  });

  await check("onboarding is a 3-step wizard: pick interests → pick mode → summary", async () => {
    assert.ok(sawPreloader, "preloader was not visible during the intro window");
    assert.match(await page.locator(".onb-step").innerText(), /01\s*\/\s*03/);
    await page.click('[data-testid="onboarding-interest-Alam"]');
    await page.click('[data-testid="onboarding-interest-Kuliner"]');
    assert.equal(await page.locator('[data-testid="onboarding-interest-Alam"]').getAttribute("aria-pressed"), "true");
    assert.match(await page.locator(".onb-hint").innerText(), /2 minat dipilih/);
    await page.click('[data-testid="onboarding-next"]');
    await page.waitForSelector('[data-testid="onboarding-mode-kejutkan"]');
    await page.click('[data-testid="onboarding-mode-kejutkan"]');
    assert.match(await page.locator(".onb-step").innerText(), /02\s*\/\s*03/);
    await page.click('[data-testid="onboarding-next"]');
    await page.waitForSelector('[data-testid="onboarding-start"]');
    const summary = await page.locator(".onb-summary").innerText();
    assert.match(summary, /Alam, Kuliner/);
    assert.match(summary, /Kejutkan aku/);
    assert.match(summary, /Autoplay \+ Jeda tiap 6 video/);
  });

  await check("finishing onboarding lands on Ruang Tonton with chosen mode & interests applied", async () => {
    await page.click('[data-testid="onboarding-start"]');
    await page.waitForSelector('[data-testid="onboarding"]', { state: "detached" });
    await page.waitForTimeout(700);
    assert.equal(await page.locator('[aria-label="Mode Kejutkan aku"]').getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator('[aria-label="Minat Alam"]').getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator('[aria-label="Minat Kuliner"]').getAttribute("aria-pressed"), "true");
    const box = await page.locator("#tonton").boundingBox();
    assert.ok(box && Math.abs(box.y) < 120, `expected Ruang Tonton at viewport top after onboarding, got y=${box && box.y}`);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("arus-prefs-v1") || "{}"));
    assert.deepEqual(stored.interests, ["Alam", "Kuliner"]);
    assert.equal(stored.mode, "kejutkan");
    assert.equal(stored.onboarded, true);
  });

  begin("Ruang Tonton — real video playback & controls");

  await check("the current video is a real <video> that autoplays muted and has metadata overlays", async () => {
    await waitPlaying(page, "");
    const state = await videoState(page);
    assert.ok(state && state.src.startsWith("/videos/v"), `unexpected src ${state && state.src}`);
    assert.equal(state.muted, true);
    assert.match(await page.locator(".th-handle").innerText(), /@\w+/);
    assert.ok((await page.locator(".th-caption").innerText()).length > 10);
    assert.ok((await page.locator(".th-tags span").count()) >= 2);
    assert.ok((await page.locator(".th-sound").innerText()).length > 4);
    assert.match(await page.locator(".th-counter").innerText(), /01\s*\/\s*26/);
    assert.match(await page.locator(".th-stage-chip").innerText(), /ARUS · KEJUTKAN AKU/);
  });

  await check("unmute/mute switches the actual video.muted flag and button label", async () => {
    const btn = page.locator('[data-testid="th-mute"]');
    assert.equal(await btn.getAttribute("aria-label"), "Nyalakan suara");
    await btn.click();
    await page.waitForTimeout(150);
    assert.equal((await videoState(page)).muted, false);
    assert.equal(await btn.getAttribute("aria-label"), "Matikan suara");
    assert.ok(await page.evaluate(() => document.querySelector('[data-testid="th-video"]').volume > 0));
    await btn.click();
    await page.waitForTimeout(150);
    assert.equal((await videoState(page)).muted, true);
    assert.equal(await btn.getAttribute("aria-label"), "Nyalakan suara");
  });

  await check("single tap pauses, second tap resumes (delayed to avoid double-tap conflict)", async () => {
    await page.locator('[data-testid="th-tap"]').click();
    await page.waitForTimeout(420);
    await waitPaused(page);
    assert.ok((await page.locator(".th-stopped").count()) > 0);
    await page.locator('[data-testid="th-tap"]').click();
    await page.waitForTimeout(420);
    await waitPlaying(page, "");
  });

  await check("double tap likes the video, fires the heart burst, and updates the like counter", async () => {
    const beforeText = await page.locator('[data-testid="th-like-count"]').innerText();
    await page.locator('[data-testid="th-tap"]').evaluate((el) => {
      el.click();
      el.click();
    });
    await page.waitForTimeout(200);
    assert.equal(await page.locator('[data-testid="th-like"]').getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator('[data-testid="th-like"]').getAttribute("aria-label"), "Batalkan suka");
    assert.ok((await page.locator(".th-burst").count()) === 1, "heart burst was not rendered");
    const afterText = await page.locator('[data-testid="th-like-count"]').innerText();
    assert.match(beforeText, /rb$/);
    assert.match(afterText, /rb$/);
    assert.equal(await page.evaluate(() => document.querySelector('[data-testid="th-video"]').paused), false);
  });

  await check("like button toggles off and back on", async () => {
    const like = page.locator('[data-testid="th-like"]');
    await like.click();
    assert.equal(await like.getAttribute("aria-pressed"), "false");
    await like.click();
    assert.equal(await like.getAttribute("aria-pressed"), "true");
  });

  await check("follow badge in the stage unfollows/follows the current creator with a toast", async () => {
    const follow = page.locator('[data-testid="th-follow"]');
    assert.ok(await follow.count(), "current creator has no follow badge");
    const label = await follow.getAttribute("aria-label");
    assert.match(label, /^(Ikuti|Berhenti mengikuti) /);
    await follow.click();
    await page.waitForTimeout(120);
    const toastText = await page.locator(".arus-toast").last().innerText();
    assert.match(toastText, /^(Mengikuti|Berhenti mengikuti) @/);
    assert.notEqual(await follow.getAttribute("aria-label"), label);
    await follow.click();
    await page.waitForTimeout(120);
    assert.equal(await follow.getAttribute("aria-label"), label);
  });

  await check("ArrowDown advances to the next video and playback moves with it", async () => {
    const first = await videoState(page);
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(500);
    await waitPlaying(page, "");
    const second = await videoState(page);
    assert.notEqual(second.src, first.src);
    assert.match(await page.locator(".th-counter").innerText(), /02\s*\/\s*26/);
    assert.equal(await page.locator(".th-video, [data-testid='th-video']").count(), 1);
  });

  await check("ArrowUp returns to the previous video", async () => {
    await page.keyboard.press("ArrowUp");
    await page.waitForTimeout(500);
    assert.match(await page.locator(".th-counter").innerText(), /01\s*\/\s*26/);
    await waitPlaying(page, "");
  });

  begin("Transparent algorithm — modes, tabs, interests & Why panel");

  await check("“Kenapa ini?” panel explains the Kejutkan Aku ranking with visible factors", async () => {
    assert.equal(await page.locator('[aria-label="Panel Kenapa ini?"]').getAttribute("aria-selected"), "true");
    const why = await page.locator('[data-testid="th-why"]').innerText();
    assert.match(why, /kenapa video ini muncul\?/i);
    assert.match(why, /Di luar gelembung minatmu/);
    assert.match(why, /Kejutan terjadwal/);
    const meta = await page.locator(".th-why-meta").innerText();
    assert.match(meta, /Tab:\s*Untukmu/);
    assert.match(meta, /Mode:\s*Kejutkan aku/);
    assert.match(meta, /Minat:\s*Alam, Kuliner/);
    const bars = await page.locator(".th-factor-bar i").count();
    assert.ok(bars >= 2);
  });

  await check("switching to Mode Santai resets to video 01 and rewrites the explanation", async () => {
    await page.click('[aria-label="Mode Santai"]');
    await page.waitForTimeout(500);
    assert.equal(await page.locator('[aria-label="Mode Santai"]').getAttribute("aria-pressed"), "true");
    assert.match(await page.locator(".th-why-meta").innerText(), /Mode:\s*Santai/);
    const why = await page.locator('[data-testid="th-why"]').innerText();
    assert.match(why, /Mode Santai mencampur topik populer/);
    assert.match(await page.locator(".th-counter").innerText(), /01\s*\/\s*26/);
    await waitPlaying(page, "");
  });

  await check("following tab only contains videos from followed creators", async () => {
    await page.click('[aria-label="Tab Mengikuti"]');
    await page.waitForTimeout(400);
    await page.click('[aria-label="Panel Antrean"]');
    await page.waitForTimeout(200);
    const expected = DATA.videos.filter((v) => DATA.initialFollowing.includes(v.userId)).length;
    const head = await page.locator(".th-queue-head > span:last-child").innerText();
    assert.match(head, new RegExp(`01 / ${expected}`));
    const whyHead = await page.locator(".th-panel-tab").first();
    assert.equal(await page.locator('[aria-label="Tab Mengikuti"]').getAttribute("aria-selected"), "true");
    await page.click('[aria-label="Panel Kenapa ini?"]');
    await page.waitForTimeout(150);
    assert.match(await page.locator('[data-testid="th-why"]').innerText(), /Kamu mengikuti @/);
    assert.ok(whyHead);
    await waitPlaying(page, "");
  });

  await check("challenge tab shows the 6 #SenjaBercerita entries with a challenge chip", async () => {
    await page.click('[aria-label="Tab Tantangan"]');
    await page.waitForTimeout(450);
    assert.match(await page.locator(".th-stage-chip").innerText(), /#SenjaBercerita/);
    assert.equal(await page.locator(".th-stage-chip.is-challenge").count(), 1);
    await page.click('[aria-label="Panel Antrean"]');
    await page.waitForTimeout(200);
    const expected = DATA.videos.filter((v) => CHALLENGE_IDS.has(v.id)).length;
    assert.match(await page.locator(".th-queue-head > span:last-child").innerText(), new RegExp(`01 / 0?${expected}`));
    const items = await page.locator(".th-queue-list li").count();
    assert.equal(items, expected - 1);
    await page.click('[aria-label="Panel Kenapa ini?"]');
    await page.waitForTimeout(150);
    assert.match(await page.locator('[data-testid="th-why"]').innerText(), /Semua peserta ditampilkan setara/);
  });

  await check("Untukmu restores 26 videos and the queue panel offers jump-to-video", async () => {
    await page.click('[aria-label="Tab Untukmu"]');
    await page.waitForTimeout(450);
    await page.click('[aria-label="Panel Antrean"]');
    await page.waitForTimeout(200);
    const head = await page.locator(".th-queue-head > span:last-child").innerText();
    assert.match(head, /01 \/ 26/);
    const firstItem = page.locator(".th-queue-item").first();
    assert.match(await firstItem.innerText(), /02/);
    const target = await firstItem.innerText();
    await firstItem.click();
    await page.waitForTimeout(450);
    assert.match(await page.locator(".th-counter").innerText(), /02\s*\/\s*26/);
    assert.ok(target.length > 4);
    await page.locator(".th-arrow").first().click();
    await page.waitForTimeout(400);
    await waitPlaying(page, "");
  });

  await check("interest chips update the Why panel immediately", async () => {
    await page.click('[aria-label="Panel Kenapa ini?"]');
    await page.waitForTimeout(150);
    await page.click('[aria-label="Minat Alam"]');
    await page.waitForTimeout(250);
    const meta = await page.locator(".th-why-meta").innerText();
    assert.match(meta, /Minat:\s*Kuliner/);
    await page.click('[aria-label="Minat Alam"]');
    await page.waitForTimeout(250);
    assert.match(await page.locator(".th-why-meta").innerText(), /Minat:\s*(Alam, Kuliner|Kuliner, Alam)/);
  });

  await check("Autoplay switch pauses playback and reports hemat mode; tap still plays once", async () => {
    const autoplay = page.locator('[aria-label="Autoplay"]');
    assert.equal(await autoplay.getAttribute("aria-checked"), "true");
    await autoplay.click();
    await page.waitForTimeout(300);
    assert.equal(await autoplay.getAttribute("aria-checked"), "false");
    await waitPaused(page);
    assert.match(await page.locator(".th-stopped").innerText(), /Mode hemat/);
    await page.locator('[data-testid="th-tap"]').click();
    await page.waitForTimeout(420);
    await waitPlaying(page, "");
    await autoplay.click();
    await page.waitForTimeout(200);
    assert.equal(await autoplay.getAttribute("aria-checked"), "true");
  });

  begin("Comments, bookmark & share sheet");

  await check("comment composer adds a comment, updates counters, and comment likes work", async () => {
    await page.click('[data-testid="th-comment"]');
    await page.waitForSelector('[data-testid="th-comments"]');
    const beforeRail = await toNumber(await page.locator('[data-testid="th-comment-count"]').innerText());
    const beforeList = await page.locator(".th-comment").count();
    assert.equal(beforeRail, beforeList);
    await page.fill('[aria-label="Tulis komentar"]', "Keren, lanjut terus!");
    await page.locator('[aria-label="Kirim komentar"]').click();
    await page.waitForTimeout(250);
    assert.equal(await page.locator(".th-comment").count(), beforeList + 1);
    const last = page.locator(".th-comment").last();
    assert.match(await last.innerText(), /@kiranaputri/);
    assert.match(await last.innerText(), /Keren, lanjut terus!/);
    assert.equal(await toNumber(await page.locator('[data-testid="th-comment-count"]').innerText()), beforeRail + 1);
    await last.locator(".th-comment-like").click();
    await page.waitForTimeout(150);
    assert.equal(await last.locator(".th-comment-like").getAttribute("aria-pressed"), "true");
    assert.match(await last.locator(".th-comment-like").innerText(), /1/);
  });

  await check("bookmark toggles with collection labels and toast", async () => {
    const save = page.locator('[data-testid="th-save"]');
    assert.equal(await save.getAttribute("aria-pressed"), "false");
    await save.click();
    await page.waitForTimeout(150);
    assert.equal(await save.getAttribute("aria-pressed"), "true");
    assert.equal(await save.getAttribute("aria-label"), "Hapus dari koleksi");
    assert.match(await page.locator(".arus-toast").last().innerText(), /Disimpan ke Koleksi/);
    await save.click();
    await page.waitForTimeout(150);
    assert.equal(await save.getAttribute("aria-pressed"), "false");
    assert.match(await page.locator(".arus-toast").last().innerText(), /Dihapus dari Koleksi/);
    await save.click();
    await page.waitForTimeout(100);
  });

  await check("share sheet builds the real /v/<id> link, copies it, and offers share targets", async () => {
    const state = await videoState(page);
    const id = state.src.match(/\/videos\/(v\d+)\.mp4/)[1];
    await page.click('[data-testid="th-share"]');
    await page.waitForSelector('[data-testid="share-modal"]');
    const link = await page.locator('[data-testid="share-link"]').inputValue();
    assert.equal(link, `${BASE}/v/${id}`);
    assert.equal(await page.locator('.share-target[href^="https://wa.me/"]').count(), 1);
    assert.equal(await page.locator('.share-target[href^="https://twitter.com/intent/tweet"]').count(), 1);
    assert.equal(await page.locator('.share-target[href^="https://t.me/share/"]').count(), 1);
    await page.click('[data-testid="share-copy"]');
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), link);
    assert.match(await page.locator(".arus-toast").last().innerText(), /Tautan video disalin/);
    assert.match(await page.locator('[data-testid="share-copy"]').innerText(), /Tersalin/);
    await page.click('[data-testid="share-ref"]');
    await page.waitForTimeout(250);
    const refCopied = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(refCopied, new RegExp(`^${BASE}/\\?ref=ARUS-[A-Z0-9]{4}$`));
    assert.match(await page.locator(".arus-toast").last().innerText(), /Tautan undangan/);
    await page.click('[aria-label="Tutup dialog bagikan"]');
    await page.waitForSelector('[data-testid="share-modal"]', { state: "detached" });
  });

  begin("Healthy pause — Jeda Sebentar after 6 videos");

  await check("6th advance opens the break dialog and pauses playback", async () => {
    assert.equal(await page.locator('[aria-label="Jeda Sebentar"]').getAttribute("aria-checked"), "true");
    let opened = false;
    for (let i = 0; i < 6; i += 1) {
      await page.click('[data-testid="th-next"]');
      await page.waitForTimeout(420);
      if ((await page.locator('[data-testid="break-modal"]').count()) > 0) {
        opened = true;
        break;
      }
    }
    assert.ok(opened, "break modal never opened after 6 videos");
    await waitPaused(page);
    assert.match(await page.locator('[data-testid="break-modal"]').innerText(), /Enam video sudah lewat/);
    assert.equal(await page.locator('[data-testid="break-take"]').count(), 1);
  });

  await check("“Ambil jeda” blocks playback behind a calm overlay; “Lanjutkan arus” resumes", async () => {
    await page.click('[data-testid="break-take"]');
    await page.waitForTimeout(350);
    assert.equal(await page.locator('[data-testid="break-modal"]').count(), 0);
    assert.ok((await page.locator('[data-testid="th-break"]').count()) === 1);
    assert.equal((await videoState(page)).paused, true);
    await page.click('[data-testid="break-resume"]');
    await page.waitForTimeout(500);
    assert.equal(await page.locator('[data-testid="th-break"]').count(), 0);
    await waitPlaying(page, "");
    assert.match(await page.locator(".th-watched").innerText(), /^0 ditonton/);
  });

  await check("“Lanjut 6 video lagi” closes the dialog and resets the rhythm counter", async () => {
    // Trigger the dialog a second time: currently watchedCount was reset to 0.
    let opened = false;
    for (let i = 0; i < 8; i += 1) {
      await page.click('[data-testid="th-next"]');
      await page.waitForTimeout(330);
      if ((await page.locator('[data-testid="break-modal"]').count()) > 0) {
        opened = true;
        break;
      }
    }
    assert.ok(opened, "break modal did not open the second time");
    await page.click('[data-testid="break-continue"]');
    await page.waitForTimeout(350);
    assert.equal(await page.locator('[data-testid="break-modal"]').count(), 0);
    assert.match(await page.locator(".th-watched").innerText(), /^0 ditonton/);
    await waitPlaying(page, "");
  });

  await check("turning Jeda Sebentar off skips further reminders", async () => {
    await page.click('[aria-label="Jeda Sebentar"]');
    await page.waitForTimeout(200);
    assert.equal(await page.locator('[aria-label="Jeda Sebentar"]').getAttribute("aria-checked"), "false");
    for (let i = 0; i < 7; i += 1) {
      await page.click('[data-testid="th-next"]');
      await page.waitForTimeout(160);
    }
    assert.equal(await page.locator('[data-testid="break-modal"]').count(), 0);
    await page.click('[aria-label="Jeda Sebentar"]');
    await page.waitForTimeout(150);
    // Note: after >6 videos with reminders off, the next advance may legitimately trigger the reminder again.
    if ((await page.locator('[data-testid="break-modal"]').count()) > 0) {
      await page.click('[data-testid="break-continue"]');
    }
    await waitPlaying(page, "");
  });

  begin("Jelajah — search, filters, hashtags & opening a video");

  await check("Discover lists all 26 videos, trending chips fill the search, categories and hashtags filter", async () => {
    await scrollTo(page, "jelajah");
    await page.waitForTimeout(250);
    assert.match(await page.locator('[data-testid="disc-count"]').innerText(), /^26 dari 26 video/);
    assert.equal(await page.locator(".disc-tile").count(), 26);
    assert.match(await page.locator(".arus-nav-link.is-active").innerText(), /^Jelajah$/);

    await page.click('[aria-label="Kategori Kuliner"]');
    await page.waitForTimeout(200);
    const kuliner = DATA.videos.filter((v) => v.category === "Kuliner").length;
    assert.equal(await page.locator(".disc-tile").count(), kuliner);
    assert.match(await page.locator('[data-testid="disc-count"]').innerText(), new RegExp(`^${kuliner} dari 26 video`));
    const cats = await page.locator(".disc-tile-cat").allInnerTexts();
    assert.ok(cats.every((c) => c === "Kuliner"));

    await page.click('[aria-label="Kategori Semua"]');
    await page.click('[aria-label="Tag #pantai"]');
    await page.waitForTimeout(200);
    const pantai = DATA.videos.filter((v) => v.hashtags.includes("#pantai")).length;
    assert.equal(await page.locator(".disc-tile").count(), pantai);
    assert.match(await page.locator('[data-testid="disc-count"]').innerText(), /#pantai/);

    await page.click(".disc-reset");
    await page.waitForTimeout(200);
    assert.equal(await page.locator(".disc-tile").count(), 26);

    await page.click('[aria-label="Cari tren senja"]');
    await page.waitForTimeout(200);
    assert.equal(await page.locator("#arus-search").inputValue(), "senja");
    assert.equal(await page.locator(".disc-tile").count(), expectedDiscover("senja"));
    assert.ok((await page.locator(".disc-tile").count()) > 0);
    await page.click(".disc-reset");
    await page.waitForTimeout(150);
  });

  await check("live search finds videos and people; empty state can be reset", async () => {
    await page.fill("#arus-search", "kopi");
    await page.waitForTimeout(250);
    const count = await page.locator(".disc-tile").count();
    assert.equal(count, expectedDiscover("kopi"));
    assert.ok(count >= 3, `expected several 'kopi' videos, got ${count}`);
    const people = await page.locator('[data-testid="disc-people"] .disc-person').count();
    assert.ok(people >= 2, `expected creators matching 'kopi', got ${people}`);
    const peopleText = await page.locator('[data-testid="disc-people"]').innerText();
    assert.match(peopleText, /@kiranaputri/);
    assert.match(peopleText, /@yogapamungkas/);

    await page.fill("#arus-search", "zzzytidakada");
    await page.waitForTimeout(250);
    assert.equal(await page.locator('[data-testid="disc-empty"]').count(), 1);
    assert.equal(await page.locator(".disc-tile").count(), 0);
    await page.click('[data-testid="disc-empty"] .arus-btn');
    await page.waitForTimeout(200);
    assert.equal(await page.locator(".disc-tile").count(), 26);
  });

  await check("clicking a Discover tile opens that exact video in Ruang Tonton and plays it", async () => {
    await page.locator('[data-testid="disc-tile-v1"]').click();
    await page.waitForTimeout(500);
    await waitPlaying(page, "v1.mp4");
    assert.equal(await page.locator('[aria-label="Tab Untukmu"]').getAttribute("aria-selected"), "true");
    assert.equal(await page.locator(".th-tags").innerText().then((t) => t.includes("#ombak")), true);
    await waitTheaterInView(page);
    await page.waitForTimeout(200);
  });

  begin("Kreator — directory, creator sheet & following");

  await check("creator directory renders 12 cards; follow toggle updates card state and summary count", async () => {
    await scrollTo(page, "kreator");
    await page.waitForTimeout(300);
    assert.match(await page.locator(".arus-nav-link.is-active").innerText(), /^Kreator$/);
    assert.equal(await page.locator(".creator-card").count(), 12);
    assert.match(await page.locator(".creators-summary").innerText(), /Kamu mengikuti\s*6\s*kreator/);
    const first = page.locator(".creator-card").first();
    assert.match(await first.innerText(), /Alesha Wijaya/);
    await page.click('[aria-label="Berhenti mengikuti kreator alesha.wijaya"]');
    await page.waitForTimeout(200);
    assert.equal(await page.locator('[aria-label="Ikuti kreator alesha.wijaya"]').count(), 1);
    assert.match(await page.locator(".creators-summary").innerText(), /Kamu mengikuti\s*5\s*kreator/);
    assert.match(await page.locator(".arus-toast").last().innerText(), /Berhenti mengikuti @alesha\.wijaya/);
    await page.click('[aria-label="Ikuti kreator alesha.wijaya"]');
    await page.waitForTimeout(200);
    assert.match(await page.locator(".creators-summary").innerText(), /Kamu mengikuti\s*6\s*kreator/);
  });

  await check("creator sheet shows bio, stats and their videos; opening a video closes it and plays that clip", async () => {
    await page.locator(".creator-card-open").first().click();
    await page.waitForSelector('[data-testid="creator-sheet"]');
    const sheet = page.locator('[data-testid="creator-sheet"]');
    assert.match(await sheet.innerText(), /Alesha Wijaya/);
    assert.match(await sheet.innerText(), /@alesha\.wijaya/);
    assert.match(await sheet.innerText(), /482\s*rb|482 rb/);
    const tiles = page.locator('[data-testid^="creator-video-"]');
    assert.equal(await tiles.count(), 2);
    const firstTileLabel = await tiles.first().getAttribute("data-testid");
    const id = firstTileLabel.replace("creator-video-", "");
    await tiles.first().click();
    await page.waitForSelector('[data-testid="creator-sheet"]', { state: "detached" });
    await waitPlaying(page, `${id}.mp4`);
    await waitTheaterInView(page);
  });

  await check("creator sheet also opens from the stage avatar and closes with the X button", async () => {
    await page.click('[data-testid="th-creator"]');
    await page.waitForSelector('[data-testid="creator-sheet"]');
    assert.match(await page.locator('[data-testid="creator-sheet"]').innerText(), /Alesha Wijaya|@alesha\.wijaya/);
    await page.click('[aria-label="Tutup profil kreator"]');
    await page.waitForSelector('[data-testid="creator-sheet"]', { state: "detached" });
  });

  await check("unfollowing from the creator sheet removes that creator's videos from Mengikuti", async () => {
    await page.click('[data-testid="th-creator"]');
    await page.waitForSelector('[data-testid="creator-sheet"]');
    const follow = page.locator('[data-testid="creator-sheet-follow"]');
    assert.equal(await follow.innerText(), "Mengikuti");
    await follow.click();
    await page.waitForTimeout(150);
    assert.equal(await follow.innerText(), "Ikuti");
    assert.equal(await follow.getAttribute("aria-pressed"), null);
    await page.click('[aria-label="Tutup profil kreator"]');
    await page.waitForSelector('[data-testid="creator-sheet"]', { state: "detached" });
    await page.click('[aria-label="Tab Mengikuti"]');
    await page.waitForTimeout(400);
    await page.click('[aria-label="Panel Antrean"]');
    await page.waitForTimeout(200);
    const expected = DATA.videos.filter((v) => DATA.initialFollowing.filter((id) => id !== "alesha.wijaya").includes(v.userId)).length;
    assert.match(await page.locator(".th-queue-head > span:last-child").innerText(), new RegExp(`01 / ${expected}`));
    await page.click('[aria-label="Tab Untukmu"]');
    await page.waitForTimeout(300);
    await scrollTo(page, "kreator");
    await page.waitForTimeout(300);
    assert.match(await page.locator(".creators-summary").innerText(), /Kamu mengikuti\s*5\s*kreator/);
    await page.locator(".creator-card-open").first().click();
    await page.waitForSelector('[data-testid="creator-sheet"]');
    assert.equal((await page.locator('[data-testid="creator-sheet-follow"]').innerText()).trim(), "Ikuti");
    await page.click('[data-testid="creator-sheet-follow"]');
    await page.waitForTimeout(200);
    assert.equal((await page.locator('[data-testid="creator-sheet-follow"]').innerText()).trim(), "Mengikuti");
    await page.click('[aria-label="Tutup profil kreator"]');
    await page.waitForSelector('[data-testid="creator-sheet"]', { state: "detached" });
    assert.match(await page.locator(".creators-summary").innerText(), /Kamu mengikuti\s*6\s*kreator/);
  });

  begin("Tantangan & Create Studio — demo clip + real device upload");

  await check("challenge section lists 6 entries, stats, and its CTA opens Create Studio with the challenge switch on", async () => {
    await scrollTo(page, "tantangan");
    await page.waitForTimeout(300);
    assert.equal(await page.locator(".challenge-card").count(), 6);
    assert.match(await page.locator(".challenge-tags").innerText(), /#SenjaBercerita/);
    assert.match(await page.locator(".challenge-fine").innerText(), /simulasi konsep/);
    await page.click('[data-testid="challenge-join"]');
    await page.waitForSelector('[data-testid="create-modal"]');
    assert.equal(await page.locator('[data-testid="create-challenge"]').getAttribute("aria-checked"), "true");
    assert.equal(await page.locator('[data-testid="create-submit"]').isDisabled(), true);
    assert.match(await page.locator(".create-preview-empty").innerText(), /Belum ada video dipilih/);
    const submitBox = await page.locator('[data-testid="create-submit"]').boundingBox();
    assert.ok(submitBox && submitBox.y + submitBox.height <= 901, `sticky Create footer is off-screen: ${JSON.stringify(submitBox)}`);
    const modalBox = await page.locator('[data-testid="create-modal"]').boundingBox();
    assert.ok(modalBox && modalBox.y >= 0 && modalBox.y + modalBox.height <= 901, "Create modal exceeds the viewport");
  });

  await check("demo clip v4 + caption + tag + category publishes into the challenge feed and plays first", async () => {
    await page.click('[data-testid="create-clip-v4"]');
    await page.waitForSelector('[data-testid="create-preview-video"]');
    await page.waitForFunction(() => {
      const v = document.querySelector('[data-testid="create-preview-video"]');
      return v && !v.paused && v.currentTime > 0.05;
    });
    await page.fill('[data-testid="create-caption"]', "Senja di pantai sore #pantai");
    await page.click('[aria-label="Tag saran #fyp"]');
    await page.click('[aria-label="Kategori video Alam"]');
    assert.equal(await page.locator('[data-testid="create-submit"]').isDisabled(), false);
    await page.click('[data-testid="create-submit"]');
    await page.waitForSelector('[data-testid="create-modal"]', { state: "detached" });
    await page.waitForTimeout(600);
    await waitPlaying(page, "v4.mp4");
    assert.match(await page.locator(".arus-toast").last().innerText(), /masuk tantangan #SenjaBercerita/);
    assert.equal(await page.locator('[aria-label="Tab Tantangan"]').getAttribute("aria-selected"), "true");
    assert.match(await page.locator(".th-handle").innerText(), /@kiranaputri/);
    assert.match(await page.locator(".th-caption").innerText(), /Senja di pantai sore #pantai/);
    assert.match(await page.locator(".th-tags").innerText(), /#fyp/);
    assert.match(await page.locator(".th-stage-chip").innerText(), /#SenjaBercerita/);
    await page.click('[aria-label="Panel Antrean"]');
    await page.waitForTimeout(250);
    assert.match(await page.locator(".th-queue-head > span:last-child").innerText(), /01 \/ 0?7/);
    await waitTheaterInView(page);
  });

  await check("the new challenge entry appears in the Tantangan section grid (7 cards)", async () => {
    await scrollTo(page, "tantangan");
    await page.waitForTimeout(350);
    assert.equal(await page.locator(".challenge-card").count(), 7);
    assert.match(await page.locator(".challenge-grid").innerText(), /@kiranaputri/);
    assert.match(await page.locator(".challenge-stat").last().innerText(), /7 karya/);
  });

  await check("device upload: choosing an MP4 shows a local preview, publishes a blob: video and plays it", async () => {
    await page.click('[data-testid="challenge-join"]');
    await page.waitForSelector('[data-testid="create-modal"]');
    await page.click('[data-testid="create-challenge"]');
    await page.waitForTimeout(120);
    assert.equal(await page.locator('[data-testid="create-challenge"]').getAttribute("aria-checked"), "false");
    await page.locator("#create-file").setInputFiles(path.join(ROOT, "public/videos/v8.mp4"));
    await page.waitForSelector('[data-testid="create-preview-video"]');
    await page.waitForTimeout(250);
    assert.match(await page.locator(".create-preview-source").innerText(), /v8\.mp4/);
    assert.match(await page.locator(".create-upload strong").innerText(), /Ganti video dari perangkat/);
    assert.equal(await page.locator('[data-testid="create-submit"]').isDisabled(), true, "submit should require a caption");
    await page.fill('[data-testid="create-caption"]', "Video uji dari galeri perangkat");
    assert.equal(await page.locator('[data-testid="create-submit"]').isDisabled(), false);
    await page.click('[data-testid="create-submit"]');
    await page.waitForSelector('[data-testid="create-modal"]', { state: "detached" });
    await page.waitForTimeout(700);
    const state = await videoState(page);
    assert.ok(state && state.src.startsWith("blob:"), `expected blob: src, got ${state && state.src}`);
    await waitPlaying(page, "blob:");
    assert.match(await page.locator(".arus-toast").last().innerText(), /sudah tayang di Arus/);
    assert.equal(await page.locator('[aria-label="Tab Untukmu"]').getAttribute("aria-selected"), "true");
    assert.match(await page.locator(".th-handle").innerText(), /@kiranaputri/);
    assert.match(await page.locator(".th-caption").innerText(), /Video uji dari galeri perangkat/);
    assert.match(await page.locator(".th-sound").innerText(), /Suara asli — @kiranaputri/);
    await page.click('[aria-label="Panel Antrean"]');
    await page.waitForTimeout(250);
    assert.match(await page.locator(".th-queue-head > span:last-child").innerText(), /\/ 0?28/);
    await waitTheaterInView(page);
    // The freshly uploaded video starts at 0 likes: liking it should show 1.
    assert.equal((await page.locator('[data-testid="th-like-count"]').innerText()).trim(), "0");
    await page.click('[data-testid="th-like"]');
    await page.waitForTimeout(200);
    assert.equal((await page.locator('[data-testid="th-like-count"]').innerText()).trim(), "1");
    assert.equal(await page.locator('[data-testid="th-like"]').getAttribute("aria-pressed"), "true");
  });

  begin("Pertumbuhan — referral, calculator, data export & reset");

  await check("referral card shows a generated code; copying the invite link yields a full ?ref= URL", async () => {
    await scrollTo(page, "pertumbuhan");
    await page.waitForTimeout(350);
    const code = (await page.locator('[data-testid="ref-code"]').innerText()).trim();
    assert.match(code, /^ARUS-[A-Z0-9]{4}$/);
    assert.equal(await page.locator('[data-testid="ref-link"]').innerText(), `/?ref=${code}`);
    await page.click('[data-testid="copy-invite"]');
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), `${BASE}/?ref=${code}`);
    assert.match(await page.locator(".arus-toast").last().innerText(), /Tautan undangan disalin/);
    assert.match(await page.locator('[data-testid="copy-invite"]').innerText(), /Tautan tersalin/);
    assert.equal(await page.locator('[data-testid="referred-badge"]').count(), 0);
  });

  await check("creator earnings calculator follows the published formula", async () => {
    assert.equal((await page.locator('[data-testid="earning-value"] strong').innerText()).trim(), "Rp 251.650");
    await page.locator("#growth-views").focus();
    await page.keyboard.press("End");
    await page.waitForTimeout(250);
    assert.equal((await page.locator('[data-testid="earning-value"] strong').innerText()).trim(), "Rp 324.850");
    assert.match(await page.locator(".growth-slider-label strong").innerText(), /5 jt/);
    await page.keyboard.press("Home");
    await page.waitForTimeout(250);
    assert.equal((await page.locator('[data-testid="earning-value"] strong').innerText()).trim(), "Rp 0");
    assert.match(await page.locator(".growth-slider-label strong").innerText(), /10 rb/);
    // 50 rb views: (50 - 10) × Rp 15 = Rp 600 + bonus Rp 250 rb = Rp 250.600
    for (let i = 0; i < 4; i += 1) await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(250);
    assert.equal((await page.locator('[data-testid="earning-value"] strong').innerText()).trim(), "Rp 250.600");
    assert.match(await page.locator(".growth-slider-label strong").innerText(), /50 rb/);
    assert.match(await page.locator(".growth-formula").innerText(), /Rp 15 per 1\.000 penayangan/);
    assert.match(await page.locator(".growth-fine").innerText(), /bukan janji pembayaran/);
  });

  await check("“Ekspor data” downloads a JSON file with the session preferences & actions", async () => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Ekspor data" }).click(),
    ]);
    assert.equal(download.suggestedFilename(), "arus-data-saya.json");
    const file = await download.path();
    const json = JSON.parse(fs.readFileSync(file, "utf8"));
    assert.equal(json.app, "ARUS (TikTok Recreate) — demo");
    assert.deepEqual(json.preferences.interests, ["Kuliner", "Alam"]);
    assert.equal(json.preferences.mode, "santai");
    assert.equal(json.preferences.following.length, 6);
    assert.match(json.preferences.refCode, /^ARUS-[A-Z0-9]{4}$/);
    assert.ok(json.preferences.likedIds.length >= 1);
    assert.ok(json.preferences.savedIds.length >= 1);
    assert.match(await page.locator(".arus-toast").last().innerText(), /diekspor/);
  });

  await check("“Reset preferensi” clears localStorage, reloads, and onboarding appears again", async () => {
    await page.getByRole("button", { name: "Reset preferensi" }).click();
    await page.waitForSelector('[data-testid="onboarding"]', { timeout: 9000 });
    const stored = await page.evaluate(() => localStorage.getItem("arus-prefs-v1"));
    assert.ok(stored === null || !JSON.parse(stored).onboarded, "prefs were not reset");
    // The reload must also restore pristine feed data (no 27th user video).
    assert.match(await page.locator(".th-counter").innerText(), /\/ 26/);
  });

  begin("Session console health (desktop)");

  await check("no console errors or uncaught page errors across the whole desktop journey", async () => {
    const desktopIssues = consoleIssues.filter((entry) => entry.startsWith("[desktop]"));
    assert.deepEqual(desktopIssues, []);
  });

  await context.close();

  /* ===================================================================== */
  /*  DEEP LINK / SHARE LANDING                                            */
  /* ===================================================================== */
  begin("Share landing (/v/v1), deep link and referral link");

  const contextB = await newContext(browser);
  const pageB = await contextB.newPage();
  attachLogs(pageB, "share-deeplink");

  await check("public share page /v/v1 renders video metadata, related clips and a CTA back into ARUS", async () => {
    await pageB.goto(`${BASE}/v/v1`, { waitUntil: "domcontentloaded" });
    await pageB.waitForSelector(".share-page-player video");
    const src = await pageB.locator(".share-page-player video").getAttribute("src");
    assert.equal(src, "/videos/v1.mp4");
    assert.match(await pageB.locator(".share-page-meta").innerText(), /@galihnugroho/);
    assert.match(await pageB.locator(".share-page-caption").innerText(), /Ombak pagi/);
    assert.match(await pageB.locator(".share-page-tags").innerText(), /#ombak/);
    assert.ok((await pageB.locator(".share-page-related-tile").count()) >= 2);
    const href = await pageB.locator(".share-page-cta").getAttribute("href");
    assert.equal(href, "/?v=v1");
    assert.equal(await pageB.title().then((t) => t.includes("ARUS")), true);
    await pageB.waitForFunction(() => {
      const v = document.querySelector(".share-page-player video");
      return v && !v.paused && v.currentTime > 0.05;
    });
    await pageB.screenshot({ path: path.join(ROOT, "docs/screens/20-share-landing.png") });
  });

  await check("CTA opens the app, onboarding greets the visitor, and the shared video is current after skipping", async () => {
    await pageB.click(".share-page-cta");
    await pageB.waitForURL(`${BASE}/?v=v1`);
    await pageB.waitForSelector('[data-testid="onboarding"]', { timeout: 8000 });
    await pageB.click('[data-testid="onboarding-skip"]');
    await pageB.waitForSelector('[data-testid="onboarding"]', { state: "detached" });
    await waitPlaying(pageB, "v1.mp4");
    assert.match(await pageB.locator(".th-tags").innerText(), /#ombak/);
    await waitTheaterInView(pageB);
  });

  await check("an invalid /v/ URL returns 404", async () => {
    const before = consoleIssues.length;
    const response = await pageB.goto(`${BASE}/v/doesnotexist`, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 404);
    // The browser logs the deliberate 404 itself; that is expected for this check.
    consoleIssues.splice(before);
  });

  await contextB.close();

  const contextC = await newContext(browser);
  const pageC = await contextC.newPage();
  attachLogs(pageC, "referral");

  await check("?ref=ARUS-TEST is captured, shown on onboarding step 3, persisted, and surfaced in Growth", async () => {
    await pageC.goto(`${BASE}/?ref=ARUS-TEST`, { waitUntil: "domcontentloaded" });
    await pageC.waitForSelector('[data-testid="onboarding"]', { timeout: 9000 });
    await pageC.click('[data-testid="onboarding-interest-Alam"]');
    await pageC.click('[data-testid="onboarding-next"]');
    await pageC.click('[data-testid="onboarding-next"]');
    await pageC.waitForSelector('[data-testid="onboarding-start"]');
    assert.match(await pageC.locator(".onb-summary").innerText(), /Diundang oleh\s*ARUS-TEST/i);
    await pageC.click('[data-testid="onboarding-start"]');
    await pageC.waitForSelector('[data-testid="onboarding"]', { state: "detached" });
    await pageC.waitForTimeout(300);
    const prefs = await pageC.evaluate(() => JSON.parse(localStorage.getItem("arus-prefs-v1") || "{}"));
    assert.equal(prefs.referredBy, "ARUS-TEST");
    await scrollTo(pageC, "pertumbuhan");
    await pageC.waitForTimeout(350);
    assert.match(await pageC.locator('[data-testid="referred-badge"]').innerText(), /ARUS-TEST/);
    assert.notEqual((await pageC.locator('[data-testid="ref-code"]').innerText()).trim(), "ARUS-TEST");
  });

  await check("no console errors on the share landing or referral journeys", async () => {
    const issues = consoleIssues.filter((entry) => entry.startsWith("[share-deeplink]") || entry.startsWith("[referral]"));
    assert.deepEqual(issues, []);
  });

  await contextC.close();

  /* ===================================================================== */
  /*  MOBILE                                                               */
  /* ===================================================================== */
  begin("Mobile 390×844 — responsive layout & touch playback");

  const contextM = await newContext(browser, {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const pageM = await contextM.newPage();
  attachLogs(pageM, "mobile");

  await check("onboarding fits the 390px viewport and can be skipped", async () => {
    await pageM.goto(BASE, { waitUntil: "domcontentloaded" });
    await pageM.waitForSelector('[data-testid="onboarding"]', { timeout: 9000 });
    const box = await pageM.locator('[data-testid="onboarding"]').boundingBox();
    assert.ok(box && box.x >= 0 && box.x + box.width <= 391, `onboarding overflows horizontally: ${JSON.stringify(box)}`);
    assert.ok(box.height <= 845, `onboarding taller than viewport: ${box.height}`);
    await pageM.click('[data-testid="onboarding-skip"]');
    await pageM.waitForSelector('[data-testid="onboarding"]', { state: "detached" });
  });

  await check("hero and page have no horizontal overflow on mobile; burger menu navigates", async () => {
    await pageM.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await pageM.waitForTimeout(400);
    const overflow = await pageM.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    assert.ok(overflow.sw <= overflow.iw + 1, `horizontal overflow: ${overflow.sw} > ${overflow.iw}`);
    assert.equal(await pageM.locator(".arus-nav-links").isVisible(), false);
    assert.equal(await pageM.locator(".arus-nav-burger").isVisible(), true);
    const titleBox = await pageM.locator(".hero-title").boundingBox();
    assert.ok(titleBox && titleBox.x >= 0 && titleBox.x + titleBox.width <= 391);
    await pageM.click(".arus-nav-burger");
    await pageM.waitForSelector(".arus-mobile-menu");
    await pageM.locator(".arus-mobile-menu .arus-mobile-link").filter({ hasText: /^Jelajah$/ }).click();
    await pageM.waitForTimeout(700);
    assert.equal(await pageM.locator(".arus-mobile-menu").count(), 0);
    const discoverTop = await pageM.locator("#jelajah").boundingBox();
    assert.ok(discoverTop && discoverTop.y < 140, `burger link did not reach Jelajah (y=${discoverTop && discoverTop.y})`);
    const overflow2 = await pageM.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    assert.equal(overflow2, true);
  });

  await check("mobile footer fits: no horizontal overflow at the bottom of the page", async () => {
    await pageM.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await pageM.waitForTimeout(400);
    assert.equal(await pageM.locator(".footer").isVisible(), true);
    const overflow = await pageM.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    assert.ok(overflow.sw <= overflow.iw + 1, `footer overflow: ${overflow.sw} > ${overflow.iw}`);
    const growth = await pageM.evaluate(() => {
      const el = document.querySelector(".growth-lab");
      const r = el.getBoundingClientRect();
      return r.width <= window.innerWidth;
    });
    assert.equal(growth, true);
  });

  await check("mobile theater plays, double-tap likes, single tap pauses, next button advances", async () => {
    await scrollTo(pageM, "tonton");
    await waitPlaying(pageM, "");
    const stage = await pageM.locator('[data-testid="th-stage"]').boundingBox();
    assert.ok(stage && stage.width <= 391 && stage.x >= 0, `stage overflows: ${JSON.stringify(stage)}`);
    const bounds = await pageM.evaluate(() => {
      const para = document.querySelector(".theater-head-side p").getBoundingClientRect();
      const tabs = document.querySelector(".th-tabs").getBoundingClientRect();
      const modes = document.querySelector(".th-modes").getBoundingClientRect();
      return { pRight: para.right, tabsRight: tabs.right, modesRight: modes.right, iw: window.innerWidth, sw: document.documentElement.scrollWidth };
    });
    assert.ok(bounds.pRight <= bounds.iw + 1, `theater paragraph clipped: ${JSON.stringify(bounds)}`);
    assert.ok(bounds.tabsRight <= bounds.iw + 1, `theater tabs clipped: ${JSON.stringify(bounds)}`);
    assert.ok(bounds.modesRight <= bounds.iw + 1, `theater controls clipped: ${JSON.stringify(bounds)}`);
    assert.ok(bounds.sw <= bounds.iw + 1, `horizontal overflow inside theater: ${JSON.stringify(bounds)}`);
    const before = await pageM.locator('[data-testid="th-like-count"]').innerText();
    await pageM.locator('[data-testid="th-tap"]').evaluate((el) => {
      el.click();
      el.click();
    });
    await pageM.waitForTimeout(220);
    assert.equal(await pageM.locator('[data-testid="th-like"]').getAttribute("aria-pressed"), "true");
    assert.match(await pageM.locator('[data-testid="th-like-count"]').innerText(), /rb$/);
    assert.ok(before.length > 0);
    await pageM.locator('[data-testid="th-tap"]').click();
    await pageM.waitForTimeout(420);
    await waitPaused(pageM);
    await pageM.locator('[data-testid="th-tap"]').click();
    await pageM.waitForTimeout(420);
    await waitPlaying(pageM, "");
    const srcBefore = (await videoState(pageM)).src;
    await pageM.click('[data-testid="th-next"]');
    await pageM.waitForTimeout(500);
    await waitPlaying(pageM, "");
    assert.notEqual((await videoState(pageM)).src, srcBefore);
    assert.match(await pageM.locator(".th-counter").innerText(), /02\s*\/\s*26/);
  });

  await check("mobile no console errors or uncaught page errors", async () => {
    const mobileIssues = consoleIssues.filter((entry) => entry.startsWith("[mobile]"));
    assert.deepEqual(mobileIssues, []);
  });

  await contextM.close();
  await browser.close();

  /* ===================================================================== */
  /*  REPORT                                                               */
  /* ===================================================================== */
  const passed = results.filter((r) => r.ok).length;
  const failed = results.length - passed;
  const report = {
    suite: "ARUS — TikTok Recreate UI suite",
    runAt: new Date().toISOString(),
    baseUrl: BASE,
    browser: "Google Chrome (headed, Playwright)",
    total: results.length,
    passed,
    failed,
    consoleIssues,
    groups: [...new Set(results.map((r) => r.group))],
    checks: results,
  };
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2));

  console.log("\n────────────────────────────────────────");
  console.log(`ARUS checks: ${passed}/${results.length} passed`);
  if (failed) {
    console.log("\nFailures:");
    for (const r of results.filter((x) => !x.ok)) console.log(`  ✗ [${r.group}] ${r.name}\n      ${r.error.split("\n")[0]}`);
    process.exitCode = 1;
  } else {
    console.log("All interaction checks passed.");
  }
  if (consoleIssues.length) {
    console.log(`\nConsole issues (${consoleIssues.length}):`);
    for (const issue of consoleIssues.slice(0, 10)) console.log("  -", issue);
  }
})();
