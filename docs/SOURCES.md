# Media sources & licences

Assets in this repository were carried over from the `tiktok-clone` project (same author) and re-used in
the ARUS recreate. The 3D hero, UI, fonts usage and ranking code are original to this repository.

## Stock vertical videos — Mixkit (free licence)

Source: Mixkit's *Free Vertical Stock Videos* page (720p preview downloads), trimmed and re-encoded to
540×960 @ 24 fps, H.264 + AAC 64 kbps, 10–12 s each. Mixkit's free licence allows commercial and
non-commercial use but not redistribution as standalone stock — replace these files before treating the
repository as an asset pack.

| Built | App / Clip ID | Mixkit clip ID | Mixkit title |
| --- | --- | --- | --- |
| 26 | v1 | 1164 | Waves in the water |
| 26 | v2 | 100174 | Waterfall between green hills |
| 26 | v3 | 99841 | Colourful rain-soaked bokeh lights at night |
| 26 | v5 | 1168 | Pink flowers wave in the breeze |
| 26 | v6 | 1214 | Woman's silhouette walking on the beach at sunset |
| 26 | v7 | 1170 | Sun setting or rising over palm trees |
| 26 | v9 | 1191 | Palm tree in front of the sun |
| 26 | v11 | 1181 | Yellow and white flowers in a tree |
| 26 | v12 | 51500 | Aerial view of turquoise waves on a beach with umbrellas |
| 26 | v15 | 1183 | Sun over hills |
| 26 | v18 | 1185 | Leaves under a blue sky |
| 26 | v20 | 1178 | Weeds waving in the breeze |
| 26 | v22 | 1187 | White flowers in the breeze |
| 26 | v23 | 51501 | Flying over a green mangrove swamp |
| 26 | v24 | 1197 | Wooden pier over a body of water |
| 26 | v25 | 1186 | Small pink flowers |
| 26 | v26 | 1188 | Tree branches in the breeze |

## Generated "photo motion" clips

Made locally with `ffmpeg` `zoompan` from photos that were already part of the earlier `instagram clone`
demo dataset (Unsplash demo photos). Only the final MP4s and posters are shipped here.

| Clip ID | Source photo (instagram clone) | Motion |
| --- | --- | --- |
| v4 | `images/posts/coffee-table.jpg` | slow zoom in, centre |
| v8 | `images/posts/salad-bowl.jpg` | slow zoom, upper focus |
| v10 | `images/posts/fashion-street.jpg` | slow zoom, slight right bias |
| v13 | `images/posts/city-night.jpg` | slow zoom in, centre |
| v14 | `images/posts/interior-sofa.jpg` | slow zoom, upper focus |
| v16 | `images/posts/art-paint.jpg` | slow zoom, slight right bias |
| v17 | `images/posts/latte.jpg` | slow zoom, upper focus |
| v19 | `images/posts/cat.jpg` | slow zoom in, centre |
| v21 | `images/posts/cafe-interior.jpg` | slow zoom, slight right bias |

## Audio beds (original, synthesised)

Eight stereo loops (16–23 s) generated with Python + numpy from sine/tri/saw plucks, pads, bass, kick,
snare, hats and a small delay/reverb pass: `senja`, `ombak`, `kopi`, `kota`, `mekar`, `rasa`, `sorot`,
`gaya`. Muxed into videos as AAC 64 kbps. No third-party music.

## Posters & avatars

- `public/images/posters/*.jpg` — one 540×960 JPEG frame extracted from each final MP4.
- `public/images/avatars/*.jpg` — 12 demo avatars copied from the earlier `instagram clone` dataset
  (Unsplash demo photos) to illustrate fictional creators.

## Fonts

- **Unbounded** (variable) — SIL Open Font License 1.1. `public/fonts/Unbounded.woff2`, copied from
  `@fontsource-variable/unbounded`.
- **Plus Jakarta Sans** (variable) — SIL Open Font License 1.1. `public/fonts/PlusJakartaSans.woff2`,
  copied from `@fontsource-variable/plus-jakarta-sans`.
- **Instrument Serif** Italic — SIL Open Font License 1.1. `public/fonts/InstrumentSerif-Italic.woff2`,
  copied from `@fontsource/instrument-serif`.

## Dataset

`src/lib/mock-data.json` is the fictional demo dataset (creators, videos, sounds, comments, trending
searches, notifications, conversations) originally authored for `tiktok-clone`. Names, handles, counts,
quotes and places are illustrative; challenge and earnings figures are simulations.
