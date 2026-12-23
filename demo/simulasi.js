/* Demo sahaja: mainkan satu tiket kecemasan dari mula hingga siap melalui Kod.gs sebenar. */
(() => {
  const E = {lapor:'pelapor@gmail.com', bos:'bos@dvs.gov.my', staf:'s1@gmail.com'};
  const T = window.DEMO, guna = async (siapa, action, data = {}) => { const r = await T.panggil({action, token:sesiBaru_(E[siapa]), data}); if (!r.ok) throw Error(action + ': ' + r.error); return r.result; };
  const foto = () => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d'); x.fillStyle = '#2fb36a'; x.fillRect(0, 0, 640, 480); x.fillStyle = '#fff'; x.font = '700 40px sans-serif'; x.fillText('Gambar contoh', 170, 250); return c.toDataURL('image/jpeg', .8).split(',')[1]; };
  const tunggu = ms => new Promise(f => setTimeout(f, ms));
  T.simulasi = async kata => {
    const L = 'Reban Puyuh A', no = await guna('lapor', 'cipta', {jenis:'Kecemasan', lokasi:L, kategori:'Elektrik', tajuk:'Bekalan elektrik reban terputus', keterangan:'Simulasi demo.'});
    const versi = async () => (await guna('bos', 'data')).tiket.find(t => t.no === no).versi, buat = async (s, a, d = {}) => { await guna(s, a, {no, versi:await versi(), ...d}); await eSelenggara.muat(); };
    await eSelenggara.muat(); kata('1/4 Tiket kecemasan baharu masuk: ' + L); await tunggu(6000);
    await buat('bos', 'agih', {staf:'S1'}); kata('2/4 Bos agih kepada Staf 1'); await tunggu(3500);
    await buat('staf', 'mula'); kata('3/4 Staf 1 bertolak dan mula membaiki'); await tunggu(13000);
    await buat('staf', 'siap', {catatan:'Pemutus litar diganti dan diuji.', alat:[], gambar:{mime:'image/jpeg', base64:foto()}}); await buat('bos', 'sahkan', {catatan:''}); kata('4/4 Siap dan disahkan bos'); await tunggu(6000); kata('');
  };
})();
