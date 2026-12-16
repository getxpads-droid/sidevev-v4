/* Sidevev v3.3 loader: logo outline that fills bottom-to-top with real loading progress (0-100%), every visit. */
(function () {
  var root = document.documentElement, el = document.getElementById('intro');
  if (!el) { window.__introDone = true; return; }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rect = document.getElementById('ld-rect'), num = document.getElementById('intro-num');
  var BOTTOM = 60, TOP = -1760; /* clip rect y: empty -> full */
  var MIN = reduce ? 350 : 1350, MAX = 1600, FADE = reduce ? 250 : 500;
  var p = { fonts: 0, load: 0, img: 0 }, shown = 0, t0 = performance.now(), fin = false, finished = false;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { p.fonts = 1; }); else p.fonts = 1;
  function imgReady() { p.img = 1; }
  var im = document.querySelector('.bgx img');
  if (!im || im.complete) p.img = 1; else { im.addEventListener('load', imgReady); im.addEventListener('error', imgReady); }
  if (document.readyState === 'complete') p.load = 1; else addEventListener('load', function () { p.load = 1; });
  function draw(v) {
    if (rect) rect.setAttribute('y', (BOTTOM - (BOTTOM - TOP) * v).toFixed(1));
    if (num) num.textContent = String(Math.round(v * 100));
  }
  function done() {
    if (finished) return; finished = true;
    draw(1);
    root.classList.add('intro-done');
    window.__introDone = true;
    document.dispatchEvent(new CustomEvent('sv:intro-done'));
    setTimeout(function () { root.classList.remove('intro-on'); root.classList.add('intro-skip'); }, FADE + 50);
  }
  function tick(now) {
    if (fin) return;
    var t = now - t0;
    var real = p.fonts * .3 + p.img * .45 + p.load * .25;
    /* never run ahead of the minimum time, never lag behind it too much */
    var goal = Math.min(real, Math.min(1, t / MIN));
    if (t >= MAX) goal = 1;
    shown += (goal - shown) * (reduce ? 1 : 0.12);
    if (goal - shown < 0.004) shown = goal;
    draw(shown);
    if (shown >= 1 && t >= MIN) { fin = true; draw(1); setTimeout(done, reduce ? 60 : 120); return; }
    requestAnimationFrame(tick);
  }
  draw(0);
  requestAnimationFrame(tick);
  setTimeout(function () { if (!finished) { fin = true; done(); } }, 3100);
  /* back/forward cache restore: don't show a stale loader */
  addEventListener('pageshow', function (e) { if (e.persisted) { fin = true; done(); root.classList.remove('intro-on'); root.classList.add('intro-skip'); } });
})();
