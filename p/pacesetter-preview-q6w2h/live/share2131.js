import {
  GROUP_ORDER,
  MUSCLES,
  PREVIEW,
  endMetrics,
  fromFinish,
  fromStored,
  infographicMetrics,
  labels,
  lapRows,
  last10,
  mergeHistory,
  sampleRuns,
  subtitle,
  textSummary,
} from "./share-core.js?v=v2157";
import {
  RELEASE_LABEL,
  closeGuide,
  cooldownButtonHtml,
  ensureGuide,
  isGuideOpen,
  openGuide,
} from "./cooldown-guide.js?v=v2157";
const BODY_MAP = new URL("./img/bodymap_run_male_card.png?v=v2157", import.meta.url).href;
const GROK_ICON = new URL("./icons/grok-bot-icon.png?v=v2157", import.meta.url).href;

const DEEP = [
  { id: "diaphragm", en: "Diaphragm", es: "Diafragma", x: 24, y: 33, labelY: 26, side: "left" },
  { id: "tva", en: "Transversus abdominis", es: "Transverso del abdomen", x: 18, y: 40, labelY: 40, side: "left" },
  { id: "iliopsoas", en: "Iliopsoas", es: "Psoas ilíaco", x: 28, y: 47, labelY: 52, side: "left" },
  { id: "pelvic", en: "Pelvic floor", es: "Suelo pélvico", x: 24, y: 51, labelY: 58, side: "left" },
  { id: "multifidus", en: "Multifidus", es: "Multífidos", x: 75, y: 36, labelY: 30, side: "right" },
  { id: "ql", en: "Quadratus lumborum", es: "Cuadrado lumbar", x: 68, y: 43, labelY: 46, side: "right" },
];

function muscleInfo(id) {
  const known = MUSCLES.find((m) => m.id === id);
  if (known) return known;
  const deep = DEEP.find((m) => m.id === id);
  if (!deep) return null;
  return { ...deep, name: lang() === "es" ? deep.es : deep.en };
}

