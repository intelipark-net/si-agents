/*
 * PaceSetter VO2max proxy — reference implementation (research prototype)
 * LongevityAthlete, 2026-11-10. Not clinical. Not wired into PaceSetter.
 *
 * Every equation below cites its source; see the companion Google Doc / README.
 * Units: distance m, time s, speed m/min, VO2 mL/kg/min, HR beats/min.
 */
'use strict';

// ---------------------------------------------------------------------------
// 1. Reference norms: FRIEND 2022 treadmill CPX, RER >= 1.10
//    Source: Kaminsky et al., Mayo Clin Proc 2022;97(2):285-293
//    (doi:10.1016/j.mayocp.2021.08.020), values as coded by co-author J. Peterman in
//    https://github.com/JimPeterman/FRIENDanalysis (R/FRIENDpercentile.R, ref_edition = 2)
// ---------------------------------------------------------------------------
const PCTS = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5];
const FRIEND_2022_TM = {
  M: {
    20: [62.1, 57.8, 56.0, 54.2, 52.6, 50.9, 49.4, 48.2, 46.9, 45.4, 44.2, 42.8, 41.0, 39.2, 37.3, 34.8, 32.0, 28.8, 24.8],
    30: [57.9, 54.3, 51.2, 48.7, 46.5, 45.1, 43.5, 41.9, 40.1, 38.6, 37.4, 35.9, 34.3, 32.8, 31.3, 29.4, 27.2, 25.0, 20.6],
    40: [53.2, 49.5, 46.1, 44.0, 41.8, 40.0, 38.5, 37.2, 36.0, 34.8, 33.4, 32.1, 31.1, 29.7, 28.4, 26.9, 25.4, 22.9, 19.7],
    50: [46.8, 42.7, 40.1, 37.5, 35.5, 34.1, 32.9, 31.8, 30.7, 29.4, 28.2, 27.2, 26.2, 25.3, 23.9, 22.7, 21.4, 19.2, 16.5],
    60: [40.2, 36.4, 33.6, 31.6, 29.9, 28.7, 27.6, 26.5, 25.3, 24.4, 23.6, 22.8, 21.8, 20.8, 19.7, 18.6, 17.5, 16.1, 13.8],
    70: [35.2, 29.6, 27.6, 26.3, 25.0, 23.9, 22.9, 22.3, 21.5, 20.6, 19.9, 19.3, 18.5, 17.6, 16.8, 16.0, 15.0, 13.6, 11.6],
    80: [25.6, 23.6, 22.3, 21.8, 20.9, 20.4, 19.5, 18.8, 18.3, 17.7, 17.0, 16.7, 16.3, 16.1, 15.9, 15.3, 13.9, 13.2, 12.2],
  },
  F: {
    20: [50.1, 47.3, 45.4, 44.1, 42.2, 41.2, 39.6, 38.0, 36.8, 35.6, 34.2, 32.7, 31.3, 29.9, 28.6, 26.6, 24.5, 22.2, 19.3],
    30: [45.5, 41.1, 38.4, 36.2, 34.5, 33.3, 31.9, 30.7, 29.4, 28.3, 27.3, 26.4, 25.4, 24.3, 23.1, 22.1, 20.7, 19.2, 16.6],
    40: [40.7, 37.5, 34.7, 32.8, 30.9, 29.8, 28.6, 27.7, 26.6, 25.9, 24.9, 24.2, 23.2, 22.2, 21.3, 20.0, 19.0, 17.4, 15.3],
    50: [35.3, 31.8, 30.0, 28.4, 27.3, 26.4, 25.5, 24.7, 23.7, 23.1, 22.3, 21.7, 21.0, 20.3, 19.5, 18.7, 17.6, 16.6, 14.5],
    60: [29.7, 27.3, 25.5, 24.1, 23.1, 22.2, 21.6, 20.8, 20.1, 19.4, 18.8, 18.3, 17.7, 17.0, 16.4, 15.5, 14.7, 13.5, 12.0],
    70: [24.2, 22.8, 21.4, 20.6, 20.0, 19.2, 18.8, 18.2, 17.7, 17.1, 16.7, 16.1, 15.7, 15.3, 14.8, 14.1, 13.7, 12.3, 11.3],
    80: [20.7, 19.9, 18.5, 18.0, 17.2, 16.6, 15.8, 15.5, 15.3, 15.1, 14.6, 14.3, 13.8, 13.4, 12.8, 12.4, 11.9, 11.4, 10.7],
  },
};

