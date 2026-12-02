/* Resala Nasr City: gallery photos from the same published news sheet (read only).
   Edit the sheet, not this file. See docs/content-guide-ar.md */
(function () {
  'use strict';
  var CFG = {
    sheetId: '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg',
    gid: '1570491129'
  };
  var box = document.querySelector('[data-cat-group="gal"]');
  if (!box || !window.fetch) return;
  var note = document.querySelector('[data-gal-note]');
  var CAT = { 'غيث': 'gaith', 'غراس': 'gharas', 'جوار': 'gewar' };
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function csv(t) {
    var rows = [], row = [], f = '', q = false, i, c;
    for (i = 0; i < t.length; i++) {
      c = t[i];
      if (q) {
        if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (c !== '\r') f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  function yes(v) { v = (v || '').trim().toLowerCase(); return v === 'نعم' || v === 'yes' || v === 'y' || v === 'true' || v === '1'; }
  function driveId(s) {
    s = (s || '').trim();
    if (!s) return '';
    var m = s.match(/\/d\/([A-Za-z0-9_-]{15,})/) || s.match(/[?&]id=([A-Za-z0-9_-]{15,})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{15,}$/.test(s) ? s : '';
  }
  function ids(cell) {
    return (cell || '').split(/[\s,;،]+/).map(driveId).filter(Boolean);
  }
  function thumb(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w; }
  function dateKey(s) {
    var m = (s || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : 0;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function setNote(t) { if (note) { note.textContent = t; note.hidden = !t; } }

  var url = 'https://docs.google.com/spreadsheets/d/' + CFG.sheetId + '/gviz/tq?tqx=out:csv&headers=1&gid=' + CFG.gid;
  function load() {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
    fetch(url + '&_=' + Date.now(), ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (t) {
      clearTimeout(to);
      var rows = csv(t).slice(1).map(function (c) {
        return { pub: c[0], date: c[1], cat: (c[2] || '').trim(), title: (c[3] || '').trim(), photos: c[6], demo: yes(c[8]) };
      }).filter(function (r) { return yes(r.pub) && r.title; });
      rows.sort(function (a, b) { return dateKey(b.date) - dateKey(a.date); });
      var items = [];
      rows.forEach(function (r) {
        var ck = 'gaith';
        if (r.cat.indexOf('غراس') === 0) ck = 'gharas';
        else if (r.cat.indexOf('جوار') === 0) ck = 'gewar';
        ids(r.photos).forEach(function (id) { items.push({ id: id, title: r.title, cat: ck, demo: r.demo }); });
      });
      box.textContent = '';
      if (!items.length) {
        setNote('تُنشر الصور فور توثيقها رسميًا.');
        return;
      }
      items.forEach(function (it, i) {
        var g = el('div', 'gal-i');
        g.tabIndex = 0;
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', 'تكبير الصورة: ' + it.title);
        g.setAttribute('data-cat', it.cat);
        g.setAttribute('data-cap', it.title);
        var ph = el('div', 'ph');
        var img = el('img', 'ph-img gal-img');
        img.src = thumb(it.id, 800);
        img.setAttribute('data-full', thumb(it.id, 1600));
        img.alt = it.title;
        img.loading = i === 0 ? 'eager' : 'lazy';
        img.decoding = 'async';
        if (i === 0) img.fetchPriority = 'high';
        img.addEventListener('error', function () { g.style.display = 'none'; });
        ph.appendChild(img);
        if (it.demo) ph.appendChild(el('span', 'demo-tag', 'محتوى تجريبي'));
        g.appendChild(ph);
        g.appendChild(el('span', 'cap', it.title));
        box.appendChild(g);
      });
      var anyReal = items.some(function (it) { return !it.demo; });
      if (!anyReal) setNote('كل الصور المعروضة محتوى تجريبي للعرض.');
      else if (items.some(function (it) { return it.demo; })) setNote('الصور الموسومة «محتوى تجريبي» أمثلة للعرض فقط.');
      else setNote('');
      var on = document.querySelector('[data-group="gal"] .f-chip.on');
      if (on && on.getAttribute('data-filter') !== 'all') on.click();
    }).catch(function () {
      clearTimeout(to);
      setNote('تعذر تحميل الصور الآن. حاول لاحقًا.');
    });
  }
  /* show a note when a category filter has no photos */
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-group="gal"] [data-filter]');
    if (!c) return;
    setTimeout(function () {
      var vis = 0;
      box.querySelectorAll('.gal-i').forEach(function (g) { if (!g.classList.contains('hide') && g.style.display !== 'none') vis++; });
      if (!vis && box.querySelector('.gal-i')) setNote('لا توجد صور منشورة في هذا التصنيف حاليًا.');
    }, 0);
  });
  load();
  setInterval(function () { if (!document.hidden) load(); }, 120000);
})();
