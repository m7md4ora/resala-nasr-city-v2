/* «الأماكن اللي وصلنالها» — تجربة كرة أرضية 3D تفاعلية (V2 preview فقط).
   Lazy-load: مكتبة three.js لا تُحمّل إلا عند فتح التجربة.
   ESC للإغلاق، احترام prefers-reduced-motion، بديل نصي عند غياب WebGL. */
(function () {
  'use strict';
  var ov = null, built = false, renderer = null, scene = null, camera = null, raf = 0;
  var globeGroup = null, pointsGroup = null, raycaster = null, pointer = null;
  var markers = [], introT = 0, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targetZ = 6.0, fullZ = 3.4, egyptZ = 2.4, focused = false, focusedIdx = -1, dragging = false, idleT = 0, rotYT = 0, rotXT = 0.35, introPhase = 0;
  var TEX = 'https://unpkg.com/three-globe@2.31.1/example/img/';

  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src; s.onload = cb; s.onerror = function () { showFallback(); };
    document.head.appendChild(s);
  }

  function build() {
    if (built) return; built = true;
    var meta = window.GLOBE_META || {};
    ov = document.createElement('div');
    ov.id = 'globe-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', meta.title || 'الأماكن اللي وصلنالها');
    ov.setAttribute('dir', 'rtl');
    ov.innerHTML =
      '<div class="gl-head">' +
        '<span style="width:44px"></span>' +
        '<div class="gl-title"><h2>' + (meta.title || '') + '</h2><p>' + (meta.subtitle || '') + '</p></div>' +
        '<button class="gl-close" type="button" aria-label="إغلاق">✕</button>' +
      '</div>' +
      '<button class="gl-skip" type="button">تخطي المقدمة</button>' +
      '<div class="gl-stage"></div>' +
      '<div class="gl-chips" role="group" aria-label="المحافظات"></div>' +
      '<div class="gl-card"><h3></h3><p class="gl-c1"></p><p class="gl-c2"></p><p class="gl-c3"></p><button class="gl-back" type="button">عودة للعرض العام</button></div>' +
      '<div class="gl-fallback"><h3>' + (meta.title || '') + '</h3><p>' + (meta.subtitle || '') + '</p><ul></ul><p style="color:#8fb8d8;font-size:12px">الأرقام التفصيلية: ' + (meta.pending || 'قيد التحديث') + '</p></div>';
    document.body.appendChild(ov);
    ov.querySelector('.gl-close').addEventListener('click', close);
    ov.querySelector('.gl-back').addEventListener('click', resetView);
    ov.querySelector('.gl-skip').addEventListener('click', function () { introT = 999; });
    document.addEventListener('keydown', onKey);
    var fb = ov.querySelector('.gl-fallback ul');
    var chips = ov.querySelector('.gl-chips');
    (window.GLOBE_PLACES || []).forEach(function (p, i) {
      var li = document.createElement('li'); li.textContent = p.gov; fb.appendChild(li);
      var ch = document.createElement('button');
      ch.type = 'button'; ch.className = 'gl-chip'; ch.textContent = p.gov;
      ch.addEventListener('click', function () { focusPlace(i); });
      chips.appendChild(ch);
    });
  }

  function onKey(e) {
    if (!ov || !ov.classList.contains('open')) return;
    if (e.key === 'Escape') close();
  }

  function webglOK() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  }

  function showFallback() {
    if (ov) { ov.querySelector('.gl-fallback').classList.add('show'); ov.querySelector('.gl-skip').style.display = 'none'; }
  }

  function loadVillages() {
    try {
      var SHEET = '1qe-QJUxRk4DeXa25UrZ-LMzjyo8DBNop7C5Sunhq0Fg';
      fetch('https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent('الأماكن'))
        .then(function (r) { return r.text(); })
        .then(function (txt) {
          var rows = txt.split('\n').map(function (l) {
            return l.split(',').map(function (c) { return c.replace(/^"|"$/g, '').trim(); });
          });
          var head = rows[0] || [];
          var vi = head.findIndex(function (h) { return h.indexOf('القرى') !== -1; });
          if (vi < 1) vi = 3;
          (window.GLOBE_PLACES || []).forEach(function (p) {
            var row = rows.find(function (r) { return r[0] === p.gov; });
            if (row && row[vi]) p.villageList = row[vi].split('،').map(function (v) { return v.trim(); }).filter(Boolean);
          });
        }).catch(function () {});
    } catch (e) {}
  }

  function open() {
    build();
    loadVillages();
    ov.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (!webglOK()) { showFallback(); return; }
    if (!renderer) {
      loadScript('https://unpkg.com/three@0.160.0/build/three.min.js', function () { init(); });
    }
  }

  function close() {
    if (ov) ov.classList.remove('open');
    document.body.style.overflow = '';
    if (raf) cancelAnimationFrame(raf); raf = 0;
  }

  function llToV3(lat, lng, r) {
    var phi = (90 - lat) * Math.PI / 180, theta = (lng + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  }

  function init() {
    var stage = ov.querySelector('.gl-stage');
    var W = stage.clientWidth, H = stage.clientHeight;
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    stage.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    var aspect = W / H;
    fullZ = Math.min(5.2, Math.max(3.2, 1.25 / (Math.tan(22.5 * Math.PI / 180) * aspect)));
    camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
    camera.position.set(0, 0, reduced ? fullZ : 6.0);
    targetZ = reduced ? egyptZ : 6.0;
    introT = reduced ? 999 : 0;

    globeGroup = new THREE.Group(); scene.add(globeGroup);
    var loader = new THREE.TextureLoader(); loader.crossOrigin = 'anonymous';
    var geo = new THREE.SphereGeometry(1, 64, 64);
    var mat = new THREE.MeshPhongMaterial({ color: 0x223a5e });
    loader.load(TEX + 'earth-blue-marble.jpg', function (t) { mat.map = t; mat.needsUpdate = true; });
    loader.load(TEX + 'earth-topology.png', function (t) { mat.bumpMap = t; mat.bumpScale = 0.05; mat.needsUpdate = true; });
    globeGroup.add(new THREE.Mesh(geo, mat));

    /* هالة جوية */
    var atm = new THREE.Mesh(
      new THREE.SphereGeometry(1.06, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0,0,1.0)), 2.0); gl_FragColor = vec4(0.35,0.72,1.0,1.0) * i; }',
        blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false
      })
    );
    globeGroup.add(atm);

    /* نجوم */
    var starGeo = new THREE.BufferGeometry(), starVerts = [];
    for (var i = 0; i < 900; i++) {
      var r = 30 + Math.random() * 30, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
      starVerts.push(r * Math.sin(b) * Math.cos(a), r * Math.sin(b) * Math.sin(a), r * Math.cos(b));
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.7 })));

    /* إضاءة */
    scene.add(new THREE.AmbientLight(0x8fa8c8, 0.9));
    var sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(5, 2, 4); scene.add(sun);

    /* نقاط المحافظات */
    pointsGroup = new THREE.Group(); globeGroup.add(pointsGroup);
    (window.GLOBE_PLACES || []).forEach(function (p, idx) {
      var g = new THREE.Group();
      var sLat = 28.5 + (p.lat - 28.5) * 3.0, sLng = 31.3 + (p.lng - 31.3) * 3.0;
      var pos = llToV3(sLat, sLng, 1.01);
      p._lat = sLat;
      g.position.copy(pos);
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 12), new THREE.MeshBasicMaterial({ color: 0x9edcff }));
      g.add(dot);
      var halo = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.16 }));
      g.add(halo);
      var hit = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      g.add(hit);
      /* اسم المحافظة */
      var cv = document.createElement('canvas'); cv.width = 256; cv.height = 80;
      var cx = cv.getContext('2d');
      cx.font = '700 46px Cairo, Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      var tw = cx.measureText(p.gov).width;
      cx.fillStyle = 'rgba(6,17,34,.78)';
      cx.beginPath();
      if (cx.roundRect) cx.roundRect(128 - tw / 2 - 14, 14, tw + 28, 52, 26); else cx.rect(128 - tw / 2 - 14, 14, tw + 28, 52);
      cx.fill();
      cx.fillStyle = '#ffffff';
      cx.fillText(p.gov, 128, 42);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: true }));
      sp.scale.set(0.05, 0.0156, 1);
      sp.position.set(0, 0.055, 0);
      sp.material.opacity = 0;
      g.add(sp);
      g.userData = { idx: idx, gov: p.gov, halo: halo, label: sp };
      g.visible = reduced;
      pointsGroup.add(g); markers.push(g);
    });

    /* وجه الكرة نحو مصر */
    rotYT = -(31 + 180) * Math.PI / 180 + Math.PI / 2;
    rotXT = 0.45;
    globeGroup.rotation.y = rotYT - 1.6;
    globeGroup.rotation.x = rotXT;

    /* تفاعل */
    raycaster = new THREE.Raycaster(); pointer = new THREE.Vector2();
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    window.addEventListener('resize', onResize);

    var dragX = 0, lastX = 0, lastY = 0;
    function onDown(e) { dragging = true; idleT = 0; lastX = e.clientX; lastY = e.clientY; dragX = 0; }
    function onMove(e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      dragX += Math.abs(dx) + Math.abs(dy);
      globeGroup.rotation.y += dx * 0.006;
      rotYT = globeGroup.rotation.y;
      rotXT = Math.max(-0.6, Math.min(1.2, rotXT + dy * 0.003));
      globeGroup.rotation.x = rotXT;
      idleT = 0;
    }
    renderer.domElement.addEventListener('pointerup', function (e) {
      dragging = false;
      if (dragX < 8) pick(e);
    });
    function onResize() {
      var s = ov.querySelector('.gl-stage'); if (!renderer) return;
      camera.aspect = s.clientWidth / s.clientHeight; camera.updateProjectionMatrix();
      renderer.setSize(s.clientWidth, s.clientHeight);
    }
    window.__globe = { camera: camera, renderer: renderer, markers: markers, group: globeGroup };
    animate();
  }

  function pick(e) {
    var rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(pointsGroup.children, true);
    if (hits.length) {
      var g = hits[0].object.parent;
      while (g && g.userData.idx == null) g = g.parent;
      if (g) focusPlace(g.userData.idx);
    }
  }

  function focusPlace(idx) {
    if (!pointsGroup) return;
    var p = (window.GLOBE_PLACES || [])[idx];
    var meta = window.GLOBE_META || {};
    var card = ov.querySelector('.gl-card');
    card.querySelector('h3').textContent = p.gov;
    card.querySelector('.gl-c1').textContent = 'عدد القوافل: ' + (p.convoys != null ? p.convoys : (meta.pending || 'قيد التحديث'));
    card.querySelector('.gl-c2').textContent = 'القرى والمناطق: ' + (p.villages != null ? p.villages : (meta.pending || 'قيد التحديث'));
    card.querySelector('.gl-c3').textContent = 'إجمالي المستفيدين: ' + (p.beneficiaries != null ? p.beneficiaries : (meta.pending || 'قيد التحديث'));
    card.classList.add('show');
    focused = true; focusedIdx = idx; introT = 999; idleT = 0;
    var g = markers[idx];
    /* أسماء القرى الموثقة فقط (من تبويب الأماكن) */
    markers.forEach(function (m) {
      if (m.userData.vlabels) m.userData.vlabels.forEach(function (v) { v.visible = false; });
    });
    var vl = (p.villageList || []);
    if (!g.userData.vlabels && vl.length) {
      g.userData.vlabels = vl.map(function (vname, k) {
        var cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 64;
        var cx2 = cv2.getContext('2d');
        cx2.font = '700 40px Cairo, Arial, sans-serif'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle';
        var tw2 = cx2.measureText(vname).width;
        cx2.fillStyle = 'rgba(6,17,34,.72)';
        cx2.beginPath();
        if (cx2.roundRect) cx2.roundRect(128 - tw2 / 2 - 12, 10, tw2 + 24, 44, 22); else cx2.rect(128 - tw2 / 2 - 12, 10, tw2 + 24, 44);
        cx2.fill();
        cx2.fillStyle = '#bfe3ff';
        cx2.fillText(vname, 128, 34);
        var sp2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv2), transparent: true, depthTest: true }));
        sp2.scale.set(0.05, 0.0125, 1);
        sp2.position.set((k % 2 ? 0.075 : -0.075), 0.02 + Math.floor(k / 2) * 0.028, 0);
        sp2.visible = false;
        g.add(sp2);
        return sp2;
      });
    }
    if (g.userData.vlabels) g.userData.vlabels.forEach(function (v) { v.visible = true; });
    var target = g.position.clone().normalize();
    rotYT = -Math.atan2(target.x, target.z);
    rotXT = Math.max(-0.6, Math.min(1.2, p._lat * Math.PI / 180 * 0.85));
    targetZ = 1.75;
  }

  function resetView() {
    ov.querySelector('.gl-card').classList.remove('show');
    focused = false; focusedIdx = -1; idleT = 0;
    rotYT = -(31 + 180) * Math.PI / 180 + Math.PI / 2;
    rotXT = 0.45;
    targetZ = egyptZ;
  }

  function animate() {
    raf = requestAnimationFrame(animate);
    if (!renderer) return;
    if (introT < 999) {
      introT += 0.03;
      var t = Math.min(introT / 0.8, 1);
      targetZ = 6.0 - (6.0 - egyptZ) * t;
      markers.forEach(function (g, i) { g.visible = t > 0.1 + i * 0.08; });
      if (t >= 1) { introT = 999; idleT = 0; }
    } else if (!reduced && !dragging && !focused) {
      idleT += 1;
      if (idleT > 120) rotYT += 0.0006;
    }
    if (!reduced) {
      globeGroup.rotation.y += (rotYT - globeGroup.rotation.y) * 0.22;
      globeGroup.rotation.x += (rotXT - globeGroup.rotation.x) * 0.22;
      camera.position.z += (targetZ - camera.position.z) * 0.2;
      if (Math.abs(targetZ - camera.position.z) < 0.01) camera.position.z = targetZ;
    } else {
      globeGroup.rotation.y = rotYT;
      globeGroup.rotation.x = rotXT;
      camera.position.z = targetZ;
    }
    var pulse = 0.1 + Math.abs(Math.sin(Date.now() * 0.003)) * 0.08;
    markers.forEach(function (g) {
      if (g.userData.halo) g.userData.halo.material.opacity = reduced ? 0.16 : pulse;
      if (g.userData.label) {
        var lo = (camera.position.z < 2.9) ? 1 : 0;
        if (focused && focusedIdx !== g.userData.idx) lo = 0.35;
        g.userData.label.material.opacity += (lo - g.userData.label.material.opacity) * 0.15;
      }
    });
    renderer.render(scene, camera);
  }

  /* زر النافبار على كل الصفحات */
  function injectNavBtn() {
    var nav = document.querySelector('nav.links');
    if (!nav || nav.querySelector('.gl-nav-btn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'gl-nav-btn'; b.textContent = 'الأماكن اللي وصلنالها 🌍';
    b.addEventListener('click', open);
    nav.appendChild(b);
  }

  window.openGlobe = open;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectNavBtn);
  else injectNavBtn();
})();
