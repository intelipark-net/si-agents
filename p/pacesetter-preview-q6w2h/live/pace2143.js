/**
 * PaceSetter v2.1.44 — music stability, offline songs, run captures, start ring.
 * Loads before the app module. The song cache name is pacesetter-offline-music
 * and is not tied to the build or the share2152 token.
 */
(function () {
  "use strict";
  if (window.__ps2143) return;

  var MUSIC = "pacesetter-offline-music";
  var LEGACY = ["pacesetter-music-v1", "pacesetter-music-v2"];
  var TRACKS = [
    { id: "vivaldi-winter-1", src: "music/vivaldi-winter-1-allegro-non-molto.m4a" },
    { id: "egmont-overture", src: "music/egmont-overture.m4a" },
    { id: "dvorak-9-4-allegro-con-fuoco", src: "music/dvorak-9-4-allegro-con-fuoco.m4a" },
    { id: "coriolan-overture", src: "music/coriolan-overture.m4a" },
  ];
  var POOL = 10;
  var KEEP_MS = 72 * 60 * 60 * 1000;
  var DB = "pacesetter-run-media";
  var KEY = "ps.capture";
  var STEPS = [0, 100, 200, 300, 400, 500];

  var downloaded = [];
  var pick = null;
  var applied = false;
  var shotsFired = 0;
  var clipsFired = 0;
  var runId = "run";
  var dbp = null;

  function throttle(fn) {
    var last = 0;
    var pending = null;
    var timer = 0;
    return function (ev) {
      var now = performance.now();
      var wait = 40 - (now - last);
      if (wait <= 0) {
        last = now;
        pending = null;
        fn.call(this, ev);
        return;
      }
      pending = ev;
      var target = this;
      if (!timer) {
        timer = setTimeout(function () {
          timer = 0;
          if (!pending) return;
          last = performance.now();
          var e = pending;
          pending = null;
          fn.call(target, e);
        }, wait);
      }
    };
  }

  var add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opt) {
    if ((type === "devicemotion" || type === "deviceorientation" || type === "deviceorientationabsolute") && typeof fn === "function" && !fn.__psThrottled) {
      var wrapped = throttle(fn);
      wrapped.__psThrottled = true;
      return add.call(this, type, wrapped, opt);
    }
    return add.call(this, type, fn, opt);
  };

  if (typeof Accelerometer === "function") {
    var Accel = Accelerometer;
    var WrappedAccel = function (opts) {
      var o = {};
      if (opts) for (var k in opts) o[k] = opts[k];
      o.frequency = Math.min(25, Number(o.frequency) || 25);
      return new Accel(o);
    };
    WrappedAccel.prototype = Accel.prototype;
    window.Accelerometer = WrappedAccel;
  }

  function setting() {
    var on = true;
    var everyM = 500;
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && typeof raw === "object") {
        if (typeof raw.on === "boolean") on = raw.on;
        if (STEPS.indexOf(raw.everyM) >= 0) everyM = raw.everyM;
      }
    } catch (e) {}
    return { on: on, everyM: everyM };
  }
  function saveSetting(s) {
    try { localStorage.setItem(KEY, JSON.stringify({ on: !!s.on, everyM: s.everyM })); } catch (e) {}
  }
  try {
    if (localStorage.getItem("ps.countdownS") === "10") localStorage.setItem("ps.countdownS", "3");
  } catch (e) {}

  function openDb() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB, 1);
      req.onupgradeneeded = function () { req.result.createObjectStore("items", { keyPath: "id" }); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbp;
  }
  function txDone(tx) {
    return new Promise(function (resolve, reject) {
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
      tx.onabort = function () { reject(tx.error); };
    });
  }
  function allItems() {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("items", "readonly");
        var req = tx.objectStore("items").getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () { return []; });
  }
  function putItem(item) {
    return openDb().then(function (db) {
      var tx = db.transaction("items", "readwrite");
      tx.objectStore("items").put(item);
      return txDone(tx);
    });
  }
  function prune() {
    var cut = Date.now() - KEEP_MS;
    return allItems().then(function (rows) {
      var drop = rows.filter(function (r) { return r.sent === true && r.createdAt < cut; });
      if (!drop.length) return rows;
      return openDb().then(function (db) {
        var tx = db.transaction("items", "readwrite");
        drop.forEach(function (r) { tx.objectStore("items").delete(r.id); });
        return txDone(tx).then(function () { return rows.filter(function (r) { return !(r.sent === true && r.createdAt < cut); }); });
      });
    });
  }

  function blobOf(canvas) {
    var url = "";
    var mime = "image/jpeg";
    try { url = canvas.toDataURL("image/jpeg", 0.8); } catch (e) { url = ""; }
    if (!url || url.indexOf("image/jpeg") < 0) { url = canvas.toDataURL("image/png"); mime = "image/png"; }
    var bin = atob(url.split(",")[1] || "");
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return Promise.resolve(new Blob([arr], { type: mime }));
  }
  function drawRun(distanceM) {
    var c = document.createElement("canvas");
    c.width = 390;
    c.height = 240;
    var g = c.getContext("2d");
    g.fillStyle = "#0e1216";
    g.fillRect(0, 0, 390, 240);
    g.fillStyle = "#9aa4ad";
    g.font = "700 14px sans-serif";
    g.fillText("NOW", 24, 40);
    g.fillText("AVG", 210, 40);
    g.fillStyle = "#ffd400";
    g.font = "800 36px sans-serif";
    g.fillText((document.getElementById("pace-now") || {}).textContent || "--:--", 24, 86);
    g.fillText((document.getElementById("pace-avg") || {}).textContent || "--:--", 210, 86);
    g.fillStyle = "#fff";
    g.font = "700 20px sans-serif";
    g.fillText((distanceM / 1000).toFixed(2) + " km", 24, 140);
    g.fillText(document.body.dataset.state || "", 24, 172);
    g.fillStyle = "#9aa4ad";
    g.font = "600 12px sans-serif";
    g.fillText("Run screen drawn to canvas (a web page cannot screenshot the phone).", 24, 214);
    return c;
  }

  function remember(kind, atM, blob, mime) {
    var item = {
      id: "media:" + runId + ":" + kind + ":" + atM,
      runId: runId,
      kind: kind,
      atM: atM,
      createdAt: Date.now(),
      mime: mime,
      blob: blob,
      sent: false,
      attempts: 0,
      nextAt: 0,
    };
    return prune().then(function () { return putItem(item); }).then(function () { flush(); return item; });
  }

  function saveShot(atM) {
    return blobOf(drawRun(atM)).then(function (b) {
      if (!b) return null;
      return remember("shot", atM, b, b.type || "image/jpeg");
    });
  }
  function saveClip(atM) {
    var el = document.querySelector("audio");
    if (!el || typeof el.captureStream !== "function" || el.paused) {
      return remember("clip", atM, new Blob(["no-audio-element"], { type: "text/plain" }), "text/plain");
    }
    return new Promise(function (resolve) {
      try {
        var stream = el.captureStream();
        var rec = new MediaRecorder(stream);
        var parts = [];
        rec.ondataavailable = function (e) { if (e.data && e.data.size) parts.push(e.data); };
        rec.onstop = function () {
          var blob = new Blob(parts, { type: rec.mimeType || "audio/webm" });
          resolve(remember("clip", atM, blob, blob.type || "audio/webm"));
        };
        rec.start();
        setTimeout(function () { try { rec.stop(); } catch (e) { resolve(remember("clip", atM, new Blob(), "audio/webm")); } }, 4000);
      } catch (e) {
        resolve(remember("clip", atM, new Blob(["clip-failed"], { type: "text/plain" }), "text/plain"));
      }
    });
  }

  function onDistance(m) {
    var cfg = setting();
    if (!cfg.on || !(m >= 0)) return;
    if (cfg.everyM >= 100) {
      var n = Math.floor(m / cfg.everyM);
      while (shotsFired < n) {
        shotsFired += 1;
        saveShot(shotsFired * cfg.everyM);
      }
    }
    var km = Math.floor(m / 1000);
    while (clipsFired < km) {
      clipsFired += 1;
      saveClip(clipsFired * 1000);
    }
  }

  var backoff = [15000, 30000, 60000, 120000, 300000];
  var flushing = false;
  function b64(buf) {
    var bytes = new Uint8Array(buf);
    var out = "";
    for (var i = 0; i < bytes.length; i += 32768) out += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    return btoa(out);
  }
  function flush() {
    if (flushing) return;
    var backend = window.__psShareBackend && window.__psShareBackend();
    if (!backend || !backend.url) return;
    flushing = true;
    var now = Date.now();
    allItems().then(function (rows) {
      var due = rows.filter(function (r) { return r.sent !== true && (r.nextAt || 0) <= now && r.blob; });
      var next = due[0];
      if (!next) { flushing = false; return; }
      return next.blob.arrayBuffer().then(function (buf) {
        return fetch(backend.url, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "media",
            token: backend.token,
            id: next.id,
            runId: next.runId,
            kind: next.kind,
            atM: next.atM,
            createdAt: next.createdAt,
            mime: next.mime,
            b64: b64(buf),
          }),
        });
      }).then(function (res) {
        if (!res || !res.ok) throw new Error("media");
        next.sent = true;
        next.attempts = (next.attempts || 0) + 1;
        return putItem(next);
      }).catch(function () {
        next.attempts = (next.attempts || 0) + 1;
        next.nextAt = Date.now() + backoff[Math.min(next.attempts - 1, backoff.length - 1)];
        return putItem(next);
      });
    }).then(function () { flushing = false; }).catch(function () { flushing = false; });
  }

  function songUrl(src) { return new URL(src, document.baseURI).href; }
  function matches(url, src) { return url.indexOf(src) >= 0; }
  async function refreshDownloaded() {
    var urls = [];
    if (window.caches) {
      var names = [MUSIC].concat(LEGACY);
      var have = await caches.keys();
      for (var i = 0; i < names.length; i++) {
        if (have.indexOf(names[i]) < 0) continue;
        var cache = await caches.open(names[i]);
        var keys = await cache.keys();
        for (var j = 0; j < keys.length; j++) urls.push(keys[j].url);
      }
    }
    var found = TRACKS.filter(function (t) { return urls.some(function (u) { return matches(u, t.src); }); });
    if (!found.length) {
      var ids = ["vivaldi-winter-1"];
      try {
        var raw = JSON.parse(localStorage.getItem("ps.musicDownloads") || "null");
        if (Array.isArray(raw) && raw.length) ids = raw;
      } catch (e) {}
      found = TRACKS.filter(function (t) { return ids.indexOf(t.id) >= 0; });
    }
    downloaded = found.slice(0, POOL);
    return downloaded;
  }
  async function migrateSongs() {
    if (!window.caches) return;
    var dest = await caches.open(MUSIC);
    var have = new Set((await dest.keys()).map(function (r) { return r.url; }));
    var names = await caches.keys();
    for (var i = 0; i < LEGACY.length; i++) {
      if (names.indexOf(LEGACY[i]) < 0) continue;
      var src = await caches.open(LEGACY[i]);
      var keys = await src.keys();
      for (var j = 0; j < keys.length; j++) {
        if (have.has(keys[j].url)) continue;
        var res = await src.match(keys[j]);
        if (!res) continue;
        await dest.put(keys[j], res.clone());
        have.add(keys[j].url);
      }
    }
  }
  function choose() {
    var pool = downloaded.slice(0, POOL);
    if (!pool.length) { pick = null; return null; }
    pick = pool[Math.floor(Math.random() * pool.length)];
    applied = false;
    return pick;
  }
  function applyPick() {
    // Track choice is ps.musicTrack / the run-start picker. Do not swap the
    // element src here: a second load at play() is what chopped the music.
  }
  var origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    return origPlay.apply(this, arguments);
  };

  function newRun(id) {
    runId = id || ("run-" + Date.now());
    shotsFired = 0;
    clipsFired = 0;
    applied = false;
    choose();
  }

  function showWait() {
    var root = document.getElementById("countdown");
    if (!root) return;
    root.hidden = false;
    root.dataset.phase = "sensors";
    document.body.classList.add("counting");
    var num = document.getElementById("cd-num");
    if (num) num.textContent = "•";
    var sub = root.querySelector(".cd-sub");
    if (sub) sub.textContent = "Checking cadence and breathing";
    var arc = document.getElementById("cd-arc");
    if (arc) arc.style.strokeDashoffset = "0";
  }
  function hideWait() {
    var root = document.getElementById("countdown");
    if (!root) return;
    delete root.dataset.phase;
    var sub = root.querySelector(".cd-sub");
    if (sub) sub.textContent = "Starting… tap the ring to cancel";
  }
  function sensorView() {
    var ctl = window.__ps && window.__ps.v3;
    var motion = ctl && ctl.motion;
    var breath = ctl && ctl.breath;
    var motionReady = !!(motion && motion.status === "active" && Number(motion.lastSample) > 0);
    var breathReady = !!(breath && breath.micOpen === true);
    return { ctl: ctl, motion: motion, breath: breath, motionReady: motionReady, breathReady: breathReady };
  }
  function sensorLine(view) {
    var motion = view.motion;
    var breath = view.breath;
    var bits = [];
    if (!view.motionReady) {
      var ms = motion ? motion.status : "missing";
      if (ms === "denied") bits.push("Cadence permission was denied. Allow Motion and Orientation, then tap Try again.");
      else if (ms === "unsupported" || ms === "missing") bits.push("No cadence sensor is available to this page.");
      else if (ms === "no-data") bits.push("The cadence sensor is not sending steps yet.");
      else if (ms === "error") bits.push("The cadence sensor reported an error.");
      else bits.push("Waiting for a cadence sample.");
    }
    if (!view.breathReady) {
      var err = breath && breath.errorName;
      var bs = breath ? breath.status : "missing";
      if (bs === "denied" || err === "NotAllowedError" || err === "PermissionDeniedError") bits.push("Microphone permission was denied. Allow the microphone, then tap Try again.");
      else if (bs === "unsupported" || bs === "missing") bits.push("No respiration microphone is available in this browser.");
      else if (bs === "error") bits.push("The microphone reported an error" + (err ? " (" + err + ")." : "."));
      else bits.push("Waiting for the respiration microphone to open.");
    }
    return bits.join(" ");
  }
  function blocked(view) {
    if (view.motionReady && view.breathReady) return false;
    var ms = view.motion ? view.motion.status : "missing";
    var bs = view.breath ? view.breath.status : "missing";
    var err = view.breath && view.breath.errorName;
    var badM = ms === "denied" || ms === "unsupported" || ms === "missing" || ms === "error" || ms === "no-data";
    var badB = bs === "denied" || bs === "unsupported" || bs === "missing" || bs === "error" || err === "NotAllowedError" || err === "PermissionDeniedError";
    return badM || badB;
  }
  function kickSensors(force) {
    var view = sensorView();
    var motion = view.motion;
    var breath = view.breath;
    var ctl = view.ctl;
    try {
      if (motion && ctl && ctl.sensors && ctl.sensors.enableMotion) {
        if (force && (motion.status === "denied" || motion.status === "no-data" || motion.status === "error" || motion.status === "unsupported")) {
          if (typeof motion.set === "function") motion.set("off");
          else motion.status = "off";
        }
        if (motion.status === "off") ctl.sensors.enableMotion();
      }
    } catch (e) {}
    try {
      if (breath) {
        if (breath.enabled === false && breath.setEnabled) breath.setEnabled(true);
        if (breath.micOpen !== true && breath.reopen) breath.reopen(true);
      }
    } catch (e) {}
  }
  window.__psArmSensors = function () {
    window.__psArmCancel = false;
    choose();
    showWait();
    var retry = document.getElementById("ps-sensor-retry");
    if (!retry) {
      retry = document.createElement("button");
      retry.type = "button";
      retry.id = "ps-sensor-retry";
      retry.textContent = "Try again";
      retry.hidden = true;
      var root = document.getElementById("countdown");
      if (root) root.appendChild(retry);
    }
    kickSensors(false);
    return new Promise(function (resolve) {
      function onRetry(ev) {
        ev.preventDefault();
        ev.stopPropagation();
        kickSensors(true);
      }
      retry.addEventListener("click", onRetry);
      (function tick() {
        if (window.__psArmCancel) {
          retry.removeEventListener("click", onRetry);
          retry.hidden = true;
          hideWait();
          resolve(false);
          return;
        }
        var view = sensorView();
        var sub = document.querySelector("#countdown .cd-sub");
        if (sub) sub.textContent = view.motionReady && view.breathReady ? "Starting… tap the ring to cancel" : sensorLine(view);
        retry.hidden = !blocked(view);
        if (view.motionReady && view.breathReady) {
          retry.removeEventListener("click", onRetry);
          retry.hidden = true;
          hideWait();
          resolve(true);
          return;
        }
        setTimeout(tick, 80);
      })();
    });
  };

  function wireUi() {
    var box = document.getElementById("set-capture");
    var slider = document.getElementById("set-capture-m");
    var out = document.getElementById("set-capture-val");
    var ring = document.getElementById("cd-ring");
    if (ring && !ring.dataset.psArm) {
      ring.dataset.psArm = "1";
      ring.addEventListener("click", function () {
        if (window.__psArming) {
          window.__psArmCancel = true;
          var root = document.getElementById("countdown");
          if (root) { root.hidden = true; delete root.dataset.phase; }
          document.body.classList.remove("counting");
        }
      });
    }
    if (!box || !slider) return;
    var s = setting();
    box.checked = s.on;
    slider.value = String(Math.max(0, STEPS.indexOf(s.everyM)));
    function paint() {
      var every = STEPS[Number(slider.value)] || 0;
      out.textContent = every ? every + " m" : "Off";
      slider.setAttribute("aria-valuetext", out.textContent);
      slider.disabled = !box.checked;
    }
    function commit() {
      saveSetting({ on: box.checked, everyM: STEPS[Number(slider.value)] || 0 });
      paint();
    }
    box.addEventListener("change", commit);
    slider.addEventListener("input", commit);
    paint();
    var reset = document.getElementById("set-reset");
    if (reset) reset.addEventListener("click", function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
    });
  }

  function watchRun() {
    var last = "";
    setInterval(function () {
      var eng = window.__ps && window.__ps.engine;
      var state = eng && eng.state;
      if (state === "running") {
        var id = (eng && eng.runId) || runId;
        if (id && id !== runId) {
          runId = id;
          shotsFired = 0;
          clipsFired = 0;
        }
        if (typeof eng.distanceM === "number") onDistance(eng.distanceM);
      }
      if (state === "idle" && last === "running") { applied = false; pick = null; }
      last = state || "";
      if (document.visibilityState === "visible") flush();
    }, 400);
    window.addEventListener("online", flush);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") flush();
    });
  }

  window.__ps2143 = {
    setting: setting,
    saveSetting: saveSetting,
    refreshDownloaded: refreshDownloaded,
    migrateSongs: migrateSongs,
    choose: choose,
    downloaded: function () { return downloaded.slice(); },
    currentPick: function () { return pick; },
    items: allItems,
    prune: prune,
    feed: function (m, id) { if (id) runId = id; onDistance(m); },
    resetFeed: function (id) { newRun(id || "test-run"); },
    MUSIC: MUSIC,
  };

  document.addEventListener("DOMContentLoaded", function () {
    wireUi();
    watchRun();
    prune();
    migrateSongs().then(refreshDownloaded).catch(function () {});
  });
})();
