# drive-dashboard

Car dashboard webapp for the GAC Aion i60 — a standalone static webapp
(HTML/CSS/JS + local assets) that AionLink Open X loads in a WebView via
`window.AndroidBridge`. It is developed and tested here first, and merges
into AionLink only after Naomi approves it. Nothing in this repo touches
the AionLink repo.

## Current state — Home only (2026-11-28)

Night Map Home, dark map-first, 1920×960:

- Left rail, 14 screens (icons-only 108 px default; Icon + name 272 px in Settings)
- "Where to?" search → route drawn on the map, like Google Maps Start
  direction: OSRM route line + destination pin, maneuver card, ETA chip
- Map (preview): Leaflet (vendored) + Esri World Dark Gray raster tiles
  (same OpenStreetMap data, no key). MapLibre GL was tried first and would
  not load in the hosted-page webview (needs CDN script + WebGL + blob
  workers), and CARTO dark tiles then needed an API key — see CHANGELOG.
  The real app uses Ferrostar instead: see `ferrostar/` below.
- Weather pill: live Open-Meteo, icon + photo thumbnail + temperature.
  10 backgrounds in `weather/` (Phnom Penh photos), mapped from all 27
  Open-Meteo WMO codes, day/night from `is_day`; snow codes fall back to Overcast.
- Media rectangle bottom-left: album art from the phone media session,
  Samsung One UI-style wave progress (flows while playing, straight when paused,
  tap to seek), Previous / Play-Pause / Next.
- GPS speed card, clock, MOCK BRIDGE strip in the standalone build.

The other 13 screens (Navigation, Media, Apps/WebView, Phone, Phone Status,
Notifications, Voice, Weather, Nearby Places, Radio & Podcasts, Messages,
Calendar, Settings) are designed in `docs/logic-and-conditions.pdf` and come
one at a time, with approval.

## How to test it

Open `index.html` as a web page (hosted, not as a downloaded file — a
downloaded file cannot load the map). In this workspace the hosted page is
the `night-map-home` artifact. `mock-bridge.js` fakes `window.AndroidBridge`
(same method names/JSON shapes as the real `DashboardBridge`): battery 78%,
GPS speed drifting 44–48 km/h, mock track "Midnight City" / M83.

## Rules that govern this project

- Phone-only data. Car battery, car climate, vehicle status, 360° camera etc.
  are NOT available from the phone and must not be designed as if they were.
- YouTube can play while driving (Naomi's rule, for her kid — parked-only lock removed).
- Design first, build later, step by step with her approval at each step.
- Test before delivering, and say plainly what could not be tested.
- A light mode may come later — the name and design are theme-neutral.

## Two map engines — preview vs real app

- **Preview (browser):** `index.html` at the repo root — Leaflet + Esri.
  This is what the hosted test page runs, because the hosted webview blocks
  WebGL/blob workers.
- **Real app:** `ferrostar/` — the Ferrostar navigation engine with a custom
  Night Map style (`ferrostar/style.json`, derived from OpenFreeMap dark).
  This is what merges into AionLink (`assets/carhome/`) as Build 57 after
  approval. It needs WebGL, so it runs in AionLink's WebView (proven in
  Build 55) and in a local desktop browser, not on the hosted preview page.
  See `ferrostar/README.md`.

## Layout

- `index.html` — Night Map Home, preview version (Leaflet + Esri map)
- `ferrostar/` — Night Map Home, real-app version (Ferrostar + custom style)
- `mock-bridge.js` — fake `window.AndroidBridge` for browser testing (shared)
- `weather/` — 10 weather background photos (`.webp`, Phnom Penh)
- `docs/logic-and-conditions.pdf` — logic and conditions for all functions and screens
- `CHANGELOG.md` — what changed, when, and why
