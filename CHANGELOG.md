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

## 2026-11-28 — v0.2.0 (Ferrostar real-app version + custom map style)

- New `ferrostar/` folder: the REAL app version of Night Map Home.
  Naomi picked "Ferrostar + custom style for the real app, Leaflet for
  preview" — the preview (`index.html`, Leaflet + Esri) is unchanged.
- `ferrostar/index.html` + `ferrostar-bundle.js` from the standalone
  Ferrostar Home, sharing `../mock-bridge.js` and `../weather/` (not
  duplicated). One string changed in the bundle: map style URL is now the
  local `./style.json` instead of `https://tiles.openfreemap.org/styles/dark`.
- `ferrostar/style.json`: custom Night Map style (MapLibre v8), derived from
  the OpenFreeMap dark style fetched 2026-11-28. Background `#0c0c0e`,
  water very dark, roads muted dark grey with major roads slightly lighter,
  labels light grey `#a9ada8`, parks/buildings dark muted. Every change vs
  the base style is documented in `ferrostar/STYLE.md`. The route line is
  NOT in the style — Ferrostar draws it at runtime in the app accent
  (default Route Green `#2fbf9a`).
- Navigation is Ferrostar turn-by-turn via Valhalla
  (`valhalla1.openstreetmap.de`, profile `auto`), not the preview's OSRM
  route line. Same direction feel (route + pin + maneuver + ETA), plus
  recalculation and voice guidance.
- Not tested: live Ferrostar rendering needs WebGL (no WebGL in the test
  sandbox); real GPS/media are mocked. Proven instead in AionLink's WebView
  (Build 55). Merge into `assets/carhome/` as Build 57 only after approval.

## 2026-11-29 — v0.3.0 (layout fit + map controls + menu order)

- Dashboard now contain-fits the viewport exactly on both axes — no page
  scroll or overflow; map layer sized to the dashboard box, so footer/media
  card, speed card, rail and attribution all stay inside the layout.
- Map controls above the speed card: zoom +/-, centre button (flies to
  current GPS location, accent location dot), mode Road / Satellite / Both
  (Esri dark streets, World Imagery, imagery + road/label overlays; all key-free).
- Left rail default order (Naomi approved, Apps in the middle): Home,
  Navigation, Media, Phone, Messages, Weather, Apps & Web, Nearby Places,
  Radio & Podcasts, Notifications, Voice, Calendar, Phone Status, Settings.
- Menu order editor in Settings stand-in (Test controls): drag any row by its
  handle to reorder, rail follows immediately; Settings pinned last;
  Reset order restores the default. Note: order is held in memory for the
  session on this static page — a reload restores the default order.
- Rail is the only scrolling element, with a slim visible scrollbar plus a
  fade-and-chevron "Scroll" cue at its bottom edge when more items sit below.
- Map loading/retry chip moved above the media card so it can no longer be covered.

## 2026-11-29 — v0.3.1 (responsive fit validation)

- Fit is now validated and responsive instead of trusting two different
  screen heights. The page measures the actually-visible screen
  (visualViewport, minus notch safe-area insets): if the screen matches the
  1920x960 design shape it is kept exactly; on any other screen the dashboard
  fits dynamically to that screen.
- Stage and map layer are now positioned from that one measured box —
  previously the stage was centred from the body's 100dvh height while the
  map was positioned from window.innerHeight, and when those disagree on a
  phone the map slid off the layout and past the visible screen.
- After every fit the page reads the rendered layout back and checks the
  stage sits fully inside the visible box and the map box equals the stage
  box; it refits on resize, rotation, visual-viewport changes, page show,
  and as the host shell settles after load.

## 2026-11-29 — v0.3.2 (self-correcting fit)

- Root cause found from Naomi's 00:33 screenshot: the dashboard was fitted
  to a screen taller than the one actually visible — width-only scale, stage
  ~1/3 past the bottom (media card a sliver, speed card and map controls
  off-screen), map box != stage box (attribution floating mid-map).
- The old fit only recorded that its check failed and compared two different
  coordinate spaces, so it passed on paper while overflowing on her phone.
- Fit is now self-correcting: apply -> measure rendered stage/map boxes ->
  correct scale and position from what is actually painted (shrink by exact
  overflow ratio, re-centre on visible screen) until both layers provably
  sit inside the visible screen and on top of each other (max 4 passes).
- Refits on resize, rotation, browser-chrome movement, page show, focus,
  and a short ladder after load.
- Test controls now include a "Screen fit" readout showing measured screen
  size, dashboard scale, and whether it fits — verifiable on the device itself.

## 2026-11-29 — v0.3.3 (map zoom/footer, Both default, drag freeze fix)

