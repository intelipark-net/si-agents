/* PaceSetter GPS lab — pure core (no DOM). Hidden two-phone comparison build.
 * Device profiles, fix filter, "new" smoothed pace, diagnostics and CSV export.
 * Loaded in the page before the app (window.PSLabCore) and by node tests (module.exports). */
(function (root) {
  "use strict";
  var R = 6371000;
  function hav(a, b, c, d) {
    var p = Math.PI / 180, x = Math.sin((c - a) * p / 2), y = Math.sin((d - b) * p / 2);
    var h = x * x + Math.cos(a * p) * Math.cos(c * p) * y * y;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  /* ---- device profiles (source: research iphones.csv, Apple tech-spec pages) ---- */
  var MODELS = [
    ["iPhone 13 mini", "single"], ["iPhone 13", "single"], ["iPhone 13 Pro", "single"], ["iPhone 13 Pro Max", "single"],
    ["iPhone 14", "single"], ["iPhone 14 Plus", "single"], ["iPhone 14 Pro", "dual"], ["iPhone 14 Pro Max", "dual"],
    ["iPhone 15", "single"], ["iPhone 15 Plus", "single"], ["iPhone 15 Pro", "dual"], ["iPhone 15 Pro Max", "dual"],
    ["iPhone 16", "single"], ["iPhone 16 Plus", "single"], ["iPhone 16e", "single"], ["iPhone 16 Pro", "dual"], ["iPhone 16 Pro Max", "dual"],
    ["iPhone 17", "dual"], ["iPhone 17 Pro", "dual"], ["iPhone 17 Pro Max", "dual"], ["iPhone Air", "dual"], ["iPhone 17e", "single"],
    ["iPhone 18 Pro / Pro Max", "dual"], ["iPhone Duo", "dual"], ["Other / unknown phone", "single"]
  ].map(function (m) { return { model: m[0], profile: m[1] === "dual" ? "dual-frequency" : "single-frequency" }; });

  /* Safari hides the model. Screen size (CSS px, portrait) + devicePixelRatio narrows it to a family;
     the first name is the default guess and the user confirms it once per phone. */
  var SCREEN_GUESS = {
    "375x812@3": ["iPhone 13 mini"],
    "390x844@3": ["iPhone 13", "iPhone 13 Pro", "iPhone 14", "iPhone 16e", "iPhone 17e"],
    "393x852@3": ["iPhone 15", "iPhone 15 Pro", "iPhone 14 Pro", "iPhone 16"],
    "402x874@3": ["iPhone 17", "iPhone 17 Pro", "iPhone 16 Pro"],
    "420x912@3": ["iPhone Air"],
    "428x926@3": ["iPhone 13 Pro Max", "iPhone 14 Plus"],
    "430x932@3": ["iPhone 15 Plus", "iPhone 16 Plus", "iPhone 15 Pro Max", "iPhone 14 Pro Max"],
    "440x956@3": ["iPhone 17 Pro Max", "iPhone 16 Pro Max", "iPhone 18 Pro / Pro Max"]
  };
  function guessModel(sw, sh, dpr) {
    var w = Math.round(Math.min(sw, sh)), h = Math.round(Math.max(sw, sh)), k = w + "x" + h + "@" + Math.round(dpr || 1);
    var c = SCREEN_GUESS[k];
    if (!c) return { key: k, candidates: [], model: "Other / unknown phone", profile: "single-frequency", ambiguous: true, known: false };
    var prof = {}; c.forEach(function (n) { MODELS.forEach(function (m) { if (m.model === n) prof[m.profile] = 1; }); });
    return { key: k, candidates: c, model: c[0], profile: profileOf(c[0]), ambiguous: c.length > 1, profileAmbiguous: Object.keys(prof).length > 1, known: true };
  }
  function profileOf(model) { for (var i = 0; i < MODELS.length; i++) if (MODELS[i].model === model) return MODELS[i].profile; return "single-frequency"; }

  /* ---- tunable parameters (starting values, to be tuned with the 13 + 17 side-by-side data) ---- */
  var DEFAULTS = {
    "dual-frequency": { accMaxM: 15, minIntervalMs: 1000, minMoveM: 2.5, emaAlpha: 0.30, windowS: 12, maxSpeedMps: 8, blockN: 3, gapS: 6, minMovingMps: 0.6 },
    "single-frequency": { accMaxM: 20, minIntervalMs: 1000, minMoveM: 4.0, emaAlpha: 0.20, windowS: 18, maxSpeedMps: 8, blockN: 4, gapS: 6, minMovingMps: 0.6 }
  };
  var PARAM_META = [
    ["accMaxM", "Accuracy cutoff (m)", 5, 50, 1], ["minIntervalMs", "Min fix interval (ms)", 0, 5000, 100], ["minMoveM", "Min movement (m)", 0, 15, 0.5],
    ["emaAlpha", "EMA alpha", 0.05, 1, 0.05], ["windowS", "Live window (s)", 10, 20, 1], ["maxSpeedMps", "Max speed (m/s)", 4, 15, 0.5], ["blockN", "Fixes averaged per block", 1, 8, 1]
  ];
  function paramsFor(profile, overrides) {
    var base = DEFAULTS[profile] || DEFAULTS["single-frequency"], o = {}, k, ov = (overrides && overrides[profile]) || {};
    for (k in base) o[k] = typeof ov[k] === "number" && isFinite(ov[k]) ? ov[k] : base[k];
    return o;
  }

  /* ---- the new pace tracker ----
   * Gate each fix (accuracy cutoff, duplicate / non-increasing timestamp, minimum interval, implied-speed cap), average the accepted fixes in
   * small blocks (noise / sqrt(blockN)) and count the chord between consecutive block centres. A chord shorter than the minimum movement
   * only counts once it has grown past it (jitter never adds distance); a stop moves the reference without adding distance or moving time.
   * Live pace = distance over a rolling 10-20 s window of block centres, smoothed with an EMA. Average pace = moving time / filtered distance.
   * After a gap (screen hidden, pause, > gapS without an accepted fix) the next fix only re-anchors: the jump is never counted. */
  function NewPace(params) { this.p = params; this.reset(); }
  NewPace.prototype.reset = function () {
    this.dist = 0; this.moving = 0; this.ref = null; this.block = []; this.lastRawT = null; this.lastAcc = null;
    this.win = []; this.ema = null; this.jumpRun = 0; this.needAnchor = true; this.stats = { acc: 0, rej: {} };
    this.rawSum = 0; this.rawPrev = null; this.dopDist = 0; this.lastLive = null; this.lastTf = null;
  };
  NewPace.prototype.markGap = function () { this.needAnchor = true; this.block = []; this.ref = null; this.win = []; this.ema = null; this.lastLive = null; this.lastAcc = null; };
  NewPace.prototype._rej = function (why) { this.stats.rej[why] = (this.stats.rej[why] || 0) + 1; return why; };
  NewPace.prototype._close = function () {
    var b = this.block, n = b.length, p = this.p; this.block = [];
    var c = { lat: 0, lon: 0, t: 0 }; b.forEach(function (x) { c.lat += x.lat / n; c.lon += x.lon / n; c.t += x.t / n; });
    if (!this.ref) { this.ref = c; this.win = [{ t: c.t, d: this.dist }]; return; }
    var d = hav(this.ref.lat, this.ref.lon, c.lat, c.lon), dt = (c.t - this.ref.t) / 1000;
    if (!(dt > 0)) return;
    if (d / dt < p.minMovingMps) { this.ref = c; this.win.push({ t: c.t, d: this.dist }); this._live(c.t); return; } /* standing: jitter only */
    if (d < p.minMoveM) return;                                                                                     /* moving but inside the noise: let the chord grow */
    if (d / dt > p.maxSpeedMps) { this._rej("spd-block"); this.ref = c; return; }
    this.dist += d; this.moving += dt; this.ref = c; this.stats.acc++;
    this.win.push({ t: c.t, d: this.dist }); this._live(c.t);
  };
  NewPace.prototype._live = function (t) {
    var p = this.p, cut = t - p.windowS * 1000;
    while (this.win.length > 2 && this.win[1].t <= cut) this.win.shift();
    var a = this.win[0], b = this.win[this.win.length - 1], dd = b.d - a.d, tt = (b.t - a.t) / 1000;
    if (dd >= 3 && tt > 0) { var raw = tt / dd * 1000; this.ema = this.ema == null ? raw : p.emaAlpha * raw + (1 - p.emaAlpha) * this.ema; this.lastLive = t; }
    else if (dd < 1 && tt >= 4) { this.ema = null; this.lastLive = null; }
  };
  /* f = {t (ms, receive time on our clock: Safari fix timestamps can be odd, the app itself uses receive time), tf (the fix's own timestamp, only used to spot
   * duplicates / non-increasing stamps), lat, lon, acc, speed}. Returns the verdict string. */
  NewPace.prototype.add = function (f) {
    var p = this.p;
    /* diagnostics that ignore the filter: plain sum of every consecutive fix, and the Doppler (coords.speed) integral */
    if (isFinite(f.t) && isFinite(f.lat) && isFinite(f.lon)) {
      if (this.rawPrev && f.t > this.rawPrev.t && (f.t - this.rawPrev.t) / 1000 <= p.gapS) {
        this.rawSum += hav(this.rawPrev.lat, this.rawPrev.lon, f.lat, f.lon);
        if (f.speed != null && isFinite(f.speed) && f.speed >= 0) this.dopDist += f.speed * (f.t - this.rawPrev.t) / 1000;
      }
      if (!this.rawPrev || f.t > this.rawPrev.t) this.rawPrev = f;
    }
    if (!isFinite(f.lat) || !isFinite(f.lon) || !isFinite(f.t)) return this._rej("bad");
    if (!(f.acc <= p.accMaxM)) return this._rej("acc");
    if ((this.lastRawT != null && f.t <= this.lastRawT) || (isFinite(f.tf) && this.lastTf != null && f.tf <= this.lastTf)) return this._rej("dup");
    this.lastRawT = f.t; if (isFinite(f.tf)) this.lastTf = f.tf;
    var gap = false;
    if (this.lastAcc && (f.t - this.lastAcc.t) / 1000 > p.gapS) { this.markGap(); gap = true; }
    if (this.lastAcc && f.t - this.lastAcc.t < p.minIntervalMs) return this._rej("dt");
    if (this.lastAcc) {
      var dt = (f.t - this.lastAcc.t) / 1000, d = hav(this.lastAcc.lat, this.lastAcc.lon, f.lat, f.lon);
      /* a jump must beat the speed cap by more than the two fixes' own uncertainty */
      if (d > p.maxSpeedMps * dt + 0.5 * (f.acc + this.lastAcc.acc)) {
        this._rej("spd");
        if (++this.jumpRun >= 3) { this.markGap(); this.jumpRun = 0; this.lastAcc = f; this.block = [f]; this.needAnchor = false; return "spd-reanchor"; }
        return "spd";
      }
    }
    this.jumpRun = 0; this.lastAcc = f; this.needAnchor = false; this.stats.acc++;
    this.block.push(f);
    if (this.block.length >= p.blockN) { var had = !!this.ref; this._close(); return gap ? "anchor-gap" : had ? "ok" : "anchor"; }
    return gap ? "gap-wait" : "wait";
  };
  NewPace.prototype.livePace = function (nowMs) {
    if (this.ema == null || this.lastLive == null || nowMs - this.lastLive > 9000) return null;
    return this.ema;
  };
  /* distance / moving time including the still-open block (no block-length latency at the end of a run) */
  NewPace.prototype._partial = function () {
    var b = this.block, n = b.length, p = this.p;
    if (!this.ref || n < 2) return { d: 0, dt: 0 };
    var c = { lat: 0, lon: 0, t: 0 }; b.forEach(function (x) { c.lat += x.lat / n; c.lon += x.lon / n; c.t += x.t / n; });
    var d = hav(this.ref.lat, this.ref.lon, c.lat, c.lon), dt = (c.t - this.ref.t) / 1000;
    if (!(dt > 0) || d < p.minMoveM || d / dt < p.minMovingMps || d / dt > p.maxSpeedMps) return { d: 0, dt: 0 };
    return { d: d, dt: dt };
  };
  NewPace.prototype.distNow = function () { return this.dist + this._partial().d; };
  NewPace.prototype.movingNow = function () { return this.moving + this._partial().dt; };
  NewPace.prototype.avgPace = function () { var d = this.distNow(), m = this.movingNow(); return d >= 20 && m > 0 ? m / d * 1000 : null; };

  function fmtPace(s) {
    if (s == null || !isFinite(s) || s <= 0 || s >= 3600) return "-:--";
    s = Math.round(s); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }

  /* ---- session summary + CSV (used by the export and the node tests) ---- */
  function pct(a, q) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; }
  function summarize(fixes) {
    var run = fixes.filter(function (f) { return f.phase === "run"; });
    var dts = [], rdts = [], accs = [], gaps = 0, hid = 0;
    for (var i = 0; i < run.length; i++) {
      if (typeof run[i].acc === "number") accs.push(run[i].acc);
      if (run[i].vis === "hidden") hid++;
      if (i) { var dt = (run[i].tFix - run[i - 1].tFix) / 1000; if (dt > 0) dts.push(dt); var rd = (run[i].tRecv - run[i - 1].tRecv) / 1000; if (rd > 0) rdts.push(rd); if (rd > 3) gaps++; }
    }
    var last = run[run.length - 1] || {}, v = {};
    run.forEach(function (f) { v[f.v] = (v[f.v] || 0) + 1; });
    return {
      fixes: run.length, warmupFixes: fixes.length - run.length, verdicts: v, hiddenFixes: hid, gapsOver3s: gaps,
      intervalS: { median: pct(dts, .5), p95: pct(dts, .95), max: dts.length ? Math.max.apply(null, dts) : null },
      intervalRecvS: { median: pct(rdts, .5), p95: pct(rdts, .95), max: rdts.length ? Math.max.apply(null, rdts) : null },
      accuracyM: { median: pct(accs, .5), p95: pct(accs, .95), max: accs.length ? Math.max.apply(null, accs) : null },
      distM: { rawSumAllFixes: last.rawD != null ? last.rawD : null, dopplerIntegral: last.dopD != null ? last.dopD : null, newFiltered: last.nD != null ? last.nD : null, oldApp: last.oD != null ? last.oD : null },
      newAvgSecPerKm: last.nAvg != null ? last.nAvg : null
    };
  }
  var CSV_COLS = ["i", "session", "label", "model", "profile", "wid", "phase", "vis", "tRecvISO", "tFixISO", "lat", "lon", "acc", "alt", "altAcc", "speed", "heading", "v", "nD", "nLive", "nAvg", "rawD", "dopD", "oLive", "oAvg", "oD"];
  function csvCell(x) { if (x == null) return ""; if (typeof x === "number") return isFinite(x) ? String(Math.round(x * 1e7) / 1e7) : ""; x = String(x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }
  function toCsv(meta, fixes) {
    var out = [CSV_COLS.join(",")];
    fixes.forEach(function (f) {
      var o = { session: meta.session, label: meta.label, model: meta.model, profile: meta.profile, tRecvISO: new Date(f.tRecv).toISOString(), tFixISO: isFinite(f.tFix) ? new Date(f.tFix).toISOString() : "" };
      out.push(CSV_COLS.map(function (c) { return csvCell(c in o ? o[c] : f[c]); }).join(","));
    });
    return out.join("\n") + "\n";
  }

  var api = { hav: hav, MODELS: MODELS, SCREEN_GUESS: SCREEN_GUESS, guessModel: guessModel, profileOf: profileOf, DEFAULTS: DEFAULTS, PARAM_META: PARAM_META, paramsFor: paramsFor, NewPace: NewPace, fmtPace: fmtPace, summarize: summarize, toCsv: toCsv, CSV_COLS: CSV_COLS, VERSION: "gpslab-1.0" };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PSLabCore = api;
})(typeof window !== "undefined" ? window : globalThis);
