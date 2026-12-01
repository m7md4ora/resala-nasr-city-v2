/* Resala Nasr City: yearly targets wheel from sheet tabs "التارجتات" and "قوافل السنوات" (read only).
   التارجتات: السنة | اسم التارجت | وصف | المستفيدون | منشور
   قوافل السنوات: السنة | الاسم | الفترة | الأثر | نوع | منشور */
(function () {
  'use strict';
  var SHEET = '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg';
  var wrap = document.getElementById('yr-wheel');
  if (!wrap || !window.fetch) return;
  function csv(t) {
    var rows = [], row = [], f = '', q = false, i, c;
    for (i = 0; i < t.length; i++) {
      c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (c !== '\r') f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function yes(v) { v = (v || '').trim().toLowerCase(); return v === 'نعم' || v === 'yes' || v === 'y' || v === 'true' || v === '1'; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function get(tab, cb) {
    var url = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(tab);
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (t) { clearTimeout(to); cb(csv(t).slice(1), null); })
      .catch(function (e) { clearTimeout(to); cb(null, e); });
  }

  var targets = [], convoys = [], cur = 0;
  var needle = document.getElementById('w-needle'), yearBig = document.getElementById('w-year'), count = document.getElementById('w-count');
  var tName = document.getElementById('tg-name'), tSub = document.getElementById('tg-sub'), tChip = document.getElementById('tg-chip');
  var svg = document.getElementById('w-svg');

  function angle(i) { var n = targets.length; return n < 2 ? 0 : -70 + (140 / (n - 1)) * i; }
  function pos(ang, r) { var a = ang * Math.PI / 180; return [200 + r * Math.sin(a), 190 - r * Math.cos(a)]; }

  function buildSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    /* ticks */
    var ticks = document.getElementById('w-ticks');
    ticks.textContent = '';
    for (var a = -75; a <= 75; a += 5) {
      var p1 = pos(a, 148), p2 = pos(a, a % 15 === 0 ? 136 : 142);
      var l = document.createElementNS(ns, 'line');
      l.setAttribute('x1', p1[0]); l.setAttribute('y1', p1[1]);
      l.setAttribute('x2', p2[0]); l.setAttribute('y2', p2[1]);
      l.setAttribute('stroke', 'var(--line-2)'); l.setAttribute('stroke-width', a % 15 === 0 ? '2' : '1');
      ticks.appendChild(l);
    }
    /* year labels */
    var ylab = document.getElementById('w-years');
    ylab.textContent = '';
    targets.forEach(function (t, i) {
      var p = pos(angle(i), 128);
      var tx = document.createElementNS(ns, 'text');
      tx.setAttribute('x', p[0]); tx.setAttribute('y', p[1]);
      tx.setAttribute('text-anchor', 'middle');
      tx.setAttribute('class', 'w-year' + (i === cur ? ' on' : ''));
      tx.setAttribute('font-size', '17');
      tx.textContent = t.year;
      ylab.appendChild(tx);
    });
  }
  function render() {
    var t = targets[cur];
    if (!t) return;
    needle.style.transform = 'rotate(' + angle(cur) + 'deg)';
    yearBig.textContent = t.year;
    count.textContent = 'السنة ' + (cur + 1) + ' من ' + targets.length;
    Array.prototype.forEach.call(document.querySelectorAll('.w-year'), function (y, i) { y.classList.toggle('on', i === cur); });
    tName.textContent = t.name || 'قيد التحديث';
    tSub.textContent = t.desc || 'وصف التارجت قيد التحديث — يُنشر فور اعتماده من الفرع.';
    tChip.textContent = (t.benef ? t.benef + ' ' : '') + 'مستفيد في القوافل' + (t.benef ? '' : ' — قيد التحديث');
    var rowsC = convoys.filter(function (c) { return c.year === t.year; });
    var bEl = document.getElementById('tgs-benef');
    bEl.textContent = t.benef || 'قيد التحديث';
    bEl.classList.toggle('soon', !t.benef);
    var cEl = document.getElementById('tgs-convoys');
    cEl.textContent = rowsC.length ? String(rowsC.length) : 'قيد التحديث';
    cEl.classList.toggle('soon', !rowsC.length);
    renderDetail();
  }
  function renderDetail() {
    var t = targets[cur];
    var rows = convoys.filter(function (c) { return c.year === t.year; });
    var tt = document.getElementById('td-title');
    tt.textContent = '';
    tt.appendChild(document.createTextNode(t.name ? 'تارجت ' + t.name + ' ' : 'تارجت '));
    var ys = el('span', 'td-year', t.year);
    tt.appendChild(ys);
    document.getElementById('td-sub').textContent = t.name ? '' : 'اسم التارجت قيد التحديث';
    /* convoys list */
    var g = document.getElementById('td-list');
    g.textContent = '';
    if (!rows.length) g.appendChild(el('p', 'cv-empty', 'قوافل السنة قيد التوثيق.'));
    rows.forEach(function (r) {
      var c = el('div', 'tcv');
      c.appendChild(el('b', '', r.name));
      var m = el('div', 'm');
      if (r.period) m.appendChild(el('span', '', 'الفترة: ' + r.period));
      m.appendChild(el('span', '', 'الأثر: ' + (r.impact || 'قيد التوثيق')));
      c.appendChild(m);
      c.appendChild(el('span', 'chip ' + (r.kind === 'كامب' ? 'dark' : 'blue'), r.kind));
      g.appendChild(c);
    });
    /* tiles with count-up */
    function countTile(elm, num, prefix) {
      var reducedM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!num) { elm.textContent = 'قيد التحديث'; elm.classList.add('soon'); return; }
      elm.classList.remove('soon');
      function fmt(v) { return (prefix || '') + Math.round(v).toLocaleString('en-US'); }
      function run() {
        if (reducedM || !('IntersectionObserver' in window)) { elm.textContent = fmt(num); return; }
        var io = new IntersectionObserver(function (en) {
          en.forEach(function (x) {
            if (!x.isIntersecting) return;
            io.unobserve(elm);
            var st = null, dur = 1400;
            function step(ts) { if (!st) st = ts; var p = Math.min((ts - st) / dur, 1), e = 1 - Math.pow(1 - p, 3); elm.textContent = fmt(num * e); if (p < 1) requestAnimationFrame(step); }
            requestAnimationFrame(step);
          });
        }, { threshold: .4 });
        io.observe(elm);
      }
      run();
    }
    countTile(document.getElementById('tl-benef'), t.benef ? parseFloat(String(t.benef).replace(/[^0-9.]/g, '')) : 0, '+');
    countTile(document.getElementById('tl-convoys'), rows.length, '');
    /* photo board */
    var photos = [];
    rows.forEach(function (r, i) {
      photos.push({
        img: 'images/board/ph-' + (i % 8 + 1) + '.svg',
        title: r.name,
        subtitle: 'صورة مؤقتة — تُستبدل بصور التوثيق',
        alt: 'صورة مؤقتة ل' + r.kind + ' ' + r.name
      });
    });
    while (photos.length && photos.length < 8) {
      photos.push({
        img: 'images/board/ph-' + (photos.length % 8 + 1) + '.svg',
        title: 'ذكرى من تارجت ' + t.year,
        subtitle: 'صورة مؤقتة — تُستبدل بصور التوثيق',
        alt: 'صورة مؤقتة من تارجت ' + t.year
      });
    }
    document.getElementById('board').hidden = !rows.length;
    if (window.Board) Board.mount(photos);
  }
  function go(d) { cur = Math.min(targets.length - 1, Math.max(0, cur + d)); render(); }
  document.getElementById('w-prev').addEventListener('click', function () { go(1); });
  document.getElementById('w-next').addEventListener('click', function () { go(-1); });
  wrap.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(-1); }
    if (e.key === 'Home') { e.preventDefault(); cur = 0; render(); }
    if (e.key === 'End') { e.preventDefault(); cur = targets.length - 1; render(); }
  });
  /* drag */
  var drag = false;
  function angFromEvent(e) {
    var r = svg.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * 400 - 200;
    var y = (e.clientY - r.top) / r.height * 210 - 190;
    return Math.atan2(x, -y) * 180 / Math.PI;
  }
  function nearest(a) {
    var best = 0, bd = 999;
    targets.forEach(function (t, i) { var d = Math.abs(angle(i) - a); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  svg.addEventListener('pointerdown', function (e) { drag = true; svg.setPointerCapture(e.pointerId); var c = nearest(angFromEvent(e)); if (c !== cur) { cur = c; render(); } });
  svg.addEventListener('pointermove', function (e) { if (!drag) return; var c = nearest(angFromEvent(e)); if (c !== cur) { cur = c; render(); } });
  svg.addEventListener('pointerup', function () { drag = false; });
  svg.addEventListener('pointercancel', function () { drag = false; });
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sb = reduced ? 'auto' : 'smooth';
  document.getElementById('tg-btn').addEventListener('click', function () {
    document.getElementById('tdet').scrollIntoView({ behavior: sb, block: 'start' });
  });
  document.getElementById('td-back').addEventListener('click', function () {
    document.getElementById('yr-wheel').scrollIntoView({ behavior: sb, block: 'start' });
  });

  get('التارجتات', function (trows, e1) {
    get('قوافل السنوات', function (crows, e2) {
      if (e1 || !trows) { wrap.innerHTML = '<p class="cv-empty">تعذر تحميل الإحصائيات الآن.</p>'; return; }
      targets = trows.map(function (c) { return { year: (c[0] || '').trim(), name: (c[1] || '').trim(), desc: (c[2] || '').trim(), benef: (c[3] || '').trim(), pub: yes(c[4]) }; })
        .filter(function (t) { return t.year && t.pub; })
        .sort(function (a, b) { return b.year.localeCompare(a.year); });
      convoys = (crows || []).map(function (c) { return { year: (c[0] || '').trim(), name: (c[1] || '').trim(), period: (c[2] || '').trim(), impact: (c[3] || '').trim(), kind: (c[4] || '').trim() || 'قافلة', pub: yes(c[5]) }; })
        .filter(function (c) { return c.year && c.name && c.pub; });
      if (!targets.length) { wrap.innerHTML = '<p class="cv-empty">الإحصائيات السنوية قيد التحديث.</p>'; return; }
      cur = 0;
      buildSvg();
      render();
    });
  });
})();