const ICO = {
  x: `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#000" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.74l7.995-9.14L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  wa: `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>`,
  copy: `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="8" y="8" width="12" height="14" rx="2" fill="none" stroke="#000" stroke-width="2"/><rect x="4" y="2" width="12" height="14" rx="2" fill="#e8edf1" stroke="#000" stroke-width="2"/></svg>`,
  more: `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="#000"/><circle cx="12" cy="12" r="2" fill="#000"/><circle cx="19" cy="12" r="2" fill="#000"/></svg>`,
};

const state = {
  current: null,
  server: [],
  index: 0,
  sampleIndex: 0,
  sheetRun: null,
};
let reportSnap = null;

function cardOf(root) {
  return root?.querySelector?.(".er-card") || null;
}

function captureReport(trigger) {
  const end = document.getElementById("endrace");
  const sample = document.getElementById("ps-sample");
  const sheet = document.getElementById("ps-sheet");
  const shown = sample && !sample.hidden ? sample : end;
  reportSnap = {
    index: state.index,
    sampleIndex: state.sampleIndex,
    endHidden: end ? end.hidden : true,
    sampleHidden: sample ? sample.hidden : true,
    sheetHidden: sheet ? sheet.hidden : true,
    endScroll: cardOf(end)?.scrollTop || 0,
    sampleScroll: cardOf(sample)?.scrollTop || 0,
    sheetScroll: sheet?.scrollTop || 0,
    meta: shown?.querySelector(".ps-prev-meta")?.textContent || "",
    trigger,
  };
}

function restoreReport() {
  const snap = reportSnap;
  if (!snap) return;
  state.index = snap.index;
  state.sampleIndex = snap.sampleIndex;
  const end = document.getElementById("endrace");
  const sample = document.getElementById("ps-sample");
  const sheet = document.getElementById("ps-sheet");
  if (end) end.hidden = snap.endHidden;
  if (sample) sample.hidden = snap.sampleHidden;
  if (sheet) sheet.hidden = snap.sheetHidden;
  const ec = cardOf(end);
  const sc = cardOf(sample);
  if (ec) ec.scrollTop = snap.endScroll;
  if (sc) sc.scrollTop = snap.sampleScroll;
  if (sheet) sheet.scrollTop = snap.sheetScroll;
  const shown = sample && !sample.hidden ? sample : end;
  const metaNow = shown?.querySelector(".ps-prev-meta");
  if (sample && !sample.hidden && snap.meta && metaNow && metaNow.textContent !== snap.meta) {
    paintSample();
    const again = cardOf(sample);
    if (again) again.scrollTop = snap.sampleScroll;
  }
  const trigger = snap.trigger && document.contains(snap.trigger)
    ? snap.trigger
    : shown?.querySelector("[data-ps-cooldown]");
  trigger?.focus();
}

function openCooldown(trigger) {
  captureReport(trigger);
  openGuide();
}

function closeCooldown() {
  closeGuide();
  restoreReport();
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function lang() {
  try {
    const l = localStorage.getItem("ps.lang");
    if (l === "es" || l === "en") return l;
  } catch { /* private mode */ }
  return /^es/i.test(navigator.language || "") ? "es" : "en";
}
function units() {
  try {
    const u = localStorage.getItem("ps.units");
    if (u === "imperial" || u === "mph" || u === "metric") return u;
  } catch { /* ignore */ }
  return "metric";
}
function L() {
  return labels(lang());
}

function readLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem("ps.runs") || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.map((r) => fromStored({ ...r, sample: false, decorative: false, source: "local" }, units())).filter(Boolean);
  } catch {
    return [];
  }
}
function liveList() {
  return last10(mergeHistory(readLocal(), state.server), state.current);
}
function currentLiveRun() {
  const runs = liveList();
  return runs[Math.min(state.index, Math.max(0, runs.length - 1))] || state.current;
}

function shareRow(withCopy) {
  const lab = L();
  const grok = `<button type="button" class="ps-sh ps-sh-gb" data-ps-share="grok" aria-label="Grok"><img class="ico-grok" src="${esc(GROK_ICON)}" width="24" height="24" alt="" /><span class="lbl">Grok</span></button>`;
  const copy = withCopy
    ? `<button type="button" class="ps-sh ps-sh-copy" data-ps-share="copy" aria-label="${esc(lab.copy)}">${ICO.copy}<span class="lbl">${esc(lab.copy)}</span></button>`
    : "";
  return `<div class="ps-share-row ps-hold" role="group" aria-label="Share">
    <button type="button" class="ps-sh ps-sh-x" data-ps-share="x" aria-label="X">${ICO.x}<span class="lbl">X</span></button>
    <button type="button" class="ps-sh ps-sh-wa" data-ps-share="wa" aria-label="WhatsApp">${ICO.wa}<span class="lbl">WhatsApp</span></button>
    ${grok}${copy}
    <button type="button" class="ps-sh ps-sh-more" data-ps-share="more" aria-label="${esc(lab.more)}">${ICO.more}<span class="lbl">${esc(lab.more)}</span></button>
  </div><p class="ps-share-status" role="status"></p>`;
}

function lineSvg(values, color) {
  if (!values || values.length < 2) return "";
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 320;
  const h = 44;
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - 4 - ((v - min) / span) * (h - 8);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/></svg>`;
}
function barSvg(values) {
  if (!values || values.length < 2) return "";
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const w = 320;
  const h = 44;
  const gap = w / values.length;
  const bw = Math.max(2, gap * 0.62);
  const rects = values
    .map((v, i) => {
      const bh = 8 + ((v - min) / span) * (h - 14);
      const x = i * gap + (gap - bw) / 2;
      return `<rect x="${x.toFixed(1)}" y="${(h - 3 - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="1" fill="#30d158"/>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${rects}</svg>`;
}

function trackSvg(track) {
  const pts = (track || []).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length < 2) return "";
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  for (const [lat, lon] of pts) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
  }
  const W = 340, H = 168, pad = 18;
  const dx = maxLon - minLon || 1e-5;
  const dy = maxLat - minLat || 1e-5;
  const xy = pts.map(([lat, lon]) => [
    pad + ((lon - minLon) / dx) * (W - pad * 2),
    pad + ((maxLat - lat) / dy) * (H - pad * 2),
  ]);
  const d = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const s = xy[0];
  const f = xy[xy.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" role="img"><rect class="ps-mapbg" width="${W}" height="${H}" fill="#e7efe9"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" fill="none" stroke="#163A5F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="7" fill="#61CE70" stroke="#12161a" stroke-width="1.5"/>
    <text class="pin" x="${s[0].toFixed(1)}" y="${(s[1] + 3).toFixed(1)}">S</text>
    <circle cx="${f[0].toFixed(1)}" cy="${f[1].toFixed(1)}" r="7" fill="#e23d3d" stroke="#12161a" stroke-width="1.5"/>
    <text class="pin" x="${f[0].toFixed(1)}" y="${(f[1] + 3).toFixed(1)}">F</text></svg>`;
}

function sampleMapSvg() {
  return `<svg viewBox="0 0 340 168" role="img" aria-label="Sample route, not a real GPS track">
    <rect width="340" height="168" fill="#d7e4dc"/>
    <path d="M0 42 H340" stroke="#c3cfc8" stroke-width="7"/>
    <path d="M0 86 H340" stroke="#c3cfc8" stroke-width="6"/>
    <path d="M72 0 V168" stroke="#c3cfc8" stroke-width="6"/>
    <path d="M168 0 V168" stroke="#c3cfc8" stroke-width="7"/>
    <path d="M48 22 C 88 18, 122 38, 148 34 S 210 12, 248 28 S 300 70, 286 98 S 230 138, 176 144 S 92 136, 64 112 S 42 78, 70 58" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
    <path d="M48 22 C 88 18, 122 38, 148 34 S 210 12, 248 28 S 300 70, 286 98 S 230 138, 176 144 S 92 136, 64 112 S 42 78, 70 58" fill="none" stroke="#163A5F" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="48" cy="22" r="7" fill="#61CE70" stroke="#12161a" stroke-width="1.5"/>
    <text class="pin" x="48" y="25">S</text>
    <circle cx="70" cy="58" r="7" fill="#e23d3d" stroke="#12161a" stroke-width="1.5"/>
    <text class="pin" x="70" y="61">F</text></svg>`;
}

function metricGrid(items) {
  const rows = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  return rows
    .map(
      (row) =>
        `<dl class="ps-stats">${row
          .map(
            (m) =>
              `<div class="ps-stat${m.accent ? " accent" : ""}${m.empty ? " empty" : ""}"><dt>${esc(m.label)}</dt><dd>${esc(m.value)}${m.unit ? ` <small>${esc(m.unit)}</small>` : ""}</dd></div>`,
          )
          .join("")}</dl>`,
    )
    .join("");
}

function group(id, title, avg, body, extra = "") {
  return `<details class="ps-group ${extra}" data-group="${id}" open>
    <summary><span class="ttl">${esc(title)}</span>${avg ? `<span class="avg">${esc(avg)}</span>` : ""}<span class="chev" aria-hidden="true">▾</span></summary>
    <div class="ps-body">${body}</div>
  </details>`;
}

function chartBlock(svg, caption, emptyLabel, emptyHint, series, kind) {
  if (!svg) return `<p class="ps-empty">${esc(emptyLabel)}${emptyHint ? `<span class="hint">${esc(emptyHint)}</span>` : ""}</p>`;
  const data = encodeURIComponent(JSON.stringify(series || []));
  return `<button type="button" class="ps-chart ps-chart-tap" data-series="${data}" data-kind="${esc(kind || "line")}" aria-label="${esc(lang() === "es" ? "Agrandar gráfica" : "Enlarge graph")}">${svg}</button>${caption ? `<p class="ps-cap">${esc(caption)}</p>` : ""}`;
}

function hotspot(m, layer) {
  return `<button type="button" class="ps-hot ${layer}" data-layer="${layer}" data-muscle="${esc(m.id)}" style="left:${m.x}%;top:${m.y}%" aria-label="${esc(m.name || m.en)}"></button>`;
}

function muscleMapHtml(opts = {}) {
  const lab = L();
  const surface = MUSCLES.map((m) => hotspot(m, "surface")).join("");
  const deep = DEEP.map((m) => hotspot(m, "deep")).join("");
  const layer = lang() === "es"
    ? ["Superficie", "Profundo"]
    : ["Surface", "Deep"];
  const toggle = opts.layers === false ? "" : `<div class="ps-layer" role="tablist" aria-label="${esc(lang() === "es" ? "Capa muscular" : "Muscle layer")}">
      <button type="button" data-layer-btn="surface" class="on" role="tab" aria-selected="true">${esc(layer[0])}</button>
      <button type="button" data-layer-btn="deep" role="tab" aria-selected="false">${esc(layer[1])}</button>
    </div>`;
  return `${toggle}<div class="ps-mmap is-surface">
      <img src="${esc(BODY_MAP)}" width="568" height="682" alt="Front and back anatomy. Red-orange marks the muscles used in running. Double-tap to enlarge." />
      <svg class="ps-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line data-line x1="0" y1="0" x2="0" y2="0" stroke="#12161a" stroke-width="0.6"></line></svg>
      <span class="ps-dot" data-dot></span><span class="ps-call" data-call></span>${surface}${deep}
    </div>
    <p class="ps-muscle-hint" data-muscle-hint>${esc(lab.muscleHint)} ${esc(lang() === "es" ? "Doble toque para agrandar." : "Double-tap to enlarge.")}</p>
    <p class="ps-leg"><span class="ps-sw ps-sw-p"></span>${esc(lab.legend)}<br><span class="ps-sw ps-sw-s"></span>${esc(lab.legend2)}</p>`;
}

export function cardHtml(run) {
  const lab = L();
  const miles = run.units !== "metric";
  const laps = lapRows(run);
  const metrics = infographicMetrics(run, lang());
  const paceAvg = laps.avg != null ? `${lang() === "es" ? "Prom." : "Avg"} ${laps.rows.length ? laps.rows[0] && formatAvg(laps.avg) : ""}`.trim() : "";
  const paceTitle = miles ? lab.paceMi : lab.pace;
  const elevAvg = run.elev ? `+${run.elev.gainM} m · GPS` : "";
  const cadAvg = Number.isFinite(run.avgCadence) ? `${lang() === "es" ? "Prom." : "Avg"} ${Math.round(run.avgCadence)} spm` : "";
  const breathSvg = run.breathSeries ? lineSvg(run.breathSeries, "#ff5ce1") : "";
  const elevSvg = run.elev?.series ? lineSvg(run.elev.series, "#163A5F") : "";
  const cadSvg = run.cadenceSeries ? barSvg(run.cadenceSeries) : "";
  const breathCap = run.decorative && breathSvg ? lab.sampleCaption : "";
  const elevCap = run.decorative && elevSvg ? `${lab.sampleElev} · gain +${run.elev.gainM} m` : run.elev ? `${lab.gpsProfile} · gain +${run.elev.gainM} m` : "";
  const cadCap = run.decorative && cadSvg ? lab.sampleCaption : "";
  const mapSvg = run.decorative ? sampleMapSvg() : trackSvg(run.track);
  const mapCap = run.decorative ? lab.sampleMap : mapSvg ? lab.gpsTrack : "";
  const paceBody = laps.empty
    ? `<p class="ps-empty">${esc(lab.noSplits)}</p>`
    : `<ol class="ps-splits">${laps.rows.map((r) => `<li class="${r.best ? "best" : ""}"><span class="k">${esc(r.k)}</span><span class="v">${esc(r.v)}</span></li>`).join("")}</ol>`;
  const mapBody = mapScrubHtml(run, mapSvg, mapCap, lab);
  const muscles = muscleMapHtml();
  const bodies = {
    metrics: metricGrid(metrics),
    pace: paceBody,
    respiration: chartBlock(breathSvg, breathCap, lab.notRecorded, lab.noBreath, run.breathSeries, "line"),
    elevation: chartBlock(elevSvg, elevCap, lab.notRecorded, run.treadmill ? "" : "", run.elev?.series, "line"),
    cadence: chartBlock(cadSvg, cadCap, lab.notRecorded, lab.noCadence, run.cadenceSeries, "bar"),
    map: mapBody,
    muscles,
  };
  const titles = {
    metrics: lab.metrics,
    pace: paceTitle,
    respiration: lab.respiration,
    elevation: lab.elevation,
    cadence: lab.cadence,
    map: lab.map,
    muscles: lab.muscles,
  };
  const avgs = { pace: laps.empty ? "" : `${lang() === "es" ? "Prom." : "Avg"} ${formatAvg(laps.avg)}`, elevation: elevAvg, cadence: cadAvg };
  const extras = { map: "map-group", muscles: "muscles" };
  const groups = GROUP_ORDER.map((id) => group(id, titles[id], avgs[id] || "", bodies[id], extras[id] || "")).join("");
  return `<div class="ps-head"><div class="ps-brand">PACESETTER RACE REPORT</div>${run.sample ? `<div class="ps-wm">${esc(lab.sample)}</div>` : ""}</div>
    <div><div class="ps-title">${esc(lab.finished)}</div><div class="ps-sub">${esc(subtitle(run, lang()))}</div><p class="ps-hint">${esc(lab.collapse)}</p></div>
    ${groups}
    <p class="ps-share-note">${esc(lab.shareNote)}</p>
    ${shareRow(false)}
    <p class="ps-foot">${esc(run.sample ? lab.footSample : lab.footReal)}</p>`;
}

function formatAvg(sec) {
  if (!Number.isFinite(sec)) return "—";
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function mapScrubHtml(run, mapSvg, mapCap, lab) {
  if (!mapSvg) return `<p class="ps-empty">${esc(lab.noTrack)}</p>`;
  const payload = encodeURIComponent(JSON.stringify({ track: run.track || [], scrub: run.scrub || [] }));
  return `<div class="ps-map ps-map-scrub" data-map="${payload}">
      <canvas class="ps-land" width="680" height="336" aria-hidden="true"></canvas>
      ${mapSvg}
      <div class="ps-vline" hidden><i></i><b></b></div>
      <p class="ps-scrub-read" hidden></p>
    </div>${mapCap ? `<p class="ps-cap">${esc(mapCap)}</p>` : ""}<p class="ps-cap ps-land-note" hidden></p>`;
}

function parseMetric(text) {
  const raw = String(text || "").trim();
  if (!raw || raw === "—" || raw === "-" || /not recorded|no registrado/i.test(raw)) return null;
  const clock = raw.match(/^(\d+):(\d{2})(?::(\d{2}))?/);
  if (clock) {
    const h = clock[3] != null ? Number(clock[1]) : 0;
    const m = clock[3] != null ? Number(clock[2]) : Number(clock[1]);
    const s = clock[3] != null ? Number(clock[3]) : Number(clock[2]);
    const total = h * 3600 + m * 60 + s;
    const suffix = raw.slice(clock[0].length);
    return {
      value: total,
      render(n) {
        const v = Math.max(0, Math.round(n));
        const hh = Math.floor(v / 3600);
        const mm = Math.floor((v % 3600) / 60);
        const ss = v % 60;
        const body = hh > 0 ? `${hh}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}` : `${mm}:${String(ss).padStart(2, "0")}`;
        return body + suffix;
      },
    };
  }
  const num = raw.match(/^[+]?\s*(-?\d[\d,]*(?:\.\d+)?)/);
  if (!num) return null;
  const value = Number(num[1].replace(/,/g, ""));
  if (!Number.isFinite(value)) return null;
  const suffix = raw.slice(num[0].length);
  const places = (num[1].split(".")[1] || "").length;
  return {
    value,
    render(n) {
      const shown = places ? n.toFixed(places) : String(Math.round(n));
      return (raw.trim().startsWith("+") ? "+" : "") + shown + suffix;
    },
  };
}

function countUp(root) {
  if (!root) return;
  const jobs = [];
  root.querySelectorAll(".ps-stat dd, .er-m dd").forEach((dd) => {
    if (dd.dataset.counted === "1") return;
    const text = dd.textContent.trim();
    const parsed = parseMetric(text);
    if (!parsed) return;
    dd.dataset.counted = "1";
    jobs.push({ dd, text, ...parsed });
    dd.textContent = parsed.render(0);
  });
  if (!jobs.length) return;
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - t0) / 1000);
    const e = t * t * t;
    for (const job of jobs) job.dd.textContent = job.render(job.value * e);
    if (t < 1) requestAnimationFrame(step);
    else for (const job of jobs) job.dd.textContent = job.text;
  };
  requestAnimationFrame(step);
}

function ensureZoom() {
  let box = document.getElementById("ps-zoom");
  if (box) return box;
  box = document.createElement("div");
  box.id = "ps-zoom";
  box.hidden = true;
  box.innerHTML = `<div class="ps-zoom-card" role="dialog" aria-label="Graph">
      <button type="button" class="ps-zoom-x" aria-label="Close">×</button>
      <div class="ps-zoom-plot"></div>
      <p class="ps-zoom-read"></p>
    </div>`;
  document.body.appendChild(box);
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".ps-zoom-x")) box.hidden = true;
  });
  return box;
}

function openGraph(series, kind) {
  const values = (series || []).map(Number).filter((n) => Number.isFinite(n));
  if (values.length < 2) return;
  const box = ensureZoom();
  const plot = box.querySelector(".ps-zoom-plot");
  const read = box.querySelector(".ps-zoom-read");
  const W = 640;
  const H = 280;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const yOf = (v) => H - 28 - ((v - min) / span) * (H - 56);
  let marks = "";
  if (kind === "bar") {
    const gap = W / values.length;
    const bw = Math.max(3, gap * 0.62);
    marks = values
      .map((v, i) => {
        const bh = 12 + ((v - min) / span) * (H - 56);
        const x = i * gap + (gap - bw) / 2;
        return `<rect x="${x.toFixed(1)}" y="${(H - 24 - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="#30d158"/>`;
      })
      .join("");
  } else {
    const pts = values.map((v, i) => `${((i / (values.length - 1)) * (W - 24) + 12).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    marks = `<polyline fill="none" stroke="#163A5F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${pts}"/>`;
  }
  plot.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="ps-zoom-svg"><rect width="${W}" height="${H}" fill="#FDF9F4"/>${marks}<line class="ps-zoom-line" x1="12" y1="16" x2="12" y2="${H - 16}" stroke="#ff453a" stroke-width="2"/><circle class="ps-zoom-dot" cx="12" cy="${yOf(values[0]).toFixed(1)}" r="6" fill="#ffd400" stroke="#12161a" stroke-width="2"/></svg>`;
  const svg = plot.querySelector("svg");
  const line = plot.querySelector(".ps-zoom-line");
  const dot = plot.querySelector(".ps-zoom-dot");
  const es = lang() === "es";
  const place = (clientX) => {
    const rect = svg.getBoundingClientRect();
    const x = Math.min(Math.max(0, clientX - rect.left), rect.width);
    const frac = rect.width ? x / rect.width : 0;
    const idx = Math.min(values.length - 1, Math.max(0, Math.round(frac * (values.length - 1))));
    const px = kind === "bar" ? ((idx + 0.5) / values.length) * W : (idx / (values.length - 1)) * (W - 24) + 12;
    line.setAttribute("x1", px.toFixed(1));
    line.setAttribute("x2", px.toFixed(1));
    dot.setAttribute("cx", px.toFixed(1));
    dot.setAttribute("cy", yOf(values[idx]).toFixed(1));
    read.textContent = es
      ? `Punto ${idx + 1} de ${values.length} · ${values[idx]}`
      : `Point ${idx + 1} of ${values.length} · ${values[idx]}`;
  };
  const move = (e) => {
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    place(x);
  };
  svg.addEventListener("pointerdown", (e) => {
    svg.setPointerCapture?.(e.pointerId);
    place(e.clientX);
  });
  svg.addEventListener("pointermove", (e) => {
    if (e.buttons || e.pointerType === "touch") place(e.clientX);
  });
  place(svg.getBoundingClientRect().left + 12);
  box.hidden = false;
}

function bindCharts(root) {
  root.querySelectorAll(".ps-chart-tap").forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      let series = [];
      try { series = JSON.parse(decodeURIComponent(btn.dataset.series || "%5B%5D")); } catch { series = []; }
      openGraph(series, btn.dataset.kind || "line");
    });
  });
}

