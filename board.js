/* Target photo board: hanging polaroids, auto-scroll, drag, arrows, lightbox */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SPEED = 40; /* px per second */

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---- lightbox (single instance) ---- */
  var lb, lbImg, lbTitle, lbSub, lastFocus;
  function buildLightbox() {
    lb = el('div', 'lb');
    lb.hidden = true;
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'عرض الصورة');
    var box = el('div', 'lb-box');
    var x = el('button', 'lb-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    lbImg = document.createElement('img');
    lbTitle = el('b');
    lbSub = el('span');
    box.appendChild(x); box.appendChild(lbImg); box.appendChild(lbTitle); box.appendChild(lbSub);
    lb.appendChild(box);
    document.body.appendChild(lb);
    x.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeLb(); }
      if (e.key === 'Tab') { e.preventDefault(); x.focus(); }
    });
  }
  function openLb(p, srcEl) {
    if (!lb) buildLightbox();
    lastFocus = srcEl || null;
    lbImg.src = p.img; lbImg.alt = p.alt || '';
    lbTitle.textContent = p.title; lbSub.textContent = p.subtitle;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { lb.classList.add('open'); lb.querySelector('.lb-x').focus(); });
  }
  function closeLb() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    var lf = lastFocus; lastFocus = null;
    setTimeout(function () { lb.hidden = true; if (lf) lf.focus(); }, reduced ? 0 : 250);
  }

  /* ---- board mount ---- */
  var cur = { photos: [] };
  function mount(photos) {
    cur.photos = photos;
    var sc = document.getElementById('board-sc');
    var vp = document.getElementById('board-vp');
    if (!sc || !vp) return;
    sc.textContent = '';
    if (!photos.length) return;

    var track = el('div', 'bd-track');
    function makeCard(p, i) {
      var c = el('div', 'polaroid');
      c.style.setProperty('--rot', ((i * 137) % 9 - 4) + 'deg');
      c.style.setProperty('--dy', ((i * 89) % 14 - 7) + 'px');
      c.tabIndex = 0;
      c.setAttribute('role', 'button');
      c.setAttribute('aria-label', p.title + ' — عرض الصورة');
      var img = document.createElement('img');
      img.src = p.img; img.alt = p.alt || ''; img.loading = 'lazy';
      img.width = 800; img.height = 1000; img.draggable = false;
      c.appendChild(img);
      c.appendChild(el('b', '', p.title));
      c.appendChild(el('span', '', p.subtitle));
      function open() { if (!dragged) openLb(p, c); }
      c.addEventListener('click', open);
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
      return c;
    }
    photos.forEach(function (p, i) { track.appendChild(makeCard(p, i)); });
    /* duplicate for seamless loop (rebuild so events stay bound) */
    photos.forEach(function (p, i) {
      var d = makeCard(p, i);
      d.setAttribute('aria-hidden', 'true');
      d.tabIndex = -1;
      track.appendChild(d);
    });
    sc.appendChild(track);

    var offset = 0, halfW = 0, raf = null, last = null;
    var paused = false, resumeT = null, dragging = false, dragged = false;
    var dragStartX = 0, dragStartOff = 0;
    var OC = window.Board._onCleanup;
    function listen(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); OC(function () { t.removeEventListener(ev, fn, opt); }); }

    function measure() { halfW = track.scrollWidth / 2; }
    function apply() { track.style.transform = 'translateX(' + (-offset) + 'px)'; }
    function wrap() { if (halfW > 0) { offset = ((offset % halfW) + halfW) % halfW; } }

    function tick(ts) {
      if (last == null) last = ts;
      var dt = (ts - last) / 1000; last = ts;
      if (!paused && halfW > 0) { offset += SPEED * dt; wrap(); apply(); }
      raf = requestAnimationFrame(tick);
    }
    function pause() {
      paused = true;
      if (resumeT) { clearTimeout(resumeT); resumeT = null; }
    }
    function resumeSoon() {
      if (resumeT) clearTimeout(resumeT);
      resumeT = setTimeout(function () { paused = false; }, 2000);
    }

    if (reduced) {
      vp.classList.add('rm');
    } else {
      listen(vp, 'pointerenter', pause);
      listen(vp, 'pointerleave', function () { if (!dragging) resumeSoon(); });
      listen(document, 'visibilitychange', function () {
        if (document.hidden) pause(); else resumeSoon();
      });
      raf = requestAnimationFrame(tick);
      OC(function () { if (raf) cancelAnimationFrame(raf); });
      OC(function () { if (resumeT) clearTimeout(resumeT); });
    }

    /* drag */
    listen(vp, 'pointerdown', function (e) {
      dragging = true; dragged = false;
      dragStartX = e.clientX; dragStartOff = offset;
      pause();
      try { vp.setPointerCapture(e.pointerId); } catch (err) {}
    });
    listen(vp, 'pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragged = true;
      if (reduced) { vp.scrollLeft -= 0; return; }
      offset = dragStartOff - dx; wrap(); apply();
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false; resumeSoon();
      setTimeout(function () { dragged = false; }, 60);
    }
    listen(vp, 'pointerup', endDrag);
    listen(vp, 'pointercancel', endDrag);

    /* arrows: right = previous, left = next (RTL) */
    function step(dir) {
      pause();
      var w = (window.innerWidth <= 560 ? 170 : 220) + 22;
      if (reduced) { vp.scrollBy({ left: dir * w, behavior: 'auto' }); }
      else { offset += dir * w; wrap(); apply(); }
      resumeSoon();
    }
    var prev = document.getElementById('bd-prev');
    var next = document.getElementById('bd-next');
    if (prev) prev.onclick = function () { step(-1); };
    if (next) next.onclick = function () { step(1); };

    listen(window, 'resize', measure);
    setTimeout(measure, 60);
    setTimeout(measure, 600);
  }

  var teardowns = [];
  function mountSafe(photos) {
    teardowns.forEach(function (fn) { try { fn(); } catch (e) {} });
    teardowns = [];
    mount(photos);
  }
  function onCleanup(fn) { teardowns.push(fn); }

  window.Board = { mount: mountSafe, _onCleanup: onCleanup };
})();