- Map now opens at city-overview zoom z11 (was street-level z13), so city
  labels baked into the tiles read at a normal size.
- Map's own footer (Leaflet attribution bar) now scales with the dashboard
  fit and sits small and dim at the map's bottom edge instead of staying
  native-size while everything else shrinks. Dashboard media/speed pills
  left unchanged.
- Road / Satellite / Both selector now defaults to Both (satellite +
  road/label overlays).
- Menu-order drag rewritten: no longer uses pointer capture on the handle
  (which left the drag stuck and the app appearing frozen on the phone);
  moves handled on window listeners with one centre-crossing swap per frame;
  drag handle enlarged 38x38 -> 56x46.

## 2026-11-29 — v0.4.0 (map dropdown, rotation, places, alternates, stops, saved places, speed limit)

- Map mode is now a drop-down (Road / Satellite / Both), Both still default.
- Map rotates Google-Maps style: rotate buttons step bearing 15 deg, compass
  needle turns with the map, tapping it resets to north; map element is an
  oversized centred square so no bearing uncovers a corner; dragging while
  rotated follows the finger (zoom via +/- buttons while rotated; stock
  Leaflet gestures return at north-up).
- Route line slimmer: 5px accent with soft 10px casing (was 8/15).
- Both mode overlays Esri World Reference Overlay — registered place/city
  labels drawn for imagery — on top of satellite + roads layers.
- OSRM alternates: grey alternate routes with +N min time chips; tap a grey
  line or chip to swap it in, maneuver card/ETA update.
- Multi-stop: with a route running, picking another place adds it as a stop
  (OSRM waypoints); route panel lists stops and destination, each removable,
  re-routing on change.
- Saved places: search shows Home/Work (set via a search pick), starred
  places (star on any search result or recent), and last 6 destinations,
  kept in local storage on the device (nightmap.places.v1).
- Speed limit: speed card gains a limit sign fed by OSM maxspeed via
  Overpass (refreshed when the phone moves ~150 m), grey NO DATA sign
  where OSM has no limit recorded.
- Not chased, per Naomi's decision: live traffic, Google reviews/hours,
  incidents, voice assistant, offline tiles.

## 2026-11-29 — v0.4.1 (GNav)

- Rail item renamed Navigation -> GNav (map-pin icon, id 'nav' kept, so
  saved menu order and pinned-Settings logic are unaffected).
- Tapping GNav opens the real Google Maps web (google.com/maps): in the car
  through the phone bridge's separate browser WebView (same route as the
  YouTube tile); in the hosted preview it falls back to a new browser tab,
  with an honest toast if neither can open.
- Home is untouched — it keeps our own Leaflet map with search, routes,
  alternates, stops, saved places and speed limit. The webapp now carries
  two map apps: Home (ours) and GNav (Google's).

## 2026-11-29 — v0.4.2 (GNav in-WebView)

- GNav no longer leaves the dashboard. Tapping GNav now opens a real screen
  inside the webapp — Google Maps embedded in a frame in a panel right of
  the rail — instead of handing the maps URL to the phone (which launched
  the Google Maps app / external browser).
- Frame uses Google's keyless embed endpoint (google.com/maps?output=embed;
  the plain maps page refuses to be framed), starts on Phnom Penh, with its
  own search bar in the panel header that re-points the map at any place,
  plus a "Back to Home" button; tapping Home or any other rail item also
  closes it. Home and its own map are untouched. Nothing is requested from
  Google until GNav is first opened.

## 2026-11-29 — v0.5.0 (mock bridge move, two-finger rotation, Media/Phone/Messages screens)

- MOCK BRIDGE strip no longer overlaps the "Where to?" search box — docked
  under the clock/weather cluster at the top right, clear of the search
  pill in both rail styles.
- Map rotation is now a free two-finger twist (Google Maps style): two
  fingers rotate the map to any angle and pinch-zoom together, one finger
  still pans, compass needle follows the bearing with a tap back to
  north-up; the old 15-degree rotate buttons are gone.
- Next three menus after Home and GNav are now real screens instead of
  "coming later" toasts: Media (now-playing with album art, One UI progress
  bar, Previous/Play-Pause/Next, tappable queue), Phone (recent calls list
  plus a working dial pad), Messages (thread list with unread badges, chat
  bubbles, compose box that sends through the bridge and gets a mock reply).
- Test: audit passed with no console errors, no broken assets, 0px mobile
  overflow. Media/Phone/Messages screens probed on phone and desktop
  widths; dial pad 1-2-3 shows "123"; a sent message appeared in its
  thread preview. Two-finger twist could NOT be exercised by the click-only
  probe — verified from source + test hooks (NightMapTest.testPtr), needs
  Naomi to try the actual twist on her phone. Queue/calls/messages are
  mock-bridge test data; Phone Call button honestly toasts that dialling
  isn't available in this test build.

