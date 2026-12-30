/* eSelenggara ITU: backend Google Apps Script.
 * Tetapan (ID Sheet, Client ID, URL portal) ada dalam Tetapan.gs, yang tidak disimpan dalam repo.
 * Rahsia (GOOGLE_CLIENT_SECRET, FONNTE_TOKEN) ada dalam Script Properties. */
const VERSI_API = '1.8.2';
const ST = {BAHARU:'Baharu', TINDAKAN:'Dalam tindakan', PERLU:'Perlu kontraktor', KONTRAKTOR:'Kerja kontraktor', SEMAK:'Menunggu pengesahan', SELESAI:'Selesai', BATAL:'Batal'};
const JENIS = ['Kecemasan','Aduan biasa','Berjadual'];
const KUMPULAN = ['Bangunan','Reban','Unit ladang'];
const KEKERAPAN = ['w1','w2','m1','m3','m6','m12'];
const TAB = {
  TIKET:['NO','DICIPTA','JENIS','LOKASI','KATEGORI','TAJUK','KETERANGAN','PELAPOR','PELAPOR_EMEL','STAF','STATUS','MULA','SIAP','DISAHKAN','JALAN','KONTRAKTOR','KOS_LULUS','KOS_KONTRAKTOR','NO_INVOIS','KOS_ALAT','JADUAL_ID','GAMBAR_SEBELUM','GAMBAR_SELEPAS','VERSI'],
  SEJARAH:['NO','MASA','OLEH','TINDAKAN','CATATAN'],
  ALAT_GANTI:['NO','NAMA','KUANTITI','HARGA_SEUNIT','JUMLAH','MASA','OLEH'],
  SEBUT_HARGA:['ID','NO','KONTRAKTOR','TELEFON','JUMLAH','CATATAN','STATUS','MASA','OLEH'],
  JADUAL:['ID','KERJA','LOKASI','KATEGORI','KEKERAPAN','TARIKH_SETERUSNYA','STAF','AKTIF'],
  LOKASI:['NAMA','KUMPULAN','AKTIF'],
  KATEGORI:['NAMA','AKTIF'],
  PASUKAN:['ID','NAMA','EMEL','PERANAN','AKTIF','TELEFON'],
  PELAPOR:['NAMA','EMEL','AKTIF'],
  CUTI:['TARIKH','HINGGA','NAMA','JENIS','NOTA','AKTIF'],
  AUDIT:['MASA','EMEL','TINDAKAN','BUTIRAN']
};
const RALAT = ['REQUEST','SESSION','ACCOUNT','CLAIMS','CODE','FORBIDDEN','INPUT','CONFLICT','RATE','PHOTO','STATE','CONFIG','ADA'];

/* Had kadar bagi setiap pengguna: paling banyak max kali dalam tempoh saat yang diberi. */
function had_(nama, u, max, saat) {
  const c = CacheService.getScriptCache(), k = ['kadar', nama, Math.floor(Date.now() / 1000 / saat), hash_(emel_(u.emel))].join(':'), n = +c.get(k) || 0;
  if (n >= max) throw Error('RATE');
  c.put(k, String(n + 1), saat);
}
/* Log keselamatan dalam tab AUDIT. Tindakan pada tiket direkod berasingan dalam SEJARAH. Log tidak boleh menggagalkan kerja pengguna. */
function audit_(emel, apa, butiran) {
  try {
    const s = buku_().getSheetByName('AUDIT');
    tambah_('AUDIT', {MASA:new Date(), EMEL:emel, TINDAKAN:apa, BUTIRAN:typeof butiran === 'string' ? butiran.slice(0, 200) : ''});
    if (s.getLastRow() > 6000) s.deleteRows(2, 1000);
  } catch (e) { console.warn('Audit gagal: ' + apa); }
}

function doGet() { return json_({service:'eSelenggara ITU', version:VERSI_API}); }
function doPost(e) {
  try {
    if (!e || !e.postData || e.postData.length > 7500000) throw Error('REQUEST');
    const r = JSON.parse(e.postData.contents);
    if (!r || typeof r !== 'object' || typeof r.action !== 'string') throw Error('REQUEST');
    return json_({ok:true, result:laksana_(r.action, r.token, r.data || {})});
  } catch (err) {
    if (!RALAT.includes(err.message)) console.error(err.stack || err.message);
    return json_({ok:false, error:RALAT.includes(err.message) ? err.message : 'SERVER'});
  }
}
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

const TINDAKAN_ = {data:data_, cipta:cipta_, agih:agih_, mula:mula_, siap:siap_, kontraktor:kontraktor_, sebutharga:sebutHarga_, lulus:lulus_, tolak:tolak_, sahkan:sahkan_, pulang:pulang_, batal:batal_, jadual:simpanJadual_, jadualPadam:padamJadual_, lokasi:tambahLokasi_, gambar:gambar_};
const BACA_SAHAJA = ['data','gambar','cipta'];  // peranan PANTAU (contoh: Pengarah) lihat semua dan boleh lapor kerosakan, tidak boleh ubah apa-apa lain
function laksana_(action, token, data) {
  if (action === 'login') return login_(data);
  if (action === 'logout') { if (tokenSah_(token)) CacheService.getScriptCache().remove(kunciSesi_(token)); return true; }
  if (!Object.prototype.hasOwnProperty.call(TINDAKAN_, action)) throw Error('REQUEST');
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('REQUEST');
  const u = sesi_(token);
  had_('semua', u, 60, 60);
  try {
    if (u.peranan === 'PANTAU' && !BACA_SAHAJA.includes(action)) throw Error('FORBIDDEN');
    return TINDAKAN_[action](u, data);
  } catch (err) {
    if (err.message === 'FORBIDDEN') audit_(u.emel, 'Ditolak: ' + action, data.no);
    throw err;
  }
}

/* ---------- Jadual data ---------- */
function buku_() { return SpreadsheetApp.openById(SHEET_ID); }
function baca_(nama) {
  const sheet = buku_().getSheetByName(nama), n = sheet.getLastRow() - 1, h = TAB[nama];
  if (n < 1) return [];
  return sheet.getRange(2, 1, n, h.length).getValues().map((r, i) => {
    const o = {_r:i + 2}; h.forEach((k, j) => o[k] = r[j]); return o;
  }).filter(o => o[h[0]] !== '');
}
// Teks pengguna sentiasa ditulis sebagai teks: tidak menjadi formula, tarikh atau nombor.
function sel_(v) { return typeof v === 'string' && v !== '' ? "'" + v : v === undefined || v === null ? '' : v; }
function tambah_(nama, o) { buku_().getSheetByName(nama).appendRow(TAB[nama].map(k => sel_(o[k]))); }
function tulis_(nama, o) { buku_().getSheetByName(nama).getRange(o._r, 1, 1, TAB[nama].length).setValues([TAB[nama].map(k => sel_(o[k]))]); }
function kunci_(fn) {
  const l = LockService.getScriptLock(); l.waitLock(15000);
  try { const r = fn(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); }
}
function teks_(v, min, max) {
  if (v === undefined || v === null) v = '';
  if (typeof v !== 'string') throw Error('INPUT');
  v = v.replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();  // buang aksara kawalan tersembunyi
  if (v.length < min || v.length > max) throw Error('INPUT');
  return v;
}
function wang_(v, max) {
  if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > (max || 10000000)) throw Error('INPUT');
  return Math.round(v * 100) / 100;
}
function aktif_(v) { return v === true || /^(true|ya|yes|1|aktif)$/i.test(String(v).trim()); }
function ms_(v) { return v instanceof Date && isFinite(v.getTime()) ? v.getTime() : null; }
function hari_(v) { return Utilities.formatDate(v, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); }
function hariSah_(s) { const m = /^(20\d\d)-(\d\d)-(\d\d)$/.exec(s); return !!m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3])).toISOString().slice(0, 10) === s; }  // tolak 30 Februari
function tarikh_(v) { return v instanceof Date ? hari_(v) : String(v || ''); }

