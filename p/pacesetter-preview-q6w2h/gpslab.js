/* PaceSetter GPS lab (hidden two-phone comparison build). Add-on that sits next to the unchanged v2.1.57 app:
 *  - tees every watchPosition fix into an on-device log (the app still receives every fix untouched; its pace is the "OLD" pace)
 *  - runs a second, filtered "NEW" pace beside it (device profile = dual- or single-frequency GPS)
 *  - keeps the screen awake during a run, re-acquires on visibilitychange, marks hidden gaps
 *  - Share / Download the fix log (JSON + CSV) for the row-by-row comparison afterwards
 * It never touches the app's own storage, uploads or settings. */
(function () {
  "use strict";
  if (window.__psLab) return;
  var C = window.PSLabCore;
  if (!C) return;
  var LS = null; try { LS = window.localStorage; } catch (e) {}
  var K_DEV = "psLab.device", K_PAR = "psLab.params", K_IDX = "psLab.idx", K_S = "psLab.s.", K_F = "psLab.f.";
  var MAX_SESSIONS = 8, WARM_MS = 90000;
  function jget(k, d) { try { var v = JSON.parse(LS.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { try { LS.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function rawget(k) { try { return LS.getItem(k) || ""; } catch (e) { return ""; } }
  function rawset(k, v) { try { LS.setItem(k, v); return true; } catch (e) { return false; } }

  /* ---------- device profile ---------- */
  var scr = window.screen || {};
  var guess = C.guessModel(scr.width || innerWidth, scr.height || innerHeight, window.devicePixelRatio || 1);
  var dev = jget(K_DEV, null);
  function device() {
    if (dev && dev.model) return dev;
    return { label: "", model: guess.model, profile: guess.profile, confirmed: false, key: guess.key };
  }
  function saveDevice(d) { dev = d; jset(K_DEV, d); }
  function params() { return C.paramsFor(device().profile, jget(K_PAR, {})); }

  /* ---------- state read from the app's DOM (read only) ---------- */
  function $(id) { return document.getElementById(id); }
  function txt(id) { var e = $(id); return e ? (e.textContent || "").trim() : ""; }
  function appState() {
    var s = txt("race-state").toUpperCase();
    if (/PAUS/.test(s)) return "paused";
    if (/RUN/.test(s)) return "running";
    return "idle";
  }
  function oldKm() {
    var m = /([\d.,]+)\s*(km|mi)\s*done/i.exec(txt("kmbar-text"));
    if (!m) return null;
    var v = parseFloat(m[1].replace(",", ".")); if (!isFinite(v)) return null;
    return /mi/i.test(m[2]) ? v * 1609.344 : v * 1000;
  }
  function appVersion() { return txt("app-ver") || ""; }

  /* ---------- session + log ---------- */
  var S = null;          // current session {id, meta, np, fixes[], pending[], events[]}
  var warm = [];         // pre-run fixes (GPS warm-up), kept ~90 s
  var seq = 0, wseq = 0, lastState = "idle", idleSince = 0, lastFlush = 0;
  var wake = { lock: null, want: false, state: "off" };
  function nowIso() { return new Date().toISOString(); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function sid() { var d = new Date(); return "lab-" + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()); }

  function idx() { return jget(K_IDX, []); }
  function addIdx(id) { var a = idx().filter(function (x) { return x !== id; }); a.push(id); while (a.length > MAX_SESSIONS) { var old = a.shift(); try { LS.removeItem(K_S + old); LS.removeItem(K_F + old); } catch (e) {} } jset(K_IDX, a); }
  function ev(type, extra) {
    var o = { k: "e", t: Date.now(), iso: nowIso(), type: type, vis: document.visibilityState };
    if (extra) for (var k in extra) o[k] = extra[k];
    if (S) { S.events.push(o); S.pending.push(JSON.stringify(o)); } else warm.push(o);
  }
  function flush(force) {
    if (!S || !LS) return;
    var now = Date.now(); if (!force && now - lastFlush < 3000) return; lastFlush = now;
    if (S.pending.length) { var add = S.pending.join("\n") + "\n"; S.pending = []; if (!rawset(K_F + S.id, rawget(K_F + S.id) + add)) { /* quota: drop oldest sessions and retry once */ var a = idx(); while (a.length > 1) { var o = a.shift(); try { LS.removeItem(K_S + o); LS.removeItem(K_F + o); } catch (e) {} } jset(K_IDX, a); rawset(K_F + S.id, rawget(K_F + S.id) + add); } }
    S.meta.updatedAt = nowIso(); S.meta.counts = { fixes: S.fixes.length }; jset(K_S + S.id, S.meta);
  }
  function startSession() {
    var d = device(), P = params(), id = sid();
    var meta = { session: id, label: d.label || "", model: d.model, profile: d.profile, modelConfirmed: !!d.confirmed, screenKey: guess.key, params: P,
      ua: navigator.userAgent, screen: [scr.width, scr.height, window.devicePixelRatio], appVersion: appVersion(), lab: C.VERSION, startedAt: nowIso(), appRunId: null, url: location.pathname };
    S = { id: id, meta: meta, np: new C.NewPace(P), fixes: [], pending: [], events: [] };
    addIdx(id); jset(K_S + id, meta); rawset(K_F + id, "");
    ev("session_start", { label: meta.label, model: meta.model, profile: meta.profile, params: P });
    warm.forEach(function (w) { if (w.k === "e") { S.events.push(w); S.pending.push(JSON.stringify(w)); } else { S.fixes.push(w); S.pending.push(JSON.stringify(w)); } });
    warm = [];
    ev("run_start"); flush(true); watchObs(true);
  }
  function endSession(why) {
    if (!S) return;
    ev("session_end", { why: why });
    S.meta.endedAt = nowIso(); S.meta.summary = C.summarize(S.fixes); S.meta.appRunId = S.meta.appRunId || null;
    flush(true); watchObs(false); S = null; if (ui.panelOpen) renderPanel();
  }

  /* ---------- fixes ---------- */
  function onFix(pos, wid) {
    var c = pos.coords || {}, st = lastState, now = Date.now();
    var d = device();
    var f = { k: "f", i: ++seq, wid: wid, phase: st === "running" && S ? "run" : st === "paused" && S ? "paused" : S ? "post" : "warmup", vis: document.visibilityState, tRecv: now, tFix: pos.timestamp,
      lat: c.latitude, lon: c.longitude, acc: c.accuracy, alt: c.altitude, altAcc: c.altitudeAccuracy, speed: c.speed, heading: c.heading,
      oLive: txt("pace-now"), oAvg: txt("pace-avg"), oD: oldKm() };
    if (S && st === "running") {
      f.v = S.np.add({ t: now, tf: pos.timestamp, lat: c.latitude, lon: c.longitude, acc: c.accuracy, speed: c.speed });
      f.nD = S.np.distNow(); f.nLive = S.np.livePace(now); f.nAvg = S.np.avgPace(); f.rawD = S.np.rawSum; f.dopD = S.np.dopDist;
      S.fixes.push(f); S.pending.push(JSON.stringify(f)); flush(false);
    } else if (S) {
      f.v = st === "paused" ? "pause" : "idle"; S.fixes.push(f); S.pending.push(JSON.stringify(f)); flush(false);
    } else {
      f.v = "warm"; warm.push(f); var cut = now - WARM_MS; while (warm.length && (warm[0].tRecv || warm[0].t) < cut) warm.shift();
    }
  }
  /* wrap watchPosition/clearWatch: the app's callback is called unchanged, after the log line is made */
  try {
    var g = navigator.geolocation;
    if (g && g.watchPosition) {
      var ow = g.watchPosition.bind(g);
      g.watchPosition = function (ok, err, opt) {
        var wid = ++wseq;
        var cb = function (pos) { try { onFix(pos, wid); } catch (e) {} return ok && ok.apply(this, arguments); };
        var id = ow(cb, err, opt);
        try { ev("watch_start", { wid: wid, opt: opt || null }); } catch (e) {}
        return id;
      };
    }
  } catch (e) {}

  /* ---------- visibility gaps + wake lock ---------- */
  var hiddenAt = null;
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") { hiddenAt = Date.now(); ev("hidden"); if (S) S.np.markGap(); flush(true); }
    else { var ms = hiddenAt ? Date.now() - hiddenAt : null; hiddenAt = null; ev("visible", { hiddenMs: ms }); if (S) S.np.markGap(); wakeWant(wake.want); }
  });
  window.addEventListener("pagehide", function () { ev("pagehide"); flush(true); });
  function wakeWant(on) {
    wake.want = on;
    if (!on) { if (wake.lock) { try { wake.lock.release(); } catch (e) {} wake.lock = null; } wake.state = "off"; return; }
    if (!navigator.wakeLock) { wake.state = "unsupported"; return; }
    if (document.visibilityState !== "visible" || (wake.lock && !wake.lock.released)) return;
    navigator.wakeLock.request("screen").then(function (l) {
      wake.lock = l; wake.state = "on"; ev("wake_on");
      l.addEventListener("release", function () { wake.lock = null; wake.state = "released"; ev("wake_released"); if (wake.want && document.visibilityState === "visible") wakeWant(true); });
    }).catch(function (e) { wake.state = "failed"; ev("wake_failed", { err: String(e && e.name || e) }); });
  }
  function watchObs(on) { wakeWant(on); }

  /* ---------- state machine (poll the app's state label) ---------- */
  function tick() {
    var st = appState(), prev = lastState;
    if (st !== prev) {
      if (st === "running" && !S) startSession();
      else if (st === "running" && prev === "paused") { ev("resume"); if (S) S.np.markGap(); }
      else if (st === "paused" && S) { ev("pause"); S.np.markGap(); }
      if (st === "idle") idleSince = Date.now();
      lastState = st;
    }
    if (st === "idle" && S && Date.now() - idleSince > 3000) endSession("run_finished");
    if (S && !S.meta.appRunId && window.__psLabRunId) { S.meta.appRunId = window.__psLabRunId; ev("app_run_id", { appRunId: window.__psLabRunId }); }
    renderStrip();
  }
  /* observe (never alter) the app's own upload to learn its run id, so lab sessions can be joined to the sheet tab */
  try {
    var of = window.fetch;
    window.fetch = function (input, init) {
      try { if (init && typeof init.body === "string" && init.body.indexOf('"action":"rows"') > -1) { var m = /"runId":"(run-[^"]+)"/.exec(init.body.slice(0, 600)); if (m) window.__psLabRunId = m[1]; } } catch (e) {}
      return of.apply(this, arguments);
    };
  } catch (e) {}

  /* ---------- export ---------- */
  function loadSession(id) {
    if (S && S.id === id) { flush(true); }
    var meta = jget(K_S + id, null), fixes = [], events = [];
    rawget(K_F + id).split("\n").forEach(function (l) { if (!l) return; try { var o = JSON.parse(l); (o.k === "e" ? events : fixes).push(o); } catch (e) {} });
    return meta ? { meta: meta, fixes: fixes, events: events } : null;
  }
  function buildFiles(id) {
    var s = loadSession(id); if (!s) return null;
    s.meta.summary = C.summarize(s.fixes);
    var json = JSON.stringify({ lab: C.VERSION, meta: s.meta, events: s.events, fixes: s.fixes });
    var base = id + (s.meta.label ? "-phone" + s.meta.label.replace(/[^\w-]/g, "") : "");
    return [new File([json], base + ".json", { type: "application/json" }), new File([C.toCsv(s.meta, s.fixes)], base + ".csv", { type: "text/csv" })];
  }
  function shareSession(id) {
    var files = buildFiles(id); if (!files) return;
    try {
      if (navigator.canShare && navigator.canShare({ files: files })) { navigator.share({ files: files, title: "PaceSetter GPS lab " + id }).catch(function () {}); return; }
    } catch (e) {}
    downloadFiles(files);
  }
  function downloadFiles(files) {
    files.forEach(function (f, i) { setTimeout(function () { var a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000); }, i * 400); });
  }
  /* optional upload (needs the backend 'fixes' action on a TEST deployment, see BACKEND-DIFF.md); disabled unless configured */
  function uploadSession(id, done) {
    var cfg = window.PSLAB_CONFIG || {};
    if (!cfg.uploadUrl) { done && done("No upload endpoint configured: use Share"); return; }
    var s = loadSession(id); if (!s) return;
    var rows = s.fixes, B = 400, n = 0, sent = 0;
    (function next() {
      if (n >= rows.length) { done && done("Uploaded " + sent + " fixes"); return; }
      var part = rows.slice(n, n + B); n += B;
      fetch(cfg.uploadUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "fixes", token: cfg.uploadToken || "", runId: s.meta.appRunId || s.meta.session, batchId: s.meta.session + "-" + n, meta: s.meta, fixes: part }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { sent += part.length; next(); } else done && done("Upload refused"); }).catch(function () { done && done("Upload failed"); });
    })();
  }

  /* ---------- UI ---------- */
  var ui = { strip: null, panel: null, panelOpen: false, collapsed: false };
  var CSS = "#pslab-strip{position:fixed;left:6px;right:6px;bottom:max(4px,env(safe-area-inset-bottom));z-index:200;pointer-events:none;font:700 10.5px/1.15 -apple-system,Helvetica,Arial,sans-serif;color:#fff;display:flex;gap:6px;align-items:stretch}" +
    "#pslab-strip .col{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}#pslab-strip .box{background:rgba(8,12,16,.86);border:1px solid #3a4650;border-radius:9px;padding:2px 8px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#pslab-strip .new{border-color:#3ddc84;color:#b8ffd2}#pslab-strip .old{border-color:#ffd400;color:#ffe98a}#pslab-strip b{color:#fff}" +
    "#pslab-strip button{pointer-events:auto;min-width:44px;border-radius:10px;border:2px solid #000;background:#ffd400;color:#000;font:900 12px -apple-system,Helvetica,Arial,sans-serif;padding:0 6px}" +
    "#pslab-strip button.warn{background:#ff7a00;animation:pslabp 1.4s infinite}@keyframes pslabp{50%{opacity:.55}}" +
    "#pslab-panel{position:fixed;inset:0;z-index:230;background:rgba(0,0,0,.72);display:none;align-items:flex-end;justify-content:center;padding:8px;font:500 14px/1.35 -apple-system,Helvetica,Arial,sans-serif}" +
    "#pslab-panel.open{display:flex}#pslab-card{width:min(100%,430px);max-height:92dvh;overflow:auto;background:#12161a;color:#e8eef2;border:2px solid #3ddc84;border-radius:16px;padding:12px 14px 14px;-webkit-overflow-scrolling:touch}" +
    "#pslab-card h2{margin:0 0 4px;font-size:17px;color:#3ddc84}#pslab-card h3{margin:12px 0 4px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#9fb0bb}" +
    "#pslab-card select{-webkit-appearance:none;appearance:none;-webkit-text-fill-color:#fff;background-image:linear-gradient(45deg,transparent 50%,#fff 50%),linear-gradient(135deg,#fff 50%,transparent 50%);background-position:calc(100% - 18px) 50%,calc(100% - 12px) 50%;background-size:6px 6px;background-repeat:no-repeat}#pslab-card input,#pslab-card select{width:100%;box-sizing:border-box;font:600 16px -apple-system,Helvetica,Arial,sans-serif;padding:8px;border-radius:8px;border:1px solid #4a5963;background:#0b0f12;color:#fff}" +
    "#pslab-card .row{display:flex;gap:6px;align-items:center;margin:4px 0}#pslab-card .row label{flex:1.3;font-size:13px;color:#c8d3da}#pslab-card .row input{flex:1}" +
    "#pslab-card button{min-height:44px;border-radius:10px;border:2px solid #000;background:#ffd400;color:#000;font:800 14px -apple-system,Helvetica,Arial,sans-serif;padding:0 12px}" +
    "#pslab-card button.sec{background:#2a343b;color:#fff;border-color:#4a5963}#pslab-card .pill{display:inline-block;padding:2px 8px;border-radius:999px;background:#0b3d24;color:#b8ffd2;font-weight:800;font-size:12px}#pslab-card .pill.warn{background:#4a2a00;color:#ffc27a}" +
    "#pslab-card .quick{display:flex;gap:6px}#pslab-card .quick button{flex:1}#pslab-card small{color:#9fb0bb}#pslab-card .sess{border-top:1px solid #2a343b;padding:6px 0;font-size:12px}";
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stop(e) { e.stopPropagation(); }
  function build() {
    if (ui.strip || !document.body) return;
    document.head.appendChild(el("style", { id: "pslab-css" }, CSS));
    ui.strip = el("div", { id: "pslab-strip" }, '<div class="col"><div class="box new" id="pslab-new"></div><div class="box old" id="pslab-old"></div></div><button type="button" id="pslab-btn" aria-label="GPS lab settings">GPS</button>');
    document.body.appendChild(ui.strip);
    ["pointerdown", "pointerup", "click", "touchstart", "touchend", "dblclick"].forEach(function (t) { ui.strip.addEventListener(t, stop); });
    $("pslab-btn").addEventListener("click", function () { openPanel(); });
    ui.panel = el("div", { id: "pslab-panel" }, '<div id="pslab-card"></div>');
    document.body.appendChild(ui.panel);
    ["pointerdown", "pointerup", "click", "touchstart", "touchend", "dblclick", "touchmove"].forEach(function (t) { ui.panel.addEventListener(t, stop); });
    ui.panel.addEventListener("click", function (e) { if (e.target === ui.panel) closePanel(); });
    if (!device().confirmed && appState() === "idle") setTimeout(openPanel, 600);
  }
  function renderStrip() {
    build(); if (!ui.strip) return;
    var d = device(), P = params(), now = Date.now(), np = S && S.np;
    var lab = (d.label || "?") + " · " + (d.profile === "dual-frequency" ? "dual" : "single") + (d.confirmed ? "" : " ?");
    var nl = np ? C.fmtPace(np.livePace(now)) : "-:--", na = np ? C.fmtPace(np.avgPace()) : "-:--", nd = np ? (np.distNow() / 1000).toFixed(2) : "0.00";
    $("pslab-new").innerHTML = "NEW <b>" + nl + "</b> · avg <b>" + na + "</b> · <b>" + nd + "</b> km";
    var okm = oldKm();
    $("pslab-old").innerHTML = "OLD <b>" + esc(txt("pace-now") || "-:--") + "</b> · avg <b>" + esc(txt("pace-avg") || "-:--") + "</b> · <b>" + (okm == null ? "-" : (okm / 1000).toFixed(2)) + "</b> km";
    var b = $("pslab-btn"); b.textContent = lab; b.className = d.confirmed ? "" : "warn";
    ui.strip.title = S ? "fixes " + S.fixes.length + " · wake " + wake.state : "";
  }
  function closePanel() { ui.panelOpen = false; ui.panel.classList.remove("open"); }
  function openPanel() { ui.panelOpen = true; renderPanel(); ui.panel.classList.add("open"); }
  function renderPanel() {
    var d = device(), P = params(), card = $("pslab-card"); if (!card) return;
    var opts = C.MODELS.map(function (m) { return '<option value="' + esc(m.model) + '"' + (m.model === d.model ? " selected" : "") + ">" + esc(m.model) + " (" + (m.profile === "dual-frequency" ? "dual" : "single") + ")</option>"; }).join("");
    var pars = C.PARAM_META.map(function (m) { return '<div class="row"><label for="pslab-p-' + m[0] + '">' + m[1] + '</label><input id="pslab-p-' + m[0] + '" data-k="' + m[0] + '" type="number" inputmode="decimal" step="' + m[4] + '" min="' + m[2] + '" max="' + m[3] + '" value="' + P[m[0]] + '"></div>'; }).join("");
    var sess = idx().slice().reverse().map(function (id) {
      var m = jget(K_S + id, {}), sm = m.summary || (S && S.id === id ? null : null), n = (m.counts && m.counts.fixes) || 0;
      return '<div class="sess"><b>' + esc(id) + '</b> · ' + esc(m.label || "?") + " · " + esc((m.profile || "").replace("-frequency", "")) + " · " + n + " fixes" + (S && S.id === id ? " · <b>recording</b>" : "") +
        '<div class="row"><button class="sec" data-share="' + esc(id) + '">Share</button><button class="sec" data-dl="' + esc(id) + '">Download</button><button class="sec" data-del="' + esc(id) + '">Delete</button></div></div>';
    }).join("") || "<small>No runs logged yet.</small>";
    card.innerHTML = '<h2>GPS lab · phone setup</h2><small>Build ' + esc(C.VERSION) + ' · ' + esc(appVersion()) + '</small>' +
      '<h3>1 · Phone label</h3><input id="pslab-label" maxlength="12" placeholder="13 or 17" value="' + esc(d.label) + '"><div class="quick" style="margin-top:6px"><button type="button" data-q="13">13</button><button type="button" data-q="17">17</button></div>' +
      '<h3>2 · Model (Safari does not tell us)</h3><select id="pslab-model">' + opts + '</select>' +
      '<div style="margin-top:4px"><small>Guessed from screen ' + esc(guess.key) + ': </small><span class="pill' + (guess.ambiguous ? " warn" : "") + '">' + esc(guess.model) + (guess.ambiguous ? " (check)" : "") + '</span> <span class="pill" id="pslab-prof">' + esc(d.profile) + '</span></div>' +
      '<div class="row" style="margin-top:8px"><button type="button" id="pslab-confirm" style="flex:1">' + (d.confirmed ? "✓ Saved · update" : "Confirm this phone") + '</button></div>' +
      '<h3>Filter settings for ' + esc(d.profile) + '</h3>' + pars + '<div class="row"><button class="sec" id="pslab-reset" type="button">Reset defaults</button><button class="sec" id="pslab-psave" type="button">Save settings</button></div><small>Used from the next run. Each run logs the exact values it used.</small>' +
      '<h3>Logged runs (on this phone)</h3>' + sess + '<h3>Status</h3><small>Wake lock: ' + esc(wake.state) + ' · app: ' + esc(lastState) + ' · fixes in run: ' + (S ? S.fixes.length : 0) + '</small>' +
      '<div class="row" style="margin-top:10px"><button type="button" id="pslab-close" style="flex:1">Close</button></div>';
    var sel = $("pslab-model");
    sel.addEventListener("change", function () { $("pslab-prof").textContent = C.profileOf(sel.value); });
    card.querySelectorAll("[data-q]").forEach(function (b) { b.addEventListener("click", function () { $("pslab-label").value = b.getAttribute("data-q"); }); });
    $("pslab-confirm").addEventListener("click", function () { saveDevice({ label: $("pslab-label").value.trim(), model: sel.value, profile: C.profileOf(sel.value), confirmed: true, key: guess.key, at: nowIso() }); if (S) { S.meta.label = dev.label; S.meta.model = dev.model; S.meta.profile = dev.profile; ev("device_confirmed", { label: dev.label, model: dev.model }); } renderPanel(); renderStrip(); });
    $("pslab-psave").addEventListener("click", function () { var o = jget(K_PAR, {}), prof = device().profile; o[prof] = {}; card.querySelectorAll("[data-k]").forEach(function (i) { var v = parseFloat(i.value); if (isFinite(v)) o[prof][i.getAttribute("data-k")] = v; }); jset(K_PAR, o); renderPanel(); });
    $("pslab-reset").addEventListener("click", function () { var o = jget(K_PAR, {}); delete o[device().profile]; jset(K_PAR, o); renderPanel(); });
    $("pslab-close").addEventListener("click", closePanel);
    card.querySelectorAll("[data-share]").forEach(function (b) { b.addEventListener("click", function () { shareSession(b.getAttribute("data-share")); }); });
    card.querySelectorAll("[data-dl]").forEach(function (b) { b.addEventListener("click", function () { var f = buildFiles(b.getAttribute("data-dl")); if (f) downloadFiles(f); }); });
    card.querySelectorAll("[data-del]").forEach(function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-del"); if (S && S.id === id) return; if (!confirm("Delete " + id + " from this phone?")) return; try { LS.removeItem(K_S + id); LS.removeItem(K_F + id); } catch (e) {} jset(K_IDX, idx().filter(function (x) { return x !== id; })); renderPanel(); }); });
  }

  window.__psLab = { version: C.VERSION, session: function () { return S; }, device: device, params: params, buildFiles: buildFiles, loadSession: loadSession, uploadSession: uploadSession, idx: idx, tick: tick, guess: guess };
  function init() { build(); setInterval(tick, 500); tick(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
