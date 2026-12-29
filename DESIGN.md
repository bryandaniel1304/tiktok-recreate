# ARUS — Design Direction

## 1. Concept: "TikTok, dialirkan ulang"

TikTok's interface is a black stage built to disappear behind video. ARUS keeps that stage for the
**Ruang Tonton** (watch room) and wraps it in an **editorial print magazine**: oversized Unbounded
display type, Instrument Serif italics that interrupt it, warm paper sections between dark chapters, and
one flowing accent — aqua. The name *Arus* (Indonesian: current, flow) drives the mark (three waves in a
rounded square), the copy ("Bukan cuma scroll. Ini arus yang ikut kamu."), and the transitions.

The design argues a position: the feed can be exciting **and** legible. Every screen either shows a
TikTok-grade interaction or makes the product's promise (modes, reasons, pauses, growth) tangible and
usable.

**Direction in one line:** a magazine issue about the feed, with the feed itself as the centerpiece.

## 2. Visual system

### Colour tokens

| Token | Value | Role |
| --- | --- | --- |
| `--ink` | `#04100f` | Deep green-black stage; dark sections, headings on paper |
| `--ink-2` / `--ink-3` / `--ink-4` | `#07191a` / `#0b2425` / `#103032` | Cards, panels, modal surfaces |
| `--paper` / `--paper-2` | `#f3eee2` / `#e9e2d2` | Editorial light chapters (Cara Kerja, Jelajah, Pertumbuhan) |
| `--cream` | `#f5efe2` | Primary text on ink |
| `--aqua` | `#46f0d0` | Brand mark, primary action, flow/progress, focus ring |
| `--aqua-deep` | `#0e8f7d` | Aqua accents on paper for AA contrast |
| `--lime` | `#d9ff6a` | "Your turn" / challenge / creator economy accent |
| `--coral` | `#ff8a5c` | Contrast pop: challenge prize, heart burst, icons; deep variant on paper |
| `--muted` / `--muted-dark` | `#9db1ad` / `#5e6b66` | Secondary text tuned per surface |

Rules: no gradients as decoration except functional ones (scroll progress, factor bars, soft aurora
blooms, media shades). Each paper/ink alternation is the chapter break. Lime is never used for large
surfaces except the primary CTA inside dark sections; coral is the rare "human" accent.

### Typography

| Face | Source | Use |
| --- | --- | --- |
| **Unbounded** (variable 200–900) | local `/fonts/Unbounded.woff2`, SIL OFL | Display headings, wordmark, stats, eyebrow labels, numerals. Tight tracking (−0.04 to −0.055em) on large sizes |
| **Plus Jakarta Sans** (variable) | local `/fonts/PlusJakartaSans.woff2`, SIL OFL | UI, body, controls — 500–800 |
| **Instrument Serif Italic** | local `/fonts/InstrumentSerif-Italic.woff2`, SIL OFL | One emphasised phrase inside every heading (`<em>`), always colour-accented; serif italic in modal titles and growth panels |

Type scale is fluid via `clamp()`; hero H1 runs `clamp(3.15rem, 8.1vw, 7.4rem)` with 0.9 line-height.
Eyebrows are 0.62–0.68rem Unbounded with 0.19em tracking. Section titles balance with `text-wrap:
balance`.

### Layout

- `.arus-container`: `min(100% - clamp(32px, 6vw, 96px), 1300px)`.
- Desktop chapters are 12-column-feeling splits: `section-head--split` (title left, explanation right),
  3-card grids for How It Works / Growth, 3-column Ruang Tonton (`modes | stage | panel`), 5-column
  Discover grid, 6-column editorial challenge mosaic.
- The fixed nav is a transparent bar that gains a blurred ink glass once scrolled. Central pill nav
  highlights the closest section above the scroll probe.
- Paper chapters are warm and flat (`rgba(255,252,245,.62)` cards with hairline borders); ink chapters
  use glass (`rgba(7,25,26,.72)` + 12px blur) and soft radial glows.
- Breakpoints: 1180 (narrow columns, 4-col Discover), 1080 (Theater stacks: stage → panel → controls;
  Papers collapse), 960 (burger nav, single-column flows, hero scene dims), 760 (compact spacing, 2-col
  grids, onboarding/create single column), 520 (micro adjustments).

### Shape, depth, motion

- Pills for every action; cards 20–28px radii; media tiles 13–18px.
- Depth comes from thin warm hairlines (`rgba(245,239,226,.12)`), large soft shadows on stage/modals and
  backdrop blur — never hard drop shadows.
- Easing token `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`. Standard entrances 0.3–0.5s, grid tiles
  stagger at 34–45ms, preloader 1.8s total (0.98s hold + 0.72s slide-up exit). Motion respects
  `prefers-reduced-motion` (all animation collapses; 3D scene renders a static frame).
