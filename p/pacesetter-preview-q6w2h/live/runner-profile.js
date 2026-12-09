/* Shared runner profile for the GymBoss hub and PaceSetter.
   Same UI, same localStorage keys, so a profile set in one shows in the other.
   Sex, age, birth year, weight, and heart rate are searchable comboboxes in two rows.
   Changing age or birth year writes the other from the calendar year.
   Opening a saved pair does not rewrite it. */
(function (global) {
  var PROFILE_KEY = "la.runnerProfile";
  var EFFORT_KEY = "la.runnerEfforts";
  var HUNT3 = {
    M: { 50: 54.8, 60: 50.2, 70: 46.0 },
    F: { 50: 43.8, 60: 39.5, 70: 36.9 }
  };

  function lang() {
    try {
      var s = localStorage.getItem("ps.lang");
      if (s === "es" || s === "en") return s;
    } catch (e) {}
    return /^es/i.test(document.documentElement.lang || navigator.language || "") ? "es" : "en";
  }

  /* Write <html lang> only when it changes. Any write, even the same value, queues a
     MutationRecord; agent.js observes lang (relabel -> renderMeter -> capLog -> data-eyes)
     and mountOnRunner's paint observes data-eyes, so an unconditional write looped forever
     once the RunningMan panel opened. */
  function setLang() {
    var l = lang(), h = document.documentElement;
    if (h.lang !== l) h.lang = l;
  }

  function read(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || "null");
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function blank() {
    return { name: "", sex: "", age: "", birthYear: "", weightKg: "", hrRest: "", hrMax: "" };
  }

  function profile() {
    return Object.assign(blank(), read(PROFILE_KEY, {}));
  }

  function efforts() {
    var list = read(EFFORT_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function resolvedAge(p) {
    var age = Number(p.age);
    if (age >= 10 && age < 120) return age;
    var year = Number(p.birthYear);
    if (year >= 1900 && year <= new Date().getFullYear()) return new Date().getFullYear() - year;
    return null;
  }

  function bandLabel(age) {
    var api = global.PaceVO2;
    if (!api || age == null) return null;
    var decade = api.ageBand(age);
    if (decade == null) return null;
    return decade + "–" + (decade + 9);
  }

  function huntTarget(age, sex) {
    var api = global.PaceVO2;
    if (!api) return null;
    var decade = api.ageBand(age);
    var key = api.sexKey(sex);
    if (decade == null || decade < 50 || !key) return null;
    var pooled = decade >= 70;
    return { value: HUNT3[key][pooled ? 70 : decade], pooled: pooled, decade: decade };
  }

  function flagged(list) {
    return (list || efforts()).filter(function (e) {
      return e && (e.effort === "race" || e.effort === "time_trial");
    });
  }

  function personOf(p) {
    var api = global.PaceVO2;
    var age = resolvedAge(p);
    if (!api || age == null || !api.sexKey(p.sex)) return null;
    return {
      age: age,
      sex: p.sex,
      hrRest: Number(p.hrRest) || undefined,
      hrMaxMeasured: Number(p.hrMax) || undefined
    };
  }

  function primaryEstimate(run, person) {
    var api = global.PaceVO2;
    var rows = api.estimateRun(run, person).filter(function (e) {
      return e.confidence >= api.DEFAULTS.minConfidence;
    });
    var pools = [
      rows.filter(function (e) { return e.tier === "A_race"; }),
      rows.filter(function (e) { return e.tier === "A_cooper" || e.tier === "A_1_5mile"; }),
      rows.filter(function (e) { return e.tier.indexOf("B_") === 0; })
    ];
    var pool = pools.filter(function (g) { return g.length; })[0];
    if (!pool) return null;
    pool.sort(function (a, b) { return b.vo2max - a.vo2max || b.confidence - a.confidence; });
    return pool[0];
  }

  function seriesPoints(p) {
    var person = personOf(p || profile());
    if (!person) return [];
    return flagged().map(function (run) {
      var best = primaryEstimate(run, person);
      if (!best) return null;
      return {
        id: run.id,
        date: run.date,
        vo2: best.vo2max,
        confidence: best.confidence,
        method: best.method,
        distance_m: run.distance_m,
        duration_s: run.duration_s
      };
    }).filter(Boolean).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  function clock(seconds) {
    var s = Math.round(Number(seconds) || 0);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function runPhrase(run) {
    if (!run) return "";
    var km = (Number(run.distance_m) / 1000).toFixed(2);
    return km + " km · " + clock(run.duration_s) + " · " + (run.date || "");
  }

  function sourceRun(est) {
    var roll = est && est.roll;
    if (!roll) return null;
    var rows = (roll.estimates || []).filter(function (e) {
      return e.vo2max === roll.vo2maxEstimate && e.method === roll.source && e.runId;
    });
    rows.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var hit = rows[0];
    if (!hit) return null;
    var stored = efforts().filter(function (e) { return e.id === hit.runId; })[0];
    return stored || { id: hit.runId, date: hit.date, distance_m: null, duration_s: null };
  }

  function estimateFor(p, list) {
    var api = global.PaceVO2;
    var age = resolvedAge(p);
    if (!api || age == null || !api.sexKey(p.sex)) return null;
    var runs = flagged(list);
    if (!runs.length) return null;
    var person = {
      age: age,
      sex: p.sex,
      hrRest: Number(p.hrRest) || undefined,
      hrMaxMeasured: Number(p.hrMax) || undefined
    };
    var roll = api.rollingEstimate(runs, person);
    if (!roll || roll.vo2maxEstimate == null || !roll.percentile) return null;
    var friend = api.targetVO2max(age, p.sex);
    var hunt = huntTarget(age, p.sex);
    return {
      roll: roll,
      friend: friend,
      friendGap: friend == null ? null : Math.round((friend - roll.vo2maxEstimate) * 10) / 10,
      hunt: hunt,
      huntGap: hunt ? Math.round((hunt.value - roll.vo2maxEstimate) * 10) / 10 : null,
      band: bandLabel(age)
    };
  }

  function t(en, es) {
    return '<span class="en">' + en + "</span><span class=\"es\">" + es + "</span>";
  }

  function field(name, labelEn, labelEs, value, attrs) {
    return '<label class="rp-field rp-name"><span>' + t(labelEn, labelEs) + '</span><input name="' + name + '" value="' + esc(value) + '" autocomplete="name" enterkeyhint="done" ' + (attrs || "") + "></label>";
  }

  function nums(from, to, step) {
    var out = [], n;
    step = step || (from <= to ? 1 : -1);
    for (n = from; step > 0 ? n <= to : n >= to; n += step) out.push(String(n));
    return out;
  }

  /* Custom list, not <datalist>: iOS Safari does not show datalist suggestions.
     The text field stays at 16px so focusing it does not zoom the page. */
  function combo(name, labelEn, labelEs, value, choices, mode) {
    var id = "rp-list-" + name;
    var items = '<li role="option" data-value="" aria-selected="false">—</li>' + choices.map(function (c) {
      return '<li role="option" data-value="' + esc(c) + '" aria-selected="false">' + esc(c) + "</li>";
    }).join("");
    var pattern = mode === "numeric" ? ' pattern="[0-9]*"' : "";
    return '<label class="rp-field rp-combo"><span>' + t(labelEn, labelEs) + "</span>"
      + '<input class="rp-combo-input" type="text" inputmode="' + mode + '"' + pattern + ' enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="—" role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + id + '" value="' + esc(value) + '">'
      + '<input type="hidden" name="' + name + '" value="' + esc(value) + '">'
      + '<ul class="rp-combo-list" id="' + id + '" role="listbox" hidden>' + items + "</ul></label>";
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function gapLine(gap) {
    if (gap == null || !isFinite(gap)) return "—";
    var n = (Math.round(Math.abs(gap) * 10) / 10).toFixed(1);
    if (gap > 0) return n + " mL/kg/min " + t("below", "por debajo");
    if (gap < 0) return n + " mL/kg/min " + t("above", "por encima");
    return "0 mL/kg/min";
  }

  function readout(p) {
    var age = resolvedAge(p);
    var band = bandLabel(age);
    var api = global.PaceVO2;
    var friend = api && age != null && p.sex ? api.targetVO2max(age, p.sex) : null;
    var hunt = age != null ? huntTarget(age, p.sex) : null;
    var est = estimateFor(p);
    var huntNote = "";
    if (age != null && api && api.ageBand(age) != null && api.ageBand(age) < 50) {
      huntNote = "<p>" + t("HUNT3 stretch targets are published for ages 50 and older.", "Los objetivos de estiramiento HUNT3 están publicados para edades de 50 años en adelante.") + "</p>";
    } else if (hunt && hunt.decade >= 80) {
      huntNote = "<p>" + t("HUNT3 pools ages 70 and older, so 80–89 uses the 70+ value.", "HUNT3 agrupa las edades de 70 años en adelante, así que 80–89 usa el valor de 70+.") + "</p>";
    } else if (hunt && hunt.pooled) {
      huntNote = "<p>" + t("HUNT3 publishes this as the pooled 70+ value.", "HUNT3 publica este valor como el grupo de 70 años en adelante.") + "</p>";
    }
    var estBlock = "<p class=\"rp-est\">" + t("No flagged race or time trial yet. Only flagged runs feed the estimate.", "Todavía no hay una carrera o prueba marcada. Solo las carreras marcadas alimentan el estimado.") + "</p>";
    if (est && est.roll) {
      estBlock = '<p class="rp-est"><b>' + num(est.roll.vo2maxEstimate) + ' mL/kg/min</b> · ' + esc(est.roll.percentile.label) + " · " + t("estimate, not a lab test", "estimado, no una prueba de laboratorio") + "</p>"
        + "<p>" + t("Gap to FRIEND p95", "Brecha al p95 de FRIEND") + ": " + gapLine(est.friendGap) + "</p>"
        + "<p>" + t("Gap to HUNT3", "Brecha a HUNT3") + ": " + gapLine(est.huntGap) + "</p>"
        + "<p class=\"rp-src\">" + esc(est.roll.source) + " · " + t("confidence", "confianza") + " " + est.roll.confidence + "</p>";
    }
    return '<section class="rp-read">'
      + "<h2>" + t("Your band", "Tu banda") + "</h2>"
      + "<p><b>" + (band || "—") + "</b>" + (p.sex ? " · " + esc(String(p.sex).toUpperCase()) : "") + "</p>"
      + "<p>FRIEND 2022 p95: <b>" + (friend == null ? "—" : friend + " mL/kg/min") + "</b></p>"
      + "<p>HUNT3: <b>" + (hunt ? hunt.value + " mL/kg/min" : "—") + "</b> · " + t("estimate (mean + 1.645·SD)", "estimado (media + 1.645·SD)") + "</p>"
      + huntNote
      + estBlock
      + "</section>";
  }

  function render(root) {
    var p = profile();
    var vo2 = root.getAttribute("data-vo2") || "./vo2max.html#vo2-pct";
    var yearNow = new Date().getFullYear();
    root.innerHTML = '<form class="rp-card" id="rp-form" autocomplete="off">'
      + "<h1>" + t("Runner profile", "Perfil de corredor") + "</h1>"
      + "<p class=\"rp-lead\">" + t("One profile for GymBoss and PaceSetter. The age band is chosen from the VO2max table.", "Un perfil para GymBoss y PaceSetter. La banda de edad se elige de la tabla de VO2max.") + "</p>"
      + field("name", "Name (optional)", "Nombre (opcional)", p.name)
      + '<div class="rp-row">'
      + combo("sex", "Sex", "Sexo", p.sex, ["M", "F"], "text")
      + combo("age", "Age", "Edad", p.age, nums(18, 100), "numeric")
      + combo("birthYear", "Birth year", "Año", p.birthYear, nums(yearNow - 18, yearNow - 100, -1), "numeric")
      + "</div>"
      + '<div class="rp-row">'
      + combo("weightKg", "Weight kg", "Peso kg", p.weightKg, nums(30, 200), "numeric")
      + combo("hrRest", "Resting HR", "FC reposo", p.hrRest, nums(30, 120), "numeric")
      + combo("hrMax", "Max HR", "FC máx", p.hrMax, nums(100, 220), "numeric")
      + "</div>"
      + '<div id="rp-read">' + readout(p) + "</div>"
      + '<p><a class="rp-link" href="' + esc(vo2) + '">' + t("VO2max table for your band", "Tabla de VO2max de tu banda") + "</a></p>"
      + '<p><a class="rp-link" href="' + esc(root.getAttribute("data-proxy") || "./vo2-proxy.html") + '">' + t("VO2 Max Proxy", "Proxy VO2 Max") + "</a></p>"
      + '<p class="rp-src">FRIEND: <a href="https://doi.org/10.1016/j.mayocp.2021.08.020">Kaminsky et al., Mayo Clinic Proceedings, 2022</a>. HUNT3: <a href="https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0064319">Loe et al., PLoS ONE, 2013</a>.</p>'
      + "</form>";
    setLang();
    wireCombos(root, yearNow);
  }

  function wireCombos(root, yearNow) {
    var form = root.querySelector("#rp-form");
    form.addEventListener("submit", function (ev) { ev.preventDefault(); });

    function hiddenOf(name) {
      return form.querySelector('input[type="hidden"][name="' + name + '"]');
    }
    function inputOf(name) {
      var hidden = hiddenOf(name);
      return hidden ? hidden.parentNode.querySelector(".rp-combo-input") : null;
    }
    function listOf(input) {
      return document.getElementById(input.getAttribute("aria-controls"));
    }
    function save() {
      var next = blank();
      Object.keys(next).forEach(function (k) {
        var el = form.elements[k];
        next[k] = el ? String(el.value).trim() : "";
      });
      write(PROFILE_KEY, next);
      root.querySelector("#rp-read").innerHTML = readout(next);
    }
    function paint(name, value) {
      var hidden = hiddenOf(name);
      var input = inputOf(name);
      if (!hidden || !input) return;
      hidden.value = value;
      input.value = value;
    }
    /* link is true only when the person changes age or birth year.
       Loading a stored pair (for example 67 and 1958) does not rewrite it. */
    function setValue(name, value, link) {
      paint(name, value);
      if (!link) return;
      if (name === "age") paint("birthYear", value ? String(yearNow - Number(value)) : "");
      else if (name === "birthYear") {
        var age = value ? String(yearNow - Number(value)) : "";
        if (!value || (Number(age) >= 18 && Number(age) <= 100)) paint("age", age);
      }
    }
    function closeList(input) {
      var list = listOf(input);
      if (list) list.hidden = true;
      input.setAttribute("aria-expanded", "false");
    }
    function highlight(list, match) {
      var hit = null;
      [].forEach.call(list.children, function (li) {
        var on = match(li, hit);
        if (on) hit = li;
        li.classList.toggle("is-on", on);
        li.setAttribute("aria-selected", on ? "true" : "false");
      });
      if (hit) list.scrollTop = Math.max(0, hit.offsetTop - 4);
      return hit;
    }
    function showAll(input) {
      var hidden = input.parentNode.querySelector('input[type="hidden"]');
      var list = listOf(input);
      var current = hidden.value;
      [].forEach.call(list.children, function (li) { li.hidden = false; });
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
      highlight(list, function (li) { return current !== "" && li.getAttribute("data-value") === current; });
    }
    function filterList(input) {
      var q = input.value.trim().toLowerCase();
      var list = listOf(input);
      var shown = 0;
      [].forEach.call(list.children, function (li) {
        var v = (li.getAttribute("data-value") || "").toLowerCase();
        var ok = q ? v.indexOf(q) === 0 : true;
        li.hidden = !ok;
        if (ok) shown++;
      });
      list.hidden = false;
      highlight(list, function (li, hit) { return !hit && !li.hidden; });
      list.hidden = shown === 0;
      input.setAttribute("aria-expanded", list.hidden ? "false" : "true");
    }
    function moveHighlight(input, dir) {
      var list = listOf(input);
      var items = [].filter.call(list.children, function (li) { return !li.hidden; });
      if (!items.length) return;
      var i = -1;
      items.forEach(function (li, idx) { if (li.classList.contains("is-on")) i = idx; });
      if (i < 0) i = dir > 0 ? -1 : items.length;
      i = Math.max(0, Math.min(items.length - 1, i + dir));
      highlight(list, function (li) { return li === items[i]; });
    }
    function applyChoice(input, value) {
      var hidden = input.parentNode.querySelector('input[type="hidden"]');
      if (value !== hidden.value) setValue(hidden.name, value, hidden.name === "age" || hidden.name === "birthYear");
      else input.value = hidden.value;
      closeList(input);
      save();
    }
    function commit(input) {
      var hidden = input.parentNode.querySelector('input[type="hidden"]');
      var q = input.value.trim();
      var match = null;
      [].forEach.call(listOf(input).children, function (li) {
        if ((li.getAttribute("data-value") || "").toLowerCase() === q.toLowerCase()) match = li;
      });
      if (!q) applyChoice(input, "");
      else if (match) applyChoice(input, match.getAttribute("data-value"));
      else {
        input.value = hidden.value;
        closeList(input);
      }
    }
    form.querySelector('input[name="name"]').addEventListener("input", save);
    form.querySelectorAll(".rp-combo-input").forEach(function (input) {
      var freshType = false;
      input.addEventListener("focus", function () {
        form.querySelectorAll(".rp-combo-input").forEach(function (other) {
          if (other !== input) closeList(other);
        });
        showAll(input);
        freshType = true;
        /* Select-all is reliable on desktop. iOS Safari often drops it when the
           keyboard opens, so the first typed character replaces the old value. */
        try { input.setSelectionRange(0, input.value.length); } catch (e) {}
      });
      input.addEventListener("beforeinput", function (ev) {
        if (!freshType || ev.inputType !== "insertText") { freshType = false; return; }
        freshType = false;
        var allSelected = input.selectionStart === 0 && input.selectionEnd === input.value.length;
        if (allSelected || !input.value || input.selectionStart !== input.selectionEnd) return;
        ev.preventDefault();
        input.value = ev.data || "";
        filterList(input);
      });
      input.addEventListener("input", function () { filterList(input); });
      input.addEventListener("keydown", function (ev) {
        var list = listOf(input);
        if (ev.key === "ArrowDown") {
          ev.preventDefault();
          if (list.hidden) showAll(input);
          moveHighlight(input, 1);
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          moveHighlight(input, -1);
        } else if (ev.key === "Enter") {
          ev.preventDefault();
          var on = list.querySelector("li.is-on:not([hidden])");
          if (on && !list.hidden) applyChoice(input, on.getAttribute("data-value"));
          else commit(input);
        } else if (ev.key === "Escape") {
          input.value = input.parentNode.querySelector('input[type="hidden"]').value;
          closeList(input);
        }
      });
      input.addEventListener("blur", function () {
        setTimeout(function () {
          if (document.activeElement === input) return;
          commit(input);
        }, 150);
      });
    });
    form.querySelectorAll(".rp-combo-list li").forEach(function (li) {
      /* preventDefault on pointerdown keeps focus in the field. iOS Safari
         otherwise blurs the input and hides the list before the tap lands. */
      li.addEventListener("pointerdown", function (ev) {
        ev.preventDefault();
        var input = form.querySelector('[aria-controls="' + li.parentNode.id + '"]');
        applyChoice(input, li.getAttribute("data-value"));
      });
    });
  }

  function effortFromRun(run, on) {
    if (!run) return null;
    var moving = Number(run.movingS || run.elapsedS || 0);
    var dist = Number(run.distM || 0);
    if (!(dist > 0) || !(moving > 0)) return null;
    return {
      id: run.runId || ("run-" + (run.startMs || Date.now())),
      date: new Date(run.startMs || Date.now()).toISOString().slice(0, 10),
      mode: run.treadmill ? "treadmill" : "gps",
      distance_m: dist,
      duration_s: moving,
      gpsAccuracy_m: run.treadmill ? null : 8,
      netElevation_m: run.elev && run.elev.gainM ? Number(run.elev.gainM) : 0,
      effort: on ? "race" : "easy",
      splits: []
    };
  }

  function mountFlag(el, getRun) {
    if (!el) return;
    function draw() {
      var run = getRun ? getRun() : null;
      var id = run && (run.runId || ("run-" + run.startMs));
      var on = efforts().some(function (e) { return e.id === id && (e.effort === "race" || e.effort === "time_trial"); });
      var est = estimateFor(profile());
      var estHtml = est && est.roll
        ? '<p class="rp-est"><b>' + num(est.roll.vo2maxEstimate) + " mL/kg/min</b> · " + esc(est.roll.percentile.label) + "<br>"
          + t("Gap to FRIEND p95", "Brecha al p95 de FRIEND") + ": " + gapLine(est.friendGap) + "<br>"
          + t("Gap to HUNT3", "Brecha a HUNT3") + ": " + gapLine(est.huntGap) + "<br>"
          + t("estimate, not a lab test", "estimado, no una prueba de laboratorio") + "</p>"
        : "";
      el.innerHTML = '<label class="rp-flag"><input type="checkbox"' + (on ? " checked" : "") + "> "
        + t("Race or all-out time trial", "Carrera o prueba de tiempo a tope") + "</label>"
        + '<p class="rp-caution">' + t("All-out efforts can be risky. Check with your doctor first, especially with heart conditions or if you're new to hard exercise.", "Los esfuerzos a tope pueden ser riesgosos. Consulte primero a su médico, sobre todo si tiene problemas del corazón o si apenas empieza con el ejercicio intenso.") + "</p>"
        + estHtml;
      setLang();
      el.querySelector("input").addEventListener("change", function (ev) {
        var built = effortFromRun(getRun ? getRun() : null, ev.target.checked);
        if (!built) return;
        var list = efforts().filter(function (e) { return e.id !== built.id; });
        if (ev.target.checked) list.push(built);
        write(EFFORT_KEY, list);
        draw();
      });
    }
    draw();
  }

  function num(v) {
    return (Math.round(Number(v) * 10) / 10).toFixed(1);
  }

  function percentileTablesHtml() {
    var api = global.PaceVO2;
    if (!api) return "";
    var bands = [50, 60, 70, 80];
    var cols = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95];
    function grid(sex) {
      var head = "<th>" + t("Age", "Edad") + "</th>" + cols.map(function (c) {
        return '<th' + (c === 95 ? ' class="p95"' : "") + ">p" + c + "</th>";
      }).join("");
      var body = bands.map(function (b) {
        var cells = cols.map(function (c) {
          var v = api.FRIEND_2022_TM[sex][b][api.PCTS.indexOf(c)];
          return "<td" + (c === 95 ? ' class="p95"' : "") + ">" + v.toFixed(1) + "</td>";
        }).join("");
        return "<tr><th>" + b + "–" + (b + 9) + "</th>" + cells + "</tr>";
      }).join("");
      var cap = sex === "M" ? t("Men", "Hombres") : t("Women", "Mujeres");
      return '<div class="pct-wrap"><table><caption>' + cap + "</caption><thead><tr>" + head + "</tr></thead><tbody>" + body + "</tbody></table></div>";
    }
    return '<section class="pct"><h2>' + t("VO2max by age: 50th to 95th percentile", "VO2max por edad: percentil 50 a 95") + "</h2>" + grid("M") + grid("F") + "</section>";
  }

  function markPercentileTables(root) {
    root = root || document;
    root.querySelectorAll(".you-mark").forEach(function (el) { el.remove(); });
    root.querySelectorAll("tr.band-me").forEach(function (tr) { tr.classList.remove("band-me"); });
    root.querySelectorAll(".you-table").forEach(function (el) { el.classList.remove("you-table"); });
    root.querySelectorAll("td.you-cell").forEach(function (td) { td.classList.remove("you-cell"); });
    var p = profile();
    var est = estimateFor(p);
    var api = global.PaceVO2;
    var age = resolvedAge(p);
    var sex = api && api.sexKey(p.sex);
    var decade = api && age != null ? api.ageBand(age) : null;
    if (!est || !sex || decade == null || decade < 50) return;
    var value = est.roll.vo2maxEstimate;
    var bandText = decade + "-" + (decade + 9);
    var n = num(value);
    root.querySelectorAll("table").forEach(function (table) {
      var cap = (table.querySelector("caption") || {}).textContent || "";
      var tableSex = /women|mujeres/i.test(cap) ? "F" : (/men|hombres/i.test(cap) ? "M" : "");
      if (tableSex !== sex) return;
      var row = null;
      table.querySelectorAll("tbody tr").forEach(function (tr) {
        var label = ((tr.querySelector("th") || {}).textContent || "").replace(/\u2013/g, "-").replace(/\u2014/g, "-").trim();
        if (label === bandText) row = tr;
      });
      if (!row) return;
      var wrap = table.closest(".pct-wrap");
      if (wrap) wrap.classList.add("you-table");
      row.classList.add("band-me");
      var tds = [].slice.call(row.querySelectorAll("td"));
      var vals = tds.map(function (td) { return parseFloat(td.textContent); });
      if (!vals.length) return;
      var textEn, textEs, anchor, left;
      if (value < vals[0]) {
        textEn = "You: below 50th";
        textEs = "Tú: bajo el percentil 50";
        anchor = tds[0];
        left = "30%";
      } else if (value > vals[vals.length - 1]) {
        var hunt = huntTarget(age, sex);
        var extra = hunt ? " · HUNT3 " + hunt.value : "";
        textEn = "You: above 95th" + extra;
        textEs = "Tú: sobre el percentil 95" + extra;
        anchor = tds[tds.length - 1];
        left = "55%";
      } else {
        var pct = api.percentileFor(value, age, sex);
        textEn = "You: " + n + " (" + (pct ? pct.label : "") + ")";
        textEs = "Tú: " + n + " (~" + (pct ? Math.round(pct.percentile) : "") + ")";
        var i = 0;
        while (i < vals.length - 1 && value > vals[i + 1]) i++;
        if (i >= vals.length - 1 || value <= vals[i]) {
          anchor = tds[Math.min(i, tds.length - 1)];
          left = "50%";
        } else {
          var f = (value - vals[i]) / (vals[i + 1] - vals[i]);
          anchor = tds[i + 1];
          left = ((f - 0.5) * 100) + "%";
        }
      }
      var mark = document.createElement("span");
      mark.className = "you-mark";
      mark.innerHTML = '<span class="en">' + esc(textEn) + '</span><span class="es">' + esc(textEs) + "</span>";
      mark.style.left = left;
      anchor.classList.add("you-cell");
      anchor.appendChild(mark);
      if (wrap) {
        var focus = anchor.previousElementSibling || anchor;
        wrap.scrollLeft = Math.max(0, focus.offsetLeft - 36);
      }
    });
  }

  function chartSvg(points, friend, hunt) {
    var w = 358, h = 228, left = 36, right = 8, top = 18, bottom = 26;
    var vals = points.map(function (p) { return p.vo2; });
    if (friend != null) vals.push(friend);
    if (hunt) vals.push(hunt.value);
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var pad = Math.max(1.5, (hi - lo) * 0.14);
    lo -= pad; hi += pad;
    var times = points.map(function (p) { return new Date(p.date + "T12:00:00").getTime(); });
    var t0 = Math.min.apply(null, times), t1 = Math.max.apply(null, times);
    function xOf(ms) {
      if (!(t1 > t0)) return (left + w - right) / 2;
      return left + ((ms - t0) / (t1 - t0)) * (w - left - right);
    }
    function yOf(v) { return top + ((hi - v) / (hi - lo)) * (h - top - bottom); }
    var d = points.map(function (p, i) {
      return (i ? "L" : "M") + xOf(times[i]).toFixed(1) + " " + yOf(p.vo2).toFixed(1);
    }).join(" ");
    function ref(val, cls, label) {
      if (val == null) return "";
      var y = yOf(val).toFixed(1);
      return '<line class="' + cls + '" x1="' + left + '" x2="' + (w - right) + '" y1="' + y + '" y2="' + y + '"/>'
        + '<text class="' + cls + '" x="' + (left + 4) + '" y="' + (yOf(val) - 5).toFixed(1) + '">' + label + " " + val + "</text>";
    }
    var dots = points.map(function (p, i) {
      return '<circle class="dot" cx="' + xOf(times[i]).toFixed(1) + '" cy="' + yOf(p.vo2).toFixed(1) + '" r="4.5"><title>' + esc(p.date + " " + p.vo2) + "</title></circle>";
    }).join("");
    var es = lang() === "es";
    var first = points[0].date.slice(5), last = points[points.length - 1].date.slice(5);
    return '<svg class="rp-chart" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + (es ? "Progreso del estimado" : "Estimate progress") + '">'
      + ref(friend, "friend", "FRIEND p95")
      + ref(hunt && hunt.value, "hunt", "HUNT3")
      + '<path class="line" d="' + d + '"/>' + dots
      + '<text class="axis" x="' + left + '" y="' + (h - 8) + '">' + first + "</text>"
      + '<text class="axis" x="' + (w - right) + '" y="' + (h - 8) + '" text-anchor="end">' + last + "</text>"
      + "</svg>";
  }

  function renderProxy(root) {
    var p = profile();
    var est = estimateFor(p);
    var points = seriesPoints(p);
    var es = lang() === "es";
    setLang();
    var body;
    if (!est) {
      body = '<p class="rp-empty">' + t("No flagged race or time trial in the last 8 weeks yet. Only flagged runs feed this estimate.", "Todavía no hay una carrera o prueba marcada en las últimas 8 semanas. Solo las carreras marcadas alimentan este estimado.") + "</p>";
    } else {
      var src = sourceRun(est);
      var phrase = src && src.distance_m ? runPhrase(src) : (src && src.date) || "";
      body = '<p class="rp-est"><b>' + num(est.roll.vo2maxEstimate) + ' mL/kg/min</b></p>'
        + '<p>' + t("Confidence", "Confianza") + " " + est.roll.confidence + " · " + esc(est.roll.percentile.label) + " · " + t("band", "banda") + " " + esc(est.band || "—") + "</p>"
        + '<p>' + t("Source run", "Carrera de origen") + ": " + esc(phrase) + "</p>"
        + '<p class="rp-src">' + esc(est.roll.source) + " · " + t("best qualifying flagged effort in the last 8 weeks", "mejor esfuerzo marcado que califica en las últimas 8 semanas") + "</p>"
        + "<p>" + t("Deviation from FRIEND p95", "Desviación del p95 de FRIEND") + ": " + gapLine(est.friendGap) + "</p>"
        + "<p>" + t("Deviation from HUNT3", "Desviación de HUNT3") + ": " + gapLine(est.huntGap) + (est.hunt && est.hunt.decade >= 80 ? " · " + t("80–89 uses the pooled 70+ value", "80–89 usa el valor agrupado de 70+") : "") + "</p>"
        + "<p>" + t("estimate, not a lab test", "estimado, no una prueba de laboratorio") + "</p>"
        + (points.length ? chartSvg(points, est.friend, est.hunt) : "");
    }
    root.innerHTML = '<article class="rp-card">'
      + "<h1>" + t("VO2 Max Proxy", "Proxy VO2 Max") + "</h1>"
      + body
      + '<p class="rp-caution">' + t("All-out efforts can be risky. Check with your doctor first, especially with heart conditions or if you're new to hard exercise.", "Los esfuerzos a tope pueden ser riesgosos. Consulte primero a su médico, sobre todo si tiene problemas del corazón o si apenas empieza con el ejercicio intenso.") + "</p>"
      + percentileTablesHtml()
      + '<p><a class="rp-link" href="' + esc(root.getAttribute("data-profile") || "./runner.html") + '">' + t("Runner profile", "Perfil de corredor") + "</a></p>"
      + "</article>";
    markPercentileTables(root);
  }

  function mountOnRunner(panel) {
    if (!panel || panel.querySelector(".vo2-on-runner")) return;
    var a = document.createElement("a");
    a.className = "vo2-on-runner";
    a.id = "vo2-on-runner";
    panel.insertBefore(a, panel.firstChild);
    function paint() {
      var est = estimateFor(profile());
      setLang();
      if (!est) {
        a.href = "./runner.html";
        a.innerHTML = '<b><span class="en">Set up runner profile</span><span class="es">Configura el perfil de corredor</span></b>';
      } else {
        a.href = "./vo2-proxy.html";
        var n = (Math.round(Math.abs(est.friendGap) * 10) / 10).toFixed(1);
        var word = est.friendGap > 0 ? t("below", "por debajo") : est.friendGap < 0 ? t("above", "por encima") : "";
        a.innerHTML = "<b>VO2max " + num(est.roll.vo2maxEstimate) + "</b><span>" + (word ? n + " " + word + " FRIEND p95" : "FRIEND p95") + "</span>";
      }
      var root = document.getElementById("lea-root");
      var eye = Number(root && root.getAttribute("data-eyes")) || 0;
      var top = eye > 90 ? eye + 64 : 128;
      var limit = Math.max(96, panel.clientHeight - 168);
      a.style.top = Math.min(top, limit) + "px";
    }
    paint();
    var root = document.getElementById("lea-root");
    if (root) new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["data-eyes", "class"] });
    window.addEventListener("storage", paint);
    window.addEventListener("resize", paint);
  }

  global.RunnerProfile = {
    PROFILE_KEY: PROFILE_KEY,
    EFFORT_KEY: EFFORT_KEY,
    render: render,
    renderProxy: renderProxy,
    mountFlag: mountFlag,
    mountOnRunner: mountOnRunner,
    estimateFor: estimateFor,
    markPercentileTables: markPercentileTables,
    seriesPoints: seriesPoints,
    huntTarget: huntTarget,
    resolvedAge: resolvedAge
  };

  function boot() {
    var root = document.getElementById("runner-root");
    if (root) render(root);
    var proxy = document.getElementById("proxy-root");
    if (proxy) renderProxy(proxy);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof globalThis !== "undefined" ? globalThis : window);