function mercator(lat, lon) {
  const x = (lon + 180) / 360;
  const s = Math.sin(Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI / 180);
  const y = 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI);
  return [x, y];
}

function fitTrack(track, w, h) {
  const pts = (track || []).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length < 2 || !(w > 0) || !(h > 0)) return null;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [lat, lon] of pts) {
    const [x, y] = mercator(lat, lon);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const pad = 18;
  const dx = Math.max(maxX - minX, 1e-6);
  const dy = Math.max(maxY - minY, 1e-6);
  const scale = Math.min((w - pad * 2) / dx, (h - pad * 2) / dy);
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, scale, w, h };
}

function trackXY(track, w, h) {
  const pts = (track || []).filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length < 2) return [];
  let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
  for (const [lat, lon] of pts) {
    minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
    minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon);
  }
  const pad = 18;
  const dx = maxLon - minLon || 1e-5;
  const dy = maxLat - minLat || 1e-5;
  return pts.map(([lat, lon]) => [
    pad + ((lon - minLon) / dx) * (w - pad * 2),
    pad + ((maxLat - lat) / dy) * (h - pad * 2),
  ]);
}

function drawLand(host, track) {
  const canvas = host.querySelector(".ps-land");
  const note = host.parentElement?.querySelector(".ps-land-note");
  const land = window.__psLand;
  const view = fitTrack(track, 340, 168);
  if (!canvas || !land?.ok || !land.bm || !view) {
    if (note) note.hidden = true;
    return;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  try { land.bm.draw(ctx, view); } catch { return; }
  host.classList.add("has-land");
  const meta = land.mgr?.meta?.();
  if (note) {
    note.hidden = false;
    note.textContent = meta?.name
      ? (lang() === "es" ? `Mapa guardado en este teléfono · ${meta.name}` : `Land map saved on this phone · ${meta.name}`)
      : (lang() === "es" ? "Mapa guardado en este teléfono" : "Land map saved on this phone");
  }
  if (!land.bm.__psHook) {
    const prev = land.bm.onLoad;
    land.bm.onLoad = () => {
      try { prev?.(); } catch { /* run map refresh */ }
      document.querySelectorAll(".ps-map-scrub.has-land, .ps-map-scrub").forEach((el) => {
        let data = {};
        try { data = JSON.parse(decodeURIComponent(el.dataset.map || "%7B%7D")); } catch { data = {}; }
        drawLand(el, data.track || []);
      });
    };
    land.bm.__psHook = true;
  }
}

function bindMaps(root) {
  root.querySelectorAll(".ps-map-scrub").forEach((host) => {
    if (host.dataset.bound) return;
    host.dataset.bound = "1";
    let data = { track: [], scrub: [] };
    try { data = JSON.parse(decodeURIComponent(host.dataset.map || "%7B%7D")); } catch { /* keep empty */ }
    const track = data.track || [];
    const scrub = data.scrub || [];
    const xy = trackXY(track, 340, 168);
    const line = host.querySelector(".ps-vline");
    const read = host.querySelector(".ps-scrub-read");
    drawLand(host, track);
    const place = (clientX) => {
      const rect = host.getBoundingClientRect();
      const x = Math.min(Math.max(0, clientX - rect.left), rect.width);
      const frac = rect.width ? x / rect.width : 0;
      const n = Math.max(xy.length, scrub.length, 1);
      const idx = Math.min(n - 1, Math.max(0, Math.round(frac * (n - 1))));
      const pt = xy.length ? xy[Math.min(xy.length - 1, Math.round((idx / Math.max(1, n - 1)) * (xy.length - 1)))] : [x, rect.height / 2];
      const sx = xy.length ? pt[0] * (rect.width / 340) : x;
      const sy = xy.length ? pt[1] * (rect.height / 168) : rect.height / 2;
      if (line) {
        line.hidden = false;
        line.style.left = `${sx}px`;
        line.style.top = "0";
        const dot = line.querySelector("b");
        if (dot) dot.style.top = `${sy}px`;
      }
      const row = scrub[Math.min(scrub.length - 1, idx)] || null;
      const es = lang() === "es";
      const speed = row?.s != null ? `${row.s.toFixed(1)} km/h` : "—";
      const avg = row?.a ? `${(3600 / row.a).toFixed(1)} km/h` : "—";
      const br = row?.b != null ? `${Math.round(row.b)}` : "—";
      if (read) {
        read.hidden = false;
        read.textContent = es
          ? `Velocidad ${speed} · Velocidad prom. ${avg} · Respiración ${br}`
          : `Speed ${speed} · Avg speed ${avg} · Respiration ${br}`;
      }
    };
    host.addEventListener("pointerdown", (e) => {
      host.setPointerCapture?.(e.pointerId);
      place(e.clientX);
    });
    host.addEventListener("pointermove", (e) => {
      if (e.buttons || e.pointerType === "touch") place(e.clientX);
    });
  });
}

function bindCard(root) {
  root.querySelectorAll("details.ps-group").forEach((d) => {
    const chev = d.querySelector(".chev");
    const sync = () => {
      if (chev) chev.textContent = d.open ? "▾" : "▸";
    };
    d.addEventListener("toggle", sync);
    d.querySelector("summary")?.addEventListener("click", () => setTimeout(sync, 0));
    sync();
  });
  bindMuscles(root);
  bindMuscleLayer(root);
  bindMuscleEnlarge(root);
  bindCharts(root);
  bindMaps(root);
  countUp(root);
}

function bindMuscles(root) {
  const mmap = root.querySelector(".ps-mmap");
  if (!mmap || mmap.dataset.bound) return;
  mmap.dataset.bound = "1";
  const nameEl = mmap.querySelector("[data-call]");
  const dotEl = mmap.querySelector("[data-dot]");
  const line = mmap.querySelector("[data-line]");
  const hint = root.querySelector("[data-muscle-hint]");
  let current = null;
  const lab = L();
  function clear() {
    current = null;
    mmap.querySelectorAll(".ps-hot").forEach((h) => h.classList.remove("active"));
    nameEl.style.display = "none";
    dotEl.style.display = "none";
    line.style.display = "none";
    if (hint) hint.textContent = lab.muscleHint;
  }
  function select(id) {
    if (current === id) return clear();
    const m = muscleInfo(id);
    if (!m) return;
    current = id;
    mmap.querySelectorAll(".ps-hot").forEach((h) => h.classList.toggle("active", h.dataset.muscle === id));
    nameEl.textContent = m.name;
    nameEl.style.display = "block";
    nameEl.style.top = m.labelY + "%";
    nameEl.style.transform = "translateY(-50%)";
    if (m.side === "left") {
      nameEl.style.left = "4px";
      nameEl.style.right = "auto";
    } else {
      nameEl.style.right = "4px";
      nameEl.style.left = "auto";
    }
    dotEl.style.display = "block";
    dotEl.style.left = m.x + "%";
    dotEl.style.top = m.y + "%";
    requestAnimationFrame(() => {
      const box = mmap.getBoundingClientRect();
      const nr = nameEl.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x1 = ((m.side === "left" ? nr.right : nr.left) - box.left) / box.width * 100;
      const y1 = (nr.top + nr.height / 2 - box.top) / box.height * 100;
      line.setAttribute("x1", x1.toFixed(2));
      line.setAttribute("y1", y1.toFixed(2));
      line.setAttribute("x2", String(m.x));
      line.setAttribute("y2", String(m.y));
      line.style.display = "block";
    });
    if (hint) hint.textContent = lab.muscleAgain;
  }
  mmap.querySelectorAll(".ps-hot").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      select(b.dataset.muscle);
    });
  });
}

