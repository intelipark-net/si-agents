/* At each run start, choose the piece. The pool is every track in Settings.
   A manual radio pick (ps.musicManual=1) is used once, then the next start
   is random again and will not repeat the piece that just played.
   ?track= still wins. setTrack only changes the file, not the audio graph. */
(function () {
  var PIECES = [
    "vivaldi-winter-1",
    "egmont-overture",
    "magic-flute-overture",
    "eroica-3-scherzo",
    "dvorak-9-4-allegro-con-fuoco",
    "beethoven-5-1-allegro-con-brio",
    "dvorak-9-1-adagio-allegro-molto",
    "eroica-4-finale",
    "vivaldi-summer-3-presto",
    "vivaldi-autumn-3-allegro",
    "coriolan-overture"
  ];
  function known(id) {
    return typeof id === "string" && PIECES.indexOf(id) >= 0;
  }
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) { /* private mode */ }
  }
  function markRadio(id) {
    var nodes = document.querySelectorAll('#set-tracks input[name="ps-track"]');
    for (var i = 0; i < nodes.length; i++) nodes[i].checked = nodes[i].value === id;
  }
  function apply(id) {
    write("ps.musicTrack", id);
    try { window.__psSetTrack && window.__psSetTrack(id); } catch (e) { /* player not ready */ }
    markRadio(id);
    return id;
  }
  function randomExcept(prev) {
    var pool = [];
    for (var i = 0; i < PIECES.length; i++) if (PIECES[i] !== prev) pool.push(PIECES[i]);
    if (!pool.length) return prev && known(prev) ? prev : PIECES[0];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function nextTrack() {
    var params;
    try { params = new URLSearchParams(location.search); } catch (e) { params = null; }
    var fromUrl = params && params.get("track");
    if (known(fromUrl)) return apply(fromUrl);
    var saved = read("ps.musicTrack");
    if (!known(saved)) saved = "vivaldi-winter-1";
    if (read("ps.musicManual") === "1") {
      write("ps.musicManual", null);
      return apply(saved);
    }
    return apply(randomExcept(saved));
  }
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || t.name !== "ps-track" || !t.checked || !known(t.value)) return;
    write("ps.musicManual", "1");
  }, true);
  window.__psNextTrack = nextTrack;
  window.__psMusicPieces = PIECES.slice();
})();
