# Kerja tinggal

Dikemas kini 23 Disember 2026. Versi semasa: PWA 1.8.0, backend 1.6.2. Tanda `[x]` dan buang baris bila selesai.

## 1. WhatsApp (Fonnte)

Aktif sejak 22 Disember 2026. Mesej ujian ke nombor pentadbir sudah sampai. Yang tinggal:

- [x] WhatsApp tiket baharu kepada bos: dihantar dan diterima.
- [x] Selepas agihan, versi makluman dihantar kepada staf lain dan Pentadbir ICT.
- [x] Nombor staf S1 dibetulkan. `semakWhatsApp` mengesahkan semua nombor pasukan ada WhatsApp.
- [ ] Pastikan staf yang ditugaskan menerima "Tugasan baharu untuk anda" pada agihan seterusnya. Jika nombor bertukar, ubah `TELEFON` dalam `PASUKAN`, kemudian jalankan `semakWhatsApp` dari editor Apps Script (tiada mesej dihantar).
- [ ] Semak pelan Free pada 22 Januari 2027 (tarikh yang tertera dalam Fonnte): adakah kuota 1,000 mesej diperbaharui sendiri?
- Berterusan: telefon ITU perlu hidup dan ada internet. Jika status dalam Fonnte bukan `connect`, sambung semula dengan QR. E-mel kekal sebagai sandaran.

## 2. Ujian dengan pengguna sebenar

Aliran penuh sudah diuji oleh pentadbir. Log masuk dan tiket pelapor juga sudah diuji. Yang belum:

- [ ] Bos log masuk dan agih tiket ujian `SEL-2026-0002` ([UJIAN] Aircond tidak sejuk).
- [ ] Staf log masuk, mula kerja dan hantar bukti siap.
- [ ] Bos sahkan selesai.
- [ ] Pengarah log masuk dan lihat Ringkasan.
- [ ] Bos tambah satu jadual berkala dari Kalendar.
- [ ] Pasang di telefon Android dan iPhone.

## 3. Sebelum pengumuman

- [ ] Buang tiket ujian `SEL-2026-0001`, `SEL-2026-0002`, `SEL-2026-0003` dan `SEL-2026-0004`: barisnya dalam `TIKET`, `SEJARAH`, `ALAT_GANTI` dan `SEBUT_HARGA`, serta gambarnya dalam folder Drive. Tarikh 0003 dan 0004 diubah terus dalam Sheet untuk contoh warna, jadi tidak sama dengan `SEJARAH`.
- [ ] Buang jadual ujian "[UJIAN] Uji genset" (31 Disember 2026, id `e7a80681fed9`) dalam `JADUAL` **sebelum 31 Disember 2026**. Jika tidak, trigger harian akan membuka tiket dan menghantar WhatsApp.
- [ ] Edarkan [manual pengguna](Manual-eSelenggara-ITU.pdf).

## 4. Peta 3D langsung (1.8.0)

- [ ] Semak dengan data sebenar: tiket baharu, van semasa staf mula kerja, dan percikan bila bos sahkan.
- [ ] Semak pada iPhone, Android dan TV (skrin penuh).
- [ ] Sahkan nombor 11 dan 14 pada pelan: 14 dianggap Reban Puyuh A, 11 Reban Puyuh C.
- [ ] Beri kedudukan Unit Kuarantin. Sementara ini tiketnya keluar di bawah peta. Makmal Penyelidikan dianggap dalam Kompleks Makmal.
- [ ] Daftarkan bangunan yang belum ada dalam `LOKASI` (kuarters, asrama, surau, stor, genset): tekan bangunan, kemudian *Daftarkan sebagai lokasi* (ADMIN).
- [ ] Pilih bangunan dahulu, kemudian unit atau bilik (borang, backend dan Sheet). Tiket lama mesti kekal.
- [ ] Kemas kini manual PDF: gambar Papan dan butang *Peta 3D / Papan*.

## 5. Semakan kalendar

- [ ] Cuti ganti dikira mengikut peraturan biasa. Sahkan dengan pekeliling, kemudian betulkan tab `CUTI` jika perlu.
- [ ] Tarikh Hijrah mulai Jun 2027 (1449H) daripada sumber tidak rasmi. Sahkan bila takwim rasmi Melaka keluar.
- [ ] Tambah cuti 2028 bila jadual rasmi keluar.
