/* ============================================================================
   mock-bridge.js — STANDALONE TEST ONLY.
   A fake window.AndroidBridge that mimics the REAL AionLink bridge contract
   (see DashboardBridge.kt in AionLink Open X, build 56) so the Night Map Home
   can be tested in a plain browser with no phone and no car.

   Real contract (synchronous getters returning JSON strings; the page wraps
   them as window.PhoneBridge, exactly like carhome/dashboard.html):
     getStatus()  -> {name, battery:int, charging:bool, signalBars:int,
                      network:"Wi-Fi"/"Mobile"/"Offline", wifi:SSID, bluetooth}
     getMedia()   -> {title, artist, album:"", app, isPlaying:bool,
                      positionSec, durationSec, route, art:"data:image/jpeg;base64,…"|""}
     getLocation()-> {speedKmh:int (-1 = no permission), lat, lng, place}
     getNav()     -> {active:bool, title, text}
     mediaPlayPause() / mediaNext() / mediaPrev() / mediaSeek(seconds:int)
     openApp(pkg) / dial(number) / isPreview() / exitPreview()
     openBrowser(url) -> returns false here (no native browser mode in the test)

   Test-only extensions (NOT in the real bridge contract — the page's
   PhoneBridge wrappers degrade honestly when a bridge lacks them):
     getQueue()   -> {index, queue:[{title, artist, durationSec}]}
     mediaPlayIndex(i)
     getCalls()   -> [{name, number, when, type:"in"|"out"|"missed"}]
     getMessages()-> [{id, name, time, unread, preview, messages:[{from, text, time}]}]
     sendMessage(threadId, text) -> true, appends to the fake thread
     dial(number) stays false: the mock phone cannot place real calls.
     getStations()-> [{title, sub, live:bool, durationSec, url}]  (Radio & Podcasts;
                      url is the real stream/episode address — the page plays it
                      itself with its own audio element, which is where the sound
                      in this browser test comes from)
     playStation(i) -> true: the station becomes the media session
     getVolume()  -> {level:0..100}  (fake phone media volume)
     setVolume(level) -> true
     getNotifications() -> [{id, app, pkg, sender, text, when}]  (newest first;
                      new ones arrive on a timer while the test runs and are
                      pushed to the page, like the phone pushing them)
     dismissNotification(id) -> true, removes just that one
     clearNotifications() -> true, empties the list
     openApp(pkg)   -> true here: the fake phone "opens" the app (nothing
                      visible happens in the browser; the page says so)
     getEvents()  -> [{date:"YYYY-MM-DD", title, sub, tag}]  (phone calendar)

   Fake data: Naomi's phone, Phnom Penh, one mock track ("Midnight City" / M83,
   243 s, starts paused at 1:24 so the play button does something visible).
   GPS speed drifts 44-48 km/h. Nothing here leaves the browser.
   ========================================================================== */