/* ---------- Identiti ---------- */
function emel_(v) {
  const e = String(v || '').trim().toLowerCase(), m = /^([^@]+)@gmail\.com$/.exec(e);
  return m ? m[1].replace(/\./g, '') + '@gmail.com' : e;  // Gmail mengabaikan titik
}
function pasukan_() { return baca_('PASUKAN').filter(p => aktif_(p.AKTIF)); }
function identiti_(email) {
  const k = emel_(email);
  if (!k) return null;
  const p = pasukan_().filter(x => emel_(x.EMEL) === k);
  if (p.length > 1) return null;
  if (p.length) return {id:p[0].ID, nama:p[0].NAMA, emel:email, peranan:String(p[0].PERANAN).trim().toUpperCase()};
  // Pelapor: hanya nama aktif dalam tab PELAPOR. Akaun lain ditolak.
  const r = baca_('PELAPOR').find(x => aktif_(x.AKTIF) && emel_(x.EMEL) === k);
  return r ? {id:'', nama:r.NAMA, emel:email, peranan:'PELAPOR'} : null;
}
const bos_ = u => u.peranan === 'BOS' || u.peranan === 'ADMIN';
const ahli_ = u => bos_(u) || u.peranan === 'STAF' || u.peranan === 'GANTI';
const lihat_ = u => ahli_(u) || u.peranan === 'PANTAU';
function perluBos_(u) { if (!bos_(u)) throw Error('FORBIDDEN'); }
function hash_(v) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, v)); }
function rawak_() { return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''); }
function tokenSah_(t) { return typeof t === 'string' && /^[a-f0-9]{64}$/.test(t); }
function kunciSesi_(t) { return 'sel:' + hash_(t); }
function sesiBaru_(email) { const t = rawak_(); CacheService.getScriptCache().put(kunciSesi_(t), email, 21600); return t; }
function sesi_(token) {
  const email = tokenSah_(token) && CacheService.getScriptCache().get(kunciSesi_(token)), u = email && identiti_(email);
  if (!u) throw Error('SESSION');
  return u;
}
function login_(d) {
  if (typeof d.code !== 'string' || !d.code || d.code.length > 2048 || !tokenSah_(d.verifier) || !tokenSah_(d.nonce)) throw Error('REQUEST');
  const secret = PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_SECRET');
  if (!secret) throw Error('CONFIG');
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {method:'post', muteHttpExceptions:true, followRedirects:false,
    payload:{code:d.code, client_id:CLIENT_ID, client_secret:secret, redirect_uri:PORTAL_URL, code_verifier:d.verifier, grant_type:'authorization_code'}});
  const out = JSON.parse(res.getContentText());
  if (out.error === 'invalid_grant') throw Error('CODE');
  if (res.getResponseCode() !== 200 || !out.id_token) throw Error('CONFIG');
  // Token diterima terus daripada Google melalui HTTPS, jadi tuntutannya boleh dibaca terus.
  const p = out.id_token.split('.')[1];
  const c = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(p + '='.repeat((4 - p.length % 4) % 4))).getDataAsString());
  if (!['https://accounts.google.com','accounts.google.com'].includes(c.iss) || c.aud !== CLIENT_ID || c.nonce !== d.nonce || !(c.exp > Date.now() / 1000) || c.email_verified !== true) throw Error('CLAIMS');
  const email = String(c.email).toLowerCase();
  if (!identiti_(email)) {
    try { had_('tolak', {emel:email}, 1, 3600); audit_(email, 'Log masuk ditolak: tidak berdaftar'); } catch (e) { /* sudah direkod dalam jam ini */ }
    throw Error('ACCOUNT');
  }
  audit_(email, 'Log masuk');
  return sesiBaru_(email);
}

