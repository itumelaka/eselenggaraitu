/* Peta 3D langsung ITU, tema clay. Kedudukan bangunan, jalan dan sempadan ikut pelan.js (dilukis daripada imej satelit).
   Pergerakan ikut data: bangunan merah/kuning = tiket, van + pekerja = kerja sedang dibuat, pin jatuh = tiket baharu, percikan hijau = siap. */
window.Adegan = (() => {
  'use strict';
  const T = () => window.THREE, mats = {}, geos = {}, KUNING = 0xffcb2e, MERAH = 0xe0342c, HIJAU = 0x2fb36a;
  const BUMBUNG = {reban:[0x12a99a, 0x3b82f0, 0x1fa8dc], blok:[0x9266f2, 0x7a5cf0], rumah:[0xb57bf5], dewan:[0x3b82f0, 0x5a60dd, 0x1fa8dc], pejabat:[0x48ad45], stor:[0x5a8f6a, 0x48ad45], kilang:[0x5a60dd], kompleks:[0x5a60dd], surau:[0x1f9d6b], garaj:[0xb9c6d6], guard:[0x3b82f0]};
  const PX = 12, X = x => (x - 440) / PX, Z = y => (y - 390) / PX, U = v => v / PX;
  let zum = 1, zumK = 1, tuju = [0, 0], tujuK = [0, 0], r, cam, sc, box, lab, sun, amb, world, hidup, spots = [], kipas = [], ayam = [], cincin = [], pin = [], awan = [], letup = [], pokokA = [], van = new Map(), pilih, raf = 0, nampak = true, yaw = -.06, condong = 0, Rk = 0, auto = false, keUtara = false, dipusing = false, kompas = null, vy = 0, seret = null, tenang = false, last = 0, atas = null, luas = null, dulu = null, malam = 0, kaca, jamPaksa = null;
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

  // Bentuk rata daripada titik pelan (jalan masuk, sempadan, kompleks).
  function bentuk(titik, tinggi, c, y, p, lubang) {
    const sh = new (T().Shape)(titik.map(q => new (T().Vector2)(X(q[0]), -Z(q[1])))); if (lubang) sh.holes.push(new (T().Path)(lubang.map(q => new (T().Vector2)(X(q[0]), -Z(q[1])))));
    const g = new (T().ExtrudeGeometry)(sh, {depth:tinggi, bevelEnabled:false}); g.rotateX(-Math.PI / 2); return mesh(g, mat(c), 0, y, 0, p);
  }
  function jalur(titik, lebar, c, y, p) {
    const v = [], f = []; titik.forEach((q, i) => { const a = titik[Math.max(0, i - 1)], b = titik[Math.min(titik.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * lebar / 2, ny = dx / l * lebar / 2; v.push(X(q[0] + nx), 0, Z(q[1] + ny), X(q[0] - nx), 0, Z(q[1] - ny)); if (i) { const k = i * 2; f.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const g = new (T().BufferGeometry)(); g.setAttribute('position', new (T().Float32BufferAttribute)(v, 3)); g.setIndex(f); g.computeVertexNormals(); const k = 'j' + c; mats[k] = mats[k] || new (T().MeshPhongMaterial)({color:c, side:2, shininess:4}); const o = mesh(g, mats[k], 0, y, 0, p); o.castShadow = false; return o;
  }
  function bina(p, st) {
    const g = new (T().Group)(), w = U(p.w), d = U(p.d), pal = BUMBUNG[p.rupa] || [0x48ad45], bmb = st === 'cemas' ? MERAH : st === 'buka' ? 0xf5b301 : pal[(p.x + p.y) % pal.length], din = st === 'cemas' ? 0xffb3ad : st === 'buka' ? 0xffe79a : 0xfffdf6, status = st !== 'tenang'; let h = 3;
    // Atap condong ikut sisi panjang.
    const atap = (y, t, c = bmb) => { if (w >= d) return curam(w + .35, t, d + .5, c, y, g); const o = curam(d + .35, t, w + .5, c, y, g); o.rotation.y = Math.PI / 2; return o; };
    if (p.rupa === 'reban') {
      kotak(w, 1.05, d, din, 0, 0, 0, g); papak(w - .35, .42, d + .05, 0x5b7694, 0, .36, 0, g); atap(1.02, 1); const n = w > 5 ? [-.3, 0, .3] : [-.2, .2];
      for (const f of n) { const k = new (T().Group)(); for (let i = 0; i < 4; i++) { const a = new (T().Group)(); a.rotation.z = i * Math.PI / 2; papak(.15, .36, .05, 0x20384c, 0, .02, 0, a).castShadow = false; k.add(a); } k.position.set(f * w, .57, d / 2 + .09); g.add(k); kipas.push({k, rosak:st === 'cemas'}); } h = 3;
    } else if (p.rupa === 'kilang') {
      kotak(w, 1.6, d, din, 0, 0, 0, g); for (const f of [-1 / 3, 0, 1 / 3]) curam(w / 3 + .02, .75, d + .3, bmb, 1.55, g).position.x = f * w; silinder(.5, .5, 2.5, 0xe8eef5, w / 2 + .75, 0, -.3, g); mesh(geos.kon = geos.kon || new (T().ConeGeometry)(.6, .6, 20), mat(bmb), w / 2 + .75, 2.8, -.3, g); papak(.9, 1, .05, 0x38588f, -w / 4, 0, d / 2, g); h = 3.6;
    } else if (p.rupa === 'blok') {
      kotak(w, 3.9, d, din, 0, 0, 0, g); atap(3.85, .85); const pj = w >= d, L = pj ? w : d, D = pj ? d : w; const m = new (T().Group)(); if (!pj) m.rotation.y = Math.PI / 2; g.add(m);
      for (const s of [-1, 1]) for (let f = 0; f < 4; f++) for (let x = -L / 2 + .55; x < L / 2 - .3; x += .72) papak(.36, .42, .05, kaca, x, .4 + f * .9, s * D / 2, m).castShadow = false; h = 5.6;
    } else if (p.rupa === 'dewan') { kotak(w, 1.9, d, din, 0, 0, 0, g); atap(1.85, Math.min(w, d) * .32); const n = new (T().Group)(); g.add(n); for (const s of [-1, 1]) for (let x = -w / 2 + .6; x < w / 2 - .3; x += .85) papak(.45, .6, .05, kaca, x, .7, s * d / 2, n).castShadow = false; h = 4; }
    else if (p.rupa === 'kompleks') { g.userData.bebas = true; bentuk(PELAN.kompleks.luar, 2.5, din, 0, g, PELAN.kompleks.lubang); const c = [675, 666], naik = (a, k) => a.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]); bentuk(naik(PELAN.kompleks.luar, 1.05), .4, bmb, 2.45, g, PELAN.kompleks.lubang); bentuk(naik(PELAN.kompleks.luar, .9), .32, bmb, 2.8, g, naik(PELAN.kompleks.lubang, 1.1)); h = 4.4; }
    else if (p.rupa === 'kolam') {
      // Tebing, dasar kering, dan permukaan air yang naik turun ikut hujan (Adegan.cuaca).
      g.userData.bebas = true; const K = PELAN.kolam, naik = k => K.map(q => [p.x + (q[0] - p.x) * k, p.y + (q[1] - p.y) * k]);
      bentuk(naik(1.02), .42, status ? bmb : 0x86b86a, .03, g, naik(.9)); bentuk(naik(.93), .03, 0xb79f6f, .05, g).castShadow = false; bentuk(naik(.62), .03, 0xa38a5c, .06, g).castShadow = false;
      mats.air = mats.air || new (T().MeshPhongMaterial)({color:0x3f9fd8, specular:0xffffff, shininess:90, transparent:true, opacity:.9}); const a = new (T().Mesh)(new (T().ShapeGeometry)(new (T().Shape)(K.map(q => new (T().Vector2)((q[0] - p.x) / PX, -(q[1] - p.y) / PX)))), mats.air); a.rotation.x = -Math.PI / 2; a.position.set(X(p.x), .1, Z(p.y)); a.receiveShadow = true; g.add(a); air = a; paras(); h = 1.6;
    }
    else if (p.rupa === 'surau') { kotak(w, 1.5, d, din, 0, 0, 0, g); kotak(w + .3, .25, d + .3, bmb, 0, 1.45, 0, g); mesh(geos.kubah = geos.kubah || new (T().SphereGeometry)(.85, 22, 12, 0, 6.3, 0, 1.6), mat(status ? bmb : 0x2fb36a), 0, 1.65, 0, g); papak(.05, .5, .05, 0xf2c94c, 0, 2.45, 0, g); silinder(.16, .2, 3, 0xffffff, w / 2 - .1, 0, -d / 2 + .1, g); mesh(geos.pucuk = geos.pucuk || new (T().ConeGeometry)(.25, .6, 14), mat(bmb), w / 2 - .1, 3.3, -d / 2 + .1, g); h = 4; }
    else if (p.rupa === 'tangki') { for (const a of [0, 1, 2, 3]) silinder(.09, .09, 3, 0xaab8c8, Math.cos(a * 1.57 + .8) * .55, 0, Math.sin(a * 1.57 + .8) * .55, g); silinder(.95, .85, 1.3, status ? bmb : 0xf4f8ff, 0, 2.9, 0, g); mesh(geos.tutup = geos.tutup || new (T().ConeGeometry)(1.02, .35, 22), mat(status ? bmb : 0x3b82f0), 0, 4.35, 0, g); h = 5.2; }
    else if (p.rupa === 'futsal' || p.rupa === 'volley') { const c = status ? bmb : p.rupa === 'futsal' ? 0x2f9e5b : 0x58b7c9; papak(w + .5, .06, d + .5, 0xc9695a, 0, .02, 0, g); papak(w, .07, d, c, 0, .03, 0, g); const pj = w >= d, G = new (T().Group)(); if (!pj) G.rotation.y = Math.PI / 2; g.add(G); const L = pj ? w : d, D = pj ? d : w; papak(.07, .08, D, 0xffffff, 0, .04, 0, G); for (const s of [-1, 1]) { papak(L, .08, .07, 0xffffff, 0, .04, s * (D / 2 - .05), G); papak(.07, .08, D, 0xffffff, s * (L / 2 - .05), .04, 0, G); if (p.rupa === 'futsal') { papak(.07, .6, .07, 0xffffff, s * (L / 2 - .1), 0, -.4, G); papak(.07, .6, .07, 0xffffff, s * (L / 2 - .1), 0, .4, G); papak(.07, .07, .87, 0xffffff, s * (L / 2 - .1), .56, 0, G); } } if (p.rupa === 'volley') { papak(.05, .8, D, 0xe8eef5, 0, .5, 0, G); for (const s of [-1, 1]) silinder(.05, .05, 1.4, 0xffffff, 0, 0, s * D / 2, G); } g.traverse(o => { if (o.position.y < .2) o.castShadow = false; }); h = 1.8; }
    else if (p.rupa === 'pam') { kotak(w * .42, 1.05, d * .9, din, -w * .27, 0, 0, g); kotak(w * .42 + .2, .22, d * .9 + .2, status ? bmb : 0xb9793f, -w * .27, 1.02, 0, g); silinder(.52, .55, 1.35, status ? bmb : 0xe4edf6, w * .24, 0, 0, g); mesh(geos.tutup2 = geos.tutup2 || new (T().ConeGeometry)(.58, .22, 22), mat(status ? bmb : 0x3b82f0), w * .24, 1.46, 0, g); silinder(.07, .07, .5, 0x3b82f0, 0, .2, .2, g).rotation.z = Math.PI / 2; h = 2.4; }
    else if (p.rupa === 'garaj') { kotak(w, .28, d, status ? bmb : 0xdfe7f0, 0, 1.25, 0, g); for (const a of [-1, 1]) for (const b of [-1, 1]) silinder(.08, .08, 1.3, 0x8fa0b5, a * (w / 2 - .2), 0, b * (d / 2 - .15), g); if (d > 3) for (const f of [-.3, 0, .3]) kotak(1.3, .5, .7, [0xffffff, 0x3b82f0, 0x6b7a90][Math.round(f * 3.4) + 1], 0, .05, f * d, g); else kotak(w - .5, .9, d - .2, 0x8fa0b5, 0, .05, 0, g); h = 2.6; }
    else if (p.rupa === 'stp') { for (const f of [-.36, 0, .36]) { silinder(.55, .55, .7, status ? bmb : 0xb9c6d6, f * w, 0, 0, g); silinder(.45, .45, .05, 0x4f8f86, f * w, .68, 0, g); } h = 2; }
    else if (p.rupa === 'cerobong') { kotak(w, 1.1, d, din, 0, 0, 0, g); kotak(w + .2, .2, d + .2, status ? bmb : 0x8793a5, 0, 1.05, 0, g); silinder(.16, .22, 2.6, 0x8793a5, .2, 0, 0, g); h = 3.2; }
    else if (p.rupa === 'guard') { kotak(w, 1.1, d, din, 0, 0, 0, g); kotak(w + .35, .24, d + .35, bmb, 0, 1.08, 0, g); papak(w * .6, .4, .04, kaca, 0, .5, d / 2, g); h = 2.4; }
    else if (p.rupa === 'pejabat' || p.rupa === 'rumah') { kotak(w, 1.25, d, din, 0, 0, 0, g); atap(1.2, .75); papak(.34, .42, .05, kaca, -w / 4, .5, d / 2, g); papak(.34, .42, .05, kaca, w / 4, .5, d / 2, g); papak(.36, .75, .05, 0x9a6b42, 0, 0, d / 2, g); h = 2.8; }
    else { kotak(w, 1.15, d, din, 0, 0, 0, g); atap(1.1, .65); papak(Math.min(1, w * .4), .75, .05, 0x9a6b42, 0, 0, d / 2, g); h = 2.8; }
    g.userData.h = h; return g;
  }
  function buatVan(luar) {
    const g = new (T().Group)(), b = new (T().Group)(); kotak(1.3, .62, .74, luar ? 0xb3307f : 0x1c67d2, -.12, .16, 0, b); kotak(.52, .46, .7, 0xffffff, .58, .16, 0, b); papak(.05, .24, .5, 0x24507a, .85, .4, 0, b); papak(.5, .07, .5, 0xffffff, -.2, .78, 0, b);
    const roda = []; for (const x of [-.5, .5]) for (const z of [-.37, .37]) { const w = silinder(.18, .18, .1, 0x22304a, x, 0, z, b); w.rotation.x = Math.PI / 2; w.position.y = .18; roda.push(w); }
    b.traverse(o => { o.castShadow = false; }); g.add(b); bayang(g, .85); g.scale.setScalar(1.35);
    // Pekerja: topi keledar jingga, mengetuk bila sampai.
    const o = new (T().Group)(), tgn = new (T().Group)(); kotak(.3, .42, .24, luar ? 0xb3307f : 0x1c67d2, 0, .2, 0, o); bola(.17, 0xe8b48c, 0, .78, 0, o); mesh(geos.topi = geos.topi || new (T().SphereGeometry)(.2, 16, 8, 0, 6.3, 0, 1.6), mat(0xff8a3d), 0, .8, 0, o); papak(.12, .22, .14, 0x2b3c5c, -.08, 0, 0, o); papak(.12, .22, .14, 0x2b3c5c, .08, 0, 0, o);
    papak(.09, .34, .09, 0xe8b48c, 0, 0, 0, tgn); papak(.07, .1, .28, 0x5b6b85, 0, .32, 0, tgn); tgn.position.set(.2, .5, 0); o.add(tgn); o.traverse(x => { x.castShadow = false; }); bayang(o, .28); o.scale.setScalar(1.75); o.visible = false;
    hidup.add(g, o); return {g, b, roda, o, tgn, luar};
  }
  /* ---------- Jalan: nod setiap ~22 piksel, persimpangan disambung, laluan terpendek untuk van ---------- */
  let nod = [], sisi = [];
  function jaringan() {
    nod = []; sisi = []; const tambah = (a, b) => { const l = Math.hypot(nod[a][0] - nod[b][0], nod[a][1] - nod[b][1]); sisi[a].push([b, l]); sisi[b].push([a, l]); };
    PELAN.jalan.forEach((j, k) => { let dulu = -1; j.forEach((q, i) => { const p = i ? j[i - 1] : q, n = i ? Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 22)) : 1; for (let m = i ? 1 : n; m <= n; m++) { nod.push([X(p[0] + (q[0] - p[0]) * m / n), Z(p[1] + (q[1] - p[1]) * m / n), k]); sisi.push([]); const c = nod.length - 1; if (dulu >= 0) tambah(dulu, c); dulu = c; } }); });
    for (let a = 0; a < nod.length; a++) for (let b = a + 1; b < nod.length; b++) if (nod[a][2] !== nod[b][2] && Math.hypot(nod[a][0] - nod[b][0], nod[a][1] - nod[b][1]) < 1.35) tambah(a, b);
  }
  const dekat = (x, z) => nod.reduce((m, n, i) => { const d = Math.hypot(n[0] - x, n[1] - z); return d < m[1] ? [i, d] : m; }, [0, 1e9])[0];
  function laluan(x1, z1, x2, z2) {
    const a = dekat(x1, z1), b = dekat(x2, z2), D = nod.map(() => 1e9), P = [], siap = new Set(); D[a] = 0;
    for (;;) { let u = -1; for (let i = 0; i < nod.length; i++) if (!siap.has(i) && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; if (u < 0 || u === b) break; siap.add(u); for (const [v, l] of sisi[u]) if (D[u] + l < D[v]) { D[v] = D[u] + l; P[v] = u; } }
    const r = []; if (D[b] < 1e9) for (let i = b; i !== undefined; i = P[i]) r.unshift([nod[i][0], nod[i][1]]); r.push([x2, z2]); return r;
  }
  const kedai = () => [X(PELAN.depoh[0]), Z(PELAN.depoh[1])];
  function sawit(p) {
    const dalam = (x, y, a) => { let k = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > y) !== (a[j][1] > y) && x < (a[j][0] - a[i][0]) * (y - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) k = !k; return k; }, L = PELAN.lebuh, T_ = [];
    const jarak = (x, y, a) => Math.min(...a.slice(1).map((q, i) => { const p = a[i], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - p[0] - dx * t, y - p[1] - dy * t); })), S = PELAN.sempadan.concat([PELAN.sempadan[0]]);
    for (let y = -28, b = 0; y < 845; y += 23, b++) for (let x = -28 + (b % 2) * 13; x < 915; x += 26) { const e = Math.sin(x * 12.9 + y * 78.2) * 5; if (dalam(x, y, PELAN.sempadan) || jarak(x, y, S) < 15 || L.some(l => jarak(x, y, l) < 20) || (x > 690 && y > 290 && y < 545) || (x > 845 && y > 540)) continue; T_.push([x + e, y - e * .6, .8 + Math.abs(e) * .06]); }
    const daun = new (T().InstancedMesh)(geos.daun = geos.daun || new (T().ConeGeometry)(1, .75, 7), mats.daun = mats.daun || new (T().MeshPhongMaterial)({color:0x2f8a52, flatShading:true, shininess:6}), T_.length), btg = new (T().InstancedMesh)(geos.btg = geos.btg || new (T().CylinderGeometry)(.13, .18, 1, 6), mat(0x8a6a48), T_.length), o = new (T().Object3D)();
    T_.forEach((t, i) => { o.rotation.set(0, t[0], 0); o.scale.setScalar(t[2]); o.position.set(X(t[0]), 1.15 * t[2], Z(t[1])); o.updateMatrix(); daun.setMatrixAt(i, o.matrix); o.position.y = .45 * t[2]; o.updateMatrix(); btg.setMatrixAt(i, o.matrix); }); daun.castShadow = daun.receiveShadow = true; p.add(daun, btg);
  }
  let alam;
  function binaAlam() {
    alam = new (T().Group)(); sc.add(alam); jaringan();
    kotak(U(996), 1.4, U(908), 0x5fae5c, X(447), -1.5, Z(410), alam).castShadow = false; bentuk(PELAN.sempadan, .1, 0x93cc7a, -.06, alam).castShadow = false; bentuk([[700,527],[775,345],[835,275],[925,325],[925,560],[871,566],[770,536]], .05, 0xc9b48a, -.06, alam).castShadow = false;
    for (const lb of PELAN.lebuh) { jalur(lb, 17, 0x66748c, .02, alam); for (let i = 1; i < lb.length; i++) { const a = lb[i - 1], b = lb[i], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14); for (let k = 0; k < n; k += 2) { const f = t => [a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]; jalur([f(k), f(k + 1)], 1.3, 0xffffff, .05, alam); } } }
    PELAN.tar.forEach(t => { bentuk(t, .03, 0x7b8aa3, .03, alam).castShadow = false; jalur(t.concat([t[0], t[1]]), 1.7, 0xf1f4f8, .075, alam); });
    PELAN.pulau.forEach(t => { bentuk(t, .16, 0xf1f4f8, .03, alam).castShadow = false; const m = [0, 1].map(k => t.reduce((a, q) => a + q[k], 0) / t.length); bentuk(t.map(q => [m[0] + (q[0] - m[0]) * .9, m[1] + (q[1] - m[1]) * .82]), .06, 0x93cc7a, .15, alam).castShadow = false; });
    PELAN.petak.forEach(([x1, y1, x2, y2, n, l, dua]) => { const d = Math.hypot(x2 - x1, y2 - y1), px = -(y2 - y1) / d * l, py = (x2 - x1) / d * l; jalur([[x1, y1], [x2, y2]], 1, 0xffffff, .108, alam); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; jalur([[dua ? x - px : x, dua ? y - py : y], [x + px, y + py]], .7, 0xffffff, .108, alam); } }); PELAN.jalan.forEach((j, i) => { jalur(j, 9, 0x7b8aa3, .085 + i * .0015, alam); j.slice(1, -1).forEach(q => { const o = mesh(geos.sendi = geos.sendi || new (T().CircleGeometry)(U(4.5), 14), mats.j8096419 || mat(0x7b8aa3), X(q[0]), .085 + i * .0015, Z(q[1]), alam); o.rotation.x = -Math.PI / 2; o.castShadow = false; }); });
    const S = PELAN.sempadan; for (let i = 0; i < S.length; i++) { const a = S[i], b = S[(i + 1) % S.length]; if (a[0] === 828 && b[0] === 848 || a[0] === 848) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = papak(+U(l).toFixed(2), .42, .06, 0xffffff, X((a[0] + b[0]) / 2), 0, Z((a[1] + b[1]) / 2), alam); o.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); o.castShadow = false; }
    PELAN.pokok.forEach(([x, y], i) => { const g = new (T().Group)(), d = new (T().Group)(); silinder(.1, .14, .6, 0x9a6b42, 0, 0, 0, g); bola(.62, 0x3faa5a, 0, 1, 0, d); bola(.44, 0x55c06d, .3, 1.35, .1, d); g.add(d); g.position.set(X(x), 0, Z(y)); g.scale.setScalar(.95 + i % 4 * .14); alam.add(g); pokokA.push({d, p:x + y}); });
    const p = new (T().Group)(); p.position.set(X(PELAN.gate[0]), 0, Z(PELAN.gate[1] - 6)); silinder(.1, .1, 1, 0xffffff, 0, 0, 0, p); const bar = new (T().Group)(); papak(.12, .12, 1.5, 0xff8fa3, 0, 0, .7, bar); bar.position.y = .9; p.add(bar); alam.add(p); palang = bar; sawit(alam);
    const L = 47; Object.assign(sun.shadow.camera, {left:-L, right:L, top:L, bottom:-L}); sun.shadow.camera.updateProjectionMatrix();
  }
  let palang, rupa = '';
  const kunciRupa = m => JSON.stringify(PELAN.bangunan.map(p => { const t = m.get(p); return t.cemas ? 2 : t.n ? 1 : 0; }));
  function susun(m) {
    if (!alam) binaAlam(); if (world) sc.remove(world); world = new (T().Group)(); sc.add(world); spots = []; kipas = []; ayam = []; cincin = []; lab.replaceChildren();
    PELAN.bangunan.forEach((p, i) => {
      const t = m.get(p), g = bina(p, t.cemas ? 'cemas' : t.n ? 'buka' : 'tenang'), x = g.userData.bebas ? 0 : X(p.x), z = g.userData.bebas ? 0 : Z(p.y); g.position.set(x, 0, z); if (!g.userData.bebas) g.rotation.y = -p.r * Math.PI / 180; g.userData.no = p.no; world.add(g);
      const cx = X(p.x), cz = Z(p.y), n = nod[dekat(cx, cz)], dx = n[0] - cx, dz = n[1] - cz, l = Math.hypot(dx, dz) || 1, jr = Math.min(l, Math.hypot(U(p.w), U(p.d)) / 2 + .4), s = {g, p, t, x:cx, z:cz, h:g.userData.h + .5, px:cx + dx / l * (jr + .5), pz:cz + dz / l * (jr + .5)}; spots.push(s);
      if (t.cemas) for (const k of [0, .5]) { const q = Math.max(U(p.w), U(p.d)) / 2, o = new (T().Mesh)(geos.cincin = geos.cincin || new (T().RingGeometry)(1.02, 1.16, 52), new (T().MeshBasicMaterial)({color:MERAH, transparent:true, side:2, depthWrite:false})); o.rotation.x = -Math.PI / 2; o.position.set(cx, .16, cz); world.add(o); cincin.push({m:o, k, q:q + .3}); }
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tanda ' + (t.cemas ? 'cemas' : t.n ? 'buka' : ''); b.onclick = () => pilih(p); lab.append(b); s.b = b;
      if (p.rupa === 'reban') for (let k = 0; k < 3; k++) { const a = new (T().Group)(), puyuh = /puyuh/i.test(p.nama), c = puyuh ? 0xb98a5a : /kampung/i.test(p.nama) ? 0xc8743a : 0xffffff; bola(.17, c, 0, .2, 0, a); bola(.1, c, .15, .36, 0, a); const q = mesh(geos.paruh = geos.paruh || new (T().ConeGeometry)(.04, .1, 8), mat(0xff9a2e), .27, .35, 0, a); q.rotation.z = -Math.PI / 2; if (!puyuh) bola(.05, 0xf06a6a, .14, .47, 0, a); a.traverse(o => { o.castShadow = false; }); bayang(a, .2); a.scale.setScalar(puyuh ? 1.25 : 1.75); world.add(a); ayam.push({g:a, x:cx + (k - 1) * U(p.w) * .3, z:cz + U(p.d) / 2 + .85, p:i * 2.1 + k * 3}); }
    });
    r.shadowMap.needsUpdate = true;
  }
  /* a: [{nama, kumpulan, n, cemas, no, kerja, luar, siapa, siap}]. Pulangkan lokasi yang belum ada kedudukan. */
  function isi(a) {
    if (!r) return []; const mulaKali = !dulu, lama = dulu || {}, m = new Map(), tiada = []; dulu = {}; PELAN.bangunan.forEach(p => m.set(p, {n:0, cemas:false, no:[], siap:0, kerja:false, luar:false, siapa:'', ada:[]}));
    for (const l of a) { const p = PELAN.cari(l.nama); if (!p) { tiada.push(l); continue; } const t = m.get(p); t.ada.push(l); t.n += l.n; t.no.push(...l.no); t.siap += l.siap; if (l.kerja && !t.kerja) { t.kerja = true; t.luar = l.luar; t.siapa = l.siapa; } if (l.cemas) { t.cemas = true; if (!t.siapa) t.siapa = l.siapa; } }
    const k = kunciRupa(m); if (k !== rupa) { rupa = k; susun(m); } const cari = {};
    spots.forEach(s => { const t = s.t = m.get(s.p), ada = t.ada.filter(l => l.n); cari[s.p.no] = s; s.b.innerHTML = '<span></span><small></small>'; const nama = ada.length === 1 ? ada[0].nama : s.p.nama, kecil = t.kerja ? '🔧 ' + t.siapa : t.cemas ? (t.siapa ? 'Diagih: ' + t.siapa : 'Menunggu diagih') : ''; s.b.firstChild.textContent = nama + (t.n ? ' · ' + t.n : ''); s.b.lastChild.textContent = kecil; s.b.lastChild.hidden = !kecil; s.b.setAttribute('aria-label', `${nama}: ${t.n} tiket terbuka${t.cemas ? ', ada kecemasan' : ''}${t.kerja ? ', ' + t.siapa + ' sedang membaiki' : ''}`); s.b.dataset.n = t.n; s.b.hidden = !t.n; });
    for (const s of spots) {
      const t = s.t, id = s.p.no, l = lama[id]; dulu[id] = {no:t.no, siap:t.siap}; const terus = mulaKali || tenang;
      if (!terus && l) { if (t.no.some(x => !l.no.includes(x))) jatuh(s, t.cemas); if (t.siap > l.siap) percik(s); }
      let v = van.get(id); if (v && v.balik && t.kerja) { hidup.remove(v.g, v.o); van.delete(id); v = null; }
      if (t.kerja && !v) { v = buatVan(t.luar); van.set(id, v); v.s = s; const p = t.luar ? [X(PELAN.gate[0]), Z(PELAN.gate[1])] : kedai(); v.g.position.set(terus ? s.px : p[0], .1, terus ? s.pz : p[1]); v.jalan = terus ? [] : laluan(p[0], p[1], s.px, s.pz); }
      else if (t.kerja) v.s = s;
      else if (v && !v.balik) { v.balik = true; v.o.visible = false; const p = v.luar ? [X(PELAN.gate[0]), Z(PELAN.gate[1])] : kedai(); if (tenang) { hidup.remove(v.g, v.o); van.delete(id); } else v.jalan = laluan(v.g.position.x, v.g.position.z, p[0], p[1]); }
    }
    langit(); jalan(); return tiada;
  }
  function jatuh(s, cemas) { const g = new (T().Group)(), c = cemas ? MERAH : KUNING; const k = mesh(geos.pin = geos.pin || new (T().ConeGeometry)(.42, 1, 24), mat(c), 0, .5, 0, g); k.rotation.x = Math.PI; bola(.55, c, 0, 1.25, 0, g); bola(.24, 0xffffff, 0, 1.3, .42, g); g.traverse(o => { o.castShadow = false; }); hidup.add(g); pin.push({g, s, t:0}); }
  function percik(s) { for (let i = 0; i < 26; i++) { const o = bola(.14 + Math.random() * .12, [HIJAU, 0x8be0a8, 0xffffff][i % 3], s.x, 2, s.z, hidup), a = i / 26 * 6.28; o.castShadow = false; letup.push({o, x:Math.cos(a) * (1 + Math.random() * 1.6), y:4 + Math.random() * 3, z:Math.sin(a) * (1 + Math.random() * 1.6), t:0}); } }
  // Siang dan malam ikut jam Malaysia.
  function langit() {
    const j = jamPaksa ?? (Date.now() / 36e5 + 8) % 24, n = j < 6.5 || j > 19.6 ? 1 : j < 7.5 ? 7.5 - j : j > 18.6 ? j - 18.6 : 0; malam = Math.max(0, Math.min(1, n));
    const C = (a, b) => new (T().Color)(a).lerp(new (T().Color)(b), malam); amb.color = C(0xf4f9ff, 0x7f9be6); amb.groundColor = C(0xb7d2a8, 0x24365e); amb.intensity = ambB = .78 + malam * .12 - cu.mendung * .1; sun.color = C(j > 17 && !malam ? 0xffd9a0 : 0xfff4e0, 0x9db8ff); sun.intensity = (.56 - malam * .28) * (1 - cu.mendung * .45); if (mats.awan) { mats.awan.color = C(0xffffff, 0xffffff).lerp(new (T().Color)(0x8b99ad), cu.mendung); mats.awan.emissive = new (T().Color)(0x54606e).multiplyScalar(1 - cu.mendung * .5); } kaca.color = C(0x4d74b0, 0xffd46b); kaca.emissive = C(0, 0x8a6416); awan.forEach(a => a.children.forEach(o => { o.material.opacity = .92 - malam * .6; }));
    const p = box.closest('.peta'); if (p) { p.classList.toggle('malam', malam > .5); p.classList.toggle('mendung', cu.mendung > .6); }
  }
  function saiz() {
    if (!r) return; const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    lukis(performance.now());
  }
  function gerak(v, dt, t) {
    if (v.jalan.length) {
      const q = v.jalan[0], p = v.g.position, x = q[0] - p.x, z = q[1] - p.z, j = Math.hypot(x, z), l = 8.5 * dt; v.o.visible = false;
      if (j <= l) { p.x = q[0]; p.z = q[1]; v.jalan.shift(); if (!v.jalan.length && v.balik) { hidup.remove(v.g, v.o); return true; } } else { p.x += x / j * l; p.z += z / j * l; const s = Math.atan2(-z, x); let b = s - v.g.rotation.y; b = Math.atan2(Math.sin(b), Math.cos(b)); v.g.rotation.y += b * Math.min(1, dt * 9); }
      v.b.position.y = Math.abs(Math.sin(t / 70)) * .03; v.roda.forEach(o => { o.rotation.y += dt * 12; });
    } else if (!v.balik) { v.g.rotation.y += (0 - Math.atan2(Math.sin(v.g.rotation.y), Math.cos(v.g.rotation.y))) * Math.min(1, dt * 6); v.o.visible = true; { const ax = v.s.x - v.s.px, az = v.s.z - v.s.pz, al = Math.hypot(ax, az) || 1; v.o.position.set(v.s.px - az / al * 1.5, .1 + (tenang ? 0 : Math.abs(Math.sin(t / 260)) * .05), v.s.pz + ax / al * 1.5); v.o.rotation.y = Math.atan2(-az, ax); } v.tgn.rotation.z = tenang ? -.6 : -.5 - Math.abs(Math.sin(t / 150)) * 1.1; }
  }
  /* ---------- Cuaca: c = {mm: mm sejam, mendung: 0-1, petir, air: paras kolam 0-1, angin: km/j} ---------- */
  let cu = {mm:0, mendung:0, petir:false, air:0, angin:0}, air = null, hujan = null, riak = [], kilat = 0, kilatNanti = 0, panah = null, ambB = .78;
  function paras() { if (!air) return; const l = cu.air; air.visible = l > .03; air.scale.setScalar(.42 + .49 * Math.sqrt(l)); air.position.y = .1 + l * .3; }
  function cuaca(c) {
    cu = {...cu, ...c}; if (!r) return; paras(); langit(); const n = cu.mm < .1 ? 0 : Math.round(Math.min(1700, 240 + cu.mm * 95));
    if (hujan) { hujan.parent.remove(hujan); hujan.geometry.dispose(); hujan = null; }
    if (n && !tenang) {
      const v = new Float32Array(n * 6), d = new Float32Array(n * 4); for (let i = 0; i < n; i++) { d[i * 4] = (Math.random() - .5) * 92; d[i * 4 + 1] = Math.random() * 34; d[i * 4 + 2] = (Math.random() - .5) * 92; d[i * 4 + 3] = .8 + Math.random() * .5; }
      const g = new (T().BufferGeometry)(); g.setAttribute('position', new (T().BufferAttribute)(v, 3)); mats.hujan = mats.hujan || new (T().LineBasicMaterial)({color:0xf2f8ff, transparent:true, depthWrite:false}); mats.hujan.opacity = Math.min(.85, .45 + cu.mm * .04);
      hujan = new (T().LineSegments)(g, mats.hujan); hujan.frustumCulled = false; hujan.userData = {d, n}; sc.add(hujan);
    }
    jalan();
  }
  function lukisCuaca(t, dt, cx, cz) {
    if (hujan) {
      const {d, n} = hujan.userData, a = hujan.geometry.attributes.position, v = a.array, s = Math.max(.28, Math.min(1.15, skala / 62)), miring = Math.min(.35, cu.angin * .012), pj = .8 + Math.min(1, cu.mm * .06); hujan.position.set(cx, 0, cz); hujan.scale.setScalar(s);
      for (let i = 0; i < n; i++) { const k = i * 4, q = i * 6; d[k + 1] -= 46 * d[k + 3] * dt; if (d[k + 1] < 0) d[k + 1] += 34; const x = d[k] + (34 - d[k + 1]) * miring, y = d[k + 1], z = d[k + 2]; v[q] = x; v[q + 1] = y; v[q + 2] = z; v[q + 3] = x - pj * miring; v[q + 4] = y + pj; v[q + 5] = z; } a.needsUpdate = true;
      if (air && air.visible && riak.length < 9 && Math.random() < .3) { const K = PELAN.bangunan.find(p => p.rupa === 'kolam'), m = new (T().Mesh)(geos.riak = geos.riak || new (T().RingGeometry)(.8, 1, 20), new (T().MeshBasicMaterial)({color:0xffffff, transparent:true, side:2, depthWrite:false})); m.rotation.x = -Math.PI / 2; m.position.set(X(K.x + (Math.random() - .5) * 78 * air.scale.x), air.position.y + .02, Z(K.y + (Math.random() - .5) * 38 * air.scale.x)); sc.add(m); riak.push({m, t:0}); }
    }
    for (const q of [...riak]) { q.t += dt; q.m.scale.setScalar(.1 + q.t * .7); q.m.material.opacity = Math.max(0, .7 - q.t); if (q.t > .7) { sc.remove(q.m); q.m.material.dispose(); riak.splice(riak.indexOf(q), 1); } }
    // Kilat: satu sinaran lembut setiap 7 hingga 18 saat, tidak berkelip-kelip.
    if (cu.petir && !tenang) {
      if (!kilatNanti) kilatNanti = t + 2500; if (t > kilatNanti) { kilatNanti = t + 7000 + Math.random() * 11000; kilat = 1; const v = []; let x = (Math.random() - .5) * 46, y = 25; for (let i = 0; i < 8; i++) { v.push(x, y, 0); x += (Math.random() - .5) * 3.4; y -= 3; } if (panah) langitG.remove(panah); panah = new (T().Line)(new (T().BufferGeometry)().setAttribute('position', new (T().Float32BufferAttribute)(v, 3)), new (T().LineBasicMaterial)({color:0xfff6c8, transparent:true})); panah.position.z = -36; langitG.add(panah); }
    }
    if (kilat > 0) { kilat = Math.max(0, kilat - dt * 1.9); amb.intensity = ambB + kilat * .45; if (panah) { panah.material.opacity = kilat; if (!kilat) { langitG.remove(panah); panah.geometry.dispose(); panah = null; } } }
  }
  let skala = 60, langitG = null, bergerak = false;
  function lukis(t) {
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
    if (seret === null) { yaw += vy; vy *= .92; if (auto) yaw += dt * .14; else if (keUtara) { const d = Math.atan2(Math.sin(-.06 - yaw), Math.cos(-.06 - yaw)); yaw += d * (tenang ? 1 : Math.min(1, dt * 5)); condong += (0 - condong) * (tenang ? 1 : Math.min(1, dt * 5)); if (Math.abs(d) < .004 && Math.abs(condong) < .004) keUtara = false; } else if (!tenang && !dipusing) yaw += Math.sin(t / 5200) * .0003; }
    // Kamera mengelilingi tapak: yaw 360 darjah, condong ialah ubah suai sudut tegak. Jarak dikira supaya seluruh sempadan muat.
    const p = new (T().Vector3)(), kecil = cam.aspect < 1.1, C0 = [X(447), Z(kecil ? 405 : 410)], e0 = kecil ? 1.155 : .881, had2 = e => Math.max(.38, Math.min(1.45, e)), letak = (cx, cz, q, e) => { cam.position.set(cx + Math.sin(yaw) * Math.cos(e) * q, Math.sin(e) * q, cz + Math.cos(yaw) * Math.cos(e) * q); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(); }; let R = 42;
    const muat = q_ => { letak(C0[0], C0[1], q_, had2(e0 + condong)); return PELAN.sempadan.every(q => { p.set(X(q[0]), 0, Z(q[1])).project(cam); return Math.abs(p.x) < (kecil ? 1.01 : .97) && p.y > -.95 && p.y < .84; }); }; let i = 0; for (; i < 230; i++) { if (muat(R)) break; R *= 1.009; } if (i) { let a = R / 1.009, b = R; for (let k = 0; k < 8; k++) { const m = (a + b) / 2; if (muat(m)) b = m; else a = m; } R = b; }
    const f = 1 - Math.exp(-dt * (tenang ? 9 : 4.5)); Rk = Rk ? Rk + (R - Rk) * f : R; bergerak = Math.abs(R - Rk) > .01 || Math.abs(zum - zumK) > .001 || (zum > 1 && Math.abs(tuju[0] - tujuK[0]) + Math.abs(tuju[1] - tujuK[1]) > .01); R = Rk; zumK = Math.exp(Math.log(zumK) + (Math.log(zum) - Math.log(zumK)) * f); if (Math.abs(zum - zumK) < .002) zumK = zum; if (zum > 1) { tujuK[0] += (tuju[0] - tujuK[0]) * f; tujuK[1] += (tuju[1] - tujuK[1]) * f; }
    { const w0 = Math.max(0, Math.min(1, Math.log(zumK) / Math.log(2.6))), w = w0 * w0 * (3 - 2 * w0); letak(C0[0] + (tujuK[0] - C0[0]) * w, C0[1] + (tujuK[1] - C0[1]) * w, R / zumK, had2(e0 + (.8 - e0) * w + condong)); } if (langitG) langitG.rotation.y = yaw; if (kompas) kompas.style.transform = `rotate(${(yaw * 180 / Math.PI).toFixed(1)}deg)`; skala = R / zumK; lab.classList.toggle('jauh', kecil && zumK < 1.5); lukisCuaca(t, dt, zumK > 1.05 ? tujuK[0] : C0[0], zumK > 1.05 ? tujuK[1] : C0[1]);
    if (!tenang) {
      kipas.forEach(k => { k.k.rotation.z += dt * (k.rosak ? .35 : 8); }); cincin.forEach(c => { const k = (t / 1500 + c.k) % 1; c.m.scale.setScalar(c.q * (.85 + k * .55)); c.m.material.opacity = (1 - k) * .85; }); pokokA.forEach(o => { o.d.rotation.z = Math.sin(t / 1100 + o.p) * .035; });
      for (const m of ayam) { const a = t / 2600 + m.p, patuk = Math.sin(t / 900 + m.p * 3) > .55; m.g.position.set(m.x + Math.sin(a) * .55, patuk ? 0 : Math.abs(Math.sin(t / 130 + m.p)) * .07, m.z + Math.cos(a * .7) * .22); m.g.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; m.g.rotation.z = patuk ? -.45 * Math.abs(Math.sin(t / 140)) : 0; }
      awan.forEach((a, i) => { a.position.x += dt * (.35 + i * .1); if (a.position.x > 46) a.position.x = -46; });
      spots.forEach(s => { const y = s === atas ? .3 + Math.sin(t / 220) * .1 : 0; s.g.position.y += (y - s.g.position.y) * .15;  });
      pin = pin.filter(q => { q.t += dt; const y = q.t < .55 ? 12 * (1 - (q.t / .55) ** 2) : Math.abs(Math.sin((q.t - .55) * 5)) * Math.exp(-(q.t - .55) * 1.6) * 1.4; q.g.position.set(q.s.x, q.s.h + y, q.s.z); q.g.rotation.y = t / 500; q.g.scale.setScalar(1.7 * (q.t > 5 ? Math.max(.01, 1 - (q.t - 5) * 2) : 1)); if (q.t > 5.5) { hidup.remove(q.g); return false; } return true; });
      letup = letup.filter(q => { q.t += dt; q.y -= 9 * dt; q.o.position.x += q.x * dt; q.o.position.y = Math.max(.1, q.o.position.y + q.y * dt); q.o.position.z += q.z * dt; if (q.t > 1.7) { hidup.remove(q.o); return false; } return true; });
    }
    if (palang && !tenang) palang.rotation.x += ((Math.sin(t / 3800) > .55 ? -1.25 : 0) - palang.rotation.x) * .06;
    for (const [n, v] of van) if (gerak(v, dt, t)) van.delete(n);
    r.render(sc, cam); label();
  }
  // Label ikut bangunan; yang bertindih ditolak ke atas.
  function label() {
    const w = box.clientWidth, h = box.clientHeight, v = new (T().Vector3)(), ada = [];
    for (const s of spots) { if (s.b.hidden) continue; v.set(s.x, s.h, s.z).project(cam); if (zumK > 1.05 && (Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05)) { s.b.style.transform = 'translate(-999px,-999px)'; continue; } const bw = s.b.offsetWidth, bh = s.b.offsetHeight; ada.push({s, bw, bh, x:Math.max(bw / 2 + 4, Math.min(w - bw / 2 - 4, (v.x + 1) / 2 * w)), y:Math.max(bh / 2 + 4, (1 - v.y) / 2 * h)}); }
    ada.sort((a, b) => b.y - a.y); ada.forEach((a, i) => { for (let k = 0; k < i; k++) { const b = ada[k]; if (Math.abs(a.x - b.x) < (a.bw + b.bw) / 2 + 3 && Math.abs(a.y - b.y) < (a.bh + b.bh) / 2 + 3) a.y = b.y - (a.bh + b.bh) / 2 - 3; } a.y = Math.max(a.bh / 2 + 2, a.y); a.s.b.style.transform = `translate(${Math.round(a.x)}px,${Math.round(a.y)}px) translate(-50%,-50%)`; });
  }
  function had(z) { const l = zum; zum = Math.max(1, Math.min(6, z)); if (l <= 1.05 && zum > 1.05 && !tuju[0] && !tuju[1]) { const s = spots.find(s => s.t.cemas) || spots.find(s => s.t.n); tuju = s ? [s.x, s.z] : [X(442), Z(405)]; tujuK = [...tuju]; } if (zum <= 1.05) { zum = 1; tuju = [0, 0]; } box.style.touchAction = r.domElement.style.touchAction = zum > 1 ? 'none' : 'pan-y'; jalan(); return zum; }
  function alih(x, z) { tuju = [Math.max(X(0), Math.min(X(880), tuju[0] + x)), Math.max(Z(0), Math.min(Z(820), tuju[1] + z))]; jalan(); }
  function fokus(no) { const s = spots.find(s => s.p.no === no); if (s) { tuju = [s.x, s.z]; if (zumK < 1.05) tujuK = [...tuju]; zum = Math.max(2.6, zum); had(zum); } }
  const tandaAuto = () => document.querySelectorAll('[data-pusing]').forEach(b => b.setAttribute('aria-pressed', String(auto))), hentiAuto = () => { if (auto) { auto = false; tandaAuto(); } };
  function gelung(t) { raf = 0; if (!r || !nampak || document.hidden || !box.isConnected || !box.clientWidth) return; lukis(t); if (!tenang || seret !== null || auto || keUtara || bergerak || Math.abs(vy) > .0005) jalan(); }
  function jalan() { if (!raf && r) raf = requestAnimationFrame(gelung); }
  function kena(e) { const b = r.domElement.getBoundingClientRect(), ray = new (T().Raycaster)(); ray.setFromCamera({x:(e.clientX - b.left) / b.width * 2 - 1, y:1 - (e.clientY - b.top) / b.height * 2}, cam); const h = ray.intersectObjects(spots.map(s => s.g), true)[0]; let o = h && h.object; while (o && !o.userData.no) o = o.parent; return o ? spots.find(s => s.g === o) : null; }
  /* Kad grafik boleh terputus (kawalan jarak jauh, pemacu dimulakan semula, komputer tidur). Bila berlaku, pemapar dibuang,
     app.js memaparkan Papan biasa, dan mula() mencuba semula selepas tempoh rehat yang makin panjang. */
  let tunggu = 0, kali = 0, lahir = 0;
  function putus(lama, onPutus) {
    if (r !== lama) return; r = null; cancelAnimationFrame(raf); raf = 0; seret = null; if (Date.now() - lahir > 3e5) kali = 0; tunggu = Date.now() + Math.min(3e5, 2e4 * 2 ** kali++);
    lama.domElement.remove(); try { lama.dispose(); } catch {} if (onPutus) setTimeout(onPutus, 0);
  }
  function mula(el, onPick, onPutus) {
    if (!T()) return false; pilih = onPick; kompas = document.querySelector('#kompas svg'); if (r) { jalan(); return true; } if (Date.now() < tunggu) return false; box = el; tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
    try { r = new (T().WebGLRenderer)({antialias:true, alpha:true, powerPreference:'high-performance'}); } catch { r = null; return false; }
    lahir = Date.now(); { const ini = r; r.domElement.addEventListener('webglcontextlost', () => putus(ini, onPutus)); } const baharu = !sc;
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = T().PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    if (baharu) { kaca = new (T().MeshPhongMaterial)({color:0x4d74b0, shininess:60});
    sc = new (T().Scene)(); cam = new (T().PerspectiveCamera)(30, 1, 1, 600); amb = new (T().HemisphereLight)(); sun = new (T().DirectionalLight)(0xfff4e0, .56); sun.position.set(-34, 62, 34); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.camera.far = 170; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; hidup = new (T().Group)(); sc.add(amb, sun, hidup);
    for (let i = 0; i < 4; i++) { const g = new (T().Group)(); [[0, 0, 1], [.95, -.12, .75], [-.95, -.15, .7], [.35, .4, .7]].forEach(([x, y, s]) => { const o = new (T().Mesh)(geos.bola = geos.bola || new (T().SphereGeometry)(1, 18, 12), mats.awan = mats.awan || new (T().MeshPhongMaterial)({color:0xffffff, transparent:true, emissive:0x54606e, shininess:0})); o.position.set(x, y, 0); o.scale.set(s, s * .72, s * .8); g.add(o); }); g.position.set(-34 + i * 21, 9 + i % 2 * 2, -34 - i % 3 * 3); g.scale.setScalar(1.8 + i % 2 * .6); (langitG = langitG || sc.add(new (T().Group)()).children.at(-1)).add(g); awan.push(g); }
    lab = document.createElement('div'); lab.className = 'tandaan'; } else if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const c = r.domElement; c.setAttribute('aria-hidden', 'true'); box.replaceChildren(c, lab); let jauh = 0;
    let sy = 0, tx = 0, ty = 0, alihkan = false; const geser = (dx, dy) => { const k = skala * .56 / box.clientHeight; alih(-(dx * Math.cos(yaw) + dy * Math.sin(yaw) * 1.25) * k, -(dy * Math.cos(yaw) * 1.25 - dx * Math.sin(yaw)) * k); tujuK = [...tuju]; }; const jari = new Map(); let cubit = 0; c.onpointerdown = e => { jari.set(e.pointerId, [e.clientX, e.clientY]); sy = e.clientY; alihkan = e.button === 2 || e.shiftKey; seret = e.clientX; jauh = 0; try { c.setPointerCapture(e.pointerId); } catch {} jalan(); };
    c.onpointermove = e => { if (jari.has(e.pointerId)) jari.set(e.pointerId, [e.clientX, e.clientY]);
      if (jari.size === 2) { const [a, b] = [...jari.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (cubit) { had(zum * l / cubit); if (zum > 1.05) geser(mx - tx, my - ty); } cubit = l; tx = mx; ty = my; seret = e.clientX; sy = e.clientY; jauh += 9; return; }
      if (seret !== null && alihkan && zum > 1.05) { const dx = e.clientX - seret, dy = e.clientY - sy; seret = e.clientX; sy = e.clientY; jauh += Math.abs(dx) + Math.abs(dy); geser(dx, dy); return; }
      if (seret !== null) { const d = e.clientX - seret, y = e.clientY - sy; seret = e.clientX; sy = e.clientY; jauh += Math.abs(d) + Math.abs(y); if (jauh > 6) { hentiAuto(); keUtara = false; dipusing = true; vy = -d * .0055; yaw += vy; if (e.pointerType === 'mouse' || zum > 1.05) condong = Math.max(-.55, Math.min(.6, condong + y * .004)); jalan(); } return; } const s = kena(e); c.style.cursor = s ? 'pointer' : 'grab'; if (atas && atas !== s && !atas.t.n) atas.b.hidden = true; atas = s; if (s) s.b.hidden = false; };
    c.onpointerup = e => { jari.delete(e.pointerId); cubit = 0; seret = null; if (jauh < 6) { vy = 0; const s = kena(e); if (s) pilih(s.p); } }; c.onpointercancel = e => { jari.delete(e.pointerId); cubit = 0; seret = null; }; c.ondblclick = e => { const s = kena(e); if (s) fokus(s.p.no); }; c.oncontextmenu = e => e.preventDefault(); c.addEventListener('wheel', e => { if (!e.ctrlKey && !document.fullscreenElement) return; e.preventDefault(); had(zum * (e.deltaY < 0 ? 1.15 : .87)); }, {passive:false}); c.onpointerleave = () => { if (atas && !atas.t.n) atas.b.hidden = true; atas = null; };
    if (!baharu) { saiz(); cuaca({}); jalan(); return true; }
    new ResizeObserver(saiz).observe(box); new IntersectionObserver(x => { nampak = x[0].isIntersecting; jalan(); }).observe(box); document.addEventListener('visibilitychange', jalan); setInterval(langit, 60000); return true;
  }
  return {mula, isi, cuaca, cubaSemula:() => { tunggu = 0; }, putar:d => { hentiAuto(); keUtara = false; dipusing = true; vy = d * .045; jalan(); }, auto:() => { auto = !auto; keUtara = false; dipusing = true; last = 0; tandaAuto(); jalan(); return auto; }, utara:() => { hentiAuto(); vy = 0; keUtara = true; dipusing = false; jalan(); }, zum:d => had(d > 0 ? zum * 1.6 : zum / 1.6), fokus, jam:x => { jamPaksa = x; langit(); jalan(); }};
})();
