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

  /* 1) rotating latest-5 news strip */
  var view = document.querySelector('[data-news-rotate]');
  if (view) {
    get('https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&headers=1&gid=1570491129', function (rows) {
      rows = rows.map(function (c) {
        return { pub: c[0], date: c[1], cat: (c[2] || '').trim(), title: (c[3] || '').trim() };
      }).filter(function (r) { return yes(r.pub) && r.title; });
      rows.sort(function (a, b) { return dateKey(b.date) - dateKey(a.date); });
      rows = rows.slice(0, 5);
      if (!rows.length) return;
      view.textContent = '';
      var items = rows.map(function (r) {
        var a = el('a', 'nt-item');
        a.href = 'news.html';
        if (r.cat) a.appendChild(el('span', 'nt-cat', r.cat));
        a.appendChild(el('span', 'nt-t', r.title));
        if (r.date) a.appendChild(el('span', 'nt-date', dateLabel(r.date)));
        view.appendChild(a);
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
      var box = view.closest('.nt-box');
      if (box) {
        box.addEventListener('mouseenter', stop);
        box.addEventListener('mouseleave', play);
        box.addEventListener('focusin', stop);
        box.addEventListener('focusout', play);
      }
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
        var a = el('a', 'pl rv d' + (k % 3 + 1));
        a.href = 'committees.html';
        a.appendChild(el('i', '', String(k + 1)));
        a.appendChild(document.createTextNode(r.n));
        cbox.appendChild(a);
      });
    });
  }
})();
