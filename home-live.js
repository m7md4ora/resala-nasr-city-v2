/* Resala Nasr City: homepage live strip — rotating latest 5 news + committee chips.
   Read-only from the same Google Sheet tabs as the news and committees pages. */
(function () {
  'use strict';
  var SHEET = '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg';
  if (!window.fetch) return;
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
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function get(url, cb) {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
    fetch(url + '&_=' + Date.now(), ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (t) { clearTimeout(to); cb(csv(t).slice(1)); }).catch(function () { clearTimeout(to); });
  }
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function dateLabel(s) {
    var m = (s || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    return m ? +m[3] + ' ' + MON[+m[2] - 1] + ' ' + m[1] : (s || '').trim();
  }
  function dateKey(s) {
    var m = (s || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : 0;
  }

  /* 1) hero rotating news card: last 5 published news with image + headline + date */
  function driveId(x) {
    x = (x || '').trim();
    if (!x) return '';
    var m = x.match(/\/d\/([A-Za-z0-9_-]{15,})/) || x.match(/[?&]id=([A-Za-z0-9_-]{15,})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{15,}$/.test(x) ? x : '';
  }
  var ncard = document.querySelector('[data-news-card]');
  if (ncard) {
    get('https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&headers=1&gid=1570491129', function (rows) {
      rows = rows.map(function (c) {
        return { pub: c[0], date: c[1], cat: (c[2] || '').trim(), title: (c[3] || '').trim(), photos: c[6], demo: yes(c[8]) };
      }).filter(function (r) { return yes(r.pub) && r.title; });
      rows.sort(function (a, b) { return dateKey(b.date) - dateKey(a.date); });
      rows = rows.slice(0, 5);
      if (!rows.length) return;
      ncard.textContent = '';
      var items = rows.map(function (r, ix) {
        var a = el('a', 'nc-item');
        a.href = 'news.html';
        var im = new Image();
        var pid = driveId((r.photos || '').split(/[\s,;،]+/)[0]);
        im.src = pid ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(pid) + '&sz=w1200' : 'hero-team-1280.jpg';
        im.alt = r.title;
        im.loading = ix === 0 ? 'eager' : 'lazy';
        im.decoding = 'async';
        if (ix === 0) im.fetchPriority = 'high';
        var media = el('span', 'nc-media');
        media.appendChild(im);
        a.appendChild(media);
        var info = el('span', 'nc-info');
        if (r.cat) info.appendChild(el('span', 'nc-cat', r.cat));
        info.appendChild(el('b', '', r.title));
        if (r.date) info.appendChild(el('span', 'nc-date', dateLabel(r.date)));
        a.appendChild(info);
        if (r.demo) a.appendChild(el('span', 'demo-tag', 'محتوى تجريبي'));
        ncard.appendChild(a);
        return a;
      });
      var i = 0, timer = null;
      items[0].classList.add('on');
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function show(n) {
        items[i].classList.remove('on');
        i = n % items.length;
        items[i].classList.add('on');
      }
      function play() {
        if (timer || reduced || items.length < 2) return;
        timer = setInterval(function () { if (!document.hidden) show(i + 1); }, 5000);
      }
      function stop() { if (timer) { clearInterval(timer); timer = null; } }
      ncard.addEventListener('mouseenter', stop);
      ncard.addEventListener('mouseleave', play);
      ncard.addEventListener('focusin', stop);
      ncard.addEventListener('focusout', play);
      play();
    });
  }

  /* 2) committee name chips from the "اللجان" tab */
  var cbox = document.querySelector('[data-cmt-home]');
  if (cbox) {
    get('https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent('اللجان'), function (rows) {
      var names = rows.map(function (c) { return { n: (c[0] || '').trim(), pub: c[8] }; })
        .filter(function (r) { return r.n && yes(r.pub); });
      if (!names.length) return;
      cbox.textContent = '';
      names.forEach(function (r, k) {
        var a = el('a', 'pl');
        a.href = 'committees.html';
        a.appendChild(el('i', '', String(k + 1)));
        a.appendChild(document.createTextNode(r.n));
        cbox.appendChild(a);
      });
    });
  }
})();
