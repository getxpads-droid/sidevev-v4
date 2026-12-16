/* Sidevev v4 – SPECIAL: interactive 3D storefront example (fictional store "Fjellull").
   three.js is lazy-loaded when the section approaches. Procedural knitted products (no external models),
   auto-rotate + horizontal drag, product switch with scale/slide, sizes XS–XL, colour swatches recolour the model.
   Static image fallback without WebGL or with reduced motion. Rendering pauses off-screen. */
(function () {
  var root = document.getElementById('st'); if (!root) return;
  var stage = root.querySelector('.st-stage'), canvas = document.getElementById('st-canvas');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = {
    nb: { p: [['Strikket ullue', 'Myk ull med mønsterbord', 349], ['Ullvotter', 'Varme votter med ribbestrikk', 299], ['Ullsokker', 'Tykke sokker til hytta', 189]],
      c: ['Skog', 'Lyng', 'Rust', 'Natur'], add: 'Legg i handlekurv', added: 'Lagt i handlekurven', size: 'Størrelse', colour: 'Farge', prev: 'Forrige produkt', next: 'Neste produkt', hint: 'Dra for å rotere', cart: 'Handlekurv', canvas: 'Interaktiv 3D-modell av produktet' },
    en: { p: [['Knitted wool beanie', 'Soft wool with a pattern band', 349], ['Wool mittens', 'Warm rib-knit mittens', 299], ['Wool socks', 'Thick socks for the cabin', 189]],
      c: ['Forest', 'Heather', 'Rust', 'Natural'], add: 'Add to cart', added: 'Added to cart', size: 'Size', colour: 'Colour', prev: 'Previous product', next: 'Next product', hint: 'Drag to rotate', cart: 'Cart', canvas: 'Interactive 3D model of the product' }
  };
  var COLS = ['#2f5141', '#7d4d68', '#b0532c', '#e6dccb'], SIZES = { XS: .88, S: .94, M: 1, L: 1.06, XL: 1.12 };
  var state = { p: 0, c: 0, s: 'M', n: 0 };
  function L() { return (document.documentElement.lang || 'nb').slice(0, 2) === 'en' ? T.en : T.nb; }
  var $ = function (s) { return root.querySelector(s); };
  function text() {
    var d = L(), p = d.p[state.p];
    $('.st-name').textContent = p[0]; $('.st-desc').textContent = p[1];
    $('.st-price').textContent = String(p[2]) + ' kr';
    $('.st-add-l').textContent = d.add; $('.st-size-l').textContent = d.size; $('.st-col-l').textContent = d.colour + ' · ' + d.c[state.c];
    $('.st-prev').setAttribute('aria-label', d.prev); $('.st-next').setAttribute('aria-label', d.next);
    $('.st-toast-l').textContent = d.added; $('.st-hint-l').textContent = d.hint; $('.st-cart').setAttribute('aria-label', d.cart + ': ' + state.n);
    canvas.setAttribute('aria-label', d.canvas + ': ' + p[0]);
    root.querySelectorAll('.st-sw').forEach(function (b, i) { b.setAttribute('aria-label', d.c[i]); b.setAttribute('aria-pressed', String(i === state.c)); });
    root.querySelectorAll('.st-sz').forEach(function (b) { b.setAttribute('aria-pressed', String(b.textContent === state.s)); });
    root.querySelectorAll('.st-dot').forEach(function (b, i) { b.setAttribute('aria-current', i === state.p ? 'true' : 'false'); b.setAttribute('aria-label', d.p[i][0]); });
    root.style.setProperty('--st-col', COLS[state.c]);
  }
  document.addEventListener('sidevev:lang', text);
  text();

  var api = null; /* set once three.js is ready */
  function go(dir) { state.p = (state.p + dir + 3) % 3; text(); if (api) api.swap(dir); else fallbackSwap(); }
  function fallbackSwap() { root.classList.remove('st-swap'); void root.offsetWidth; root.classList.add('st-swap'); }
  $('.st-prev').addEventListener('click', function () { go(-1); });
  $('.st-next').addEventListener('click', function () { go(1); });
  root.querySelectorAll('.st-dot').forEach(function (b, i) { b.addEventListener('click', function () { if (i !== state.p) { var dir = i > state.p ? 1 : -1; state.p = i; text(); if (api) api.swap(dir); else fallbackSwap(); } }); });
  root.querySelectorAll('.st-sw').forEach(function (b, i) { b.addEventListener('click', function () { state.c = i; text(); if (api) api.colour(); }); });
  root.querySelectorAll('.st-sz').forEach(function (b) { b.addEventListener('click', function () { state.s = b.textContent; text(); if (api) api.size(); }); });
  var tt = 0;
  $('.st-add').addEventListener('click', function () {
    state.n++; $('.st-count').textContent = String(state.n); text();
    root.classList.add('st-added'); clearTimeout(tt); tt = setTimeout(function () { root.classList.remove('st-added'); }, 1800);
    if (api) api.pulse();
  });

  function hasGL() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  if (reduce || !hasGL()) { root.classList.add('st-static'); return; }

  var started = false;
  function boot() {
    if (started) return; started = true;
    var src = (document.querySelector('script[src*="store3d.js"]') || {}).src || '';
    var v = (src.match(/\?v=\w+/) || [''])[0];
    import(new URL('vendor/three.module.min.js' + v, src || location.href).href).then(init).catch(function () { root.classList.add('st-static'); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { boot(); io.disconnect(); } }, { rootMargin: '700px 0px' });
    io.observe(root);
  } else boot();

  function init(THREE) {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50);
    cam.position.set(0, .25, 5.2); cam.lookAt(0, 0, 0);
    scene.add(new THREE.HemisphereLight(0xffe7cc, 0x1b140f, 1.25));
    var key = new THREE.DirectionalLight(0xffc28a, 2.4); key.position.set(2.5, 3, 2.5); scene.add(key);
    var rim = new THREE.DirectionalLight(0xdfe9ff, 1.1); rim.position.set(-3, 1.5, -2.5); scene.add(rim);
    var fill = new THREE.DirectionalLight(0xcdf23f, .25); fill.position.set(-2, -1, 3); scene.add(fill);

    function knit(rx, ry) {
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
      g.fillStyle = '#a8a8a8'; g.fillRect(0, 0, 128, 128);
      for (var y = 0; y < 128; y += 16) for (var x = 0; x < 128; x += 16) for (var s = -1; s <= 1; s += 2) {
        g.save(); g.translate(x + 8 + s * 3.4, y + 8); g.rotate(s * .5);
        var gr = g.createRadialGradient(0, -1, .5, 0, 0, 8); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.7, '#d6d6d6'); gr.addColorStop(1, '#a8a8a8');
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 3.7, 7.6, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
      var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    function band(rx) {
      var c = document.createElement('canvas'); c.width = 256; c.height = 64; var g = c.getContext('2d');
      g.fillStyle = '#efe7d8'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#2a221c';
      g.fillRect(0, 4, 256, 4); g.fillRect(0, 56, 256, 4);
      for (var x = 0; x < 256; x += 32) { g.save(); g.translate(x + 16, 32); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.fillStyle = '#efe7d8'; g.fillRect(-4, -4, 8, 8); g.fillStyle = '#2a221c'; g.restore();
        g.fillRect(x, 30, 3, 4); }
      var t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(rx, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
    }
    var main = new THREE.MeshPhysicalMaterial({ color: COLS[state.c], roughness: .95, sheen: .8, sheenRoughness: .8, sheenColor: new THREE.Color('#ffffff') });
    var nat = new THREE.MeshPhysicalMaterial({ color: '#efe7d8', roughness: .95, sheen: .6, sheenRoughness: .8 });
    function mat(base, rx, ry) { var m = base.clone(); var k = knit(rx, ry); m.map = k; m.bumpMap = k; m.bumpScale = 1.6; m.userData.main = base === main; return m; }
    var mains = [];
    function M(rx, ry) { var m = mat(main, rx, ry); mains.push(m); return m; }
    function rib(geo, n, amp) {
      var p = geo.attributes.position;
      for (var i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); if (r < 1e-4) continue; var k = 1 + amp * Math.cos(a * n); p.setX(i, x * k); p.setZ(i, z * k); }
      geo.computeVertexNormals(); return geo;
    }
    function mesh(g, m, x, y, z) { var o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); return o; }
    function beanie() {
      var g = new THREE.Group();
      g.add(mesh(rib(new THREE.CylinderGeometry(.66, .68, .36, 128, 1, true), 40, .025), M(10, 1.4), 0, -.42));
      var bandM = nat.clone(); bandM.map = band(4); g.add(mesh(new THREE.CylinderGeometry(.64, .655, .26, 96, 1, true), bandM, 0, -.11));
      var dome = mesh(new THREE.SphereGeometry(.64, 96, 48, 0, Math.PI * 2, 0, Math.PI / 2), M(8, 3), 0, .02); dome.scale.y = 1.22; g.add(dome);
      var pg = new THREE.IcosahedronGeometry(.25, 5), pp = pg.attributes.position;
      for (var i = 0; i < pp.count; i++) { var x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), n = 1 + .09 * Math.sin(x * 41) * Math.sin(y * 37) * Math.sin(z * 43) + .05 * Math.sin(x * 97 + z * 83); pp.setXYZ(i, x * n, y * n, z * n); }
      pg.computeVertexNormals(); g.add(mesh(pg, nat, 0, .98));
      return g;
    }
    function mitten() {
      var g = new THREE.Group(), body = new THREE.Group();
      var palm = mesh(new THREE.CapsuleGeometry(.36, .5, 12, 48), M(5, 6), 0, .22); palm.scale.z = .5; body.add(palm);
      var th = mesh(new THREE.CapsuleGeometry(.13, .26, 8, 24), M(2, 3), .38, .05); th.rotation.z = -.55; th.scale.z = .75; body.add(th);
      var cuff = mesh(rib(new THREE.CylinderGeometry(.33, .35, .42, 96, 1, true), 30, .03), M(7, 1.5), 0, -.55); cuff.scale.z = .55; body.add(cuff);
      var bandM = nat.clone(); bandM.map = band(2); var bd = mesh(new THREE.CylinderGeometry(.355, .36, .16, 96, 1, true), bandM, 0, -.26); bd.scale.z = .52; body.add(bd);
      body.rotation.z = .12; g.add(body); return g;
    }
    function sock() {
      var g = new THREE.Group(), b = new THREE.Group();
      b.add(mesh(new THREE.CapsuleGeometry(.26, .62, 10, 48), M(4, 6), -.2, .28));
      var foot = mesh(new THREE.CapsuleGeometry(.25, .5, 10, 48), M(4, 5), .13, -.32); foot.rotation.z = Math.PI / 2; b.add(foot);
      b.add(mesh(new THREE.SphereGeometry(.262, 48, 24), nat, -.2, -.3));
      b.add(mesh(new THREE.SphereGeometry(.254, 48, 24), nat, .5, -.32));
      b.add(mesh(rib(new THREE.CylinderGeometry(.275, .272, .3, 96, 1, true), 28, .03), M(6, 1.2), -.2, .84));
      var bandM = nat.clone(); bandM.map = band(2); b.add(mesh(new THREE.CylinderGeometry(.268, .268, .2, 96, 1, true), bandM, -.2, .55));
      b.scale.z = .85; b.position.x = -.05; g.add(b); return g;
    }
    var builders = [beanie, mitten, sock], models = builders.map(function (f) { var m = f(); m.visible = false; scene.add(m); return m; });
    var holder = new THREE.Group(); scene.add(holder);
    models.forEach(function (m) { scene.remove(m); holder.add(m); });
    models[state.p].visible = true;

    var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sg = sc.getContext('2d'), rg = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
    rg.addColorStop(0, 'rgba(0,0,0,.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = rg; sg.fillRect(0, 0, 128, 128);
    var shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.08; scene.add(shadow);

    var target = new THREE.Color(COLS[state.c]), rotY = -.5, vel = 0, drag = false, lastX = 0, lastT = 0;
    var anim = null, sizeK = SIZES[state.s], sizeCur = sizeK, pulse = 0;
    canvas.addEventListener('pointerdown', function (e) { drag = true; lastX = e.clientX; lastT = performance.now(); vel = 0; root.classList.add('st-drag'); try { canvas.setPointerCapture(e.pointerId); } catch (x) {} });
    canvas.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - lastX, now = performance.now(); lastX = e.clientX; rotY += dx * .012; vel = dx * .012 / Math.max(8, now - lastT) * 16; lastT = now; });
    function up() { drag = false; root.classList.remove('st-drag'); }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);

    function resize() { var r = stage.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height); renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = w / h < .9 ? 6.4 : 5.2; cam.updateProjectionMatrix(); }
    resize(); if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage); else addEventListener('resize', resize);

    var clock = new THREE.Clock(), visible = false, ease = function (t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
    function frame() {
      var dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
      if (!drag) { rotY += .45 * dt + vel; vel *= .94; }
      holder.rotation.y = rotY; holder.position.y = Math.sin(t * 1.3) * .04; holder.rotation.x = Math.sin(t * .7) * .04;
      mains.forEach(function (m) { m.color.lerp(target, .12); });
      sizeCur += (sizeK - sizeCur) * .12; pulse *= .9;
      var s = sizeCur * (1 + pulse * .06), x = 0;
      if (anim) {
        anim.t += dt; var k;
        if (anim.ph === 0) { k = Math.min(1, anim.t / .28); s *= 1 - .8 * k * k; x = -anim.dir * 1.6 * k * k; if (k >= 1) { models.forEach(function (m, i) { m.visible = i === state.p; }); anim.ph = 1; anim.t = 0; rotY = -.5; } }
        else { k = Math.min(1, anim.t / .55); s *= .2 + .8 * ease(k); x = anim.dir * 1.6 * (1 - ease(k)); if (k >= 1) anim = null; }
      }
      holder.scale.setScalar(s); holder.position.x = x; shadow.scale.setScalar(s);
      renderer.render(scene, cam);
    }
    function run(on) { renderer.setAnimationLoop(on ? frame : null); if (on) clock.getDelta(); }
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; run(visible && !document.hidden); }, { rootMargin: '100px 0px' }).observe(root);
    document.addEventListener('visibilitychange', function () { run(visible && !document.hidden); });
    api = {
      swap: function (dir) { anim = { ph: 0, t: 0, dir: dir || 1 }; },
      colour: function () { target.set(COLS[state.c]); pulse = 1; },
      size: function () { sizeK = SIZES[state.s]; pulse = 1; },
      pulse: function () { pulse = 1.4; vel += .12; }
    };
    root.classList.add('st-ready');
    window.__st3d = { ready: true, renderer: renderer };
  }
})();
