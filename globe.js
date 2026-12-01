/* «الأماكن اللي وصلنالها» — تجربة كرة أرضية 3D تفاعلية (V2 preview فقط).
   Lazy-load: مكتبة three.js لا تُحمّل إلا عند فتح التجربة.
   ESC للإغلاق، احترام prefers-reduced-motion، بديل نصي عند غياب WebGL. */
(function () {
  'use strict';
  var ov = null, built = false, renderer = null, scene = null, camera = null, raf = 0;
  var globeGroup = null, pointsGroup = null, raycaster = null, pointer = null;
  var markers = [], introT = 0, reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
      '<div class="gl-card"><h3></h3><p class="gl-c1"></p><p class="gl-c2"></p><p class="gl-c3"></p><button class="gl-back" type="button">عودة للعرض العام</button></div>' +
      '<div class="gl-fallback"><h3>' + (meta.title || '') + '</h3><p>' + (meta.subtitle || '') + '</p><ul></ul><p style="color:#8fb8d8;font-size:12px">الأرقام التفصيلية: ' + (meta.pending || 'قيد التحديث') + '</p></div>';
    document.body.appendChild(ov);
    ov.querySelector('.gl-close').addEventListener('click', close);
    ov.querySelector('.gl-back').addEventListener('click', resetView);
    ov.querySelector('.gl-skip').addEventListener('click', function () { introT = 999; });
    document.addEventListener('keydown', onKey);
    var fb = ov.querySelector('.gl-fallback ul');
    (window.GLOBE_PLACES || []).forEach(function (p) {
      var li = document.createElement('li'); li.textContent = p.gov; fb.appendChild(li);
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

  function open() {
    build();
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
    camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);
    camera.position.set(0, 0.6, reduced ? 3.1 : 7.5);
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
      var pos = llToV3(p.lat, p.lng, 1.01);
      g.position.copy(pos);
      var dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), new THREE.MeshBasicMaterial({ color: 0x7ec4ff }));
      g.add(dot);
      var halo = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.28 }));
      g.add(halo);
      g.userData = { idx: idx, gov: p.gov, halo: halo };
      g.visible = reduced;
      pointsGroup.add(g); markers.push(g);
    });

    /* وجه الكرة نحو مصر */
    globeGroup.rotation.y = -(31 + 180) * Math.PI / 180 + Math.PI / 2;
    globeGroup.rotation.x = 0.35;

    /* تفاعل */
    raycaster = new THREE.Raycaster(); pointer = new THREE.Vector2();
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    window.addEventListener('resize', onResize);

    var dragX = 0, dragging = false, lastX = 0;
    function onDown(e) { dragging = true; lastX = e.clientX; dragX = 0; }
    function onMove(e) {
      if (dragging) { var dx = e.clientX - lastX; lastX = e.clientX; dragX += Math.abs(dx); globeGroup.rotation.y += dx * 0.005; }
    }
    renderer.domElement.addEventListener('pointerup', function (e) {
      dragging = false;
      if (dragX < 6) pick(e);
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
      var p = (window.GLOBE_PLACES || [])[g.userData.idx];
      var meta = window.GLOBE_META || {};
      var card = ov.querySelector('.gl-card');
      card.querySelector('h3').textContent = p.gov;
      card.querySelector('.gl-c1').textContent = 'عدد القوافل: ' + (p.convoys != null ? p.convoys : (meta.pending || 'قيد التحديث'));
      card.querySelector('.gl-c2').textContent = 'القرى والمناطق: ' + (p.villages != null ? p.villages : (meta.pending || 'قيد التحديث'));
      card.querySelector('.gl-c3').textContent = 'إجمالي المستفيدين: ' + (p.beneficiaries != null ? p.beneficiaries : (meta.pending || 'قيد التحديث'));
      card.classList.add('show');
      /* توجه بالكاميرا نحو المحافظة */
      var target = g.position.clone().normalize();
      globeGroup.rotation.y = -Math.atan2(target.x, target.z) + Math.PI;
    }
  }

  function resetView() {
    ov.querySelector('.gl-card').classList.remove('show');
    globeGroup.rotation.y = -(31 + 180) * Math.PI / 180 + Math.PI / 2;
    globeGroup.rotation.x = 0.35;
  }

  function animate() {
    raf = requestAnimationFrame(animate);
    if (!renderer) return;
    if (introT < 999) {
      introT += 0.014;
      var t = Math.min(introT / 2.2, 1);
      camera.position.z = 7.5 - (7.5 - 3.1) * t;
      markers.forEach(function (g, i) { g.visible = t * 2.2 > 0.6 + i * 0.25; });
      if (t >= 1) introT = 999;
    } else if (!reduced) {
      globeGroup.rotation.y += 0.0009;
    }
    var pulse = 0.22 + Math.abs(Math.sin(Date.now() * 0.003)) * 0.14;
    markers.forEach(function (g) { if (g.userData.halo) g.userData.halo.material.opacity = reduced ? 0.28 : pulse; });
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
