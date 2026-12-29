# ARUS — TikTok, dialirkan ulang

[![CI](https://github.com/bryandaniel1304/tiktok-recreate/actions/workflows/ci.yml/badge.svg)](https://github.com/bryandaniel1304/tiktok-recreate/actions/workflows/ci.yml)

**ARUS** is a working reimagination of TikTok as an editorial, transparent, growth-minded short-video
product. It keeps what makes short video addictive — real MP4s, instant playback, double-tap likes,
comments, challenge prompts — and adds what TikTok hides: **you can read why a video is in your feed,
switch between three feed modes, pause autoplay, take a healthy break, export your data, and invite
friends with a real referral link.**

One **Next.js 16** codebase (React 19, TypeScript strict, R3F/Three.js landing scene, Motion, hand-written
CSS design system). Built as the "recreate" sibling of
[`tiktok-clone`](https://github.com/bryandaniel1304/tiktok-clone) (Expo app), following the same pattern as
Instagram → [PRISM](https://github.com/bryandaniel1304/instagram-recreate).

> **Demo / education project.** ARUS is not affiliated with, sponsored by, or endorsed by TikTok or
> ByteDance. It uses no TikTok APIs, accounts or private data; the name is intentionally not "TikTok".
> There is no backend, no login and no money movement: preferences live in your browser, other data is
> the bundled demo catalogue. Prize pools, participant counts and creator earnings are labelled
> simulations. See [`docs/SOURCES.md`](docs/SOURCES.md) for media credits.

## Preview

Already running in this session at **http://localhost:3500** (production build, `next start -p 3500`).

```bash
npm install
npm run dev -- -p 3500       # http://localhost:3500
# production
npm run check                # lint + typecheck + build
npm run start -- -p 3500
```

Desktop composition: **1440 × 900** · mobile composition: **390 × 844** (`?ref=ARUS-XXXX` also works).
Node 22+.

## The idea in one screen

TikTok is brilliant at making a feed feel personal. ARUS keeps that engine and adds **consent and
legibility**:

| TikTok pattern, kept | ARUS layer, added |
| --- | --- |
| Full-screen vertical autoplay feed | **3 modes**: Fokus (your interests + calm), Santai (popular + interests), Kejutkan Aku (deliberately outside your bubble) |
| "For You" black box | **"Kenapa ini?" panel** — every video shows its actual scoring factors and weights, straight from the live queue |
| Endless scroll | **Autoplay switch**, hemat mode and **Jeda Sebentar** after every 6 videos — take a break or continue, never forced |
| Hashtag challenges & creator economy | **#SenjaBercerita** challenge with equal-opportunity ordering + a transparent **creator earnings calculator** |
| Virality | **Referral links** (`?ref=`) and **exportable data** instead of dark-pattern growth |

Full experience map in [`DESIGN.md`](DESIGN.md); product thinking in [`PRODUCT.md`](PRODUCT.md).

## What works

| Area | Behaviour |
| --- | --- |
| **Preloader** | Editorial cover (outlined `ARUS`, `Bukan cuma scroll.`) once per session; skipped for reduced motion |
| **Hero** | Live **R3F/WebGL** scene — seven portrait video cards floating in an aqua flow field with custom GLSL rings, dust particles, pointer parallax and a CSS fallback if WebGL fails. Unbounded display type, Instrument Serif italic, dataset stats and two CTAs |
| **Onboarding** | 3-step wizard (interests → mode → summary). Runs on first visit; re-openable from *Cara Kerja*, Ruang Tonton (`Ubah di onboarding`) and *Pertumbuhan*. Writes to `localStorage`; `?ref=` invites are shown on the summary step |
| **Ruang Tonton** | Real `<video>` playback of 26 local MP4s. Tab **Untukmu / Mengikuti / Tantangan**, three modes, interest chips, live **Kenapa ini?** panel, **Antrean** panel with jump-to-video, autoplay switch, Jeda Sebentar switch and rhythm dots. Mute, single-tap pause, **double-tap like + heart burst**, follow badge, like/comment/save/share rail, caption, hashtags, sound ticker, location, `Ikut #SenjaBercerita`, progress bar. `← → ↑ ↓` keyboard paging; previous/next buttons |
| **Healthy pause** | After every 6 advanced videos in Untukmu a modal pauses the video (`Sudah 6 video…`). *Ambil jeda* shows a calm overlay until *Lanjutkan arus*; *Lanjut 6 video lagi* just resets the counter; disabling the switch stops reminders |
| **Comments** | Seeded comments per video, like a comment, post a new one (appears immediately, counter updates) |
| **Save & Share** | Bookmark toggles Koleksi with toast. Share sheet: real `/v/<id>` link, copy button, native share (fallback copy), referral link with `?ref=`, WhatsApp / X / Telegram intents. `/v/<id>` is a real public landing page with SSG metadata, video player and CTA into ARUS |
| **Jelajah** | Trending chips, 9 category filters, top hashtags, **live search across videos, creators and hashtags** with creator matches, result counts, reset and empty state. Any tile opens that exact video in Ruang Tonton |
| **Kreator** | 12 profile cards (bio, stats, 3 latest clips, inline follow). **Creator sheet**: banner, avatar, stats, follow, genre strip and all their videos — click any tile to watch it. Follow state drives Mengikuti feed |
| **Create Studio** | Modal with live preview, 8 demo clips or upload your own video (`<input type=file>` MP4/WebM/MOV, max 50 MB, `blob:` URL), caption (300 chars), suggested hashtags, category, **Ikutkan ke #SenjaBercerita** switch. Publishes immediately: the new video becomes current in Ruang Tonton and appears in the Tantangan grid |
| **Tantangan** | #SenjaBercerita editorial section: Rp 15 jt simulation, participants, countdown, equal-opportunity entries grid (adds your published entry), 3-step how-to and CTA that opens Create Studio with the challenge switch on |
| **Cara Kerja** | Three principles, an input → process → output → control flow diagram, an honest comparison table ("feed biasa" vs ARUS), mode quick-picker and parameter cards |
| **Pertumbuhan** | Three growth loops. **Referral** card with generated code `ARUS-XXXX`, copy code / copy invite link, referred-by badge when arriving with `?ref=`. **Kalkulator Kreator**: accessible range slider, transparent formula, simulation labels. **Ekspor data** downloads `arus-data-saya.json`; **Reset preferensi** clears storage and reloads |
| **Persistence** | Preferences (mode, interests, liked/saved IDs, follows, switches, ref code, referred-by, onboarded flag) persist in `localStorage`; videos/comments are session-only; pristine data otherwise |

Seeded world (`src/lib/mock-data.json`): **12 creators**, **26 videos** (540×960 H.264 + AAC),
**8 sounds**, **65 comments**, **8 trending terms**, categories and 6 challenge entries.

## Verification snapshot

| Gate | Result |
| --- | --- |
| `npm run lint` | clean |
| `npm run typecheck` | clean |
| `npm run build` | success — 30 static pages (`/` + 26 `/v/[id]` + not-found + icon) |
| UI suite `scripts/test-arus.cjs` | **51 / 51 checks pass** (headed Chrome, 1440×900 desktop + 390×844 mobile + share/referral contexts) |
| Console & page errors | **0** across all contexts (only a harmless upstream Three.js `THREE.Clock` deprecation warning) |
| Visual capture `scripts/capture-arus.cjs` | **28 PNGs** (21 desktop, 7 mobile @2x), zero console/page errors |
| CI (`.github/workflows/ci.yml`) | Node 22 · `npm ci` · lint · typecheck · build |

The suite drives real playback: only current `<video>` exists, it autoplays muted, unmute flips
`video.muted`, single tap pauses/resumes, double tap likes with a heart burst, `ArrowDown` swaps the
playing source, the break modal really pauses playback, the 6th-video reminder fires, Discover filters
match computed dataset counts, creator tiles open the right clip, Create publishes a demo clip and a
real `blob:` upload, referral links are captured and persisted, export downloads valid JSON, reset
clears storage, `/v/v1` lands on the right video after onboarding, and the 390px mobile layout has zero
horizontal overflow. Details: [`docs/REPORT.md`](docs/REPORT.md) · raw: [`docs/report.json`](docs/report.json).

### Reproduce QA

```bash
npm run build && npm run start -- -p 3500 &
NODE_PATH="$HOME/.claude/skills/playwright-skill/node_modules" node scripts/test-arus.cjs
NODE_PATH="$HOME/.claude/skills/playwright-skill/node_modules" node scripts/capture-arus.cjs
```

Playwright resolves from the local skill install (`NODE_PATH`), not from `package.json`; CI covers
lint, typecheck and build.

## Experience map

```
/                Preloader → TopNav → Hero (WebGL) → 01 Ruang Tonton → Cara Kerja →
                 Tantangan → 02 Jelajah → 03 Kreator → 04 Pertumbuhan → Footer
                 + Onboarding, Create Studio, Share, Creator sheet, Jeda Sebentar, Toast
/v/[id]          Public share landing (SSG): video, creator, caption, tags, related clips,
                 CTA → /?v=<id> (deep link opens onboarding first, then that exact video)
```

Key source files:

```
src/
  app/
    layout.tsx, page.tsx          # metadata, provider, section order
    globals.css                   # design system (~2.6k rules): tokens, sections, modals, responsive
    icon.svg                      # aqua wave mark
    v/[id]/page.tsx               # SSG share landing with generateStaticParams + metadata
  components/
    Chrome.tsx                    # Preloader, ScrollProgress, TopNav, Brand, Toast
    Hero.tsx + FlowScene.tsx      # R3F WebGL hero + error boundary fallback
    Theater.tsx                   # Ruang Tonton (playback, modes, tabs, comments, why, queue)
    HowItWorks.tsx                # Cara Kerja
    Challenge.tsx                 # Tantangan
    Discover.tsx                  # Jelajah search & filters
    Creators.tsx                  # Kreator directory
    Growth.tsx                    # referral, calculator, export/reset
    Modals.tsx                    # Onboarding, Create Studio, Share, Creator sheet, Break
    Footer.tsx, SceneBoundary.tsx
  lib/
    store.tsx                     # client state, persistence, queue, actions (useArus)
    data.ts                       # dataset + buildQueue + explainVideo (transparent ranking)
    format.ts, hooks.ts, scrollLock.ts, cn.ts, types.ts, mock-data.json
public/
  videos/*.mp4 (26) · images/posters/*.jpg (26) · images/avatars/*.jpg (12) · fonts/*.woff2 (3)
scripts/
  test-arus.cjs · capture-arus.cjs
docs/
  REPORT.md · SOURCES.md · report.json · screens/*.png (28)
```

## Honest gaps

- **It is a demo, not a live network.** No accounts, backend or multi-device sync. Feed videos,
  comments and publishes are session state; preferences persist locally. The real-backend sibling is
  the ARUS app (Expo + Node/SQLite).
- **Not personalised by behaviour.** Ranking only uses the modes/interests you explicitly pick plus
  like counts; there is no watch-time or implicit-signal learning. "Untukmu" is a transparent score,
  not TikTok's recommender.
- **Simulations are labelled as such.** Challenge prize/participants/deadline and creator earnings are
  concept copy, not offers. Referral credit is a local browser token, not an incentive payout.
- **Media.** 17 clips are Mixkit free-licence stock; 9 are zoom/pan clips from photos used in the
  earlier Instagram clone; audio beds are synthesised locally; avatars are demo photos from the earlier
  clone. Review [`docs/SOURCES.md`](docs/SOURCES.md) before any commercial redistribution.
- **Browser media policies.** Videos autoplay muted (as on TikTok web); unmuting is a click. The
  landing 3D scene needs WebGL; without it a CSS poster stack is shown instead.
- **Web-first verification.** Passing in Chrome desktop and 390×844 mobile emulation. Safari/Firefox are
  not part of the automated run, though the code uses standard APIs with fallbacks.
- **Scope.** No audio recording, editing, duets, lives, gifts, push notifications or payments.

## Credits & licence

Built with [Next.js 16](https://nextjs.org), [React 19](https://react.dev), [React Three Fiber](https://docs.pmnd.rs/react-three-fiber),
[Drei](https://github.com/pmndrs/drei), [Three.js](https://threejs.org), [Motion](https://motion.dev) and
[Lucide](https://lucide.dev). Fonts: Unbounded, Plus Jakarta Sans, Instrument Serif (SIL OFL, bundled
locally via Fontsource). Stock footage credits in [`docs/SOURCES.md`](docs/SOURCES.md). Code under the
[MIT License](LICENSE).
