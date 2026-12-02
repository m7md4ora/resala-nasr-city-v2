/* Resala Nasr City: upcoming convoys from the Google Sheet tab "القوافل" (read only).
   Edit the sheet, not this file. See docs/content-guide-ar.md */
(function () {
  'use strict';
  var CFG = { sheetId: '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg', tab: 'القوافل' };
  var MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DAY = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var $ = function (s) { return document.querySelector(s); };
  var list = $('#cv-list'), nextBox = $('#cv-next'), homeBox = $('#cv-next-home'), detail = $('#cd');
  var wantStrip = true;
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
  function safeUrl(u) { u = (u || '').trim(); return /^https?:\/\/[^\s<>"']+$/i.test(u) ? u : ''; }
  function parts(s) { return (s || '').split('|').map(function (x) { return x.trim(); }).filter(Boolean); }
  function today() {
    try {
      var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-');
      return +p[0] * 10000 + +p[1] * 100 + +p[2];
    } catch (e) { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  }
  function dateInfo(s) {
    var m = (s || '').trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return { key: 0, label: (s || '').trim(), day: '', d: '', mon: '' };
    var dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return { key: +m[1] * 10000 + +m[2] * 100 + +m[3], label: +m[3] + ' ' + MON[+m[2] - 1] + ' ' + m[1], day: DAY[dt.getUTCDay()], d: +m[3], mon: MON[+m[2] - 1] };
  }
  function svg(path) {
    var w = document.createElement('span'); w.className = 'ico';
    w.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
    return w;
  }
  var PIN = '<path d="M12 21s-7-5.4-7-11a7 7 0 1 1 14 0c0 5.6-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/>';
  var CAL = '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>';
  var CLK = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>';
  function meta(txt, ico) { var p = el('span', 'cm'); p.appendChild(svg(ico)); p.appendChild(document.createTextNode(txt)); return p; }
  function href(r) { return 'convoy.html?id=' + encodeURIComponent(r.id); }

  function regBtn(r, cls) {
    var u = safeUrl(r.reg);
    if (u) { var a = el('a', 'btn btn-red ' + (cls || ''), 'سجّل في القافلة'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
    var s = el('span', 'btn btn-ghost reg-off ' + (cls || ''), 'رابط التسجيل يُضاف قريبًا');
    s.setAttribute('aria-disabled', 'true');
    return s;
  }
  function nextCard(r) {
    var c = el('article', 'next-card');
    var dt = el('div', 'nc-date');
    dt.appendChild(el('b', '', String(r.di.d || '')));
    dt.appendChild(el('span', '', r.di.mon));
    var b = el('div', 'nc-body');
    b.appendChild(el('span', 'chip blue', 'القافلة القادمة'));
    if (r.demo) b.appendChild(el('span', 'chip dark', 'محتوى تجريبي'));
    b.appendChild(el('h3', '', r.title));
    var m = el('div', 'cms');
    m.appendChild(meta((r.di.day ? r.di.day + ' ' : '') + r.di.label, CAL));
    if (r.time) m.appendChild(meta(r.time, CLK));
    if (r.place) m.appendChild(meta(r.place, PIN));
    m.appendChild(el('span', 'cm free', 'مجانًا'));
    b.appendChild(m);
    var act = el('div', 'nc-act');
    var more = el('a', 'btn btn-blue', 'تفاصيل القافلة'); more.href = href(r);
    act.appendChild(more); act.appendChild(regBtn(r));
    b.appendChild(act);
    c.appendChild(dt); c.appendChild(b);
    return c;
  }
  function rowCard(r) {
    var a = el('a', 'cv-row'); a.href = href(r);
    var d = el('div', 'cr-date'); d.appendChild(el('b', '', String(r.di.d || ''))); d.appendChild(el('span', '', r.di.mon));
    var b = el('div', 'cr-body');
    b.appendChild(el('h3', '', r.title));
    var m = el('div', 'cms');
    if (r.time) m.appendChild(meta(r.time, CLK));
    if (r.place) m.appendChild(meta(r.place, PIN));
    b.appendChild(m);
    if (r.demo) b.appendChild(el('span', 'chip dark', 'محتوى تجريبي'));
    a.appendChild(d); a.appendChild(b);
    return a;
  }
  function strip(up) {
    if (!up.length) return;
    var s = el('div', 'ev-strip');
    var in_ = el('div', 'container ev-in');
    in_.appendChild(el('b', '', 'فعاليات قادمة'));
    up.slice(0, 3).forEach(function (r) {
      var a = el('a', 'ev-pill'); a.href = href(r);
      a.appendChild(el('span', 'd', r.di.d + ' ' + r.di.mon));
      a.appendChild(document.createTextNode(r.title));
      in_.appendChild(a);
    });
    s.appendChild(in_);
    var h = $('header.site'); if (h && h.parentNode) h.parentNode.insertBefore(s, h);
  }
  function block(title, cls) { var s = el('section', 'cd-blk ' + (cls || '')); s.appendChild(el('h2', '', title)); return s; }
  function renderDetail(r) {
    document.title = r.title + ' | قوافل طبية رسالة – فرع مدينة نصر';
    $('#cd-title').textContent = r.title;
    $('#cd-crumb').textContent = r.title;
    $('#cd-lead').textContent = (r.di.day ? r.di.day + ' ' : '') + r.di.label + (r.time ? ' · ' + r.time : '');
    detail.textContent = '';
    var grid = el('div', 'cd-grid');
    var main = el('div', 'cd-main'), side = el('aside', 'cd-side');
    if (r.demo) main.appendChild(el('p', 'cd-demo', 'محتوى تجريبي للعرض: الموعد والمكان والأسماء افتراضية.'));
    if (r.desc) main.appendChild(el('p', 'cd-desc', r.desc));
    var sv = parts(r.services);
    if (sv.length) {
      var b = block('خدمات هذه القافلة'); var u = el('ul', 'cd-svc');
      sv.forEach(function (x) { u.appendChild(el('li', '', x)); });
      b.appendChild(u); main.appendChild(b);
    }
    var pr = parts(r.program);
    if (pr.length) {
      var b2 = block('برنامج اليوم'); var ol = el('ol', 'cd-prog');
      pr.forEach(function (x) {
        var i = x.indexOf(' - '); var li = el('li');
        if (i > 0) { li.appendChild(el('b', '', x.slice(0, i))); li.appendChild(el('span', '', x.slice(i + 3))); }
        else li.appendChild(el('span', '', x));
        ol.appendChild(li);
      });
      b2.appendChild(ol); main.appendChild(b2);
    }
    var tm = parts(r.team);
    if (tm.length) {
      var b3 = block('الفريق والمتحدثون'); var g = el('div', 'cd-team');
      tm.forEach(function (x) {
        var i = x.indexOf(' - '); var nm = i > 0 ? x.slice(0, i) : x, role = i > 0 ? x.slice(i + 3) : '';
        var c = el('div', 'tm'); c.appendChild(el('i', '', nm.replace(/^(د\.|م\.|أ\.)\s*/, '').charAt(0) || '؟'));
        var t = el('div'); t.appendChild(el('b', '', nm)); if (role) t.appendChild(el('span', '', role)); c.appendChild(t); g.appendChild(c);
      });
      b3.appendChild(g); main.appendChild(b3);
    }
    var logos = parts(r.partners);
    var pb = block('بالتعاون مع');
    if (logos.length) {
      var pg = el('div', 'cd-partners'); logos.forEach(function (x) { pg.appendChild(el('span', 'pn', x)); }); pb.appendChild(pg); main.appendChild(pb);
    } else if (r.demo) {
      pb.appendChild(el('div', 'pl-slot', 'مكان شعارات الشركاء: فارغ حتى موافقة كل شريك')); main.appendChild(pb);
    }
    var card = el('div', 'cd-card');
    card.appendChild(el('h3', '', 'معلومات القافلة'));
    var m = el('div', 'cms col');
    m.appendChild(meta((r.di.day ? r.di.day + ' ' : '') + r.di.label, CAL));
    if (r.time) m.appendChild(meta(r.time, CLK));
    if (r.place) m.appendChild(meta(r.place, PIN));
    m.appendChild(el('span', 'cm free', 'الكشف مجاني'));
    card.appendChild(m);
    var map = safeUrl(r.map);
    if (map) { var a = el('a', 'btn btn-ghost', 'افتح الموقع على الخريطة'); a.href = map; a.target = '_blank'; a.rel = 'noopener noreferrer'; card.appendChild(a); }
    card.appendChild(regBtn(r));
    card.appendChild(el('p', 'cd-fine', 'التسجيل عبر نموذج جوجل فقط. لا نطلب أي مبالغ ولا تحويلات.'));
    side.appendChild(card);
    grid.appendChild(main); grid.appendChild(side); detail.appendChild(grid);
  }

  function renderEmpty(detail, msg) {
    detail.textContent = '';
    var card = el('div', 'cd-empty');
    var ic = el('span', 'cd-empty-ic'); ic.setAttribute('aria-hidden', 'true');
    ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h11v9H2zM13 10h5l3 3v3h-8"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>';
    card.appendChild(ic);
    card.appendChild(el('h2', '', 'لم نجد هذه القافلة'));
    card.appendChild(el('p', '', msg || 'اللينك غير مكتمل، أو القافلة غير معلنة حاليًا. تقدر تشوف كل القوافل القادمة من صفحة القوافل.'));
    var cta = el('div', 'cta');
    var a1 = el('a', 'btn btn-blue', 'كل القوافل القادمة'); a1.href = 'convoys.html';
    var a2 = el('a', 'btn btn-ghost', 'الصفحة الرئيسية'); a2.href = 'index.html';
    cta.appendChild(a1); cta.appendChild(a2);
    card.appendChild(cta);
    detail.appendChild(card);
    var lead = document.getElementById('cd-lead'); if (lead) lead.textContent = '';
    var crumb = document.getElementById('cd-crumb'); if (crumb) crumb.textContent = 'قافلة غير موجودة';
  }
  var url = 'https://docs.google.com/spreadsheets/d/' + CFG.sheetId + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(CFG.tab);
  var ctl = window.AbortController ? new AbortController() : null;
  var to = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
  fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
    if (!r.ok) throw new Error('http ' + r.status); return r.text();
  }).then(function (t) {
    clearTimeout(to);
    var all = csv(t).slice(1).map(function (c) {
      return { pub: c[0], id: (c[1] || '').trim(), date: c[2], time: (c[3] || '').trim(), title: (c[4] || '').trim(), place: (c[5] || '').trim(), map: c[6], desc: (c[7] || '').trim(), services: c[8], program: c[9], team: c[10], reg: c[11], demo: yes(c[12]), partners: c[13] };
    }).filter(function (r) { return yes(r.pub) && r.title && r.id; });
    all.forEach(function (r) { r.di = dateInfo(r.date); });
    var td = today();
    var up = all.filter(function (r) { return r.di.key >= td; }).sort(function (a, b) { return a.di.key - b.di.key; });
    strip(up);
    if (homeBox && up.length) { homeBox.appendChild(nextCard(up[0])); var hs = $('#cv-home'); if (hs) hs.hidden = false; }
    if (list) {
      list.textContent = '';
      if (!up.length) { list.appendChild(el('p', 'cv-empty', 'لا توجد قوافل قادمة معلنة حاليًا. تابعنا قريبًا.')); }
      else {
        if (nextBox) nextBox.appendChild(nextCard(up[0]));
        up.slice(1).forEach(function (r) { list.appendChild(rowCard(r)); });
      }
      var n = $('#cv-demo-note');
      if (n && up.some(function (r) { return r.demo; })) { n.hidden = false; n.textContent = 'كل المواعيد والأماكن الحالية محتوى تجريبي للعرض.'; }
    }
    if (detail) {
      var id = (new URLSearchParams(location.search)).get('id') || '';
      if (!id) { renderEmpty(detail); return; }
      var r = all.filter(function (x) { return x.id === id; })[0];
      if (r) renderDetail(r);
      else renderEmpty(detail);
    }
  }).catch(function () {
    clearTimeout(to);
    var msg = 'تعذر تحميل مواعيد القوافل الآن. حاول مرة أخرى بعد قليل.';
    if (list) { list.textContent = ''; list.appendChild(el('p', 'cv-empty', msg)); }
    if (detail) renderEmpty(detail, msg);
  });
})();
