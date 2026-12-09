/**
 * PaceSetter v2.1.57 — build 20261114.2157. Tempo stays locked unless the new music key says otherwise. About includes why running load matters for longevity, including VO2max percentiles. Runner profile and the VO2max proxy use the same phone.
 * Sample cards are watermarked and never use a real run id.
 * Heart rate is always "Not recorded": this app does not record HR.
 */
export const PREVIEW = {
  version: "2.1.57",
  build: "20261114.2157",
  slug: "pacesetter",
};

export const GROUP_ORDER = ["metrics", "pace", "respiration", "elevation", "cadence", "map", "muscles"];

/** Ids from today's real reports. Sample data must never wear these. */
export const BANNED_SAMPLE_IDS = ["run-20261106-091826", "run-20261106-002021"];

export const MUSCLES = [
  { id: "intercostals", name: "Rib cage (intercostals)", x: 14.1, y: 30.9, labelY: 27.5, side: "left" },
  { id: "serratus", name: "Serratus anterior", x: 12.5, y: 32.0, labelY: 35.5, side: "left" },
  { id: "obliques", name: "Obliques", x: 16.6, y: 40.7, labelY: 41.0, side: "left" },
  { id: "tfl", name: "Tensor fasciae latae", x: 13.7, y: 46.0, labelY: 47.0, side: "left" },
  { id: "hipflex", name: "Hip flexors", x: 19.1, y: 48.8, labelY: 53.5, side: "left" },
  { id: "quads", name: "Quadriceps", x: 15.0, y: 51.9, labelY: 59.5, side: "left" },
  { id: "adductors", name: "Adductors", x: 21.2, y: 54.5, labelY: 66.0, side: "left" },
  { id: "calves_front", name: "Calves (front)", x: 17.0, y: 75.9, labelY: 76.0, side: "left" },
  { id: "ribcage_back", name: "Posterior rib cage", x: 66.6, y: 30.9, labelY: 29.0, side: "right" },
  { id: "glute_med", name: "Gluteus medius / minimus", x: 67.1, y: 41.9, labelY: 41.0, side: "right" },
  { id: "glute_max", name: "Gluteus maximus", x: 80.5, y: 47.1, labelY: 48.5, side: "right" },
  { id: "hamstrings", name: "Hamstrings", x: 80.5, y: 59.6, labelY: 60.0, side: "right" },
  { id: "calves", name: "Calves (gastrocnemius / soleus)", x: 83.5, y: 75.1, labelY: 75.5, side: "right" },
];

const MI = 1609.344;

export function finite(n) {
  return typeof n === "number" && Number.isFinite(n);
}

export function downsample(values, max) {
  const t = values || [];
  if (t.length <= max) return t.slice();
  const n = [];
  for (let i = 0; i < max - 1; i++) n.push(t[Math.floor(i * (t.length - 1) / (max - 1))]);
  n.push(t[t.length - 1]);
  return n;
}

/** GPS altitude gain. Baseline moves only when the change is at least 1 m, so jitter does not pile up. */
export function elevationStats(alts) {
  const series = (alts || []).filter(finite);
  if (!series.length) return null;
  let gain = 0;
  if (series.length >= 2) {
    let prev = series[0];
    for (let i = 1; i < series.length; i++) {
      const d = series[i] - prev;
      if (d >= 1) {
        gain += d;
        prev = series[i];
      } else if (d <= -1) prev = series[i];
    }
  }
  return { n: series.length, gainM: Math.round(gain), series: downsample(series, 80), gps: true };
}