function ensureShells() {
  if (!document.getElementById("ps-sheet")) {
    const sheet = document.createElement("div");
    sheet.id = "ps-sheet";
    sheet.hidden = true;
    sheet.innerHTML = `<button type="button" class="ps-sheet-x" aria-label="Close">×</button><article class="ps-card" id="ps-card"></article>`;
    document.body.appendChild(sheet);
    sheet.querySelector(".ps-sheet-x").addEventListener("click", closeSheet);
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet) closeSheet();
    });
  }
  if (!document.getElementById("ps-sample")) {
    const s = document.createElement("div");
    s.id = "ps-sample";
    s.className = "endrace";
    s.hidden = true;
    s.setAttribute("role", "dialog");
    s.setAttribute("aria-label", "Sample race card");
    s.innerHTML = `<div class="ps-badge">SAMPLE PREVIEW — NOT A REAL RUN</div><div class="er-card" id="ps-sample-card"></div>`;
    document.body.appendChild(s);
  }
}

function openSheet(run) {
  if (!run) return;
  ensureShells();
  state.sheetRun = run;
  prebuildPdf(run);
  const card = document.getElementById("ps-card");
  card.innerHTML = cardHtml(run);
  bindCard(card);
  const sheet = document.getElementById("ps-sheet");
  sheet.hidden = false;
  sheet.scrollTop = 0;
}
function closeSheet() {
  const sheet = document.getElementById("ps-sheet");
  if (sheet) sheet.hidden = true;
}

function sampleCardHtml(run, index, total) {
  const lab = L();
  const metrics = endMetrics(run, lang());
  const grid = metrics
    .map((m) => `<div class="er-m er-${m.key}${m.wide ? " er-wide" : ""}"><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`)
    .join("");
  return `<div class="er-head"><h2 class="er-title">${esc(lab.finished)}</h2>
      <span class="er-ring" aria-hidden="true"><svg viewBox="0 0 64 64" width="44" height="44"><circle class="er-track" cx="32" cy="32" r="26" fill="none" stroke="#39424a" stroke-width="5"></circle><circle class="er-arc" cx="32" cy="32" r="26" fill="none" stroke="#ffd400" stroke-width="5"></circle></svg><b class="er-left">·</b></span>
      <button type="button" class="er-x" data-ps-close-sample aria-label="Close">×</button></div>
    <p class="er-note">${esc(lang() === "es" ? "Muestra — no es una carrera real" : "Sample preview — not a real run")}</p>
    <dl class="er-grid">${grid}</dl>
    <div class="ps-prev ps-hold"><div class="ps-tool-row"><button type="button" class="ps-prev-btn" data-sample-prev>${esc(lab.previous)}</button>${cooldownButtonHtml()}</div><span class="ps-prev-meta">${index + 1} of ${total} · ${esc(lab.sample)}</span></div>
    <div class="er-net"><span class="er-conn">● ${esc(lang() === "es" ? "Muestra" : "Sample")}</span><span class="er-state">● ${esc(lang() === "es" ? "No guardada" : "Not saved")}</span></div>
    <div class="er-notebox"><p class="er-note-h">${esc(lang() === "es" ? "Notas de esta carrera" : "Notes for this run")}</p>
      <button type="button" class="er-note-rec" data-sample-note>🎙 ${esc(lang() === "es" ? "Grabar nota de voz" : "Record voice note")}</button>
      <div class="er-note-row"><textarea class="er-note-in" rows="2" maxlength="4000" placeholder="${esc(lang() === "es" ? 'O escribe: "me sentí 4 de 5, el GPS saltó en el km 2"' : 'Or type: "felt 4 of 5, GPS jumped at km 2"')}"></textarea><button type="button" class="er-note-save" data-sample-note>${esc(lang() === "es" ? "Guardar nota" : "Save note")}</button></div>
      <p class="er-note-msg" data-sample-msg></p></div>
    <p class="er-closing">${esc(lang() === "es" ? "Muestra. Se queda abierta hasta que pulses ×." : "Sample. Stays open until you press ×.")}</p>
    <div class="er-actions"><button type="button" class="er-send" data-sample-send>${esc(lab.send)}</button><button type="button" class="er-preview" data-sample-preview>${esc(lab.preview)}</button></div>
    ${shareRow(true)}`;
}

function paintSample() {
  ensureShells();
  const runs = sampleRuns();
  state.sampleIndex = (state.sampleIndex + runs.length) % runs.length;
  const card = document.getElementById("ps-sample-card");
  card.innerHTML = sampleCardHtml(runs[state.sampleIndex], state.sampleIndex, runs.length);
  prebuildPdf(runs[state.sampleIndex]);
  document.getElementById("ps-sample").hidden = false;
  countUp(card);
}
function openSample() {
  state.sampleIndex = 0;
  paintSample();
}
function closeSample() {
  const s = document.getElementById("ps-sample");
  if (s) s.hidden = true;
}

function finiteNum(v) {
  return typeof v === "number" && Number.isFinite(v);
}

/** Finish-shaped payload so #endrace paints this run, not the static history card. */
function payloadFromRun(run) {
  const moving = finiteNum(run?.movingS) ? run.movingS : finiteNum(run?.elapsedS) ? run.elapsedS : 0;
  const runId = run?.runId || null;
  const summary = {
    runId,
    startMs: finiteNum(run?.startMs) ? run.startMs : Date.now(),
    distM: finiteNum(run?.distM) ? run.distM : 0,
    movingS: moving,
    elapsedS: finiteNum(run?.elapsedS) ? run.elapsedS : moving,
    avgPace: finiteNum(run?.avgPace) ? run.avgPace : null,
    targetPace: finiteNum(run?.targetPace) ? run.targetPace : null,
    splits: Array.isArray(run?.splits) ? run.splits : [],
    treadmill: run?.treadmill === true,
  };
  if (finiteNum(run?.rows)) summary.rows = run.rows;
  return {
    summary,
    runId,
    reason: run?.reason || "manual",
    raceKm: run?.raceKm ?? null,
    targetPace: summary.targetPace,
    avgPace: summary.avgPace,
    distanceM: summary.distM,
    runningS: moving,
    avgCadence: finiteNum(run?.avgCadence) ? run.avgCadence : finiteNum(run?.movement?.avgCadence) ? run.movement.avgCadence : null,
    treadmill: summary.treadmill,
    steps: finiteNum(run?.steps) ? run.steps : 0,
    shortfallM: run?.shortfallM ?? null,
    psHistory: true,
  };
}

function reportPayloadFor(run) {
  const live = state.livePayload;
  const liveId = live && ((live.summary && live.summary.runId) || live.runId);
  if (live && liveId && run?.runId && liveId === run.runId) return live;
  return payloadFromRun(run);
}

function findRun(runId) {
  if (!runId) return null;
  const listed = liveList().find((r) => r.runId === runId);
  if (listed) return listed;
  try {
    const raw = JSON.parse(localStorage.getItem("ps.runs") || "[]");
    const row = Array.isArray(raw) ? raw.find((r) => r && r.runId === runId) : null;
    if (row) return fromStored({ ...row, sample: false, decorative: false, source: row.source === "server" ? "server" : "local" }, units());
  } catch { /* private mode */ }
  return state.server.find((r) => r.runId === runId) || null;
}

function openInteractive(run) {
  if (!run) return;
  const runs = liveList();
  const idx = runs.findIndex((r) => r.runId && r.runId === run.runId);
  state.index = idx >= 0 ? idx : 0;
  const shown = runs[state.index] || run;
  try {
    window.__psReportRunId = shown.runId || null;
    window.__psEnd?.show?.(reportPayloadFor(shown));
  } catch { /* the report shell still opens from a live finish */ }
  closeHistory();
  paintLive();
}

function paintLive() {
  const end = document.getElementById("endrace");
  if (!end || end.hidden) return;
  const runs = liveList();
  if (!runs.length) return;
  const viewing = end.dataset.run || window.__psReportRunId;
  if (viewing) {
    const at = runs.findIndex((r) => r.runId === viewing);
    if (at >= 0) state.index = at;
  }
  if (state.index >= runs.length) state.index = 0;
  const run = runs[state.index];
  paintClassic(run);
  const lab = L();
  const prev = end.querySelector(".ps-prev");
  if (!prev) return;
  const btn = prev.querySelector("[data-act=prev]");
  const newer = prev.querySelector("[data-act=newer]");
  const meta = prev.querySelector(".ps-prev-meta");
  const atOldest = runs.length < 2 || state.index >= runs.length - 1;
  const atNewest = state.index <= 0;
  if (btn) {
    if (btn.textContent !== lab.previous) btn.textContent = lab.previous;
    btn.disabled = atOldest;
  }
  if (newer) {
    setHidden(newer, false);
    if (newer.textContent !== lab.newer) newer.textContent = lab.newer;
    newer.disabled = atNewest;
  }
  if (run?.runId) window.__psReportRunId = run.runId;
  const where = run?.source === "server" ? lab.fromServer : lab.onPhone;
  const metaText = `${state.index + 1} of ${runs.length} · ${where}`;
  if (meta && meta.textContent !== metaText) meta.textContent = metaText;
  const hist = end.querySelector(".ps-hist");
  const grid = [...end.querySelectorAll(".er-grid")].find((g) => !g.classList.contains("ps-hist"));
  const note = end.querySelector(".ps-hist-note");
  const preview = end.querySelector(".er-preview");
  if (preview && preview.textContent !== lab.preview) preview.textContent = lab.preview;
  prebuildPdf(run);
  setHidden(hist, true);
  setHidden(grid, false);
  setHidden(note, true);
}

