/* Resala Nasr City: footer contact + social links from the "الإعدادات" tab of the Google Sheet (read only).
   Empty value = keep the page default. Edit the sheet, not this file. */
(function () {
  'use strict';
  var SHEET = '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg';
  if (!window.fetch) return;
  var list = document.querySelector('.f-contact');
  var social = document.querySelector('.f-brand .social');
  if (!list && !social) return;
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
  function okUrl(u) { return /^https:\/\/[^\s"'<>]+$/.test(u); }
  function digits(s) { return (s || '').replace(/[^\d+]/g, ''); }
  var url = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent('الإعدادات');
  var ctl = window.AbortController ? new AbortController() : null;
  var to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
  fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status);
    return r.text();
  }).then(function (t) {
    clearTimeout(to);
    var S = {};
    csv(t).slice(1).forEach(function (c) { var k = (c[0] || '').trim(); if (k) S[k] = (c[1] || '').trim(); });
    if (list) {
      var li = list.querySelectorAll('li');
      function setText(item, val, ltr) {
        if (!item || !val) return;
        item.textContent = '';
        var s = document.createElement('span');
        if (ltr) s.setAttribute('dir', 'ltr');
        s.textContent = val;
        item.appendChild(s);
      }
      if (S.address) setText(li[0], 'العنوان: ' + S.address, false);
      if (S.phone) {
        var d = digits(S.phone);
        if (d) {
          li[1].textContent = '';
          var a = document.createElement('a');
          a.href = 'tel:' + d; a.setAttribute('dir', 'ltr'); a.textContent = S.phone;
          li[1].appendChild(a);
        }
      }
      if (S.email && /^[^\s@<>"']+@[^\s@<>"']+$/.test(S.email)) {
        li[2].textContent = '';
        var m = document.createElement('a');
        m.href = 'mailto:' + S.email; m.textContent = S.email;
        li[2].appendChild(m);
      }
      var w = digits(S.whatsapp).replace(/^\+/, '');
      if (w && /^\d{8,15}$/.test(w)) {
        var wi = document.createElement('li'), wa = document.createElement('a');
        wa.href = 'https://wa.me/' + w; wa.target = '_blank'; wa.rel = 'noopener'; wa.textContent = 'تواصل عبر واتساب';
        wi.appendChild(wa); list.appendChild(wi);
      }
    }
    document.querySelectorAll('[data-set]').forEach(function (el) {
      var k = el.getAttribute('data-set'), v = (S[k] || '').trim();
      if (!v) return;
      var a = null;
      if (k === 'phone') { var d = digits(v); if (d) { a = document.createElement('a'); a.href = 'tel:' + d; a.setAttribute('dir', 'ltr'); a.textContent = v; } }
      else if (k === 'whatsapp') { var w = digits(v).replace(/^\+/, ''); if (/^\d{8,15}$/.test(w)) { a = document.createElement('a'); a.href = 'https://wa.me/' + w; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'راسلنا على واتساب'; } }
      else if (k === 'email') { if (/^[^\s@<>"\']+@[^\s@<>"\']+$/.test(v)) { a = document.createElement('a'); a.href = 'mailto:' + v; a.textContent = v; } }
      else if (k === 'address') { el.textContent = v; return; }
      else if (okUrl(v)) { a = document.createElement('a'); a.href = v; a.target = '_blank'; a.rel = 'noopener'; a.textContent = v; }
      else { el.textContent = v; return; }
      if (a) { el.textContent = ''; el.appendChild(a); }
    });
    if (social) {
      var fb = social.querySelector('a');
      if (fb && okUrl(S.facebook || '')) fb.href = S.facebook;
      var soon = social.querySelectorAll('.soon'), keys = ['instagram', 'youtube', 'tiktok'];
      keys.forEach(function (k, i) {
        var el = soon[i];
        if (!el || !okUrl(S[k] || '')) return;
        var a = document.createElement('a');
        a.href = S[k]; a.target = '_blank'; a.rel = 'noopener';
        a.setAttribute('aria-label', el.getAttribute('aria-label').replace(' (قريبًا)', ''));
        while (el.firstChild) a.appendChild(el.firstChild);
        el.parentNode.replaceChild(a, el);
      });
    }
  }).catch(function () { clearTimeout(to); });
})();
