/* SPECIAL: looping showcase video of the fictional "Fjellull" 3D online store (design example).
   Lazy: sources are attached only when the frame is near the viewport; paused off-screen.
   Phones get the 9:16 cut, larger screens the 16:10 cut. Reduced motion: poster image only.
   Plays at a calmer 0.85x pace so the 14s walkthrough loops less frequently. */
(function () {
  var box = document.querySelector('.sv-media'); if (!box) return;
  var v = box.querySelector('video'); if (!v) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.parentNode.removeChild(v); return; }
  var mq = matchMedia('(max-width:700px)'), cut = null, near = false;
  var base = box.getAttribute('data-base') || '', q = box.getAttribute('data-q') || '';
  v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  function setPace() { try { v.playbackRate = 0.85; } catch (e) {} }
  function play() { setPace(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function setSrc() {
    var c = mq.matches ? 'mobile' : 'desktop'; if (c === cut) return; cut = c;
    var f = base + 'fjellull-3d-' + c;
    v.innerHTML = '<source src="' + f + '.webm' + q + '" type="video/webm; codecs=vp9"><source src="' + f + '.mp4' + q + '" type="video/mp4">';
    v.poster = f + '-poster.webp' + q; box.classList.remove('is-playing'); v.load(); if (near) play();
  }
  v.addEventListener('loadedmetadata', setPace);
  v.addEventListener('playing', function () { setPace(); box.classList.add('is-playing'); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      near = es[0].isIntersecting;
      if (near) { if (!cut) setSrc(); play(); } else if (cut) v.pause();
    }, { rootMargin: '250px 0px' }).observe(box);
  } else { near = true; setSrc(); }
  if (mq.addEventListener) mq.addEventListener('change', function () { if (cut) setSrc(); });
  document.addEventListener('visibilitychange', function () { if (!cut) return; if (document.hidden) v.pause(); else if (near) play(); });
})();
