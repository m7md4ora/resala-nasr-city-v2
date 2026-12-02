/* Resala Nasr City: interactive expandable gallery (Round 3).
   Same published news sheet as sheet-gallery.js — no duplicate content source.
   Latest N published items become expandable cards; masonry grid below is untouched. */
(function () {
  'use strict';
  var CFG = {
    sheetId: '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg',
    gid: '1570491129',
    max: 7
  };
  var box = document.querySelector('[data-xg]');
  if (!box || !window.fetch) return;
  var section = box.closest('section');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  function ids(cell) { return (cell || '').split(/[\s,;،]+/).map(driveId).filter(Boolean); }
  function thumb(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w; }
  function dateKey(s) {
    var m = (s || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : 0;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function openLb(card) {
    var lb = document.querySelector('.lightbox');
    if (!lb) return;
    var big = lb.querySelector('.lb-in .ph');
    big.className = 'ph';
    big.innerHTML = '';
    var im = el('img', 'ph-img gal-img');
    im.src = card.getAttribute('data-full');
    im.alt = card.getAttribute('data-cap') || '';
    big.appendChild(im);
    var dt = lb.querySelector('.lb-cap b');
    if (dt) dt.style.display = card.querySelector('.demo-tag') ? '' : 'none';
    lb.querySelector('.lb-cap span').textContent = card.getAttribute('data-cap') || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    var x = lb.querySelector('.lb-x');
    if (x) x.focus();
  }

  function activate(card, scroll) {
    box.querySelectorAll('.xg-c').forEach(function (c) {
      c.classList.toggle('on', c === card);
      c.setAttribute('aria-expanded', c === card ? 'true' : 'false');
    });
    if (scroll && card.scrollIntoView) {
      try { card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); }
      catch (e) { card.scrollIntoView(); }
    }
  }

  var url = 'https://docs.google.com/spreadsheets/d/' + CFG.sheetId + '/gviz/tq?tqx=out:csv&headers=1&gid=' + CFG.gid;
  var ctl = window.AbortController ? new AbortController() : null;
  var to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
  fetch(url + '&_=' + Date.now(), ctl ? { signal: ctl.signal } : {}).then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status);
    return r.text();
  }).then(function (t) {
    clearTimeout(to);
    var rows = csv(t).slice(1).map(function (c) {
      return { pub: c[0], date: c[1], cat: (c[2] || '').trim(), title: (c[3] || '').trim(), desc: (c[5] || '').trim(), photos: c[6], demo: yes(c[8]) };
    }).filter(function (r) { return yes(r.pub) && r.title && ids(r.photos).length; });
    rows.sort(function (a, b) { return dateKey(b.date) - dateKey(a.date); });
    rows = rows.slice(0, CFG.max);
    if (!rows.length) { if (section) section.hidden = true; return; }
    box.textContent = '';
    rows.forEach(function (r, i) {
      var id = ids(r.photos)[0];
      var c = el('div', 'xg-c' + (i === 0 ? ' on' : ''));
      c.tabIndex = 0;
      c.setAttribute('role', 'button');
      c.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');
      c.setAttribute('aria-label', 'عرض بطاقة: ' + r.title);
      c.setAttribute('data-cap', r.title);
      c.setAttribute('data-full', thumb(id, 1600));
      var im = el('img');
      im.src = thumb(id, 900);
      im.alt = r.title;
      im.loading = i === 0 ? 'eager' : 'lazy';
      im.decoding = 'async';
      if (i === 0) im.fetchPriority = 'high';
      im.addEventListener('error', function () { c.style.display = 'none'; });
      c.appendChild(im);
      if (r.demo) c.appendChild(el('span', 'demo-tag', 'محتوى تجريبي'));
      var top = el('div', 'xg-top');
      top.appendChild(el('span', 'xg-lab', (i + 1 < 10 ? '0' : '') + (i + 1) + ' / ' + (r.cat || 'نشاط')));
      top.appendChild(el('span', 'xg-plus', ''));
      c.appendChild(top);
      var body = el('div', 'xg-body');
      body.appendChild(el('h3', 'xg-t', r.title));
      if (r.desc) body.appendChild(el('p', 'xg-d', r.desc));
      var a = el('button', 'xg-a', 'عرض الصورة');
      a.type = 'button';
      a.addEventListener('click', function (e) { e.stopPropagation(); openLb(c); });
      body.appendChild(a);
      c.appendChild(body);
      c.addEventListener('click', function () { activate(c, true); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(c, true); }
      });
      box.appendChild(c);
    });
  }).catch(function () {
    clearTimeout(to);
    if (section) section.hidden = true; /* graceful: masonry grid below still works */
  });
})();
