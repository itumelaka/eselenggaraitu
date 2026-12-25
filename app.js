(() => {
'use strict';
const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const C = window.TETAPAN, DEMO = window.DEMO || null, KS = 'eselenggara.sesi', KP = 'eselenggara.pending';
const FREQ = {w1:'Setiap minggu', w2:'Setiap 2 minggu', m1:'Setiap bulan', m3:'Setiap 3 bulan', m6:'Setiap 6 bulan', m12:'Setiap tahun'};
const TUTUP = ['Selesai','Batal'], LANGKAH = ['Baharu','Dalam tindakan','Menunggu pengesahan','Selesai'], LUAR = ['Baharu','Perlu kontraktor','Kerja kontraktor','Menunggu pengesahan','Selesai'];
const RALAT = {SESSION:'Sesi tamat. Log masuk semula.', ACCOUNT:'Akaun Google ini belum didaftarkan dalam eSelenggara. Pilih akaun lain atau hubungi Pentadbir ICT.', CLAIMS:'Identiti Google gagal disahkan.', CODE:'Log masuk tamat tempoh. Cuba semula.', FORBIDDEN:'Anda tidak dibenarkan membuat tindakan ini.', INPUT:'Semak semula maklumat yang diisi.', CONFLICT:'Tiket ini baru dikemas kini oleh orang lain. Data terkini sudah dimuatkan, sila semak dan cuba lagi.', STATE:'Status tiket sudah berubah. Data terkini sudah dimuatkan.', RATE:'Terlalu banyak permintaan. Tunggu sebentar, kemudian cuba lagi.', ADA:'Lokasi dengan nama itu sudah ada.', PHOTO:'Gambar selepas siap diperlukan.', CONFIG:'Sistem belum siap dipasang. Hubungi pentadbir.'};
let D = null, token = '', sibuk = false, toastT, muatT, dibuka = null;

/* ---------- Tarikh, wang ---------- */
const BUL = ['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogos','Sep','Okt','Nov','Dis'], HARI = ['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'], H = 36e5;
const day = d => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const parse = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const fd = x => { const d = typeof x === 'string' ? parse(x) : new Date(x); return d.getDate() + ' ' + BUL[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); };
const ft = x => { const d = new Date(x); return fd(x) + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const dur = ms => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? m + ' minit' : m < 1440 ? Math.round(m / 60) + ' jam' : Math.round(m / 1440) + ' hari'; };
const lagi = s => Math.round((parse(s) - parse(day(new Date()))) / 864e5);
const rm = n => 'RM ' + (+n || 0).toLocaleString('en-MY', {minimumFractionDigits:2, maximumFractionDigits:2});

/* ---------- Pelayan ---------- */
async function api(action, data = {}) {
  let r;
  if (DEMO) r = await DEMO.panggil({action, token, data});
  else {
    if (!C.API) throw Error(RALAT.CONFIG);
    const res = await fetch(C.API, {method:'POST', credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', signal:AbortSignal.timeout?.(60000), headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:JSON.stringify({action, token, data})});
    r = await res.json();
  }
  if (r.ok) return r.result;
  if (r.error === 'SESSION') tamat();
  const e = Error(RALAT[r.error] || 'Permintaan gagal. Cuba semula.'); e.kod = r.error; throw e;
}
const mesej = e => e instanceof TypeError || e.name === 'TimeoutError' || e.name === 'SyntaxError' ? 'Tiada sambungan ke pelayan. Semak internet, kemudian muat semula sebelum cuba lagi.' : e.message;
async function buat(btn, fn) {
  if (sibuk) return; sibuk = true; clearTimeout(muatT); muatT = setTimeout(() => papar('muat', true), 150); document.body.classList.add('sibuk'); if (btn) btn.disabled = true;
  try { await fn(); }
  catch (e) {
    if (['CONFLICT','STATE'].includes(e.kod)) { try { await muat(); if (dibuka) butiran(dibuka); } catch {} }
    const x = $('dlg').open && $('err'); if (x) { x.textContent = mesej(e); x.scrollIntoView({block:'nearest'}); } else toast(mesej(e));
  } finally { sibuk = false; clearTimeout(muatT); papar('muat', false); document.body.classList.remove('sibuk'); if (btn) btn.disabled = false; }
}
// Popover duduk di lapisan teratas, jadi ia nampak walaupun ada dialog terbuka.
function papar(id, buka) { const x = $(id); if (x.matches(':popover-open')) x.hidePopover(); if (buka) x.showPopover(); }
async function muat() { D = await api('data'); lukis(); }
function tamat() { token = ''; D = null; try { sessionStorage.removeItem(KS); } catch {} $('dlg').close(); lukis(); }

/* ---------- Log masuk Google (PKCE) ---------- */
const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
async function masuk() {
  if (!C.CLIENT_ID) throw Error(RALAT.CONFIG);
  const p = {verifier:hex(), state:hex(), nonce:hex(), masa:Date.now()}, dg = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p.verifier));
  sessionStorage.setItem(KP, JSON.stringify(p));
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({client_id:C.CLIENT_ID, redirect_uri:C.PORTAL, response_type:'code', scope:'openid email', prompt:'select_account', state:p.state, nonce:p.nonce, code_challenge_method:'S256', code_challenge:btoa(String.fromCharCode(...new Uint8Array(dg))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')}));
}
async function mula() {
  if (DEMO) { token = DEMO.token(); return muat(); }
  if (window.top !== window.self) return document.body.replaceChildren();
  const q = new URLSearchParams(location.search);
  if (q.has('code') || q.has('error')) {
    history.replaceState(null, '', location.pathname); const p = JSON.parse(sessionStorage.getItem(KP) || 'null'); sessionStorage.removeItem(KP);
    if (q.has('error') || !p || p.state !== q.get('state') || Date.now() - p.masa > 6e5) throw Error('Log masuk dibatalkan atau tamat tempoh. Cuba semula.');
    token = await api('login', {code:q.get('code'), verifier:p.verifier, nonce:p.nonce}); try { sessionStorage.setItem(KS, token); } catch {}
  } else try { token = sessionStorage.getItem(KS) || ''; } catch {}
  if (token) await muat();
}

/* ---------- Paparan ---------- */
const P = () => D ? D.saya.peranan : '', bos = () => P() === 'BOS' || P() === 'ADMIN', staf = () => P() === 'STAF' || P() === 'GANTI', pantau = () => P() === 'PANTAU';
const buka = t => !TUTUP.includes(t.status), cari = no => D.tiket.find(t => t.no === no), kos = t => (t.kosAlat || 0) + (t.kosKontraktor || 0);
const pangkat = t => (buka(t) ? 0 : 10) + (t.jenis === 'Kecemasan' ? 0 : 1), susun = a => [...a].sort((x, y) => pangkat(x) - pangkat(y) || y.dicipta - x.dicipta);
const cip = t => `<span class="c ${t.status === 'Selesai' ? 's' : t.status === 'Baharu' || t.status === 'Batal' ? '' : 'p'}">${esc(t.status)}</span>`;
const jenis = t => t.jenis === 'Aduan biasa' ? '' : `<span class="c ${t.jenis === 'Kecemasan' ? 'k' : ''}">${esc(t.jenis)}</span> `;
function baris(t) {
  const tunggu = t.jenis === 'Kecemasan' && t.status === 'Baharu', lama = Date.now() - t.dicipta;
  return `<button class="t" data-t="${esc(t.no)}"><b>${esc(t.tajuk)}</b>${cip(t)}<span class="m">${jenis(t)}${esc(t.tempat || t.lokasi)} · ${esc(t.namaStaf || 'Belum diagih')} · ${t.status === 'Selesai' ? 'siap ' + fd(t.disahkan) : (tunggu ? 'menunggu ' : 'dibuka ') + dur(lama) + (tunggu ? '' : ' lalu')}${tunggu && lama > H / 2 ? ' <span class="c k">Lebih 30 minit</span>' : ''}</span></button>`;
}
const senarai = (a, none) => a.length ? susun(a).map(baris).join('') : `<p class="none">${none}</p>`;
const opts = (a, v) => a.map(([k, l]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(l)}</option>`).join(''), sama = a => a.map(x => [x, x]);
const stafOpts = v => opts(D.pasukan.map(p => [p.id, p.nama + (p.peranan === 'GANTI' ? ' (staf ganti)' : '')]), v);
const palang = (a, f = x => x) => { const m = Math.max(.01, ...a.map(x => x[1])); return a.length ? a.map(([n, v]) => `<div class="bar"><span>${esc(n)}</span><div><i style="width:${v / m * 100}%"></i></div><b>${f(v)}</b></div>`).join('') : '<p class="none">Tiada rekod.</p>'; };
const kira = (a, f, v = () => 1) => { const m = new Map(); a.forEach(t => m.set(f(t), (m.get(f(t)) || 0) + v(t))); return [...m].filter(x => x[1]).sort((x, y) => y[1] - x[1]); };

// Ikon clay: setiap bentuk dilukis dua kali, warna dahulu kemudian cahaya dan bayang (#cl dalam index.html).
const cl = (warna, d) => `<path fill="var(--${warna})" d="${d}"/><path fill="url(#cl)" d="${d}"/>`, kotak = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1-${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1-${r}-${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r}-${r}z`;
const lantai = (x, w) => `<ellipse cx="${x}" cy="68" rx="${w}" ry="5" fill="#14264a" opacity=".2"/>`, gelap = d => `<path fill="var(--d)" d="${d}"/>`;
const IKON = {
  bangunan:lantai(50, 40) + cl('b', kotak(15, 14, 70, 54, 9)) + cl('r', kotak(9, 6, 82, 17, 8.5)) + gelap([23, 38, 53, 68].map(x => kotak(x, 29, 9, 10, 3)).join('') + kotak(23, 46, 9, 10, 3) + kotak(68, 46, 9, 10, 3)) + cl('r', 'M41 68V53a9 9 0 0 1 18 0v15z'),
  reban:lantai(50, 45) + cl('b', kotak(9, 28, 82, 40, 9)) + gelap(kotak(16, 43, 42, 14, 5)) + '<path stroke="var(--b)" stroke-width="3" d="M25 43v14m8-14v14m8-14v14m8-14v14"/>' + cl('r', 'M27 7h46q5 0 9 4l14 15q5 9-5 9H9q-10 0-5-9l14-15q4-4 9-4z') + cl('r', 'M74 40a10.5 10.5 0 1 1 0 21 10.5 10.5 0 0 1 0-21z') + '<path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M74 45v11m-5.5-5.5h11"/>',
  kilang:lantai(64, 56) + lantai(158, 40) + cl('d', kotak(108, 40, 24, 8, 4)) + cl('r', 'M14 34V22q0-3 3-5l17-10q5-3 5 3v7l18-10q5-3 5 3v7l18-10q5-3 5 3v7h20q6 0 6 6v11z') + cl('b', kotak(12, 28, 102, 40, 9)) + gelap(kotak(66, 40, 14, 11, 3) + kotak(88, 40, 14, 11, 3)) + cl('r', 'M24 68V50a11 11 0 0 1 22 0v18z') + cl('b', kotak(128, 16, 30, 52, 9)) + cl('r', 'M126 24q-3 0-1-4l12-13q6-6 12 0l12 13q2 4-1 4z') + cl('b', kotak(166, 28, 26, 40, 8)) + cl('r', 'M164 35q-3 0-1-4l10-11q6-5 12 0l10 11q2 4-1 4z')
};
const KUMPULAN = [['Bangunan','Bangunan ITU'],['Reban','Reban'],['Unit ladang','Unit ladang']];
function lot(l, i) {
  const lebar = l.nama === 'Unit Pemprosesan', ikon = lebar ? IKON.kilang : l.kumpulan === 'Reban' ? IKON.reban : IKON.bangunan;
  return `<button class="lot ${lebar ? 'lebar' : ''} w${lebar ? 1 : i % 6} ${l.cemas ? 'cemas' : l.n ? 'buka' : ''}" data-lok="${esc(l.nama)}" aria-label="${esc(l.nama)}: ${l.n} tiket terbuka${l.cemas ? ', ada kecemasan' : ''}"><svg viewBox="0 0 ${lebar ? 200 : 100} 74" aria-hidden="true">${ikon}</svg><span>${esc(l.nama)}${lebar ? '<br>Sembelihan ayam' : ''}</span>${l.n ? `<i>${l.n}</i>` : ''}</button>`;
}
// Peta 3D ialah paparan utama; papan biasa kekal sebagai pilihan dan sandaran jika peranti tiada WebGL.
let papar3d = true, segarT = 0; try { papar3d = localStorage.getItem('eselenggara.papar') !== 'papan'; } catch {}
const pendek = s => { const x = String(s || '').split(/\s+(?:BINTI|BIN|BT|B\.|A\/L|A\/P)\s+/i)[0].trim(); return x.length > 24 ? x.slice(0, 23).trim() + '…' : x; };
function peta(data, o) {
  const tiga = papar3d && !!window.Adegan; $('adegan').hidden = $('jalur').hidden = !tiga;
  const jadi = tiga && Adegan.mula($('adegan'), bangunan, () => { if (D && pandangan() === 'papan') { papan(); toast('Peta 3D terputus seketika. Papan dipaparkan dahulu, dan peta akan cuba dibuka semula sendiri.'); } }); if (tiga && !jadi) $('adegan').hidden = $('jalur').hidden = true;
  if (jadi) cuaca(); $('pelan').hidden = jadi; $('penuh').hidden = !jadi || !document.fullscreenEnabled; segarT = Date.now();
  $('pkey').textContent = jadi ? 'Merah kecemasan, kuning tiket terbuka, van bermaksud kerja sedang dibuat. Tekan bangunan untuk lihat tiketnya.' : 'Merah ada kecemasan, kuning ada tiket terbuka. Tekan lokasi untuk lihat tiketnya.';
  document.querySelectorAll('[data-papar]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.papar === '3d') === jadi)));
  const tiada = !jadi ? [] : Adegan.isi(data.map(l => { const a = o.filter(t => t.lokasi === l.nama), k = a.filter(t => /Dalam tindakan|Kerja kontraktor/.test(t.status)), g = a.find(t => t.jenis === 'Kecemasan' && t.staf); return {...l, no:a.map(t => t.no), kerja:k.length > 0, luar:k.length > 0 && k.every(t => t.status === 'Kerja kontraktor'), siapa:pendek(k.length ? (k[0].status === 'Kerja kontraktor' ? k[0].kontraktor || 'Kontraktor' : k[0].namaStaf || 'Staf') : g ? g.namaStaf : ''), siap:D.tiket.filter(t => t.lokasi === l.nama && t.status === 'Selesai').length}; })); $('luarpeta').hidden = !tiada.some(l => l.n); $('luarpeta').innerHTML = '<b>Belum ada kedudukan dalam peta:</b>' + tiada.filter(l => l.n).map(l => `<button class="tanda ${l.cemas ? 'cemas' : 'buka'}" data-lok="${esc(l.nama)}">${esc(l.nama)} · ${l.n}</button>`).join('');
}
// Satu bangunan boleh mengandungi beberapa lokasi.
function bangunan(p) {
  const ada = D.lokasi.filter(l => PELAN.cari(l.nama) === p); if (ada.length === 1) return tempat(ada[0].nama);
  dibuka = null; const o = D.tiket.filter(t => buka(t) && ada.some(l => l.nama === t.lokasi));
  tunjuk(`<h2 id="dh">${esc(p.nama)}</h2>` + (ada.length ? `<p class="m">${o.length} tiket terbuka dalam bangunan ini</p><div style="margin:14px 0">${senarai(o, 'Tiada kerja terbuka di sini.')}</div><h3 style="margin-bottom:10px">Lokasi dalam bangunan ini</h3><div class="cipl">${ada.map(l => { const n = o.filter(t => t.lokasi === l.nama).length; return `<button class="btn g" data-lok="${esc(l.nama)}">${esc(l.nama)}${n ? ' · ' + n : ''}</button>`; }).join('')}</div>` : `<p class="m" style="margin:8px 0 16px">Tempat ini belum didaftarkan dalam senarai lokasi, jadi tiket belum boleh dibuka untuknya.</p>${P() === 'ADMIN' ? `<button class="btn" data-lokbaru="${esc(p.nama)}">Daftarkan sebagai lokasi</button>` : ''}`));
}
setInterval(() => { if ($('jalur').hidden || !segarT) return; const s = Math.round((Date.now() - segarT) / 1000), j = new Date(Date.now() + 8 * H).toISOString().slice(11, 19); $('jamkini').textContent = `${j} · data ${s < 5 ? 'baru dikemas kini' : s < 60 ? s + ' saat lalu' : Math.round(s / 60) + ' minit lalu'}`; }, 1000);
/* Cuaca di ITU. Radar RainViewer (gambar setiap 10 minit) dan model Open-Meteo digabungkan, kerana setiap satu pernah tersasar di ITU:
   hujan dipapar jika radar nampak hujan di atas ITU, atau model kata hujan DAN radar nampak hujan dalam HAMPIR km.
   Hanya koordinat ITU dihantar. Gagal: peta kekal tanpa hujan. */
const HAMPIR = 10;
const ITU = [2.386, 102.087], RADAR = 'https://api.rainviewer.com/public/weather-maps.json', JUBIN = 'https://tilecache.rainviewer.com';
const CUACA = `https://api.open-meteo.com/v1/forecast?latitude=${ITU[0]}&longitude=${ITU[1]}&current=temperature_2m,precipitation,weather_code,cloud_cover,wind_speed_10m&hourly=precipitation&past_hours=24&forecast_hours=8&timezone=Asia%2FKuala_Lumpur`;
// Warna radar "Universal Blue" bagi 15 hingga 64 dBZ, kemudian mm sejam = (10^(dBZ/10) / 200)^(1/1.6).
const WARNA = '88ddee6cd1eb51c5e836bae51baee200a3e0009ad50091ca0088bf007fb40077aa0070a300699c006295005b8e005588005180004e78004a70004768ffee00ffe000ffd200ffc500ffb700ffaa00ff9f00ff9500ff8b00ff8100ff4400f23600e62800d91b00cd0d00c10000a800008f00007600005d0000ffaaffff9fffff95ffff8bffff81ffff77ffff6cffff62ffff58ffff4eff'.match(/.{6}/g).map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)));
function hujanPiksel(r, g, b, a) {
  if (a < 250) return 0; let m = 1e9, k = 0; WARNA.forEach((w, i) => { const d = (w[0] - r) ** 2 + (w[1] - g) ** 2 + (w[2] - b) ** 2; if (d < m) { m = d; k = i; } });
  return Math.pow(Math.pow(10, (15 + k) / 10) / 200, 1 / 1.6);
}
// px: petak 67 x 67 piksel berpusat di ITU, kira-kira 0.6 km sepiksel. tepat = 3 km sekeliling ITU, dekat = 20 km.
function bacaRadar(px, n = 67) {
  const c = n >> 1; let j = 0, w = 0, d = 0, jarak = 99;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, mm = hujanPiksel(px[i], px[i + 1], px[i + 2], px[i + 3]); if (mm) { d++; jarak = Math.min(jarak, Math.hypot(x - c, y - c) * .61); } if (Math.abs(x - c) <= 2 && Math.abs(y - c) <= 2 && mm) { j += mm; w++; } }
  return {mm:w >= 5 ? j / w : 0, dekat:d / (n * n), jarak};
}
const jubin = new Map(), ambil = u => fetch(u, {credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(12000)}).then(r => { if (!r.ok) throw Error('CUACA'); return r; });
async function radar() {
  const j = await (await ambil(RADAR)).json(), f = j.radar.past.slice(-13); if (j.host !== JUBIN || !f.length) throw Error('RADAR');
  // Pelayan percuma: terbaru dahulu, satu demi satu, paling banyak 4 gambar baharu setiap kali. Berhenti jika satu gagal.
  const perlu = f.filter(x => !jubin.has(x.time) && /^\/v2\/radar\/[\w-]+$/.test(x.path)).reverse().slice(0, 4);
  for (const x of perlu) try {
    const i = await createImageBitmap(await (await ambil(`${JUBIN}${x.path}/512/7/${ITU[0]}/${ITU[1]}/2/0_0.png`)).blob()), k = document.createElement('canvas'), g = k.getContext('2d'); k.width = k.height = 67; g.drawImage(i, i.width / 2 - 33, i.height / 2 - 33, 67, 67, 0, 0, 67, 67); jubin.set(x.time, bacaRadar(g.getImageData(0, 0, 67, 67).data));
  } catch { break; }
  for (const k of jubin.keys()) if (!f.some(x => x.time === k)) jubin.delete(k);
  const a = f.filter(x => jubin.has(x.time)).map(x => ({masa:x.time * 1000, ...jubin.get(x.time)})); if (!a.length || Date.now() - a[a.length - 1].masa > 27e5) throw Error('RADAR'); return a;
}
const jamKata = t => { const d = new Date(t + 8 * H), n = d.getUTCHours(), m = d.getUTCMinutes(); return (n % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (n < 12 ? ' pagi' : n < 14 ? ' tengah hari' : n < 19 ? ' petang' : ' malam'); };
function kiraCuaca(d, rd, kini = Date.now()) {
  const c = d.current, ini = rd && rd[rd.length - 1], jam = d.hourly.time.map((t, i) => [Date.parse(t + ':00+08:00'), +d.hourly.precipitation[i] || 0]), mula = rd ? rd[0].masa : kini;
  const sah = (x, model) => x.mm || (x.jarak <= HAMPIR && model >= 2.5 ? model : 0), mm = ini ? sah(ini, c.precipitation * 3600 / (c.interval || 900)) : 0, modelPada = t => (jam.find(x => x[0] >= t) || [0, 0])[1];
  // Kolam dalam dan jarang penuh: kira-kira 120 mm hujan terkumpul, susut 7% sejam. Dua jam terakhir ikut radar, sebelum itu ikut model. Anggaran sahaja.
  const susut = t => Math.pow(.93, Math.max(0, kini - t) / H), takung = jam.filter(x => x[0] <= mula).reduce((n, [t, p]) => n + p * susut(t), 0) + (rd || []).reduce((n, x) => n + sah(x, modelPada(x.masa)) / 6 * susut(x.masa), 0), air = Math.max(0, Math.min(1, (takung - 8) / 120));
  const nanti = jam.find(x => x[0] > kini && x[1] >= 1), petir = mm >= 7 && c.weather_code >= 95, nama = mm >= 10 ? 'Hujan lebat' : mm >= 2.5 ? 'Hujan' : mm >= .1 ? 'Hujan renyai' : c.cloud_cover > 85 ? 'Mendung' : c.cloud_cover > 35 ? 'Berawan' : 'Cerah';
  return {mm, petir, air, angin:c.wind_speed_10m || 0, mendung:mm >= .1 ? Math.min(1, .7 + mm * .03) : Math.max(0, Math.min(1, (c.cloud_cover - 50) / 60)), ikon:petir ? '⛈️' : mm >= .1 ? '🌧️' : c.cloud_cover > 85 ? '☁️' : c.cloud_cover > 35 ? '⛅' : '☀️', teks:nama + (petir ? ' dan ribut petir' : '') + ', ' + Math.round(c.temperature_2m) + '°C',
    nota:[ini ? (mm < .1 && ini.dekat > .01 ? 'Hujan berdekatan ITU' : '') : 'Radar tiada', mm < .1 && nanti ? 'Ramalan: hujan mungkin ' + (nanti[0] - H <= kini ? 'bila-bila masa' : 'sekitar ' + jamKata(nanti[0] - H)) : '', ini ? 'Radar ' + jamKata(ini.masa) : ''].filter(Boolean).join(' · ')};
}
function paparCuaca(d, rd) { const c = kiraCuaca(d, rd), p = (u, n) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`; Adegan.cuaca(c); $('cuaca').innerHTML = `<b>${c.ikon} ${esc(c.teks)}</b><span>${esc(c.nota)}</span><small>Data cuaca: ${p('https://www.rainviewer.com/', 'RainViewer')} dan ${p('https://open-meteo.com/', 'Open-Meteo')}</small>`; $('cuaca').hidden = false; }
let cuacaT = 0, cuacaOk = 0;
async function cuaca() {
  if (Date.now() - cuacaT < 3e5) return; cuacaT = Date.now();
  try { if (DEMO) return DEMO.cuaca && paparCuaca(...DEMO.cuaca()); const [d, rd] = await Promise.all([ambil(CUACA).then(r => r.json()), radar().catch(() => null)]); paparCuaca(d, rd); cuacaOk = Date.now(); }
  catch { cuacaT = Date.now() - 24e4; if (Date.now() - cuacaOk > 36e5) { $('cuaca').hidden = true; Adegan.cuaca({mm:0, mendung:0, petir:false, air:0}); } }
}
function papan() {
  const o = D.tiket.filter(buka), k = o.filter(t => t.jenis === 'Kecemasan'), u = o.filter(t => !t.staf), sah = o.filter(t => t.status === 'Menunggu pengesahan'), luar = o.filter(t => /ontraktor/.test(t.status)), mg = D.jadual.filter(j => lagi(j.tarikh) <= 7), kt = k.filter(t => !t.staf), saya = o.filter(t => t.staf === D.saya.id);
  $('ptajuk').textContent = kt.length ? kt.length + ' kecemasan belum diagih' : k.length ? k.length + ' kecemasan sedang diurus' : o.length ? 'Tiada kecemasan, ' + o.length + ' tiket terbuka' : 'Semua tiket selesai';
  const data = D.lokasi.map(l => { const a = o.filter(t => t.lokasi === l.nama); return {...l, n:a.length, cemas:a.some(t => t.jenis === 'Kecemasan')}; });
  const ladang = l => l.kumpulan === 'Reban' || l.kumpulan === 'Unit ladang', lots = f => `<div class="lots">${data.filter(f).map(lot).join('')}</div>`, kilang = l => l.nama === 'Unit Pemprosesan';
  $('pelan').innerHTML = `<div class="bgn"><h3>Bangunan ITU</h3>${['Pentadbiran', 'Kompleks Latihan', 'Asrama dan kuarters', 'Makmal dan kemudahan'].map(b => { const f = l => !ladang(l) && PELAN.bahagian(l.nama) === b; return data.some(f) ? `<h4>${b}</h4>${lots(f)}` : ''; }).join('')}</div><div class="ldg"><h3>Ladang</h3>${lots(l => l.kumpulan === 'Reban')}${lots(l => l.kumpulan === 'Unit ladang' && !kilang(l))}${lots(kilang)}</div>`;
  $('tambahlok').hidden = P() !== 'ADMIN'; peta(data, o);
  const angka = [['Kecemasan terbuka', k.length, 'buka|Kecemasan'], ['Belum diagih', u.length, 'agih|'], ['Perlu disahkan', sah.length, 'Menunggu pengesahan|'], ['Kontraktor luar', luar.length, 'luar|'], ['Jadual dalam 7 hari', mg.length, 'J']];
  const lulus = luar.filter(t => t.status === 'Perlu kontraktor');
  $('papanisi').innerHTML = `<div class="figs">${angka.map((f, i) => `<button data-f="${f[2]}" class="${!i && f[1] ? 'hot' : ''}"><b>${f[1]}</b><span>${f[0]}</span></button>`).join('')}</div><div class="two"><div>${bos() ?
    `<h2>Perlu diagih</h2>${senarai(u, 'Semua tiket sudah diagih.')}<h2>Perlu disahkan atau diluluskan</h2>${senarai([...sah, ...lulus], 'Tiada yang menunggu keputusan bos.')}<h2>Sedang berjalan</h2>${senarai(o.filter(t => t.staf && !sah.includes(t) && !lulus.includes(t)), 'Tiada kerja berjalan.')}` :
    pantau() ? `<h2>Belum selesai</h2>${senarai(o, 'Tiada kerja terbuka.')}` : `<h2>Tugas saya</h2>${senarai(saya, 'Tiada tugas buat masa ini.')}`}</div><div><h2>Beban kerja</h2>${palang(D.pasukan.map(p => [p.nama, o.filter(t => t.staf === p.id && t.status !== 'Menunggu pengesahan').length]))}<h2>Jadual terdekat</h2>${[...D.jadual].sort((a, b) => a.tarikh < b.tarikh ? -1 : 1).slice(0, 5).map(j => `<div class="j s"><b>${masa(j.tarikh)}</b><span>${esc(j.kerja)}<br><small>${esc(j.tempat || j.lokasi)}</small></span></div>`).join('') || '<p class="none">Belum ada jadual.</p>'}</div></div>`;
}
// Ringkasan untuk Pengarah: berapa kerosakan dah dibaiki, dan selenggara berkala mana yang dah dibuat.
let tempoh = 365;
function ringkas() {
  const dari = tempoh ? Date.now() - tempoh * 864e5 : 0, siap = D.tiket.filter(t => t.status === 'Selesai' && t.disahkan >= dari).sort((a, b) => b.disahkan - a.disahkan), rosak = siap.filter(t => t.jenis !== 'Berjadual'), berkala = siap.filter(t => t.jenis === 'Berjadual');
  const baki = D.tiket.filter(t => buka(t) && t.jenis !== 'Berjadual'), lewat = D.jadual.filter(j => lagi(j.tarikh) < 0), nanti = [...D.jadual].sort((a, b) => a.tarikh < b.tarikh ? -1 : 1).slice(0, 5);
  const blok = (tajuk, a, kosong, f, label) => `<h2>${tajuk}</h2>${a.length ? a.slice(0, 8).map(baris).join('') + (a.length > 8 ? `<button class="btn g" data-f="${f}">${label}</button>` : '') : `<p class="none">${kosong}</p>`}`;
  $('ringkas').innerHTML = `<div class="head"><h2>Ringkasan selenggara</h2><label for="rt" style="margin:0">Tempoh<select id="rt">${opts([['30','30 hari lepas'],['365','12 bulan lepas'],['0','Semua']], String(tempoh))}</select></label></div>
  <div class="figs e">${[[rosak.length, 'Kerosakan dah dibaiki'], [baki.length, 'Kerosakan belum siap'], [berkala.length, 'Selenggara berkala dah dibuat'], [lewat.length, 'Selenggara berkala lewat']].map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
  <div class="two sama"><div>${blok('Kerosakan dah dibaiki', rosak, 'Belum ada kerosakan yang selesai dalam tempoh ini.', 'Selesai|', 'Lihat semua tiket selesai')}</div><div>${blok('Selenggara berkala dah dibuat', berkala, 'Belum ada selenggara berkala yang selesai dalam tempoh ini.', 'Selesai|Berjadual', 'Lihat semua')}<h2>Selenggara akan datang</h2>${nanti.map(j => `<div class="j s"><b>${lagi(j.tarikh) < 0 ? 'Lewat' : masa(j.tarikh)}</b><span>${esc(j.kerja)}<br><small>${esc(j.tempat || j.lokasi)} · ${FREQ[j.kekerapan]}</small></span></div>`).join('') || '<p class="none">Belum ada jadual.</p>'}</div></div><p class="m" style="margin-top:20px">Kerja dikira selesai selepas bos Unit Selenggara sahkan.</p>`;
  $('rt').onchange = e => { tempoh = +e.target.value; ringkas(); $('rt').focus(); };
}
const masa = s => lagi(s) <= 0 ? 'Hari ini' : lagi(s) === 1 ? 'Esok' : fd(s);
function kena(t) { const s = $('fs').value, q = $('q').value.trim().toLowerCase(); return (!staf() || t.staf === D.saya.id || $('fl').value) && (!s || (s === 'buka' ? buka(t) : s === 'agih' ? buka(t) && !t.staf : s === 'luar' ? /ontraktor/.test(t.status) : t.status === s)) && (!$('fj').value || t.jenis === $('fj').value) && (!$('fl').value || t.lokasi === $('fl').value) && (!q || [t.no, t.tajuk, t.tempat || t.lokasi, t.keterangan, t.kategori, t.pelapor, t.namaStaf].join(' ').toLowerCase().includes(q)); }
function tiket() { $('tt').textContent = bos() || pantau() ? 'Semua tiket' : staf() ? 'Tugas saya' : 'Tiket saya'; $('list').innerHTML = senarai(D.tiket.filter(kena), !D.tiket.length ? 'Belum ada tiket.' : 'Tiada tiket yang sepadan dengan tapisan.'); }
function jadual() {
  $('jadual').innerHTML = `<div class="head"><h2>Jadual selenggara</h2>${bos() ? '<button class="btn" data-j="">Tambah jadual</button>' : ''}</div><p class="m" style="margin-bottom:16px">Tiket dibuka sendiri setiap pagi bila sampai tarikhnya. Bila bos sahkan siap, tarikh seterusnya dikira semula.</p>` + ([...D.jadual].sort((a, b) => a.tarikh < b.tarikh ? -1 : 1).map(j => {
    const n = lagi(j.tarikh), t = D.tiket.find(x => x.jadual === j.id && buka(x));
    return `<div class="j"><span><b>${fd(j.tarikh)}</b><br><small>${n < 0 ? `<span class="c k">Lewat ${-n} hari</span>` : n < 2 ? masa(j.tarikh) : HARI[parse(j.tarikh).getDay()] + ', ' + n + ' hari lagi'}</small></span><span><b>${esc(j.kerja)}</b><br><small>${esc(j.tempat || j.lokasi)} · ${FREQ[j.kekerapan]} · ${esc(j.namaStaf)}</small></span><span>${t ? `<button class="btn g" data-t="${esc(t.no)}">Lihat tiket</button> ` : ''}${bos() && !t ? `<button class="btn g" data-j="${esc(j.id)}">Ubah</button>` : ''}</span></div>`;
  }).join('') || `<p class="none">${bos() ? 'Belum ada jadual. Tekan Tambah jadual untuk tetapkan kerja dan kekerapannya.' : 'Bos belum menetapkan jadual.'}</p>`);
}
/* ---------- Kalendar ----------
   Siap ikut tarikh siap, tiket terbuka ikut tarikh dibuka, jadual ikut giliran. Giliran selepas yang terdekat hanya jangkaan,
   kerana pelayan mengira tarikh sebenar selepas bos sahkan. */
const BULAN = ['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'];
const JK = {k:'Kecemasan', b:'Perlu tindakan', j:'Dijadualkan', s:'Siap'};
let bulan = null;
function giliran(s, f, n) {
  const d = parse(s), k = +f.slice(1) * n; if (f[0] === 'w') { d.setDate(d.getDate() + 7 * k); return day(d); }
  const h = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + k); d.setDate(Math.min(h, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return day(d);
}
function kerjaKalendar(dari, hingga) {
  const m = {}, kini = kiniMY(), isi = (h, x) => { if (h >= dari && h <= hingga) (m[h] = m[h] || []).push(x); };
  D.tiket.forEach(t => {
    if (t.status === 'Batal') return; if (!buka(t)) return isi(hariMY(t.siap || t.disahkan || t.dicipta), {k:'s', t, tajuk:t.tajuk});
    const h = hariMY(t.dicipta); isi(h, {k:t.jenis === 'Kecemasan' ? 'k' : 'b', t, tajuk:t.tajuk, lewat:t.jenis === 'Berjadual' && h < kini && t.status !== 'Menunggu pengesahan'});
  });
  D.jadual.forEach(j => {
    // Jika tiketnya masih terbuka, giliran itu sudah diwakili oleh tiket.
    for (let n = D.tiket.some(t => t.jadual === j.id && buka(t)) ? 1 : 0; ; n++) { const h = giliran(j.tarikh, j.kekerapan, n); if (h > hingga) break; if (n && h <= kini) continue; isi(h, {k:'j', j, tajuk:j.kerja, lewat:h < kini, jangka:n > 0}); if (!FREQ[j.kekerapan]) break; }
  });
  const urut = x => (x.lewat ? 0 : 1) + 'kbjs'.indexOf(x.k) * 2; for (const h in m) m[h].sort((a, b) => urut(a) - urut(b)); return m;
}
const kerjaLama = () => { const a = day(bulan); return D.tiket.filter(t => buka(t) && hariMY(t.dicipta) < a); };
// Tarikh kini sentiasa ikut waktu Malaysia (UTC+8), walaupun jam peranti lain.
const hariMY = ms => new Date(ms + 8 * H).toISOString().slice(0, 10), kiniMY = () => hariMY(Date.now()), awalBulan = s => { const d = parse(s); return new Date(d.getFullYear(), d.getMonth(), 1); };
const cutiPada = h => (D.cuti || []).filter(c => c.jenis !== 'hijrah' && c.dari <= h && c.hingga >= h);
const HIJ = {Muharam:'MUH', Safar:'SAF', Rabiulawal:'RAW', Rabiulakhir:'RAK', Jamadilawal:'JAW', Jamadilakhir:'JAK', Rejab:'REJ', Syaaban:'SYA', Ramadan:'RAM', Syawal:'SYW', Zulkaedah:'ZKH', Zulhijah:'ZHJ'};
function hijrah(h) {
  const b = (D.cuti || []).filter(c => c.jenis === 'hijrah' && c.dari <= h).sort((x, y) => x.dari < y.dari ? 1 : -1)[0]; if (!b) return null;
  const n = Math.round((parse(h) - parse(b.dari)) / 864e5) + 1, [bln, th] = b.nama.split(' '); return n > 30 ? null : {n, bln, th, k:HIJ[bln] || bln.slice(0, 3).toUpperCase()};
}
function kalendar() {
  const hi = kiniMY(); bulan = bulan || awalBulan(hi);
  const y = bulan.getFullYear(), b = bulan.getMonth(), n = new Date(y, b + 1, 0).getDate(), mula = bulan.getDay(), a1 = day(bulan), a2 = day(new Date(y, b, n)), m = kerjaKalendar(a1, a2), lama = hi >= a1 && hi <= a2 ? kerjaLama() : [], minggu = Math.ceil((mula + n) / 7);
  const h1 = hijrah(a1), h2 = hijrah(a2), jul = h1 && h2 ? (h1.bln === h2.bln ? h1.bln : h1.bln + (h1.th === h2.th ? '' : ' ' + h1.th) + ' – ' + h2.bln) + ' ' + h2.th + 'H' : '';
  $('kbulan').innerHTML = `<i>${b + 1}</i> ${BULAN[b]} ${y}`; $('khij').textContent = jul; $('khij').hidden = !jul;
  const letak = i => { const p = mula + i - 1; return `style="grid-row:${p % 7 + 1};grid-column:${Math.floor(p / 7) + 2}"`; };
  const petak = i => {
    const h = day(new Date(y, b, i)), a = m[h] || [], ct = cutiPada(h), um = ct.filter(c => c.jenis === 'umum'), sk = ct.filter(c => c.jenis === 'sekolah'), hj = hijrah(h);
    const kira = Object.keys(JK).map(k => [k, a.filter(x => x.k === k)]).filter(x => x[1].length), lewat = a.filter(x => x.lewat).length, tambah = bos() && h >= hi, tekan = a.length || ct.length || tambah;
    const sebut = [`${HARI[parse(h).getDay()]}, ${i} ${BULAN[b]}${h === hi ? ' (hari ini)' : ''}`, ...ct.map(c => c.nama), ...kira.map(([k, x]) => x.length + ' ' + JK[k].toLowerCase()), lewat ? lewat + ' lewat' : '', !a.length && tambah ? 'tambah jadual' : ''].filter(Boolean).join(', ');
    return `<${tekan ? `button data-hari="${h}" aria-label="${esc(sebut)}"` : 'div'} class="hr${parse(h).getDay() ? '' : ' ahd'}${h === hi ? ' kini' : ''}${um.length ? ' cu' : sk.length ? ' cs' : ''}"${h === hi ? ' aria-current="date"' : ''} ${letak(i)}><b class="no">${i}</b>${hj ? `<small class="hj">${hj.n} <span>${esc(hj.k)}</span></small>` : ''}${um.length ? `<span class="ct">${um.map(c => esc(c.nama) + (c.nota.startsWith('Tertakluk') ? '*' : '')).join(', ')}</span>` : sk.length ? '<span class="ct">Cuti sekolah</span>' : ''}<span class="kps">${a.slice(0, a.length > 2 ? 1 : 2).map(x => `<span class="kp ${x.k}${x.lewat ? ' lw' : ''}${x.jangka ? ' jk' : ''}">${x.lewat ? '<b>Lewat</b> ' : ''}${esc(x.tajuk)}</span>`).join('')}${a.length > 2 ? `<small>+${a.length - 1} lagi</small>` : ''}</span><span class="tks">${kira.map(([k, x]) => `<i class="${k}${x.some(z => z.lewat) ? ' lw' : ''}">${x.length}</i>`).join('')}</span></${tekan ? 'button' : 'div'}>`;
  };
  const kosong = Array.from({length:minggu * 7}, (_, p) => p).filter(p => p < mula || p >= mula + n).map(p => `<div class="hr luar" style="grid-row:${p % 7 + 1};grid-column:${Math.floor(p / 7) + 2}"></div>`).join('');
  const senaraiCuti = (D.cuti || []).filter(c => c.jenis !== 'hijrah' && c.dari <= a2 && c.hingga >= a1).sort((p, q) => p.dari < q.dari ? -1 : 1);
  $('kal').innerHTML = `${lama.length ? `<button class="btn g lama" data-hari="lama">${lama.length} kerja terbuka dari bulan sebelum ini</button>` : ''}<div class="kal" style="--mg:${minggu}">${HARI.map((h, i) => `<div class="nh h${i}" style="grid-row:${i + 1}"><b>${h}</b><b aria-hidden="true">${['AHD','ISN','SEL','RAB','KHA','JUM','SAB'][i]}</b></div>`).join('')}${kosong}${Array.from({length:n}, (_, i) => petak(i + 1)).join('')}</div>
  <p class="petunjuk">${Object.entries(JK).map(([k, l]) => `<span><i class="${k}"></i>${l}</span>`).join('')}<span><i class="b lw"></i>Lewat</span><span><i class="cu"></i>Cuti umum</span><span><i class="cs"></i>Cuti sekolah</span><span class="phij">Nombor kecil dalam kotak ialah tarikh Hijrah.</span></p>${senaraiCuti.length ? `<h3>Cuti bulan ini</h3><ul class="cutil">${senaraiCuti.map(c => `<li class="${c.jenis === 'umum' ? 'cu' : 'cs'}"><b>${fd(c.dari)}${c.hingga > c.dari ? ' – ' + fd(c.hingga) : ''}</b><span>${esc(c.nama)}${c.nota ? `<br><small>${c.nota.startsWith('Tertakluk') ? '* ' : ''}${esc(c.nota)}</small>` : ''}</span></li>`).join('')}</ul>` : ''}`;
}
function hariKalendar(h) {
  dibuka = null; if (h === 'lama') return tunjuk(`<h2 id="dh">Kerja terbuka dari bulan sebelum ini</h2><div style="margin-top:14px">${senarai(kerjaLama(), 'Semua sudah selesai.')}</div>`);
  const a = kerjaKalendar(h, h)[h] || [], hj = hijrah(h), ct = cutiPada(h), bah = (tajuk, x, f) => x.length ? `<h3 style="margin:18px 0 10px">${tajuk}</h3>${x.map(f).join('')}` : '';
  const jd = ({j, lewat, jangka}) => `<div class="j s"><b>${lewat ? '<span class="c k">Lewat</span>' : jangka ? 'Jangkaan' : 'Giliran'}</b><span>${esc(j.kerja)}<br><small>${esc(j.tempat || j.lokasi)} · ${FREQ[j.kekerapan] || ''} · ${esc(j.namaStaf)}</small></span>${bos() && !jangka ? `<button class="btn g" data-j="${esc(j.id)}">Ubah</button>` : ''}</div>`;
  tunjuk(`<h2 id="dh">${HARI[parse(h).getDay()]}, ${parse(h).getDate()} ${BULAN[parse(h).getMonth()]} ${parse(h).getFullYear()}</h2>${hj ? `<p class="m">${hj.n} ${esc(hj.bln)} ${esc(hj.th)}H</p>` : ''}${ct.map(c => `<p class="pct ${c.jenis === 'umum' ? 'cu' : 'cs'}"><b>${c.jenis === 'umum' ? 'Cuti umum' : 'Cuti sekolah'}:</b> ${esc(c.nama)}${c.nota ? `<br><small>${esc(c.nota)}</small>` : ''}</p>`).join('')}${bah('Perlu tindakan', a.filter(x => 'kb'.includes(x.k)), x => (x.lewat ? '<span class="c k" style="margin-bottom:6px">Lewat</span>' : '') + baris(x.t))}${bah('Dijadualkan', a.filter(x => x.k === 'j'), jd)}${a.some(x => x.jangka) ? '<p class="m">Tarikh jangkaan boleh berubah. Giliran sebenar dikira selepas bos sahkan kerja sebelumnya.</p>' : ''}${bah('Siap', a.filter(x => x.k === 's'), x => baris(x.t))}${a.length ? '' : '<p class="none" style="margin-top:14px">Tiada kerja pada tarikh ini.</p>'}${bos() && h >= kiniMY() ? `<button class="btn" style="margin-top:20px" data-j="" data-pada="${h}">Tambah selenggara berkala</button>` : ''}`);
}
function laporan() {
  const a = $('d1').value, b = $('d2').value;
  if (a && b && a > b) { $('rep').innerHTML = '<p class="none">Tarikh mula mesti sebelum tarikh akhir.</p>'; return; }
  const r = D.tiket.filter(t => t.status !== 'Batal' && (!a || day(t.dicipta) >= a) && (!b || day(t.dicipta) <= b)), s = r.filter(t => t.status === 'Selesai'), purata = x => x.length ? dur(x.reduce((n, t) => n + t.siap - t.dicipta, 0) / x.length) : '–', jum = (x, f) => x.reduce((n, t) => n + (f(t) || 0), 0);
  $('rep').innerHTML = `<div class="figs e">${[[r.length, 'Tiket dibuka'], [s.length, 'Selesai'], [purata(s.filter(t => t.jenis === 'Kecemasan')), 'Purata siap, kecemasan'], [purata(s.filter(t => t.jenis !== 'Kecemasan')), 'Purata siap, lain-lain']].map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div><div class="figs e">${[[jum(r, kos), 'Jumlah kos'], [jum(r, t => t.kosAlat), 'Alat ganti'], [jum(r, t => t.kosKontraktor), 'Kontraktor luar']].map(x => `<div><b style="font-size:26px">${rm(x[0])}</b><span>${x[1]}</span></div>`).join('')}</div>
  <div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))"><div><h3>Kos mengikut lokasi</h3>${palang(kira(r, t => t.lokasi, kos), rm)}<h3 style="margin-top:22px">Tiket mengikut lokasi</h3>${palang(kira(r, t => t.lokasi))}</div><div><h3>Mengikut kategori</h3>${palang(kira(r, t => t.kategori))}<h3 style="margin-top:22px">Mengikut jenis</h3>${palang(kira(r, t => t.jenis))}<h3 style="margin-top:22px">Diselesaikan oleh</h3>${palang(kira(s, t => t.jalan === 'KONTRAKTOR' ? 'Kontraktor luar' : t.namaStaf || '–'))}</div></div><p class="m" style="margin-top:20px">Dikira mengikut tarikh tiket dibuka. Tiket batal tidak dikira.</p>`;
}

/* ---------- Popup ---------- */
function tunjuk(html) { $('kad').innerHTML = `<button class="btn g x" data-x>Tutup</button>` + html; $('kad').scrollTop = 0; if (!$('dlg').open) $('dlg').showModal(); }
function hasil(no, cap, tajuk, nota, k) { $('dlg').close(); $('hno').textContent = no; $('hcap').textContent = cap; $('hh').textContent = tajuk; $('hp').textContent = nota || ''; $('t3d').classList.toggle('k', !!k); $('hasil').showModal(); }
function toast(m, undo) { $('toast').innerHTML = esc(m) + (undo ? '<button>Batal</button>' : ''); papar('toast', true); $('toast').onclick = e => { papar('toast', false); if (undo && e.target.closest('button')) undo(); }; clearTimeout(toastT); toastT = setTimeout(() => papar('toast', false), undo ? 8000 : 5000); }
/* Unit atau bilik: medan kedua keluar selepas lokasi dipilih, ikut senarai daripada pelayan. */
function medanUnit(id, nilai) {
  const l = D && D.lokasi.find(x => x.nama === $(id).value), u = l && l.unit, k = $(id + 'k');
  k.innerHTML = !u ? '' : Array.isArray(u) ? `<label for="${id}u">Unit<select id="${id}u" required><option value="">Pilih unit</option>${opts(u.map(x => [x, x === 'Kawasan umum' ? 'Kawasan umum (tangga, koridor, luar)' : x]), nilai)}</select></label>` : `<label for="${id}u">Nombor bilik<input id="${id}u" required maxlength="20" autocomplete="off" pattern="[A-Za-z0-9][A-Za-z0-9 \\/.\\-]*" placeholder="Contoh: 12, atau tulis Kawasan umum" value="${esc(nilai || '')}"></label>`;
}
const unitDipilih = id => $(id + 'u') ? $(id + 'u').value.trim() : '';
function petakUnit(nama, a) {
  const l = D.lokasi.find(x => x.nama === nama); if (!l || !Array.isArray(l.unit) || pantau()) return '';
  return `<h3 style="margin:18px 0 10px">Pilih unit untuk lapor</h3><div class="unit">${l.unit.map(u => { const t = a.filter(x => buka(x) && x.unit === u); return `<button class="btn g ${t.some(x => x.jenis === 'Kecemasan') ? 'cemas' : t.length ? 'buka' : ''}" data-lapor="${esc(nama)}" data-unit="${esc(u)}">${esc(u)}${t.length ? ' · ' + t.length : ''}</button>`; }).join('')}</div>`;
}
function tempat(nama) {
  dibuka = null; const a = D.tiket.filter(t => t.lokasi === nama);
  tunjuk(`<h2 id="dh">${esc(nama)}</h2><p class="m">${a.filter(buka).length} tiket terbuka, ${a.filter(t => t.status === 'Selesai').length} selesai${a.some(kos) ? ', kos ' + rm(a.reduce((n, t) => n + kos(t), 0)) : ''}</p><div style="margin:14px 0">${senarai(a.filter(buka), 'Tiada kerja terbuka di sini.')}</div>${petakUnit(nama, a) || (pantau() ? '' : `<button class="btn" data-lapor="${esc(nama)}">Lapor kerosakan di sini</button>`)}`);
}
const fieldSebab = (id, l) => `<label for="${id}">${l}<textarea id="${id}" rows="2" maxlength="800"></textarea></label>`;
const alatBaris = () => `<div class="alat"><label>Alat ganti<input data-a="nama" maxlength="90" placeholder="Contoh: kapasitor"></label><label>Bil.<input data-a="kuantiti" type="number" min="0" step="any" value="1"></label><label>RM seunit<input data-a="harga" type="number" min="0" step="0.01" inputmode="decimal"></label><button type="button" class="btn g" data-ax aria-label="Buang baris">✕</button></div>`;
function tindakan(t) {
  const p = D.pasukan.find(x => x.id === t.staf), wakil = p && p.id !== D.saya.id && (P() === 'ADMIN' || bos() && !p.adaEmel), petugas = t.staf && (t.staf === D.saya.id || wakil), st = t.status, luar = st === 'Kerja kontraktor'; let h = '';
  const nota = wakil ? `<p class="m">${p.adaEmel ? 'Pentadbir ICT mengisi bagi pihak ' + esc(p.nama) : esc(p.nama) + ' belum ada e-mel, jadi bos boleh isi bagi pihaknya'}.</p>` : '';
  if (st === 'Menunggu pengesahan') h += bos() ? `<div class="box"><h3>Pengesahan bos</h3>${t.kosKontraktor > t.kosLulus && t.jalan === 'KONTRAKTOR' ? `<p class="err">Kos kontraktor ${rm(t.kosKontraktor - t.kosLulus)} lebih daripada yang diluluskan.</p>` : ''}<label for="nota">Catatan (wajib jika dipulangkan)<textarea id="nota" rows="2" maxlength="800"></textarea></label><button class="btn" data-a1="sahkan">Sahkan selesai</button><button class="btn bad" data-a1="pulang">Pulangkan</button></div>` : '<div class="box">Menunggu bos sahkan kerja ini.</div>';
  if (petugas && st === 'Baharu') h += `<div class="box">${nota}<button class="btn" data-a1="mula">Mula kerja</button></div>`;
  if (petugas && (st === 'Dalam tindakan' || luar)) h += `<div class="box"><h3>${luar ? 'Kontraktor dah siap' : 'Kerja dah siap'}</h3>${nota}${fieldSebab('nota', 'Apa yang dibuat?')}${luar ? `<div class="f"><label for="kk">Kos sebenar (RM)<input id="kk" type="number" min="0" step="0.01" inputmode="decimal" value="${t.kosKontraktor || t.kosLulus}"></label><label for="iv">No. invois<input id="iv" maxlength="60" value="${esc(t.invois)}"></label></div>` : ''}<div id="alat"></div><button type="button" class="btn g" data-at>Tambah alat ganti</button><label for="bukti" style="margin-top:12px">Gambar selepas siap (maksimum ${MAXG})${t.selepas ? ' (sudah ada, boleh ganti)' : ''}<input id="bukti" type="file" accept="image/*" multiple></label><button class="btn" data-a1="siap">Hantar untuk pengesahan</button></div>`;
  if (petugas && st === 'Dalam tindakan') h += `<div class="box"><h3>Tak boleh dibaiki sendiri?</h3>${fieldSebab('sebabk', 'Sebab perlu kontraktor luar')}<button class="btn g" data-a1="kontraktor">Minta kontraktor luar</button></div>`;
  if (st === 'Perlu kontraktor' && (petugas || bos())) h += `<div class="box"><h3>Tambah sebut harga</h3><div class="f"><label for="kn">Kontraktor<input id="kn" maxlength="90"></label><label for="kt">Telefon<input id="kt" type="tel" maxlength="30"></label><label for="kj">Harga (RM)<input id="kj" type="number" min="0" step="0.01" inputmode="decimal"></label></div><label for="kc">Catatan<input id="kc" maxlength="500"></label><button class="btn ${bos() && t.harga.length ? 'g' : ''}" data-a1="sebutharga">Simpan sebut harga</button></div>`;
  if (st === 'Perlu kontraktor' && bos()) h += `<div class="box"><h3>Jangan guna kontraktor</h3>${fieldSebab('sebabt', 'Sebab')}<button class="btn bad" data-a1="tolak">Kembalikan kepada staf</button></div>`;
  if (bos() && ['Baharu','Dalam tindakan','Perlu kontraktor','Kerja kontraktor'].includes(st)) h = (t.staf ? '' : `<div class="box"><label for="to">Agih kepada<select id="to">${stafOpts()}</select></label><button class="btn" data-a1="agih">Agih tugas</button></div>`) + h + `<details class="box"><summary><b>${t.staf ? 'Tukar staf atau batalkan' : 'Batalkan tiket'}</b></summary>${t.staf ? `<label for="to" style="margin-top:12px">Tukar kepada<select id="to">${stafOpts(t.staf)}</select></label><button class="btn g" data-a1="agih">Tukar staf</button>` : ''}<div style="margin-top:12px">${fieldSebab('sebabb', 'Sebab batal')}<button class="btn bad" data-a1="batal">Batalkan tiket</button></div></details>`;
  return h;
}
function butiran(no) {
  const t = cari(no); if (!t) return; dibuka = no; if (galeriNo !== no) { galeri.bukti = []; galeriNo = no; }
  const L = t.jalan === 'KONTRAKTOR' || /ontraktor/.test(t.status) ? LUAR : LANGKAH, i = L.indexOf(t.status), boleh = bos() && t.status === 'Perlu kontraktor';
  tunjuk(`<small>${esc(t.no)}</small><h2 id="dh">${esc(t.tajuk)}</h2><p>${jenis(t)}${cip(t)}</p>${i < 0 ? '' : `<ol class="lang">${L.map((s, n) => `<li class="${n < i || t.status === 'Selesai' ? 'd' : n === i ? 'n' : ''}">${s}</li>`).join('')}</ol>`}<p style="margin-top:14px;white-space:pre-wrap">${esc(t.keterangan) || 'Tiada keterangan tambahan.'}</p><p class="m" style="margin-top:8px">${esc(t.tempat || t.lokasi)} · ${esc(t.kategori)}<br>Dilapor oleh ${esc(t.pelapor)} · ${esc(t.namaStaf || 'Belum diagih')}</p>
  ${t.sebelum || t.selepas ? `<div class="ph">${t.sebelum ? `<button class="btn g" data-g="sebelum" data-n="${+t.sebelum}">Gambar kerosakan${+t.sebelum > 1 ? ` (${+t.sebelum})` : ''}</button>` : ''}${t.selepas ? `<button class="btn g" data-g="selepas" data-n="${+t.selepas}">Gambar selepas siap${+t.selepas > 1 ? ` (${+t.selepas})` : ''}</button>` : ''}</div>` : ''}
  ${t.harga && t.harga.length ? `<h3 style="margin-top:18px">Sebut harga kontraktor</h3>${t.harga.map(s => `<div class="sh"><span><b>${esc(s.kontraktor)}</b><br><small>${[s.telefon, s.nota, s.status === 'BAHARU' ? '' : s.status.toLowerCase()].filter(Boolean).map(esc).join(' · ')}</small></span><span><b>${rm(s.jumlah)}</b> ${boleh && s.status === 'BAHARU' ? `<button class="btn" data-l="${esc(s.id)}">Luluskan</button>` : ''}</span></div>`).join('')}` : ''}
  ${kos(t) ? `<h3 style="margin-top:18px">Kos</h3><div class="wang">${t.alat.map(a => `<span>${esc(a.nama)} × ${esc(a.kuantiti)}</span><span>${rm(a.jumlah)}</span>`).join('')}${t.kosKontraktor ? `<span>${esc(t.kontraktor)}${t.invois ? ', invois ' + esc(t.invois) : ''}</span><span>${rm(t.kosKontraktor)}</span>` : ''}<span class="jum">Jumlah</span><span class="jum">${rm(kos(t))}</span></div>` : ''}
  ${tindakan(t)}<p class="err" id="err" role="alert" style="margin-top:10px"></p><h3 style="margin-top:14px">Sejarah</h3><ol class="sej">${t.sejarah.map(h => `<li><small>${ft(h.masa)} · ${esc(h.oleh)}</small><p>${esc(h.apa)}${h.nota ? ': ' + esc(h.nota) : ''}</p></li>`).join('')}</ol>`);
  galeriLukis('bukti');
}
const v = i => $(i).value.trim(), n = i => { const x = $(i).value; return x === '' ? NaN : +x; }, salah = m => { throw Error(m); }, wajib = i => v(i).length < 5 ? ($(i).focus(), salah('Isi sebab atau catatan, sekurang-kurangnya 5 aksara.')) : v(i);
async function buatTiket(a) {
  const t = cari(dibuka), d = {no:t.no, versi:t.versi}; let h;
  if (a === 'agih') { d.staf = $('to').value; if (d.staf === t.staf) salah('Pilih staf yang lain.'); h = ['DIAGIH', 'Tugas diagih', D.pasukan.find(p => p.id === d.staf).nama]; }
  if (a === 'mula') h = null;
  if (a === 'siap') {
    d.catatan = wajib('nota');
    d.alat = [...document.querySelectorAll('.alat')].map(r => ({nama:r.querySelector('[data-a=nama]').value.trim(), kuantiti:+r.querySelector('[data-a=kuantiti]').value, harga:r.querySelector('[data-a=harga]').value === '' ? NaN : +r.querySelector('[data-a=harga]').value}));
    if (d.alat.some(x => x.nama.length < 2 || !(x.kuantiti > 0) || !(x.harga >= 0))) salah('Lengkapkan nama, bilangan dan harga setiap alat ganti, atau buang barisnya.');
    if (t.status === 'Kerja kontraktor') { d.kosKontraktor = n('kk'); d.invois = v('iv'); if (!(d.kosKontraktor >= 0)) salah('Isi kos sebenar kontraktor.'); }
    if (!galeri.bukti.length && !t.selepas) salah('Lampirkan gambar selepas siap.');
    d.gambar = await kecilBanyak(galeri.bukti); h = ['SIAP', 'Dihantar kepada bos', 'Tiket ditutup selepas bos sahkan.'];
  }
  if (a === 'kontraktor') { d.sebab = wajib('sebabk'); }
  if (a === 'sebutharga') { Object.assign(d, {kontraktor:v('kn'), telefon:v('kt'), jumlah:n('kj'), catatan:v('kc')}); if (d.kontraktor.length < 3 || !(d.jumlah > 0)) salah('Isi nama kontraktor dan harga.'); }
  if (a === 'tolak') d.sebab = wajib('sebabt');
  if (a === 'batal') { d.sebab = wajib('sebabb'); h = ['BATAL', 'Tiket dibatalkan', '', 1]; }
  if (a === 'sahkan') { d.catatan = v('nota'); h = ['SELESAI', 'Kerja disahkan selesai', kos(t) ? 'Kos ' + rm(kos(t)) : '']; }
  if (a === 'pulang') { d.sebab = wajib('nota'); h = ['PULANG', 'Dipulangkan kepada staf', '', 1]; }
  await api(a, d); if (a === 'siap') galeri.bukti = []; await muat(); if (h) hasil(t.no, ...h); else { butiran(t.no); toast(a === 'mula' ? 'Kerja dimulakan.' : a === 'sebutharga' ? 'Sebut harga disimpan.' : 'Tiket dikemas kini.'); }
}
/* Gambar ditambah satu demi satu dari kamera atau galeri, sehingga 5. Input dikosongkan selepas setiap pilihan,
   jadi gambar baharu ditambah, bukan menggantikan gambar sebelumnya. */
const MAXG = 5, galeri = {pic:[], bukti:[]}; let galeriNo = null;
function galeriLukis(id) {
  const inp = $(id); if (!inp) return; const lbl = inp.closest('label'), s = galeri[id]; let pv = $('pv-' + id);
  if (!pv) { pv = document.createElement('div'); pv.id = 'pv-' + id; pv.className = 'pv'; lbl.after(pv); }
  pv.querySelectorAll('img').forEach(i => URL.revokeObjectURL(i.src));
  pv.innerHTML = s.map((f, i) => `<span><img src="${URL.createObjectURL(f)}" alt="Gambar ${i + 1}"><button type="button" data-gx="${id}|${i}" aria-label="Buang gambar ${i + 1}">✕</button></span>`).join('')
    + (s.length ? `<small>${s.length}/${MAXG} gambar.${s.length < MAXG ? ' Tekan ruang gambar sekali lagi untuk tambah.' : ''}</small>` : '');
  lbl.hidden = s.length >= MAXG;
}
function galeriTambah(id) { const inp = $(id), lebih = galeri[id].length + inp.files.length > MAXG; for (const f of inp.files) if (galeri[id].length < MAXG) galeri[id].push(f); inp.value = ''; galeriLukis(id); if (lebih) toast(`Maksimum ${MAXG} gambar. Gambar selebihnya tidak diambil.`); }
document.addEventListener('change', e => { if (Object.hasOwn(galeri, e.target.id)) galeriTambah(e.target.id); });
/* Setiap gambar dikecilkan seperti biasa. Tiada gambar: tiada medan dihantar. */
async function kecilBanyak(fail) {
  const s = [...(fail || [])]; if (!s.length) return undefined;
  if (s.length > MAXG) throw Error(`Pilih maksimum ${MAXG} gambar.`);
  const g = []; for (const f of s) g.push(await kecil(f)); return g;
}
async function kecil(f) {
  if (!f) return undefined; let b; try { b = await createImageBitmap(f); } catch { throw Error('Gambar itu tidak dapat dibaca. Pilih gambar JPEG atau PNG.'); }
  for (const max of [1280, 960, 640]) { const k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); const s = c.toDataURL('image/jpeg', .76).split(',')[1]; if (s.length < 1300000) return {mime:'image/jpeg', base64:s}; }
  throw Error('Gambar terlalu besar.');
}
function borangJadual(id, pada) {
  dibuka = null; const j = D.jadual.find(x => x.id === id) || {kerja:'', kekerapan:'m1', tarikh:pada || day(Date.now() + 864e5 * 7)};
  tunjuk(`<h2 id="dh" style="margin-bottom:16px">${j.id ? 'Ubah jadual' : 'Tambah jadual'}</h2><form id="jf"><label for="jn">Kerja<input id="jn" required minlength="3" maxlength="90" value="${esc(j.kerja)}" placeholder="Contoh: servis aircond"></label><div class="f"><label for="jl">Lokasi<select id="jl">${opts(sama(D.lokasi.map(l => l.nama)), j.lokasi)}</select></label><div id="jlk"></div><label for="jc">Kategori<select id="jc">${opts(sama(D.kategori), j.kategori)}</select></label><label for="jq">Kekerapan<select id="jq">${opts(Object.entries(FREQ), j.kekerapan)}</select></label><label for="jd">Tarikh ${j.id ? 'seterusnya' : 'pertama'}<input id="jd" type="date" required value="${esc(j.tarikh)}"></label><label for="jw">Staf<select id="jw">${stafOpts(j.staf)}</select></label></div><button class="btn">Simpan</button> ${j.id ? '<button type="button" class="btn bad" id="jx">Padam</button>' : ''}<p class="err" id="err" role="alert" style="margin-top:10px"></p></form>`);
  medanUnit('jl', j.unit); $('jl').onchange = () => medanUnit('jl');
  $('jf').onsubmit = e => { e.preventDefault(); buat(e.submitter, async () => { await api('jadual', {id:j.id || '', kerja:v('jn'), lokasi:$('jl').value, unit:unitDipilih('jl'), kategori:$('jc').value, kekerapan:$('jq').value, tarikh:$('jd').value, staf:$('jw').value}); await muat(); $('dlg').close(); toast('Jadual disimpan.'); }); };
  if ($('jx')) $('jx').onclick = e => buat(e.target, async () => { await api('jadualPadam', {id:j.id}); await muat(); $('dlg').close(); toast('Jadual dipadam.', () => buat(null, async () => { await api('jadualPadam', {id:j.id, pulih:true}); await muat(); })); });
}

function borangLokasi(nama) {
  dibuka = null;
  tunjuk(`<h2 id="dh">Tambah lokasi</h2><p class="m" style="margin-bottom:16px">Lokasi baharu terus muncul di papan, borang lapor dan jadual.</p><form id="lf"><label for="ln">Nama lokasi<input id="ln" required minlength="3" maxlength="60" autocomplete="off" placeholder="Contoh: Surau"></label><label for="lk">Kumpulan<select id="lk">${opts(KUMPULAN)}</select></label><button class="btn">Simpan lokasi</button><p class="err" id="err" role="alert" style="margin-top:10px"></p></form>`);
  if (nama) $('ln').value = nama;
  $('lf').onsubmit = e => { e.preventDefault(); buat(e.submitter, async () => { const nama = await api('lokasi', {nama:v('ln'), kumpulan:$('lk').value}); await muat(); $('dlg').close(); toast(nama + ' ditambah.'); }); };
}

/* ---------- Navigasi ---------- */
const TAB = {ringkas:'Ringkasan', papan:'Papan', kalendar:'Kalendar', tiket:'Tiket', jadual:'Jadual', laporan:'Laporan', lapor:'Lapor'}, izin = () => bos() ? ['papan','kalendar','tiket','jadual','laporan','lapor'] : pantau() ? ['ringkas','papan','kalendar','tiket','jadual','laporan'] : staf() ? ['papan','kalendar','tiket','jadual','lapor'] : ['lapor','tiket'];
const TENANG = matchMedia('(prefers-reduced-motion:reduce)'), pandangan = () => { const a = izin(), h = location.hash.slice(1); return !D ? 'masuk' : a.includes(h) ? h : a[0]; };
let isian = '', kini = '', menunggu = false, sambutT;
// Tukar halaman dengan pudar silang. Masuk ke papan selepas log masuk dapat pudar yang lebih panjang.
function lukis() {
  const p = pandangan(), dulu = kini, ganti = () => { if (dulu !== p) scrollTo(0, 0); lukisTerus(); }; kini = p;
  if (dulu === 'masuk' && p !== 'masuk') { document.body.classList.add('sambut'); clearTimeout(sambutT); sambutT = setTimeout(() => document.body.classList.remove('sambut'), 2000); }
  if (!dulu || dulu === p || !document.startViewTransition || TENANG.matches || document.hidden) return ganti();
  const t = document.startViewTransition(ganti); t.ready.catch(() => {}); t.finished.catch(() => {});
}
function lukisTerus() {
  const ada = !!D; $('masuk').hidden = ada || menunggu; $('keluar').hidden = !ada || !!DEMO; $('segar').hidden = !ada || !!DEMO; $('nav').hidden = !ada;
  $('siapa').textContent = ada && !DEMO ? D.saya.nama : 'Unit Selenggara, Institut Teknologi Unggas';
  if (!ada) { for (const k in TAB) $(k).hidden = true; return; }
  const a = izin(), h = location.hash.slice(1), x = a.includes(h) ? h : a[0], kunci = JSON.stringify([D.lokasi, D.kategori]);
  if (kunci !== isian) {
    isian = kunci; const g = [...new Set(D.lokasi.map(l => l.kumpulan))].map(k => `<optgroup label="${esc(k)}">${opts(sama(D.lokasi.filter(l => l.kumpulan === k).map(l => l.nama)))}</optgroup>`).join('');
    const [s1, s2, s3] = [$('fl').value, $('loc').value, $('cat').value]; $('fl').innerHTML = '<option value="">Semua lokasi</option>' + g; $('loc').innerHTML = '<option value="">Pilih lokasi</option>' + g; $('cat').innerHTML = '<option value="">Pilih kategori</option>' + opts(sama(D.kategori)); $('fl').value = s1; $('loc').value = s2; $('cat').value = s3;
  }
  $('nav').innerHTML = a.map(k => `<a href="#${k}" ${k === x ? 'aria-current="page"' : ''}>${k === 'tiket' && !bos() && !pantau() ? (staf() ? 'Tugas' : 'Tiket saya') : TAB[k]}</a>`).join('');
  for (const k in TAB) $(k).hidden = k !== x; ({ringkas, papan, kalendar, tiket, jadual, laporan, lapor() {}})[x]();
}
const pergi = h => location.hash === '#' + h ? lukis() : location.hash = h, tapis = (s, j, l) => { $('fs').value = s; $('fj').value = j; $('fl').value = l; $('q').value = ''; pergi('tiket'); };
$('fs').innerHTML = opts([['buka','Belum selesai'],['','Semua'],['agih','Belum diagih'],['luar','Kontraktor luar'],...sama(['Baharu','Dalam tindakan','Perlu kontraktor','Kerja kontraktor','Menunggu pengesahan','Selesai','Batal'])]);
addEventListener('hashchange', () => { if ($('dlg').open) $('dlg').close(); if (D) lukis(); });
for (const i of ['q','fs','fj','fl']) $(i).oninput = () => D && tiket(); $('d1').onchange = $('d2').onchange = () => D && laporan();
$('google').onclick = e => buat(e.target, masuk); $('keluar').onclick = () => { api('logout').catch(() => {}); tamat(); }; $('segar').onclick = e => buat(e.target, async () => { await muat(); toast('Data dikemas kini.'); });
$('penuh').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.querySelector('.peta').requestFullscreen().catch(() => {}); };
$('cetak').onclick = () => window.print(); if (DEMO && DEMO.tanpaCetak) $('cetak').hidden = true; $('hok').onclick = () => $('hasil').close(); $('dlg').onclose = () => { dibuka = null; };
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-t]'); if (!b) return; const d = b.dataset;
  if ('x' in d) $('dlg').close(); else if ('t' in d) butiran(d.t); else if ('j' in d) borangJadual(d.j, d.pada); else if ('lok' in d) tempat(d.lok); else if ('lokbaru' in d) borangLokasi(d.lokbaru); else if ('hari' in d) hariKalendar(d.hari);
  else if ('putar' in d) Adegan.putar(+d.putar); else if ('zum' in d) Adegan.zum(+d.zum); else if ('pusing' in d) Adegan.auto(); else if ('utara' in d) Adegan.utara(); else if ('papar' in d) { papar3d = d.papar === '3d'; try { localStorage.setItem('eselenggara.papar', d.papar); } catch {} if (papar3d && window.Adegan) Adegan.cubaSemula(); papan(); if (papar3d && $('adegan').hidden) toast('Peta 3D belum boleh dibuka pada peranti ini. Papan dipaparkan dahulu, dan peta akan cuba dibuka semula sendiri.'); }
  else if ('bln' in d) { bulan = +d.bln ? new Date(bulan.getFullYear(), bulan.getMonth() + +d.bln, 1) : null; if (bulan && (bulan.getFullYear() < 2020 || bulan.getFullYear() > 2099)) bulan = null; kalendar(); if (!TENANG.matches) $('kal').animate({opacity:[0, 1]}, {duration:420, easing:'ease'}); }
  else if ('lapor' in d) { $('dlg').close(); pergi('lapor'); $('loc').value = d.lapor; medanUnit('loc', d.unit); }
  else if ('f' in d) { if (d.f === 'J') return pergi('jadual'); const [s, j] = d.f.split('|'); tapis(s, j, ''); }
  else if ('at' in d) { $('alat').insertAdjacentHTML('beforeend', alatBaris()); $('alat').lastElementChild.querySelector('input').focus(); } else if ('ax' in d) b.closest('.alat').remove();
  else if ('a1' in d) { $('err').textContent = ''; buat(b, () => buatTiket(d.a1)); }
  else if ('l' in d) buat(b, async () => { const t = cari(dibuka), s = t.harga.find(x => x.id === d.l); await api('lulus', {no:t.no, versi:t.versi, id:d.l}); await muat(); hasil(t.no, 'LULUS', s.kontraktor, 'Diluluskan ' + rm(s.jumlah)); });
  else if ('gx' in d) { const [id, k] = d.gx.split('|'); galeri[id].splice(+k, 1); galeriLukis(id); }
  else if ('g' in d) buat(b, async () => { const n = Math.min(MAXG, Math.max(1, +d.n || 1)), no = dibuka, imej = []; for (let k = 0; k < n; k++) { const g = await api('gambar', {no, jenis:d.g, i:k}), i = new Image(); i.alt = b.textContent + (n > 1 ? ' ' + (k + 1) : ''); i.src = 'data:' + (g.mime === 'image/jpeg' ? g.mime : 'image/png') + ';base64,' + g.base64; imej.push(i); } b.replaceWith(...imej); });
});
/* Popup condong mengikut tetikus */
if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) { $('dlg').onpointermove = e => { const b = $('dlg').getBoundingClientRect(); $('kad').style.transform = `rotateY(${((e.clientX - b.left) / b.width - .5) * 5}deg) rotateX(${(.5 - (e.clientY - b.top) / b.height) * 3}deg)`; }; $('dlg').onpointerleave = () => $('kad').style.transform = ''; }
$('loc').onchange = () => medanUnit('loc');
$('form').onsubmit = e => { e.preventDefault(); buat(e.submitter, async () => {
  const k = $('jk').checked, no = await api('cipta', {jenis:k ? 'Kecemasan' : 'Aduan biasa', lokasi:$('loc').value, unit:unitDipilih('loc'), kategori:$('cat').value, tajuk:v('ttl'), keterangan:v('det'), gambar:await kecilBanyak(galeri.pic)});
  $('form').reset(); galeri.pic = []; galeriLukis('pic'); medanUnit('loc'); await muat().catch(() => {}); if (D) { if (izin()[0] === 'papan') pergi('papan'); else tapis('', '', ''); hasil(no, 'DITERIMA', 'Tiket berjaya dihantar', 'Simpan nombor ini untuk rujukan.', k); }
}); };
window.eSelenggara = {kiraCuaca, bacaRadar, radar, tukar:async () => { token = DEMO.token(); $('fs').value = 'buka'; $('fl').value = $('fj').value = $('q').value = ''; D = await api('data'); if (!bos() && !staf() && !pantau()) $('fs').value = ''; pergi(izin()[0]); }, muat};
menunggu = !DEMO && window.top === window.self && (/[?&]code=/.test(location.search) || (() => { try { return !!sessionStorage.getItem(KS); } catch { return false; } })());
lukis(); if (menunggu) { $('muatp').textContent = 'Membuka papan selenggara…'; papar('muat', true); }
buat(null, mula).finally(() => { $('muatp').textContent = 'Sekejap, sedang diproses…'; if (menunggu) { menunggu = false; if (!D) lukis(); } });
if (!DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
let denyut = 0; if (!DEMO) setInterval(() => { if (++denyut % 2 && pandangan() !== 'papan') return; if (D && !document.hidden && !sibuk && !$('dlg').open && !$('hasil').open && !['lapor','laporan'].includes(location.hash.slice(1))) muat().catch(() => {}); }, 60000);
})();
