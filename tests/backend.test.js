const {test, beforeEach} = require('node:test'), A = require('node:assert'), fs = require('fs'), vm = require('vm'), P = require('path');
const src = f => fs.readFileSync(P.join(__dirname, '..', f), 'utf8');
let c, tok;
const G = {mime:'image/jpeg', base64:'/9j/abc'};
beforeEach(() => {
  c = vm.createContext({console:{warn() {}, error() {}, log() {}}});
  vm.runInContext(src('demo/gas-tiruan.js') + "\nconst SHEET_ID='s',CLIENT_ID='c',PORTAL_URL='https://x/';\n" + src('backend/Kod.gs') + '\nthis.TAB=TAB;this.sesiBaru_=sesiBaru_;', c);
  const s = c.TIRUAN.db.s = {}; for (const k in c.TAB) s[k] = [[...c.TAB[k]]];
  s.LOKASI.push(['Reban A','Reban',true], ['Lama','Reban',false]); s.KATEGORI.push(['Elektrik',true]);
  s.PASUKAN.push(['B','Bos','bos@dvs.gov.my','BOS',true], ['S1','Satu','sa.tu@gmail.com','STAF',true], ['S2','Dua','','STAF',true], ['G','Ganti','ganti@gmail.com','GANTI',true], ['X','Keluar','x@gmail.com','STAF',false], ['A','ICT','ictunit@gmail.com','ADMIN',true], ['P','Pengarah','pengarah@dvs.gov.my','PANTAU',true]);
  s.PELAPOR.push(['Pelapor','la.por@gmail.com',true], ['Lain','lain@gmail.com',true], ['Belum','belum@gmail.com','']);
  tok = {}; for (const [k, e] of Object.entries({b:'bos@dvs.gov.my', a:'ict.unit@gmail.com', s1:'satu@gmail.com', g:'ganti@gmail.com', p:'lapor@gmail.com', q:'lain@gmail.com', x:'x@gmail.com', d:'pengarah@dvs.gov.my'})) tok[k] = c.sesiBaru_(e);
});
const call = (w, action, data) => JSON.parse(c.doPost({postData:{length:9, contents:JSON.stringify({action, token:tok[w], data})}}));
const ok = (w, a, d) => { const r = call(w, a, d); A.equal(r.ok, true, a + ' ' + r.error); return r.result; };
const no = (w, a, d, e) => A.deepEqual(call(w, a, d), {ok:false, error:e});
const baru = (x = {}) => { c.TIRUAN.cache && Object.keys(c.TIRUAN.cache).filter(k => /^(had|kadar)/.test(k)).forEach(k => delete c.TIRUAN.cache[k]); return ok('p', 'cipta', {jenis:'Kecemasan', lokasi:'Reban A', kategori:'Elektrik', tajuk:'Kipas mati', keterangan:'', ...x}); };
const T = n => ok('b', 'data').tiket.find(t => t.no === n), v = n => ({no:n, versi:T(n).versi});