export function formatPace(sec) {
  if (!finite(sec) || sec <= 0) return "—";
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function formatClock(sec) {
  if (!finite(sec) || sec < 0) return "—";
  const s = Math.round(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function formatWhen(ms, { withTime = false, timeZone } = {}) {
  if (!finite(ms)) return "—";
  const d = new Date(ms);
  const dateOpts = { month: "short", day: "numeric", timeZone };
  if (withTime) dateOpts.year = "numeric";
  const date = new Intl.DateTimeFormat("en-US", dateOpts).format(d);
  if (!withTime) return date;
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone }).format(d);
  return `${date} at ${time}`;
}

export function labels(lang) {
  const es = lang === "es";
  return {
    metrics: es ? "Métricas" : "Metrics",
    pace: es ? "Ritmo por km" : "Per-km pace",
    paceMi: es ? "Ritmo por milla" : "Per-mile pace",
    respiration: es ? "Respiración" : "Respiration",
    elevation: es ? "Elevación" : "Elevation",
    cadence: es ? "Cadencia" : "Cadence",
    map: es ? "Mapa" : "Run map",
    muscles: es ? "Músculos" : "Muscles used",
    distance: es ? "Distancia" : "Distance",
    moving: es ? "Tiempo en marcha" : "Moving time",
    elapsed: es ? "Transcurrido" : "Elapsed",
    avg: es ? "Ritmo prom." : "Avg pace",
    target: es ? "Objetivo" : "Target",
    pauses: es ? "Pausas" : "Pauses",
    fastest: es ? "Km más rápido" : "Fastest km",
    fastestMi: es ? "Milla más rápida" : "Fastest mi",
    last: es ? "Último km" : "Last km",
    lastMi: es ? "Última milla" : "Last mi",
    date: es ? "Fecha" : "Date",
    hr: es ? "Frecuencia cardíaca" : "Heart rate",
    notRecorded: es ? "No registrado" : "Not recorded",
    previous: es ? "‹ Anterior" : "‹ Previous",
    newer: es ? "Siguiente ›" : "Next ›",
    preview: es ? "Vista previa" : "Preview",
    send: es ? "Enviar datos" : "Send data",
    copy: es ? "Copiar" : "Copy",
    more: es ? "Más" : "More",
    onPhone: es ? "en este teléfono" : "on this phone",
    fromServer: es ? "del servidor" : "from the server",
    sample: es ? "muestra" : "sample",
    collapse: es ? "Toca el título de un grupo para plegarlo o abrirlo." : "Tap a group title to collapse or expand it.",
    shareNote: es
      ? "La vista previa es opcional: los botones de compartir envían este gráfico aunque no la abras."
      : "Preview optional — share buttons send this graphic even without opening Preview.",
    muscleHint: es ? "Toca un músculo resaltado para ver su nombre y la flecha." : "Tap a highlighted muscle to see its name and arrow.",
    muscleAgain: es ? "Toca otro músculo, o este otra vez para ocultar el nombre." : "Tap another muscle, or tap this one again to hide the name.",
    legend: es
      ? "Piernas: cuádriceps, isquiotibiales, glúteos, pantorrillas, flexores de cadera, aductores. Caja torácica: intercostales (lados del tórax)."
      : "Legs: quadriceps, hamstrings, glutes, calves, hip flexors, adductors. Ribcage: intercostals (sides of the thorax).",
    legend2: es
      ? "Más claro: TFL, serrato anterior, oblicuos. El diafragma hace el trabajo principal de la respiración, pero no se ve en un mapa de superficie."
      : "Lighter: TFL, serratus anterior, obliques. The diaphragm does the main breathing work but is not visible on a surface map.",
    sampleCaption: es ? "Serie de muestra · adorno · no son datos del sensor" : "Sample series · decorative placeholder · not live sensor data",
    sampleElev: es ? "Perfil de altitud de muestra · no es un recorrido real" : "Sample GPS altitude profile · not a real track",
    sampleMap: es ? "Ruta de muestra · no es un track GPS real · S inicio · F fin" : "Sample route · not a real GPS track · S start · F finish",
    gpsProfile: es ? "Perfil de altitud GPS" : "GPS altitude profile",
    gpsTrack: es ? "Track GPS · S inicio · F fin" : "GPS track · S start · F finish",
    noTrack: es ? "No hay track GPS en esta carrera." : "No GPS track for this run.",
    noBreath: es ? "No hay muestras de respiración en esta carrera." : "No breath samples in this run.",
    noCadence: es ? "No hay serie de cadencia en esta carrera." : "No cadence series in this run.",
    noSplits: es ? "Menos de 1 km: sin parciales." : "Less than 1 km covered: no splits.",
    finished: es ? "Carrera terminada" : "Run finished",
    sampleOnly: es ? "solo datos de muestra" : "sample data only",
    histNote: es
      ? "Viendo una carrera guardada. Las notas y Enviar datos siguen en la carrera que acabas de terminar."
      : "Showing a saved run. Notes and Send data stay on the run you just finished.",
    sampleSave: es ? "Muestra: las notas se guardan solo en una carrera real." : "Sample preview — notes are saved only on a real run.",
    sampleSend: es ? "Muestra: no se envía nada." : "Sample preview — nothing is sent.",
    footSample: es ? "PaceSetter · tarjeta de muestra" : "PaceSetter · sample preview card",
    footReal: `PaceSetter · v${PREVIEW.version}`,
    signals: es ? "Gráficas" : "Graphs",
    reconnect: es ? "Reconectar" : "Reconnect",
    reMic: es ? "Reconectar micrófono" : "Reconnect mic",
    reMotion: es ? "Reconectar movimiento" : "Reconnect motion",
  };
}

function metricUnits(units) {
  return units === "imperial" || units === "mph" ? units : "metric";
}

function paceText(secPerKm, units, L) {
  if (!finite(secPerKm) || secPerKm <= 0) return "—";
  if (units === "mph") {
    const mph = 3600 / secPerKm / 1.609344;
    return `${mph.toFixed(1)} mph`;
  }
  if (units === "imperial") return `${formatPace(secPerKm * 1.609344)} /mi`;
  return `${formatPace(secPerKm)} /km`;
}

function distText(distM, units) {
  if (!finite(distM)) return "—";
  if (units === "metric") return `${(distM / 1000).toFixed(2)} km`;
  return `${(distM / MI).toFixed(2)} mi`;
}

function cleanScrub(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const row of list) {
    if (!row || typeof row !== "object") continue;
    const num = (v) => (finite(v) && v > 0 ? v : null);
    out.push({
      p: num(row.p),
      a: num(row.a),
      s: num(row.s),
      b: num(row.b),
    });
    if (out.length >= 120) break;
  }
  return out;
}