function stepLive(delta) {
  const runs = liveList();
  const next = state.index + delta;
  if (runs.length < 2 || next < 0 || next >= runs.length) return;
  state.index = next;
  openInteractive(runs[next]);
}

function closeHistory() {
  const sheet = document.getElementById("ps-history-sheet");
  if (sheet) sheet.hidden = true;
}

function ensureHistory() {
  if (document.getElementById("ps-history")) document.getElementById("ps-history").remove();
  if (document.getElementById("ps-history-sheet")) return;
  const sheet = document.createElement("div");
  sheet.id = "ps-history-sheet";
  sheet.className = "ps-history-sheet";
  sheet.hidden = true;
  sheet.innerHTML = `<div class="ps-history-card" role="dialog" aria-modal="true" aria-labelledby="ps-history-title"><div class="ps-history-head"><h2 id="ps-history-title">History</h2><button type="button" id="ps-history-x" aria-label="Close">×</button></div><ul id="ps-history-list"></ul></div>`;
  document.body.appendChild(sheet);
}

function paintHistory() {
  const list = document.getElementById("ps-history-list");
  if (!list) return;
  const runs = liveList();
  const lab = L();
  if (!runs.length) {
    list.innerHTML = `<li class="ps-history-empty">${esc(lang() === "es" ? "Aún no hay carreras." : "No runs yet.")}</li>`;
    return;
  }
  list.innerHTML = runs.map((r) => {
    const bits = endMetrics(r, lang());
    const pick = (key) => bits.find((m) => m.key === key)?.value || "";
    const where = r.source === "server" ? lab.fromServer : lab.onPhone;
    return `<li><button type="button" data-run="${esc(r.runId || "")}">${esc(pick("date"))} · ${esc(pick("dist"))} · ${esc(pick("time"))}<small>${esc(where)}</small></button></li>`;
  }).join("");
}

function openHistory() {
  ensureHistory();
  paintHistory();
  const sheet = document.getElementById("ps-history-sheet");
  if (sheet) sheet.hidden = false;
}

function raceBarDone() {
  const label = document.getElementById("race-state")?.textContent || "";
  return document.body.dataset.state === "finished" && /RACE COMPLETE|CARRERA COMPLETA/i.test(label);
}

function reopenLastReport() {
  if (!raceBarDone()) return;
  const end = document.getElementById("endrace");
  if (end && !end.hidden) return;
  const runs = liveList();
  const run = state.current || runs[0];
  if (run) openInteractive(run);
  else if (state.livePayload) window.__psEnd?.show?.(state.livePayload);
}

function mountReportExtend() {
  const bind = (end) => {
    if (!end || end.dataset.psExtend === "1") return;
    end.dataset.psExtend = "1";
    let lastExtend = 0;
    const extend = (ev) => {
      const now = Date.now();
      if (now - lastExtend < 450) return;
      const t = ev.target;
      if (!t?.closest) return;
      if (t.closest("button, a, input, textarea, select, .ps-share-row, .ps-prev")) return;
      if (!t.closest(".er-ring, .er-card")) return;
      lastExtend = now;
      try {
        const total = window.__psExtendReport?.();
        const ring = end.querySelector(".er-ring");
        if (ring && total != null) ring.dataset.added = String(Math.round(total));
      } catch { /* the countdown label still updates when the timer ticks */ }
    };
    end.addEventListener("dblclick", (ev) => {
      extend(ev);
    });
    let lastTouch = 0;
    end.addEventListener("touchend", (ev) => {
      const now = Date.now();
      const gap = now - lastTouch;
      lastTouch = now;
      if (gap > 0 && gap <= 350) {
        lastTouch = 0;
        ev.preventDefault();
        extend(ev);
      }
    }, { passive: false });
  };
  bind(document.getElementById("endrace"));
  new MutationObserver(() => bind(document.getElementById("endrace"))).observe(document.body, { childList: true, subtree: true });
}

function mountRaceReopen() {
  const bar = document.getElementById("racebar");
  if (!bar || bar.dataset.psReopen === "1") return;
  bar.dataset.psReopen = "1";
  let lastOpen = 0;
  const once = () => {
    const now = Date.now();
    if (now - lastOpen < 450) return;
    lastOpen = now;
    reopenLastReport();
  };
  bar.addEventListener("dblclick", (e) => {
    if (!raceBarDone()) return;
    e.preventDefault();
    once();
  });
  let lastTouch = 0;
  bar.addEventListener("touchend", (e) => {
    const now = Date.now();
    const gap = now - lastTouch;
    lastTouch = now;
    if (gap > 0 && gap <= 350) {
      lastTouch = 0;
      if (!raceBarDone()) return;
      e.preventDefault();
      once();
    }
  }, { passive: false });
}

function enhance(end) {
  const card = end.querySelector(".er-card");
  if (!card || card.dataset.psEnhanced) return;
  card.dataset.psEnhanced = "1";
  const grid = card.querySelector(".er-grid");
  const hist = document.createElement("dl");
  hist.className = "er-grid ps-hist";
  hist.hidden = true;
  const prev = document.createElement("div");
  prev.className = "ps-prev ps-hold";
  const lab = L();
  prev.innerHTML = `<div class="ps-tool-row"><button type="button" class="ps-prev-btn" data-act="prev">${esc(lab.previous)}</button>${cooldownButtonHtml()}<button type="button" class="ps-newer" data-act="newer">${esc(lab.newer)}</button></div><span class="ps-prev-meta"></span>`;
  const note = document.createElement("p");
  note.className = "ps-hist-note";
  note.hidden = true;
  if (grid) grid.after(hist);
  hist.after(prev);
  prev.after(note);
  const actions = card.querySelector(".er-actions");
  const preview = document.createElement("button");
  preview.type = "button";
  preview.className = "er-preview ps-hold";
  actions?.append(preview);
  preview.addEventListener("click", () => openSheet(currentLiveRun()));
  const wrap = document.createElement("div");
  wrap.innerHTML = shareRow(true);
  actions?.after(...wrap.childNodes);
  prev.querySelector("[data-act=prev]").addEventListener("click", () => stepLive(1));
  prev.querySelector("[data-act=newer]").addEventListener("click", () => stepLive(-1));
}

function fillRaceCard(host, getRun) {
  const run = typeof getRun === "function" ? getRun() : getRun;
  if (!host || !run) return;
  host.dataset.run = run.runId || "";
  host.innerHTML = cardHtml(run);
  const flag = document.createElement("div");
  flag.className = "ps-raceflag";
  const note = host.querySelector(".ps-share-note");
  if (note) note.before(flag);
  else host.appendChild(flag);
  bindCard(host);
  const current = () => (typeof getRun === "function" ? getRun() : run) || run;
  if (window.RunnerProfile?.mountFlag) window.RunnerProfile.mountFlag(flag, current);
  flag.addEventListener("change", () => {
    const box = flag.querySelector("input");
    const viewed = current();
    window.__psRaceLock?.(viewed?.runId, !!(box && box.checked));
    window.setTimeout(() => {
      window.__psApplyRacePace?.();
      window.dispatchEvent(new Event("ps-efforts"));
    }, 0);
  }, true);
}

function paintClassic(run) {
  const end = document.getElementById("endrace");
  const card = end?.querySelector(".er-card");
  if (!end || !card || !run) return;
  end.classList.add("ps-classic");
  let host = card.querySelector(".ps-racereport");
  if (!host) {
    host = document.createElement("div");
    host.className = "ps-racereport";
    card.appendChild(host);
  }
  const id = run.runId || "";
  if (host.dataset.run === id && host.querySelector(".ps-brand")) {
    refreshRaceFlag();
    return;
  }
  fillRaceCard(host, () => currentLiveRun() || run);
}

function emptyRun(run) {
  return !((run?.distM || 0) > 0) && !((run?.movingS || 0) > 0);
}

/** Same #endrace race card, for the GymBoss History list. */
export function showHubRaceReport(runs, runId, onClose) {
  const order = (runs || []).filter((r) => r && r.runId);
  let index = Math.max(0, order.findIndex((r) => r.runId === runId));
  if (!order.length) return;
  if (index < 0) index = 0;
  let root = document.getElementById("ps-hubreport");
  if (!root) {
    root = document.createElement("div");
    root.id = "ps-hubreport";
    root.className = "ps-hubreport endrace ps-classic";
    root.innerHTML = `<div class="er-card"><div class="er-head">
        <button type="button" class="ps-step" data-step="-1"></button>
        <span class="er-ring" aria-hidden="true"><svg viewBox="0 0 64 64" width="44" height="44"><circle class="er-track" cx="32" cy="32" r="26"></circle><circle class="er-arc" cx="32" cy="32" r="26"></circle></svg><b class="er-left">·</b></span>
        <button type="button" class="er-x" data-step="close" aria-label="Close">×</button>
        <button type="button" class="ps-step" data-step="1"></button>
      </div><div class="ps-racereport"></div></div>`;
    document.body.appendChild(root);
  }
  const host = root.querySelector(".ps-racereport");
  const prev = root.querySelector('[data-step="-1"]');
  const next = root.querySelector('[data-step="1"]');
  const es = lang() === "es";
  prev.textContent = es ? "‹ Anterior" : "‹ Previous";
  next.textContent = es ? "Siguiente ›" : "Next ›";
  const neighbor = (from, dir) => {
    let i = from + dir;
    while (i >= 0 && i < order.length && emptyRun(order[i])) i += dir;
    return i;
  };
  const paint = () => {
    fillRaceCard(host, () => order[index]);
    const newer = neighbor(index, -1);
    const older = neighbor(index, 1);
    prev.disabled = newer < 0;
    next.disabled = older >= order.length;
    root.scrollTop = 0;
  };
  root.onclick = (e) => {
    const btn = e.target.closest?.("[data-step]");
    if (!btn || !root.contains(btn)) return;
    e.preventDefault();
    e.stopPropagation();
    const step = btn.dataset.step;
    if (step === "close") {
      root.hidden = true;
      if (onClose) onClose();
      return;
    }
    const dir = Number(step);
    const to = neighbor(index, dir);
    if (to < 0 || to >= order.length) return;
    index = to;
    paint();
  };
  root.hidden = false;
  paint();
}