// LongevityAthlete target = FRIEND 2022 95th percentile for the age band.
function ageBand(age) {
  if (!(age >= 20 && age < 90)) return null;            // FRIEND covers 20-89 only
  return Math.floor(age / 10) * 10;
}
function sexKey(sex) {
  const s = String(sex || '').trim().toLowerCase()[0];
  if (s === 'm') return 'M';
  if (s === 'f' || s === 'w') return 'F';
  return null;
}
function targetVO2max(age, sex) {
  const b = ageBand(age), k = sexKey(sex);
  if (b == null || !k) return null;
  return FRIEND_2022_TM[k][b][0];
}

// Percentile by linear interpolation between published FRIEND cut points.
function percentileFor(vo2, age, sex) {
  const b = ageBand(age), k = sexKey(sex);
  if (b == null || !k || !Number.isFinite(vo2)) return null;
  const v = FRIEND_2022_TM[k][b];                        // descending values, PCTS descending
  if (vo2 >= v[0]) return { percentile: 95, label: '>=95th', band: `${b}-${b + 9}` };
  if (vo2 <= v[v.length - 1]) return { percentile: 5, label: '<=5th', band: `${b}-${b + 9}` };
  for (let i = 0; i < v.length - 1; i++) {
    const hi = v[i], lo = v[i + 1];
    if (vo2 <= hi && vo2 >= lo) {
      const p = PCTS[i + 1] + (PCTS[i] - PCTS[i + 1]) * ((vo2 - lo) / (hi - lo || 1));
      const r = Math.round(p);
      const suf = (r % 100 >= 11 && r % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[r % 10] || 'th');
      return { percentile: Math.round(p * 10) / 10, label: `~${r}${suf}`, band: `${b}-${b + 9}` };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// 2. Heart-rate helpers
// ---------------------------------------------------------------------------
// Tanaka, Monahan & Seals, JACC 2001;37:153-156 (PMID 11153730): HRmax = 208 - 0.7*age
const hrMaxTanaka = (age) => 208 - 0.7 * age;
// Nes et al., Scand J Med Sci Sports 2013 (PMID 22376273): HRmax = 211 - 0.64*age, SEE 10.8 bpm
const hrMaxNes = (age) => 211 - 0.64 * age;

// ---------------------------------------------------------------------------
// 3. Equations
// ---------------------------------------------------------------------------
// Daniels & Gilbert (1979) "Oxygen Power": oxygen cost of running speed v (m/min)
const danielsVO2cost = (v) => -4.60 + 0.182258 * v + 0.000104 * v * v;
// ... and fraction of VO2max sustainable for t minutes
const danielsFraction = (tMin) =>
  0.8 + 0.1894393 * Math.exp(-0.012778 * tMin) + 0.2989558 * Math.exp(-0.1932605 * tMin);
// VDOT = VO2 cost / fraction (all-out race or time trial only)
function vdot(distance_m, time_s) {
  const tMin = time_s / 60, v = distance_m / tMin;
  return danielsVO2cost(v) / danielsFraction(tMin);
}

// Cooper 12-minute run, JAMA 1968;203:201-204 (PMID 5694044; r = 0.897)
const cooper12 = (distance_m) => (distance_m - 504.9) / 44.73;

// 1.5-mile (2414 m) run: VO2max = 483 / time(min) + 3.5 (widely used field formula; primary SEE not verified)
const run1_5mile = (time_s) => 483 / (time_s / 60) + 3.5;

// ACSM running metabolic equation (ACSM Guidelines): VO2 = 0.2*S + 0.9*S*G + 3.5
// S = speed m/min (valid > ~134 m/min, steady state), G = fractional grade (0.05 = 5 %)
const acsmRunVO2 = (speed_m_min, grade = 0) => 0.2 * speed_m_min + 0.9 * speed_m_min * grade + 3.5;

// Uth, Sorensen, Overgaard & Pedersen, Eur J Appl Physiol 2004;91:111-115 (PMID 14624296)
// VO2max = 15.3 * HRmax/HRrest   SEE 2.7 (measured HRmax) / 4.7 (age-predicted HRmax) mL/kg/min
const uthSorensen = (hrMax, hrRest) => 15.3 * (hrMax / hrRest);

// Sub-max HR extrapolation (the NHANES CVX / ACSM approach: linear HR-VO2 relation
// extrapolated to HRmax). Needs >= 2 steady segments with HR spread >= 15 bpm.
function hrRegressionVO2max(segments, hrMax) {
  const pts = segments
    .filter((s) => s.hr > 0 && s.speed_m_min > 0)
    .map((s) => ({ x: s.hr, y: acsmRunVO2(s.speed_m_min, s.grade || 0) }));
  if (pts.length < 2) return null;
  const n = pts.length, mx = pts.reduce((a, p) => a + p.x, 0) / n, my = pts.reduce((a, p) => a + p.y, 0) / n;
  const sxx = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  const sxy = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0);
  const spread = Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));
  if (sxx === 0 || spread < 15) return null;
  const slope = sxy / sxx, icpt = my - slope * mx;
  if (slope <= 0) return null;
  const ssr = pts.reduce((a, p) => a + (p.y - (icpt + slope * p.x)) ** 2, 0);
  const r2 = 1 - ssr / pts.reduce((a, p) => a + (p.y - my) ** 2, 0);
  return { vo2max: icpt + slope * hrMax, slope, intercept: icpt, r2, n, hrSpread: spread };
}

