/* Data contoh untuk demo dan ujian paparan. Semua nama, kos dan kontraktor rekaan. */
(function (g) {
  const T = g.TIRUAN, H = 36e5, now = Date.now(), G = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkqPpfDwAEKgHUe0kq9wAAAABJRU5ErkJggg==';
  const LOK = g.LOKASI_ITU;
  const s = T.db.s = {}; for (const k in TAB) s[k] = [TAB[k].slice()];
  LOK.forEach(l => s.LOKASI.push([l[0], l[1], true]));
  s.PELAPOR.push(['Pelapor Contoh','pelapor@gmail.com',true]);
  g.KATEGORI_ITU.forEach(k => s.KATEGORI.push([k, true]));
  [['BOS','Bos unit','bos@dvs.gov.my','BOS'], ['S1','Staf 1','s1@gmail.com','STAF'], ['S2','Staf 2','','STAF'], ['G1','Staf 3','g1@gmail.com','GANTI'], ['A1','Pentadbir ICT','ict@gmail.com','ADMIN'], ['P1','Pengarah','pengarah@dvs.gov.my','PANTAU']].forEach(p => s.PASUKAN.push([...p, true]));
  const N = {S1:'Staf 1', S2:'Staf 2', G1:'Staf 3'}; let n = 0;
  const j = [['Uji genset','Bangunan Pentadbiran','Mesin dan peralatan','w1',0,'S1'], ['Cuci kipas dan pelindung','Reban Ayam Pedaging','Pengudaraan dan aircond','m1',1,'S2'], ['Semak talian air dan nipple','Reban Puyuh A','Paip dan air','m1',3,'S1'], ['Gris rantai dan galas mesin','Unit Pemprosesan','Mesin dan peralatan','w2',5,'S2'], ['Servis aircond','Makmal Penyelidikan','Pengudaraan dan aircond','m3',12,'S1']];
  j.forEach((x, i) => s.JADUAL.push(['J' + i, x[0], x[1], x[2], x[3], hari_(new Date(now + x[4] * 24 * H)), x[5], true]));
  // jam lalu, jenis, lokasi, kategori, tajuk, keterangan, staf, status, alat, kontraktor
  const R = [
    [620,'Berjadual','Bangunan Pentadbiran','Mesin dan peralatan','Uji genset','','S1','Selesai',[]],
    [450,'Berjadual','Reban Ayam Pedaging','Pengudaraan dan aircond','Cuci kipas dan pelindung','','S2','Selesai',[]],
    [500,'Aduan biasa','Dewan Makan','Paip dan air','Sinki dapur tersumbat','Air bertakung di sinki kedua.','S2','Selesai',[['Perangkap paip',1,18.5]]],
    [410,'Kecemasan','Reban Ayam Penelur','Pengudaraan dan aircond','Dua kipas mati serentak','Suhu dalam reban naik.','S1','Selesai',[['Kontaktor',2,46],['Wayar 2.5mm',10,3.2]]],
    [330,'Aduan biasa','Unit Penetasan','Elektrik','Papan suis utama berbau hangus','Terletak di belakang mesin penetasan.','S1','Selesai',[],['Kontraktor Contoh A',1850,1920]],
    [210,'Aduan biasa','Asrama Pegawai','Elektrik','Lampu koridor berkelip','','S2','Selesai',[['Tiub LED',2,14.9]]],
    [96,'Aduan biasa','Reban Puyuh B','Struktur dan bumbung','Bumbung bocor di hujung reban','Air masuk bila hujan lebat.','S2','Perlu kontraktor',[],['Kontraktor Contoh B',2400]],
    [50,'Aduan biasa','Bilik Kuliah Merak','Pengudaraan dan aircond','Aircond tidak sejuk','','S1','Menunggu pengesahan',[['Kapasitor 35uF',1,38]]],
    [26,'Aduan biasa','Reban Ayam Kampung C','Paip dan air','Nipple minuman bocor','Lantai basah di baris tengah.','S1','Dalam tindakan',[]],
    [20,'Aduan biasa','Pos Guard','Elektrik','Palang automatik tidak naik','','','Baharu',[]],
    [1.6,'Kecemasan','Unit Pemprosesan','Elektrik','Bilik sejuk trip berulang kali','Suhu bilik sejuk mula naik.','G1','Dalam tindakan',[]],
    [.3,'Kecemasan','Reban Ayam Pedaging','Pengudaraan dan aircond','Kipas ekzos utama berhenti','Ayam mula tercungap. Kipas sandaran sahaja berjalan.','','Baharu',[]]];
  const y = hari_(new Date()).slice(0, 4);
  R.forEach(([h, jenis, lok, kat, tajuk, ket, st, status, alat, luar]) => {
    const no = 'SEL-' + y + '-' + String(++n).padStart(4, '0'), at = now - h * H, L = (k, o, a, c) => s.SEJARAH.push([no, new Date(at + k * H), o, a, c || '']);
    const kos = alat.reduce((x, a) => x + a[1] * a[2], 0), siap = status === 'Selesai' || status === 'Menunggu pengesahan';
    const jd = jenis === 'Berjadual'; L(0, jd ? 'Sistem' : 'Pelapor Contoh', jd ? 'Tiket dibuka daripada jadual' : 'Tiket dihantar'); if (st) L(h * .05, 'Bos unit', 'Diagih kepada ' + N[st]); if (status !== 'Baharu') L(h * .1, N[st], 'Kerja dimulakan');
    if (luar) { L(h * .12, N[st], 'Perlu kontraktor luar', 'Kerja di luar kemampuan alatan unit.'); s.SEBUT_HARGA.push(['H' + n, no, luar[0], '', luar[1], '', luar[2] ? 'LULUS' : 'BAHARU', new Date(at), N[st]]); if (!luar[2]) s.SEBUT_HARGA.push(['I' + n, no, 'Kontraktor Contoh C', '', 2750, 'Termasuk jaminan 6 bulan', 'BAHARU', new Date(at), N[st]]); if (luar[2]) L(h * .14, 'Bos unit', 'Kontraktor diluluskan', luar[0]); }
    if (siap) L(h * .2, N[st], 'Kerja siap, menunggu pengesahan', 'Dibaiki dan diuji, berfungsi semula.'); if (status === 'Selesai') L(h * .22, 'Bos unit', 'Disahkan selesai');
    alat.forEach(a => s.ALAT_GANTI.push([no, a[0], a[1], a[2], Math.round(a[1] * a[2] * 100) / 100, new Date(at), N[st]]));
    const img = siap ? 'c' + n : ''; if (img) T.files[img] = Utilities.newBlob(G, 'image/png');
    s.TIKET.push([no, new Date(at), jenis, lok, kat, tajuk, ket, jd ? 'Jadual' : 'Pelapor Contoh', jd ? '' : 'pelapor@gmail.com', st, status, status !== 'Baharu' ? new Date(at + h * .1 * H) : '', siap ? new Date(at + h * .2 * H) : '', status === 'Selesai' ? new Date(at + h * .22 * H) : '', luar ? 'KONTRAKTOR' : 'DALAMAN', luar && luar[2] ? luar[0] : '', luar && luar[2] ? luar[1] : '', luar && luar[2] ? luar[2] : '', luar && luar[2] ? 'INV-001' : '', kos, '', '', img, 1]);
  });
  isiCuti(); jadualHarian();
  const E = {bos:'bos@dvs.gov.my', admin:'ict@gmail.com', pantau:'pengarah@dvs.gov.my', s1:'s1@gmail.com', g1:'g1@gmail.com', lapor:'pelapor@gmail.com'};
  // Cuaca rekaan untuk demo: hujan lebat, kolam separuh penuh.
  const cuaca = () => { const j = Math.floor(Date.now() / 36e5) * 36e5, T = t => new Date(t + 288e5).toISOString().slice(0, 16); return [{current:{interval:900, temperature_2m:25.6, precipitation:2.6, weather_code:95, cloud_cover:100, wind_speed_10m:9}, hourly:{time:Array.from({length:30}, (_, i) => T(j - (23 - i) * 36e5)), precipitation:Array.from({length:30}, (_, i) => i > 13 && i < 27 ? 7 : .1)}}, Array.from({length:13}, (_, i) => ({masa:Date.now() - (12 - i) * 6e5 - 3e5, mm:i > 5 ? 14 : 0, dekat:.3, jarak:0}))]; };
  g.DEMO = {cuaca, tanpaCetak:true, siapa:'bos', token() { return sesiBaru_(E[this.siapa]); }, async panggil(r) { await new Promise(f => setTimeout(f, 450)); return JSON.parse(doPost({postData:{length:9, contents:JSON.stringify(r)}})); }};
})(window);