/* ---------- Bacaan ---------- */
function data_(u) {
  const ahli = lihat_(u), hist = {}, alat = {}, harga = {};
  const isi = (m, k, v) => (m[k] = m[k] || []).push(v);
  baca_('SEJARAH').forEach(h => isi(hist, h.NO, {masa:ms_(h.MASA), oleh:h.OLEH, apa:h.TINDAKAN, nota:h.CATATAN}));
  if (ahli) {
    baca_('ALAT_GANTI').forEach(a => isi(alat, a.NO, {nama:a.NAMA, kuantiti:a.KUANTITI, harga:a.HARGA_SEUNIT, jumlah:a.JUMLAH}));
    baca_('SEBUT_HARGA').forEach(s => isi(harga, s.NO, {id:s.ID, kontraktor:s.KONTRAKTOR, telefon:s.TELEFON, jumlah:s.JUMLAH, nota:s.CATATAN, status:s.STATUS}));
  }
  const semua = baca_('PASUKAN'), nama = {};
  semua.forEach(p => nama[p.ID] = p.NAMA);
  const tiket = baca_('TIKET').filter(t => ahli || emel_(t.PELAPOR_EMEL) === emel_(u.emel)).map(t => {
    const o = {no:t.NO, dicipta:ms_(t.DICIPTA), jenis:t.JENIS, ...pecahLokasi_(t.LOKASI), kategori:t.KATEGORI, tajuk:t.TAJUK, keterangan:t.KETERANGAN, pelapor:t.PELAPOR, saya:Boolean(t.PELAPOR_EMEL) && emel_(t.PELAPOR_EMEL) === emel_(u.emel), staf:t.STAF, namaStaf:nama[t.STAF] || '', status:t.STATUS, mula:ms_(t.MULA), siap:ms_(t.SIAP), disahkan:ms_(t.DISAHKAN), sebelum:bilGambar_(t.GAMBAR_SEBELUM), selepas:bilGambar_(t.GAMBAR_SELEPAS), versi:t.VERSI, sejarah:hist[t.NO] || []};
    // Pelapor nampak perkembangan, bukan kos atau harga kontraktor.
    if (!ahli) { o.sejarah = o.sejarah.map(h => ({masa:h.masa, oleh:h.oleh, apa:h.apa, nota:''})); return o; }
    return Object.assign(o, {jalan:t.JALAN, kontraktor:t.KONTRAKTOR, kosLulus:+t.KOS_LULUS || 0, kosKontraktor:+t.KOS_KONTRAKTOR || 0, invois:t.NO_INVOIS, kosAlat:+t.KOS_ALAT || 0, jadual:t.JADUAL_ID, alat:alat[t.NO] || [], harga:harga[t.NO] || []});
  });
  return {saya:{id:u.id, nama:u.nama, peranan:u.peranan}, tiket,
    lokasi:baca_('LOKASI').filter(l => aktif_(l.AKTIF)).map(l => ({nama:l.NAMA, kumpulan:l.KUMPULAN, unit:unitLokasi_(l.NAMA)})),
    kategori:baca_('KATEGORI').filter(k => aktif_(k.AKTIF)).map(k => k.NAMA),
    pasukan:ahli ? semua.filter(p => aktif_(p.AKTIF) && ['STAF','GANTI'].includes(p.PERANAN)).map(p => ({id:p.ID, nama:p.NAMA, peranan:p.PERANAN, adaEmel:Boolean(p.EMEL)})) : [],
    jadual:ahli ? baca_('JADUAL').filter(j => aktif_(j.AKTIF)).map(j => ({id:j.ID, kerja:j.KERJA, ...pecahLokasi_(j.LOKASI), kategori:j.KATEGORI, kekerapan:j.KEKERAPAN, tarikh:tarikh_(j.TARIKH_SETERUSNYA), staf:j.STAF, namaStaf:nama[j.STAF] || ''})) : [], cuti:ahli ? cuti_() : []};
}
/* Kalendar: cuti umum, cuti sekolah dan awal bulan Hijrah dari tab CUTI. Baris yang tarikhnya salah diabaikan. */
function cuti_() {
  const jenis = {'cuti umum':'umum', 'cuti sekolah':'sekolah', 'bulan hijrah':'hijrah'}, sah = hariSah_;
  return baca_('CUTI').filter(c => aktif_(c.AKTIF)).map(c => ({dari:tarikh_(c.TARIKH).trim(), hingga:tarikh_(c.HINGGA).trim() || tarikh_(c.TARIKH).trim(), nama:String(c.NAMA).slice(0, 90), jenis:jenis[String(c.JENIS).trim().toLowerCase()], nota:String(c.NOTA).slice(0, 200)}))
    .filter(c => c.jenis && c.nama && sah(c.dari) && sah(c.hingga) && c.dari <= c.hingga).slice(0, 500);
}
function gambar_(u, d) {
  const t = baca_('TIKET').find(x => x.NO === d.no);
  if (!t) throw Error('INPUT');
  if (!lihat_(u) && emel_(t.PELAPOR_EMEL) !== emel_(u.emel)) throw Error('FORBIDDEN');
  const i = d.i === undefined ? 0 : d.i;
  if (!Number.isInteger(i) || i < 0 || i >= MAX_GAMBAR) throw Error('INPUT');
  const id = idGambar_(d.jenis === 'selepas' ? t.GAMBAR_SELEPAS : t.GAMBAR_SEBELUM)[i];
  if (!id) throw Error('INPUT');
  // Hanya gambar di dalam folder sistem boleh keluar, walaupun ID dalam Sheet terusik.
  const f = DriveApp.getFileById(id), folder = PropertiesService.getScriptProperties().getProperty('FOLDER_GAMBAR'), induk = f.getParents();
  let sah = false; while (!sah && induk.hasNext()) sah = induk.next().getId() === folder;
  const b = f.getBlob();
  if (!sah || !/^image\/(jpeg|png)$/.test(b.getContentType())) throw Error('INPUT');
  return {mime:b.getContentType(), base64:Utilities.base64Encode(b.getBytes())};
}

/* ---------- Tulisan ---------- */
/* Sehingga 5 gambar setiap kali. ID disimpan dalam lajur yang sama, dipisah koma, jadi tiket lama (satu ID) tidak berubah.
   Pelayar lama yang hantar satu objek masih diterima. */
const MAX_GAMBAR = 5;
function idGambar_(v) { return String(v || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, MAX_GAMBAR); }
function bilGambar_(v) { return idGambar_(v).length; }
function simpanGambar_(g, nama) {
  if (!g || (Array.isArray(g) && !g.length)) return '';
  const senarai = Array.isArray(g) ? g : [g];
  if (senarai.length > MAX_GAMBAR) throw Error('PHOTO');
  senarai.forEach(x => { if (!x || typeof x !== 'object' || x.mime !== 'image/jpeg' || typeof x.base64 !== 'string' || x.base64.length > 1400000 || !/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(x.base64)) throw Error('PHOTO'); });
  const folder = PropertiesService.getScriptProperties().getProperty('FOLDER_GAMBAR');
  if (!folder) throw Error('CONFIG');
  const f = DriveApp.getFolderById(folder);
  return senarai.map((x, i) => f.createFile(Utilities.newBlob(Utilities.base64Decode(x.base64), 'image/jpeg', nama + (senarai.length > 1 ? '-' + (i + 1) : '') + '.jpg')).getId()).join(',');
}
function log_(no, oleh, apa, nota) { tambah_('SEJARAH', {NO:no, MASA:new Date(), OLEH:oleh, TINDAKAN:apa, CATATAN:nota || ''}); }
function noBaharu_() {
  const awal = 'SEL-' + hari_(new Date()).slice(0, 4) + '-';
  const max = baca_('TIKET').reduce((m, t) => String(t.NO).indexOf(awal) === 0 ? Math.max(m, +String(t.NO).slice(awal.length) || 0) : m, 0);
  return awal + String(max + 1).padStart(4, '0');
}
function pilihan_(tab, v) { if (!baca_(tab).some(x => x.NAMA === v && aktif_(x.AKTIF))) throw Error('INPUT'); return v; }
/* Lokasi yang ada unit atau bilik. Unit disimpan sekali dalam LOKASI tiket ("Kuarters Blok A, unit A-2-2"), jadi Sheet, e-mel dan WhatsApp terus tunjuk unit dan tiket lama tidak berubah.
 * Pulangkan senarai unit, 'bilik' (nombor bilik ditaip), atau null. */