// Single steady segment + resting HR: %HRR ~= %VO2R (Swain & Leutholtz, MSSE 1997, PMID 9139182)
// VO2max = 3.5 + (VO2 - 3.5) / ((HR - HRrest)/(HRmax - HRrest))
function hrrVO2max(speed_m_min, grade, hr, hrRest, hrMax) {
  const frac = (hr - hrRest) / (hrMax - hrRest);
  if (!(frac > 0.5 && frac < 0.95)) return null;          // only use 50-95 % HRR
  return 3.5 + (acsmRunVO2(speed_m_min, grade) - 3.5) / frac;
}

// ---------------------------------------------------------------------------
// 4. Effort quality filters and confidence
// ---------------------------------------------------------------------------
const DEFAULTS = {
  windowDays: 56,               // rolling window (8 weeks)
  minDistance_m: 1500,          // shortest race distance used for VDOT
  minDuration_s: 6 * 60,        // ~6 min: below this anaerobic share is large
  maxDuration_s: 240 * 60,      // longest durations in Daniels' tables (~marathon)
  maxSplitPaceCV: 0.08,         // steadiness: CV of split paces
  maxGpsAccuracy_m: 20,         // median horizontal accuracy
  maxSpeed_mps: 7.0,            // ~2:23/km: any split faster is treated as a GPS jump
  maxNetGradePct: 1.5,          // |net elevation| / distance for "flat" race use
  minConfidence: 40,
};

function splitStats(splits) {
  const paces = splits.filter((s) => s.distance_m > 0 && s.duration_s > 0).map((s) => s.duration_s / s.distance_m);
  if (paces.length < 2) return { cv: 0, maxSpeed: paces.length ? 1 / paces[0] : 0 };
  const m = paces.reduce((a, b) => a + b, 0) / paces.length;
  const sd = Math.sqrt(paces.reduce((a, b) => a + (b - m) ** 2, 0) / (paces.length - 1));
  return { cv: sd / m, maxSpeed: 1 / Math.min(...paces) };
}

