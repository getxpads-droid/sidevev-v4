/* Package details sheet: centered glass modal on desktop, iOS-style bottom sheet on mobile. */
(function () {
  var sheets = Array.prototype.slice.call(document.querySelectorAll('dialog.sheet'));
  if (!sheets.length) return;
  var lastTrigger = null;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function open(sheet, trigger) {
    lastTrigger = trigger || null;
    sheet.classList.remove('closing');
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', '');
    document.documentElement.classList.add('sheet-open');
    var c = sheet.querySelector('[data-sheet-close]'); if (c) c.focus();
  }
  function close(sheet) {
    if (!sheet.open || sheet.classList.contains('closing')) return;
    var done = function () {
      sheet.classList.remove('closing');
      sheet.close();
      document.documentElement.classList.remove('sheet-open');
      var panel = sheet.querySelector('.sheet-panel'); panel.style.transform = ''; panel.style.transition = '';
      if (lastTrigger) { try { lastTrigger.focus(); } catch (e) {} }
    };
    if (reduce) { done(); return; }
    sheet.classList.add('closing');
    setTimeout(done, 260);
  }

  document.querySelectorAll('[data-details]').forEach(function (b) {
    b.addEventListener('click', function () {
      var s = document.getElementById('details-' + b.dataset.details);
      if (s) open(s, b);
    });
  });

  sheets.forEach(function (sheet) {
    var panel = sheet.querySelector('.sheet-panel');
    sheet.querySelectorAll('[data-sheet-close]').forEach(function (b) { b.addEventListener('click', function () { close(sheet); }); });
    // tap outside (on the backdrop)
    sheet.addEventListener('click', function (e) { if (e.target === sheet) close(sheet); });
    // Esc: native cancel -> animate instead
    sheet.addEventListener('cancel', function (e) { e.preventDefault(); close(sheet); });
    sheet.addEventListener('close', function () { document.documentElement.classList.remove('sheet-open'); });

    // focus trap (native modal already makes the background inert; keep Tab inside)
    sheet.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // swipe down to close (mobile)
    var startY = 0, dy = 0, dragging = false, startScroll = 0;
    panel.addEventListener('touchstart', function (e) {
      if (!matchMedia('(max-width: 720px)').matches) return;
      startY = e.touches[0].clientY; dy = 0; startScroll = panel.scrollTop;
      dragging = startScroll <= 0;
    }, { passive: true });
    panel.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      dy = e.touches[0].clientY - startY;
      if (dy > 0) { panel.style.transition = 'none'; panel.style.transform = 'translateY(' + dy + 'px)'; if (e.cancelable) e.preventDefault(); }
    }, { passive: false });
    panel.addEventListener('touchend', function () {
      if (!dragging) return;
      dragging = false;
      panel.style.transition = '';
      if (dy > 90) close(sheet); else panel.style.transform = '';
    });

    // start project -> close sheet, preselect package in the contact form and scroll there
    var start = sheet.querySelector('[data-sheet-start]');
    if (start) start.addEventListener('click', function () {
      var pkg = start.dataset.sheetStart;
      sheet.classList.remove('closing'); sheet.close();
      document.documentElement.classList.remove('sheet-open');
      panel.style.transform = '';
      lastTrigger = null;
      if (window.SidevevGoContact) window.SidevevGoContact(pkg);
    });
  });
})();
