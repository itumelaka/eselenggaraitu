# Kerja tinggal

Dikemas kini 25 Disember 2026. Versi semasa: PWA 1.11.2, backend 1.8.1. Tanda `[x]` dan buang baris bila selesai.

## 1. WhatsApp (Fonnte)

Aktif sejak 22 Disember 2026. Makluman tiket baharu dan agihan sudah diuji, dan semua nombor pasukan ada WhatsApp. Yang tinggal:

- [ ] Pastikan staf yang ditugaskan menerima "Tugasan baharu untuk anda" pada agihan seterusnya. Jika nombor bertukar, ubah `TELEFON` dalam `PASUKAN`, kemudian jalankan `semakWhatsApp` dari editor Apps Script (tiada mesej dihantar).
- [ ] Semak pelan Free pada 22 Januari 2027 (tarikh yang tertera dalam Fonnte): adakah kuota 1,000 mesej diperbaharui sendiri?
- Berterusan: telefon ITU perlu hidup dan ada internet. Jika status dalam Fonnte bukan `connect`, sambung semula dengan QR. E-mel kekal sebagai sandaran.

## 2. Ujian dengan pengguna sebenar

Aliran penuh, log masuk dan tiket pelapor sudah diuji oleh pentadbir. Bos sudah log masuk dan agih tiket ujian. Yang belum:

- [ ] Staf log masuk, mula kerja dan hantar bukti siap.
- [ ] Hantar satu tiket sebenar dengan 5 gambar dari telefon (kamera, satu demi satu). Semak 5 fail masuk folder gambar, lajur `GAMBAR_SEBELUM` ada 5 ID dipisah koma, semua gambar terpapar, dan masa hantar munasabah dengan internet ITU. Buang tiket ujian selepas itu.
- [ ] Bos sahkan selesai.
- [ ] Pengarah log masuk dan lihat Ringkasan.
- [ ] Pengarah buka tab Lapor, pilih unit kuarters pada peta dan hantar satu tiket ujian (PWA 1.11.3, backend 1.8.2); padam tiket ujian selepas itu.
- [ ] Bos tambah satu jadual berkala dari Kalendar.
- [ ] Pasang di telefon Android dan iPhone.

## 3. Pembentangan 18 Januari 2027 dan pengumuman

Tiket, sejarah, jadual dan gambar ujian sudah dibuang pada 23 Disember 2026; tiket seterusnya bermula dengan `SEL-<tahun>-0001`. Manual pengguna (20 muka) dan slaid latihan Canva (37 slaid) sudah dikemas kini untuk peta 3D serta pilihan unit dan bilik. Kedua-duanya tertulis versi 1.10.5. Sejak 1.11.0, borang lapor dan Kerja dah siap boleh menerima sehingga 5 gambar (mulai 1.11.2).

- [ ] Bina semula manual PDF (`python3 docs/manual/bina.py`; teks sudah dikemas kini untuk 5 gambar) dan kemas kini slaid Canva: ruang gambar kini "maksimum 5".

- [ ] Sediakan 3 hingga 4 laporan contoh berbeza jenis beberapa hari sebelum pembentangan. Maklumkan bos dan staf dahulu, kerana e-mel dan WhatsApp sebenar akan dihantar. Buang laporan contoh selepas pembentangan.
- [ ] Uji Peta 3D, *Skrin penuh* dan *Auto pusing* pada laptop dan projektor yang akan digunakan. Log masuk semula pada pagi itu (sesi tamat selepas 6 jam).
- [ ] Edarkan [manual pengguna](Manual-eSelenggara-ITU.pdf).

## 4. Peta 3D, cuaca dan unit

Peta 3D sudah dibuka pada iPad dan Chrome Windows. Satu PC Windows hanya memaparkan Papan biasa kerana Chrome di situ mematikan WebGL; cara membaikinya ada dalam [pemasangan](PASANG.md).

- [ ] Semak dengan data sebenar: tiket baharu, van semasa staf mula kerja, dan percikan bila bos sahkan.
- [ ] Semak pada iPhone, Android dan TV (skrin penuh, seret 360 darjah, dua jari).
- [ ] Banding hujan dalam peta dengan keadaan sebenar beberapa kali. Peraturan sekarang (`HAMPIR` = 10 km) disahkan dengan satu petang sahaja; laraskan jika kerap tersasar.
- [ ] Banding paras kolam tadahan selepas hujan lebat. Dalam `kiraCuaca`: `/ 120` (mm untuk penuh) dan `.93` (baki selepas sejam).
- [ ] Hantar satu tiket sebenar dengan unit, dan sahkan unit muncul dalam WhatsApp dan e-mel.
- [ ] Sahkan Makmal Penyelidikan memang dalam Kompleks Makmal.

## 5. Semakan kalendar

- [ ] Cuti ganti dikira mengikut peraturan biasa. Sahkan dengan pekeliling, kemudian betulkan tab `CUTI` jika perlu.
- [ ] Tarikh Hijrah mulai Jun 2027 (1449H) daripada sumber tidak rasmi. Sahkan bila takwim rasmi Melaka keluar.
- [ ] Tambah cuti 2028 bila jadual rasmi keluar.