function qualify(run, opts = DEFAULTS) {
  const reasons = [], warnings = [];
  const st = splitStats(run.splits || []);
  if (run.distance_m < opts.minDistance_m) reasons.push(`distance < ${opts.minDistance_m} m`);
  if (run.duration_s < opts.minDuration_s) reasons.push('duration too short');
  if (run.duration_s > opts.maxDuration_s) reasons.push('duration too long');
  if (st.maxSpeed > opts.maxSpeed_mps) reasons.push(`split speed ${st.maxSpeed.toFixed(1)} m/s looks like a GPS jump`);
  if (run.mode !== 'treadmill' && run.gpsAccuracy_m > opts.maxGpsAccuracy_m) reasons.push('poor GPS accuracy');
  if (run.mode === 'treadmill' && run.speedSource === 'cadence') warnings.push('treadmill speed from cadence (estimate)');
  if (run.mode === 'treadmill' && run.speedSource === 'manual') warnings.push('treadmill speed typed in by hand');
  if (st.cv > opts.maxSplitPaceCV) warnings.push(`uneven pacing (CV ${(st.cv * 100).toFixed(1)} %)`);
  const netGrade = run.distance_m ? (100 * Math.abs(run.netElevation_m || 0)) / run.distance_m : 0;
  if (netGrade > opts.maxNetGradePct) warnings.push(`net grade ${netGrade.toFixed(1)} %`);
  return { ok: reasons.length === 0, reasons, warnings, paceCV: st.cv, netGradePct: netGrade };
}

// Confidence 0-100 = tier base x quality multipliers (heuristic, ours, not from a paper).
const TIER_BASE = { A_race: 80, A_cooper: 75, A_1_5mile: 75, B_hr_regression: 60, B_hrr: 50, B_uth: 45, B_uth_pred: 35 };
function confidence(tier, q, run, ageNow) {
  let c = TIER_BASE[tier] ?? 30;
  if (q) {
    if (q.paceCV > DEFAULTS.maxSplitPaceCV) c *= 0.8;
    if (q.netGradePct > DEFAULTS.maxNetGradePct) c *= 0.8;
    if (q.warnings.some((w) => w.includes('cadence'))) c *= 0.7;
    if (q.warnings.some((w) => w.includes('by hand'))) c *= 0.85;
  }
  if (run && run.effort !== 'race' && run.effort !== 'time_trial' && tier.startsWith('A')) c *= 0.75; // not flagged all-out
  if (run && Number.isFinite(run.hrMaxObserved) && Number.isFinite(ageNow)) {
    if (run.hrMaxObserved >= 0.9 * hrMaxTanaka(ageNow)) c = Math.min(95, c * 1.1); // confirms near-max effort
  }
  if (ageNow >= 70) c *= 0.9;   // equations were not built on 70+ runners
  return Math.round(c);
}

// ---------------------------------------------------------------------------
// 5. Per-run estimate
// ---------------------------------------------------------------------------
function estimateRun(run, profile) {
  const out = [];
  const q = qualify(run);
  const age = profile.age;
  const hrMax = profile.hrMaxMeasured || hrMaxTanaka(age);
  if (q.ok) {
    // Tier A: race / time trial (VDOT); Cooper and 1.5-mile when the run matches the test
    const tMin = run.duration_s / 60;
    if (Math.abs(run.duration_s - 720) <= 15) {
      out.push({ tier: 'A_cooper', method: 'Cooper 12-min', vo2max: cooper12(run.distance_m) });
    }
    if (Math.abs(run.distance_m - 2414) <= 30) {
      out.push({ tier: 'A_1_5mile', method: '1.5-mile run', vo2max: run1_5mile(run.duration_s * 2414 / run.distance_m) });
    }
    if (tMin >= 6 && tMin <= 240) {
      out.push({ tier: 'A_race', method: 'Daniels-Gilbert VDOT', vo2max: vdot(run.distance_m, run.duration_s) });
    }
    // Tier B: HR-based, when the run has HR per split (e.g. FTMS treadmill HR)
    const segs = (run.splits || []).filter((s) => s.hr).map((s) => ({
      speed_m_min: s.distance_m / (s.duration_s / 60), grade: (s.grade_pct || 0) / 100, hr: s.hr,
    })).filter((s) => s.speed_m_min >= 134);
    const reg = hrRegressionVO2max(segs, hrMax);
    if (reg && reg.r2 >= 0.8) out.push({ tier: 'B_hr_regression', method: 'HR-speed regression to HRmax', vo2max: reg.vo2max, detail: reg });
    else if (segs.length && profile.hrRest) {
      const last = segs[segs.length - 1];
      const v = hrrVO2max(last.speed_m_min, last.grade, last.hr, profile.hrRest, hrMax);
      if (v) out.push({ tier: 'B_hrr', method: '%HRR = %VO2R (single segment)', vo2max: v });
    }
  }
  return out.map((e) => ({
    runId: run.id, date: run.date, ...e,
    vo2max: Math.round(e.vo2max * 10) / 10,
    confidence: confidence(e.tier, q, run, age),
    warnings: q.warnings,
  }));
}

