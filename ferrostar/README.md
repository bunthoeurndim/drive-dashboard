# Night Map Home — Ferrostar real-app version

This folder is the **real app version** of Night Map Home. It is what merges
into AionLink Open X (`assets/carhome/`) after approval. It is NOT the page
you test in the browser — that is `index.html` at the repo root
(Leaflet + Esri, the preview).

## What is in here

- `index.html` — Night Map Home, same Home as the preview (rail, Where to?,
  weather pill, GPS speed, media rectangle), but with the real Ferrostar map.
- `ferrostar-bundle.js` — the real Ferrostar bundle (navigation engine,
  MapLibre GL under the hood), copied from the AionLink app. One string
  changed from the standalone test copy: the map style URL is now the local
  `./style.json` instead of `https://tiles.openfreemap.org/styles/dark`.
  Nothing else in the bundle was changed.
- `style.json` — the custom Night Map map style (MapLibre style v8), derived
  from OpenFreeMap dark. See `STYLE.md` for every change vs the base style:
  background `#0c0c0e`, very dark water, muted dark-grey roads with major
  roads slightly lighter, labels light grey `#a9ada8`, parks/buildings dark
  muted. The route line is NOT in the style — Ferrostar draws it at runtime
  in the app accent (default Route Green `#2fbf9a`).
- Shared with the preview (NOT duplicated here): `../mock-bridge.js` and
  `../weather/` (the 10 weather background photos).

## How it works (real)

- **Map:** Ferrostar / MapLibre GL, vector tiles from OpenFreeMap
  (`https://tiles.openfreemap.org/backup_planet`, no key), custom style
  from `./style.json`, sprites/glyphs from OpenFreeMap.
- **Navigation:** Ferrostar turn-by-turn. Search a place → Nominatim finds
  it → Valhalla (`https://valhalla1.openstreetmap.de`, profile `auto`)
  calculates the route → Ferrostar draws it and drives the maneuver card,
  ETA and voice guidance. This is the Google Maps Start direction feel:
  route line + destination pin + maneuver + ETA, with recalculation.
- **Phone data:** in AionLink, `window.AndroidBridge` (real
  `DashboardBridge`); in this folder, `../mock-bridge.js` fakes it with
  the exact same method names/JSON shapes.
- **Weather:** live Open-Meteo, same 10-background mapping as the preview.

## Why this is NOT the preview page

Ferrostar/MapLibre needs WebGL and blob web workers. The Muse hosted page
blocks that combination, so this version cannot run there — the map would
stay on its schematic fallback. It is proven in AionLink's own WebView
(Build 55: real Phnom Penh streets, route, maneuver card in the car app).
That is why the repo keeps two engines: Ferrostar here for the real app,
Leaflet + Esri at the root for the browser preview.

## How to test it

1. Serve the repo folder locally:
   `python3 -m http.server 8123` from the repo root, then open
   `http://localhost:8123/ferrostar/` in a desktop browser with WebGL.
   (Do NOT open it as a downloaded file — module scripts and fetches need
   a server, same rule as the preview.)
2. Or load it in AionLink after approval: copy `ferrostar/index.html`,
   `ferrostar-bundle.js` and `style.json` into `assets/carhome/`, point the
   page at the real `window.AndroidBridge`, and build as Build 57.

## What is mock vs real here

- Real: Ferrostar map + navigation, OpenFreeMap vector tiles, custom style,
  Valhalla routing, Open-Meteo weather, Nominatim search.
- Mock: the phone — `../mock-bridge.js` fakes battery 78%, GPS speed
  drifting 44–48 km/h, track "Midnight City" / M83, album art. In AionLink
  the same calls hit the real phone. The page is labelled "MOCK BRIDGE".
- Not tested here: live Ferrostar rendering needs WebGL (no WebGL in the
  test sandbox), real GPS/media/battery, in-car touch/fullscreen.
