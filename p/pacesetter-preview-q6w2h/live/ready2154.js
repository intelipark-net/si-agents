/* Pre-countdown sensor check. START calls window.__psArmSensors in the same
   tap. Every permission request is opened in that turn, in parallel. The
   countdown starts by itself once each sensor is connected. A failed row
   gets Retry. Start anyway is shown with that Retry for any failed sensor
   and goes on to the countdown without the ones that failed. The X cancels. */
(function () {
  var ORDER = ["audio", "mic", "motion", "orient", "gps", "wake"];
  var COPY = {
    en: {
      title: "Ready the sensors",
      lead: "These are checked before the countdown. Nothing else will ask once it starts. Measuring begins at go.",
      checking: "Checking…",
      ok: "Connected ✓",
      fail: "Not connected",
      retry: "Retry",
      anyway: "Start anyway",
      close: "Close",
      audio: "Sound",
      mic: "Microphone",
      motion: "Motion",
      orient: "Compass",
      gps: "GPS",
      wake: "Keep screen awake",
      notices: {
        audio: "Sound skipped. Countdown beeps may be silent.",
        mic: "Microphone skipped. Breathing will not be recorded.",
        motion: "Motion skipped. Steps and auto-pause will not run.",
        orient: "Compass skipped. The map stays north-up.",
        gps: "GPS skipped. This run will not get a location fix.",
        wake: "Screen lock skipped. The phone may sleep during the run."
      }
    },
    es: {
      title: "Preparar los sensores",
      lead: "Se comprueban antes de la cuenta atrás. No saldrá otro aviso cuando empiece. La medición empieza en la salida.",
      checking: "Comprobando…",
      ok: "Conectado ✓",
      fail: "No conectado",
      retry: "Reintentar",
      anyway: "Iniciar de todos modos",
      close: "Cerrar",
      audio: "Sonido",
      mic: "Micrófono",
      motion: "Movimiento",
      orient: "Brújula",
      gps: "GPS",
      wake: "Pantalla encendida",
      notices: {
        audio: "Sonido omitido. Los pitidos de la cuenta atrás pueden no sonar.",
        mic: "Micrófono omitido. No se registrará la respiración.",
        motion: "Movimiento omitido. Los pasos y la autopausa no funcionarán.",
        orient: "Brújula omitida. El mapa sigue con el norte arriba.",
        gps: "GPS omitido. Esta carrera no tendrá una posición.",
        wake: "Bloqueo de pantalla omitido. El teléfono puede dormirse durante la carrera."
      }
    }
  };

  function lang() {
    try {
      var s = localStorage.getItem("ps.lang");
      if (s === "es" || s === "en") return s;
    } catch (e) {}
    return /^es/i.test(navigator.language || "") ? "es" : "en";
  }

  function startAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.resolve("skip");
    try {
      var ctx = window.__psReadyCtx || new AC();
      window.__psReadyCtx = ctx;
      return Promise.resolve(ctx.resume()).then(function () { return "ok"; }, function () { return "skip"; });
    } catch (e) { return Promise.resolve("skip"); }
  }

  function startMic() {
    var md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) return Promise.resolve("skip");
    try {
      return md.getUserMedia({ audio: true }).then(function (stream) {
        try { stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
        return "ok";
      }, function () { return "skip"; });
    } catch (e) { return Promise.resolve("skip"); }
  }

  function startMotion() {
    var pending = window.__psMotionP;
    if (pending && typeof pending.then === "function") {
      return pending.then(function (s) { return s === "denied" ? "skip" : "ok"; }, function () { return "skip"; });
    }
    var Ev = window.DeviceMotionEvent;
    if (!Ev) return Promise.resolve("skip");
    if (typeof Ev.requestPermission !== "function") return Promise.resolve("ok");
    try {
      return Promise.resolve(Ev.requestPermission()).then(function (s) { return s === "granted" ? "ok" : "skip"; }, function () { return "skip"; });
    } catch (e) { return Promise.resolve("skip"); }
  }

  function startOrient() {
    var Ev = window.DeviceOrientationEvent;
    if (!Ev) return Promise.resolve("skip");
    if (typeof Ev.requestPermission !== "function") return Promise.resolve("ok");
    try {
      return Promise.resolve(Ev.requestPermission()).then(function (s) { return s === "granted" ? "ok" : "skip"; }, function () { return "skip"; });
    } catch (e) { return Promise.resolve("skip"); }
  }

  function startGps() {
    return new Promise(function (resolve) {
      if (!navigator.geolocation) { resolve("skip"); return; }
      var settled = false;
      function done(v) { if (!settled) { settled = true; resolve(v); } }
      var id;
      try {
        id = navigator.geolocation.watchPosition(function () {
          try { navigator.geolocation.clearWatch(id); } catch (e) {}
          done("ok");
        }, function () {
          try { navigator.geolocation.clearWatch(id); } catch (e) {}
          done("skip");
        }, { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 });
      } catch (e) { done("skip"); return; }
      var perms = navigator.permissions;
      if (perms && perms.query) {
        perms.query({ name: "geolocation" }).then(function (st) {
          function read() {
            if (st.state === "granted") {
              try { navigator.geolocation.clearWatch(id); } catch (e) {}
              done("ok");
            } else if (st.state === "denied") {
              try { navigator.geolocation.clearWatch(id); } catch (e) {}
              done("skip");
            }
          }
          read();
          st.onchange = read;
        }, function () {});
      }
    });
  }

  function startWake() {
    var wl = navigator.wakeLock;
    if (!wl || !wl.request) return Promise.resolve("skip");
    try {
      return wl.request("screen").then(function (lock) {
        if (lock && lock.release) return lock.release().then(function () { return "ok"; }, function () { return "ok"; });
        return "ok";
      }, function () { return "skip"; });
    } catch (e) { return Promise.resolve("skip"); }
  }

  var STARTERS = {
    audio: startAudio,
    mic: startMic,
    motion: startMotion,
    orient: startOrient,
    gps: startGps,
    wake: startWake
  };

  function ensureCss() {
    if (document.getElementById("ps-ready-actions")) return;
    var st = document.createElement("style");
    st.id = "ps-ready-actions";
    st.textContent = ".ps-ready-card{position:relative}.ps-ready-card li{flex-wrap:wrap}.ps-ready-card .st.fail{color:#9a3412}.ps-ready-card .st.checking{color:#7a5600}.ps-ready-card [data-retry]{margin-left:auto}.ps-ready-card [data-anyway]{width:100%;margin-top:8px;background:#ffd400;border-color:#163A5F;color:#111}.ps-ready-x{position:absolute;top:6px;right:6px;width:36px;height:36px;min-height:36px;padding:0;border:0;background:transparent;color:#163A5F;font:700 26px/1 inherit;touch-action:manipulation}";
    document.head.appendChild(st);
  }

  window.__psArmSensors = function () {
    var L = COPY[lang()] || COPY.en;
    ensureCss();
    var root = document.getElementById("ps-ready");
    if (!root) {
      root = document.createElement("div");
      root.id = "ps-ready";
      document.body.appendChild(root);
    }
    root.hidden = false;
    var states = {};
    ORDER.forEach(function (key) { states[key] = "checking"; });
    /* Fired in this turn, before any await, so iOS keeps the START gesture. */
    var jobs = {
      audio: STARTERS.audio(),
      mic: STARTERS.mic(),
      motion: STARTERS.motion(),
      orient: STARTERS.orient(),
      gps: STARTERS.gps(),
      wake: STARTERS.wake()
    };
    var settled = false;
    var resolveOuter;
    var outer = new Promise(function (resolve) { resolveOuter = resolve; });

    function done(ok) {
      if (settled) return;
      settled = true;
      root.hidden = true;
      resolveOuter(ok && !window.__psArmCancel);
    }

    function anyFail() {
      return ORDER.some(function (key) { return states[key] === "fail"; });
    }

    function maybeAdvance() {
      if (settled) return;
      if (ORDER.some(function (key) { return states[key] === "checking"; })) return;
      if (ORDER.every(function (key) { return states[key] === "ok"; })) done(true);
    }

    function draw() {
      var rows = ORDER.map(function (key) {
        var st = states[key] || "checking";
        var label = st === "ok" ? L.ok : st === "fail" ? L.fail : L.checking;
        var retry = st === "fail"
          ? '<button type="button" data-retry="' + key + '">' + L.retry + "</button>"
          : "";
        return '<li data-k="' + key + '"><b>' + L[key] + '</b><span class="st ' + st + '">' + label + "</span>" + retry + "</li>";
      }).join("");
      var anyway = anyFail()
        ? '<button type="button" data-anyway="1">' + L.anyway + "</button>"
        : "";
      root.innerHTML = '<div class="ps-ready-card" role="dialog" aria-label="' + L.title + '"><button type="button" class="ps-ready-x" data-cancel="1" aria-label="' + L.close + '">×</button><h1>' + L.title + "</h1><p>" + L.lead + "</p><ol>" + rows + "</ol>" + anyway + "</div>";
    }

    function watch(key, promise) {
      Promise.resolve(promise).then(function (v) {
        if (settled) return;
        states[key] = v === "ok" ? "ok" : "fail";
        draw();
        maybeAdvance();
      }, function () {
        if (settled) return;
        states[key] = "fail";
        draw();
        maybeAdvance();
      });
    }

    draw();
    ORDER.forEach(function (key) { watch(key, jobs[key]); });
    root.addEventListener("click", function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute) return;
      if (t.getAttribute("data-cancel")) {
        done(false);
        return;
      }
      if (t.getAttribute("data-anyway")) {
        done(true);
        return;
      }
      var key = t.getAttribute("data-retry");
      if (!key || !STARTERS[key] || settled) return;
      states[key] = "checking";
      draw();
      watch(key, STARTERS[key]());
    });
    return outer;
  };
})();