function cleanSeries(list) {
  if (!Array.isArray(list)) return null;
  const n = list.filter((v) => finite(v) && v > 0);
  return n.length ? n.slice(0, 120) : null;
}

function cleanTrack(track) {
  if (!Array.isArray(track)) return [];
  return track
    .filter((p) => Array.isArray(p) && finite(p[0]) && finite(p[1]) && !(p[0] === 0 && p[1] === 0))
    .slice(0, 200)
    .map((p) => [p[0], p[1], finite(p[2]) ? p[2] : null]);
}

function cleanElev(elev, track) {
  if (elev && elev.gps === true && finite(elev.n) && elev.n > 0 && finite(elev.gainM)) {
    const series = Array.isArray(elev.series) ? elev.series.filter(finite).slice(0, 120) : [];
    if (series.length) return { n: elev.n, gainM: Math.round(elev.gainM), series, gps: true };
  }
  return elevationStats(cleanTrack(track).map((p) => p[2]));
}

export function fromStored(raw, units = "metric") {
  if (!raw || typeof raw !== "object") return null;
  const u = metricUnits(raw.units || units);
  const runId = typeof raw.runId === "string" && raw.runId ? raw.runId : null;
  const sample = raw.sample === true;
  if (sample && runId && (BANNED_SAMPLE_IDS.includes(runId) || runId.startsWith("run-"))) return null;
  const track = cleanTrack(raw.track);
  const elev = raw.treadmill ? null : cleanElev(raw.elev, track);
  const avgCadence = finite(raw.movement?.avgCadence)
    ? raw.movement.avgCadence
    : finite(raw.avgCadence)
      ? raw.avgCadence
      : null;
  return {
    runId,
    sample,
    decorative: sample && raw.decorative === true,
    startMs: finite(raw.startMs) ? raw.startMs : Date.now(),
    distM: finite(raw.distM) ? raw.distM : 0,
    movingS: finite(raw.movingS) ? raw.movingS : finite(raw.elapsedS) ? raw.elapsedS : 0,
    elapsedS: finite(raw.elapsedS) ? raw.elapsedS : finite(raw.movingS) ? raw.movingS : 0,
    avgPace: finite(raw.avgPace) ? raw.avgPace : null,
    targetPace: finite(raw.targetPace) ? raw.targetPace : null,
    splits: Array.isArray(raw.splits) ? raw.splits.filter((n) => finite(n) && n > 0).slice(0, 80) : [],
    splitsMi: Array.isArray(raw.splitsMi) ? raw.splitsMi.filter((n) => finite(n) && n > 0).slice(0, 80) : [],
    pauses: Array.isArray(raw.pauses) ? raw.pauses.slice(0, 60) : [],
    pauseS: finite(raw.pauseS) ? raw.pauseS : 0,
    treadmill: raw.treadmill === true,
    avgCadence,
    elev,
    breathSeries: cleanSeries(raw.breathSeries),
    cadenceSeries: cleanSeries(raw.cadenceSeries),
    scrub: cleanScrub(raw.scrub),
    track,
    units: u,
    source: raw.source === "server" ? "server" : raw.source === "sample" ? "sample" : raw.source === "live" ? "live" : "local",
  };
}

