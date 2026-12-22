/* Peta 3D skematik ITU. Kedudukan ikut senarai lokasi, bukan pelan sebenar. */
window.Adegan = (() => {
  'use strict';
  let r, cam, sc, box, lab, sun, amb, world, spots = [], movers = [], fans = [], beacons = [], pick, raf = 0, seen = true, yaw = -.34, vy = 0, drag = null, reduce = false, last = 0, chosen = null, span = 30, luas = [15, 9];
  const T = () => window.THREE, mats = {};
  const mat = (c, e) => mats[c + (e || '')] = mats[c + (e || '')] || new (T().MeshLambertMaterial)({color:c, emissive:e || 0, flatShading:true});
  const mesh = (g, m, x, y, z, p) => { const o = new (T().Mesh)(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const cube = (w, h, d, c, x, y, z, p, e) => mesh(new (T().BoxGeometry)(w, h, d), mat(c, e), x, y + h / 2, z, p);
  const cyl = (a, b, h, c, x, y, z, p, n) => mesh(new (T().CylinderGeometry)(a, b, h, n || 12), mat(c), x, y + h / 2, z, p);
  function gable(w, h, d, c, y, p) {
    const s = new (T().Shape)(); s.moveTo(-d / 2, 0); s.lineTo(0, h); s.lineTo(d / 2, 0);
    const g = new (T().ExtrudeGeometry)(s, {depth:w, bevelEnabled:false}); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2);
    return mesh(g, mat(c), 0, y, 0, p);
  }
  const WARNA = {tenang:[0x3f86b8, 0xf4efe2], buka:[0xf2b21b, 0xfff0c4], cemas:[0xd8322c, 0xffd9d3]};
  function windows(w, h, d, p) { for (let f = 0; f < Math.max(1, Math.round(h / 1.1)); f++) for (let x = -w / 2 + .45; x < w / 2 - .2; x += .62) cube(.32, .42, .05, 0x24507a, x, .45 + f * 1.05, d / 2, p, 0x0a1c2c); }
  function bina(n, st, seed) {
    const g = new (T().Group)(), [roof, wall] = WARNA[st];
    if (/reban/i.test(n)) {
      cube(3.3, .9, 1.7, wall, 0, 0, 0, g); cube(3.34, .42, 1.74, 0x5d7e93, 0, .28, 0, g); gable(3.6, .75, 2.1, roof, .9, g);
      for (const x of [-.7, .7]) { const h = new (T().Group)(); for (let i = 0; i < 4; i++) { const b = new (T().Mesh)(new (T().BoxGeometry)(.12, .3, .04), mat(0x20384c)); b.position.y = .17; const a = new (T().Group)(); a.rotation.z = i * Math.PI / 2; a.add(b); h.add(a); } h.position.set(x, .5, .9); g.add(h); fans.push(h); }
    } else if (/pemprosesan/i.test(n)) {
      cube(3, 1.3, 1.9, wall, 0, 0, 0, g); for (const x of [-1, 0, 1]) { const q = gable(1, .6, 1.9, roof, 1.3, g); q.position.x = x; } cyl(.4, .4, 2.1, 0xcfd8de, 1.95, 0, -.3, g); mesh(new (T().ConeGeometry)(.45, .4, 12), mat(roof), 1.95, 2.3, -.3, g); cube(.7, .8, .05, 0x24507a, -.7, 0, .96, g);
    } else if (/baja|stor|latih amal/i.test(n)) { cube(2.4, 1.1, 1.6, wall, 0, 0, 0, g); gable(2.6, .6, 1.9, roof, 1.1, g); cube(1.1, .8, .05, 0x7c5a3b, 0, 0, .81, g); }
    else if (/guard/i.test(n)) { cube(1, 1.1, 1, wall, 0, 0, 0, g); cube(1.4, .15, 1.4, roof, 0, 1.1, 0, g); cube(1.8, .08, .08, 0xd8322c, 1.4, .7, .4, g); }
    else { const h = [1.2, 2.2, 1.2, 1.7][seed % 4], w = [2.4, 2, 2.7, 2.2][seed % 4]; cube(w, h, 1.6, wall, 0, 0, 0, g); cube(w + .25, .18, 1.85, roof, 0, h, 0, g); windows(w, h, 1.6, g); }
    return g;
  }
  function buang(o) { o.traverse(m => { if (m.geometry) m.geometry.dispose(); }); }
  function ayam(x, z) {
    const g = new (T().Group)(); cube(.2, .17, .14, 0xffffff, 0, .06, 0, g); cube(.1, .15, .1, 0xffffff, .11, .19, 0, g); cube(.05, .05, .05, 0xf2951b, .18, .23, 0, g); cube(.07, .05, .04, 0xd8322c, .11, .34, 0, g);
    g.position.set(x, 0, z); g.scale.setScalar(1.5); world.add(g); movers.push({g, x, z, p:Math.random() * 9, k:'ayam'});
  }
  function trak() {
    const g = new (T().Group)(); cube(1.1, .45, .62, 0xf2b21b, -.15, .18, 0, g); cube(.42, .6, .6, 0xffffff, .62, .18, 0, g); cube(.05, .25, .5, 0x24507a, .84, .45, 0, g);
    for (const x of [-.45, .5]) for (const z of [-.32, .32]) { const w = cyl(.17, .17, .1, 0x1d2a36, x, .1, z, g); w.rotation.x = Math.PI / 2; w.position.y = .17; }
    world.add(g); movers.push({g, k:'trak'});
  }
  function pokok(x, z, s) { const g = new (T().Group)(); cyl(.09, .12, .6, 0x7c5a3b, 0, 0, 0, g, 6); mesh(new (T().IcosahedronGeometry)(.6, 0), mat(0x3f8f52), 0, 1, 0, g); g.position.set(x, 0, z); g.scale.setScalar(s); world.add(g); }
  /* tempat: [{nama, kumpulan, n, cemas}] */
  function isi(tempat) {
    if (!r) return;
    if (world) { sc.remove(world); buang(world); }
    world = new (T().Group)(); sc.add(world); spots = []; movers = []; fans = []; beacons = []; lab.replaceChildren();
    const A = tempat.filter(t => t.kumpulan === 'Bangunan'), B = tempat.filter(t => t.kumpulan === 'Reban'), C = tempat.filter(t => t.kumpulan !== 'Bangunan' && t.kumpulan !== 'Reban');
    const W = 3.6, D = 3.5, bc = 3, bw = 4.4, kanan = Math.ceil(B.length / 3) + Math.ceil(C.length / 4), cols = Math.max(3, Math.ceil(A.length / Math.max(3, kanan)));
    const la = cols * W, rows = Math.max(Math.ceil(A.length / cols), Math.ceil(B.length / bc) + Math.ceil(C.length / 4)), depth = rows * D, lb = Math.max(bc, 3) * bw, total = la + 2.4 + lb, x0 = -total / 2;
    span = Math.max(total, depth * 1.15); luas = [total / 2 + 1.5, depth / 2 + 1.5];
    const taruh = (t, x, z, i) => {
      const st = t.cemas ? 'cemas' : t.n ? 'buka' : 'tenang', g = bina(t.nama, st, i); g.position.set(x, 0, z); g.userData.nama = t.nama; world.add(g);
      const s = {g, t, h:t.n ? 3.2 : 2.6, x, z}; spots.push(s);
      if (t.cemas) { const m = new (T().Mesh)(new (T().RingGeometry)(1.9, 2.15, 40), new (T().MeshBasicMaterial)({color:0xff4a3d, transparent:true, side:2})); m.rotation.x = -Math.PI / 2; m.position.set(x, .06, z); world.add(m); beacons.push(m); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tanda ' + st; b.innerHTML = '<span></span>'; b.firstChild.textContent = t.nama; if (t.n) b.append(' ' + t.n); b.setAttribute('aria-label', t.nama + (t.n ? ', ' + t.n + ' tiket terbuka' : '')); b.hidden = !t.n; b.onclick = () => pick(t.nama); lab.append(b); s.b = b;
    };
    A.forEach((t, i) => taruh(t, x0 + W / 2 + (i % cols) * W, -depth / 2 + D / 2 + Math.floor(i / cols) * D, i));
    B.forEach((t, i) => taruh(t, x0 + la + 2.4 + bw / 2 + (i % bc) * bw, -depth / 2 + D / 2 + Math.floor(i / bc) * D, i));
    const br = Math.ceil(B.length / bc); C.forEach((t, i) => taruh(t, x0 + la + 2.4 + lb / 8 + (i % 4) * lb / 4, -depth / 2 + D / 2 + (br + Math.floor(i / 4)) * D, i));
    const gr = cube(total + 3, .5, depth + 3, 0x8cc07a, 0, -.5, 0, world), jx = x0 + la + 1.2;
    gr.castShadow = false; cube(1.5, .03, depth + 3, 0x6b7785, jx, 0, 0, world); for (let z = -depth / 2; z < depth / 2; z += 1.6) cube(.1, .04, .7, 0xffffff, jx, .01, z, world);
    cube(la, .02, depth, 0xc9c3ae, x0 + la / 2 - .2, 0, 0, world).castShadow = false;
    for (let i = 0; i < 9; i++) { pokok(x0 - .9 + i * (total + 1.8) / 8, -depth / 2 - .8, .9 + i % 3 * .15); if (i % 4) pokok(x0 - .9 + i * (total + 1.8) / 8, depth / 2 + .9, .8 + i % 2 * .2); }
    for (let i = 0; i < 7; i++) ayam(jx + 2.2 + i * 1.7, -depth / 2 + D * (1 + i % 2) + .05);
    trak(); movers[movers.length - 1].x = jx; movers[movers.length - 1].d = depth / 2 + .6;
    sun.shadow.camera.left = sun.shadow.camera.bottom = -span * .62; sun.shadow.camera.right = sun.shadow.camera.top = span * .62; sun.shadow.camera.updateProjectionMatrix();
    r.shadowMap.needsUpdate = true; saiz();
  }
  function saiz() {
    if (!r) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); lukis(performance.now());
  }
  function lukis(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (!drag) { yaw += vy; vy *= .92; if (!reduce) yaw += Math.sin(t / 4200) * .0006; }
    yaw = Math.max(-1.25, Math.min(1.25, yaw));
    // Undurkan kamera sehingga seluruh kawasan muat dalam bingkai.
    const p = new (T().Vector3)(); let R = span * .5;
    for (let i = 0; i < 40; i++) {
      cam.position.set(Math.sin(yaw) * R * .78, R * .62, Math.cos(yaw) * R * .78); cam.lookAt(0, .5, 0); cam.updateMatrixWorld();
      if ([[1, 1], [1, -1], [-1, 1], [-1, -1]].every(c => { p.set(c[0] * luas[0], 0, c[1] * luas[1]).project(cam); return Math.abs(p.x) < (cam.aspect < 1.3 ? 1.12 : .98) && p.y > -1.02 && p.y < .8; })) break;
      R *= 1.05;
    }
    if (!reduce) {
      fans.forEach(f => f.rotation.z += dt * 7);
      beacons.forEach(b => { const k = t / 1100 % 1; b.scale.setScalar(.8 + k * .7); b.material.opacity = 1 - k; });
      for (const m of movers) if (m.k === 'ayam') { const a = t / 2600 + m.p; m.g.position.set(m.x + Math.sin(a) * .7, Math.abs(Math.sin(t / 130 + m.p)) * .07, m.z + Math.cos(a * .7) * .25); m.g.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; } else { const k = t / 9000 % 2, z = (k < 1 ? k : 2 - k) * 2 - 1; m.g.position.set(m.x + (k < 1 ? .35 : -.35), 0, z * m.d); m.g.rotation.y = k < 1 ? -Math.PI / 2 : Math.PI / 2; }
      spots.forEach(s => { const y = s.t.nama === chosen ? .5 + Math.sin(t / 220) * .16 : 0; s.g.position.y += (y - s.g.position.y) * .15; });
    } else movers.forEach(m => { if (m.k === 'trak') m.g.position.set(m.x + .35, 0, 0); });
    r.render(sc, cam);
    const v = new (T().Vector3)(), w = box.clientWidth, h = box.clientHeight;
    for (const s of spots) { if (s.b.hidden) continue; v.set(s.x, s.h, s.z).project(cam); s.b.style.transform = `translate(${Math.round(Math.max(s.b.offsetWidth / 2 + 4, Math.min(w - s.b.offsetWidth / 2 - 4, (v.x + 1) / 2 * w)))}px,${Math.round(Math.max(20, (1 - v.y) / 2 * h))}px) translate(-50%,-50%)`; }
  }
  function gelung(t) { raf = 0; if (!seen || document.hidden || !box.isConnected || !box.clientWidth) return; lukis(t); if (!reduce || drag || Math.abs(vy) > .0005) jalan(); }
  function jalan() { if (!raf && r) raf = requestAnimationFrame(gelung); }
  function kena(e) {
    const b = r.domElement.getBoundingClientRect(), ray = new (T().Raycaster)(); ray.setFromCamera({x:(e.clientX - b.left) / b.width * 2 - 1, y:1 - (e.clientY - b.top) / b.height * 2}, cam);
    const h = ray.intersectObjects(spots.map(s => s.g), true)[0]; let o = h && h.object; while (o && !o.userData.nama) o = o.parent; return o ? spots.find(s => s.g === o) : null;
  }
  function mula(el, onPick) {
    if (!T()) return false;
    pick = onPick; box = el; reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (r) { box.replaceChildren(r.domElement, lab); return true; }
    try { r = new (T().WebGLRenderer)({antialias:true, alpha:true}); } catch { return false; }
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false;
    sc = new (T().Scene)(); cam = new (T().PerspectiveCamera)(32, 1, 1, 400); amb = new (T().HemisphereLight)(0xeaf4ff, 0x7f9a78, .75); sun = new (T().DirectionalLight)(0xfff3dc, .85);
    sun.position.set(-14, 26, 16); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.far = 90; sc.add(amb, sun);
    lab = document.createElement('div'); lab.className = 'tandaan'; const c = r.domElement; box.replaceChildren(c, lab);
    c.setAttribute('aria-hidden', 'true'); let over = null, jauh = 0;
    c.onpointerdown = e => { drag = e.clientX; jauh = 0; c.setPointerCapture(e.pointerId); jalan(); };
    c.onpointermove = e => {
      if (drag !== null) { const d = e.clientX - drag; drag = e.clientX; jauh += Math.abs(d); vy = -d * .005; yaw += vy; return; }
      const s = kena(e); c.style.cursor = s ? 'pointer' : 'grab';
      if (over && over !== s && !over.t.n) over.b.hidden = true; over = s; if (s) s.b.hidden = false; chosen = s ? s.t.nama : null;
    };
    c.onpointerup = e => { drag = null; if (jauh < 6) { vy = 0; const s = kena(e); if (s) pick(s.t.nama); } }; c.onpointercancel = () => { drag = null; };
    c.onpointerleave = () => { if (over && !over.t.n) over.b.hidden = true; over = null; chosen = null; };
    new ResizeObserver(saiz).observe(box); new IntersectionObserver(x => { seen = x[0].isIntersecting; jalan(); }).observe(box); document.addEventListener('visibilitychange', jalan);
    return true;
  }
  return {mula, isi:x => { isi(x); jalan(); }, putar:d => { vy = d * .05; jalan(); }};
})();