## 2026-11-29 — v0.5.1 (pinch-zoom black screen fix, Messages removed, Weather screen)

- Pinch-zoom black screen fixed (two-finger pinch zoom now keeps rendering
  map tiles at every zoom level).
- Messages removed entirely: no rail item, no menu-order editor entry, no
  screen, no page-side messaging code. Apps & Web also out of the rail/
  editor. Default rail is now Home, GNav, Media, Phone, Weather, Nearby
  Places, Radio & Podcasts, Notifications, Voice, Calendar, Phone Status,
  with Settings pinned last.
- Weather is now a real screen: current condition over its Phnom Penh photo
  background (all 10 backgrounds, day/night from Open-Meteo weather_code +
  is_day), feels-like/humidity/wind, next 12 hours, 7-day forecast with
  real dates, all from one extended Open-Meteo fetch. Tapping a forecast
  day previews that day's background ("Previewing" tag; tap Today or the
  same day again to return to current); preview is memory-only, refresh
  resets to current weather. Home pill keeps condition-specific icon,
  photo thumbnail, temperature. If the forecast fetch fails, the screen
  says so instead of inventing a forecast.
- Note: v0.5.0 (mock bridge move, two-finger rotation, Media/Phone/
  Messages screens) was tested in the Muse preview but its GitHub push
  failed (approval timed out after service restarts); GitHub stayed on
  v0.4.2 until this push.

## 2026-11-29 — v0.5.2 (fixed 1920x960 viewpoint, Weather rebuilt to prototype)

- Viewpoint FIXED at 1920x960 again, exactly like the approved prototype:
  fit() now applies one uniform contain-fit scale and centres the stage on
  any screen, and never resizes it. The previous "fluid fit" had resized
  the stage to the phone's aspect, stretching the map, warping round
  markers into ellipses, and pushing the clock/weather cluster onto a
  second row; all fluid/stack-top modes are removed. Test controls readout
  now says "dashboard fixed 1920 x 960".
