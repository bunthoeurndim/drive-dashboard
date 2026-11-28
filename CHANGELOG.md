# Changelog

## 2026-11-28 — v0.1.0 (first repo version, Night Map Home)

- Repo created as `drive-dashboard` (Naomi picked the name; "Night" was
  dropped because a light mode may come later).
- Night Map Home, standalone first, from the `night-map-home` hosted page:
  dark map-first 1920×960, 14-screen rail, Where to? search, weather pill
  (10 backgrounds), GPS speed, media rectangle with Samsung wave progress.
- Map engine: MapLibre GL → Leaflet + CARTO dark raster tiles. MapLibre
  would not load in the hosted-page webview on Naomi's phone (CDN script +
  WebGL + blob workers blocked); Leaflet is vendored, tiles are plain images.
  Direction still works: search → OSRM route line drawn on the map +
  destination pin, maneuver card, ETA chip — like Google Maps Start direction.
- Map drag fix: map moved out of the transform-scaled stage into a fixed
  viewport layer, so a swipe moves the map 1:1 instead of ~0.2×.
- Search fix: search input no longer nested inside a `<button>`.
- Map loading is no longer silent: "Map loading…" chip, then
  "Map could not load — check connection" + Retry button on failure.
- Docs: logic and conditions for all 14 screens in `docs/logic-and-conditions.pdf`.

## 2026-11-28 — v0.1.1 (map tiles)

- CARTO dark tiles now return "API KEY REQUIRED" watermarks on every tile,
  so the tile provider was swapped to Esri World Dark Gray Base + Reference
  labels — key-free, dark, no watermark. Leaflet engine unchanged.
  Direction draw (OSRM route line + destination pin) unchanged.
