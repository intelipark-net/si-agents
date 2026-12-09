/**
 * PaceSetter live — Run report “Cooldown guide”.
 * Diagrams are the supplied SVG/PNG. Doses and links follow the source notes.
 * The 5 × 5 s chin retraction is a coach-selected starting dose, not a clinical protocol.
 */
export const RELEASE_LABEL = "v2.1.57 · build 20261114.2157";

/** Exact Medical Boss wording requested for this preview. */
export const MEDICAL_BOSS = "Sip water after your run; an electrolyte drink can help after prolonged heavy sweating. If you have chest pain, fainting or severe trouble breathing, call 911\u2014don\u2019t wait for a chat reply.";

const AHA_WARM = "https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down";
const MAYO_COOL = "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/exercise/art-20045517";
const MAYO_STRETCH = "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20546848";
const ROH_CALF = "https://roh.nhs.uk/services-information/foot-and-ankle/calf-stretching";
const SOUTH_TEES = "https://www.southtees.nhs.uk/resources/hip-stretch-in-half-kneeling/";
const HSS_HIP = "https://www.hss.edu/health-library/move-better/hip-flexor-stretch";
const RUH_HAM = "https://ruh.nhs.uk/patients/patient_information/PHY085_Pregnancy_Flexibility_Exercises.pdf";
const SHROPS_HAM = "https://www.shropscommunityhealth.nhs.uk/content/doclib/13864.pdf";
const WHITT_HAM = "https://www.whittington.nhs.uk/default.asp?c=47051";
const WWL_NECK = "https://www.wwl.nhs.uk/pdfreader/accessiblePDF/cnv-wwl-68ca8bce9edd73.73954624";
const NCM_NECK = "https://northcheshireandmersey.nhs.uk/media/emlfdohl/neck-range-of-motion-exercises-patient-advice-sheet.pdf";
const CALDERDALE = "https://plr.cht.nhs.uk/download/1077/Neck%20Strength%20and%20stability%20Exercises%20A4";
const MAYO_EAT = "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/exercise/art-20045506";
const ACSM_HYDR = "https://acsm.org/9-facts-about-hydration-electrolytes/";
const AHA_HA = "https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack";
const AHA_SIGNS = "https://www.heart.org/en/about-us/heart-attack-and-stroke-symptoms";
const MAYO_SOB = "https://www.mayoclinic.org/symptoms/shortness-of-breath/basics/when-to-see-doctor/sym-20050890";
const MAYO_FAINT = "https://www.mayoclinic.org/first-aid/first-aid-fainting/basics/art-20056606";
const MEDLINE_FAINT = "https://medlineplus.gov/ency/article/003092.htm";

function link(href, label) {
  return `<a href="${href}" rel="noopener noreferrer">${label}</a>`;
}

export function cooldownButtonHtml() {
  return `<button type="button" class="ps-cool ps-hold" data-ps-cooldown="1" aria-haspopup="dialog" aria-controls="ps-cooldown">Cooldown guide</button>`;
}

