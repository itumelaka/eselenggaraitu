# eSelenggara ITU

Tiket dan jadual selenggara untuk Unit Selenggara, Institut Teknologi Unggas.

- **Paparan:** PWA statik di GitHub Pages. Tema clay cerah (satu tema sahaja); merah dan kuning dikhaskan untuk status.
- **Pelayan:** Google Apps Script (`backend/Kod.gs`).
- **Data:** Google Sheets. Gambar disimpan dalam folder Drive persendirian.
- **Log masuk:** Google. Pasukan disemak dalam tab `PASUKAN`; pelapor disemak dalam tab `PELAPOR` (`NAMA`, `EMEL`, `AKTIF`). Akaun yang tiada dalam dua tab itu, atau `AKTIF` bukan TRUE, ditolak.

Laman: https://itumelaka.github.io/eselenggaraitu/ (PWA 1.10.0, backend 1.7.0)

Dokumen: [manual pengguna (PDF)](docs/Manual-eSelenggara-ITU.pdf) · [pemasangan](docs/PASANG.md) · [kerja tinggal](docs/BAKI.md)

Repo ini awam. Jangan simpan nama staf, e-mel, nombor telefon, ID Sheet atau rahsia di sini, termasuk dalam ujian.

## Keselamatan

- Semakan peranan dibuat di pelayan bagi setiap permintaan; nyahaktif dalam Sheet berkuat kuasa serta-merta.
- Had: 60 permintaan seminit setiap pengguna; 8 tiket sejam bagi pelapor, 40 bagi pasukan.
- Tab `AUDIT`: log masuk, akaun ditolak, tindakan ditolak, perubahan jadual dan lokasi. Tindakan tiket ada dalam `SEJARAH`.
- Gambar hanya boleh dibuka melalui sistem, dan hanya fail dalam folder gambar.

## Aliran tiket

1. Pelapor hantar aduan biasa atau kecemasan. Kerja berjadual membuka tiket sendiri.
2. Bos agih kepada staf atau staf ganti.
3. Staf mula kerja, kemudian hantar catatan, gambar dan alat ganti yang digunakan.
4. Bos sahkan selesai, atau pulangkan dengan sebab.

Jika staf tak dapat baiki sendiri: staf nyatakan sebab, sebut harga direkod, bos luluskan satu kontraktor, staf rekod kos sebenar dan invois, kemudian bos sahkan.

Bos boleh mengisi bagi pihak staf yang belum ada e-mel. Pelapor tidak nampak kos atau harga kontraktor.

**Peranan:** `BOS` (agih, lulus, sahkan, jadual), `STAF` dan `GANTI` (buat kerja), `ADMIN` (semua fungsi dan tambah lokasi), `PANTAU` (lihat sahaja, bermula di Ringkasan), pelapor (tiket sendiri sahaja).

**Makluman:** e-mel kepada bos, staf dan pelapor. WhatsApp melalui Fonnte (aktif sejak 22 Disember 2026) untuk perkara yang perlukan tindakan bos atau staf. Tugasan baharu juga dimaklumkan kepada semua staf, staf ganti dan pentadbir ICT, dengan nama staf yang ditugaskan. Mesej dibariskan dan dihantar oleh trigger setiap minit, jadi gangguan Fonnte tidak melambatkan tiket; mesej gagal dicuba 3 kali, kemudian e-mel menjadi sandaran. Telefon ITU perlu kekal hidup dan bersambung; jika terputus, buka Fonnte dan sambung semula dengan QR. E-mel tetap dihantar sebagai sandaran.

**Papan:** peta 3D langsung ialah paparan utama; butang *Papan* menukar kepada papan biasa, dan pilihan diingati pada peranti. Papan biasa juga digunakan jika peranti tiada WebGL. Pergerakan ikut data: bangunan merah ada kecemasan, kuning ada tiket terbuka, pin jatuh bila tiket baharu masuk, van dan pekerja bila status `Dalam tindakan` (biru) atau `Kerja kontraktor` (merah jambu), percikan hijau bila disahkan selesai. Data dimuat semula setiap minit pada halaman Papan dan setiap dua minit pada halaman lain. Siang dan malam ikut jam Malaysia. *Skrin penuh* sesuai untuk TV; guna akaun `PANTAU`. Kedudukan bangunan ialah lakaran, bukan pelan sebenar.

**Kalendar:** satu paparan bulanan untuk pasukan dan pengarah (bukan pelapor). Kerja siap ikut tarikh siap, tiket terbuka ikut tarikh dibuka, jadual ikut giliran. Cuti umum, cuti sekolah dan awal bulan Hijrah dibaca dari tab `CUTI` (`TARIKH`, `HINGGA`, `NAMA`, `JENIS`, `NOTA`, `AKTIF`); `JENIS` ialah `Cuti umum`, `Cuti sekolah` atau `Bulan Hijrah`. Senarai awal meliputi 2026 dan 2027 untuk Melaka; tambah tahun baharu terus dalam Sheet. Bos dan Pentadbir ICT boleh tekan satu hari untuk menambah selenggara berkala.

Pentadbir ICT boleh tambah lokasi dari Papan (butang *Tambah lokasi*). Untuk sembunyikan lokasi, tukar `AKTIF` kepada FALSE dalam tab `LOKASI`.

## Fail

| Fail | Kegunaan |
| --- | --- |
| `index.html`, `gaya.css`, `app.js` | Paparan |
| Cuaca (`kiraCuaca` dalam `app.js`) | Hujan, petir dan paras kolam pada peta, daripada Open-Meteo (percuma untuk kegunaan bukan komersial, pautan sumber wajib kekal). Dibaca setiap 10 minit. Paras kolam ialah anggaran |
| `pelan.js` | Pelan ITU untuk peta 3D: kedudukan bangunan, jalan, sempadan, dan nama `LOKASI` bagi setiap bangunan. Ubah di sini jika bangunan berubah |
| `adegan.js`, `vendor/three.min.js` | Peta 3D langsung (three.js r149, lesen MIT) |
| `config.js` | URL Apps Script dan Client ID (awam) |
| `sw.js` | Cache rangka paparan; data tiket tidak disimpan |
| `backend/` | Kod Apps Script dan contoh tetapan |
| `demo/` | Demo dengan data rekaan, menjalankan `Kod.gs` sebenar |
| `docs/` | Manual pengguna, pemasangan dan kerja tinggal |
| `tests/` | `node --test tests/*.test.js` |

Setiap keluaran: naikkan versi dalam `config.js` dan `sw.js` bersama-sama. Jika butang atau aliran berubah, kemas kini manual juga.
