# Project audit

Audit of the existing portfolio and the six showcase repositories under
github.com/MelikaBahmanabadi, carried out before the redesign.

| Repository | What it really is | Stack | Needs a server? | Demo on this site |
| --- | --- | --- | --- | --- |
| `portfolio` | Next.js 15 single-page portfolio with `/projects/[slug]`, `/resume`, `/resume.pdf`, GitHub activity, static export to GitHub Pages | Next.js, React, hand-written CSS | Only the contact API | Rebuilt here; routes kept |
| `nlq` | "Local SQL Agent": on-premise natural-language-to-SQL engine (Persian and English), retrieval pipeline, AST SQL guard, sessions, admin panel, evaluation harness. Based on Local SQL Agent by Ali Sadeghi Aghili (BUSL-1.1) | Python, FastAPI, sqlglot, SQL Server | Yes: local LLM, database, private config | Simulated run using the repository's own bundled demo scenarios (`demo.zip`), plus a simplified guard that runs in the browser |
| `car-plate-detector` | Two-stage YOLO pipeline for Iranian plates: plate detection, then character detection (40 classes); FastAPI service and camera capture script; two trained weights and 21 recorded results | Python, Ultralytics, OpenCV, FastAPI | Originally yes | Real inference in the browser (weights converted to ONNX, run with ONNX Runtime Web) plus recorded results from `captures/plates_results.json` |
| `varzin` | Offline-first strength tracker and science-based fitness and nutrition app; Android app and zero-build PWA; 473 exercises. Based on GymMane (GPL-3.0) | Kotlin, Jetpack Compose, vanilla JS PWA | No | Exercise library (real catalogue), workout session, calculators with the app's formulas |
| `barzin` | Multilingual gym, coach and athlete platform with cloud sync and an offline PWA: equipment-aware weekly plan, nutrition targets, assessments | Kotlin, Compose, Room, Firebase, vanilla JS PWA | Sync and accounts only | Port of the PWA's plan and nutrition logic |
| `real-estate-website` | "Horizon Properties": editorial property site, 10 listings, filters, detail pages, favourites, enquiry API | React, Vite, Tailwind, Express | Only enquiries | Catalogue, filters, galleries, favourites; enquiry simulated |
| `cafe` | "Ember & Oak": coffee house site, 24-item menu, ingredient previews, multi-step table request validated on the server | React, TanStack Start, Zod | Only requests | Menu, filters, previews; request validated with the real rules, simulated |

## Findings that shaped the build

- `varzin` and `barzin` are separate products: Varzin is a strength tracker and
  logger, Barzin a coach and athlete planning platform.
- The previous portfolio pointed "License Plate Recognition" at a file inside
  the real-estate repository; it now points at `car-plate-detector`.
- No public email address, employment dates or degree title exist; none are shown.
- `cafe/public/assets/images/{hero,gallery}` hold unrelated placeholder photos
  and are not used.
- The plate README publishes qualitative results only, so no accuracy figures
  are quoted.