function bindMuscleLayer(root) {
  root.querySelectorAll("[data-layer-btn]").forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const wrap = btn.closest(".ps-racereport, .ps-mlight, .ps-card") || root;
      const layer = btn.dataset.layerBtn === "deep" ? "deep" : "surface";
      wrap.querySelectorAll(".ps-mmap").forEach((map) => {
        map.classList.toggle("is-deep", layer === "deep");
        map.classList.toggle("is-surface", layer !== "deep");
      });
      wrap.querySelectorAll("[data-layer-btn]").forEach((b) => {
        const on = b.dataset.layerBtn === layer;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", String(on));
      });
    });
  });
}

function bindMuscleEnlarge(root) {
  root.querySelectorAll(".ps-mmap").forEach((map) => {
    if (map.dataset.enlarge) return;
    map.dataset.enlarge = "1";
    let last = 0;
    const go = (e) => {
      e.preventDefault();
      e.stopPropagation();
      openMuscleLight();
    };
    map.addEventListener("dblclick", go);
    map.addEventListener("touchend", (e) => {
      const now = Date.now();
      const gap = now - last;
      last = now;
      if (gap > 0 && gap <= 350) {
        last = 0;
        go(e);
      }
    }, { passive: false });
  });
}

function openMuscleLight() {
  let light = document.getElementById("ps-mlight");
  if (!light) {
    light = document.createElement("div");
    light.id = "ps-mlight";
    light.className = "ps-mlight";
    light.hidden = true;
    light.innerHTML = `<div class="ps-mlight-bar">
        <div class="ps-mlight-seg" role="tablist">
          <button type="button" data-layer-btn="surface" class="on">Surface</button>
          <button type="button" data-layer-btn="deep">Deep</button>
        </div>
        <button type="button" class="ps-mlight-x" aria-label="Close">×</button>
      </div>
      <div class="ps-mlight-stage"><div class="ps-mlight-world"></div></div>`;
    document.body.appendChild(light);
    light.querySelector(".ps-mlight-x").addEventListener("click", (e) => {
      e.stopPropagation();
      light.hidden = true;
    });
    light.addEventListener("click", (e) => {
      if (e.target === light || e.target.classList.contains("ps-mlight-stage")) light.hidden = true;
    });
    const stage = light.querySelector(".ps-mlight-stage");
    const world = light.querySelector(".ps-mlight-world");
    const pointers = new Map();
    let pinch = null;
    let swipe = null;
    let scale = 1;
    let panX = 0;
    let panY = 0;
    const apply = () => {
      world.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    };
    stage.addEventListener("pointerdown", (e) => {
      stage.setPointerCapture?.(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) swipe = { x: e.clientX, y: e.clientY, t: Date.now() };
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, scale, panX, panY };
        swipe = null;
      }
    });
    stage.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      const prev = pointers.get(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2 && pinch) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        scale = Math.min(5, Math.max(1, pinch.scale * (dist / pinch.dist)));
        apply();
      } else if (pointers.size === 1 && scale > 1.05) {
        panX += e.clientX - prev.x;
        panY += e.clientY - prev.y;
        apply();
      }
    });
    const endPointer = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (swipe && pointers.size === 0 && scale <= 1.05) {
        const dy = e.clientY - swipe.y;
        const dx = e.clientX - swipe.x;
        if (dy > 72 && Math.abs(dx) < 80 && Date.now() - swipe.t < 700) light.hidden = true;
      }
      if (pointers.size === 0) swipe = null;
    };
    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);
    light._reset = () => {
      scale = 1;
      panX = 0;
      panY = 0;
      apply();
    };
  }
  const world = light.querySelector(".ps-mlight-world");
  world.innerHTML = muscleMapHtml({ layers: false });
  bindMuscles(world);
  bindMuscleLayer(light);
  light._reset?.();
  light.hidden = false;
  const end = document.getElementById("endrace");
  if (end) {
    const hold = document.createElement("button");
    hold.type = "button";
    hold.className = "ps-hold";
    hold.tabIndex = -1;
    hold.setAttribute("aria-hidden", "true");
    hold.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden";
    end.appendChild(hold);
    hold.click();
    hold.remove();
  }
}

function refreshRaceFlag(force) {
  const flag = document.querySelector("#endrace .ps-racereport .ps-raceflag");
  if (!flag || !window.RunnerProfile?.mountFlag) return;
  const run = currentLiveRun();
  const id = run?.runId || "";
  if (!force && flag.dataset.run === id && flag.querySelector("input")) return;
  flag.dataset.run = id;
  window.RunnerProfile.mountFlag(flag, () => currentLiveRun());
}

function setHidden(el, value) {
  if (!el || el.hidden === value) return;
  el.hidden = value;
}

function watchEnd() {
  // The result dialog is created on the first finish, so until then we watch
  // the body for that node. After that, only the dialog's own hidden flag.
  // Watching every child change looped: opening an older run rewrote .ps-hist,
  // the observer painted again, and the tap never finished, so the screen
  // stayed on "1 of N".
  let mo = null;
  const hook = () => {
    const end = document.getElementById("endrace");
    if (end && mo?._psNode !== end) arm(end);
    try {
      if (end) enhance(end);
      if (end && !end.hidden) {
        paintLive();
        if (end.dataset.psCounted !== "1") {
          end.dataset.psCounted = "1";
          countUp(end);
        }
      } else if (end) delete end.dataset.psCounted;
    } catch { /* the result screen still opens */ }
  };
  function arm(node) {
    mo?.disconnect();
    mo = new MutationObserver(() => hook());
    mo._psNode = node;
    if (node.id === "endrace") mo.observe(node, { attributes: true, attributeFilter: ["hidden"] });
    else mo.observe(node, { childList: true, subtree: true });
  }
  arm(document.getElementById("endrace") || document.body);
  hook();
}

function mountSignalTabs() {
  document.querySelectorAll(".ps-sig-tabs, .ps-sig-re").forEach((el) => el.remove());
  return;
  const panel = document.getElementById("live-panel");
  if (!panel || panel.querySelector(".ps-sig-tabs")) return;
  const lab = L();
  const bar = document.createElement("div");
  bar.className = "ps-sig-tabs";
  bar.setAttribute("role", "tablist");
  bar.innerHTML = `<button type="button" class="ps-sig-tab on" role="tab" aria-selected="true" data-ps-sig="graphs">${esc(lab.signals)}</button><button type="button" class="ps-sig-tab" role="tab" aria-selected="false" data-ps-sig="reconnect">${esc(lab.reconnect)}</button>`;
  const box = document.createElement("div");
  box.className = "ps-sig-re";
  box.hidden = true;
  box.innerHTML = `<button type="button" data-ps-re="mic">${esc(lab.reMic)}</button><button type="button" data-ps-re="motion">${esc(lab.reMotion)}</button><p class="ps-sig-status" role="status"></p>`;
  panel.prepend(bar);
  const plot = panel.querySelector(".live-plot");
  if (plot) plot.after(box);
  else panel.append(box);
  bar.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-ps-sig]");
    if (!tab) return;
    const which = tab.dataset.psSig;
    bar.querySelectorAll("[data-ps-sig]").forEach((b) => {
      const on = b === tab;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", String(on));
    });
    const showRe = which === "reconnect";
    box.hidden = !showRe;
    if (plot) plot.hidden = showRe;
  });
  box.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-ps-re]");
    if (!btn) return;
    const status = box.querySelector(".ps-sig-status");
    const api = window.__psLive;
    try {
      if (btn.dataset.psRe === "mic") {
        const r = api?.reopenMic?.();
        status.textContent = r === "already"
          ? (lang() === "es" ? "El micrófono ya está conectado." : "Mic is already connected.")
          : r === "ok"
            ? (lang() === "es" ? "Micrófono reconectado." : "Mic reconnected.")
            : (lang() === "es" ? "No se pudo reconectar el micrófono." : "Could not reconnect the mic.");
      } else {
        await api?.enableMotion?.();
        status.textContent = lang() === "es" ? "Sensor de movimiento pedido otra vez." : "Motion sensor asked to reconnect.";
      }
    } catch {
      status.textContent = lang() === "es" ? "No se pudo reconectar." : "Could not reconnect.";
    }
  });
}

function statusFor(from) {
  return from?.querySelector?.(".ps-share-status") || document.querySelector(".ps-share-status");
}
function setStatus(from, text) {
  const el = statusFor(from);
  if (el) el.textContent = text || "";
}

