/* «الأماكن اللي وصلنالها» — تجربة كرة أرضية 3D تفاعلية (V2 preview فقط).
   Lazy-load: مكتبة three.js لا تُحمّل إلا عند فتح التجربة.
   ESC للإغلاق، احترام prefers-reduced-motion، بديل نصي عند غياب WebGL. */
(function () {
  'use strict';
  var ov = null, built = false, renderer = null, scene = null, camera = null, raf = 0;
  var globeGroup = null, pointsGroup = null, raycaster = null, pointer = null;
  var markers = [], arcs = [], rings = [], arcMovers = [], labelEls = [];
  var introT = 0, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targetZ = 6.0, fullZ = 3.4, egyptZ = 2.4, focused = false, focusedIdx = -1, dragging = false, idleT = 0, rotYT = 0, rotXT = 0.35;
  var hidden = false;
  var TEX = 'https://unpkg.com/three-globe@2.31.1/example/img/';
  var _v1, _v2;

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
      '<div class="gl-stage"><div class="gl-labels"></div></div>' +
      '<div class="gl-chips" role="group" aria-label="المحافظات"></div>' +
      '<div class="gl-card"><h3></h3><p class="gl-c1"></p><p class="gl-c2"></p><p class="gl-c3"></p><button class="gl-back" type="button">عودة للعرض العام</button></div>' +
      '<div class="gl-fallback"><h3>' + (meta.title || '') + '</h3><p>' + (meta.subtitle || '') + '</p><ul></ul><p style="color:#8fb8d8;font-size:12px">الأرقام التفصيلية: ' + (meta.pending || 'قيد التحديث') + '</p></div>';
    document.body.appendChild(ov);
    ov.querySelector('.gl-close').addEventListener('click', close);
    ov.querySelector('.gl-back').addEventListener('click', resetView);
    ov.querySelector('.gl-skip').addEventListener('click', function () { introT = 999; });
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', function () {
      hidden = document.hidden;
      if (!hidden && renderer && !raf) animate();
    });
    var fb = ov.querySelector('.gl-fallback ul');
    var chips = ov.querySelector('.gl-chips');
    (window.GLOBE_PLACES || []).forEach(function (p, i) {
      var li = document.createElement('li'); li.textContent = p.gov; fb.appendChild(li);
      var ch = document.createElement('button');
      ch.type = 'button'; ch.className = 'gl-chip'; ch.textContent = p.gov;
      ch.addEventListener('click', function () { focusPlace(i); });
      chips.appendChild(ch);
      var lb = document.createElement('div');
      lb.className = 'gl-label';
      lb.textContent = p.gov;
      lb.style.display = 'none';
      ov.querySelector('.gl-labels').appendChild(lb);
      labelEls.push(lb);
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
    } else if (!raf) animate();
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
    _v1 = new THREE.Vector3(); _v2 = new THREE.Vector3();
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, W < 600 ? 1.5 : 2));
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

    /* هالة جوية رفيعة */
    var atm = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'varying vec3 vN; void main(){ float i = pow(0.66 - dot(vN, vec3(0,0,1.0)), 2.4); gl_FragColor = vec4(0.0,0.55,0.75,1.0) * i * 0.8; }',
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

    /* نقاط المحافظات + حلقات نابضة + أقواس من القاهرة */
    pointsGroup = new THREE.Group(); globeGroup.add(pointsGroup);
    var cairoLat = 28.5 + (30.04 - 28.5) * 3.0, cairoLng = 31.3 + (31.24 - 31.3) * 3.0;
    var cairoPos = llToV3(cairoLat, cairoLng, 1.01);
    var arcMat = new THREE.LineBasicMaterial({ color: 0x008cc0, transparent: true, opacity: 0.5 });
    var moverGeo = new THREE.SphereGeometry(0.008, 8, 8);
    var moverMat = new THREE.MeshBasicMaterial({ color: 0x7ec4ff });
    var ringGeo = new THREE.RingGeometry(0.011, 0.015, 32);

    (window.GLOBE_PLACES || []).forEach(function (p, idx) {
      var g = new THREE.Group();
      var sLat = 28.5 + (p.lat - 28.5) * 3.0, sLng = 31.3 + (p.lng - 31.3) * 3.0;
      var pos = llToV3(sLat, sLng, 1.01);
      p._lat = sLat;
      g.position.copy(pos);
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.007, 12, 12), new THREE.MeshBasicMaterial({ color: 0x9edcff }));
      g.add(dot);
      var hit = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
      g.add(hit);
      /* حلقة نابضة */
      var ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }));
      ring.lookAt(pos.clone().multiplyScalar(2));
      g.add(ring);
      g.userData = { idx: idx, gov: p.gov, ring: ring };
      g.visible = reduced;
      pointsGroup.add(g); markers.push(g); rings.push(ring);

      /* قوس من القاهرة */
      var mid = cairoPos.clone().add(pos).multiplyScalar(0.5).normalize()
        .multiplyScalar(1 + cairoPos.distanceTo(pos) * 0.45);
      var curve = new THREE.QuadraticBezierCurve3(cairoPos, mid, pos);
      var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), arcMat);
      line.visible = reduced;
      pointsGroup.add(line); arcs.push(line);
      var mv = new THREE.Mesh(moverGeo, moverMat);
      mv.visible = false;
      pointsGroup.add(mv);
      arcMovers.push({ mesh: mv, curve: curve, t: idx * 0.17 });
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

  function updateLabels() {
    var stage = ov.querySelector('.gl-stage');
    var W = stage.clientWidth, H = stage.clientHeight;
    var placed = [];
    markers.forEach(function (g, i) {
      var lb = labelEls[i];
      g.getWorldPosition(_v1);
      _v2.copy(camera.position).normalize();
      var facing = _v1.clone().normalize().dot(_v2);
      var zoomed = camera.position.z < 2.9;
      if (facing < 0.08 || !zoomed) { lb.style.display = 'none'; return; }
      _v1.project(camera);
      var x = (_v1.x * 0.5 + 0.5) * W;
      var y = (-_v1.y * 0.5 + 0.5) * H - 16;
      /* منع التداخل: الأولوية للمحدد */
      var w = lb.offsetWidth || 60, h = 20;
      for (var k = 0; k < placed.length; k++) {
        var r = placed[k];
        if (Math.abs(x - r.x) < (w + r.w) / 2 + 6 && Math.abs(y - r.y) < h + 6) {
          if (i !== focusedIdx) { lb.style.display = 'none'; return; }
        }
      }
      lb.style.display = 'block';
      lb.style.transform = 'translate(-50%,-100%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      lb.classList.toggle('sel', i === focusedIdx);
      placed.push({ x: x, y: y, w: w });
    });
  }

  function animate() {
    if (hidden) { raf = 0; return; }
    raf = requestAnimationFrame(animate);
    if (!renderer) return;
    if (introT < 999) {
      introT += 0.03;
      var t = Math.min(introT / 0.8, 1);
      targetZ = 6.0 - (6.0 - egyptZ) * t;
      markers.forEach(function (g, i) { g.visible = t > 0.1 + i * 0.08; });
      arcs.forEach(function (a, i) { a.visible = t > 0.4 + i * 0.08; });
      if (t >= 1) { introT = 999; idleT = 0; arcMovers.forEach(function (m) { m.mesh.visible = !reduced; }); }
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
    /* نبض الحلقات + حركة أضواء الأقواس */
    var now = Date.now();
    markers.forEach(function (g, i) {
      var ring = g.userData.ring;
      if (!ring) return;
      if (reduced) { ring.scale.set(1.3, 1.3, 1.3); ring.material.opacity = i === focusedIdx ? 0.7 : 0.25; return; }
      var ph = ((now * 0.0012 + i * 0.35) % 1);
      var s = 1 + ph * 1.8;
      ring.scale.set(s, s, s);
      ring.material.opacity = (i === focusedIdx ? 0.75 : 0.45) * (1 - ph);
      ring.material.color.setHex(i === focusedIdx ? 0xe2224b : 0x22d3ee);
    });
    arcMovers.forEach(function (m) {
      if (!m.mesh.visible) return;
      m.t = (m.t + 0.004) % 1;
      m.mesh.position.copy(m.curve.getPoint(m.t));
    });
    updateLabels();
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