const kutip = () => { c.hantarWhatsApp(); return c.TIRUAN.wa.splice(0); };
test('aliran biasa: agih, mula, siap dengan alat ganti, bos sahkan', () => {
  const n = baru(); A.match(n, /^SEL-20\d\d-0001$/);
  no('s1', 'mula', v(n), 'FORBIDDEN'); no('s1', 'agih', {...v(n), staf:'S1'}, 'FORBIDDEN');
  ok('b', 'agih', {...v(n), staf:'S1'}); ok('s1', 'mula', v(n));
  no('s1', 'siap', {...v(n), catatan:'Tukar kapasitor'}, 'PHOTO');
  ok('s1', 'siap', {...v(n), catatan:'Tukar kapasitor', gambar:G, alat:[{nama:'Kapasitor', kuantiti:2, harga:12.35}]});
  A.equal(T(n).status, 'Menunggu pengesahan'); A.equal(T(n).kosAlat, 24.7);
  no('s1', 'sahkan', v(n), 'FORBIDDEN');
  ok('b', 'pulang', {...v(n), sebab:'Masih bising'}); A.equal(T(n).status, 'Dalam tindakan');
  ok('s1', 'siap', {...v(n), catatan:'Ketatkan skru', alat:[{nama:'Skru', kuantiti:1, harga:1}]}); A.equal(T(n).kosAlat, 25.7);
  ok('b', 'sahkan', v(n)); A.equal(T(n).status, 'Selesai');
  no('b', 'batal', {...v(n), sebab:'tersilap'}, 'STATE');
});
test('aliran kontraktor: sebut harga, lulus, kos sebenar', () => {
  const n = baru(); ok('b', 'agih', {...v(n), staf:'S1'}); ok('s1', 'mula', v(n));
  ok('s1', 'kontraktor', {...v(n), sebab:'Perlu kren'}); 
  ok('s1', 'sebutharga', {...v(n), kontraktor:'Syarikat A', telefon:'0123', jumlah:900}); ok('b', 'sebutharga', {...v(n), kontraktor:'Syarikat B', jumlah:800});
  const h = T(n).harga; A.equal(h[0].telefon, '0123');
  no('s1', 'lulus', {...v(n), id:h[1].id}, 'FORBIDDEN'); ok('b', 'lulus', {...v(n), id:h[1].id});
  A.deepEqual(T(n).harga.map(x => x.status), ['TIDAK DIPILIH','LULUS']); A.equal(T(n).kosLulus, 800);
  no('s1', 'siap', {...v(n), catatan:'Siap semua', gambar:G}, 'INPUT');
  ok('s1', 'siap', {...v(n), catatan:'Siap semua', gambar:G, kosKontraktor:850, invois:'INV1'});
  ok('b', 'pulang', {...v(n), sebab:'Belum kemas'}); A.equal(T(n).status, 'Kerja kontraktor');
});
test('kontraktor ditolak kembali kepada staf', () => {
  const n = baru(); ok('b', 'agih', {...v(n), staf:'S1'}); ok('s1', 'mula', v(n)); ok('s1', 'kontraktor', {...v(n), sebab:'Perlu kren'});
  ok('s1', 'sebutharga', {...v(n), kontraktor:'Syarikat A', jumlah:9}); ok('b', 'tolak', {...v(n), sebab:'Cuba dahulu'});
  A.equal(T(n).status, 'Dalam tindakan'); A.equal(T(n).harga[0].status, 'DITOLAK');
});
test('staf tanpa e-mel: bos boleh isi bagi pihak, staf lain tidak', () => {
  const n = baru(); ok('b', 'agih', {...v(n), staf:'S2'}); no('s1', 'mula', v(n), 'FORBIDDEN'); ok('b', 'mula', v(n));
  const m = baru(); ok('b', 'agih', {...v(m), staf:'S1'}); no('b', 'mula', v(m), 'FORBIDDEN');
});
test('admin boleh guna semua fungsi, dengan atau tanpa titik dalam e-mel', () => {
  const n = baru(); no('a', 'mula', v(n), 'FORBIDDEN');
  ok('a', 'agih', {...v(n), staf:'S1'}); no('b', 'mula', v(n), 'FORBIDDEN'); ok('a', 'mula', v(n));
  ok('a', 'siap', {...v(n), catatan:'Tukar kapasitor', gambar:G}); ok('a', 'sahkan', v(n)); A.equal(T(n).status, 'Selesai');
});
test('pelapor hanya nampak tiket sendiri, tanpa kos atau nota', () => {
  const n = baru({gambar:G}); ok('b', 'agih', {...v(n), staf:'G'}); ok('g', 'mula', v(n)); ok('g', 'kontraktor', {...v(n), sebab:'Rahsia harga'});
  A.equal(ok('q', 'data').tiket.length, 0); no('q', 'gambar', {no:n}, 'FORBIDDEN');
  const d = ok('p', 'data'); A.equal(d.tiket.length, 1); A.doesNotMatch(JSON.stringify(d), /Rahsia|kosLulus|@/); A.deepEqual(d.pasukan, []); A.equal(ok('p', 'gambar', {no:n}).mime, 'image/jpeg');
});
test('sesi, versi lapuk, input dan had', () => {
  no('x', 'data', {}, 'SESSION'); no('zzz', 'data', {}, 'SESSION'); no('b', '__proto__', {}, 'REQUEST'); no('b', 'toString', {}, 'REQUEST');
  const n = baru(), lama = v(n); ok('b', 'agih', {...lama, staf:'S1'}); no('b', 'agih', {...lama, staf:'G'}, 'CONFLICT'); no('b', 'agih', {...v(n), staf:'X'}, 'INPUT');
  no('p', 'cipta', {jenis:'Kecemasan', lokasi:'Reban A', kategori:'Elektrik', tajuk:'Kipas mati'}, 'RATE');
  no('q', 'cipta', {jenis:'Kecemasan', lokasi:'Lama', kategori:'Elektrik', tajuk:'Kipas mati'}, 'INPUT');
  no('q', 'cipta', {jenis:'Berjadual', lokasi:'Reban A', kategori:'Elektrik', tajuk:'Kipas mati'}, 'INPUT');
});
test('jadual: buka tiket sekali, sambung selepas disahkan', () => {
  const hari = vm.runInContext('hari_(new Date())', c);
  ok('b', 'jadual', {kerja:'Uji genset', lokasi:'Reban A', kategori:'Elektrik', kekerapan:'w1', tarikh:hari, staf:'S1'}); c.jadualHarian();
  let d = ok('b', 'data'); A.equal(d.tiket.length, 1); const n = d.tiket[0].no;
  ok('s1', 'mula', v(n)); ok('s1', 'siap', {...v(n), catatan:'Genset baik', gambar:G}); ok('b', 'sahkan', v(n)); c.jadualHarian();
  d = ok('b', 'data'); A.equal(d.tiket.length, 1); A.ok(d.jadual[0].tarikh > hari);
  const f = (a, b) => vm.runInContext(`tambahTempoh_('${a}','${b}')`, c);
  A.equal(f('2027-01-31', 'm1'), '2027-02-28'); A.equal(f('2026-12-31', 'w1'), '2027-01-07'); A.equal(f('2028-02-29', 'm12'), '2029-02-28');
  ok('b', 'jadualPadam', {id:d.jadual[0].id}); A.equal(ok('b', 'data').jadual.length, 0);
});
test('teks pengguna ditulis sebagai teks, bukan formula', () => A.equal(vm.runInContext("sel_('=IMPORTXML(1)')", c), "'=IMPORTXML(1)"));
test('tambah lokasi: pentadbir ICT sahaja, terus boleh dipakai', () => {
  const l = {nama:'  Surau   ITU ', kumpulan:'Bangunan'};
  for (const w of ['b','s1','p']) no(w, 'lokasi', l, 'FORBIDDEN');
  A.equal(ok('a', 'lokasi', l), 'Surau ITU'); no('a', 'lokasi', {...l, nama:'surau itu'}, 'ADA');
  no('a', 'lokasi', {nama:'Stor', kumpulan:'Lain'}, 'INPUT'); no('a', 'lokasi', {nama:'  a ', kumpulan:'Reban'}, 'INPUT');
  A.ok(ok('p', 'data').lokasi.some(x => x.nama === 'Surau ITU' && x.kumpulan === 'Bangunan')); A.match(baru({lokasi:'Surau ITU'}), /^SEL-/);
  A.equal(ok('a', 'lokasi', {nama:'lama', kumpulan:'Reban'}), 'Lama'); A.equal(ok('a', 'data').lokasi.filter(x => x.nama === 'Lama').length, 1);
});
test('pantau: nampak semua, semua tindakan menulis ditolak', () => {
  const n = baru({gambar:G}); ok('b', 'agih', {...v(n), staf:'S2'});
  const d = ok('d', 'data'); A.equal(d.tiket.length, 1); A.equal(d.tiket[0].kosAlat, 0); A.ok(d.pasukan.length); A.equal(ok('d', 'gambar', {no:n}).mime, 'image/jpeg');
  const semua = Object.keys(vm.runInContext('TINDAKAN_', c)).filter(a => a !== 'data' && a !== 'gambar'); A.ok(semua.length > 12);
  const gambaran = () => JSON.stringify({...c.TIRUAN.db.s, AUDIT:0}), sebelum = gambaran(); for (const a of semua) no('d', a, {...v(n), staf:'S1', sebab:'cuba ubah', catatan:'cuba ubah', nama:'Stor', kumpulan:'Bangunan'}, 'FORBIDDEN');
  A.equal(gambaran(), sebelum); A.equal(audit().length, semua.length);
});
test('log masuk: hanya pasukan dan pelapor aktif diterima', () => {
  const id = e => c.identiti_(e); A.equal(id('lapor@gmail.com').peranan, 'PELAPOR'); A.equal(id('LAPOR@gmail.com').nama, 'Pelapor');
  A.equal(id('belum@gmail.com'), null); A.equal(id('orang.luar@gmail.com'), null); A.equal(id('x@gmail.com'), null); A.equal(id(''), null);
});
const audit = () => c.TIRUAN.db.s.AUDIT.slice(1).map(r => r[2]);
test('had kadar: pelapor 8 tiket sejam, 60 permintaan seminit setiap pengguna', () => {
  const kira = f => { let n = 0; while (n < 200 && f().ok) n++; return n; }, buang = () => Object.keys(c.TIRUAN.cache).filter(k => k.startsWith('had')).forEach(k => delete c.TIRUAN.cache[k]);
  A.equal(kira(() => { buang(); return call('p', 'cipta', {jenis:'Aduan biasa', lokasi:'Reban A', kategori:'Elektrik', tajuk:'Kipas mati'}); }), 8);
  A.ok(kira(() => call('q', 'data', {})) <= 120); no('q', 'data', {}, 'RATE'); ok('b', 'data');
});
test('audit: penolakan, jadual dan lokasi direkod', () => {
  no('s1', 'agih', {no:'SEL-X', versi:1, staf:'S1'}, 'FORBIDDEN'); ok('a', 'lokasi', {nama:'Surau', kumpulan:'Bangunan'});
  ok('b', 'jadual', {kerja:'Servis', lokasi:'Reban A', kategori:'Elektrik', kekerapan:'m1', tarikh:'2099-01-01', staf:'S1'}); ok('b', 'jadualPadam', {id:ok('b', 'data').jadual[0].id});
  A.deepEqual(audit(), ['Ditolak: agih','Lokasi ditambah','Jadual ditambah','Jadual dipadam']);
});
test('gambar: fail luar folder dan data bukan JPEG ditolak', () => {
  const n = baru({gambar:G}), f = c.TIRUAN.db.s.TIKET[1][21]; A.equal(ok('p', 'gambar', {no:n}).mime, 'image/jpeg'); no('q', 'gambar', {no:n}, 'FORBIDDEN');
  c.TIRUAN.files[f].luar = true; no('b', 'gambar', {no:n}, 'INPUT');
  for (const base64 of ['/9j/<script>', 'PHN2Zz4=', 5]) { Object.keys(c.TIRUAN.cache).filter(k => k.startsWith('had')).forEach(k => delete c.TIRUAN.cache[k]); no('q', 'cipta', {jenis:'Aduan biasa', lokasi:'Reban A', kategori:'Elektrik', tajuk:'Kipas mati', gambar:{mime:'image/jpeg', base64}}, 'PHOTO'); }
});
test('data bukan objek dan aksara tersembunyi', () => {
  for (const d of ['x', [1], 7]) no('b', 'data', d, 'REQUEST');
  const n = baru({tajuk:'Kipas \u202emati\u0000 lagi', keterangan:'=HYPERLINK("x")\nbaris dua'}); A.equal(T(n).tajuk, 'Kipas mati lagi'); A.equal(T(n).keterangan, '=HYPERLINK("x")\nbaris dua');
});
test('CSP hanya benarkan URL backend sendiri dan pelayan cuaca, tanpa token kepada pelayan cuaca', () => {
  const api = /API:'([^']+)'/.exec(src('config.js'))[1]; A.ok(src('index.html').includes(`connect-src 'self' ${api} https://script.googleusercontent.com https://api.open-meteo.com https://api.rainviewer.com https://tilecache.rainviewer.com;`));
  // Semua panggilan cuaca melalui ambil(), yang tidak membawa token, kuki atau alamat laman.
  const app = src('app.js'); A.match(app, /ambil = u => fetch\(u, \{credentials:'omit', referrerPolicy:'no-referrer', signal/); A.equal(app.split('fetch(').length - 1, 2);
});
test('WhatsApp: hanya bos dan staf yang perlu bertindak, kegagalan tidak menghalang tiket', () => {
  const P = c.TIRUAN.db.s.PASUKAN, W = c.TIRUAN.wa, ke = () => kutip().map(w => [w.payload.target, w.payload.message.split('\n')[0]]);
  P[1][5] = '012-345 6789'; P[2][5] = 198765432; P[7][5] = '0111111111';
  baru(); A.deepEqual(ke(), []);
  c.TIRUAN.props.FONNTE_TOKEN = 't'; const n = baru(); A.equal(W.length, 0); c.hantarWhatsApp(); A.equal(W[0].headers.Authorization, 't'); A.doesNotMatch(W[0].payload.message, /@/);
  A.deepEqual(ke(), [['60123456789', '🚨 *KECEMASAN*']]);
  ok('b', 'agih', {...v(n), staf:'S1'}); ok('s1', 'mula', v(n)); ok('s1', 'siap', {...v(n), catatan:'Tukar kapasitor', gambar:G}); ok('b', 'pulang', {...v(n), sebab:'Masih bising'});
  A.deepEqual(ke().map(x => x[0]), ['60198765432', '60123456789', '60198765432']);
  c.TIRUAN.rosak = true; const m = baru(); ok('b', 'agih', {...v(m), staf:'S1'}); A.equal(T(m).staf || 'S1', 'S1');
  for (const [a, b] of [['0123456789','60123456789'], ['+60 11-1234 5678','601112345678'], [123456789,'60123456789'], ['06-2345678',''], ['',''], ['abc','']]) A.equal(c.telefon_(a), b);
  A.ok(!JSON.stringify(ok('b', 'data')).includes('123456789'));
});
test('WhatsApp: tugasan baharu dimaklumkan kepada semua staf dan pentadbir ICT, arahan hanya kepada yang ditugaskan', () => {
  const P = c.TIRUAN.db.s.PASUKAN, W = c.TIRUAN.wa; c.TIRUAN.props.FONNTE_TOKEN = 't';
  const no = {BOS:'0120000001', STAF:'0120000002', GANTI:'0120000004', ADMIN:'0120000005', PANTAU:'0120000006'}; P.slice(1).forEach(r => { r[5] = no[r[3]]; });
  const s2 = P.find(r => r[0] === 'S2'); s2[5] = '0120000003';
  const n = baru({jenis:'Aduan biasa'}); kutip(); ok('b', 'agih', {...v(n), staf:'S1'});
  const [a, b, ...x] = kutip().map(w => w.payload); A.equal(x.length, 0);
  A.equal(a.target, '60120000002'); A.match(a.message, /^🔧 \*Tugasan baharu untuk anda\*/);
  A.deepEqual(b.target.split(',').sort(), ['60120000003','60120000004','60120000005']);
  A.match(b.message, /^📋 \*Tugasan baharu untuk Satu\*\n[^]*Untuk makluman sahaja\. Satu yang akan buat kerja ini\.\n[^]*👉 Lihat tiket:/); A.doesNotMatch(b.message, /Mula kerja/);
  s2[5] = no.STAF; ok('b', 'agih', {...v(n), staf:'G'}); kutip(); ok('b', 'agih', {...v(n), staf:'S1'}); A.deepEqual(kutip().map(w => w.payload.target.split(',').sort()), [['60120000002'], ['60120000004','60120000005']]);
  A.equal(call('g', 'mula', v(n)).error, 'FORBIDDEN');
});
test('WhatsApp: Fonnte tergendala: tiket siap serta-merta, cuba semula tiga kali, mesej lapuk dibuang', () => {
  const X = c.TIRUAN, baki = () => Object.keys(X.props).filter(k => k.startsWith('WA_')), rehat = () => { delete X.cache.waRehat; };
  Object.keys(X.props).filter(k => k.startsWith('WA_')).forEach(k => delete X.props[k]); rehat();
  X.props.FONNTE_TOKEN = 't'; X.db.s.PASUKAN[1][5] = '0120000001'; X.rosak = true;
  A.match(baru(), /^SEL-/); A.equal(baki().length, 1);
  c.hantarWhatsApp(); A.equal(baki().length, 1); c.hantarWhatsApp(); A.equal(JSON.parse(X.props[baki()[0]]).cuba, 1);
  X.rosak = false; rehat(); A.equal(kutip().length, 1); A.equal(baki().length, 0);
  X.rosak = true; baru(); for (let i = 0; i < 3; i++) { rehat(); c.hantarWhatsApp(); } A.equal(baki().length, 0);
  X.rosak = false; rehat(); baru(); const k = baki()[0]; X.props[k] = JSON.stringify({...JSON.parse(X.props[k]), masa:Date.now() - 73e5}); A.equal(kutip().length, 0); A.equal(baki().length, 0);
});
test('WhatsApp: format mesej, input pelapor dibersihkan, butang yang disebut wujud', () => {
  const P = c.TIRUAN.db.s.PASUKAN, W = c.TIRUAN.wa, m = () => kutip().map(w => w.payload.message)[0], semua = [];
  P[1][5] = '0123456789'; P[2][5] = '0198765432'; P[2][1] = 'STAF CONTOH BIN REKAAN'; c.TIRUAN.props.FONNTE_TOKEN = 't';
  const lihat = () => { const x = m(); semua.push(x); return x; };
  const n = baru({jenis:'Aduan biasa', tajuk:'> *Paip* _bocor_ {name} ~x~'});
  A.match(lihat(), /^🔔 \*Tiket baharu\*\n\*Reban A\*\nPaip bocor name x\n\nPelapor: Pelapor, \d+:\d\d (pagi|tengah hari|petang|malam)\nTiket: SEL-\d{4}-0001\n\n👉 Pilih staf dan tekan \*Agih tugas\*:\nx$/);
  ok('b', 'agih', {...v(n), staf:'S1'}); A.match(lihat(), /^🔧 \*Tugasan baharu untuk anda\*\n[^]*👉 Tekan \*Mula kerja\* bila sampai:/);
  ok('s1', 'mula', v(n)); ok('s1', 'kontraktor', {...v(n), sebab:'Perlu *kren*\nbesar'}); A.match(lihat(), /^👷 [^]*Diminta oleh: Staf Contoh\nSebab: Perlu kren besar\n/);
  ok('b', 'tolak', {...v(n), sebab:'Buat sendiri'}); A.equal(kutip().length, 0);
  ok('s1', 'siap', {...v(n), catatan:'Tukar paip', gambar:G, alat:[{nama:'Paip', kuantiti:1, harga:35}]}); A.match(lihat(), /^✅ [^]*Disiapkan: Staf Contoh\nKos alat ganti: RM 35.00\nTiket/);
  ok('b', 'pulang', {...v(n), sebab:'Masih bocor'}); A.match(lihat(), /^🔁 \*Kerja dipulangkan\*[^]*Sebab: Masih bocor\n/);
  const k = baru(); A.match(lihat(), /^🚨 \*KECEMASAN\*\n/); ok('b', 'agih', {...v(k), staf:'S1'}); A.match(lihat(), /^🚨 \*KECEMASAN: Tugasan baharu untuk anda\*\n/);
  const app = src('app.js'); semua.flatMap(x => [...x.split('👉')[1].matchAll(/\*([^*]+)\*/g)]).forEach(b => A.ok(app.includes('>' + b[1] + '</button>'), b[1]));
  for (const [h, r] of [[16,'12:05 pagi'], [23,'7:05 pagi'], [4,'12:05 tengah hari'], [6,'2:05 petang'], [12,'8:05 malam']]) A.equal(c.waMasa_(new Date(Date.UTC(2026, 0, 1, h, 5))), r);
  A.equal(c.waNama_('PN. NIRMALA DEVI A/P PAMAYA'), 'Pn. Nirmala Devi');
});
test('kalendar: cuti hanya untuk pasukan, baris rosak diabaikan, isiCuti sekali sahaja', () => {
  c.isiCuti(); const n = c.TIRUAN.db.s.CUTI.length; c.isiCuti(); A.equal(c.TIRUAN.db.s.CUTI.length, n);
  A.equal(ok('b', 'data').cuti.length, n - 1); A.equal(ok('s1', 'data').cuti.length, n - 1); A.equal(ok('d', 'data').cuti.length, n - 1);
  const p = ok('p', 'data'); A.deepEqual([p.cuti, p.jadual, p.pasukan], [[], [], []]);
  c.TIRUAN.db.s.CUTI.push(['esok','','Salah','Cuti umum','',true], ['2026-02-02','2026-02-01','Terbalik','Cuti umum','',true], ['2026-02-02','','Jenis lain','Pesta','',true], ['2026-02-02','','Dipadam','Cuti umum','',false], [vm.runInContext("new Date('2026-02-02T16:00:00Z')", c),'','Dari Sheet','cuti umum','',true]);
  const x = ok('b', 'data').cuti; A.equal(x.length, n); A.equal(x[n - 1].dari, '2026-02-03');
  A.ok(x.every(z => !isNaN(Date.parse(z.dari)) && new Date(z.dari + 'T00:00:00Z').toISOString().slice(0, 10) === z.dari));
});
test('kalendar: tambah jadual hanya bos dan pentadbir ICT', () => {
  const j = {kerja:'Cuci tangki', lokasi:'Reban A', kategori:'Elektrik', kekerapan:'m1', tarikh:'2026-12-31', staf:'S1'};
  for (const w of ['s1','g','p','d']) { no(w, 'jadual', j, 'FORBIDDEN'); no(w, 'jadualPadam', {id:'x'}, 'FORBIDDEN'); }
  ok('b', 'jadual', j); ok('a', 'jadual', j);
  for (const t of ['2026-02-30','31/12/2026','2026-12-31<b>','',null]) no('b', 'jadual', {...j, tarikh:t}, 'INPUT');
  no('b', 'jadual', {...j, kekerapan:'w0'}, 'INPUT');
});
test('unit kuarters dan bilik asrama: wajib, disahkan, tiket lama kekal', () => {
  const s = c.TIRUAN.db.s; s.LOKASI.push(['Kuarters Blok A','Bangunan',true], ['Asrama Pelatih SKM Blok F','Bangunan',true], ['Asrama Pegawai','Bangunan',true]);
  const L = ok('p', 'data').lokasi, u = n => L.find(l => l.nama === n).unit;
  A.equal(u('Kuarters Blok A').join(), 'A-1-1,A-1-2,A-2-1,A-2-2,A-3-1,A-3-2,A-4-1,A-4-2,Kawasan umum'); A.equal(u('Asrama Pegawai'), 'bilik'); A.equal(u('Reban A'), null);
  const n = baru({lokasi:'Kuarters Blok A', unit:'A-2-2'}), t = T(n);
  A.deepEqual([t.lokasi, t.unit, t.tempat], ['Kuarters Blok A','A-2-2','Kuarters Blok A, unit A-2-2']); A.equal(s.TIKET[1][3].replace(/^'/, ''), 'Kuarters Blok A, unit A-2-2');
  const b = T(baru({lokasi:'Asrama Pegawai', unit:' 12B '})); A.deepEqual([b.lokasi, b.unit, b.tempat], ['Asrama Pegawai','12B','Asrama Pegawai, bilik 12B']);
  const k = T(baru({lokasi:'Asrama Pelatih SKM Blok F', unit:'Kawasan umum'})); A.deepEqual([k.unit, k.tempat], ['Kawasan umum','Asrama Pelatih SKM Blok F, Kawasan umum']);
  const lama = T(baru()); A.deepEqual([lama.lokasi, lama.unit, lama.tempat], ['Reban A','','Reban A']);
  const salah = x => { Object.keys(c.TIRUAN.cache || {}).filter(k => /^(had|kadar)/.test(k)).forEach(k => delete c.TIRUAN.cache[k]); no('p', 'cipta', {jenis:'Aduan biasa', kategori:'Elektrik', tajuk:'Kipas mati', keterangan:'', ...x}, 'INPUT'); };
  salah({lokasi:'Kuarters Blok A'}); salah({lokasi:'Kuarters Blok A', unit:'B-2-2'}); salah({lokasi:'Kuarters Blok A', unit:'A-5-1'}); salah({lokasi:'Reban A', unit:'A-1-1'}); salah({lokasi:'Asrama Pegawai', unit:'=1+1'}); salah({lokasi:'Asrama Pegawai'});
});
test('jadual boleh ikut unit, dan tiket jadual membawa unit', () => {
  c.TIRUAN.db.s.LOKASI.push(['Kuarters Blok A','Bangunan',true]);
  const j = {kerja:'Servis aircond', lokasi:'Kuarters Blok A', kategori:'Elektrik', kekerapan:'m3', tarikh:'2026-01-01', staf:'S1'};
  no('b', 'jadual', j, 'INPUT'); ok('b', 'jadual', {...j, unit:'A-1-1'}); const d = ok('b', 'data');
  A.equal(d.jadual[0].unit, 'A-1-1'); A.equal(d.jadual[0].lokasi, 'Kuarters Blok A'); A.equal(d.tiket[0].tempat, 'Kuarters Blok A, unit A-1-1');
});
test('gambar: sehingga 5 gambar, lajur sama, tiket lama satu gambar masih dibaca', () => {
  const G2 = {mime:'image/jpeg', base64:'/9j/def'}, G3 = {mime:'image/jpeg', base64:'/9j/ghi'};
  const n = baru({gambar:[G, G2, G3, G, G2]}), ids = c.TIRUAN.db.s.TIKET[1][21];
  A.equal(String(ids).split(',').length, 5); A.equal(T(n).sebelum, 5);
  for (const i of [0, 1, 2, 3, 4]) A.equal(ok('p', 'gambar', {no:n, i}).mime, 'image/jpeg');
  for (const i of [5, -1, 1.5, '1']) no('p', 'gambar', {no:n, i}, 'INPUT');
  Object.keys(c.TIRUAN.cache).filter(k => /^(had|kadar)/.test(k)).forEach(k => delete c.TIRUAN.cache[k]);
  no('q', 'cipta', {jenis:'Aduan biasa', lokasi:'Reban A', kategori:'Elektrik', tajuk:'Kipas mati', gambar:[G, G, G, G, G, G]}, 'PHOTO');
  const lama = baru({gambar:G}); A.equal(T(lama).sebelum, 1); A.equal(ok('p', 'gambar', {no:lama}).mime, 'image/jpeg');
  ok('b', 'agih', {...v(n), staf:'S1'}); ok('s1', 'mula', v(n));
  no('s1', 'siap', {...v(n), catatan:'Siap semua', gambar:[]}, 'PHOTO');
  ok('s1', 'siap', {...v(n), catatan:'Siap semua', gambar:[G, G2]}); A.equal(T(n).selepas, 2);
  A.equal(ok('b', 'gambar', {no:n, jenis:'selepas', i:1}).mime, 'image/jpeg');
});
