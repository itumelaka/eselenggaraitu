/* Peta 3D langsung ITU, tema clay. Kedudukan skematik ikut senarai lokasi, bukan pelan sebenar.
   Pergerakan ikut data: bangunan merah/kuning = tiket, van + pekerja = kerja sedang dibuat, pin jatuh = tiket baharu, percikan hijau = siap. */
window.Adegan = (() => {
  'use strict';
  const T = () => window.THREE, mats = {}, geos = {}, KUNING = 0xffcb2e, MERAH = 0xe0342c, HIJAU = 0x2fb36a;
  const BUMBUNG = [0x3b82f0, 0x12a99a, 0x9266f2, 0x48ad45, 0x1fa8dc, 0x5a60dd];
  let r, cam, sc, box, lab, sun, amb, world, hidup, spots = [], kipas = [], ayam = [], cincin = [], pin = [], awan = [], letup = [], pokokA = [], van = new Map(), pilih, raf = 0, nampak = true, yaw = -.3, vy = 0, seret = null, tenang = false, last = 0, atas = null, luas = [15, 9], jx = 0, dz = 9, tegak = null, tempat = [], dulu = null, malam = 0, kaca, jamPaksa = null;
  const mat = c => mats[c] = mats[c] || new (T().MeshPhongMaterial)({color:c, shininess:22, specular:0x2a2f38});
  // Kotak bulat: rupa clay. Geometri dikongsi supaya ringan.
  function geoKotak(w, h, d) {
    const k = [w, h, d].map(x => x.toFixed(2)).join(); if (geos[k]) return geos[k];
    const m = Math.min(w, h, d), b = Math.min(.14, m * .32), a = w / 2 - b, c = h / 2 - b, q = Math.min(.12, a * .5, c * .5), s = new (T().Shape)();
    s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.quadraticCurveTo(a, -c, a, -c + q); s.lineTo(a, c - q); s.quadraticCurveTo(a, c, a - q, c); s.lineTo(-a + q, c); s.quadraticCurveTo(-a, c, -a, c - q); s.lineTo(-a, -c + q); s.quadraticCurveTo(-a, -c, -a + q, -c);
    const g = new (T().ExtrudeGeometry)(s, {depth:Math.max(.001, d - 2 * b), bevelEnabled:true, bevelThickness:b, bevelSize:b, bevelSegments:3, curveSegments:4}); g.translate(0, 0, -(d - 2 * b) / 2); return geos[k] = g;
  }
  const mesh = (g, m, x, y, z, p) => { const o = new (T().Mesh)(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const kotak = (w, h, d, c, x, y, z, p) => mesh(geoKotak(w, h, d), typeof c === 'number' ? mat(c) : c, x, y + h / 2, z, p);
  const papak = (w, h, d, c, x, y, z, p) => mesh(geos['p' + [w, h, d]] = geos['p' + [w, h, d]] || new (T().BoxGeometry)(w, h, d), typeof c === 'number' ? mat(c) : c, x, y + h / 2, z, p);
  const silinder = (a, b, h, c, x, y, z, p) => mesh(geos['s' + [a, b, h]] = geos['s' + [a, b, h]] || new (T().CylinderGeometry)(a, b, h, 20), mat(c), x, y + h / 2, z, p);
  const bola = (s, c, x, y, z, p) => { const o = mesh(geos.bola = geos.bola || new (T().SphereGeometry)(1, 18, 12), mat(c), x, y, z, p); o.scale.setScalar(s); return o; };
  function curam(w, h, d, c, y, p) {
    const k = 'c' + [w, h, d]; if (!geos[k]) { const s = new (T().Shape)(); s.moveTo(-d / 2, 0); s.quadraticCurveTo(-d / 2, .1, -d / 2 + .1, .16); s.lineTo(-.18, h - .06); s.quadraticCurveTo(0, h + .06, .18, h - .06); s.lineTo(d / 2 - .1, .16); s.quadraticCurveTo(d / 2, .1, d / 2, 0); const g = new (T().ExtrudeGeometry)(s, {depth:w - .16, bevelEnabled:true, bevelThickness:.08, bevelSize:.06, bevelSegments:2}); g.translate(0, 0, -(w - .16) / 2); g.rotateY(Math.PI / 2); geos[k] = g; }
    return mesh(geos[k], mat(c), 0, y, 0, p);
  }
  function bayang(p, s) { const o = new (T().Mesh)(geos.bulat = geos.bulat || new (T().CircleGeometry)(1, 20), mats.byg = mats.byg || new (T().MeshBasicMaterial)({color:0x14264a, transparent:true, opacity:.22, depthWrite:false})); o.rotation.x = -Math.PI / 2; o.position.y = .05; o.scale.setScalar(s); p.add(o); }
  const tingkap = (w, h, d, p) => { for (let f = 0; f < Math.max(1, Math.round(h / 1.1)); f++) for (let x = -w / 2 + .5; x < w / 2 - .25; x += .6) papak(.32, .4, .04, kaca, x, .45 + f * 1.02, d / 2, p); };

  function bina(t, seed) {
    const g = new (T().Group)(), n = t.nama, bmb = t.cemas ? MERAH : t.n ? 0xf5b301 : BUMBUNG[seed % 6], din = t.cemas ? 0xffb3ad : t.n ? 0xffe79a : 0xfffdf6;
    if (/reban/i.test(n)) {
      kotak(3.3, 1, 1.8, din, 0, 0, 0, g); papak(3, .4, 1.84, 0x5b7694, 0, .34, 0, g); curam(3.7, .85, 2.2, bmb, .98, g);
      for (const x of [-.8, .8]) { const k = new (T().Group)(); for (let i = 0; i < 4; i++) { const a = new (T().Group)(); a.rotation.z = i * Math.PI / 2; papak(.13, .3, .04, 0x20384c, 0, .02, 0, a).castShadow = false; k.add(a); } k.position.set(x, .55, .97); g.add(k); kipas.push({k, rosak:t.cemas}); }
    } else if (/pemprosesan/i.test(n)) {
      kotak(3.1, 1.4, 2, din, 0, 0, 0, g); for (const x of [-1, 0, 1]) curam(1.02, .6, 2, bmb, 1.38, g).position.x = x; silinder(.42, .42, 2.1, 0xe8eef5, 2.05, 0, -.3, g); mesh(geos.kon = geos.kon || new (T().ConeGeometry)(.5, .5, 20), mat(bmb), 2.05, 2.35, -.3, g); papak(.7, .85, .05, 0x38588f, -.8, 0, 1, g);
    } else if (/baja|stor|latih amal/i.test(n)) { kotak(2.5, 1.2, 1.7, din, 0, 0, 0, g); curam(2.8, .7, 2.1, bmb, 1.18, g); papak(1.1, .8, .05, 0x9a6b42, 0, 0, .85, g); }
    else if (/guard/i.test(n)) { kotak(1.1, 1.2, 1.1, din, 0, 0, 0, g); kotak(1.6, .28, 1.6, bmb, 0, 1.18, 0, g); papak(.6, .4, .04, kaca, 0, .55, .55, g); silinder(.1, .1, .8, 0xffffff, .95, 0, .5, g); papak(1.7, .1, .1, 0xff8fa3, 1.8, .7, .5, g); }
    else { const h = [1.3, 2.3, 1.3, 1.8][seed % 4], w = [2.5, 2.1, 2.7, 2.3][seed % 4]; kotak(w, h, 1.7, din, 0, 0, 0, g); kotak(w + .3, .34, 2, bmb, 0, h - .06, 0, g); tingkap(w, h, 1.7, g); }
    return g;
  }
  function buatVan(luar) {
    const g = new (T().Group)(), b = new (T().Group)(); kotak(1.3, .62, .74, luar ? 0xb3307f : 0x1c67d2, -.12, .16, 0, b); kotak(.52, .46, .7, 0xffffff, .58, .16, 0, b); papak(.05, .24, .5, 0x24507a, .85, .4, 0, b); papak(.5, .07, .5, 0xffffff, -.2, .78, 0, b);
    const roda = []; for (const x of [-.5, .5]) for (const z of [-.37, .37]) { const w = silinder(.18, .18, .1, 0x22304a, x, 0, z, b); w.rotation.x = Math.PI / 2; w.position.y = .18; roda.push(w); }
    b.traverse(o => { o.castShadow = false; }); g.add(b); bayang(g, .85); g.scale.setScalar(1.15);
    // Pekerja: topi keledar jingga, mengetuk bila sampai.
    const o = new (T().Group)(), tgn = new (T().Group)(); kotak(.3, .42, .24, luar ? 0xb3307f : 0x1c67d2, 0, .2, 0, o); bola(.17, 0xe8b48c, 0, .78, 0, o); mesh(geos.topi = geos.topi || new (T().SphereGeometry)(.2, 16, 8, 0, 6.3, 0, 1.6), mat(0xff8a3d), 0, .8, 0, o); papak(.12, .22, .14, 0x2b3c5c, -.08, 0, 0, o); papak(.12, .22, .14, 0x2b3c5c, .08, 0, 0, o);
    papak(.09, .34, .09, 0xe8b48c, 0, 0, 0, tgn); papak(.07, .1, .28, 0x5b6b85, 0, .32, 0, tgn); tgn.position.set(.2, .5, 0); o.add(tgn); o.traverse(x => { x.castShadow = false; }); bayang(o, .28); o.scale.setScalar(1.35); o.visible = false;
    hidup.add(g, o); return {g, b, roda, o, tgn, luar};
  }
  const kunciRupa = a => JSON.stringify([tegak, a.map(t => [t.nama, t.kumpulan, !!t.n, t.cemas])]);
  let rupa = '';
  function susun() {
    if (world) sc.remove(world); world = new (T().Group)(); sc.add(world); spots = []; kipas = []; ayam = []; cincin = []; pokokA = []; lab.replaceChildren();
    const A = tempat.filter(t => t.kumpulan === 'Bangunan'), B = tempat.filter(t => t.kumpulan === 'Reban'), C = tempat.filter(t => !A.includes(t) && !B.includes(t)), W = 3.6, D = 4.1;
    const ca = tegak ? 4 : 4, bb = 3, bw = tegak ? 4.8 : 4.6, cc = tegak ? 4 : 4, ra = Math.ceil(A.length / ca), rb = Math.ceil(B.length / bb), rc = Math.ceil(C.length / cc), la = ca * W, lb = Math.max(bb * bw, cc * 3.5), brs = tegak ? ra + rb + rc + .5 : Math.max(ra, rb + rc), lebar = tegak ? Math.max(la, lb) + 2.4 : la + 2.4 + lb; dz = brs * D;
    const x0 = -lebar / 2, z0 = -dz / 2 + D / 2 - .35; luas = [lebar / 2 + 1.3, dz / 2 + 1.3]; jx = tegak ? x0 + 1 : x0 + la + 1.2;
    const taruh = (t, x, z, i) => {
      const g = bina(t, i); g.position.set(x, 0, z); g.userData.nama = t.nama; world.add(g); const s = {g, t, x, z, h:3}; spots.push(s);
      if (t.cemas) for (const k of [0, .5]) { const m = new (T().Mesh)(geos.cincin = geos.cincin || new (T().RingGeometry)(1.85, 2.2, 44), new (T().MeshBasicMaterial)({color:MERAH, transparent:true, side:2, depthWrite:false})); m.rotation.x = -Math.PI / 2; m.position.set(x, .08, z); world.add(m); cincin.push({m, k}); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tanda ' + (t.cemas ? 'cemas' : t.n ? 'buka' : ''); b.onclick = () => pilih(t.nama); lab.append(b); s.b = b;
    };
    const ax = tegak ? x0 + 2.4 : x0, bx = tegak ? x0 + 2.4 : x0 + la + 2.4, zb = tegak ? z0 + (ra + .25) * D : z0;
    A.forEach((t, i) => taruh(t, ax + (tegak ? lb / ca : W) * (i % ca + .5), z0 + Math.floor(i / ca) * D, i)); B.forEach((t, i) => taruh(t, bx + bw * (i % bb + .5), zb + Math.floor(i / bb) * D, i)); C.forEach((t, i) => taruh(t, bx + lb / cc * (i % cc + .5), zb + (rb + Math.floor(i / cc)) * D, i + 2));
    kotak(lebar + 3.4, .9, dz + 3.4, 0x9bdc86, 0, -.9, 0, world).castShadow = false;
    const lk = (w, d, x, z) => { const o = kotak(w, .3, d, 0xdccfae, x, -.24, z, world); o.castShadow = false; }; lk(tegak ? lb - .2 : la - .2, ra * D - .3, tegak ? ax + lb / 2 : x0 + la / 2, z0 + (ra - 1) * D / 2 + .2);
    papak(1.7, .04, dz + 3, 0x7b8aa3, jx, 0, 0, world).castShadow = false; for (let z = -dz / 2 - 1; z < dz / 2 + 1; z += 1.6) papak(.12, .05, .75, 0xffffff, jx, .01, z, world).castShadow = false;
    const pokok = (x, z, s) => { const g = new (T().Group)(), d = new (T().Group)(); silinder(.1, .14, .6, 0x9a6b42, 0, 0, 0, g); bola(.6, 0x3faa5a, 0, 1, 0, d); bola(.42, 0x55c06d, .28, 1.35, .1, d); bola(.36, 0x349a4e, -.3, 1.25, -.08, d); g.add(d); g.position.set(x, 0, z); g.scale.setScalar(s); world.add(g); pokokA.push({d, p:x + z}); };
    const bil = Math.round(lebar / 3.6); for (let i = 0; i <= bil; i++) { const x = x0 - .4 + i * (lebar + .8) / bil; if (Math.abs(x - jx) < 1.3) continue; pokok(x, -dz / 2 - .9, .85 + i % 3 * .14); if (i % 3) pokok(x, dz / 2 + 1, .75 + i % 2 * .18); }
    B.forEach((t, i) => { const s = spots.find(q => q.t === t); for (let k = 0; k < (i % 2 ? 1 : 2); k++) { const g = new (T().Group)(), puyuh = /puyuh/i.test(t.nama), c = puyuh ? 0xb98a5a : /kampung/i.test(t.nama) ? 0xc8743a : 0xffffff; bola(.17, c, 0, .2, 0, g); bola(.1, c, .15, .36, 0, g); const p = mesh(geos.paruh = geos.paruh || new (T().ConeGeometry)(.04, .1, 8), mat(0xff9a2e), .27, .35, 0, g); p.rotation.z = -Math.PI / 2; if (!puyuh) bola(.05, 0xf06a6a, .14, .47, 0, g); g.traverse(o => { o.castShadow = false; }); bayang(g, .2); g.scale.setScalar(puyuh ? 1.1 : 1.5); world.add(g); ayam.push({g, x:s.x + (k ? 1 : -.9), z:s.z + 1.75, p:i * 2.1 + k * 3}); } });
    const L = Math.max(lebar, dz) * .66; Object.assign(sun.shadow.camera, {left:-L, right:L, top:L, bottom:-L}); sun.shadow.camera.updateProjectionMatrix(); r.shadowMap.needsUpdate = true;
  }
  const kedai = () => [jx, dz / 2 + 1.2];
  function laluan(v, s) { const z = s.z + 1.75, a = v.g.position; return [[a.x, a.z], [jx, a.z], [jx, z], [s.x + 1.05, z]].filter((p, i, q) => !i || Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) > .05); }
  /* a: [{nama, kumpulan, n, cemas, kerja, luar, siapa, siap}] */
  function isi(a) {
    if (!r) return; tempat = a; const mulaKali = !dulu, lama = dulu || {}; dulu = {};
    const k = kunciRupa(a); if (k !== rupa) { rupa = k; susun(); }
    const cari = {}; spots.forEach(s => { s.t = a.find(t => t.nama === s.t.nama); cari[s.t.nama] = s; const t = s.t; s.b.innerHTML = '<span></span><small></small>'; s.b.firstChild.textContent = t.nama + (t.n ? ' · ' + t.n : ''); s.b.lastChild.textContent = t.kerja ? '🔧 ' + t.siapa : t.cemas ? 'Menunggu diagih' : ''; s.b.lastChild.hidden = !s.b.lastChild.textContent; if (t.cemas && !t.kerja && t.siapa) s.b.lastChild.textContent = 'Diagih: ' + t.siapa; s.b.setAttribute('aria-label', `${t.nama}: ${t.n} tiket terbuka${t.cemas ? ', ada kecemasan' : ''}${t.kerja ? ', ' + t.siapa + ' sedang membaiki' : ''}`); s.b.hidden = !t.n; });
    for (const t of a) {
      const s = cari[t.nama], l = lama[t.nama]; dulu[t.nama] = {no:t.no, siap:t.siap, kerja:t.kerja};
      if (!mulaKali && !tenang && l) { if (t.no.some(x => !l.no.includes(x))) jatuh(s, t.cemas); if (t.siap > l.siap) percik(s); }
      let v = van.get(t.nama);
      if (t.kerja && !v) { v = buatVan(t.luar); van.set(t.nama, v); v.s = s; const p = kedai(); v.g.position.set(mulaKali || tenang ? s.x + 1.05 : p[0], 0, mulaKali || tenang ? s.z + 1.75 : p[1]); v.jalan = mulaKali || tenang ? [] : laluan(v, s); }
      else if (t.kerja) { v.s = s; if (!v.jalan.length) v.g.position.set(s.x + 1.05, 0, s.z + 1.75); }
      else if (v && !v.balik) { v.balik = true; v.o.visible = false; const p = kedai(), q = v.g.position; v.jalan = tenang ? [] : [[q.x, q.z], [jx, q.z], p]; if (tenang) { hidup.remove(v.g, v.o); van.delete(t.nama); } }
    }
    for (const [n, v] of van) if (!cari[n]) { hidup.remove(v.g, v.o); van.delete(n); }
    langit(); jalan();
  }
  function jatuh(s, cemas) { const g = new (T().Group)(), c = cemas ? MERAH : KUNING; const k = mesh(geos.pin = geos.pin || new (T().ConeGeometry)(.42, 1, 24), mat(c), 0, .5, 0, g); k.rotation.x = Math.PI; bola(.55, c, 0, 1.25, 0, g); bola(.24, 0xffffff, 0, 1.3, .42, g); g.traverse(o => { o.castShadow = false; }); hidup.add(g); pin.push({g, s, t:0}); }
  function percik(s) { for (let i = 0; i < 26; i++) { const o = bola(.09 + Math.random() * .08, [HIJAU, 0x8be0a8, 0xffffff][i % 3], s.x, 2, s.z, hidup), a = i / 26 * 6.28; o.castShadow = false; letup.push({o, x:Math.cos(a) * (1 + Math.random() * 1.6), y:4 + Math.random() * 3, z:Math.sin(a) * (1 + Math.random() * 1.6), t:0}); } }
  // Siang dan malam ikut jam Malaysia.
  function langit() {
    const j = jamPaksa ?? (Date.now() / 36e5 + 8) % 24, n = j < 6.5 || j > 19.6 ? 1 : j < 7.5 ? 7.5 - j : j > 18.6 ? j - 18.6 : 0; malam = Math.max(0, Math.min(1, n));
    const C = (a, b) => new (T().Color)(a).lerp(new (T().Color)(b), malam); amb.color = C(0xf4f9ff, 0x7f9be6); amb.groundColor = C(0xb7d2a8, 0x24365e); amb.intensity = .78 + malam * .12; sun.color = C(j > 17 && !malam ? 0xffd9a0 : 0xfff4e0, 0x9db8ff); sun.intensity = .62 - malam * .34; kaca.color = C(0x4d74b0, 0xffd46b); kaca.emissive = C(0, 0x8a6416); awan.forEach(a => a.children.forEach(o => { o.material.opacity = .92 - malam * .6; }));
    const p = box.closest('.peta'); if (p) p.classList.toggle('malam', malam > .5);
  }
  function saiz() {
    if (!r) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const t = w / h < 1; if (t !== tegak) { tegak = t; yaw = t ? -.16 : -.3; if (tempat.length) { rupa = ''; const d = dulu; for (const v of van.values()) hidup.remove(v.g, v.o); van.clear(); dulu = null; isi(tempat); dulu = dulu || d; } } lukis(performance.now());
  }
  function gerak(v, dt, t) {
    if (v.jalan.length) {
      const q = v.jalan[0], p = v.g.position, x = q[0] - p.x, z = q[1] - p.z, j = Math.hypot(x, z), l = 5.2 * dt; v.o.visible = false;
      if (j <= l) { p.x = q[0]; p.z = q[1]; v.jalan.shift(); if (!v.jalan.length && v.balik) { hidup.remove(v.g, v.o); return true; } } else { p.x += x / j * l; p.z += z / j * l; const s = Math.atan2(-z, x); let b = s - v.g.rotation.y; b = Math.atan2(Math.sin(b), Math.cos(b)); v.g.rotation.y += b * Math.min(1, dt * 9); }
      v.b.position.y = Math.abs(Math.sin(t / 70)) * .03; v.roda.forEach(o => { o.rotation.y += dt * 12; });
    } else if (!v.balik) { v.g.rotation.y += (0 - Math.atan2(Math.sin(v.g.rotation.y), Math.cos(v.g.rotation.y))) * Math.min(1, dt * 6); v.o.visible = true; v.o.position.set(v.s.x - .35, tenang ? 0 : Math.abs(Math.sin(t / 260)) * .05, v.s.z + 1.55); v.o.rotation.y = Math.PI / 2; v.tgn.rotation.z = tenang ? -.6 : -.5 - Math.abs(Math.sin(t / 150)) * 1.1; }
  }
  function lukis(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (seret === null) { yaw += vy; vy *= .92; if (!tenang) yaw += Math.sin(t / 5200) * .0005; } yaw = Math.max(-1.2, Math.min(1.2, yaw));
    const p = new (T().Vector3)(), tg = tegak ? .95 : .74; let R = Math.max(...luas) * .8;
    for (let i = 0; i < 60; i++) { cam.position.set(Math.sin(yaw) * R * .8, R * tg, Math.cos(yaw) * R * .8); cam.lookAt(0, 0, luas[1] * (tegak ? .1 : .16)); cam.updateMatrixWorld(); if ([[1, 1], [1, -1], [-1, 1], [-1, -1]].every(c => { p.set(c[0] * luas[0], 0, c[1] * luas[1]).project(cam); return Math.abs(p.x) < 1 && p.y > -.98 && p.y < .82; })) break; R *= 1.04; }
    if (!tenang) {
      kipas.forEach(k => { k.k.rotation.z += dt * (k.rosak ? .35 : 8); }); cincin.forEach(c => { const k = (t / 1500 + c.k) % 1; c.m.scale.setScalar(.75 + k * .8); c.m.material.opacity = (1 - k) * .85; }); pokokA.forEach(o => { o.d.rotation.z = Math.sin(t / 1100 + o.p) * .035; });
      for (const m of ayam) { const a = t / 2600 + m.p, patuk = Math.sin(t / 900 + m.p * 3) > .55; m.g.position.set(m.x + Math.sin(a) * .55, patuk ? 0 : Math.abs(Math.sin(t / 130 + m.p)) * .07, m.z + Math.cos(a * .7) * .22); m.g.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; m.g.rotation.z = patuk ? -.45 * Math.abs(Math.sin(t / 140)) : 0; }
      awan.forEach((a, i) => { a.position.x += dt * (.35 + i * .1); if (a.position.x > luas[0] + 7) a.position.x = -luas[0] - 7; });
      spots.forEach(s => { const y = s === atas ? .35 + Math.sin(t / 220) * .12 : 0; s.g.position.y += (y - s.g.position.y) * .15; s.g.rotation.z = s.t.cemas ? Math.sin(t / 45) * .012 : 0; });
      pin = pin.filter(q => { q.t += dt; const y = q.t < .55 ? 12 * (1 - (q.t / .55) ** 2) : Math.abs(Math.sin((q.t - .55) * 5)) * Math.exp(-(q.t - .55) * 1.6) * 1.4; q.g.position.set(q.s.x, 2.4 + y, q.s.z); q.g.rotation.y = t / 500; q.g.scale.setScalar(q.t > 5 ? Math.max(.01, 1 - (q.t - 5) * 2) : 1.15); if (q.t > 5.5) { hidup.remove(q.g); return false; } return true; });
      letup = letup.filter(q => { q.t += dt; q.y -= 9 * dt; q.o.position.x += q.x * dt; q.o.position.y = Math.max(.1, q.o.position.y + q.y * dt); q.o.position.z += q.z * dt; if (q.t > 1.7) { hidup.remove(q.o); return false; } return true; });
    }
    for (const [n, v] of van) if (gerak(v, dt, t)) van.delete(n);
    r.render(sc, cam); label();
  }
  // Label ikut bangunan; yang bertindih ditolak ke atas.
  function label() {
    const w = box.clientWidth, h = box.clientHeight, v = new (T().Vector3)(), ada = [];
    for (const s of spots) { if (s.b.hidden) continue; v.set(s.x, s.h, s.z).project(cam); const bw = s.b.offsetWidth, bh = s.b.offsetHeight; ada.push({s, bw, bh, x:Math.max(bw / 2 + 4, Math.min(w - bw / 2 - 4, (v.x + 1) / 2 * w)), y:Math.max(bh / 2 + 4, (1 - v.y) / 2 * h)}); }
    ada.sort((a, b) => b.y - a.y); ada.forEach((a, i) => { for (let k = 0; k < i; k++) { const b = ada[k]; if (Math.abs(a.x - b.x) < (a.bw + b.bw) / 2 + 3 && Math.abs(a.y - b.y) < (a.bh + b.bh) / 2 + 3) a.y = b.y - (a.bh + b.bh) / 2 - 3; } a.y = Math.max(a.bh / 2 + 2, a.y); a.s.b.style.transform = `translate(${Math.round(a.x)}px,${Math.round(a.y)}px) translate(-50%,-50%)`; });
  }
  function gelung(t) { raf = 0; if (!nampak || document.hidden || !box.isConnected || !box.clientWidth) return; lukis(t); if (!tenang || seret !== null || Math.abs(vy) > .0005) jalan(); }
  function jalan() { if (!raf && r) raf = requestAnimationFrame(gelung); }
  function kena(e) { const b = r.domElement.getBoundingClientRect(), ray = new (T().Raycaster)(); ray.setFromCamera({x:(e.clientX - b.left) / b.width * 2 - 1, y:1 - (e.clientY - b.top) / b.height * 2}, cam); const h = ray.intersectObjects(spots.map(s => s.g), true)[0]; let o = h && h.object; while (o && !o.userData.nama) o = o.parent; return o ? spots.find(s => s.g === o) : null; }
  function mula(el, onPick) {
    if (!T()) return false; pilih = onPick; if (r) { jalan(); return true; } box = el; tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
    try { r = new (T().WebGLRenderer)({antialias:true, alpha:true, powerPreference:'high-performance'}); } catch { return false; }
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T().PCFSoftShadowMap; r.shadowMap.autoUpdate = false; kaca = new (T().MeshPhongMaterial)({color:0x4d74b0, shininess:60});
    sc = new (T().Scene)(); cam = new (T().PerspectiveCamera)(30, 1, 1, 400); amb = new (T().HemisphereLight)(); sun = new (T().DirectionalLight)(0xfff4e0, .62); sun.position.set(-16, 30, 18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.far = 110; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; hidup = new (T().Group)(); sc.add(amb, sun, hidup);
    for (let i = 0; i < 4; i++) { const g = new (T().Group)(); [[0, 0, 1], [.95, -.12, .75], [-.95, -.15, .7], [.35, .4, .7]].forEach(([x, y, s]) => { const o = new (T().Mesh)(geos.bola = geos.bola || new (T().SphereGeometry)(1, 18, 12), mats.awan = mats.awan || new (T().MeshPhongMaterial)({color:0xffffff, transparent:true, emissive:0x54606e, shininess:0})); o.position.set(x, y, 0); o.scale.set(s, s * .72, s * .8); g.add(o); }); g.position.set(-14 + i * 9, 7.5 + i % 2, -13 - i % 3 * 1.5); g.scale.setScalar(.9 + i % 2 * .35); sc.add(g); awan.push(g); }
    lab = document.createElement('div'); lab.className = 'tandaan'; const c = r.domElement; c.setAttribute('aria-hidden', 'true'); box.replaceChildren(c, lab); let jauh = 0;
    c.onpointerdown = e => { seret = e.clientX; jauh = 0; try { c.setPointerCapture(e.pointerId); } catch {} jalan(); };
    c.onpointermove = e => { if (seret !== null) { const d = e.clientX - seret; seret = e.clientX; jauh += Math.abs(d); vy = -d * .004; yaw += vy; return; } const s = kena(e); c.style.cursor = s ? 'pointer' : 'grab'; if (atas && atas !== s && !atas.t.n) atas.b.hidden = true; atas = s; if (s) s.b.hidden = false; };
    c.onpointerup = e => { seret = null; if (jauh < 6) { vy = 0; const s = kena(e); if (s) pilih(s.t.nama); } }; c.onpointercancel = () => { seret = null; }; c.onpointerleave = () => { if (atas && !atas.t.n) atas.b.hidden = true; atas = null; };
    new ResizeObserver(saiz).observe(box); new IntersectionObserver(x => { nampak = x[0].isIntersecting; jalan(); }).observe(box); document.addEventListener('visibilitychange', jalan); setInterval(langit, 60000); return true;
  }
  return {mula, isi, putar:d => { vy = d * .045; jalan(); }, jam:x => { jamPaksa = x; langit(); jalan(); }};
})();
