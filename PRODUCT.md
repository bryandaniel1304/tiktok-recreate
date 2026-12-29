# ARUS — Product Brief

## 1. Why this exists

TikTok is the benchmark for short-video engagement: a full-screen feed that learns what holds attention
and makes leaving hard. That engine is genuinely great at relevance and creator discovery — and
genuinely bad at explaining itself, letting people stop, or giving newcomers a fair start.

**ARUS asks:** what if a short-video product tried to win users *because* it is legible, not despite it?

The project is a concept demo for education and portfolio review. It is not a company, not a TikTok
affiliate, and not a growth-hacking playbook. The commercial framing below ("capture more users") is a
product-thinking exercise: each "growth loop" is implemented as a working interaction in the demo, not
as a claim of real traction.

## 2. Target user

| Segment | Pain with incumbent feeds | What ARUS offers |
| --- | --- | --- |
| **Mindful scrollers (18–34)** — "I opened TikTok for 5 minutes and lost an hour" | No stopping cues, opaque ranking, guilt after scrolling | Mode choice, autoplay off, Jeda Sebentar, "Kenapa ini?" |
| **Curious newcomers** — want discovery without being trapped in a bubble | Feed narrows quickly; no way to steer it | Explicit interests, Kejutkan Aku mode, queue preview |
| **Emerging creators** — small accounts | Opaque distribution, no clear path to reach | Equal-order challenges, transparent scoring, creator calculator |
| **Privacy-sensitive users** | Data collected silently, scattered | Local preferences, export JSON, delete/reset in one click |

Primary demo persona: **@kiranaputri**, a lifestyle creator who wants to watch, post and understand why
something is shown.

## 3. Value proposition

> **TikTok-grade feed energy, with the algorithm, the clock and your data on your side.**

Three promises, each mapped to shippable behaviour:

1. **"Aku pegang kendali."** — 3 modes, interest chips, autoplay switch, healthy pause. Visible in
   Ruang Tonton at all times.
2. **"Aku tahu kenapa."** — score factors and weights for the current video, plus the next videos in
   the queue. Visible in the Why and Queue panels and on `/v/<id>`.
3. **"Aku nggak dijual."** — no ads, trackers or pay-to-rank; preferences exportable/resettable. Visible
   in Cara Kerja, Pertumbuhan and footer.

## 4. How this tries to "capture more users than TikTok"

Not by promising a bigger catalogue — by converting **trust and relevance** into retention and
word-of-mouth. Four loops, all represented in the demo:

### Loop A — Relevant on second one (activation & retention)

- **Onboarding in 3 taps**: pick interests → pick mode → start watching. No sign-up wall.
- **Explicit personalisation** beats cold-start guessing: the very first video already reflects the
  chosen mode/interests. In the seeded queue, mode + interests shift which categories lead.
- **Metric to watch:** % of new visitors who reach 3+ videos in their first session, and 7-day return
  rate of people who completed onboarding vs skipped. Demo cannot measure real cohorts; the onboarding
  itself is the testable artefact.

### Loop B — A feed you can argue with (trust → retention)

- **"Kenapa ini?"** turns the ranking into a readable receipt. Users can contest or adjust (change mode,
  toggle interests) right where the question arises.
- **Antrean** lets users see and jump ahead — the opposite of a slot machine.
- **Metric to watch:** rate of sessions where a user changes mode/interests, and whether explained
  recommendations reduce "I don't know why I'm seeing this" churn in qualitative interviews.

### Loop C — Time well spent (differentiation & brand)

- **Jeda Sebentar every 6 videos**: a polite pause that offers *Ambil jeda* or *Lanjut 6 video lagi*.
  The default is to offer, never to block. This gives ARUS a defensible story ("the TikTok that lets you
  leave") that paid acquisition cannot copy credibly.
- **Metric to watch:** sessions ended deliberately vs endless-scroll sessions; self-reported regret;
  willingness to recommend.

### Loop D — Creators and invitations bring new users (acquisition)

- **Tantangan #SenjaBercerita**: a weekly theme with equal-order entries (newest first, not follower
  count) and a clearly labelled simulated prize. Challenge entries are a reason to return and a reason
  for new creators to join.