export function guideHtml() {
  return `<div class="ps-cool-bar">
      <button type="button" class="ps-cool-back" data-ps-cool-close="1">Back</button>
      <p class="ps-cool-build">${RELEASE_LABEL}</p>
    </div>
    <article class="ps-cool-doc">
      <h1 id="ps-cool-title">Cooldown guide</h1>
      <p class="ps-cool-kicker">Gentle guide after a run. Form cues only. Not medical advice. These steps are not claimed to prevent injury.</p>

      <figure class="ps-cool-figure">
        <img src="./img/cooldown-guide.svg?v=v2155" width="900" height="1280" alt="Five post-run panels: an easy walk, a wall calf stretch with the back heel down, a half-kneeling hip flexor stretch with the knee on a pad, a seated hamstring stretch with the heel on the floor and the toes up, and a gentle chin tuck that glides straight backward.">
        <figcaption>Diagram of the five steps. The same steps are written below so you can select the text. <a href="./img/cooldown-guide.png?v=v2155">PNG of this diagram</a>.</figcaption>
      </figure>

      <h2>1. Easy walk</h2>
      <p class="ps-cool-dose">About 5 minutes</p>
      <p>Walk in a relaxed way until your breathing settles. Keep your arms loose and your posture upright and comfortable. Slow the pace gradually. Keep moving — do not stop abruptly. Breathe normally.</p>
      <p class="ps-cool-figdesc">In the drawing, a side-view figure walks to the right: one foot is forward, the arms are loose, and both feet meet a ground line.</p>
      <p class="ps-cool-src">About 5 minutes is the low end of the 5–10 minute cool-down walk, not a different protocol. ${link(AHA_WARM, "American Heart Association — warm-up and cool-down")} says to reduce walking speed for 5–10 minutes, and that stopping suddenly can make you light-headed as heart rate and blood pressure drop. ${link(MAYO_COOL, "Mayo Clinic — exercise warm-up and cool-down")} says that after a run you can walk briskly for 5 to 10 minutes. That Mayo page also notes that studies have not regularly shown stretching prevents muscle soreness or injury.</p>

      <h2>2. Wall calf stretch</h2>
      <p class="ps-cool-dose">30 seconds each side</p>
      <p>Hands on a wall. Front knee bent. Back leg straight. The back heel stays on the floor and the toes point forward. Do not bounce. Stop if you feel sharp pain.</p>
      <p class="ps-cool-figdesc">In the drawing, the hands reach a vertical wall, the front knee is bent, the back leg is straight, and a green dot marks the back heel on the floor (“heel down”).</p>
      <p class="ps-cool-src">${link(ROH_CALF, "Royal Orthopaedic Hospital NHS — calf stretching")}: keep the heel touching the ground, hold about 30 seconds with the knee straight, and do not bounce. ${link(MAYO_STRETCH, "Mayo Clinic — stretching guide")}: back knee straight, back heel on the floor, hold about 30 seconds. ${link(AHA_WARM, "American Heart Association")}: do not bounce; a stretch hold of about 10–30 seconds is the range they describe.</p>

      <h2>3. Half-kneeling hip flexor stretch</h2>
      <p class="ps-cool-dose">30 seconds each side</p>
      <p>Rear knee on a pad under the hip. Front foot flat, shin upright. Torso tall, with a gentle posterior pelvic tuck and a neutral back. No arched low back. No deep forced lunge.</p>
      <p class="ps-cool-figdesc">In the drawing, the rear knee rests on a green pad, the rear foot is behind on the floor, the front foot is flat, the torso is upright, and a small arrow marks a gentle pelvic tuck.</p>
      <p class="ps-cool-src">${link(MAYO_STRETCH, "Mayo Clinic — stretching guide")}: kneel on one knee, cushion the kneecap, the other foot forward, back straight, lean forward, hold about 30 seconds. ${link(SOUTH_TEES, "South Tees NHS — hip stretch in half kneeling")}: half-kneeling hip stretch, with a cushion or pillow under the knee if you need it. ${link(HSS_HIP, "Hospital for Special Surgery — hip flexor stretch")}: tuck the pelvis by contracting the glutes, then shift forward with the back straight, and hold about 30 seconds each side. This guide keeps the tuck gentle and does not use a deep forced lunge.</p>

      <h2>4. Seated hamstring stretch</h2>
      <p class="ps-cool-dose">30 seconds each side</p>
      <p>Sit near the edge of a stable chair. One leg is nearly straight, with the heel resting on the floor and the toes lifted. The other foot is flat and grounded. Hinge forward from the hips and keep the back long. Do not reach for the toes. Do not round the back.</p>
      <p class="ps-cool-figdesc">In the drawing, the hip sits on the chair, the extended heel is on the floor with the toes up, and the other foot is flat on the floor. The hands stay toward the thigh, not the toes.</p>
      <p class="ps-cool-src">${link(RUH_HAM, "Royal United Hospitals Bath NHS")} pregnancy flexibility leaflet: one leg straight with the heel remaining on the floor, hold 30 seconds. ${link(SHROPS_HAM, "Shropshire Community Health NHS — seated hamstring stretch")}: one leg out straight with the foot pointing up, the other foot flat on the floor, back straight, hold 30 seconds on each leg. ${link(WHITT_HAM, "Whittington NHS")}: point the toes toward the sky and hold about 30 seconds on each leg (their sheet shows two holds; this guide uses one 30-second hold each side).</p>

      <h2>5. Gentle chin tuck</h2>
      <p class="ps-cool-dose">5 repetitions, hold 5 seconds each. Coach-selected starting dose, not a clinical protocol.</p>
      <p>This is a gentle horizontal chin retraction. Side view, eyes level. Glide the head straight backward and make a soft double chin. Do not tip the chin up or down. Do not pull the chin to the chest. Stop for dizziness.</p>
      <p class="ps-cool-figdesc">In the drawing, the face looks left. A dashed head is the start and a solid head is farther back. One arrow points backward only (“glide back only”). A level line marks the eyes. The head does not nod.</p>
      <p class="ps-cool-src">The backward glide, with no tip up or down, is the form in ${link(WWL_NECK, "Wrightington, Wigan and Leigh NHS — level 1 neck exercises")} (stop if you feel dizzy or unwell) and ${link(NCM_NECK, "North Cheshire and Mersey NHS — neck range of motion")}. Hold times in those leaflets differ (often about 1–2 seconds, repeated more times). ${link(CALDERDALE, "Calderdale and Huddersfield NHS")} describes some seated chin tucks held 5–10 seconds. Five holds of 5 seconds sits inside that 5–10 second band and is a coach-selected starting dose for one short set after a run. No cited source prescribes “5 holds of 5 seconds” as a fixed clinical protocol.</p>

      <h2>Safety</h2>
      <p class="ps-cool-safety">Keep stretches gentle. Breathe normally. No forced range. Stop for sharp pain, numbness, or dizziness.</p>
      <p class="ps-cool-src">${link(MAYO_STRETCH, "Mayo Clinic — stretching guide")}: warm muscles are preferred; move gently and slowly; don’t bounce; breathe; if you feel pain you have gone too far; hold about 30 seconds; do both sides. ${link(AHA_WARM, "American Heart Association — warm-up and cool-down")}: stretch strong but not painful, do not bounce, breathe while you stretch, hold about 10–30 seconds. ${link(MAYO_COOL, "Mayo Clinic — warm-up and cool-down")}: stretching has not regularly been shown to prevent muscle soreness or injury.</p>

      <h2>Hydration and emergencies</h2>
      <p class="ps-cool-medical">${MEDICAL_BOSS}</p>
      <p class="ps-cool-src">Hydration: ${link(MAYO_EAT, "Mayo Clinic — eating and exercise")} says to drink fluids before, during, and after exercise. Water is generally the best replacement. If you exercise for more than 60 minutes, Mayo says a sports drink can help keep electrolyte balance. ${link(ACSM_HYDR, "American College of Sports Medicine — hydration and electrolytes")} says most people training under about 60–90 minutes are unlikely to need an electrolyte product, and that after heavy sweating an electrolyte drink is a convenient way to replace sodium (salty food can do that too). The line above is for after a run, and the electrolyte drink is for prolonged heavy sweating.</p>
      <p class="ps-cool-src">Emergencies: ${link(AHA_HA, "American Heart Association — warning signs of a heart attack")} lists chest discomfort and shortness of breath and says to call 911 rather than wait. ${link(AHA_SIGNS, "American Heart Association — heart attack, stroke, and cardiac arrest symptoms")} says to call 911 if those warning signs are present, including sudden loss of responsiveness or no normal breathing. ${link(MAYO_SOB, "Mayo Clinic — shortness of breath")}: call 911 for severe shortness of breath, or shortness of breath with chest pain or fainting. ${link(MAYO_FAINT, "Mayo Clinic — fainting first aid")}: treat loss of consciousness as an emergency until the cause is known; call 911 if the person is not breathing or does not wake within a minute. ${link(MEDLINE_FAINT, "MedlinePlus — fainting")}: call 911 if the person who fainted has chest pain or does not become alert quickly.</p>
    </article>`;
}

