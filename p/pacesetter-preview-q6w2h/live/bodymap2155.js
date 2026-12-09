/**
 * Running-muscle map for the PaceSetter report.
 * Schematic surface anatomy (front and back), not a photograph.
 * Placement follows standard descriptions in Gray's Anatomy and
 * Neumann, Kinesiology of the Musculoskeletal System: hip extensors,
 * knee extensors, ankle plantarflexors and dorsiflexors, hip flexors,
 * trunk stabilizers, arm swing, and the ventilatory muscles.
 * Deep muscles (diaphragm, psoas, transversus abdominis, multifidus,
 * pelvic floor, quadratus lumborum) are on the Deep layer.
 */
const NAMES = {
  glute_max: ["Gluteus maximus", "Glúteo mayor"],
  glute_med: ["Gluteus medius", "Glúteo medio"],
  hipflex: ["Hip flexors", "Flexores de la cadera"],
  iliopsoas: ["Iliopsoas", "Psoas ilíaco"],
  quads: ["Quadriceps", "Cuádriceps"],
  hamstrings: ["Hamstrings", "Isquiotibiales"],
  adductors: ["Adductors", "Aductores"],
  gastroc: ["Gastrocnemius", "Gastrocnemio"],
  soleus: ["Soleus", "Sóleo"],
  tibialis: ["Tibialis anterior", "Tibial anterior"],
  peroneals: ["Peroneals", "Peroneos"],
  foot: ["Foot intrinsics", "Intrínsecos del pie"],
  rectus: ["Rectus abdominis", "Recto abdominal"],
  obliques: ["Obliques", "Oblicuos"],
  tva: ["Transversus abdominis", "Transverso del abdomen"],
  erector: ["Erector spinae", "Erectores de la columna"],
  multifidus: ["Multifidus", "Multífidos"],
  ql: ["Quadratus lumborum", "Cuadrado lumbar"],
  deltoid: ["Deltoids", "Deltoides"],
  pec: ["Pectoralis major", "Pectoral mayor"],
  lat: ["Latissimus dorsi", "Dorsal ancho"],
  trap: ["Trapezius", "Trapecio"],
  rhomboid: ["Rhomboids", "Romboides"],
  biceps: ["Biceps", "Bíceps"],
  triceps: ["Triceps", "Tríceps"],
  forearm: ["Forearms", "Antebrazos"],
  diaphragm: ["Diaphragm", "Diafragma"],
  intercostals: ["Intercostals", "Intercostales"],
  pelvic: ["Pelvic floor", "Suelo pélvico"],
};

function uiLang() {
  try {
    const l = localStorage.getItem("ps.lang");
    if (l === "es" || l === "en") return l;
  } catch { /* private mode */ }
  return /^es/i.test(navigator.language || "") ? "es" : "en";
}
function t(en, es) {
  return uiLang() === "es" ? es : en;
}
function muscleName(id) {
  const row = NAMES[id];
  return row ? (uiLang() === "es" ? row[1] : row[0]) : id;
}

