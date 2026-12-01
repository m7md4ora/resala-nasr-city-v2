/* Resala Nasr City: 3-step volunteering flow (committees from sheet tab "اللجان").
   Form POSTs to VOL_ENDPOINT (Apps Script on the branch's Google account) when set;
   until activated, submission shows an honest pending note and a contact route. */
(function () {
  'use strict';
  var VOL_ENDPOINT = ''; /* Apps Script /exec URL goes here once activated */
  var flow = document.getElementById('vflow');
  if (!flow) return;
  var el = window.RNC_COMMITTEES.el, icon = window.RNC_COMMITTEES.icon;
  var steps = Array.prototype.slice.call(flow.querySelectorAll('.vstep'));
  var dots = Array.prototype.slice.call(flow.querySelectorAll('.steps .st'));
  var picked = null, data = [];

  function show(n) {
    steps.forEach(function (s) { s.hidden = s.getAttribute('data-step') !== String(n); });
    dots.forEach(function (d, i) {
      d.classList.toggle('on', i === n - 1);
      d.classList.toggle('done', i < n - 1);
    });
    var bar = flow.querySelector('.steps');
    if (bar) { var y = bar.getBoundingClientRect().top + window.scrollY - 90; window.scrollTo({ top: y, behavior: 'smooth' }); }
    var first = steps[n - 1].querySelector('button, input, select, a');
    if (first && n > 1) first.focus({ preventScroll: true });
  }
  function esc(s) { return s; }

  /* step 1: committee cards */
  function renderGrid() {
    var g = document.getElementById('vf-grid');
    g.textContent = '';
    if (!data.length) { g.appendChild(el('p', 'cv-empty', 'قائمة اللجان قيد التحديث — تابعونا قريبًا.')); return; }
    var grid = el('div', 'cmt-g');
    data.forEach(function (r, i) {
      var c = el('div', 'cmt');
      c.appendChild(icon(i));
      c.appendChild(el('h3', '', r.name));
      c.appendChild(el('p', '', r.intro || 'النبذة قيد التحديث.'));
      var acts = el('div', 'acts');
      var b = el('button', 'btn btn-blue', 'تفاصيل اللجنة');
      b.type = 'button';
      b.addEventListener('click', function () { pick(r, true); });
      acts.appendChild(b);
      c.appendChild(acts);
      grid.appendChild(c);
    });
    g.appendChild(grid);
  }

  /* step 2: committee details */
  function pick(r, go) {
    picked = r;
    document.getElementById('vd-name').textContent = r.name;
    document.getElementById('vd-cat').textContent = r.cat;
    document.getElementById('vd-intro').textContent = r.intro || 'النبذة قيد التحديث.';
    document.getElementById('vd-does').textContent = r.does || 'قيد التحديث';
    document.getElementById('vd-skills').textContent = r.skills || 'قيد التحديث';
    document.getElementById('vd-learn').textContent = r.learn || 'قيد التحديث';
    if (go) show(2);
  }

  document.getElementById('vd-join').addEventListener('click', function () {
    document.getElementById('vf-picked-name').textContent = picked ? picked.name : '';
    show(3);
  });
  document.getElementById('vd-back').addEventListener('click', function () { show(1); });
  document.getElementById('vf-change').addEventListener('click', function () { show(1); });

  /* availability slider labels */
  var avail = document.getElementById('vf-avail'), availOut = document.getElementById('vf-avail-out');
  var AV = ['مش متاح حاليًا', 'يوم واحد', 'يومين', '3 أيام', '4 أيام أو أكثر'];
  function av() { availOut.textContent = AV[+avail.value] || AV[0]; }
  avail.addEventListener('input', av); av();

  /* graduate checkbox disables study field note */
  var grad = document.getElementById('vf-grad'), study = document.getElementById('vf-study');
  grad.addEventListener('change', function () {
    study.required = !grad.checked;
    study.disabled = grad.checked;
    study.placeholder = grad.checked ? 'خريج' : 'مثال: تالتة طب حلوان';
    if (grad.checked) study.value = '';
  });

  /* submit */
  var form = document.getElementById('vform');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = form.querySelector('.err');
    err.classList.remove('show');
    if (!form.reportValidity()) return;
    var fd = {
      committee: picked ? picked.name : '',
      name: document.getElementById('vf-name').value.trim(),
      whatsapp: document.getElementById('vf-wa').value.trim(),
      age: document.getElementById('vf-age').value.trim(),
      gov: document.getElementById('vf-gov').value,
      study: grad.checked ? 'خريج' : study.value.trim(),
      graduate: grad.checked ? 'نعم' : 'لا',
      convoys: (form.querySelector('input[name="convoys"]:checked') || {}).value || '',
      availability: AV[+avail.value],
      volunteered: (form.querySelector('input[name="vol"]:checked') || {}).value || '',
      heard: document.getElementById('vf-heard').value
    };
    if (!fd.convoys || !fd.volunteered) { err.textContent = 'من فضلك جاوب على كل الأسئلة المطلوبة.'; err.classList.add('show'); return; }
    if (!VOL_ENDPOINT) {
      form.querySelector('.pend').classList.add('show');
      return;
    }
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'جارٍ الإرسال…';
    fetch(VOL_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(fd) }).then(function () {
      form.querySelector('.ok2').classList.add('show');
      form.reset(); av();
      btn.disabled = false; btn.textContent = 'أرسل الطلب';
    }).catch(function () {
      err.textContent = 'تعذر الإرسال الآن — حاول مرة أخرى أو تواصل معنا.';
      err.classList.add('show');
      btn.disabled = false; btn.textContent = 'أرسل الطلب';
    });
  });

  window.RNC_COMMITTEES.load(function (rows, err) {
    data = rows || [];
    renderGrid();
  });
  show(1);
})();