- **Referral link with `?ref=ARUS-XXXX`**: every visitor has a shareable code; arriving via a code
  records the inviter locally and shows it during onboarding. In the demo this is a browser token, not
  a reward engine.
- **Share landing `/v/<id>`**: every video has a public, crawlable page with video + CTA, so shares to
  WhatsApp/X/Telegram land somewhere useful instead of a login wall.
- **Creator calculator**: a transparent, published formula for creator earnings (simulated) as a
  positioning device: "if we pay creators, here is exactly how". No actual payments.
- **Metric to watch:** invite-link conversion (visitor → onboarding complete), challenge submissions per
  weekly active creator, share-out rate per 100 views.

## 5. Feature priority (what was built)

| Priority | Feature | Status |
| --- | --- | --- |
| P0 | Vertical feed with real video, tap/double-tap, mute, like | Working |
| P0 | Transparent ranking with visible factors ("Kenapa ini?") | Working |
| P0 | Modes & interests; Following and Challenge tabs | Working |
| P0 | Comments, save, share via `/v/<id>` and external apps | Working |
| P0 | Publish (demo clip or uploaded file) incl. challenge join | Working |
| P0 | Healthy pause after 6 videos + controls | Working |
| P0 | Referral code/copy + landing deep link | Working |
| P1 | Discover search & filters, creator directory/sheet | Working |
| P1 | Data export + reset; earnings calculator | Working |
| P1 | Editorial WebGL hero + preloader | Working |
| P2 | Accounts, backend, real multi-user social graph | **Out of scope here** — built separately as the ARUS app (Expo + Node/SQLite) |

## 6. Success metrics (for a real product)

- **North star:** Weekly Active Watchers who complete ≥ 1 intentional session (session ended via pause or
  app switch after a deliberate choice, not rage-quit).
- **Activation:** onboarding completion rate; first-session videos watched ≥ 3.
- **Retention:** D1/D7/D30; split by mode used; "Jeda Sebentar" acceptance vs continue.
- **Trust:** % sessions where Why panel opened; survey "I understand why videos appear".
- **Creators:** weekly challenge participants; share of first-time creators posting 2+ videos.
- **Growth:** K-factor from invite links and `/v/` shares; conversion of shared-link visitors.
- **Guardrail metrics:** report rate, session length distribution (avoid celebrating endless sessions),
  self-reported regret, data export/reset usage.

All numbers in the current demo are seeds and simulations; no analytics are collected.

## 7. Business model thinking (not implemented)

- No ad auction in the demo. A plausible model: creator subscriptions/tips or a transparent
  promote-with-disclosure product, never ranking ads disguised as organic videos.
- Challenge sponsorship (labelled "dipersembahkan oleh") could fund the simulated prize pool.
- Creator economy: published revenue-share formula; calculator shows how views convert.
- Until any of that exists, the demo is free, local and collects nothing.

## 8. Risks & hard questions

| Risk | Why it matters | Response in this concept |
| --- | --- | --- |
| "Transparent feed is less engaging" | Explaining ranking could feel clinical | The Why panel is optional; feed remains full-screen first; the editorial wrapping gives identity |
| "Healthy pause annoys users" | Interruption hurts session metrics | Offered, not enforced; can be turned off; copy keeps it non-judgmental |
| "No personalisation without tracking" | Explicit preferences can be incomplete | Three modes + easy chips cover cold start; future work could add on-device signals |
| "Prizes/earnings are misleading" | Fake financial promises are harmful | Every simulated figure is labelled as simulation in the UI and docs |
| "It's just TikTok with extra panels" | Moat is thin | The moat is the stance and brand; execution details (pause, Why receipt, equal challenges) must keep evolving |
| "Media licensing" | Stock clips/avatars are demo assets | Sources documented in `docs/SOURCES.md`; replace before commercial use |

## 9. Roadmap (next, if this became real)

1. **ARUS App (real backend)** — accounts, real video uploads, persistent likes/comments/follows/chat,
   realtime notifications, mobile clients. *Built as a separate project in this workspace.*
2. On-device watch-time signals with an inspectable weighting UI.
3. Creator studio: retention curves on your own videos, transparent challenge judging.
4. Moderation: report flows, age gating, comment filters.
5. Weekly "Arus report" email/notification summarising your modes, pauses and data.