- `ScrollProgress` uses Motion's `useScroll` + spring.

## 3. Signature scenes

### Preloader

Full-screen ink cover with giant outlined `ARUS`, aqua mark, `Bukan cuma scroll.`, loading wave bars
and an aqua progress line. It shows once per browser session (`sessionStorage`) and is skipped for
reduced motion. Captures: `docs/screens/00-preloader.png`.

### Hero and the 3D flow field

A React Three Fiber `<Canvas>` sits behind the hero copy:

- **Seven portrait cards** (`v6, v1, v12, v19, v4, v15, v9`) built from RoundedBox dark metallic frames,
  `meshBasicMaterial` poster textures, and two tiny accent bars on each. They float along a sine wave
  with individual phase/rotation, scale down away from the center card, and respond to pointer movement
  with damped rotation. Cards are arranged to sit on the right half on desktop and drift behind the
  headline on small screens.
- **GLSL flow field**: a plane behind the cards with a custom vertex/fragment shader — warped radial
  rings mixing aqua → lime → coral, additive blending, low alpha, driven by `uTime`.
- **Dust**: 54 coloured particles in an ellipsoid, slowly rotating.
- **Lighting**: ambient + warm key + aqua rim; physical clearcoat frames.
- **Performance & resilience**: DPR capped `[1, 1.7]`, frame loop switches to `demand` when scrolled out
  of view or reduced motion, textures dispose with the scene, `SceneBoundary` catches WebGL failures
  and renders a CSS poster stack instead. Canvas is `aria-hidden` and non-interactive.
- Hero copy: kicker pill (`TIKTOK, DIALIRKAN ULANG` + edition), staggered line-rise display
  `BUKAN / CUMA / SCROLL.`, serif italic `Ini arus yang ikut kamu.`, lead, two CTAs, three proof chips,
  four live dataset stats and a scroll cue. A looping marquee of mode names anchors the bottom edge.
- Captures: `02-hero.png`; mobile `22-mobile-hero.png`.

### Ruang Tonton (Theater)

The product core. Three columns on desktop, stacked on mobile:

1. **Mode Arus** (left): three mode cards with live description, interest chips, two switches
   (Autoplay, Jeda Sebentar), rhythm dots (`0/6`) and watched count.
2. **Stage** (center): 9:16 rounded stage, real `<video>` with object-fit cover, top/bottom shades, chip
   (`ARUS · SANTAI` or `#SenjaBercerita` in lime), mute pill, follow/creator avatar, right rail
   (like with count, comment, save, share, spinning sound disc), bottom-left metadata block, progress
   line, paused overlay ("Mode hemat" vs "Dijeda"), heart burst, and break overlay when taking a pause.
   Below: prev / counter `01 / 26` / next, plus keyboard hints.
3. **Panel** (right): tabs `Kenapa ini? | Komentar | Antrean`.
   - *Kenapa ini?* shows the headline explanation, weighted factor bars (aqua→lime gradient), "Yang
     tidak dipakai" privacy note and live meta chips (`Tab`, `Mode`, `Minat`).
   - *Komentar* is a scrollable list with like buttons and a sticky composer.
   - *Antrean* lists the next 6 videos with thumbnails, categories, jump-to actions and a dashed
     challenge CTA.

Interaction logic worth knowing:

- **Double-tap vs single tap**: a single tap waits 270ms before toggling pause/play; a second tap within
  320ms cancels it and likes (with burst) instead. A heart burst fires even if already liked.
- **Autoplay switch**: when off, the stage pauses and shows "Mode hemat — tap untuk memutar"; the next
  tap resolves the pause and plays that one video.
- **Break**: every 6th advance in Untukmu opens the Break modal; `effectivePlay` is false while the modal
  is open so the video genuinely pauses. Taking a break swaps in the overlay scene; resuming restarts the
  count. Disabling the reminder skips the modal.
- **Queue**: `buildQueue()` in `lib/data.ts` scores videos deterministically; `explainVideo()` explains
  the same factors shown in the panel. Challenge tab uses chronological entries; Mengikuti uses followed
  creators only.

Captures: `03-tonton.png`, `04-tonton-grid.png`, `05-komentar.png`, `06-jeda-modal.png`,
`07-jeda-overlay.png`, mobile `25-mobile-tonton.png`.

### Chapters

- **Cara Kerja (paper)**: three numbered principle cards (outline numerals, icon chips in ink / aqua /
  coral), a 4-node flow strip, a comparison table and a dark metrics aside. Captures `15`, `16`.