export function isGuideOpen() {
  const el = document.getElementById("ps-cooldown");
  return !!el && !el.hidden;
}

function focusables(root) {
  return [...root.querySelectorAll("button, a[href]")].filter((n) => !n.disabled && n.tabIndex >= 0);
}

function onGuideKey(e) {
  if (!isGuideOpen()) return;
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    document.dispatchEvent(new CustomEvent("ps-cooldown-close"));
    return;
  }
  if (e.key !== "Tab") return;
  const root = document.getElementById("ps-cooldown");
  const items = focusables(root);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || !root.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}

export function ensureGuide() {
  let el = document.getElementById("ps-cooldown");
  if (el) return el;
  el = document.createElement("div");
  el.id = "ps-cooldown";
  el.className = "ps-cool-sheet";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "ps-cool-title");
  el.hidden = true;
  el.innerHTML = guideHtml();
  el.querySelector(".ps-cool-back")?.setAttribute("aria-label", "Back to run report");
  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-ps-cool-close]")) {
      e.preventDefault();
      document.dispatchEvent(new CustomEvent("ps-cooldown-close"));
    }
  });
  document.body.appendChild(el);
  document.addEventListener("keydown", onGuideKey, true);
  return el;
}

export function openGuide() {
  const el = ensureGuide();
  el.hidden = false;
  for (const child of document.body.children) {
    if (child !== el) child.inert = true;
  }
  const back = el.querySelector(".ps-cool-back");
  back?.focus();
}

export function closeGuide() {
  const el = document.getElementById("ps-cooldown");
  if (el) el.hidden = true;
  for (const child of document.body.children) child.inert = false;
}