let bodyImgPromise = null;
function loadBody() {
  if (!bodyImgPromise) {
    bodyImgPromise = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = BODY_MAP;
    });
  }
  return bodyImgPromise;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCard(ctx, run, img, W) {
  const lab = L();
  const metrics = infographicMetrics(run, lang());
  const laps = lapRows(run);
  ctx.fillStyle = "#FDF9F4";
  ctx.fillRect(0, 0, W, ctx.canvas.height);
  let y = 18;
  ctx.fillStyle = "#12161a";
  ctx.font = "700 18px sans-serif";
  ctx.fillText("PACESETTER  RACE REPORT", 20, y + 16);
  if (run.sample) {
    ctx.font = "800 14px sans-serif";
    ctx.fillStyle = "#8a7a60";
    ctx.textAlign = "right";
    ctx.fillText("SAMPLE", W - 20, y + 16);
    ctx.textAlign = "left";
  }
  y += 32;
  ctx.fillStyle = "#12161a";
  ctx.font = "900 28px sans-serif";
  ctx.fillText(lab.finished, 20, y + 24);
  y += 32;
  ctx.font = "700 14px sans-serif";
  ctx.fillStyle = "#6b7178";
  ctx.fillText(subtitle(run, lang()).slice(0, 70), 20, y + 14);
  y += 28;
  const col = 3;
  const gap = 6;
  const boxW = (W - 40 - gap * (col - 1)) / col;
  metrics.forEach((m, i) => {
    const c = i % col;
    const r = Math.floor(i / col);
    const x = 20 + c * (boxW + gap);
    const yy = y + r * 52;
    ctx.fillStyle = m.accent ? "#ffd400" : "#fff";
    roundRect(ctx, x, yy, boxW, 46, 8);
    ctx.fill();
    ctx.strokeStyle = "#12161a";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#6b7178";
    ctx.font = "800 11px sans-serif";
    ctx.fillText(m.label.toUpperCase(), x + 8, yy + 16);
    ctx.fillStyle = m.empty ? "#8a9096" : "#12161a";
    ctx.font = "900 16px sans-serif";
    ctx.fillText(`${m.value}${m.unit ? " " + m.unit : ""}`.slice(0, 16), x + 8, yy + 36);
  });
  y += Math.ceil(metrics.length / col) * 52 + 8;
  ctx.fillStyle = "#12161a";
  ctx.font = "900 13px sans-serif";
  ctx.fillText((run.units === "metric" ? lab.pace : lab.paceMi).toUpperCase(), 20, y + 12);
  y += 20;
  if (!laps.empty) {
    const n = Math.min(laps.rows.length, 8);
    const sw = (W - 40 - 4 * (n - 1)) / n;
    laps.rows.slice(0, n).forEach((row, i) => {
      const x = 20 + i * (sw + 4);
      ctx.fillStyle = row.best ? "#fff6c8" : "#fff";
      roundRect(ctx, x, y, sw, 36, 6);
      ctx.fill();
      ctx.strokeStyle = "#12161a";
      ctx.stroke();
      ctx.fillStyle = "#6b7178";
      ctx.font = "700 10px sans-serif";
      ctx.fillText(row.k, x + 4, y + 14);
      ctx.fillStyle = "#12161a";
      ctx.font = "900 13px sans-serif";
      ctx.fillText(row.v, x + 4, y + 28);
    });
    y += 44;
  } else {
    ctx.fillStyle = "#8a9096";
    ctx.font = "800 14px sans-serif";
    ctx.fillText(lab.noSplits, 20, y + 14);
    y += 24;
  }
  const drawSeries = (title, values, color, bars) => {
    ctx.fillStyle = "#12161a";
    ctx.font = "900 13px sans-serif";
    ctx.fillText(title.toUpperCase(), 20, y + 12);
    y += 18;
    if (!values || values.length < 2) {
      ctx.fillStyle = "#8a9096";
      ctx.font = "800 14px sans-serif";
      ctx.fillText(lab.notRecorded, 20, y + 16);
      y += 28;
      return;
    }
    const h = 46;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    values.forEach((v, i) => {
      const x = 20 + (i / (values.length - 1)) * (W - 40);
      const yy = y + h - 4 - ((v - min) / span) * (h - 8);
      if (bars) {
        const bw = Math.max(2, (W - 40) / values.length * 0.6);
        const bh = 6 + ((v - min) / span) * (h - 12);
        ctx.fillRect(x, y + h - bh, bw, bh);
      } else if (i === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    });
    if (!bars) ctx.stroke();
    y += h + 8;
  };
  drawSeries(lab.respiration, run.decorative ? run.breathSeries : run.breathSeries, "#ff5ce1", false);
  drawSeries(lab.elevation, run.elev?.series || null, "#163A5F", false);
  drawSeries(lab.cadence, run.decorative ? run.cadenceSeries : run.cadenceSeries, "#30d158", true);
  ctx.fillStyle = "#12161a";
  ctx.font = "900 13px sans-serif";
  ctx.fillText(lab.map.toUpperCase(), 20, y + 12);
  y += 18;
  if (!run.decorative && run.track.length >= 2) {
    ctx.fillStyle = "#e7efe9";
    roundRect(ctx, 20, y, W - 40, 120, 8);
    ctx.fill();
    const pts = run.track;
    let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
    for (const [lat, lon] of pts) {
      minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat);
      minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon);
    }
    const dx = maxLon - minLon || 1e-5;
    const dy = maxLat - minLat || 1e-5;
    ctx.beginPath();
    pts.forEach((p, i) => {
      const x = 32 + ((p[1] - minLon) / dx) * (W - 64);
      const yy = y + 12 + ((maxLat - p[0]) / dy) * 96;
      if (i === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    });
    ctx.strokeStyle = "#163A5F";
    ctx.lineWidth = 3;
    ctx.stroke();
    y += 128;
  } else if (run.decorative) {
    ctx.fillStyle = "#8a7a60";
    ctx.font = "700 13px sans-serif";
    ctx.fillText(lab.sampleMap.slice(0, 64), 20, y + 16);
    y += 28;
  } else {
    ctx.fillStyle = "#8a9096";
    ctx.font = "800 14px sans-serif";
    ctx.fillText(lab.noTrack, 20, y + 16);
    y += 28;
  }
  ctx.fillStyle = "#12161a";
  ctx.font = "900 13px sans-serif";
  ctx.fillText(lab.muscles.toUpperCase(), 20, y + 12);
  y += 20;
  if (img) {
    const iw = W - 40;
    const ih = iw * (img.height / img.width);
    ctx.drawImage(img, 20, y, iw, ih);
    y += ih + 8;
  }
  ctx.fillStyle = "#6b7178";
  ctx.font = "700 12px sans-serif";
  wrapText(ctx, lab.legend, 20, y + 12, W - 40, 16);
  y += 36;
  wrapText(ctx, lab.legend2, 20, y + 12, W - 40, 16);
  y += 40;
  ctx.fillStyle = "#aab4bd";
  ctx.font = "700 12px sans-serif";
  ctx.fillText(run.sample ? lab.footSample : lab.footReal, 20, y + 12);
  return y + 24;
}
function wrapText(ctx, text, x, y, max, lh) {
  const words = String(text).split(" ");
  let line = "";
  let yy = y;
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > max) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = t;
  }
  if (line) ctx.fillText(line, x, yy);
}

function pdfFileName(run) {
  const startMs = Number(run && run.startMs);
  const elapsed = Number(run && (run.elapsedS != null ? run.elapsedS : run.movingS));
  const endMs = Number.isFinite(startMs)
    ? startMs + (Number.isFinite(elapsed) ? elapsed * 1000 : 0)
    : Date.now();
  const d = new Date(endMs);
  const p2 = (n) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}`;
  return `PaceSetter-run-${stamp}.pdf`;
}

function pdfFromJpeg(jpegBytes, imgW, imgH) {
  const jpeg = jpegBytes instanceof Uint8Array ? jpegBytes : new Uint8Array(jpegBytes);
  const pageW = 540;
  const pageH = Math.max(1, Math.round(pageW * imgH / Math.max(1, imgW)));
  const enc = new TextEncoder();
  const parts = [];
  let pos = 0;
  const offsets = [0];
  const push = (bytes) => { parts.push(bytes); pos += bytes.length; };
  const pushStr = (str) => push(enc.encode(str));
  pushStr("%PDF-1.4\n");
  const obj = (n, body) => {
    offsets[n] = pos;
    pushStr(`${n} 0 obj\n`);
    push(body);
    pushStr("\nendobj\n");
  };
  obj(1, enc.encode("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, enc.encode("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
  obj(3, enc.encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>`));
  const content = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  obj(4, enc.encode(`<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream`));
  offsets[5] = pos;
  pushStr("5 0 obj\n");
  push(enc.encode(`<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`));
  push(jpeg);
  pushStr("\nendstream\nendobj\n");
  const xrefAt = pos;
  let xref = "xref\n0 6\n0000000000 65535 f \n";
  for (let n = 1; n <= 5; n++) xref += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
  pushStr(xref);
  pushStr(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF`);
  const total = parts.reduce((n, c) => n + c.length, 0);
  const out = new Uint8Array(total);
  let at = 0;
  for (const part of parts) { out.set(part, at); at += part.length; }
  return out;
}

function runKey(run) {
  if (!run) return "";
  return run.runId ? `id:${run.runId}` : `t:${run.startMs || 0}:${run.distM || 0}:${run.sample ? "s" : "r"}`;
}

const pdfCache = new Map();

function prebuildPdf(run) {
  const key = runKey(run);
  if (!key) return;
  const cur = pdfCache.get(key);
  if (cur && (cur.status === "ready" || cur.status === "pending")) return;
  pdfCache.set(key, { status: "pending" });
  renderPdf(run).then((file) => {
    pdfCache.set(key, { status: "ready", file });
  }).catch(() => {
    pdfCache.set(key, { status: "error" });
  });
}

function readyPdf(run) {
  const hit = pdfCache.get(runKey(run));
  return hit && hit.status === "ready" ? hit.file : null;
}

async function renderPdf(run) {
  const img = await loadBody();
  const W = 720;
  const scratch = document.createElement("canvas");
  scratch.width = W;
  scratch.height = 2400;
  const ctx = scratch.getContext("2d");
  const used = drawCard(ctx, run, img, W);
  const out = document.createElement("canvas");
  out.width = W;
  out.height = Math.max(200, Math.ceil(used));
  out.getContext("2d").drawImage(scratch, 0, 0, W, out.height, 0, 0, W, out.height);
  const jpeg = await new Promise((resolve) => out.toBlob(resolve, "image/jpeg", 0.86));
  if (!jpeg) throw new Error("jpeg");
  const pdfBytes = pdfFromJpeg(new Uint8Array(await jpeg.arrayBuffer()), out.width, out.height);
  return new File([pdfBytes], pdfFileName(run), { type: "application/pdf" });
}

function shareCaption(run) {
  const head = run && run.sample
    ? (lang() === "es" ? "Muestra PaceSetter — no es una carrera real" : "PaceSetter sample — not a real run")
    : `${L().finished} · PaceSetter`;
  const lines = textSummary(run, lang()).split("\n").slice(0, 6).join("\n");
  return `${head}\n${lines}`;
}

function canSharePdf(file) {
  try {
    return !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

/** X web intent text is limited to 280 characters. No file parameter exists. */
function intentText(run) {
  const text = shareCaption(run).replace(/\s+/g, " ").trim();
  const chars = Array.from(text);
  return chars.length <= 280 ? text : chars.slice(0, 277).join("") + "...";
}

function openFromGesture(url) {
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function openPdfFile(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function directNotice(target) {
  const es = lang() === "es";
  if (target === "x") {
    return es
      ? "X se abre solo con el texto (máximo 280 caracteres). Este enlace no adjunta el PDF. Más comparte el PDF."
      : "X opens with the text only (280 characters max). This link does not attach the PDF. More shares the PDF.";
  }
  return es
    ? "WhatsApp se abre solo con el texto. Este enlace no adjunta el PDF. Más comparte el PDF."
    : "WhatsApp opens with the text only. This link does not attach the PDF. More shares the PDF.";
}

function directHandoff(target, run, from) {
  const text = intentText(run);
  if (target === "x") openFromGesture(`https://x.com/intent/tweet?text=${encodeURIComponent(text)}`);
  else if (target === "wa") openFromGesture(`https://wa.me/?text=${encodeURIComponent(text)}`);
  setStatus(from, directNotice(target));
}

