/* Resala Nasr City: committees from the Google Sheet tab "اللجان" (read only).
   Columns: اللجنة | التصنيف | نبذة | بتعمل إيه | مهارات مفيدة | هتتعلم إيه | لينك PDF | تجريبي | منشورة
   Edit the sheet, not this file. */
(function () {
  'use strict';
  var SHEET = '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg';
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
  function safeUrl(u) { u = (u || '').trim(); return /^https?:\/\/[^\s<>"']+$/i.test(u) ? u : ''; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  var ICONS = [
    '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    '<path d="M9 3h6M10 3v5l-4.8 9.4A2.4 2.4 0 0 0 7.3 21h9.4a2.4 2.4 0 0 0 2.1-3.6L14 8V3"/>',
    '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13" r="3.4"/><path d="M9 7l1.4-2.6h3.2L15 7"/>',
    '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3 2.9-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.7c2.4.3 4 1.8 4.5 4.3"/>',
    '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h4"/>',
    '<path d="M2 7h11v9H2zM13 10h5l3 3v3h-8"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>'
  ];
  function icon(i) {
    var s = document.createElement('span'); s.className = 'ic';
    s.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[i % ICONS.length] + '</svg>';
    return s;
  }
  function load(cb) {
    var url = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent('اللجان');
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (t) {
      clearTimeout(to);
      var rows = csv(t).slice(1).map(function (c, i) {
        return { id: i, name: (c[0] || '').trim(), cat: (c[1] || '').trim() || 'عام', intro: (c[2] || '').trim(), does: (c[3] || '').trim(), skills: (c[4] || '').trim(), learn: (c[5] || '').trim(), pdf: safeUrl(c[6]), demo: yes(c[7]), pub: yes(c[8]) };
      }).filter(function (r) { return r.name && r.pub; });
      cb(rows, null);
    }).catch(function (e) { clearTimeout(to); cb(null, e); });
  }
  window.RNC_COMMITTEES = { load: load, icon: icon, el: el };

  /* ---- committees guide page ---- */
  var guide = document.getElementById('cm-guide');
  if (!guide) return;
  load(function (rows, err) {
    guide.textContent = '';
    if (err || !rows || !rows.length) {
      guide.appendChild(el('p', 'cv-empty', 'دليل اللجان قيد التحديث — تابعونا قريبًا.'));
      return;
    }
    var cats = [], byCat = {};
    rows.forEach(function (r) { if (!byCat[r.cat]) { byCat[r.cat] = []; cats.push(r.cat); } byCat[r.cat].push(r); });
    cats.forEach(function (cat) {
      var h = el('div', 'cat-head');
      h.appendChild(el('b', '', cat));
      h.appendChild(el('span', 'ln'));
      h.appendChild(el('span', 'chip blue', byCat[cat].length + (byCat[cat].length > 2 ? ' لجان' : ' لجنة')));
      guide.appendChild(h);
      var g = el('div', 'cmt-g');
      byCat[cat].forEach(function (r, i) {
        var c = el('div', 'cmt');
        c.appendChild(icon(i));
        c.appendChild(el('h3', '', r.name));
        c.appendChild(el('p', '', r.intro || 'النبذة قيد التحديث.'));
        var acts = el('div', 'acts');
        if (r.pdf) { var a = el('a', 'btn btn-blue', 'عرض الدليل (PDF)'); a.href = r.pdf; a.target = '_blank'; a.rel = 'noopener'; acts.appendChild(a); }
        else acts.appendChild(el('span', 'pdf-off', 'الملف التعريفي قيد التحديث'));
        c.appendChild(acts);
        if (r.demo) c.appendChild(el('span', 'demo-note', 'بيانات اللجنة قيد المراجعة'));
        g.appendChild(c);
      });
      guide.appendChild(g);
    });
  });
})();