- Weather rebuilt to the prototype: a full-stage screen whose whole
  background is the current condition's Phnom Penh photo; prototype header
  ("Weather" + "Phnom Penh · from your phone's location and internet" +
  GPS · PHONE INTERNET tag); a big photo "now" card on the left (caption
  pill "Background · ... — matches now", 120px temperature, feels-like/
  humidity and wind/UV meta); six hour cards and a 5-day forecast on the
  right with prototype row titles ("Tomorrow · Mon 30 Nov", "Tuesday ·
  1 Dec") and condition · min-max subtitles. Tapping a forecast day fades
  both photos to that day and marks the row "Previewing"; tapping the big
  card returns to now; refresh still resets to current weather. All values
  live from the same Open-Meteo fetch (UV index added).
- Test: weather code ran in Node against a canned Open-Meteo response —
  23/23 assertions pass (6 hour cards from "Now", 5 forecast rows,
  preview caption, big-card tap and pageshow clear the preview). Live
  Open-Meteo/photos could not be exercised in the sandbox (blocked there).

## 2026-11-29 — v0.5.3 (pinch-zoom overflow root cause, Media full-screen)

- Map zoom overflow ROOT CAUSE: the pinch gesture stored pointer ids as
  strings (from Object.keys) while real pointer events carry numeric ids,
  so the gesture-end check never matched, the pinch never committed, and
  its preview scale stayed painted on the map layer forever — map stuck
  shrunk into a patch after pinching in (attribution strip shrunk with
  it) or spilling past the viewable area after pinching out. Pointer ids
  are now normalised at every entry point, the gesture also ends
  defensively whenever fewer than two pointers remain or the page is
  hidden, and fit() clears any stale map transform when no gesture is
  active. Verified by running the shipped gesture code in a Node harness
  with numeric pointer ids: pinch-out preview scale(2) clears on lift and
  commits exactly one integer zoom 11->12; pinch-in scale(0.5) clears and
  commits 12->11; string ids still work — 8/8 assertions pass.
- Media page: was a floating translucent panel with the map visible
  through and around it; now a full-stage screen with a solid background,
  like the Weather prototype screen — content padded past the rail, rail
  still on top, no map showing anywhere.

## 2026-11-29 — v0.6.0 (GNav like Google Maps, Apps restored, all menus real)

- GNav rebuilt to match the Google Maps screenshot: the Google map fills
  the whole stage with a floating "Find a place" pill on top, a "Your
  location" pill, and a Directions bottom sheet with Drive / Two-wheeler /
  Walk mode circles plus a Public transport row; origin/destination
  fields load real Google directions in the frame.
- Deeplink to the Google Maps app blocked three ways: the frame is
  sandboxed with no popup/top-navigation permission (its "Open app"
  affordances cannot escape), GNav only ever loads output=embed URLs, and
  any maps/intent/geo link or window.open in the page is intercepted and
  routed into GNav with a toast.
- Apps & Web restored in the rail and menu-order editor in the approved
  middle position (Home, GNav, Media, Phone, Weather, Nearby Places,
  Apps & Web, Radio & Podcasts, Notifications, Voice, Calendar, Phone
  Status, Settings last): prototype tile grid where YouTube shows no URL
  box and plays while driving, other sites keep theirs, and sites open in
  a separate sandboxed in-page WebView that never gets the phone bridge.
- Remaining menus are now real full-stage prototype screens with no map
  showing through: Nearby Places (live OpenStreetMap places around the
  phone GPS with distances, category chips, tap to route on Home),
  Radio & Podcasts (bridge stations/podcasts; tapping one becomes the
  phone's media session), Notifications (mirrored from the phone, Clear
  all), Voice (mic orb + example phrases, real speech recognition where
  the WebView offers it, commands act on the dashboard), Calendar
  (current-month grid + phone calendar events), Phone Status (Bridge Live
  cards from bridge status/GPS), and Settings (rail style, app colour,
  the shared menu-order editor, and preference toggles — Reduce motion
  and auto-open Media actually work; Day skin honestly says it isn't in
  this build). Messages stays removed. Home and its map are untouched.
- Honest limits: live external loads (Google embed, Overpass, speech
  recognition) could not be exercised in the sandbox — Naomi's phone
  test is the check for those; the Apps WebView shows an honest note if
  a site refuses framing in the preview.

## 2026-11-29 — v0.6.1 (GNav = full Google Maps web)

- GNav now loads the FULL Google Maps web page (google.com/maps) in its
  frame — not the keyless output=embed frame, and no longer the
  dashboard's own Leaflet map. Naomi's screenshot was right: the embed
  was the limitation. In GNav, Google's own page now provides search with
  Directions, tap-a-place cards (Directions / Start / Save / Share),
  long-press pin drops with place cards, and one-finger pan.
- The dashboard's chrome stays on top: the "Find a place" pill loads
  google.com/maps/search/<place>, and the Directions sheet (Drive /
  Two-wheeler / Walk / Public transport) loads real google.com/maps/dir
  routes with the matching travel mode; "Your location" resolves to the
  phone's GPS.
- Deeplink to the Google Maps app stays blocked three ways: the frame is
  sandboxed without popup/top-navigation permission (so Google's "Open
  app" button can't escape), GNav only ever sets google.com/maps web URLs
  in its own frame, and any maps/intent/geo link or window.open in the
  page is still intercepted into GNav.
- Home and every other screen are untouched. (v0.6.0's GNav-on-Leaflet
  build was in the preview only; it never reached GitHub/Railway.)
- Honest limit: the test sandbox blocks google.com entirely, so the live
  Google page itself couldn't be exercised here — Naomi's phone is the
  check for that, as with previous GNav builds.

## 2026-11-29 — v0.6.2 (GNav Google map moved into viewable area)

- Fixed: the Google Maps frame started at the stage's top-left corner,
  so Google's own search box and directions panel — which Google anchors
  at the frame's top-left — rendered hidden behind the dashboard rail on
  the left and the dashboard's "Find a place" pill on top; only slivers
  peeked out. The frame is now inset within its layer to the viewable
  area: it starts right of the rail (160px clearance, 324px when the rail
  shows labels) and below the top chrome band, and fills the rest of the
  stage, so Google's whole page — panel included — is on screen.
  Switching the rail style re-insets the frame immediately. Home and all
  other screens are untouched, and the Google Maps app deeplink stays
  blocked.
- Honest limit: the live Google page itself couldn't be exercised in the
  sandbox (google.com blocked there) — Naomi's phone is the check for
  Google's panel rendering inside the now fully visible frame.

## 2026-11-29 — v0.6.3 (map black areas, GNav broken page)

- Home map black areas: the pinch/twist preview used to transform the
  whole map layer — background and all — so pinching in shrank the layer
  itself and exposed the near-black page behind it as black bars, and
  the tile square (exactly one stage diagonal wide) had no spare margin.
  The preview now transforms only the map element, composed with the
  bearing in a single transform; the layer never moves; the tile square
  is 1.6x the diagonal; and the painted pinch scale is floored at the
  coverage limit (0.78) while the release still commits the fingers'
  true zoom — no black area at any point of a zoom or twist. Verified
  by simulation (0 coverage failures across 11 bearings x 7 anchors x
  5 scales x 3 drifts x 8 stage points) and a jsdom drive of the
  shipped code.
- GNav broken page: the full google.com/maps page cannot live in a
  frame — Google answers it with X-Frame-Options: SAMEORIGIN (read off
  the live response headers), which is exactly the broken-page icon in
  the video. GNav now loads Google's frameable embed endpoint instead,
  verified by real GETs (view/search/directions forms each return HTTP
  200 with NO X-Frame-Options on the final response), with the
  dashboard's own "Find a place" pill (loads the place in the embed)
  and Directions sheet (loads a real Google route in the embed: Drive /
  Two-wheeler / Walk / Public transport); the Google Maps app deeplink
  stays blocked.
- Trade-off: the embed cannot restore the full page's in-frame place
  cards or long-press pin drops — those exist only on the page Google
  refuses to frame.

## 2026-11-29 — v0.6.4 (GNav oversized and movable)

- Fixed GNav being oversized and movable. The Google Maps frame was
  sized in screen pixels, so Google rendered its map at native size —
  on the portrait phone (dashboard scaled to ~0.21) that meant giant
  labels, a giant pin and very little map beside the shrunken dashboard.
  The frame is now laid out at the dashboard's 1920x960 design size and
  scaled by fit() together with the stage, so Google's map renders at
  the dashboard's own scale on every screen while keeping the exact
  same on-screen footprint (right of the rail, below the "Find a place"
  band) and the blocked app deeplink.
- The page is also viewport-locked now (no pinch-zoom, no overscroll
  drag), so the fixed dashboard can't be moved or left zoomed in the
  phone browser. Home and all other screens are untouched.
- Honest limit: live Google rendering inside the frame can't be
  exercised in the sandbox (google.com blocked there) — Naomi's phone
  is the check.

## 2026-11-29 — v0.6.5 (GNav place-card Directions button)

- Fixed the dead Directions button in GNav's place card. Diagnosis: the
  circled button is drawn by Google inside the cross-origin embed, where
  it is a link that opens the route in a new browser tab — and the GNav
  frame's sandbox deliberately has no popup permission, because that same
  permission is what would let Google's "Open app" button escape to the
  Maps app. So the browser silently swallowed every tap, and since the
  frame is cross-origin the page cannot see or reroute clicks inside it;
  relaxing the sandbox for that one button would reopen the deeplink.
- Fix: a GNav search now also geocodes the place (Nominatim). When the
  geocode lands, the frame swaps to the pin view at the place's
  coordinates and the dashboard shows its OWN place card in the same
  top-left spot — place name, address, and a blue Directions button
  that actually works: tapping it fills the Directions sheet's
  destination with the place and routes from the phone's GPS at once,
  using the place's exact coordinates, with the sheet left open so
  Drive/Two-wheeler/Walk/Public transport still re-route. The bottom
  Directions button also pre-fills the sheet with the shown place. If
  geocoding fails, the previous embed search stands unchanged and the
  sheet still pre-fills the searched name.
- Honest limit: a place tapped directly on the map inside GNav still
  raises Google's own in-frame card, whose new-tab buttons stay blocked
  by the same sandbox — the page cannot know which place was tapped
  across the frame boundary — but the dashboard's Directions button/
  sheet remains the working route from there. Home and all other
  screens are untouched, and the deeplink stays blocked.
- Test: jsdom harness driving the shipped page, 27/27 assertions pass
  (search -> geocode -> pin view + dashboard card, Directions routes
  by coordinates, walk re-routing, geocode-failure fallback, late
  geocode guard). Live Google/Nominatim traffic couldn't be exercised
  in the sandbox — Naomi's phone is the check.

## 2026-11-29 — v0.7.0 (Radio/Podcasts play sound, Media complete, audio-focus rules)

- Radio & Podcasts now actually plays sound. Root cause: stations
  existed only as fake media-session metadata — no stream address and
  no audio player existed anywhere. Now every station/episode carries
  a real stream URL (verified live: SomaFM Groove Salad and Fluid, BBC
  World Service, two real NPR Up First podcast episodes) and the
  dashboard plays them with its own audio player: tapping a station
  starts real playback, pauses the phone's own media (audio focus),
  and opens the Media screen.
- Media page is a complete working player, not static: live now-playing
  from the phone's media session via the bridge (title, artist, album
  art, position, duration), working Previous / Play-Pause / Next, the
  Samsung One UI progress bar with tap-to-seek, a tappable queue,
  volume slider (drives the stream player's volume while a stream
  plays, the phone's media volume otherwise). Home media pill stays in
  sync with it.
- Audio-focus rules defined and implemented (one source at a time):
  station/podcast tap pauses the phone and starts the stream; phone
  queue tap (or the phone starting playback) stops the stream and
  returns to the phone session; Next/Prev step within the current
  source only and never mix lists; Play/Pause and volume act on the
  current source. Current source labelled identically on the Home pill
  and Media screen — "Radio — Live", "Radio — Podcast", or
  "Phone — Spotify" — and the Media queue header names the phone's app
  even while a stream is current, since the queue is always the
  phone's list.
- Next/Prev-during-stream bug fixed: streamStep now steps only through
  the station/episode list (re-derives position from the loaded stream
  itself), loads the target's stream URL and sets it playing.
- Swap: Bayon Radio FM 95.0 and RFI replaced — neither has a working
  public stream (Bayon's listed unavailable; RFI's endpoint no longer
  answers); Groove Salad and BBC World Service took their places. A
  working Bayon stream URL can be dropped straight back in.
- Test: 30/30 + 52/52 harness assertions pass (Next steps Groove Salad
  -> Lo-fi -> BBC -> Tech in Khmer -> Daily Commute -> wraps to Groove
  Salad, Prev wraps back, via Media and Home-pill buttons; source
  labels; queue tap returns to phone; phone play takes session back).
  Honest limit: audible playback itself couldn't be exercised in the
  sandbox (jsdom can't decode audio, external hosts blocked) — streams
  verified at HTTP level; Naomi's phone is the final sound check.

## 2026-11-29 — v0.7.1 (Radio and phone music are separate screens)

- Radio & Podcasts and phone music are now two clearly separate play
  screens. Diagnosis of "not working again": the two NPR podcast
  episodes were linked through signed Spotify-prefix
  (prfx.byspotify.com) URLs that expire — they now use the direct
  Simplecast episode URLs (verified live, HTTP 206 audio/mpeg). Live
  stations re-verified with browser-style requests: SomaFM Groove
  Salad and Fluid return 200 audio/mpeg, BBC World Service returns
  200 audio/mpeg to a real GET / Range request (it only refuses HEAD
  and bounded-range probes, which is why it looked dead).
- The Radio screen now has its own player bar: tapping a station or
  episode plays it and stays on the Radio screen, showing the title, a
  LIVE/PODCAST badge, a "Connecting..." state while the stream buffers,
  Prev/Play-Pause/Next station, a Stop button, episode progress with
  seek, and a stream-only volume slider; tapping the loaded station's
  row pauses/resumes it.
- The Media screen is now the phone music's screen only: its track,
  progress, transport, queue, and volume always read and drive the
  phone session, and while a stream owns the sound a banner names it
  ("Radio — Podcast is playing: ...") with Open Radio & Podcasts and
  Stop buttons. The Home pill still follows whichever source is
  current and is labelled accordingly, and tapping it now opens the
  screen that owns that source. One-source-at-a-time rules unchanged:
  starting a station pauses the phone, and starting phone music
  (queue tap or the Media screen's Play) stops the stream.
- Test: 37/37 + 8/8 harness assertions pass. Honest limit: audible
  playback itself can't be exercised in the sandbox — streams verified
  at HTTP level; Naomi's phone is the final sound check.

## 2026-11-29 — v0.7.2 (Radio Browser directory added)

- Radio Browser (radio-browser.info) is now integrated into the Radio &
  Podcasts screen. On opening the screen it discovers a mirror via
  all.api.radio-browser.info/json/servers (falling back to at1/nl1/de1,
  never one hardcoded host), fetches the Cambodia Top-20 by votes, and
  renders it as a "Cambodia" section — HTTPS streams first, broken/
  duplicate entries dropped — above the existing curated stations, now
  headed "Featured".
- A search box (debounced) searches Cambodia first and falls back to
  the worldwide directory only when nothing in Cambodia matches, with
  the heading naming the scope. Directory and search stations play
  their url_resolved in the same shared audio element under the same
  audio-focus rules, and Next/Prev step within whichever list the
  current stream came from.
- The last good Cambodia list is cached in localStorage: if the
  directory is unreachable the saved list shows with a "Directory
  unavailable — showing saved stations" note (and an honest
  unavailable message when there is no cache), while Featured keeps
  working. No Bayon entry was invented — it isn't in Radio Browser.
- Test: 34-assertion jsdom harness (stubbed fetch + media) passes;
  KH endpoint also confirmed live with curl. Audible playback itself
  still can't be exercised in the sandbox — streams play through the
  same shared audio element and focus rules already proven for
  Featured stations.

## 2026-11-29 — v0.7.3 (Radio separated by categories)

- The Radio & Podcasts screen is now organized by categories. A chip
  row under the search box — All · Cambodia · Music · News & Talk ·
  Podcasts — regroups the same stations: All keeps the familiar
  Cambodia section (the KH stations from Radio Browser, shown first)
  over Featured; the Cambodia chip splits the KH stations by their
  directory tags into Cambodia — Music (Hang Meas, Pop Radio 21,
  Family FM, Sweet FM), Cambodia — News & Talk (Phnom Penh Radio FM
  103, RNK FM 96, LDP Radio) and Cambodia — More stations; Music mixes
  the Featured music stations with KH music stations, News & Talk
  pairs BBC World Service with the KH news/talk stations, and Podcasts
  holds the episodes.
- Playback is unchanged: tapping any row plays it in the Radio
  screen's own player under the same one-source-at-a-time rules, and
  Next/Prev steps only within the list the stream started from.
- Test: 37-assertion jsdom harness passes. Audible playback still
  can't be exercised in the sandbox — streams were already verified
  at HTTP level in prior builds; Naomi's phone is the final sound
  check.

## 2026-11-29 — v0.7.4 (Session saved — carry from last session)

- The dashboard now remembers the last session. Everything is saved
  in localStorage under one new versioned key, nightmap.session.v1
  — Settings (app colour, left menu style icons-only vs icon+name,
  menu order, and all Settings toggles), the last open screen, the
  Home map (position, zoom, bearing, and Road/Satellite/Both mode),
  and media/radio state (current source, last station/podcast/phone
  track, radio category, both volumes, podcast position, and play
  state). On load it all restores silently and the app resumes
  where the driver left off — a saved station/podcast reloads at
  its saved volume and position and restarts if it was playing (or
  stays loaded and paused if the browser blocks autoplay).
- Saved places keep their existing nightmap.places.v1 key, and the
  Radio Browser Cambodia cache keeps its existing key with the
  older v1 cache still read as a fallback. Nothing that was
  in-memory-only (menu order, accent, rail style) resets on reload
  anymore.
- Test: verified live in the audit probe — Ocean Blue + Icon+name
  rail + Radio screen restored after reload, and Road map mode
  restored. Menu-order drag and actual stream playback/resume were
  not live-driven in the sandbox (no drag action; stream hosts
  blocked there), so those rest on source review.

## 2026-11-29 — v0.7.5 (GNav centre pill + Google blue dot)

- GNav: the "Your location" pill is now always visible at the
  bottom of the GNav screen (previously it only appeared while the
  Directions sheet was open), so the map can be re-centred on the
  phone's GPS at any time — tapping it works exactly as before.
- Home map: the GPS dot is now Google's blue dot (#4285F4 fill,
  white ring, light-blue halo) instead of following the app accent
  colour, and it re-reads the phone's GPS every few seconds so it
  follows the phone as it moves, like Google Maps.
- Test: source-verified; no other code hides the pill, and the dot
  no longer recolours when the app accent changes (the route line
  still follows the accent). Live GPS movement on the phone is the
  final check.

## 2026-11-29 — v0.7.6 (GNav "Your location" no red pin)

- GNav: gnavViewUrl() now centres with ll=<lat>,<lng> instead of
  q=<lat>,<lng>, so Google's embed centres on the phone's GPS
  without dropping a red pin. Search pins and directions still
  use q=/saddr/daddr as before.
- Honest limit noted in code: Google's embed has no blue-dot
  location layer — centring without a pin is the closest it gets,
  and the real blue dot lives on the Home map.
- Test: source-verified; live blue-dot rendering inside Google's
  cross-origin embed cannot be verified from the page.

## 2026-11-29 — v0.7.7 (Slim Phone)

- Phone is now a slim full-stage screen (favourites row, recent
  calls with missed/incoming/outgoing icons, tap a row to call
  back, simple dial pad with long-press 0 for +). Calls open an
  in-app call screen with timer and End, logged into Recents.
- Recents persist in the session save (nightmap.session.v1).
- Honest limit: calls stay inside the preview; real dialling
  needs the phone bridge in the car app. No contacts list/search,
  no mute/speaker/keypad — slim by Naomi's pick.
- Test: source-verified (node --check, all 15 new element IDs
  exist, single definitions); live phone behaviour on Naomi's
  phone is the final check.

## 2026-11-29 — v0.7.8 (Nearby Places full)

- Nearby Places now fetches live OpenStreetMap places around the
  phone GPS (Overpass with two fallback mirrors, 20 s per host),
  categories All / Food / Fuel / Parking / Pharmacy / ATM /
  Coffee, nearest first within 4 km.
- Rows show name, category, distance, driving + walking times
  (OSRM; estimated times marked with ~ when OSRM is unreachable).
- Search box searches places by name via Nominatim, biased to
  the GPS area. Tap a place routes to it on Home (route line,
  maneuver card, ETA); star saves it into saved places.
- Honest empty state with Retry when the places service cannot
  be reached — never fake rows. Per-category cache refreshes
  when GPS moves > ~500 m.
- Test: source-verified (node --check); OSRM table + Overpass
  mirror verified live from the VM for Phnom Penh; live rows on
  Naomi's phone are the final check (sandbox blocks the places
  hosts).

## 2026-11-29 — v0.7.9 (Notifications full)

- Notifications is now a full-stage screen grouped by app
  (app icon tile + name + count per group), rows with sender,
  message preview and time.
- Tap a row to open its app via the bridge; swipe a row or tap
  its X to dismiss just that one; Clear all empties the list.
- Red unread badge on the rail item tracks the count live as
  notifications arrive or are dismissed; new arrivals land at
  the top of the open screen, highlighted.
- Mock bridge supplies richer test data (7 notifications across
  Telegram, Messenger, ABA Bank, Gmail, Calendar) and a scripted
  new arrival every ~45 s so the live behaviour can be tried.
- On-screen note: in this preview the notifications are test
  data; live phone notifications need the phone bridge in the
  car app.
- Test: source-verified (node --check, badge/render/dismiss
  wiring checked); live phone notifications are the final check.

## 2026-11-30 — v0.8.0 (Media screen redesign + crisp album art + repeat/shuffle)

- Media screen redesigned from Naomi's reference template
  (dark purple music app), adapted to Night Map: dark theme,
  accent system, 1920x960 stage, rail, solid full-stage
  background. The reference's white card is a dark card here.
- Layout: left column holds "Next composition" cards (the next
  two queue tracks, each with a play button) over the big
  now-playing card (large album art, title/artist, transport,
  waveform progress bar with elapsed/total times, volume);
  right column is the ranked "Up next" card with a See all /
  Show less toggle (first 5 rows, then all).
- Bridge-data audit (Naomi's rule): every reference element was
  checked against what DashboardBridge actually provides. The
  reference's play counts ("8 078 651") and heart buttons are
  NOT carried over — the bridge has no play-count or like data,
  and none is invented. The ranked list shows only queue
  position, title, artist, duration and the PLAYING marker.
  Queue tracks carry no per-track art from the bridge, so
  card/row thumbs are the track's initial on an accent tile,
  never a borrowed cover. No other reference element was
  dropped; repeat/shuffle are in (see below).
- Progress bar restyled as the reference's waveform bars
  (dim bars, accent played bars, dot thumb, tap to seek);
  the Home pill keeps its One UI sine wave. Transport, queue
  tap (playIndex), volume and the one-source audio-focus rules
  are unchanged, as is the "Radio — … is playing" banner.
- Album art no longer blurs: a small phone-supplied cover is
  shown at its natural size (contain, no smoothing upscale)
  instead of stretched. When the phone art is small or missing,
  a larger cover for the exact track is looked up from the
  free, no-key iTunes Search API (100px art upgraded to 600px),
  cached per track (including "nothing found"); only a cover
  whose track AND artist both match is ever used, and the
  phone's own art always wins when it is big enough. A failed
  lookup leaves the phone art exactly as it is.
- Repeat / shuffle buttons added to the transport (off /
  repeat-all / repeat-one with a "1" badge; shuffle on/off),
  wired to new PhoneBridge methods getRepeatMode /
  setRepeatMode / getShuffleMode / setShuffleMode. Those
  methods do NOT exist in the car bridge yet — until the native
  side ships them the buttons grey out honestly (disabled,
  "not offered by this music app") instead of faking a state.
  The preview mock implements them so the buttons can be
  tried. Pending native work: DashboardBridge must read/write
  the session's PlaybackState repeatMode/shuffleMode, and
  getMedia() should return the largest bitmap the media
  session offers instead of the small one.
- Test: node --check clean, all element IDs resolve, jsdom
  harness build-media-smoke.js 58/58 (layout, next cards,
  ranked list with no play counts/hearts, transport, progress,
  seek, repeat/shuffle cycle + grey-out, See all, iTunes
  lookup match/no-match, small-art native sizing). Build-63
  harness re-run 53/54 — the one failure is the known
  pre-existing gnavHide count check superseded by build 65.
  Live look on Naomi's phone and real album art are the final
  check. Not pushed — awaiting her approval of the look.
