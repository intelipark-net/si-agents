/**
 * PaceSetter v2.1.54 — keep music playback off the respiration-mic path. Resume after an interruption is debounced.
 *
 * The app plays the song through AudioContext A (MediaElementSource → gain →
 * compressor → speakers) and, when breathing logging opens the microphone, builds
 * AudioContext B for analysis and sets navigator.audioSession.type to
 * "play-and-record". On iPhone Safari that second context plus the session change
 * (and the mic retry that asks for {audio:true}, which turns echo cancellation on)
 * is what makes the song chop. Cadence, GPS, the map, and tempo stay on the main
 * thread and do not get their own audio device.
 *
 * This file runs before the app module and changes only the audio entry points:
 *   - one AudioContext, created with latencyHint "playback" (a large buffer)
 *   - mic close() cannot close that context (the song is using it)
 *   - a stopped mic track disconnects its MediaStreamSource
 *   - getUserMedia never asks for echo cancellation, noise suppression, or auto gain
 * The mic graph still does not connect to the speakers. No thread pool.
 */
(function () {
  "use strict";
  if (window.__psAudioIsolate) return;

  var Native = window.AudioContext || window.webkitAudioContext;
  var shared = null;
  var stats = {
    shared: false,
    contexts: 0,
    gumCalls: 0,
    gumIdealFallbacks: 0,
    lastAudioConstraints: null,
    sessionSets: [],
  };

  function mark(ctx) {
    try { ctx.__psMusicIsolate = "playback"; } catch (e) {}
    return ctx;
  }

  function sharedContext() {
    if (shared && shared.state !== "closed") return shared;
    if (!Native) return null;
    shared = mark(new Native({ latencyHint: "playback" }));
    stats.shared = true;
    var resumeTimer = null;
    function scheduleResume() {
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(function () {
        resumeTimer = null;
        if (!shared || shared.state === "closed" || shared.state === "running") return;
        if (shared.state === "interrupted" || shared.state === "suspended") {
          stats.resumeAttempts = (stats.resumeAttempts || 0) + 1;
          shared.resume().catch(function () {});
        }
      }, 700);
    }
    shared.addEventListener("statechange", function () {
      if (shared.state === "interrupted" || shared.state === "suspended") scheduleResume();
    });
    var nativeClose = shared.close.bind(shared);
    shared.close = function () {
      return Promise.resolve();
    };
    shared.__psNativeClose = nativeClose;
    return shared;
  }

  function Ctor() {
    stats.contexts += 1;
    return sharedContext();
  }
  if (Native) {
    Ctor.prototype = Native.prototype;
    window.AudioContext = Ctor;
    if (window.webkitAudioContext) window.webkitAudioContext = Ctor;
  }

  if (Native && Native.prototype.createMediaStreamSource) {
    var origStreamSource = Native.prototype.createMediaStreamSource;
    Native.prototype.createMediaStreamSource = function (stream) {
      var node = origStreamSource.call(this, stream);
      var tracks = stream && stream.getAudioTracks ? stream.getAudioTracks() : [];
      var dropped = false;
      function drop() {
        if (dropped) return;
        dropped = true;
        try { node.disconnect(); } catch (e) {}
      }
      for (var i = 0; i < tracks.length; i++) tracks[i].addEventListener("ended", drop);
      return node;
    };
  }

  function processingOff(base, mode) {
    var o = {};
    var k;
    for (k in base) if (Object.prototype.hasOwnProperty.call(base, k)) o[k] = base[k];
    if (mode === "ideal") delete o.channelCount;
    delete o.echoCancellation;
    delete o.noiseSuppression;
    delete o.autoGainControl;
    var off = mode === "ideal" ? { ideal: false } : false;
    o.echoCancellation = off;
    o.noiseSuppression = off;
    o.autoGainControl = off;
    return o;
  }

  function audioChoices(audio) {
    var base = audio && typeof audio === "object" ? audio : { channelCount: 1 };
    return {
      exact: processingOff(base, "exact"),
      ideal: processingOff(base, "ideal"),
    };
  }

  function withAudio(constraints, audio) {
    var next = {};
    var k;
    if (constraints && typeof constraints === "object") {
      for (k in constraints) if (Object.prototype.hasOwnProperty.call(constraints, k)) next[k] = constraints[k];
    }
    next.audio = audio;
    return next;
  }

  var md = navigator.mediaDevices;
  if (md && typeof md.getUserMedia === "function") {
    var origGum = md.getUserMedia.bind(md);
    md.getUserMedia = function (constraints) {
      if (!constraints || !constraints.audio) return origGum(constraints);
      var choices = audioChoices(constraints.audio);
      stats.gumCalls += 1;
      stats.lastAudioConstraints = choices.exact;
      return origGum(withAudio(constraints, choices.exact)).catch(function (err) {
        var name = err && err.name;
        if (name !== "OverconstrainedError" && name !== "ConstraintNotSatisfiedError") throw err;
        stats.gumIdealFallbacks += 1;
        stats.lastAudioConstraints = choices.ideal;
        return origGum(withAudio(constraints, choices.ideal));
      }).then(function (stream) {
        if (shared && shared.state === "suspended") shared.resume().catch(function () {});
        return stream;
      });
    };
  }

  function hookSession() {
    var session;
    try { session = navigator.audioSession; } catch (e) { return; }
    if (!session) return;
    var proto = Object.getPrototypeOf(session);
    var desc = Object.getOwnPropertyDescriptor(proto, "type") || Object.getOwnPropertyDescriptor(session, "type");
    if (!desc || typeof desc.get !== "function" || typeof desc.set !== "function" || !desc.configurable) return;
    Object.defineProperty(proto, "type", {
      configurable: true,
      enumerable: desc.enumerable,
      get: desc.get,
      set: function (value) {
        desc.set.call(this, value);
        stats.sessionSets.push(String(value));
        if (stats.sessionSets.length > 8) stats.sessionSets.shift();
        if (value === "play-and-record" && shared && shared.state !== "closed") {
          shared.resume().catch(function () {});
        }
      },
    });
  }
  hookSession();

  window.__psAudioIsolate = {
    stats: stats,
    audioChoices: audioChoices,
    context: function () { return shared; },
  };
})();
