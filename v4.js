/* Sidevev v4: white digital & web-creation animated background + hero scroll observer. */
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

  function rand(min, max) { return min + Math.random() * (max - min); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  function spawnPulse(initial) {
    var cols = Math.max(4, Math.ceil(w / grid));
    var rows = Math.max(4, Math.ceil(h / grid));
    var horizontal = Math.random() < 0.55;
    var col = Math.floor(rand(0, cols + 1));
    var row = Math.floor(rand(0, rows + 1));
    var dir = Math.random() < 0.5 ? 1 : -1;
    var color = pick(PALETTE);
    return {
      x: horizontal ? (initial ? rand(0, w) : (dir > 0 ? -grid : w + grid)) : col * grid,
      y: horizontal ? row * grid : (initial ? rand(0, h) : (dir > 0 ? -grid : h + grid)),
      vx: horizontal ? dir : 0,
      vy: horizontal ? 0 : dir,
      speed: rand(52, 108),
      len: rand(70, 155),
      color: color,
      alpha: rand(0.32, 0.58),
      turnCooldown: rand(0.6, 2.2),
      trail: []
    };
  }

  function initScene() {
    grid = w < 640 ? 48 : 64;

    var pulseCount = w < 640 ? 8 : 15;
    pulses = [];
    for (var i = 0; i < pulseCount; i++) pulses.push(spawnPulse(true));

    // Floating minimal website-creation wireframe blueprints
    var cardSpecs = [
      { kind: 'browser', w: 148, h: 96, tag: '<header>' },
      { kind: 'grid', w: 126, h: 86, tag: 'grid-12' },
      { kind: 'code', w: 132, h: 78, tag: '</>' },
      { kind: 'mobile', w: 72, h: 118, tag: '390px' },
      { kind: 'browser', w: 138, h: 88, tag: 'index.html' },
      { kind: 'card', w: 118, h: 74, tag: '{ ui }' },
      { kind: 'grid', w: 116, h: 80, tag: 'flex' }
    ];
    var count = w < 640 ? 4 : cardSpecs.length;
    cards = [];
    for (var c = 0; c < count; c++) {
      var s = cardSpecs[c % cardSpecs.length];
      var depth = rand(0.35, 1.0);
      // Spread nicely across viewport, lightly favoring left/right edges
      var band = (c + 0.5) / count;
      var cx = (c % 2 === 0 ? rand(0.04, 0.34) : rand(0.64, 0.94)) * w;
      if (w < 640) cx = rand(0.06, 0.72) * w;
      cards.push({
        kind: s.kind,
        tag: s.tag,
        w: s.w * (w < 640 ? 0.82 : 1),
        h: s.h * (w < 640 ? 0.82 : 1),
        x: cx,
        y: (band * h + rand(-40, 40) + h) % h,
        vx: rand(-6, 6) || 4,
        vy: rand(-9, -3.5),
        depth: depth,
        phase: rand(0, Math.PI * 2),
        accent: pick(PALETTE)
      });
    }

    // Subtle DOM / network nodes
    var nodeCount = w < 640 ? 12 : 22;
    nodes = [];
    for (var n = 0; n < nodeCount; n++) {
      nodes.push({
        x: rand(0, w),
        y: rand(0, h),
        vx: rand(-10, 10),
        vy: rand(-8, 8),
        r: rand(1.8, 3.2),
        phase: rand(0, Math.PI * 2),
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

  function drawWireframeCard(c, t, ox, oy) {
    var x = c.x + ox * c.depth;
    var y = c.y + Math.sin(t * 0.55 + c.phase) * 7 + oy * c.depth;
    var rw = c.w, rh = c.h;
    var ac = c.accent;

    ctx.save();
    // Frosted translucent card body on pure white
    roundRect(x, y, rw, rh, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(13,31,26,0.085)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Subtle top accent hairline
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 0.5);
    ctx.lineTo(x + Math.min(rw - 12, 46), y + 0.5);
    ctx.strokeStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.38)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (c.kind === 'browser') {
      // Browser top bar + 3 window dots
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
      // Skeleton hero block + 2 columns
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
      // Responsive CSS grid wireframe
      var cols = 3, pad = 10, gap = 6;
      var cw = (rw - pad * 2 - gap * (cols - 1)) / cols;
      for (var g = 0; g < cols; g++) {
        roundRect(x + pad + g * (cw + gap), y + 22, cw, rh - 34, 4);
        ctx.fillStyle = g === 1 ? 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.08)' : 'rgba(13,31,26,0.04)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(13,31,26,0.07)';
        ctx.stroke();
      }
    } else if (c.kind === 'code') {
      // Minimal code lines
      var widths = [0.46, 0.78, 0.62, 0.38, 0.70];
      for (var l = 0; l < widths.length; l++) {
        var indent = (l === 1 || l === 2) ? 18 : 10;
        roundRect(x + indent, y + 22 + l * 10, (rw - indent - 12) * widths[l], 4.5, 2);
        ctx.fillStyle = l === 0 ? 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.28)' : 'rgba(13,31,26,0.075)';
        ctx.fill();
      }
    } else if (c.kind === 'mobile') {
      // Mobile viewport wireframe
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
      ctx.fillStyle = 'rgba(205,242,63,0.38)';
      ctx.fill();
    } else {
      // UI component card
      ctx.beginPath();
      ctx.arc(x + 18, y + 28, 7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + ac.r + ',' + ac.g + ',' + ac.b + ',0.16)';
      ctx.fill();
      ctx.fillStyle = 'rgba(13,31,26,0.075)';
      roundRect(x + 31, y + 23, rw - 44, 5, 2.5); ctx.fill();
      roundRect(x + 31, y + 32, (rw - 44) * 0.65, 4, 2); ctx.fill();
      roundRect(x + 11, y + 48, 42, 13, 6.5);
      ctx.fillStyle = 'rgba(205,242,63,0.34)';
      ctx.fill();
    }

    // Crisp micro tech label
    ctx.font = '500 9px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = 'rgba(13,31,26,0.28)';
    ctx.fillText(c.tag, x + rw - ctx.measureText(c.tag).width - 8, y + 12);
    ctx.restore();
  }

  function draw(dt) {
    elapsed += dt;

    // Smooth pointer parallax easing
    pointer.px += (pointer.tx - pointer.px) * Math.min(1, dt * 4);
    pointer.py += (pointer.ty - pointer.py) * Math.min(1, dt * 4);

    // 1. Clean white base with ultra-delicate studio digital ambient glow
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    var g1 = ctx.createRadialGradient(w * 0.82, h * 0.14, 0, w * 0.82, h * 0.14, Math.max(w, h) * 0.55);
    g1.addColorStop(0, 'rgba(14, 165, 233, 0.055)');
    g1.addColorStop(0.5, 'rgba(16, 185, 129, 0.028)');
    g1.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    var g2 = ctx.createRadialGradient(w * 0.14, h * 0.78, 0, w * 0.14, h * 0.78, Math.max(w, h) * 0.52);
    g2.addColorStop(0, 'rgba(163, 230, 53, 0.065)');
    g2.addColorStop(0.55, 'rgba(14, 165, 164, 0.025)');
    g2.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // 2. Architectural web-layout grid with subtle drift + parallax
    var driftX = ((elapsed * 4) % grid + pointer.px * 8) % grid;
    var driftY = ((elapsed * 2.5) % grid + pointer.py * 8) % grid;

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
    ctx.strokeStyle = 'rgba(13, 31, 26, 0.042)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Crisp '+' crosshairs at major 3x3 intersections (+ interactive cursor highlight)
    var step = grid * 3;
    var offX = ((elapsed * 4) % step + pointer.px * 8) % step;
    var offY = ((elapsed * 2.5) % step + pointer.py * 8) % step;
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
          : 'rgba(13, 31, 26, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // 3. Connected DOM / network nodes with subtle orthogonal/straight tech links
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (dt > 0) {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;
      }
    }
    var maxLink = w < 640 ? 120 : 165;
    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var na = nodes[a], nb = nodes[b];
        var ddx = na.x - nb.x, ddy = na.y - nb.y;
        var d2 = ddx * ddx + ddy * ddy;
        if (d2 < maxLink * maxLink) {
          var alpha = (1 - Math.sqrt(d2) / maxLink) * 0.11;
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
      var pulseR = nd.r + Math.sin(elapsed * 1.8 + nd.phase) * 0.5;
      ctx.beginPath();
      ctx.arc(nd.x, nd.y, Math.max(1, pulseR), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + nd.color.r + ',' + nd.color.g + ',' + nd.color.b + ',0.24)';
      ctx.fill();
    }

    // 4. Traveling digital light pulses along the architectural grid tracks
    for (var p = 0; p < pulses.length; p++) {
      var pl = pulses[p];
      if (dt > 0) {
        pl.x += pl.vx * pl.speed * dt;
        pl.y += pl.vy * pl.speed * dt;
        pl.turnCooldown -= dt;

        // Clean 90-degree circuit turns at grid intersections
        if (pl.turnCooldown <= 0) {
          var modX = Math.abs(((pl.x - driftX) % grid + grid) % grid);
          var modY = Math.abs(((pl.y - driftY) % grid + grid) % grid);
          if ((pl.vx !== 0 && modX < 4) || (pl.vy !== 0 && modY < 4)) {
            if (Math.random() < 0.35) {
              if (pl.vx !== 0) { pl.vx = 0; pl.vy = Math.random() < 0.5 ? 1 : -1; }
              else { pl.vy = 0; pl.vx = Math.random() < 0.5 ? 1 : -1; }
              pl.turnCooldown = rand(1.0, 2.6);
            }
          }
        }

        if (pl.x < -pl.len - 40 || pl.x > w + pl.len + 40 || pl.y < -pl.len - 40 || pl.y > h + pl.len + 40) {
          pulses[p] = spawnPulse(false);
          continue;
        }
      }

      var tx = pl.x - pl.vx * pl.len;
      var ty = pl.y - pl.vy * pl.len;
      var grad = ctx.createLinearGradient(pl.x, pl.y, tx, ty);
      grad.addColorStop(0, 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',' + pl.alpha.toFixed(2) + ')');
      grad.addColorStop(0.45, 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',' + (pl.alpha * 0.35).toFixed(2) + ')');
      grad.addColorStop(1, 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',0)');

      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(pl.x, pl.y);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Glowing packet head
      ctx.beginPath();
      ctx.arc(pl.x, pl.y, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(' + pl.color.r + ',' + pl.color.g + ',' + pl.color.b + ',' + Math.min(0.85, pl.alpha + 0.25).toFixed(2) + ')';
      ctx.fill();
    }

    // 5. Floating minimal website-creation wireframe cards
    for (var j = 0; j < cards.length; j++) {
      var card = cards[j];
      if (dt > 0) {
        card.x += card.vx * dt;
        card.y += card.vy * dt;
        if (card.y < -card.h - 30) { card.y = h + 30; }
        if (card.x < -card.w - 30) { card.x = w + 20; }
        if (card.x > w + 30) { card.x = -card.w - 20; }
      }
      drawWireframeCard(card, elapsed, pointer.px * 18, pointer.py * 14);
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