/** [id, layer, cx, cy, rx, ry, rotate] in a 0 0 800 980 viewBox. Bilateral unless cx is the midline. */
const FRONT = 200;
const BACK = 600;
function side(id, layer, cx, y, rx, ry, spread, rot = 0) {
  return [
    [id, layer, cx - spread, y, rx, ry, rot],
    [id, layer, cx + spread, y, rx, ry, -rot],
  ];
}
const MUSCLE_SHAPES = [
  ...side("deltoid", "surface", FRONT, 188, 28, 22, 78, 18),
  ...side("deltoid", "surface", BACK, 196, 26, 20, 78, 12),
  ...side("pec", "surface", FRONT, 236, 36, 28, 34),
  ...side("intercostals", "surface", FRONT, 300, 22, 36, 58),
  ...side("intercostals", "surface", BACK, 300, 18, 28, 62),
  ...side("biceps", "surface", FRONT, 300, 16, 42, 108, 8),
  ...side("triceps", "surface", BACK, 310, 16, 44, 108, 8),
  ...side("forearm", "surface", FRONT, 410, 14, 48, 118, 6),
  ...side("forearm", "surface", BACK, 420, 14, 46, 118, 6),
  ["rectus", "surface", FRONT, 360, 28, 62, 0],
  ...side("obliques", "surface", FRONT, 390, 24, 48, 52),
  ...side("hipflex", "surface", FRONT, 470, 26, 28, 28),
  ...side("quads", "surface", FRONT, 590, 32, 78, 32),
  ...side("adductors", "surface", FRONT, 600, 16, 70, 14),
  ...side("tibialis", "surface", FRONT, 760, 12, 52, 30),
  ...side("peroneals", "surface", FRONT, 770, 10, 48, 48),
  ...side("peroneals", "surface", BACK, 790, 10, 40, 48),
  ...side("foot", "surface", FRONT, 900, 22, 12, 36),
  ...side("foot", "surface", BACK, 900, 22, 12, 36),
  ["trap", "surface", BACK, 210, 70, 36, 0],
  ...side("rhomboid", "surface", BACK, 268, 18, 22, 22),
  ...side("lat", "surface", BACK, 360, 46, 70, 58),
  ...side("erector", "surface", BACK, 400, 12, 80, 16),
  ...side("glute_med", "surface", BACK, 500, 28, 24, 46),
  ...side("glute_max", "surface", BACK, 555, 40, 36, 36),
  ...side("hamstrings", "surface", BACK, 680, 28, 72, 30),
  ...side("gastroc", "surface", BACK, 820, 22, 42, 28),
  ...side("gastroc", "surface", FRONT, 830, 14, 28, 34),
  ...side("soleus", "surface", BACK, 875, 16, 28, 26),
  ["diaphragm", "deep", FRONT, 318, 70, 36, 0],
  ["diaphragm", "deep", BACK, 318, 36, 64, 0],
  ...side("iliopsoas", "deep", FRONT, 455, 14, 48, 22),
  ["tva", "deep", FRONT, 400, 78, 22, 0],
  ...side("multifidus", "deep", BACK, 400, 8, 78, 10),
  ["pelvic", "deep", FRONT, 490, 36, 14, 0],
  ["pelvic", "deep", BACK, 500, 34, 12, 0],
  ...side("ql", "deep", BACK, 445, 20, 28, 36),
];