- **Tantangan (ink + coral glow)**: oversized headline with lime serif phrase, tag pill, CTAs, coral
  prize panel + three stat cards, a 6-tile mosaic (first tile featured 2×3), and three how-to steps.
  Published challenge entries join the grid live. Capture `10`.
- **Jelajah (paper)**: pill search field, trending chips, category pills, hashtag chips, people
  matches, result count, and a 5-column poster grid (taller 9:13.2 tiles, play button on hover, likes,
  category chips, challenge flags). Capture `11`, `12`.
- **Kreator (ink)**: 12 editorial creator cards — avatar + verified badge, follow pill, bio, stats,
  three mini posters, "Buka profil" footer; first card tinted aqua for the top creator. Creator sheet
  modal uses an aurora banner, overlapping avatar and 4-column video grid. Capture `13`, `14`.
- **Pertumbuhan (paper)**: three loop cards (Relevan sejak detik pertama, Tumbuh lewat kurasi manusia,
  Dipercaya karena transparan) with checklists and distinct icon chips, then two dark lab panels:
  referral (code box + copy actions + URL preview + note) and creator calculator (styled range input,
  big lime estimate, formula, disclaimer). Capture `17`, `18`.
- **Footer (ink)**: brand, badges, three link columns, full-width disclaimer card and back-to-top.
  Capture `19`.

### Modals

Shared shell: blurred ink backdrop, 28px-radius ink panel, AnimatePresence entrance (y+scale+fade),
Escape/backdrop close, focus ring safety, reference-counted body scroll lock (`lib/scrollLock.ts`).
Max-heights: sm 470, md 560, lg 960; scroll inside the panel.

- **Onboarding** (lg): dark aurora surface, brand + step counter + skip, 3 progress bars, pane
  transitions; interest chips, 3 mode cards, summary grid (minat, mode, kendali, invitation) + tip row;
  footer with back/next/start. Capture `01`, mobile `21`.
- **Create Studio** (lg): 2-column body — live preview + upload dropzone on the left; demo clip grid
  (4×2), caption textarea with counter, suggested hashtag chips, category chips and challenge switch on
  the right. The footer is sticky so the publish CTA is always visible. Capture `09`.
- **Share** (sm): video preview card, link field + copy, native share, referral copy, three external
  share targets, note. Capture `08`.
- **Creator sheet** (lg): described above. Capture `14`.
- **Jeda Sebentar** (sm): coffee icon, serif-accented headline, copy and three choices. Capture `06`.

### Share landing `/v/[id]`

Server-rendered SSG page with dynamic metadata, a 9:14 player, creator meta, caption, hashtags and a
4-tile related row from the same category. CTA is a plain full-page link to `/?v=<id>` so the hydration
effect in `ArusProvider` captures the deep link before onboarding; after skipping/completing onboarding
the pending target resolves and playback jumps to that video. Capture `20`.

## 4. Content & tone

Copy is Indonesian, conversational but sharp ("Bukan cuma scroll.", "Cari rasa, bukan cuma tren.",
"Kenapa orang pindah, lalu betah."). Claims about the product are paired with honest labels: simulation
notes in Tantangan/Growth, a disclaimer in the footer, an explicit "Yang tidak dipakai" privacy box, and
"angka simulasi konsep" on earnings. Demo identity: **@kiranaputri**; 12 fictional creators; 26 clips.

## 5. Accessibility

- Semantic landmarks (`header`, `nav`, `main`, sections with `aria-labelledby`, `footer`), skip-free
  logical heading order, keyboard-operable custom controls (all real `<button>`/`<input>`/`<a>`).
- ARIA on stateful controls: `role=tab` + `aria-selected`, `role=switch` + `aria-checked`, `aria-pressed`
  on toggles, `aria-label` on icon buttons, `aria-live=polite` on toast and the queue counter, dialog
  `role=dialog`/`aria-modal`.
- Focus-visible aqua outline globally. Canvas is hidden from assistive tech; decorative markers are
  `aria-hidden`.
- Contrast: cream on ink, ink on paper, ink on aqua/lime, deep aqua on paper; secondary text uses
  surface-specific tokens.
- Reduced motion: CSS animations suppressed, preloader skipped, 3D scene static, scrolling auto.
- Range input, textarea and search inputs are labelled; live search results update immediately.

## 6. What was deliberately avoided

- No glassmorphism everywhere; blur is reserved for floating UI over media/modals.
- No purple AI gradients or generic dashboard cards. Paper chapters are flat and editorial.
- No fake infinite-scroll: the feed has 26 real clips and wraps with a visible counter, not fabricated
  content generation.
- No dark-pattern pre-checked consent, no hidden costs, no dark-pattern urgency timers. The one countdown
  ("8 hari") is explicitly part of the labelled challenge simulation.
