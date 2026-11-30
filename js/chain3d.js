/* 3D stock chain: Super Stockist -> C&F -> Distributor -> Stockist -> Retailer
   Cartons flow down the chain; scroll moves the camera like a crane shot. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const wrap = document.getElementById('chain3d');
const canvas = document.getElementById('chainCanvas');
const labelsEl = document.getElementById('chainLabels');
const FP = window.FP;

function fallback() {
  canvas.remove();
  document.getElementById('chainFallback').hidden = false;
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (e) { fallback(); }

if (renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b1440, 14, 34);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xbfd0ff, 0x0b1440, 0.9));
  const key = new THREE.DirectionalLight(0xffd9a0, 2.2);
  key.position.set(-6, 10, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8cff, 1.0);
  rim.position.set(8, 4, -8); scene.add(rim);

  // ----- tiers -----
  const TIERS = [
    { name: 'Super Stockist', sub: 'Kanpur Rd', pos: new THREE.Vector3(-7.2, 3.0, -1.2) },
    { name: 'C&F Depot', sub: 'Transport Nagar', pos: new THREE.Vector3(-3.6, 1.7, 0.6) },
    { name: 'Distributor', sub: 'Gomti Distributors', pos: new THREE.Vector3(0, 0.5, -0.6) },
    { name: 'Stockist', sub: 'Awadh Medico, Chowk', pos: new THREE.Vector3(3.6, -0.7, 0.8), hot: true },
    { name: 'Retailers', sub: '212 outlets today', pos: new THREE.Vector3(7.2, -1.9, -0.4) }
  ];
  const platGeo = new THREE.CylinderGeometry(1.35, 1.45, 0.28, 48);
  const platMat = new THREE.MeshStandardMaterial({ color: 0x1b2a6b, metalness: 0.35, roughness: 0.45 });
  const ringGeo = new THREE.TorusGeometry(1.42, 0.035, 8, 80);
  const ringMint = new THREE.MeshBasicMaterial({ color: 0x12b886 });
  const ringSun = new THREE.MeshBasicMaterial({ color: 0xf5a524 });
  TIERS.forEach((t) => {
    const p = new THREE.Mesh(platGeo, platMat); p.position.copy(t.pos); scene.add(p);
    const r = new THREE.Mesh(ringGeo, t.hot ? ringSun : ringMint);
    r.rotation.x = Math.PI / 2; r.position.copy(t.pos).add(new THREE.Vector3(0, 0.15, 0)); scene.add(r);
    t.ring = r;
    const glow = new THREE.PointLight(t.hot ? 0xf5a524 : 0x12b886, t.hot ? 6 : 2.5, 4.5);
    glow.position.copy(t.pos).add(new THREE.Vector3(0, 1.2, 0)); scene.add(glow);
  });

  // ----- cartons (instanced) -----
  const box = new THREE.BoxGeometry(0.34, 0.26, 0.34);
  const cartonMat = new THREE.MeshStandardMaterial({ color: 0xd9a25a, roughness: 0.8 });
  const tapeMat = new THREE.MeshStandardMaterial({ color: 0xf5a524, roughness: 0.6 });

  // stacks on each tier
  const MAX_STACK = 48;
  const stacks = new THREE.InstancedMesh(box, cartonMat, TIERS.length * MAX_STACK);
  stacks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(stacks);
  const dummy = new THREE.Object3D();
  const stackCount = [40, 30, 22, 14, 10];
  const shown = stackCount.slice();

  function layoutStacks() {
    let k = 0;
    TIERS.forEach((t, ti) => {
      const n = Math.round(shown[ti]);
      for (let i = 0; i < MAX_STACK; i++, k++) {
        if (i < n) {
          const layer = Math.floor(i / 9), cell = i % 9;
          const cx = (cell % 3) - 1, cz = Math.floor(cell / 3) - 1;
          dummy.position.set(t.pos.x + cx * 0.38, t.pos.y + 0.28 + layer * 0.27, t.pos.z + cz * 0.38);
          dummy.rotation.set(0, (cell * 0.37) % 0.2 - 0.1, 0);
          dummy.scale.setScalar(1);
        } else {
          dummy.position.set(0, -100, 0); dummy.scale.setScalar(0.0001);
        }
        dummy.updateMatrix(); stacks.setMatrixAt(k, dummy.matrix);
      }
    });
    stacks.instanceMatrix.needsUpdate = true;
  }

  function stockistTarget() {
    // closing units of the live stockist entry -> carton count
    const c = FP ? FP.closingUnits() : 588;
    return Math.max(2, Math.min(MAX_STACK, Math.round(c / 22)));
  }
  stackCount[3] = stockistTarget(); shown[3] = stackCount[3];
  layoutStacks();

  // path the moving cartons follow (arcs between tier tops)
  const pts = [];
  for (let i = 0; i < TIERS.length - 1; i++) {
    const a = TIERS[i].pos, b = TIERS[i + 1].pos;
    for (let s = 0; s < 8; s++) {
      const u = s / 8;
      const p = new THREE.Vector3().lerpVectors(a, b, u);
      p.y += 0.55 + Math.sin(u * Math.PI) * 1.1;
      pts.push(p);
    }
  }
  pts.push(TIERS[TIERS.length - 1].pos.clone().add(new THREE.Vector3(0, 0.55, 0)));
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.018, 6, false),
    new THREE.MeshBasicMaterial({ color: 0xffcf70, transparent: true, opacity: 0.35 }));
  scene.add(tube);

  const FLOW = 34;
  const movers = new THREE.InstancedMesh(box, tapeMat, FLOW);
  movers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(movers);

  // floor grid for depth
  const grid = new THREE.GridHelper(40, 40, 0x2c3d8f, 0x1a2763);
  grid.position.y = -2.6; grid.material.transparent = true; grid.material.opacity = 0.35;
  scene.add(grid);

  // ----- labels -----
  const VALUES = ['12,400 units', '5,300 units', '1,410 units', '', 'secondary sales'];
  TIERS.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'clabel' + (t.hot ? ' hot' : '');
    d.innerHTML = '<b>' + t.name + '</b>' + t.sub + '<br><span></span>';
    labelsEl.appendChild(d); t.label = d; t.val = d.querySelector('span');
    t.val.textContent = VALUES[i];
  });
  function updateValues() {
    if (!FP) return;
    TIERS[3].val.textContent = FP.closingUnits() + ' units in stock';
    TIERS[4].val.textContent = '₹' + Math.round(FP.secValue()).toLocaleString('en-IN') + ' sold';
  }
  updateValues();
  let pulse = 0;
  if (FP) FP.on(() => { stackCount[3] = stockistTarget(); updateValues(); pulse = 1; });

  // ----- camera crane driven by scroll -----
  let progress = 0, flowBoost = 0, lastP = 0;
  const camFrom = { pos: new THREE.Vector3(-9, 9, 15), look: new THREE.Vector3(-3, 0.5, 0) };
  const camTo = { pos: new THREE.Vector3(5, 3.2, 13), look: new THREE.Vector3(2, -0.4, 0) };
  const look = new THREE.Vector3();

  if (window.gsap && window.ScrollTrigger) {
    const desktop = window.matchMedia('(min-width: 1021px)').matches;
    ScrollTrigger.create(desktop ? {
      trigger: '#stock', start: 'top top', end: '+=110%', pin: '.stock-pin', scrub: true,
      onUpdate: (s) => { progress = s.progress; }
    } : {
      trigger: '#chain3d', start: 'top bottom', end: 'bottom top', scrub: true,
      onUpdate: (s) => { progress = s.progress; }
    });
    ScrollTrigger.refresh();
  }

  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // narrow screens: pull back so all 5 tiers fit
    camera.fov = w < 600 ? 58 : w < 900 ? 46 : 36;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '100px' }).observe(wrap);

  const clock = new THREE.Clock();
  let flowT = 0;
  const v = new THREE.Vector3();
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    // scroll velocity speeds the flow
    flowBoost += (Math.abs(progress - lastP) * 60 - flowBoost) * 0.1; lastP = progress;
    flowT += dt * (0.035 + flowBoost * 0.25);

    const e = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    camera.position.lerpVectors(camFrom.pos, camTo.pos, e);
    camera.position.x += Math.sin(time * 0.25) * 0.25;
    look.lerpVectors(camFrom.look, camTo.look, e);
    camera.lookAt(look);

    for (let i = 0; i < FLOW; i++) {
      const u = (flowT + i / FLOW) % 1;
      curve.getPointAt(u, v);
      dummy.position.copy(v);
      dummy.rotation.set(0, u * 12, Math.sin(u * 40) * 0.15);
      const edge = Math.min(u * 20, (1 - u) * 20, 1);
      dummy.scale.setScalar(0.8 * edge);
      dummy.updateMatrix(); movers.setMatrixAt(i, dummy.matrix);
    }
    movers.instanceMatrix.needsUpdate = true;

    // animate stack growth toward targets
    let changed = false;
    for (let i = 0; i < shown.length; i++) {
      const d = stackCount[i] - shown[i];
      if (Math.abs(d) > 0.01) { shown[i] += d * 0.15; changed = true; }
    }
    if (changed) layoutStacks();

    TIERS.forEach((t, i) => {
      const s = 1 + Math.sin(time * 2 + i) * 0.03 + (t.hot ? pulse * 0.25 : 0);
      t.ring.scale.set(s, s, s);
    });
    pulse *= 0.93;

    renderer.render(scene, camera);

    // project labels
    const w = wrap.clientWidth, h = wrap.clientHeight;
    TIERS.forEach((t) => {
      v.copy(t.pos); v.y += 0.4 + Math.ceil(shown[TIERS.indexOf(t)] / 9) * 0.27 + 0.35;
      v.project(camera);
      t.label.style.left = ((v.x + 1) / 2 * w).toFixed(1) + 'px';
      t.label.style.top = ((1 - v.y) / 2 * h).toFixed(1) + 'px';
    });
  }
  frame();
}