export function fromFinish(payload, track, units = "metric") {
  const summary = payload?.summary;
  if (summary && typeof summary === "object") {
    const run = fromStored({ ...summary, source: "live", units }, units);
    if (!run) return null;
    if (!run.elev && !run.treadmill) {
      const elev = elevationStats((track || []).map((p) => (Array.isArray(p) ? p[2] : null)));
      if (elev) run.elev = elev;
    }
    if (run.track.length < 2 && Array.isArray(track) && track.length >= 2) run.track = cleanTrack(track);
    if (!finite(run.avgCadence) && finite(payload.avgCadence)) run.avgCadence = payload.avgCadence;
    return run;
  }
  return fromStored(
    {
      runId: null,
      startMs: Date.now() - (finite(payload?.runningS) ? payload.runningS * 1000 : 0),
      distM: payload?.distanceM,
      movingS: payload?.runningS,
      elapsedS: payload?.runningS,
      avgPace: payload?.avgPace,
      targetPace: payload?.targetPace,
      treadmill: payload?.treadmill === true,
      avgCadence: payload?.avgCadence,
      track: track || [],
      splits: [],
      source: "live",
      units,
    },
    units,
  );
}

export function last10(stored, current) {
  const list = [];
  const seen = new Set();
  const push = (r) => {
    if (!r) return;
    const id = r.runId || "";
    if (!id) {
      if (!list.some((x) => !x.runId && x.startMs === r.startMs && x.distM === r.distM)) list.push(r);
      return;
    }
    if (seen.has(id)) return;
    seen.add(id);
    list.push(r);
  };
  if (current) push(current);
  for (const r of stored || []) push(r);
  list.sort((a, b) => (b.startMs || 0) - (a.startMs || 0));
  return list.slice(0, 10);
}

/** Local rows win over the server for the same run id. */
export function mergeHistory(local, server) {
  const map = new Map();
  for (const r of server || []) if (r?.runId) map.set(r.runId, r);
  for (const r of local || []) if (r?.runId) map.set(r.runId, { ...map.get(r.runId), ...r, source: "local" });
  return [...map.values()].sort((a, b) => (b.startMs || 0) - (a.startMs || 0)).slice(0, 10);
}

export function endMetrics(run, lang = "en") {
  const L = labels(lang);
  const u = run.units;
  return [
    { key: "dist", label: L.distance, value: distText(run.distM, u) },
    { key: "time", label: lang === "es" ? "Tiempo" : "Time", value: formatClock(run.movingS) },
    { key: "avg", label: L.avg, value: paceText(run.avgPace, u), wide: true },
    { key: "target", label: L.target, value: paceText(run.targetPace, u), wide: true },
    { key: "date", label: L.date, value: formatWhen(run.startMs, { withTime: true }), wide: true },
  ];
}

export function infographicMetrics(run, lang = "en") {
  const L = labels(lang);
  const u = run.units;
  const miles = u !== "metric";
  const laps = miles ? run.splitsMi : run.splits;
  const fastest = laps.length ? Math.min(...laps) : null;
  const last = laps.length ? laps[laps.length - 1] : null;
  const pauseN = run.pauses?.length || 0;
  const pauseVal = !pauseN && !run.pauseS ? "0" : `${pauseN} · ${formatClock(run.pauseS)}`;
  const elevEmpty = !run.elev;
  const cadEmpty = !finite(run.avgCadence);
  return [
    { key: "distance", label: L.distance, value: distText(run.distM, u) },
    { key: "moving", label: L.moving, value: formatClock(run.movingS) },
    { key: "pace", label: L.avg, value: paceText(run.avgPace, u), accent: true },
    { key: "elapsed", label: L.elapsed, value: formatClock(run.elapsedS) },
    { key: "target", label: L.target, value: paceText(run.targetPace, u) },
    { key: "pauses", label: L.pauses, value: pauseVal },
    { key: "fastest", label: miles ? L.fastestMi : L.fastest, value: fastest != null ? formatPace(fastest) : "—" },
    { key: "last", label: miles ? L.lastMi : L.last, value: last != null ? formatPace(last) : "—" },
    { key: "date", label: L.date, value: formatWhen(run.startMs) },
    {
      key: "elevation",
      label: L.elevation,
      value: elevEmpty ? L.notRecorded : `+${run.elev.gainM} m`,
      empty: elevEmpty,
    },
    {
      key: "cadence",
      label: L.cadence,
      value: cadEmpty ? L.notRecorded : String(Math.round(run.avgCadence)),
      unit: cadEmpty ? "" : "spm",
      empty: cadEmpty,
    },
    { key: "hr", label: L.hr, value: L.notRecorded, empty: true },
  ];
}

