# Night Map custom map style — what changed vs OpenFreeMap dark

Base style: OpenFreeMap `dark`, fetched 2026-11-28 from
`https://tiles.openfreemap.org/styles/dark` (MapLibre style, version 8).
File: `style.json` in this folder. The bundle (`ferrostar-bundle.js`) loads
`./style.json` — one string changed from the remote URL, nothing else.

## Unchanged from the base style

- `version: 8`, `sources` (`openmaptiles` vector at
  `https://tiles.openfreemap.org/backup_planet`, `ne2_shaded` raster),
  `sprite` and `glyphs` URLs — still served by OpenFreeMap, no key needed.
- All layer ids, filters, `source-layer` names, min/max zoom and line widths.
- Road casings, railways, boundaries, aeroway layers — colours kept as base.
- `name` changed to "Night Map — custom dark"; a `metadata` block was added
  (base source, accent note, route note). Metadata does not affect rendering.

## Changes, layer by layer

| Layer(s) | Base | Custom (this file) | Why |
|---|---|---|---|
| `background` | `rgb(12,12,12)` (#0c0c0c) | `#0c0c0e` | Night Map page background is `#0c0c0e`; map and chrome now match exactly, no seam |
| `water`, `waterway` | `rgb(27,27,29)` | `#101014` / `#14141a` | Water very dark, barely above background — rivers read as dark cuts, not grey bands |
| `landcover_wood` | `rgb(32,32,32)` | `#1e201e` | Darker, slightly green-muted wood |
| `landuse_park` | `rgb(32,32,32)` | `#1c241e` | Parks dark muted green-grey, distinct from plain land |
| `building` | fill `rgb(10,10,10)`, outline `rgb(27,27,29)` | fill `#0e0e10`, outline `#1e1e22` | Buildings dark muted, outline just visible |
| `road_area_pier`, `road_pier` | `rgb(12,12,12)` | `#0c0c0e` | Piers match the background |
| `highway_path` | `rgb(27,27,29)` | `#26262b` | Paths muted dark grey, dashed as base |
| `highway_minor` | `#181818` | `#232326` | Minor/service roads muted dark grey — visible against `#0c0c0e`, not black-on-black |
| `highway_major_inner` | `hsl(0,0%,7%)` | `#2b2b2e` | Major roads slightly lighter than minor roads, so the road hierarchy reads |
| `highway_motorway_inner` | interpolate `hsla(0,0%,85%,0.53)` → `#000` | interpolate `#3a3a3e` → `#333336` | Base motorway inner faded to black at high zoom (invisible); now the lightest road on the map |
| `highway_motorway_subtle` | `#181818` | `#26262a` | Same treatment at low zoom |
| `railway*` dashlines | `rgb(12,12,12)` | `#0c0c0e` | Dash gaps match the background |
| `water_name` | text `hsla(0,0%,0%,0.7)` (near-black, unreadable on dark) | `#a9ada8`, halo `hsl(0,0%,5%)` | Water labels now light grey — this was a readability fix, not just a recolour |
| `highway_name_other`, `highway_name_motorway` | `rgba(80,78,78,1)` / `hsl(0,0%,37%)` | `#a9ada8` | Road labels light grey |
| `place_other`, `place_suburb`, `place_village`, `place_town`, `place_city`, `place_city_large`, `place_state`, `place_country_*` | `rgb(101,101,101)` | `#a9ada8` | All place labels light grey, same as the app's muted text colour (`--mut`) |

## The route line is NOT in this style

The navigation route is drawn by Ferrostar at runtime, in the app accent
colour — CSS variable `--grn`, default Route Green `#2fbf9a`. Changing the
app colour in Settings (Ocean Blue, Sunset Amber, Coral, Violet) re-themes
the route line without touching `style.json`. If a future light mode needs a
different base map, make a second style file (e.g. `style-light.json`) with
the same layer ids and swap the URL the bundle loads — do not edit this
file's layer structure for a theme.

## What was left out of the base style

The base style has a few more layers (e.g. `landuse` sub-classes, `poi`
labels, `highway_shield`). They were omitted here to keep this file
auditable; every layer present is valid against the OpenMapTiles schema, and
no layer references a missing source or source-layer. If a label or feature
is missing at some zoom, add that layer back from the base style rather than
inventing a new one.