(function () {
  "use strict";

  var ART = "data:image/jpeg;base64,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"; /* replaced at build time with a data: URI */

  var TRACKS = [
    { title: "Midnight City", artist: "M83", album: "", app: "Spotify", dur: 243, start: 84 },
    { title: "Nightcall", artist: "Kavinsky", album: "", app: "Spotify", dur: 255, start: 0 },
    { title: "Resonance", artist: "HOME", album: "", app: "Spotify", dur: 211, start: 0 }
  ];
  var trackIdx = 0, pos = TRACKS[0].start, playing = false;
  var speed = 46, speedTick = 0;

  /* Fake call log + message threads for the Phone / Messages screens. */
  var CALLS = [
    { name: "Sophea Chan", number: "+855 12 555 014", when: "Today 09:41", type: "in" },
    { name: "Dara Meas", number: "+855 16 555 207", when: "Today 08:15", type: "missed" },
    { name: "Kosal Pich", number: "+855 97 555 933", when: "Yesterday 18:02", type: "out" },
    { name: "Malis Ros", number: "+855 11 555 388", when: "Yesterday 12:30", type: "in" },
    { name: "Unknown", number: "+855 69 555 741", when: "Mon 20:44", type: "missed" }
  ];
  var THREADS = [
    { id: "t1", name: "Sophea Chan", unread: 1, messages: [
      { from: "them", text: "Are we still meeting at the riverside at 6?", time: "09:38" },
      { from: "them", text: "Traffic on Norodom looks bad today", time: "09:41" }
    ] },
    { id: "t2", name: "Dara Meas", unread: 0, messages: [
      { from: "me", text: "I will send the files tonight", time: "08:02" },
      { from: "them", text: "No rush, tomorrow is fine", time: "08:15" }
    ] },
    { id: "t3", name: "Kosal Pich", unread: 2, messages: [
      { from: "them", text: "The car passed its inspection", time: "Yesterday" },
      { from: "them", text: "Photos from Sunday are in the shared album", time: "Yesterday" }
    ] }
  ];
  /* Fake radio stations / podcast episodes, notifications and
     calendar events for the Radio, Notifications and Calendar
     screens (same test-only extension pattern as calls/queue). */
  /* Every entry carries a REAL stream/episode url (checked live
     2026-11-29) — the page plays it with its own <audio> element.
     Bayon Radio FM 95.0 and RFI used to head this list, but neither
     has a working public stream (Bayon's is listed as unavailable
     by the directories and only dead 2012 http links remain; RFI's
     old endpoint no longer answers), so they were swapped for
     streams that actually play rather than left at the top of the
     list silently doing nothing. Podcast episodes are real episodes
     from NPR's Up First feed (durations from the feed), linked by
     their direct Simplecast episode urls — NOT the Spotify-prefix
     (prfx.byspotify.com) forms, which are signed and expire, and
     were why the episodes silently stopped playing again. BBC
     World Service answers a browser's media requests (GET, Range
     bytes=0-) with the live mp3 stream; it only refuses HEAD and
     bounded-range probes. All urls re-verified live 2026-11-29. */
  var STATIONS = [
    { title: "Groove Salad", sub: "SomaFM · ambient beats for night driving", live: true, durationSec: 0, url: "https://ice1.somafm.com/groovesalad-128-mp3" },
    { title: "Night Drive — Lo-fi Beats", sub: "SomaFM Fluid · streaming station, calm for night driving", live: true, durationSec: 0, url: "https://ice1.somafm.com/fluid-128-mp3" },
    { title: "BBC World Service", sub: "World news stream", live: true, durationSec: 0, url: "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service" },
    { title: "Tech in Khmer", sub: "Podcast · tech headlines episode (Up First, NPR)", live: false, durationSec: 862, url: "https://npr.simplecastaudio.com/d52bee4a-b10a-40f8-9417-45064e6b8632/episodes/05ff6b5d-36fd-41f4-aefe-0e92b0dd24d5/audio/128/default.mp3" },
    { title: "The Daily Commute", sub: "Podcast · today's episode (Up First, NPR)", live: false, durationSec: 743, url: "https://npr.simplecastaudio.com/d52bee4a-b10a-40f8-9417-45064e6b8632/episodes/a275f0a7-48cf-4f04-96fe-c3202580075b/audio/128/default.mp3" }
  ];
  var phoneVolume = 70; /* fake phone media volume, 0..100 */
  var repeatMode = 0; /* 0 off, 1 all, 2 one — fake phone repeat state */
  var shuffleMode = false; /* fake phone shuffle state */
  var radioNow = null; /* station object while radio is the media session */
  var NOTIFS = [
    { id: "n1", app: "Telegram", pkg: "org.telegram.messenger", sender: "Family group", text: "We are outside, take your time", when: "2 min" },
    { id: "n2", app: "Telegram", pkg: "org.telegram.messenger", sender: "Dara Meas", text: "Sent the location — see you there", when: "9 min" },
    { id: "n3", app: "Messenger", pkg: "com.facebook.orca", sender: "Mum", text: "Did you eat yet?", when: "26 min" },
    { id: "n4", app: "ABA Bank", pkg: "com.aba.mobile", sender: "ABA Bank", text: "Payment received — $50.00 from Dara Meas", when: "1 h" },
    { id: "n5", app: "ABA Bank", pkg: "com.aba.mobile", sender: "ABA Bank", text: "Your KHQR payment at Brown Coffee was $4.25", when: "2 h" },
    { id: "n6", app: "Gmail", pkg: "com.google.android.gm", sender: "FTB SharePoint", text: "FTB_Initiatives_Corporate_Retail_v2.3 was shared with you", when: "2 h" },
    { id: "n7", app: "Calendar", pkg: "com.google.android.calendar", sender: "Calendar", text: "Tomorrow 09:00 — FTB tracker review", when: "3 h" }
  ];
  /* Scripted arrivals: while the hosted test runs, a new fake
     notification lands every ~45 s (first after ~20 s) and is
     pushed to the page, so the live top-of-list arrival and the
     rail badge can be tried without a phone. The pool cycles;
     ids stay unique. */
  var NOTIF_ARRIVALS = [
    { app: "Telegram", pkg: "org.telegram.messenger", sender: "Sophea Chan", text: "We are leaving in 10 minutes", when: "now" },
    { app: "Messenger", pkg: "com.facebook.orca", sender: "Kosal Pich", text: "The photos from Sunday are up", when: "now" },
    { app: "Gmail", pkg: "com.google.android.gm", sender: "Cellcard", text: "Your monthly bill is ready", when: "now" },
    { app: "Telegram", pkg: "org.telegram.messenger", sender: "Family group", text: "Dinner is at 7, don't be late", when: "now" },
    { app: "ABA Bank", pkg: "com.aba.mobile", sender: "ABA Bank", text: "Salary received — November", when: "now" }
  ];
  var notifArrivalIdx = 0, notifArrivalSeq = 100;
  function arriveNotification() {
    var a = NOTIF_ARRIVALS[notifArrivalIdx % NOTIF_ARRIVALS.length];
    notifArrivalIdx += 1; notifArrivalSeq += 1;
    NOTIFS.unshift({ id: "n" + notifArrivalSeq, app: a.app, pkg: a.pkg, sender: a.sender, text: a.text, when: a.when });
    if (NOTIFS.length > 14) NOTIFS.length = 14;
    pushNotifications();
    setTimeout(arriveNotification, 45000);
  }
  setTimeout(arriveNotification, 20000);
  var EVENTS = [
    { date: "2026-11-18", title: "Anniversary dinner photos", sub: "Shared album reminder · from your phone photos", tag: "18 Nov" },
    { date: "2026-11-29", title: "Family lunch", sub: "Riverside · 12:30", tag: "Today" },
    { date: "2026-11-30", title: "FTB tracker review", sub: "Work · recurring, Monday 09:00", tag: "Mon" },
    { date: "2026-12-02", title: "Car service", sub: "GAC service centre · 10:00", tag: "2 Dec" }
  ];
  function pushNotifications() {
    setTimeout(function () {
      if (window.PhoneBridge && window.PhoneBridge._push) window.PhoneBridge._push("notifications");
    }, 60);
  }

  function pushMessages() {
    setTimeout(function () {
      if (window.PhoneBridge && window.PhoneBridge._push) window.PhoneBridge._push("messages");
    }, 60);
  }

  function pushMedia() {
    /* Simulate the native _push('media') the car sends when playback changes. */
    setTimeout(function () {
      if (window.PhoneBridge && window.PhoneBridge._push) window.PhoneBridge._push("media");
    }, 60);
  }

  window.AndroidBridge = {
    getStatus: function () {
      return JSON.stringify({
        name: "Galaxy S24 · Naomi's phone (mock)",
        battery: 78, charging: false, signalBars: 4,
        network: "Wi-Fi", wifi: "Home Wi-Fi", bluetooth: "Connected"
      });
    },
    getMedia: function () {
      if (radioNow) {
        return JSON.stringify({
          title: radioNow.title, artist: radioNow.sub, album: "", app: "Radio & Podcasts",
          isPlaying: playing, positionSec: 0, durationSec: radioNow.durationSec || 0,
          route: "Car speakers via Bluetooth", art: ""
        });
      }
      var t = TRACKS[trackIdx];
      return JSON.stringify({
        title: t.title, artist: t.artist, album: t.album, app: t.app,
        isPlaying: playing, positionSec: Math.floor(pos), durationSec: t.dur,
        route: "Car speakers via Bluetooth", art: ART
      });
    },
    getLocation: function () {
      return JSON.stringify({ speedKmh: Math.round(speed), lat: 11.5449, lng: 104.8922, place: "Phnom Penh" });
    },
    getNav: function () {
      return JSON.stringify({ active: false, title: "", text: "" });
    },
    mediaPlayPause: function () { playing = !playing; pushMedia(); },
    mediaNext: function () { radioNow = null; trackIdx = (trackIdx + 1) % TRACKS.length; pos = 0; playing = true; pushMedia(); },
    mediaPrev: function () {
      if (radioNow) { radioNow = null; pos = 0; playing = true; pushMedia(); return; }
      if (pos > 3) { pos = 0; }
      else { trackIdx = (trackIdx + TRACKS.length - 1) % TRACKS.length; pos = 0; }
      playing = true; pushMedia();
    },
    mediaSeek: function (sec) {
      var t = TRACKS[trackIdx];
      pos = Math.max(0, Math.min(t.dur, sec | 0)); pushMedia();
    },
    getQueue: function () {
      return JSON.stringify({
        index: trackIdx,
        queue: TRACKS.map(function (t) {
          return { title: t.title, artist: t.artist, durationSec: t.dur };
        })
      });
    },
    mediaPlayIndex: function (i) {
      if (i >= 0 && i < TRACKS.length) { trackIdx = i; pos = 0; playing = true; pushMedia(); }
    },
    getCalls: function () { return JSON.stringify(CALLS); },
    getMessages: function () {
      return JSON.stringify(THREADS.map(function (t) {
        var last = t.messages[t.messages.length - 1];
        return {
          id: t.id, name: t.name, unread: t.unread,
          time: last ? last.time : "", preview: last ? last.text : "",
          messages: t.messages
        };
      }));
    },
    sendMessage: function (id, text) {
      var th = null;
      THREADS.forEach(function (t) { if (t.id === id) th = t; });
      if (!th) return false;
      th.messages.push({ from: "me", text: String(text), time: "Now" });
      th.unread = 0;
      setTimeout(function () {
        th.messages.push({ from: "them", text: "Okay, sounds good.", time: "Now" });
        pushMessages();
      }, 1600);
      return true;
    },
    getStations: function () { return JSON.stringify(STATIONS); },
    playStation: function (i) {
      if (i < 0 || i >= STATIONS.length) return false;
      radioNow = STATIONS[i]; playing = true; pushMedia();
      return true;
    },
    getVolume: function () { return JSON.stringify({ level: phoneVolume }); },
    getRepeatMode: function () { return JSON.stringify({ mode: repeatMode, supported: true }); },
    setRepeatMode: function (mode) {
      var v = Math.round(Number(mode));
      if (!isFinite(v) || v < 0 || v > 2) return false;
      repeatMode = v; return true;
    },
    getShuffleMode: function () { return JSON.stringify({ enabled: shuffleMode, supported: true }); },
    setShuffleMode: function (on) { shuffleMode = !!on; return true; },
    setVolume: function (level) {
      var v = Math.round(Number(level));
      if (!isFinite(v)) return false;
      phoneVolume = Math.max(0, Math.min(100, v));
      return true;
    },
    getNotifications: function () { return JSON.stringify(NOTIFS); },
    dismissNotification: function (id) {
      var before = NOTIFS.length;
      NOTIFS = NOTIFS.filter(function (n) { return n.id !== id; });
      if (NOTIFS.length !== before) pushNotifications();
      return true;
    },
    clearNotifications: function () { NOTIFS = []; pushNotifications(); return true; },
    getEvents: function () { return JSON.stringify(EVENTS); },
    openApp: function (pkg) { return true; },
    dial: function (number) { return false; },
    isPreview: function () { return false; },
    exitPreview: function () {},
    openBrowser: function (url) { return false; }
  };

  /* 1-second ticker: position advances while playing; GPS speed drifts. */
  setInterval(function () {
    if (playing) {
      pos += 1;
      if (pos >= TRACKS[trackIdx].dur) {
        trackIdx = (trackIdx + 1) % TRACKS.length; pos = 0;
      }
      pushMedia();
    }
    speedTick += 1;
    if (speedTick % 4 === 0) speed = 44 + Math.random() * 4;
  }, 1000);
})();