// ---------------------------------------------------------------------------
// 6. Rolling best-effort estimate + percentile + gap to target
// ---------------------------------------------------------------------------
function rollingEstimate(runs, profile, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const now = new Date(profile.asOf || Date.now());
  const inWindow = runs.filter((r) => (now - new Date(r.date)) / 86400000 <= o.windowDays);
  const rejected = [];
  const estimates = [];
  for (const r of inWindow) {
    const q = qualify(r, o);
    if (!q.ok) { rejected.push({ runId: r.id, reasons: q.reasons }); continue; }
    estimates.push(...estimateRun(r, profile));
  }
  // Uth-Sorensen sanity check from profile (not a run)
  if (profile.hrRest) {
    const measured = Number.isFinite(profile.hrMaxMeasured);
    const hm = measured ? profile.hrMaxMeasured : hrMaxTanaka(profile.age);
    estimates.push({ runId: null, tier: measured ? 'B_uth' : 'B_uth_pred', method: 'Uth-Sorensen HRmax/HRrest',
      vo2max: Math.round(uthSorensen(hm, profile.hrRest) * 10) / 10,
      confidence: confidence(measured ? 'B_uth' : 'B_uth_pred', null, null, profile.age), warnings: [] });
  }
  const usable = estimates.filter((e) => e.confidence >= o.minConfidence);
  // Primary = best VDOT among qualifying efforts. One method keeps the trend on one scale;
  // Cooper / 1.5-mile / HR methods are reported as cross-checks, never max-picked across methods
  // (they read several units higher for the same run, see worked example E3).
  const vdots = usable.filter((e) => e.tier === 'A_race');
  const fieldTests = usable.filter((e) => e.tier === 'A_cooper' || e.tier === 'A_1_5mile');
  const hrBased = usable.filter((e) => e.tier.startsWith('B_'));
  const byValue = (a, b) => b.vo2max - a.vo2max || b.confidence - a.confidence;
  const best = vdots.length ? [...vdots].sort(byValue)[0]
    : fieldTests.length ? [...fieldTests].sort(byValue)[0]
    : hrBased.length ? [...hrBased].sort((a, b) => b.confidence - a.confidence)[0] : null;
  const crossChecks = [...fieldTests, ...hrBased].filter((e) => e !== best).map((e) => ({
    method: e.method, vo2max: e.vo2max, confidence: e.confidence,
    diffPct: best ? Math.round(((e.vo2max - best.vo2max) / best.vo2max) * 1000) / 10 : null,
  }));
  const divergence = crossChecks.some((c) => c.confidence >= 50 && Math.abs(c.diffPct) > 15);
  const blended = null;
  const value = blended ?? best?.vo2max ?? null;
  const target = targetVO2max(profile.age, profile.sex);
  const pct = value != null ? percentileFor(value, profile.age, profile.sex) : null;
  return {
    asOf: now.toISOString().slice(0, 10),
    vo2maxEstimate: value,
    source: best ? best.method : null,
    confidence: best ? Math.max(0, best.confidence - (divergence ? 15 : 0)) : 0,
    percentile: pct,
    target95: target,
    gapToTarget: value != null && target != null ? Math.round((target - value) * 10) / 10 : null,
    crossChecks, divergence,
    estimates, rejected,
  };
}

const PaceVO2 = {
  FRIEND_2022_TM, PCTS, DEFAULTS, ageBand, sexKey, targetVO2max, percentileFor,
  hrMaxTanaka, hrMaxNes, danielsVO2cost, danielsFraction, vdot, cooper12, run1_5mile,
  acsmRunVO2, uthSorensen, hrRegressionVO2max, hrrVO2max, qualify, confidence, estimateRun, rollingEstimate,
};

if (typeof module !== "undefined" && module.exports) module.exports = PaceVO2;
if (typeof globalThis !== "undefined") globalThis.PaceVO2 = PaceVO2;