function ellipse(cx, cy, rx, ry, rot) {
  const tf = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : "";
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${tf}/>`;
}
function silhouette(cx) {
  return `<g class="ps-sil" aria-hidden="true">
    <ellipse cx="${cx}" cy="78" rx="32" ry="38"/>
    <path d="M${cx - 72} 150 Q${cx - 86} 132 ${cx - 36} 128 L${cx + 36} 128 Q${cx + 86} 132 ${cx + 72} 150
      L${cx + 64} 300 Q${cx + 48} 450 ${cx + 42} 490 L${cx + 36} 520 L${cx + 48} 860
      Q${cx + 28} 910 ${cx + 4} 908 L${cx + 2} 530 L${cx - 2} 530 L${cx - 4} 908
      Q${cx - 28} 910 ${cx - 48} 860 L${cx - 36} 520 L${cx - 42} 490
      Q${cx - 48} 450 ${cx - 64} 300 Z"/>
    <path d="M${cx - 70} 158 Q${cx - 124} 210 ${cx - 132} 340 Q${cx - 136} 450 ${cx - 112} 500
      L${cx - 96} 492 Q${cx - 108} 360 ${cx - 58} 188 Z"/>
    <path d="M${cx + 70} 158 Q${cx + 124} 210 ${cx + 132} 340 Q${cx + 136} 450 ${cx + 112} 500
      L${cx + 96} 492 Q${cx + 108} 360 ${cx + 58} 188 Z"/>
  </g>`;
}

export function bodySvg(opts = {}) {
  const deep = opts.deep !== false;
  const shapes = MUSCLE_SHAPES.filter((s) => deep || s[1] === "surface");
  const muscles = shapes.map(([id, layer, cx, cy, rx, ry, rot]) => {
    const name = muscleName(id).replace(/"/g, "");
    return `<g class="ps-muscle" data-muscle="${id}" data-layer="${layer}" role="img" aria-label="${name}">${ellipse(cx, cy, rx, ry, rot)}</g>`;
  }).join("");
  const front = t("FRONT", "FRENTE");
  const back = t("BACK", "ESPALDA");
  return `<svg class="ps-bodysvg" viewBox="0 0 800 980" role="img" aria-label="${t("Muscles used in running", "Músculos que usas al correr")}">
    <text class="ps-face" x="200" y="36" text-anchor="middle">${front}</text>
    <text class="ps-face" x="600" y="36" text-anchor="middle">${back}</text>
    ${silhouette(FRONT)}${silhouette(BACK)}
    ${muscles}
  </svg>`;
}

export function bodyFigureHtml() {
  return `<figure class="ps-bodyfig">
    ${bodySvg({ deep: false })}
    <figcaption>${t("Red marks muscles used in running. Double-tap to enlarge.", "En rojo, los músculos que usas al correr. Doble toque para agrandar.")}</figcaption>
  </figure>`;
}

function freezeReport() {
  const end = document.getElementById("endrace");
  if (!end) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "ps-hold";
  b.tabIndex = -1;
  b.setAttribute("aria-hidden", "true");
  b.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;opacity:0";
  end.appendChild(b);
  b.click();
  b.remove();
}

let light = null;
let scale = 1;
let panX = 0;
let panY = 0;
let layer = "surface";

function applyZoom() {
  const world = light?.querySelector(".ps-mlight-world");
  if (!world) return;
  world.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
}

function setLayer(next) {
  layer = next === "deep" ? "deep" : "surface";
  if (!light) return;
  light.classList.toggle("is-deep", layer === "deep");
  light.classList.toggle("is-surface", layer !== "deep");
  light.querySelectorAll("[data-layer-btn]").forEach((b) => {
    const on = b.dataset.layerBtn === layer;
    b.classList.toggle("on", on);
    b.setAttribute("aria-selected", String(on));
  });
}

function clearPick() {
  light?.querySelectorAll(".ps-muscle.is-on").forEach((el) => el.classList.remove("is-on"));
  const label = light?.querySelector(".ps-mlight-label");
  if (label) label.hidden = true;
}

function pickMuscle(id, clientX, clientY) {
  if (!light) return;
  light.querySelectorAll(".ps-muscle.is-on").forEach((el) => el.classList.remove("is-on"));
  light.querySelectorAll(`.ps-muscle[data-muscle="${id}"]`).forEach((el) => {
    if (el.dataset.layer === layer || (layer === "surface" && el.dataset.layer === "surface") || (layer === "deep" && el.dataset.layer === "deep")) {
      el.classList.add("is-on");
    }
  });
  const label = light.querySelector(".ps-mlight-label");
  const box = light.getBoundingClientRect();
  label.textContent = muscleName(id);
  label.hidden = false;
  const x = Math.min(box.width - 16, Math.max(8, clientX - box.left + 10));
  const y = Math.min(box.height - 16, Math.max(48, clientY - box.top - 36));
  label.style.left = `${x}px`;
  label.style.top = `${y}px`;
}

function ensureLight() {
  if (light) return light;
  light = document.createElement("div");
  light.id = "ps-mlight";
  light.className = "ps-mlight is-surface";
  light.hidden = true;
  light.innerHTML = `<div class="ps-mlight-bar">
      <div class="ps-mlight-seg" role="tablist" aria-label="${t("Muscle layer", "Capa muscular")}">
        <button type="button" data-layer-btn="surface" class="on" role="tab" aria-selected="true">${t("Surface", "Superficie")}</button>
        <button type="button" data-layer-btn="deep" role="tab" aria-selected="false">${t("Deep", "Profundo")}</button>
      </div>
      <button type="button" class="ps-mlight-x" aria-label="${t("Close", "Cerrar")}">×</button>
    </div>
    <div class="ps-mlight-stage"><div class="ps-mlight-world"></div></div>
    <p class="ps-mlight-label" hidden></p>`;
  document.body.appendChild(light);
  light.querySelector(".ps-mlight-x").addEventListener("click", (e) => {
    e.stopPropagation();
    closeLight();
  });
  light.querySelectorAll("[data-layer-btn]").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      clearPick();
      setLayer(b.dataset.layerBtn);
    });
  });
  const stage = light.querySelector(".ps-mlight-stage");
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".ps-muscle")) return;
    if (e.target.closest(".ps-mlight-bar")) return;
    if (e.target === stage) closeLight();
  });
  const pointers = new Map();
  let pinch = null;
  let swipe = null;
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
      applyZoom();
    } else if (pointers.size === 1 && scale > 1.05) {
      panX += e.clientX - prev.x;
      panY += e.clientY - prev.y;
      applyZoom();
    }
  });
  const endPointer = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (swipe && pointers.size === 0 && scale <= 1.05) {
      const dy = e.clientY - swipe.y;
      const dx = e.clientX - swipe.x;
      if (dy > 72 && Math.abs(dx) < 80 && Date.now() - swipe.t < 700) closeLight();
    }
    if (pointers.size === 0) swipe = null;
  };
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);
  light.addEventListener("dblclick", (e) => {
    if (e.target.closest(".ps-mlight-bar")) return;
    if (scale > 1.2) {
      scale = 1; panX = 0; panY = 0;
    } else {
      scale = 2.5;
    }
    applyZoom();
  });
  stage.addEventListener("click", (e) => {
    const hit = e.target.closest(".ps-muscle");
    if (!hit) return;
    if (hit.dataset.layer !== layer) return;
    e.stopPropagation();
    pickMuscle(hit.dataset.muscle, e.clientX, e.clientY);
  });
  return light;
}

export function openBodyLight() {
  const box = ensureLight();
  const world = box.querySelector(".ps-mlight-world");
  scale = 1; panX = 0; panY = 0; layer = "surface";
  world.innerHTML = bodySvg({ deep: true });
  setLayer("surface");
  clearPick();
  applyZoom();
  box.hidden = false;
  freezeReport();
}
export function closeLight() {
  if (light) light.hidden = true;
}
let openedAt = 0;
function openLight() {
  const now = Date.now();
  if (now - openedAt < 500) return;
  openedAt = now;
  openBodyLight();
}

export function mountBodyFigures(root) {
  if (!root) return;
  root.querySelectorAll(".ps-bodyfig").forEach((fig) => {
    if (fig.dataset.bound) return;
    fig.dataset.bound = "1";
    let last = 0;
    const go = () => openLight();
    fig.addEventListener("dblclick", (e) => {
      e.preventDefault();
      e.stopPropagation();
      go();
    });
    fig.addEventListener("pointerup", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const now = Date.now();
      const gap = now - last;
      last = now;
      if (gap > 0 && gap <= 350) {
        last = 0;
        e.preventDefault();
        go();
      }
    });
    fig.addEventListener("touchend", (e) => {
      const now = Date.now();
      const gap = now - (fig._touchAt || 0);
      fig._touchAt = now;
      if (gap > 0 && gap <= 350) {
        fig._touchAt = 0;
        e.preventDefault();
        go();
      }
    }, { passive: false });
  });
}

window.__psBody = {
  open: openBodyLight,
  close: closeLight,
  setLayer,
  pick: pickMuscle,
  zoom(n) {
    scale = Math.min(5, Math.max(1, n));
    applyZoom();
  },
  name: muscleName,
};
