/* Default target pace from the latest flagged race.
   Best full kilometre, ignoring the partial last km and GPS spikes
   (faster than 7 m/s). A manual edit in Settings sticks until the next
   flag or unflag. */
(function () {
  var SPIKE_S = 1000 / 7;
  var MAX_S = 3600;
  var MIN_S = 90;

  function readJson(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || "null");
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function runs() {
    var list = readJson("ps.runs", []);
    return Array.isArray(list) ? list : [];
  }

  function efforts() {
    var list = readJson("la.runnerEfforts", []);
    return Array.isArray(list) ? list : [];
  }

  function isRace(e) {
    return !!e && (e.effort === "race" || e.effort === "time_trial");
  }

  function haversine(a, b) {
    var R = 6371000;
    var p1 = a.lat * Math.PI / 180;
    var p2 = b.lat * Math.PI / 180;
    var dp = (b.lat - a.lat) * Math.PI / 180;
    var dl = (b.lon - a.lon) * Math.PI / 180;
    var h = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function pointsOf(run) {
    var raw = run.track || run.points || [];
    if (!Array.isArray(raw)) return [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var p = raw[i];
      var lat, lon, t;
      if (Array.isArray(p)) {
        lat = p[0];
        lon = p[1];
        t = p[3];
      } else if (p && typeof p === "object") {
        lat = p.lat;
        lon = p.lon;
        t = p.t != null ? p.t : p.time != null ? p.time : p.ts;
      }
      if (typeof lat !== "number" || typeof lon !== "number" || typeof t !== "number") continue;
      if (!isFinite(lat) || !isFinite(lon) || !isFinite(t)) continue;
      out.push({ lat: lat, lon: lon, t: t });
    }
    if (out.length < 2) return [];
    var span = Math.abs(out[out.length - 1].t - out[0].t);
    var ms = span > 100000;
    if (ms) {
      for (var j = 0; j < out.length; j++) out[j].t = out[j].t / 1000;
    }
    return out;
  }

  function bestFromTrack(run) {
    var pts = pointsOf(run);
    if (pts.length < 2) return null;
    var dist = 0;
    var kmStartT = pts[0].t;
    var km = 1;
    var spiked = false;
    var best = null;
    for (var i = 1; i < pts.length; i++) {
      var seg = haversine(pts[i - 1], pts[i]);
      var dt = pts[i].t - pts[i - 1].t;
      if (!(dt > 0) || !(seg >= 0)) continue;
      if (seg / dt > 7) {
        spiked = true;
        dist += seg;
      } else {
        dist += seg;
      }
      while (dist >= km * 1000) {
        var over = dist - km * 1000;
        var frac = seg > 0 ? Math.min(1, Math.max(0, 1 - over / seg)) : 1;
        var tAt = pts[i - 1].t + dt * frac;
        if (!spiked) {
          var split = tAt - kmStartT;
          if (split >= SPIKE_S && split <= MAX_S && (best == null || split < best)) best = split;
        }
        kmStartT = tAt;
        spiked = false;
        km++;
        if (km > 80) return best;
      }
    }
    return best;
  }

  function bestSplit(run) {
    if (!run) return null;
    var dist = Number(run.distM || run.distance_m || 0);
    var full = dist > 0 ? Math.floor(dist / 1000) : 0;
    var times = Array.isArray(run.splits) ? run.splits.map(Number).filter(function (n) { return n > 0 && isFinite(n); }) : [];
    if (full > 0) times = times.slice(0, full);
    else if (dist > 0 && dist < 1000) times = [];
    var clean = times.filter(function (s) { return s >= SPIKE_S && s <= MAX_S; });
    if (clean.length) return Math.min.apply(null, clean);
    return bestFromTrack(run);
  }

  function latestRace(exceptId) {
    var list = runs();
    var byId = {};
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].runId) byId[list[i].runId] = list[i];
    }
    var found = [];
    var seen = {};
    function push(id, run, effort) {
      if (!id || seen[id]) return;
      seen[id] = 1;
      var start = run && Number(run.startMs);
      if (!(start > 0) && effort && effort.date) start = Date.parse(effort.date);
      found.push({ id: id, start: start > 0 ? start : 0, run: run, effort: effort });
    }
    var eff = efforts();
    for (var e = 0; e < eff.length; e++) {
      if (!isRace(eff[e])) continue;
      push(eff[e].id, byId[eff[e].id] || null, eff[e]);
    }
    for (var r = 0; r < list.length; r++) {
      if (!isRace(list[r])) continue;
      push(list[r].runId, list[r], list[r]);
    }
    found.sort(function (a, b) { return b.start - a.start; });
    for (var k = 0; k < found.length; k++) {
      if (exceptId && found[k].id === exceptId) continue;
      var pace = bestSplit(found[k].run);
      if (pace != null) return { id: found[k].id, start: found[k].start, pace: pace, run: found[k].run };
    }
    return null;
  }

  function lang() {
    try {
      var s = localStorage.getItem("ps.lang");
      if (s === "es" || s === "en") return s;
    } catch (e) {}
    return /^es/i.test(document.documentElement.lang || "") ? "es" : "en";
  }

  function paceText(sec) {
    var s = Math.round(sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }

  function dateText(ms) {
    if (!(ms > 0)) return "";
    try {
      return new Date(ms).toLocaleDateString(lang() === "es" ? "es" : "en", { day: "numeric", month: "short", year: "numeric" });
    } catch (e) {
      return new Date(ms).toISOString().slice(0, 10);
    }
  }

  function noteFor(race) {
    var when = dateText(race.start);
    var pace = paceText(race.pace);
    if (lang() === "es") {
      return "Predeterminado de tu última carrera: mejor km " + pace + (when ? " (" + when + ")" : "");
    }
    return "Default from your last race: best km " + pace + (when ? " (" + when + ")" : "");
  }

  function paint(text) {
    var el = document.getElementById("set-pace-note");
    if (!el) return;
    el.textContent = text || "";
  }

  function manual() {
    try { return localStorage.getItem("ps.targetManual") === "1"; } catch (e) { return false; }
  }

  function apply(force) {
    var race = latestRace();
    if (!race) {
      var from = "";
      try { from = localStorage.getItem("ps.targetFrom") || ""; } catch (e) {}
      if (from) {
        var back = localStorage.getItem("ps.targetBefore");
        if (back) writePace(Number(back));
        localStorage.removeItem("ps.targetFrom");
        localStorage.removeItem("ps.targetManual");
      }
      paint("");
      return null;
    }
    if (!force && manual()) {
      paint("");
      return race;
    }
    try {
      if (!localStorage.getItem("ps.targetFrom")) {
        var cur = localStorage.getItem("ps.target");
        if (!cur && window.__ps && window.__ps.engine && window.__ps.engine.targetPace) cur = String(window.__ps.engine.targetPace);
        if (cur) localStorage.setItem("ps.targetBefore", cur);
      }
    } catch (e) {}
    writePace(race.pace);
    try {
      localStorage.setItem("ps.targetFrom", race.id);
      localStorage.removeItem("ps.targetManual");
    } catch (e2) {}
    paint(noteFor(race));
    return race;
  }

  function writePace(seconds) {
    if (!(seconds >= MIN_S) || seconds > MAX_S) return;
    var pace = Math.round(seconds * 100) / 100;
    try { localStorage.setItem("ps.target", String(pace)); } catch (e) {}
    var eng = window.__ps && window.__ps.engine;
    var state = eng && eng.state;
    if (eng && typeof eng.setTarget === "function" && state !== "running" && state !== "paused") {
      try { eng.setTarget(pace); } catch (e2) {}
    }
    var input = document.getElementById("set-pace");
    var out = document.getElementById("set-pace-val");
    if (input && document.activeElement !== input) input.value = paceText(pace);
    if (out) out.textContent = paceText(pace) + " /km";
  }

  function markManual() {
    try { localStorage.setItem("ps.targetManual", "1"); } catch (e) {}
  }

  function bindManual() {
    var pace = document.getElementById("set-pace");
    var minus = document.getElementById("set-pace-minus");
    var plus = document.getElementById("set-pace-plus");
    if (!pace || pace.dataset.psRacePace === "1") return;
    pace.dataset.psRacePace = "1";
    pace.addEventListener("change", markManual);
    if (minus) minus.addEventListener("click", markManual);
    if (plus) plus.addEventListener("click", markManual);
  }

  function locks() {
    var raw = readJson("ps.raceLock", {});
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  }

  function effortRecord(run) {
    var moving = Number(run.movingS || run.elapsedS || 0);
    var dist = Number(run.distM || 0);
    if (!(dist > 0) || !(moving > 0) || !run.runId) return null;
    return {
      id: run.runId,
      date: new Date(run.startMs || Date.now()).toISOString().slice(0, 10),
      mode: run.treadmill ? "treadmill" : "gps",
      distance_m: dist,
      duration_s: moving,
      gpsAccuracy_m: run.treadmill ? null : 8,
      netElevation_m: run.elev && run.elev.gainM ? Number(run.elev.gainM) : 0,
      effort: "race",
      splits: []
    };
  }

  /* Flag only when this run's best full kilometre is faster than the latest
     flagged race. No prior race means no auto-flag. A manual tick or untick
     (ps.raceLock) is never overwritten. */
  function maybeAutoFlag(run) {
    if (!run || !run.runId) return false;
    var lock = locks()[run.runId];
    if (lock === "on" || lock === "off") return false;
    var mine = bestSplit(run);
    var prior = latestRace(run.runId);
    if (mine == null || !prior || !(mine < prior.pace)) return false;
    var built = effortRecord(run);
    if (!built) return false;
    var list = efforts().filter(function (e) { return e.id !== run.runId; });
    list.push(built);
    try { localStorage.setItem("la.runnerEfforts", JSON.stringify(list)); } catch (e) { return false; }
    apply(true);
    return true;
  }

  window.__psApplyRacePace = function () { return apply(true); };
  window.__psBestKm = bestSplit;
  window.__psMaybeAutoFlag = maybeAutoFlag;
  window.__psRaceLock = function (id, on) {
    if (!id) return;
    var all = locks();
    all[id] = on ? "on" : "off";
    try { localStorage.setItem("ps.raceLock", JSON.stringify(all)); } catch (e) {}
  };

  function boot() {
    bindManual();
    apply(false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
