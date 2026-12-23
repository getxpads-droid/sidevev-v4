/* Sidevev v4: calm, organic, non-repeating white digital & web-creation animated background + hero scroll observer. */
(function () {
  var hero = document.getElementById('top'), root = document.documentElement;
  if (hero && ('IntersectionObserver' in window)) {
    new IntersectionObserver(function (es) {
      root.classList.toggle('past-hero', !es[0].isIntersecting);
    }, { rootMargin: '-35% 0px 0px 0px' }).observe(hero);
  }

  var canvas = document.getElementById('digital-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  var w = 0, h = 0, dpr = 1, grid = 64;
  var pulses = [], cards = [], nodes = [];
  var pointer = { x: -9999, y: -9999, tx: 0, ty: 0, px: 0, py: 0, active: false };
  var rafId = 0, lastT = 0, elapsed = 0;

  var PALETTE = [
    { r: 14, g: 165, b: 164 },  // digital teal-cyan
    { r: 16, g: 185, b: 129 },  // emerald
    { r: 101, g: 163, b: 13 },  // studio lime-olive
    { r: 14, g: 132, b: 196 }   // crisp tech blue
  ];

  // Rich non-repeating pool of web-creation wireframe templates
  var BLUEPRINT_POOL = [
    { kind: 'browser', w: 150, h: 96, tag: '<header>' },
    { kind: 'grid',    w: 128, h: 86, tag: 'grid-12' },
    { kind: 'code',    w: 134, h: 80, tag: '</>' },
    { kind: 'mobile',  w: 72,  h: 118, tag: '390px' },
    { kind: 'browser', w: 142, h: 90, tag: 'index.html' },
    { kind: 'card',    w: 122, h: 76, tag: '{ ui }' },
    { kind: 'bento',   w: 140, h: 90, tag: 'layout' },
    { kind: 'code',    w: 126, h: 76, tag: 'styles.css' },
    { kind: 'grid',    w: 120, h: 82, tag: 'flex' },
    { kind: 'browser', w: 146, h: 92, tag: '1440px' },
    { kind: 'card',    w: 124, h: 78, tag: 'tokens' },
    { kind: 'mobile',  w: 70,  h: 114, tag: 'mobile' },
    { kind: 'bento',   w: 136, h: 88, tag: 'section' },
    { kind: 'code',    w: 130, h: 78, tag: 'deploy' }
  ];
  var recentTags = [];

  function rand(min, max) { return min + Math.random() * (max - min); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  function pickBlueprint() {
    var candidates = BLUEPRINT_POOL.filter(function (b) { return recentTags.indexOf(b.tag) === -1; });
    if (!candidates.length) { recentTags = []; candidates = BLUEPRINT_POOL; }
    var chosen = pick(candidates);
    recentTags.push(chosen.tag);
    if (recentTags.length > 7) recentTags.shift();
    return chosen;
  }

  function spawnPulse(initial) {
    var cols = Math.max(4, Math.ceil(w / grid));
    var rows = Math.max(4, Math.ceil(h / grid));
    var horizontal = Math.random() < 0.52;
    var col = Math.floor(rand(1, cols));
    var row = Math.floor(rand(1, rows));
    var dir = Math.random() < 0.5 ? 1 : -1;
    var life = rand(7.5, 15.0);
    return {
      x: horizontal ? rand(w * 0.08, w * 0.92) : col * grid,
      y: horizontal ? row * grid : rand(h * 0.08, h * 0.92),
      vx: horizontal ? dir : 0,
      vy: horizontal ? 0 : dir,
      speed: rand(22, 46),
      len: rand(85, 185),
      color: pick(PALETTE),
      maxAlpha: rand(0.26, 0.48),
      age: initial ? rand(0, life * 0.7) : 0,
      life: life,
      wait: initial ? 0 : rand(1.6, 6.2),
      turnCooldown: rand(1.4, 3.8)
    };
  }

  function spawnCard(initial, slotIndex, totalSlots) {
    var spec = pickBlueprint();
    var scale = (w < 640 ? 0.8 : 1) * rand(0.92, 1.08);
    var cw = spec.w * scale, ch = spec.h * scale;
    var depth = rand(0.35, 0.95);
    var life = rand(24, 42); // long, unhurried lifecycle

    // Place in fresh, well-spaced regions (avoiding exact repeat columns)
    var x;
    if (w < 640) {
      x = rand(0.05, 0.68) * Math.max(100, w - cw);
    } else {
      var side = (slotIndex % 2 === 0) ? 0 : 1;
      if (Math.random() < 0.25) side = 1 - side;
      x = side === 0
        ? rand(0.03, 0.30) * w
        : rand(0.66, 0.93) * w - cw * 0.5;
      x = Math.max(16, Math.min(w - cw - 16, x));
    }
    var band = (slotIndex + rand(0.15, 0.85)) / Math.max(1, totalSlots);
    var y = Math.max(76, Math.min(h - ch - 24, band * h));

    var angle = rand(0, Math.PI * 2);
    var spd = rand(2.2, 5.2);
    return {
      kind: spec.kind,
      tag: spec.tag,
      w: cw,
      h: ch,
      x: x,
      y: y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 1.2,
      depth: depth,
      phaseA: rand(0, Math.PI * 2),
      phaseB: rand(0, Math.PI * 2),
      freqA: rand(0.18, 0.34),
      freqB: rand(0.12, 0.26),
      accent: pick(PALETTE),
      age: initial ? rand(life * 0.15, life * 0.75) : 0,
      life: life,
      wait: initial ? 0 : rand(2.0, 6.5)
    };
  }

  function initScene() {
    grid = w < 640 ? 48 : 64;
    recentTags = [];

    var pulseCount = w < 640 ? 4 : 8;
    pulses = [];
    for (var i = 0; i < pulseCount; i++) pulses.push(spawnPulse(true));

    var cardCount = w < 640 ? 3 : 5;
    cards = [];
    for (var c = 0; c < cardCount; c++) cards.push(spawnCard(true, c, cardCount));

    var nodeCount = w < 640 ? 10 : 18;
    nodes = [];
    for (var n = 0; n < nodeCount; n++) {
      nodes.push({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-4.5, 4.5),
        vy: rand(-3.8, 3.8),
        r: rand(1.6, 2.8),
        phase: rand(0, Math.PI * 2),
        freq: rand(0.45, 0.95),
        color: pick(PALETTE)
      });
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initScene();
    if (reduceMotion) draw(0);
  }

  function roundRect(x, y, rw, rh, rad) {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
    ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
    ctx.arcTo(x, y + rh, x, y, rad);
    ctx.arcTo(x, y, x + rw, y, rad);
    ctx.closePath();
  }

  function drawWireframeCard(c, t, ox, oy, opacity) {
    if (opacity <= 0.01) return;
    var x = c.x + Math.sin(t * c.freqB + c.phaseB) * 8 + ox * c.depth;
    var y = c.y + Math.sin(t * c.freqA + c.phaseA) * 9 + oy * c.depth;
    var rw = c.w, rh = c.h;
    var ac = c.accent;

    ctx.save();
    ctx.globalAlpha = opacity;

    roundRect(x, y, rw, rh, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(13,31,26,0.085)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 12, y + 0.5);
    ctx.lineTo(x + Math.min(rw - 12, 46), y + 0.5);
    ctx.strokeStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.38)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (c.kind === 'browser') {
      ctx.beginPath();
      ctx.moveTo(x, y + 18);
      ctx.lineTo(x + rw, y + 18);
      ctx.strokeStyle = 'rgba(13,31,26,0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();
      for (var d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.arc(x + 10 + d * 7, y + 9, 2, 0, Math.PI * 2);
        ctx.fillStyle = d === 0 ? 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.45)' : 'rgba(13,31,26,0.14)';
        ctx.fill();
      }
      roundRect(x + 10, y + 26, rw - 20, 22, 4);
      ctx.fillStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.07)';
      ctx.fill();
      ctx.fillStyle = 'rgba(13,31,26,0.065)';
      roundRect(x + 10, y + 54, (rw - 26) * 0.55, 6, 3); ctx.fill();
      roundRect(x + 10, y + 65, (rw - 26) * 0.38, 5, 2.5); ctx.fill();
      roundRect(x + 10 + (rw - 26) * 0.62, y + 54, (rw - 26) * 0.38, 18, 4);
      ctx.strokeStyle = 'rgba(13,31,26,0.08)';
      ctx.stroke();
    } else if (c.kind === 'grid') {
      var cols = 3, pad = 10, gap = 6;
      var cw = (rw - pad * 2 - gap * (cols - 1)) / cols;
      for (var g = 0; g < cols; g++) {
        roundRect(x + pad + g * (cw + gap), y + 22, cw, rh - 34, 4);
        ctx.fillStyle = g === 1 ? 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.08)' : 'rgba(13,31,26,0.04)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(13,31,26,0.07)';
        ctx.stroke();
      }
    } else if (c.kind === 'bento') {
      var pad2 = 10, gap2 = 6;
      var leftW = (rw - pad2 * 2 - gap2) * 0.56;
      var rightW = (rw - pad2 * 2 - gap2) * 0.44;
      roundRect(x + pad2, y + 22, leftW, rh - 32, 5);
      ctx.fillStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.07)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(13,31,26,0.07)';
      ctx.stroke();
      var halfH = (rh - 32 - gap2) / 2;
      roundRect(x + pad2 + leftW + gap2, y + 22, rightW, halfH, 4);
      ctx.fillStyle = 'rgba(13,31,26,0.04)';
      ctx.fill();
      roundRect(x + pad2 + leftW + gap2, y + 22 + halfH + gap2, rightW, halfH, 4);
      ctx.fillStyle = 'rgba(205,242,63,0.22)';
      ctx.fill();
    } else if (c.kind === 'code') {
      var widths = [0.46, 0.78, 0.62, 0.38, 0.70];
      for (var l = 0; l < widths.length; l++) {
        var indent = (l === 1 || l === 2) ? 18 : 10;
        roundRect(x + indent, y + 22 + l * 10, (rw - indent - 12) * widths[l], 4.5, 2);
        ctx.fillStyle = l === 0 ? 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.28)' : 'rgba(13,31,26,0.075)';
        ctx.fill();
      }
    } else if (c.kind === 'mobile') {
      roundRect(x + rw * 0.34, y + 7, rw * 0.32, 3, 1.5);
      ctx.fillStyle = 'rgba(13,31,26,0.14)';
      ctx.fill();
      roundRect(x + 9, y + 18, rw - 18, 34, 5);
      ctx.fillStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.08)';
      ctx.fill();
      ctx.fillStyle = 'rgba(13,31,26,0.07)';
      roundRect(x + 9, y + 59, rw - 24, 5, 2.5); ctx.fill();
      roundRect(x + 9, y + 69, rw - 32, 5, 2.5); ctx.fill();
      roundRect(x + 9, y + 84, rw - 18, 16, 8);
      ctx.fillStyle = 'rgba(205,242,63,0.36)';
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x + 18, y + 28, 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.16)';
      ctx.fill();
      ctx.fillStyle = 'rgba(13,31,26,0.075)';
      roundRect(x + 31, y + 23, rw - 44, 5, 2.5); ctx.fill();
      roundRect(x + 31, y + 32, (rw - 44) * 0.65, 4, 2); ctx.fill();
      roundRect(x + 11, y + 48, 42, 13, 6.5);
      ctx.fillStyle = 'rgba(205,242,63,0.32)';
      ctx.fill();
    }

    ctx.font = '500 9px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(13,31,26,0.28)';
    ctx.fillText(c.tag, x + rw - ctx.measureText(c.tag).width - 8, y + 12);
    ctx.restore();
  }

  function draw(dt) {
    elapsed += dt;

    pointer.px += (pointer.tx - pointer.px) * Math.min(1, dt * 3.5);
    pointer.py += (pointer.ty - pointer.py) * Math.min(1, dt * 3.5);

    // 1. Clean white base with very slow, non-repeating ambient washes (prime periods 47s & 71s)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    var g1x = w * (0.78 + Math.sin(elapsed / 47 * Math.PI * 2) * 0.08);
    var g1y = h * (0.16 + Math.cos(elapsed / 59 * Math.PI * 2) * 0.07);
    var g1 = ctx.createRadialGradient(g1x, g1y, 0, g1x, g1y, Math.max(w, h) * 0.56);
    g1.addColorStop(0, 'rgba(14, 165, 233, 0.05)');
    g1.addColorStop(0.5, 'rgba(16, 185, 129, 0.025)');
    g1.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    var g2x = w * (0.16 + Math.cos(elapsed / 71 * Math.PI * 2) * 0.09);
    var g2y = h * (0.78 + Math.sin(elapsed / 53 * Math.PI * 2) * 0.07);
    var g2 = ctx.createRadialGradient(g2x, g2y, 0, g2x, g2y, Math.max(w, h) * 0.54);
    g2.addColorStop(0, 'rgba(163, 230, 53, 0.058)');
    g2.addColorStop(0.55, 'rgba(14, 165, 164, 0.022)');
    g2.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // 2. Calm architectural web-layout grid (very gentle drift + cursor parallax)
    var driftX = ((elapsed * 1.1) % grid + pointer.px * 8 + grid) % grid;
    var driftY = ((elapsed * 0.7) % grid + pointer.py * 8 + grid) % grid;

    ctx.beginPath();
    for (var gx = driftX - grid; gx <= w + grid; gx += grid) {
      var sx = Math.round(gx) + 0.5;
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, h);
    }
    for (var gy = driftY - grid; gy <= h + grid; gy += grid) {
      var sy = Math.round(gy) + 0.5;
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
    }
    ctx.strokeStyle = 'rgba(13, 31, 26, 0.04)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Crisp '+' crosshairs at major 3x3 intersections (+ interactive cursor highlight)
    var step = grid * 3;
    var offX = ((elapsed * 1.1) % step + pointer.px * 8 + step) % step;
    var offY = ((elapsed * 0.7) % step + pointer.py * 8 + step) % step;
    for (var cx = offX - step; cx <= w + step; cx += step) {
      for (var cy = offY - step; cy <= h + step; cy += step) {
        var near = 0;
        if (pointer.active) {
          var dx = cx - pointer.x, dy = cy - pointer.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 220) near = 1 - dist / 220;
        }
        ctx.beginPath();
        var arm = 3.5 + near * 2.5;
        ctx.moveTo(cx - arm, cy); ctx.lineTo(cx + arm, cy);
        ctx.moveTo(cx, cy - arm); ctx.lineTo(cx, cy + arm);
        ctx.strokeStyle = near > 0.05
          ? 'rgba(14, 165, 164, ' + (0.16 + near * 0.42).toFixed(3) + ')'
          : 'rgba(13, 31, 26, 0.11)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // 3. Calm DOM / network nodes
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (dt > 0) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < -24) n.x = w + 24;
        if (n.x > w + 24) n.x = -24;
        if (n.y < -24) n.y = h + 24;
        if (n.y > h + 24) n.y = -24;
      }
    }
    var maxLink = w < 640 ? 115 : 160;
    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var na = nodes[a], nb = nodes[b];
        var ddx = na.x - nb.x, ddy = na.y - nb.y;
        var d2 = ddx * ddx + ddy * ddy;
        if (d2 < maxLink * maxLink) {
          var alpha = (1 - Math.sqrt(d2) / maxLink) * 0.095;
          ctx.beginPath();
          ctx.moveTo(na.x, na.y);
          ctx.lineTo(nb.x, nb.y);
          ctx.strokeStyle = 'rgba(14, 132, 164, ' + alpha.toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    for (var k = 0; k < nodes.length; k++) {
      var nd = nodes[k];
      var pulseR = nd.r + Math.sin(elapsed * nd.freq + nd.phase) * 0.45;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, Math.max(1, pulseR), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + nd.color.r + ',' + nd.color.g + ',' + nd.color.b + ',0.22)';
      ctx.fill();
    }

    // 4. Staggered, organic digital pulses with smooth fade-in / fade-out lifecycles
    for (var p = 0; p < pulses.length; p++) {
      var pl = pulses[p];
      if (dt > 0) {
        if (pl.wait > 0) {
          pl.wait -= dt;
          continue;
        }
        pl.age += dt;
        if (pl.age >= pl.life) {
          pulses[p] = spawnPulse(false);
          continue;
        }
        pl.x += pl.vx * pl.speed * dt;
        pl.y += pl.vy * pl.speed * dt;
        pl.turnCooldown -= dt;

        if (pl.turnCooldown <= 0) {
          var modX = Math.abs(((pl.x - driftX) % grid + grid) % grid);
          var modY = Math.abs(((pl.y - driftY) % grid + grid) % grid);
          if ((pl.vx !== 0 && modX < 3.5) || (pl.vy !== 0 && modY < 3.5)) {
            if (Math.random() < 0.42) {
              if (pl.vx !== 0) { pl.vx = 0; pl.vy = Math.random() < 0.5 ? 1 : -1; }
              else { pl.vy = 0; pl.vx = Math.random() < 0.5 ? 1 : -1; }
              pl.turnCooldown = rand(1.8, 4.2);
            }
          }
        }
      }

      if (pl.wait > 0) continue;
      var env = reduceMotion ? 0.85 : Math.sin(Math.min(1, pl.age / pl.life) * Math.PI);
      var pa = pl.maxAlpha * env;
      if (pa <= 0.01) continue;

      var tx = pl.x - pl.vx * pl.len;
      var ty = pl.y - pl.vy * pl.len;
      var grad = ctx.createLinearGradient(pl.x, pl.y, tx, ty);
      grad.addColorStop(0, 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',' + pa.toFixed(3) + ')');
      grad.addColorStop(0.45, 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',' + (pa * 0.35).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',0)');

      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(pl.x, pl.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pl.x, pl.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',' + Math.min(0.8, pa + 0.18).toFixed(3) + ')';
      ctx.fill();
    }

    // 5. Long-lifecycle procedural wireframe blueprints (fade in -> drift organically -> fade out -> new blueprint elsewhere)
    for (var j = 0; j < cards.length; j++) {
      var card = cards[j];
      if (dt > 0) {
        if (card.wait > 0) {
          card.wait -= dt;
          continue;
        }
        card.age += dt;
        if (card.age >= card.life) {
          cards[j] = spawnCard(false, j, cards.length);
          continue;
        }
        card.x += card.vx * dt;
        card.y += card.vy * dt;
      }
      if (card.wait > 0) continue;
      // Smooth 18% fade-in and 22% fade-out curve
      var prog = card.age / card.life;
      var op = reduceMotion ? 0.85 : (prog < 0.18 ? prog / 0.18 : (prog > 0.78 ? (1 - prog) / 0.22 : 1));
      op = Math.max(0, Math.min(1, op));
      drawWireframeCard(card, elapsed, pointer.px * 16, pointer.py * 12, op * 0.9);
    }
  }

  function loop(now) {
    if (!lastT) lastT = now;
    var dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    draw(dt);
    rafId = requestAnimationFrame(loop);
  }

  if (!isCoarse) {
    window.addEventListener('pointermove', function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.tx = (e.clientX / Math.max(1, w) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, h) - 0.5) * 2;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerleave', function () {
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
    });
  }

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 120);
  });

  document.addEventListener('visibilitychange', function () {
    if (reduceMotion) return;
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!rafId) {
      lastT = 0;
      rafId = requestAnimationFrame(loop);
    }
  });

  resize();
  if (!reduceMotion) {
    rafId = requestAnimationFrame(loop);
  }
})();