const UMUM = 'Kawasan umum';
function unitLokasi_(nama) {
  const m = /^(?:Kuarters|Asrama Pelatih SKM) Blok ([A-F])$/.exec(nama);
  if (m) return [1, 2, 3, 4].reduce((a, t) => a.concat(m[1] + '-' + t + '-1', m[1] + '-' + t + '-2'), []).concat(UMUM);
  return nama === 'Asrama Pegawai' ? 'bilik' : null;
}
function lokasiUnit_(d) {
  const nama = pilihan_('LOKASI', d.lokasi), ada = unitLokasi_(nama);
  let unit = teks_(d.unit, 0, 20).replace(/\s+/g, ' ');
  if (!ada) { if (unit) throw Error('INPUT'); return nama; }
  if (unit.toLowerCase() === UMUM.toLowerCase()) return nama + ', ' + UMUM;
  if (Array.isArray(ada) ? !ada.includes(unit) : !/^[A-Za-z0-9][A-Za-z0-9 \/.-]*$/.test(unit)) throw Error('INPUT');
  return nama + (Array.isArray(ada) ? ', unit ' : ', bilik ') + unit;
}
function pecahLokasi_(v) {
  const s = String(v), i = s.indexOf(', ');
  return i > 0 && unitLokasi_(s.slice(0, i)) ? {lokasi:s.slice(0, i), unit:s.slice(i + 2).replace(/^(unit|bilik) /, ''), tempat:s} : {lokasi:v, unit:'', tempat:v};
}
function stafSah_(id) {
  const p = pasukan_().find(x => x.ID === id && ['STAF','GANTI'].includes(x.PERANAN));
  if (!p) throw Error('INPUT');
  return p;
}
function cipta_(u, d) {
  const o = {JENIS:d.jenis, TAJUK:teks_(d.tajuk, 5, 90), KETERANGAN:teks_(d.keterangan, 0, 1500)};
  if (d.jenis !== 'Kecemasan' && d.jenis !== 'Aduan biasa') throw Error('INPUT');
  had_('cipta', u, ahli_(u) ? 40 : 8, 3600);
  const t = kunci_(() => {
    o.LOKASI = lokasiUnit_(d); o.KATEGORI = pilihan_('KATEGORI', d.kategori);
    const cache = CacheService.getScriptCache(), had = 'had:' + hash_(emel_(u.emel));
    if (cache.get(had)) throw Error('RATE');
    const no = noBaharu_();
    Object.assign(o, {NO:no, DICIPTA:new Date(), PELAPOR:u.nama, PELAPOR_EMEL:u.emel, STATUS:ST.BAHARU, GAMBAR_SEBELUM:simpanGambar_(d.gambar, no + '-sebelum'), VERSI:1});
    tambah_('TIKET', o); log_(no, u.nama, 'Tiket dihantar');
    cache.put(had, '1', 10);
    return o;
  });
  makluman_(t, 'Tiket baharu', emelBos_().concat(u.emel));
  waBos_(t, '🔔', 'Tiket baharu', ['Pelapor: ' + waNama_(t.PELAPOR) + ', ' + waMasa_(t.DICIPTA)], t.JENIS === 'Kecemasan' ? 'Sila agihkan staf sekarang' : 'Pilih staf dan tekan *Agih tugas*');
  return t.NO;
}
/* Satu pintu untuk semua perubahan status: kunci, semak versi, semak status asal, tulis, log. */
function ubah_(u, d, dari, fn) {
  return kunci_(() => {
    const t = baca_('TIKET').find(x => x.NO === d.no);
    if (!t) throw Error('INPUT');
    if (t.VERSI !== d.versi) throw Error('CONFLICT');
    if (!dari.includes(t.STATUS)) throw Error('STATE');
    fn(t);
    t.VERSI++;
    tulis_('TIKET', t);
    return t;
  });
}
// Kerja staf: hanya staf yang ditugaskan. ADMIN boleh mengisi bagi pihak sesiapa, bos hanya bagi staf yang belum ada e-mel.
function perluPetugas_(u, t) {
  if (t.STAF && t.STAF === u.id) return;
  const p = baca_('PASUKAN').find(x => x.ID === t.STAF);
  if (p && (u.peranan === 'ADMIN' || bos_(u) && !p.EMEL)) return;
  throw Error('FORBIDDEN');
}
function agih_(u, d) {
  perluBos_(u);
  const p = stafSah_(d.staf);
  const t = ubah_(u, d, [ST.BAHARU, ST.TINDAKAN, ST.PERLU, ST.KONTRAKTOR], t => {
    if (t.STAF === p.ID) throw Error('INPUT');
    t.STAF = p.ID; log_(t.NO, u.nama, 'Diagih kepada ' + p.NAMA);
  });
  makluman_(t, 'Tugasan untuk ' + p.NAMA, [p.EMEL]);
  waStaf_(t, '🔧', 'Tugasan baharu untuk anda', [], t.STATUS === ST.BAHARU ? 'Tekan *Mula kerja* bila sampai' : 'Buka tiket dan sambung kerja ini');
  waLain_(t, '📋', 'Tugasan baharu untuk ' + waNama_(p.NAMA), ['Untuk makluman sahaja. ' + waNama_(p.NAMA) + ' yang akan buat kerja ini.'], 'Lihat tiket');
  return true;
}
function mula_(u, d) {
  const t = ubah_(u, d, [ST.BAHARU], t => { perluPetugas_(u, t); t.STATUS = ST.TINDAKAN; t.JALAN = 'DALAMAN'; t.MULA = new Date(); log_(t.NO, u.nama, 'Kerja dimulakan'); });
  makluman_(t, 'Kerja dimulakan', [t.PELAPOR_EMEL]);
  return true;
}
function siap_(u, d) {
  const nota = teks_(d.catatan, 5, 800), alat = d.alat || [];
  if (!Array.isArray(alat) || alat.length > 20) throw Error('INPUT');
  const baris = alat.map(a => {
    const k = wang_(a && a.kuantiti, 9999), h = wang_(a.harga);
    if (!k) throw Error('INPUT');
    return {NAMA:teks_(a.nama, 2, 90), KUANTITI:k, HARGA_SEUNIT:h, JUMLAH:Math.round(k * h * 100) / 100};
  });
  const t = ubah_(u, d, [ST.TINDAKAN, ST.KONTRAKTOR], t => {
    perluPetugas_(u, t);
    const luar = t.STATUS === ST.KONTRAKTOR;
    if (luar) { t.KOS_KONTRAKTOR = wang_(d.kosKontraktor); t.NO_INVOIS = teks_(d.invois, 0, 60); }
    const baru = Array.isArray(d.gambar) ? d.gambar.length > 0 : Boolean(d.gambar);
    if (!baru && !t.GAMBAR_SELEPAS) throw Error('PHOTO');
    if (baru) t.GAMBAR_SELEPAS = simpanGambar_(d.gambar, t.NO + '-selepas');
    const kini = new Date();
    baris.forEach(b => tambah_('ALAT_GANTI', Object.assign({NO:t.NO, MASA:kini, OLEH:u.nama}, b)));
    t.KOS_ALAT = Math.round(((+t.KOS_ALAT || 0) + baris.reduce((s, b) => s + b.JUMLAH, 0)) * 100) / 100;
    t.STATUS = ST.SEMAK; t.SIAP = kini;
    log_(t.NO, u.nama, 'Kerja siap, menunggu pengesahan', nota);
  });
  makluman_(t, 'Kerja siap, perlu disahkan', emelBos_());
  waBos_(t, '✅', 'Kerja siap, perlu disahkan', ['Disiapkan: ' + waNama_(namaStaf_(t.STAF))].concat(
    +t.KOS_ALAT ? 'Kos alat ganti: ' + waRM_(t.KOS_ALAT) : [], +t.KOS_KONTRAKTOR ? 'Kos kontraktor: ' + waRM_(t.KOS_KONTRAKTOR) : []), 'Semak gambar dan tekan *Sahkan selesai*');
  return true;
}
function kontraktor_(u, d) {
  const sebab = teks_(d.sebab, 5, 800);
  const t = ubah_(u, d, [ST.TINDAKAN], t => { perluPetugas_(u, t); t.STATUS = ST.PERLU; t.JALAN = 'KONTRAKTOR'; log_(t.NO, u.nama, 'Perlu kontraktor luar', sebab); });
  makluman_(t, 'Perlu kontraktor luar', emelBos_());
  waBos_(t, '👷', 'Perlu kontraktor luar', ['Diminta oleh: ' + waNama_(namaStaf_(t.STAF)), 'Sebab: ' + waTeks_(sebab, 200)], 'Semak sebut harga dan tekan *Luluskan*');
  return true;
}
function sebutHarga_(u, d) {
  const o = {KONTRAKTOR:teks_(d.kontraktor, 3, 90), TELEFON:teks_(d.telefon, 0, 30), JUMLAH:wang_(d.jumlah), CATATAN:teks_(d.catatan, 0, 500)};
  if (!o.JUMLAH) throw Error('INPUT');
  ubah_(u, d, [ST.PERLU], t => {
    if (!bos_(u)) perluPetugas_(u, t);
    tambah_('SEBUT_HARGA', Object.assign({ID:rawak_().slice(0, 12), NO:t.NO, STATUS:'BAHARU', MASA:new Date(), OLEH:u.nama}, o));
    log_(t.NO, u.nama, 'Sebut harga direkod', o.KONTRAKTOR + ', RM ' + o.JUMLAH.toFixed(2));
  });
  return true;
}
function lulus_(u, d) {
  perluBos_(u);
  const t = ubah_(u, d, [ST.PERLU], t => {
    const semua = baca_('SEBUT_HARGA').filter(s => s.NO === t.NO && s.STATUS === 'BAHARU'), s = semua.find(x => x.ID === d.id);
    if (!s) throw Error('INPUT');
    semua.forEach(x => { x.STATUS = x === s ? 'LULUS' : 'TIDAK DIPILIH'; tulis_('SEBUT_HARGA', x); });
    t.STATUS = ST.KONTRAKTOR; t.KONTRAKTOR = s.KONTRAKTOR; t.KOS_LULUS = s.JUMLAH;
    log_(t.NO, u.nama, 'Kontraktor diluluskan', s.KONTRAKTOR + ', RM ' + Number(s.JUMLAH).toFixed(2));
  });
  makluman_(t, 'Kontraktor diluluskan', [emelStaf_(t.STAF), t.PELAPOR_EMEL]);
  return true;
}
function tolak_(u, d) {
  perluBos_(u); const sebab = teks_(d.sebab, 5, 800);
  const t = ubah_(u, d, [ST.PERLU], t => {
    baca_('SEBUT_HARGA').filter(s => s.NO === t.NO && s.STATUS === 'BAHARU').forEach(s => { s.STATUS = 'DITOLAK'; tulis_('SEBUT_HARGA', s); });
    t.STATUS = ST.TINDAKAN; t.JALAN = 'DALAMAN'; log_(t.NO, u.nama, 'Kontraktor tidak diluluskan', sebab);
  });
  makluman_(t, 'Kontraktor tidak diluluskan', [emelStaf_(t.STAF)]);
  return true;
}
function sahkan_(u, d) {
  perluBos_(u); const nota = teks_(d.catatan, 0, 800);
  const t = ubah_(u, d, [ST.SEMAK], t => { t.STATUS = ST.SELESAI; t.DISAHKAN = new Date(); log_(t.NO, u.nama, 'Disahkan selesai', nota); jadualSeterusnya_(t.JADUAL_ID); });
  makluman_(t, 'Tiket selesai', [t.PELAPOR_EMEL, emelStaf_(t.STAF)]);
  return true;
}
function pulang_(u, d) {
  perluBos_(u); const sebab = teks_(d.sebab, 5, 800);
  const t = ubah_(u, d, [ST.SEMAK], t => { t.STATUS = t.JALAN === 'KONTRAKTOR' ? ST.KONTRAKTOR : ST.TINDAKAN; t.SIAP = ''; log_(t.NO, u.nama, 'Dipulangkan untuk dibaiki semula', sebab); });
  makluman_(t, 'Kerja dipulangkan', [emelStaf_(t.STAF)]);
  waStaf_(t, '🔁', 'Kerja dipulangkan', ['Sebab: ' + waTeks_(sebab, 200)], 'Baiki semula, kemudian tekan *Hantar untuk pengesahan*');
  return true;
}
function batal_(u, d) {
  perluBos_(u); const sebab = teks_(d.sebab, 5, 800);
  const t = ubah_(u, d, [ST.BAHARU, ST.TINDAKAN, ST.PERLU, ST.KONTRAKTOR, ST.SEMAK], t => { t.STATUS = ST.BATAL; log_(t.NO, u.nama, 'Tiket dibatalkan', sebab); jadualSeterusnya_(t.JADUAL_ID); });
  makluman_(t, 'Tiket dibatalkan', [t.PELAPOR_EMEL, emelStaf_(t.STAF)]);
  return true;
}

