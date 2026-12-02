/* Resala Nasr City: news from a Google Sheet (read only).
   Edit the sheet, not this file. See docs/content-guide-ar.md */
(function () {
  'use strict';
  var CFG = {
    sheetId: '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg',
    gid: '1570491129'
  };
  var box = document.querySelector('[data-cat-group="news"]');
  if (!box || !window.fetch) return;
  var note = box.parentNode.querySelector('p[style]');
  var CAT = { 'غيث': ['gaith', 'blue'], 'غراس': ['gharas', 'red'], 'جوار': ['gewar', 'dark'] };
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var fallback = box.innerHTML;
  var glyphSrc = box.querySelector('.thumb .ph');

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
  function img(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w; }
  function dateInfo(s) {
    var m = (s || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return { key: 0, label: (s || '').trim() };
    return { key: +m[1] * 10000 + +m[2] * 100 + +m[3], label: +m[3] + ' ' + MON[+m[2] - 1] + ' ' + m[1] };
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function placeholder(n) {
    var p;
    if (glyphSrc) { p = glyphSrc.cloneNode(true); p.className = 'ph v' + (n % 3 + 1); var t = p.querySelector('.demo-tag'); if (t) t.remove(); }
    else p = el('div', 'ph v' + (n % 3 + 1));
    return p;
  }
  function demoTag() { return el('span', 'demo-tag', 'محتوى تجريبي'); }
  function photo(id, alt, first) {
    var i = el('img', 'cv-photo');
    i.src = img(id, 900); i.alt = alt; i.loading = first ? 'eager' : 'lazy'; i.decoding = 'async';
    if (first) i.fetchPriority = 'high';
    i.addEventListener('error', function () { i.classList.add('bad'); });
    return i;
  }
  function card(r, n) {
    var cat = CAT[r.cat.trim()] || ['gaith', 'blue'];
    var photos = ids(r.photos), stat = ids(r.stat)[0] || '';
    var d = dateInfo(r.date);
    var a = el('a', 'conv rv in news-link' + ((photos.length > 1 || stat) ? ' has-media' : ''));
    a.setAttribute('data-cat', cat[0]);
    a.href = 'news.html?id=' + encodeURIComponent(r.code || d.key || ('x' + n));
    a.setAttribute('aria-label', r.title);
    var th = el('div', 'thumb');
    if (photos.length) { th.appendChild(photo(photos[0], r.title, n === 0)); th.classList.add('real'); }
    else th.appendChild(placeholder(n));
    if (r.demo) th.appendChild(demoTag());
    th.appendChild(el('span', 'date', d.label));
    var b = el('div', 'body');
    b.appendChild(el('span', 'chip ' + cat[1], r.cat.trim()));
    b.appendChild(el('h3', '', r.title));
    if (r.place) b.appendChild(el('p', 'meta', r.place));
    if (r.desc) b.appendChild(el('p', 'cv-desc', r.desc));
    if (photos.length > 1) {
      var g = el('div', 'cv-photos');
      photos.slice(1).forEach(function (id) { g.appendChild(photo(id, r.title)); });
      b.appendChild(g);
    }
    if (stat) {
      var s = el('figure', 'cv-stat');
      var im = el('img');
      im.src = img(stat, 1200); im.alt = 'تصميم إحصائيات: ' + r.title; im.loading = 'lazy'; im.decoding = 'async';
      im.addEventListener('error', function () { s.classList.add('bad'); });
      s.appendChild(im);
      b.appendChild(s);
    }
    a.appendChild(th); a.appendChild(b);
    return a;
  }
  var detailBox = document.getElementById('nd');
  function block(t) { var d = el('div', 'nd-block'); d.appendChild(el('h2', 'nd-h', t)); return d; }
  function renderDetail(rows, wantId) {
    var r = rows.filter(function (x, i) { return (x.code && x.code === wantId) || String(x.k) === wantId || ('x' + i) === wantId; })[0];
    box.hidden = true;
    if (note) note.hidden = true;
    detailBox.hidden = false;
    detailBox.textContent = '';
    if (!r) {
      detailBox.appendChild(el('p', 'cv-empty', 'لم نجد هذا الخبر.'));
      var bk = el('a', 'btn btn-blue'); bk.href = 'news.html'; bk.textContent = 'كل الأخبار';
      detailBox.appendChild(bk);
      return;
    }
    document.title = r.title + ' | قوافل طبية رسالة – فرع مدينة نصر';
    var d = dateInfo(r.date);
    /* header */
    var head = el('div', 'nd-head');
    if (r.cat.trim()) head.appendChild(el('span', 'chip blue', r.cat.trim()));
    head.appendChild(el('h1', 'nd-title', r.title));
    var meta = el('p', 'nd-meta');
    meta.textContent = (r.place ? r.place + ' · ' : '') + d.label;
    head.appendChild(meta);
    if (r.demo) head.appendChild(el('p', 'cd-demo', 'محتوى تجريبي للعرض.'));
    detailBox.appendChild(head);
    /* cover */
    var photos = ids(r.photos), stat = ids(r.stat)[0] || '';
    if (photos.length) {
      var fig = el('figure', 'nd-cover');
      var im = el('img'); im.src = img(photos[0], 1400); im.alt = r.title; im.loading = 'eager'; im.decoding = 'async';
      fig.appendChild(im); detailBox.appendChild(fig);
    }
    /* article: full text when available, else short desc */
    var body = r.article || r.desc;
    if (body) {
      var art = block('تفاصيل القافلة');
      body.split(/\n+/).forEach(function (para) {
        if (!para.trim()) return;
        var p = el('p', 'nd-article'); p.textContent = para.trim();
        art.appendChild(p);
      });
      detailBox.appendChild(art);
    }
    /* impact numbers: only fields with real data */
    function parts(s) { return (s || '').split(/[\n,،;]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
    var stats = [];
    if (r.benef) stats.push(['إجمالي المستفيدين', r.benef]);
    if (r.vols) stats.push(['عدد المتطوعين', r.vols]);
    if (stats.length) {
      var stb = block('أثر القافلة');
      var sg = el('div', 'nd-stats');
      stats.forEach(function (s) {
        var c = el('div', 'nd-stat');
        c.appendChild(el('b', '', s[1])); c.appendChild(el('span', '', s[0]));
        sg.appendChild(c);
      });
      stb.appendChild(sg); detailBox.appendChild(stb);
    }
    /* specialties */
    var sp = parts(r.specs);
    if (sp.length) {
      var pb = block('التخصصات الطبية');
      var pg = el('div', 'nd-specs');
      sp.forEach(function (x) { pg.appendChild(el('span', 'chip blue', x)); });
      pb.appendChild(pg); detailBox.appendChild(pb);
    }
    /* services */
    var sv = parts(r.services);
    if (sv.length) {
      var vb = block('الخدمات المقدمة');
      var ul = el('ul', 'cd-svc');
      sv.forEach(function (x) { ul.appendChild(el('li', '', x)); });
      vb.appendChild(ul); detailBox.appendChild(vb);
    }
    /* stat design */
    if (stat) {
      var sb = block('أثر القافلة بالأرقام');
      var sf = el('figure', 'cv-stat');
      var si = el('img'); si.src = img(stat, 1200); si.alt = 'تصميم إحصائيات: ' + r.title; si.loading = 'lazy'; si.decoding = 'async';
      si.addEventListener('error', function () { sf.classList.add('bad'); });
      sf.appendChild(si); sb.appendChild(sf); detailBox.appendChild(sb);
    }
    /* photo gallery */
    if (photos.length > 1) {
      var gb = block('صور من القافلة');
      var g = el('div', 'cv-photos nd-photos');
      photos.slice(1).forEach(function (id) { g.appendChild(photo(id, r.title)); });
      gb.appendChild(g); detailBox.appendChild(gb);
    }
    /* related */
    var rel = rows.filter(function (x) { return x !== r; }).slice(0, 3);
    if (rel.length) {
      var rb = block('أخبار مرتبطة');
      var rg = el('div', 'news-g');
      rel.forEach(function (x, i) { rg.appendChild(card(x, i)); });
      rb.appendChild(rg); detailBox.appendChild(rb);
    }
    /* back nav */
    var nav = el('div', 'nd-nav');
    var b1 = el('a', 'btn btn-ghost'); b1.href = 'news.html'; b1.textContent = 'كل الأخبار';
    var b2 = el('a', 'btn btn-ghost'); b2.href = 'convoys.html'; b2.textContent = 'قوافلنا القادمة';
    var b3 = el('a', 'btn btn-blue'); b3.href = 'index.html'; b3.textContent = 'الرئيسية';
    nav.appendChild(b1); nav.appendChild(b2); nav.appendChild(b3);
    detailBox.appendChild(nav);
  }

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
      return { pub: c[0], date: c[1], cat: c[2] || '', title: (c[3] || '').trim(), place: (c[4] || '').trim(), desc: (c[5] || '').trim(), photos: c[6], stat: c[7], demo: yes(c[8]), code: (c[9] || '').trim(), article: (c[10] || '').trim(), benef: (c[11] || '').trim(), vols: (c[12] || '').trim(), specs: c[13], services: c[14] };
    }).filter(function (r) { return yes(r.pub) && r.title; });
    rows.forEach(function (r) { r.k = dateInfo(r.date).key; });
    rows.sort(function (a, b) { return b.k - a.k; });
    var wantId = new URLSearchParams(location.search).get('id');
    if (wantId && detailBox) { renderDetail(rows, wantId); return; }
    if (wantId && !detailBox) { /* fallthrough to list */ }
    if (detailBox) detailBox.hidden = true;
    box.textContent = '';
    if (!rows.length) {
      box.appendChild(el('p', 'cv-empty', 'لا توجد أخبار منشورة حاليًا.'));
      return;
    }
    rows.forEach(function (r, i) { box.appendChild(card(r, i)); });
    if (note) {
      var anyReal = rows.some(function (r) { return !r.demo; });
      if (!anyReal) note.textContent = 'كل الأخبار والصور محتوى تجريبي للعرض.';
      else if (rows.some(function (r) { return r.demo; })) note.textContent = 'العناصر الموسومة «محتوى تجريبي» أمثلة للعرض فقط.';
      else note.hidden = true;
    }
    var on = document.querySelector('[data-group="news"] .f-chip.on');
    if (on && on.getAttribute('data-filter') !== 'all') on.click();
    }).catch(function () {
      clearTimeout(to);
      if (!box.querySelector('[data-cat], .news-c, .ph')) box.innerHTML = fallback;
      if (note && !box.firstChild) note.textContent = 'تعذر تحميل آخر الأخبار الآن، والمعروض نسخة محفوظة تجريبية.';
    });
  }
  load();
  setInterval(function () { if (!document.hidden) load(); }, 120000);
})();