function shareSheet(run, from) {
  const file = readyPdf(run);
  if (!file) {
    prebuildPdf(run);
    setStatus(from, lang() === "es"
      ? "El informe se está preparando. Toca de nuevo en un momento."
      : "The report is still preparing. Tap again in a moment.");
    return;
  }
  const text = run.sample
    ? (lang() === "es" ? "Muestra PaceSetter — no es una carrera real" : "PaceSetter sample — not a real run")
    : `${L().finished} · PaceSetter`;
  const payload = { files: [file], title: "PaceSetter race report", text };
  if (!canSharePdf(file)) {
    openPdfFile(file);
    setStatus(from, lang() === "es"
      ? `Este navegador no abre la hoja de compartir. ${file.name} se guardó.`
      : `This browser can't open the share sheet. ${file.name} was saved.`);
    return;
  }
  let pending;
  try {
    pending = navigator.share(payload);
  } catch {
    openPdfFile(file);
    setStatus(from, lang() === "es"
      ? `La hoja de compartir no se abrió. ${file.name} se guardó.`
      : `The share sheet did not open. ${file.name} was saved.`);
    return;
  }
  if (pending && typeof pending.then === "function") {
    pending.then(() => setStatus(from, "")).catch((err) => {
      if (err && err.name === "AbortError") return;
      openPdfFile(file);
      setStatus(from, lang() === "es"
        ? `La hoja de compartir falló. ${file.name} se guardó.`
        : `The share sheet failed. ${file.name} was saved.`);
    });
  }
}

function shareReport(target, run, from) {
  if (!run || target === "copy") return false;
  if (target === "more") {
    shareSheet(run, from);
    return true;
  }
  if (target === "x" || target === "wa") {
    directHandoff(target, run, from);
    return true;
  }
  if (target === "grok") {
    try { window.__ps?.openAgent?.("handle"); } catch { /* the report text is still on screen */ }
    setStatus(from, lang() === "es" ? "Grok abierto" : "Grok opened");
    return true;
  }
  return false;
}

async function share(target, run, from) {
  if (!run) return;
  if (target === "copy") {
    const text = textSummary(run, lang());
    try {
      await navigator.clipboard.writeText(text);
      setStatus(from, lang() === "es" ? "Texto copiado" : "Copied");
    } catch {
      setStatus(from, lang() === "es" ? "No se pudo copiar" : "Could not copy");
    }
    return;
  }
  shareReport(target, run, from);
}

async function pullServer() {
  const backend = window.__psShareBackend?.();
  if (!backend?.url || navigator.onLine === false) return;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(backend.url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "runs", token: backend.token, limit: 10 }),
      signal: ctrl.signal,
    });
    const data = await res.json();
    if (!data || data.ok !== true || !Array.isArray(data.runs)) return;
    state.server = data.runs
      .map((r) => fromStored({ ...r, sample: false, decorative: false, source: "server" }, units()))
      .filter(Boolean);
    paintLive();
  } catch {
    /* The sheet accepts row uploads. A runs read is optional. */
  } finally {
    clearTimeout(timer);
  }
}

/** Keep the map and Maximize buttons above the open graph, with a gap. */
function mountGraphClearance() {
  const root = document.documentElement;
  let raf = 0;
  const place = () => {
    const panel = document.getElementById("live-panel");
    const fs = document.body.classList.contains("fs");
    let open = !!(panel && fs && !panel.hidden);
    if (open) {
      const cs = getComputedStyle(panel);
      if (cs.display === "none" || cs.visibility === "hidden") open = false;
    }
    document.body.classList.toggle("ps-graph-open", open);
    if (!open) {
      root.style.removeProperty("--ps-graph-lift");
      return;
    }
    const h = Math.ceil(panel.getBoundingClientRect().height);
    root.style.setProperty("--ps-graph-lift", `${Math.max(0, h + 12)}px`);
  };
  const schedule = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      place();
    });
  };
  const watch = () => {
    const panel = document.getElementById("live-panel");
    if (!panel || panel.dataset.psLift === "1") return;
    panel.dataset.psLift = "1";
    new MutationObserver(schedule).observe(panel, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(panel);
  };
  watch();
  new MutationObserver(() => {
    watch();
    schedule();
  }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", schedule);
  schedule();
}

/** Size the sheet to the stage so the start footer stays a short block under it. */
function mountStartChrome() {
  let raf = 0;
  const place = () => {
    const app = document.getElementById("app");
    const stage = document.getElementById("stage");
    if (!app || !stage || document.body.classList.contains("fs")) return;
    const ar = app.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    let bottom = sr.bottom;
    const panel = document.getElementById("live-panel");
    if (panel && !panel.hidden) {
      const pr = panel.getBoundingClientRect();
      if (pr.height > 8) bottom = Math.max(bottom, pr.bottom);
    }
    const top = Math.max(0, Math.round(sr.top - ar.top));
    const h = Math.max(0, Math.round(bottom - ar.top) - top);
    if (h < 40) return;
    document.documentElement.style.setProperty("--ps-score-top", `${top}px`);
    document.documentElement.style.setProperty("--ps-score-h", `${h}px`);
  };
  const schedule = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      place();
    });
  };
  window.addEventListener("resize", schedule);
  new MutationObserver(schedule).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  if (window.ResizeObserver) {
    const stage = document.getElementById("stage");
    const app = document.getElementById("app");
    if (stage) new ResizeObserver(schedule).observe(stage);
    if (app) new ResizeObserver(schedule).observe(app);
  }
  schedule();
}

function boot() {
  document.documentElement.dataset.psPreview = PREVIEW.version;
  document.documentElement.dataset.psBuild = PREVIEW.build;
  ensureShells();
  ensureHistory();
  ensureGuide();
  watchEnd();
  mountReportExtend();
  mountRaceReopen();
  mountSignalTabs();
  mountGraphClearance();
  mountStartChrome();
  document.addEventListener("ps-cooldown-close", closeCooldown);
  document.addEventListener("click", (e) => {
    const t = e.target.closest?.("[data-ps-cooldown],[data-ps-share],[data-ps-close-sample],[data-sample-prev],[data-sample-note],[data-sample-send],[data-sample-preview]");
    if (!t) return;
    if (t.dataset.psCooldown != null) {
      openCooldown(t);
      return;
    }
    if (t.dataset.psCloseSample != null) {
      closeSample();
      return;
    }
    if (t.dataset.samplePrev != null) {
      state.sampleIndex += 1;
      paintSample();
      return;
    }
    if (t.dataset.sampleNote != null || t.dataset.sampleSend != null) {
      const msg = document.querySelector("#ps-sample [data-sample-msg]");
      if (msg) msg.textContent = t.dataset.sampleSend != null ? L().sampleSend : L().sampleSave;
      return;
    }
    if (t.dataset.samplePreview != null) {
      openSheet(sampleRuns()[state.sampleIndex] || sampleRuns()[0]);
      return;
    }
    if (t.dataset.psShare) {
      const scope = t.closest("#ps-sample") ? "sample" : t.closest("#ps-sheet") ? "sheet" : "live";
      const run = scope === "sample" ? sampleRuns()[state.sampleIndex] : scope === "sheet" ? state.sheetRun : currentLiveRun();
      share(t.dataset.psShare, run, t.closest(".ps-card, .er-card, #ps-sample"));
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest?.("#ps-history")) {
      openHistory();
      return;
    }
    if (e.target.closest?.("#ps-history-x") || e.target.id === "ps-history-sheet") {
      closeHistory();
      return;
    }
    const item = e.target.closest?.("#ps-history-list [data-run]");
    if (item) {
      const run = findRun(item.dataset.run);
      if (run) openInteractive(run);
      return;
    }
    const row = e.target.closest?.("#runlog-list li[data-run]");
    if (row && !e.target.closest?.("button, a")) {
      const run = findRun(row.dataset.run);
      if (run) openInteractive(run);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (isGuideOpen()) return;
      const hist = document.getElementById("ps-history-sheet");
      if (hist && !hist.hidden) {
        closeHistory();
        return;
      }
      closeSheet();
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.classList?.contains("ps-extend")) {
      e.preventDefault();
      e.target.click();
    }
  });
  paintHistory();
  if (new URLSearchParams(location.search).get("sample") === "1") openSample();
  if (new URLSearchParams(location.search).get("sheet") === "1") openSheet(sampleRuns()[0]);
  pullServer();
}

window.__psShare = Object.assign(window.__psShare || {}, {
  pdfFor(run) { return readyPdf(run); },
  prebuild(run) { prebuildPdf(run); },
  readyFiles() { return [...pdfCache.values()].filter((hit) => hit.status === "ready").map((hit) => hit.file); },
  onFinish(payload, track) {
    try {
      state.livePayload = payload;
      state.current = fromFinish(payload, track, units());
      state.index = 0;
      closeSample();
      paintLive();
      if (state.current) prebuildPdf(state.current);
      try { window.__psSettings?.refresh?.(); } catch { /* the run log repaints the next time Settings opens */ }
      paintHistory();
      if (state.current && window.__psMaybeAutoFlag?.(state.current)) refreshRaceFlag(true);
      void pullServer();
    } catch { /* the live end screen still opens */ }
  },
  version: PREVIEW.version,
});

if (location.pathname.includes("/pacesetter")) {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
}