/* ---------- Jadual berkala ---------- */
function tambahTempoh_(hari, kod) {
  const p = hari.split('-').map(Number), n = +kod.slice(1);
  if (kod[0] === 'w') return new Date(Date.UTC(p[0], p[1] - 1, p[2] + 7 * n)).toISOString().slice(0, 10);
  const akhir = new Date(Date.UTC(p[0], p[1] - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(p[0], p[1] - 1 + n, Math.min(p[2], akhir))).toISOString().slice(0, 10);
}
function jadualSeterusnya_(id) {
  if (!id) return;
  const j = baca_('JADUAL').find(x => x.ID === id);
  if (j) { j.TARIKH_SETERUSNYA = tambahTempoh_(hari_(new Date()), j.KEKERAPAN); tulis_('JADUAL', j); }
}
function simpanJadual_(u, d) {
  perluBos_(u);
  const o = {KERJA:teks_(d.kerja, 3, 90), KEKERAPAN:d.kekerapan, TARIKH_SETERUSNYA:d.tarikh, AKTIF:true};
  if (!KEKERAPAN.includes(d.kekerapan) || typeof d.tarikh !== 'string' || !hariSah_(d.tarikh)) throw Error('INPUT');
  o.STAF = stafSah_(d.staf).ID;
  kunci_(() => {
    o.LOKASI = lokasiUnit_(d); o.KATEGORI = pilihan_('KATEGORI', d.kategori);
    if (!d.id) return tambah_('JADUAL', Object.assign({ID:rawak_().slice(0, 12)}, o));
    const j = baca_('JADUAL').find(x => x.ID === d.id);
    if (!j) throw Error('INPUT');
    tulis_('JADUAL', Object.assign(j, o));
  });
  audit_(u.emel, d.id ? 'Jadual diubah' : 'Jadual ditambah', o.KERJA);
  jadualHarian();
  return true;
}
function padamJadual_(u, d) {
  perluBos_(u);
  const kerja = kunci_(() => { const j = baca_('JADUAL').find(x => x.ID === d.id); if (!j) throw Error('INPUT'); j.AKTIF = d.pulih === true; tulis_('JADUAL', j); return j.KERJA; });
  audit_(u.emel, d.pulih === true ? 'Jadual dipulihkan' : 'Jadual dipadam', kerja);
  return true;
}
/* Hanya pentadbir ICT. Nama yang pernah dinyahaktifkan dalam Sheet dihidupkan semula. */
function tambahLokasi_(u, d) {
  if (u.peranan !== 'ADMIN') throw Error('FORBIDDEN');
  const nama = teks_(d.nama, 3, 60).replace(/\s+/g, ' ');
  if (!KUMPULAN.includes(d.kumpulan)) throw Error('INPUT');
  const siap = kunci_(() => {
    const l = baca_('LOKASI').find(x => String(x.NAMA).trim().toLowerCase() === nama.toLowerCase());
    if (l && aktif_(l.AKTIF)) throw Error('ADA');
    if (l) { l.KUMPULAN = d.kumpulan; l.AKTIF = true; tulis_('LOKASI', l); return l.NAMA; }
    tambah_('LOKASI', {NAMA:nama, KUMPULAN:d.kumpulan, AKTIF:true});
    return nama;
  });
  audit_(u.emel, 'Lokasi ditambah', siap);
  return siap;
}
/* Dijalankan setiap pagi oleh trigger: buka tiket bagi kerja yang sudah sampai tarikh. */
function jadualHarian() {
  const baru = kunci_(() => {
    const kini = hari_(new Date()), tiket = baca_('TIKET'), out = [];
    baca_('JADUAL').filter(j => aktif_(j.AKTIF) && tarikh_(j.TARIKH_SETERUSNYA) <= kini).forEach(j => {
      if (tiket.some(t => t.JADUAL_ID === j.ID && t.STATUS !== ST.SELESAI && t.STATUS !== ST.BATAL)) return;
      const t = {NO:noBaharu_(), DICIPTA:new Date(), JENIS:'Berjadual', LOKASI:j.LOKASI, KATEGORI:j.KATEGORI, TAJUK:j.KERJA, PELAPOR:'Jadual', STAF:j.STAF, STATUS:ST.BAHARU, JADUAL_ID:j.ID, VERSI:1};
      tambah_('TIKET', t); log_(t.NO, 'Sistem', 'Tiket dibuka daripada jadual'); out.push(t);
    });
    return out;
  });
  baru.forEach(t => { makluman_(t, 'Kerja berjadual hari ini', [emelStaf_(t.STAF)]); waStaf_(t, '📅', 'Kerja berjadual hari ini', [], 'Tekan *Mula kerja* bila sampai'); });
}

/* ---------- Makluman ---------- */
function emelBos_() { return pasukan_().filter(p => p.PERANAN === 'BOS').map(p => p.EMEL); }
function namaStaf_(id) { const p = pasukan_().find(x => x.ID === id); return p ? p.NAMA : ''; }
function emelStaf_(id) { const p = pasukan_().find(x => x.ID === id); return p ? p.EMEL : ''; }
function makluman_(t, tajuk, kepada) {
  const badan = [tajuk, '', 'Tiket: ' + t.NO, 'Jenis: ' + t.JENIS, 'Lokasi: ' + t.LOKASI, 'Masalah: ' + String(t.TAJUK).replace(/\s+/g, ' '), 'Status: ' + t.STATUS, '', PORTAL_URL].join('\n');
  Array.from(new Set(kepada.map(e => String(e || '').trim().toLowerCase()).filter(e => /^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(e)))).forEach(to => {
    try { MailApp.sendEmail({to, name:'eSelenggara ITU', subject:(t.JENIS === 'Kecemasan' ? '[KECEMASAN] ' : '') + tajuk + ': ' + t.NO, body:badan}); }
    catch (e) { console.warn('E-mel gagal: ' + t.NO); }
  });
}
// WhatsApp untuk perkara yang perlukan tindakan bos atau staf; tugasan baharu juga dimaklumkan kepada semua staf dan pentadbir ICT. Tanpa FONNTE_TOKEN atau nombor telefon, e-mel sahaja dihantar.
function telefon_(v) {
  const n = String(v === undefined || v === null ? '' : v).replace(/\D/g, ''), t = n.startsWith('60') ? n : n.startsWith('0') ? '6' + n : '60' + n;
  return /^601\d{8,9}$/.test(t) ? t : '';
}
// Buang aksara format WhatsApp dan pemboleh ubah Fonnte ({nama}) daripada teks pengguna.
function waTeks_(v, max) { const s = String(v === undefined || v === null ? '' : v).replace(/[*_~`{}]/g, '').replace(/\s+/g, ' ').replace(/^[\s>#-]+/, '').trim(); return s.length > max ? s.slice(0, max - 1) + '…' : s; }
function waNama_(v) { return waTeks_(v, 60).replace(/\s+(bin|binti|a\/[lp])\s.*$/i, '').toLowerCase().replace(/(^|[\s.'@-])([a-z])/g, (_, a, b) => a + b.toUpperCase()); }
function waMasa_(d) { const k = new Date(d.getTime() + 288e5), j = k.getUTCHours(); return (j % 12 || 12) + ':' + String(k.getUTCMinutes()).padStart(2, '0') + (j < 12 ? ' pagi' : j < 14 ? ' tengah hari' : j < 19 ? ' petang' : ' malam'); }
function waRM_(n) { return 'RM ' + (+n || 0).toFixed(2); }
function waBos_(t, tanda, tajuk, butir, arahan) { wa_(pasukan_().filter(p => p.PERANAN === 'BOS'), t, tanda, tajuk, butir, arahan); }
function waStaf_(t, tanda, tajuk, butir, arahan) { wa_(pasukan_().filter(p => p.ID === t.STAF), t, tanda, tajuk, butir, arahan); }
// Makluman kepada staf lain, staf ganti dan pentadbir ICT; staf yang ditugaskan (atau nombor yang sama) tidak dihantar dua kali.
function waLain_(t, tanda, tajuk, butir, arahan) {
  const semua = pasukan_(), p = semua.find(x => x.ID === t.STAF), nombor = p ? telefon_(p.TELEFON) : '';
  wa_(semua.filter(x => ['STAF','GANTI','ADMIN'].includes(x.PERANAN) && x.ID !== t.STAF && telefon_(x.TELEFON) !== nombor), t, tanda, tajuk, butir, arahan);
}
function wa_(orang, t, tanda, tajuk, butir, arahan) {
  try {
    const ke = Array.from(new Set(orang.map(p => telefon_(p.TELEFON)).filter(Boolean)));
    if (!ke.length) return;
    const cemas = t.JENIS === 'Kecemasan';
    const kepala = cemas ? '🚨 *KECEMASAN' + (tajuk === 'Tiket baharu' ? '' : ': ' + tajuk) + '*' : tanda + ' *' + tajuk + '*';
    baris_(ke.join(','), [kepala, '*' + waTeks_(t.LOKASI, 80) + '*', waTeks_(t.TAJUK, 90), ''].concat(butir, 'Tiket: ' + t.NO, '', '👉 ' + arahan + ':', PORTAL_URL.replace(/^https:\/\/|\/$/g, '')).join('\n'), 0, Date.now());
  } catch (e) { console.warn('WhatsApp gagal: ' + t.NO); }
}
/* Mesej dibariskan dahulu, kemudian dihantar oleh trigger setiap minit. Fonnte pernah mengambil masa lebih 60 saat, dan pengguna tidak patut menunggu. */
let waBil = 0;
function baris_(ke, mesej, cuba, masa) {
  const p = PropertiesService.getScriptProperties();
  if (p.getProperty('FONNTE_TOKEN')) p.setProperty('WA_' + masa + '_' + String(waBil++).padStart(3, '0') + '_' + rawak_().slice(0, 6), JSON.stringify({ke, mesej, cuba, masa}));
}
/* Trigger setiap minit. Gagal: rehat 10 minit, cuba paling banyak 3 kali. Mesej yang lebih 2 jam dibuang; e-mel sudah pun dihantar. */
function hantarWhatsApp() {
  const p = PropertiesService.getScriptProperties(), cache = CacheService.getScriptCache(), l = LockService.getUserLock();
  if (cache.get('waRehat') || !l.tryLock(100)) return;
  try {
    for (const k of p.getKeys().filter(x => x.startsWith('WA_')).sort().slice(0, 20)) {
      const m = JSON.parse(p.getProperty(k)); p.deleteProperty(k);
      if (Date.now() - m.masa > 72e5) { console.warn('WhatsApp lapuk dibuang'); continue; }
      let r; try { r = fonnte_(m.ke.split(','), m.mesej); } catch (e) { r = 'Fonnte tidak menjawab'; }
      if (r === 'OK') continue;
      console.warn('WhatsApp gagal: ' + r);
      if (m.cuba < 2) baris_(m.ke, m.mesej, m.cuba + 1, m.masa);
      cache.put('waRehat', '1', 600); return;
    }
  } finally { l.releaseLock(); }
}
/* Pulangkan 'OK', sebab kegagalan, atau '' jika Fonnte belum ditetapkan. */
function fonnte_(ke, mesej) {
  const token = PropertiesService.getScriptProperties().getProperty('FONNTE_TOKEN');
  if (!token) return '';
  const r = JSON.parse(UrlFetchApp.fetch('https://api.fonnte.com/send', {method:'post', headers:{Authorization:token}, muteHttpExceptions:true, payload:{target:ke.join(','), message:mesej, countryCode:'0', preview:'false'}}).getContentText());
  return r.status === true ? 'OK' : String(r.reason || 'tiada sebab').slice(0, 100);
}
/* Jalankan dari editor: hantar satu mesej ujian ke nombor TELEFON Pentadbir ICT dalam tab PASUKAN. */
function ujiWhatsApp() {
  const p = pasukan_().find(x => x.PERANAN === 'ADMIN' && telefon_(x.TELEFON));
  console.log(p ? fonnte_([telefon_(p.TELEFON)], 'Ujian makluman eSelenggara ITU.') || 'FONNTE_TOKEN belum diisi.' : 'Isi TELEFON Pentadbir ICT dalam tab PASUKAN dahulu.');
}
/* Jalankan dari editor: semak nombor TELEFON pasukan ada WhatsApp. Tiada mesej dihantar dan nombor tidak dipaparkan dalam log. */
function semakWhatsApp() {
  const token = PropertiesService.getScriptProperties().getProperty('FONNTE_TOKEN');
  if (!token) return console.log('FONNTE_TOKEN belum diisi.');
  const p = pasukan_().map(x => ({nama:x.NAMA, isi:String(x.TELEFON || '').trim(), n:telefon_(x.TELEFON)})), ke = p.map(x => x.n).filter(Boolean);
  const r = ke.length ? JSON.parse(UrlFetchApp.fetch('https://api.fonnte.com/validate', {method:'post', headers:{Authorization:token}, muteHttpExceptions:true, payload:{target:ke.join(','), countryCode:'0'}}).getContentText()) : {status:true};
  if (r.status !== true) return console.log('Semakan gagal: ' + String(r.reason || 'tiada sebab').slice(0, 100));
  const ada = (r.registered || []).map(String), tiada = (r.not_registered || []).map(String);
  p.forEach(x => console.log(x.nama + ': ' + (!x.isi ? 'nombor kosong' : !x.n ? 'format nombor salah' : ada.includes(x.n) ? 'ada WhatsApp' : tiada.includes(x.n) ? 'TIADA WhatsApp' : 'tidak pasti')));
}

/* ---------- Pemasangan: jalankan SEKALI dari editor ---------- */
function sediakan() {
  const b = buku_();
  Object.keys(TAB).forEach(n => {
    const s = b.getSheetByName(n) || b.insertSheet(n);
    if (s.getLastRow() === 0) s.appendRow(TAB[n]);
    const r = s.getRange(1, 1, 1, TAB[n].length); let h = r.getValues()[0];
    // Lajur baharu di hujung ditambah sendiri; tajuk sedia ada tidak disentuh.
    if (h.every((x, i) => x === TAB[n][i] || (x === '' && h.slice(i).every(y => y === '')))) { r.setValues([TAB[n]]); h = TAB[n]; }
    if (h.join() !== TAB[n].join()) throw Error('Tajuk lajur tab ' + n + ' telah berubah. Betulkan dahulu.');
  });
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('FOLDER_GAMBAR')) p.setProperty('FOLDER_GAMBAR', DriveApp.createFolder('eSelenggara ITU - Gambar').getId());
  ScriptApp.getProjectTriggers().filter(t => ['jadualHarian','hantarWhatsApp'].includes(t.getHandlerFunction())).forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('jadualHarian').timeBased().everyDays(1).atHour(7).inTimezone('Asia/Kuala_Lumpur').create();
  ScriptApp.newTrigger('hantarWhatsApp').timeBased().everyMinutes(1).create();
  console.log('Siap. Baki kuota e-mel hari ini: ' + MailApp.getRemainingDailyQuota() + (p.getProperty('GOOGLE_CLIENT_SECRET') ? '' : '. GOOGLE_CLIENT_SECRET belum diisi.'));
}

/* Jalankan SEKALI selepas `sediakan`: isi tab CUTI yang masih kosong. Selepas itu ubah terus dalam Sheet.
   Cuti umum: jadual rasmi BKPP, JPM (persekutuan dan negeri Melaka). Cuti sekolah: Kalendar Akademik KPM, Kumpulan B.
   Bulan Hijrah: takwim 1447H dan 1448H Jabatan Mufti Melaka; 1449H ikut takwim JAKIM seperti disalin kalendarhijrah.my (semak semula bila takwim Melaka keluar).
   Format: mula|hingga|nama|nota. B = anak bulan, T = tertakluk, G = cuti ganti. */
function isiCuti() {
  if (baca_('CUTI').length) return console.log('Tab CUTI sudah berisi. Tiada perubahan.');
  const nota = {B:'Tertakluk kepada pengisytiharan anak bulan', T:'Tertakluk kepada perubahan', G:'Cuti ganti kerana cuti asal jatuh pada hari Ahad. Sahkan dengan pekeliling semasa.'};
  const data = {'Cuti umum':[
    '2026-01-01||Tahun Baharu',
    '2026-02-17||Tahun Baharu Cina',
    '2026-02-18||Tahun Baharu Cina (hari kedua)',
    '2026-02-20||Hari Pengisytiharan Tarikh Kemerdekaan',
    '2026-03-21||Hari Raya Puasa|B',
    '2026-03-22||Hari Raya Puasa (hari kedua)|B',
    '2026-03-23||Hari Raya Puasa (hari ketiga)|B',
    '2026-05-01||Hari Pekerja',
    '2026-05-27||Hari Raya Qurban|B',
    '2026-05-31||Hari Wesak',
    '2026-06-01||Hari Keputeraan Yang di-Pertuan Agong',
    '2026-06-02||Cuti ganti Hari Wesak|G',
    '2026-06-17||Awal Muharam (Maal Hijrah)',
    '2026-08-24||Hari Jadi Yang di-Pertua Negeri Melaka',
    '2026-08-25||Maulidur Rasul',
    '2026-08-31||Hari Kebangsaan',
    '2026-09-16||Hari Malaysia',
    '2026-11-08||Hari Deepavali|T',
    '2026-11-09||Cuti ganti Hari Deepavali|G',
    '2026-12-25||Hari Krismas',
    '2027-01-01||Tahun Baharu',
    '2027-02-06||Tahun Baharu Cina',
    '2027-02-07||Tahun Baharu Cina (hari kedua)',
    '2027-02-08||Cuti ganti Tahun Baharu Cina|G',
    '2027-02-20||Hari Pengisytiharan Tarikh Kemerdekaan',
    '2027-03-10||Hari Raya Puasa|B',
    '2027-03-11||Hari Raya Puasa (hari kedua)|B',
    '2027-03-12||Hari Raya Puasa (hari ketiga)|B',
    '2027-05-01||Hari Pekerja',
    '2027-05-17||Hari Raya Qurban|B',
    '2027-05-20||Hari Wesak',
    '2027-06-06||Awal Muharam (Maal Hijrah)',
    '2027-06-07||Hari Keputeraan Yang di-Pertuan Agong',
    '2027-06-08||Cuti ganti Awal Muharam|G',
    '2027-08-15||Maulidur Rasul',
    '2027-08-16||Cuti ganti Maulidur Rasul|G',
    '2027-08-24||Hari Jadi Yang di-Pertua Negeri Melaka',
    '2027-08-31||Hari Kebangsaan',
    '2027-09-16||Hari Malaysia',
    '2027-10-28||Hari Deepavali|T',
    '2027-12-25||Hari Krismas'], 'Cuti sekolah':[
    '2026-01-01|2026-01-11|Cuti sebelum sesi 2026 bermula',
    '2026-02-16||Cuti tambahan KPM, Tahun Baharu Cina',
    '2026-02-19|2026-02-20|Cuti tambahan KPM, Tahun Baharu Cina',
    '2026-03-19|2026-03-20|Cuti tambahan KPM, Hari Raya Puasa',
    '2026-03-21|2026-03-29|Cuti penggal 1',
    '2026-05-23|2026-06-07|Cuti pertengahan tahun',
    '2026-08-29|2026-09-06|Cuti penggal 2',
    '2026-11-10||Cuti tambahan KPM, Hari Deepavali',
    '2026-12-05|2026-12-31|Cuti akhir persekolahan',
    '2027-01-01|2027-01-03|Cuti sebelum sesi 2027 bermula',
    '2027-02-05||Cuti tambahan KPM, Tahun Baharu Cina',
    '2027-02-09|2027-02-12|Cuti tambahan KPM, Tahun Baharu Cina',
    '2027-03-06|2027-03-14|Cuti penggal 1',
    '2027-05-18|2027-05-19|Cuti tambahan KPM, Hari Raya Qurban',
    '2027-05-21||Cuti tambahan KPM, Hari Wesak',
    '2027-05-22|2027-06-06|Cuti pertengahan tahun',
    '2027-08-28|2027-09-05|Cuti penggal 2',
    '2027-10-27||Cuti tambahan KPM, Hari Deepavali',
    '2027-10-29||Cuti tambahan KPM, Hari Deepavali',
    '2027-12-04|2027-12-31|Cuti akhir persekolahan'], 'Bulan Hijrah':[
    '2025-12-22||Rejab 1447',
    '2026-01-20||Syaaban 1447',
    '2026-02-19||Ramadan 1447',
    '2026-03-21||Syawal 1447',
    '2026-04-19||Zulkaedah 1447',
    '2026-05-18||Zulhijah 1447',
    '2026-06-17||Muharam 1448',
    '2026-07-16||Safar 1448',
    '2026-08-14||Rabiulawal 1448',
    '2026-09-13||Rabiulakhir 1448',
    '2026-10-12||Jamadilawal 1448',
    '2026-11-11||Jamadilakhir 1448',
    '2026-12-11||Rejab 1448',
    '2027-01-10||Syaaban 1448',
    '2027-02-08||Ramadan 1448|B',
    '2027-03-10||Syawal 1448|B',
    '2027-04-09||Zulkaedah 1448',
    '2027-05-08||Zulhijah 1448|B',
    '2027-06-06||Muharam 1449',
    '2027-07-06||Safar 1449',
    '2027-08-04||Rabiulawal 1449',
    '2027-09-02||Rabiulakhir 1449',
    '2027-10-02||Jamadilawal 1449',
    '2027-10-31||Jamadilakhir 1449',
    '2027-11-30||Rejab 1449',
    '2027-12-29||Syaaban 1449']};
  const baris = Object.keys(data).flatMap(j => data[j].map(x => { const [a, b, n, k] = x.split('|'); return [a, b, n, j, nota[k] || '', true].map(sel_); }));
  buku_().getSheetByName('CUTI').getRange(2, 1, baris.length, TAB.CUTI.length).setValues(baris);
  console.log(baris.length + ' baris cuti diisi.');
}