export function lapRows(run) {
  const miles = run.units !== "metric";
  const laps = miles ? run.splitsMi : run.splits;
  const word = miles ? "Mi" : "Km";
  if (!laps.length) return { rows: [], avg: null, word, empty: true };
  const best = Math.min(...laps);
  return {
    empty: false,
    word,
    avg: finite(run.avgPace) ? (miles ? run.avgPace * 1.609344 : run.avgPace) : null,
    rows: laps.map((sec, i) => ({ k: `${word} ${i + 1}`, v: formatPace(sec), best: sec === best })),
  };
}

export function textSummary(run, lang = "en") {
  const L = labels(lang);
  const lines = [];
  if (run.sample) lines.push(lang === "es" ? "Muestra — no es una carrera real" : "Sample preview — not a real run");
  lines.push(L.finished);
  if (!run.sample && run.runId) lines.push(run.runId);
  for (const m of infographicMetrics(run, lang)) {
    lines.push(`${m.label}: ${m.value}${m.unit ? " " + m.unit : ""}`);
  }
  const laps = lapRows(run);
  if (!laps.empty) lines.push(laps.rows.map((r) => `${r.k} ${r.v}`).join(" · "));
  lines.push(run.sample ? L.footSample : L.footReal);
  return lines.join("\n");
}

export function subtitle(run, lang = "en") {
  const L = labels(lang);
  const when = formatWhen(run.startMs, { withTime: true }).replace(" at ", " · ");
  if (run.sample) return `${when} · ${L.sampleOnly}`;
  return run.runId ? `${when} · ${run.runId}` : when;
}

const SAMPLE_BREATH = [28, 18, 30, 14, 26, 20, 32, 12, 24, 16, 30, 18, 28, 14, 26, 20, 32, 15, 25, 18, 28];
const SAMPLE_TRACK = Array.from({ length: 36 }, (_, i) => {
  const t = i / 35;
  const lat = 20.2115 + Math.sin(t * Math.PI * 1.15) * 0.008 + t * 0.002;
  const lon = -87.463 + t * 0.014;
  return [Math.round(lat * 1e6) / 1e6, Math.round(lon * 1e6) / 1e6, 12 + Math.round(Math.sin(t * 6) * 4)];
});
const SAMPLE_SCRUB = SAMPLE_TRACK.map((_, i) => {
  const pace = 348 + Math.round(Math.sin(i / 3) * 22);
  const avg = 360;
  return { p: pace, a: avg, s: Math.round((3600 / pace) * 10) / 10, b: SAMPLE_BREATH[i % SAMPLE_BREATH.length] };
});
const SAMPLE_ELEV = [12, 13, 15, 14, 18, 17, 22, 21, 25, 24, 30];
const SAMPLE_CAD = [168, 172, 166, 176, 170, 169, 174, 178, 168, 172, 180, 171, 169, 175, 172, 170, 174, 178, 171, 166, 173, 176, 170, 174, 172, 180, 173, 168, 175, 171, 174, 169];

export function sampleRuns() {
  const aStart = new Date(2026, 10, 6, 9, 18, 0).getTime();
  const bStart = new Date(2026, 10, 5, 7, 40, 0).getTime();
  const a = fromStored({
    runId: "sample-preview-a",
    sample: true,
    decorative: false,
    source: "sample",
    startMs: aStart,
    distM: 5000,
    movingS: 1800,
    elapsedS: 1845,
    avgPace: 360,
    targetPace: 350,
    splits: [355, 365, 358, 370, 352],
    pauses: [{ durS: 45 }],
    pauseS: 45,
    treadmill: false,
    avgCadence: 172,
    elev: { n: SAMPLE_ELEV.length, gainM: 18, series: SAMPLE_ELEV, gps: true },
    breathSeries: SAMPLE_BREATH,
    cadenceSeries: SAMPLE_CAD,
    scrub: SAMPLE_SCRUB,
    track: SAMPLE_TRACK,
    units: "metric",
  });
  const b = fromStored({
    runId: "sample-preview-b",
    sample: true,
    decorative: false,
    source: "sample",
    startMs: bStart,
    distM: 3000,
    movingS: 1080,
    elapsedS: 1080,
    avgPace: 360,
    targetPace: 350,
    splits: [358, 362, 360],
    pauses: [],
    pauseS: 0,
    treadmill: false,
    avgCadence: null,
    elev: null,
    breathSeries: null,
    cadenceSeries: null,
    track: [],
    units: "metric",
  });
  return [a, b].filter(Boolean);
}
