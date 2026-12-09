/* On-target pace cue. While current pace stays inside target ±4 s/km, repeat a
   short cue about every 2 seconds. Android: navigator.vibrate([80]). iPhone: a soft
   tick on the music AudioContext (no duck, no graph rebuild). Quiet for the first
   30 seconds. GPS-jump spikes are ignored. Stops on the first sample outside the window.
   Default on. Stored as ps.onTargetCue ("0" off, anything else on). */
(function () {
  const KEY = "ps.onTargetCue";
  const WINDOW = 4;
  const WARMUP = 30;
  const EVERY = 2;
  const SPIKE = 40;
  let wasInside = false;
  let lastFire = null;
  let lastGood = null;
  let lastRunS = null;
  const fires = [];

  function cueOn() {
    try { return localStorage.getItem(KEY) !== "0"; } catch { return true; }
  }

  function reset() {
    wasInside = false;
    lastFire = null;
    lastGood = null;
    lastRunS = null;
  }

  function spike(pace) {
    if (!(pace > 90 && pace < 1200)) return true;
    if (lastGood != null && Math.abs(pace - lastGood) > SPIKE) return true;
    return false;
  }

  function play(runningS) {
    let how = "";
    try {
      if (typeof navigator.vibrate === "function") {
        const ok = navigator.vibrate([80]);
        if (ok !== false) how = "vibrate";
      }
    } catch { /* iPhone has no vibrate */ }
    if (!how) {
      try { window.__psSoftTick?.(); } catch { /* tick is best-effort */ }
      how = "tick";
    }
    fires.push({ t: Date.now(), runS: runningS, how: how });
    window.__psOnTargetLast = how;
  }

  function feed(sample) {
    const state = sample && sample.state;
    const runningS = Number(sample && sample.runningS);
    const pace = Number(sample && sample.pace);
    const target = Number(sample && sample.target);
    if (state !== "running" || !Number.isFinite(runningS)) {
      if (state === "idle" || state === "finished" || state === "stopped") reset();
      return;
    }
    if (lastRunS != null && runningS + 1 < lastRunS) reset();
    lastRunS = runningS;
    if (!Number.isFinite(target) || target <= 0) return;
    if (!Number.isFinite(pace) || spike(pace)) return;
    lastGood = pace;
    const inside = Math.abs(pace - target) <= WINDOW;
    if (!inside) {
      wasInside = false;
      lastFire = null;
      return;
    }
    const due = !wasInside || lastFire == null || runningS - lastFire >= EVERY;
    if (cueOn() && runningS >= WARMUP && due) {
      play(runningS);
      lastFire = runningS;
    }
    wasInside = true;
  }

  function bind() {
    const box = document.getElementById("set-ontarget-cue");
    if (!box || box.dataset.psBound === "1") return;
    box.dataset.psBound = "1";
    box.checked = cueOn();
    box.addEventListener("change", () => {
      try { localStorage.setItem(KEY, box.checked ? "1" : "0"); } catch { /* private mode keeps the default */ }
    });
  }

  window.__psPace = feed;
  window.__psOnTarget = { feed: feed, reset: reset, cueOn: cueOn, fires: fires };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
  new MutationObserver(bind).observe(document.documentElement, { childList: true, subtree: true });
})();
