# eSelenggara ITU

Tiket dan jadual selenggara untuk Unit Selenggara, Institut Teknologi Unggas.

- **Paparan:** PWA statik di GitHub Pages. Tema clay cerah (satu tema sahaja); merah dan kuning dikhaskan untuk status.
- **Pelayan:** Google Apps Script (`backend/Kod.gs`).
- **Data:** Google Sheets. Gambar disimpan dalam folder Drive persendirian.
- **Log masuk:** Google. Pasukan disemak dalam tab `PASUKAN`; pelapor disemak dalam tab `PELAPOR` (`NAMA`, `EMEL`, `AKTIF`). Akaun yang tiada dalam dua tab itu, atau `AKTIF` bukan TRUE, ditolak.

Laman: https://itumelaka.github.io/eselenggaraitu/ (PWA 1.11.3, backend 1.8.2)

Dokumen: [rekod perubahan](docs/PERUBAHAN.md) · [manual pengguna (PDF)](docs/Manual-eSelenggara-ITU.pdf) · [pemasangan](docs/PASANG.md) · [kerja tinggal](docs/BAKI.md)

Repo ini awam. Jangan simpan nama staf, e-mel, nombor telefon, ID Sheet atau rahsia di sini, termasuk dalam ujian.

## Keselamatan

- Semakan peranan dibuat di pelayan bagi setiap permintaan; nyahaktif dalam Sheet berkuat kuasa serta-merta.
- Had: 60 permintaan seminit setiap pengguna; 8 tiket sejam bagi pelapor, 40 bagi pasukan.
- Tab `AUDIT`: log masuk, akaun ditolak, tindakan ditolak, perubahan jadual dan lokasi. Tindakan tiket ada dalam `SEJARAH`.
- Gambar hanya boleh dibuka melalui sistem, dan hanya fail dalam folder gambar.
- Gambar: JPEG sahaja, maksimum 5 setiap kiriman, setiap satu dikecilkan dalam pelayar (bawah kira-kira 1 MB). Had permintaan 7.5 MB.

## Aliran tiket

1. Pelapor hantar aduan biasa atau kecemasan. Kerja berjadual membuka tiket sendiri.
2. Bos agih kepada staf atau staf ganti.
3. Staf mula kerja, kemudian hantar catatan, gambar dan alat ganti yang digunakan.
4. Bos sahkan selesai, atau pulangkan dengan sebab.

Jika staf tak dapat baiki sendiri: staf nyatakan sebab, sebut harga direkod, bos luluskan satu kontraktor, staf rekod kos sebenar dan invois, kemudian bos sahkan.

Bos boleh mengisi bagi pihak staf yang belum ada e-mel. Pelapor tidak nampak kos atau harga kontraktor.

**Peranan:** `BOS` (agih, lulus, sahkan, jadual), `STAF` dan `GANTI` (buat kerja), `ADMIN` (semua fungsi dan tambah lokasi), `PANTAU` (lihat semua dan boleh lapor kerosakan sendiri, contohnya Pengarah yang tinggal di kuarters; tidak boleh agih, lulus, sahkan, batal atau ubah jadual; bermula di Ringkasan), pelapor (tiket sendiri sahaja).

**Makluman:** e-mel kepada bos, staf dan pelapor. WhatsApp melalui Fonnte (aktif sejak 22 Disember 2026) untuk perkara yang perlukan tindakan bos atau staf. Tugasan baharu juga dimaklumkan kepada semua staf, staf ganti dan pentadbir ICT, dengan nama staf yang ditugaskan. Mesej dibariskan dan dihantar oleh trigger setiap minit, jadi gangguan Fonnte tidak melambatkan tiket; mesej gagal dicuba 3 kali, kemudian e-mel menjadi sandaran. Telefon ITU perlu kekal hidup dan bersambung; jika terputus, buka Fonnte dan sambung semula dengan QR. E-mel tetap dihantar sebagai sandaran.

**Papan:** peta 3D langsung ialah paparan utama; butang *Papan* menukar kepada papan biasa, dan pilihan diingati pada peranti. Papan biasa juga digunakan jika peranti tiada WebGL. Jika kad grafik terputus, Papan biasa muncul sendiri dan peta 3D dicuba semula. Pergerakan ikut data: bangunan merah ada kecemasan, kuning ada tiket terbuka, pin jatuh bila tiket baharu masuk, van dan pekerja bila status `Dalam tindakan` (biru) atau `Kerja kontraktor` (merah jambu), percikan hijau bila disahkan selesai. Data dimuat semula setiap minit pada halaman Papan dan setiap dua minit pada halaman lain. Siang dan malam ikut jam Malaysia. *Skrin penuh* sesuai untuk TV; guna akaun `PANTAU`. Bangunan, jalan dan sempadan ikut gambar satelit (`pelan.js`). Peta boleh dipusing 360 darjah, dizum dan dialih; *Auto pusing* sesuai untuk TV dan kompas kembali ke utara. Tekan bangunan untuk lihat tiket semua lokasi di dalamnya.

**Cuaca pada peta:** gabungan radar RainViewer (gambar setiap 10 minit) dan model Open-Meteo. Hujan dipapar jika radar nampak hujan di atas ITU, atau jika model kata hujan dan radar nampak hujan dalam 10 km (`HAMPIR` dalam `app.js`). Satu sumber sahaja tidak mencukupi: pada 23 Disember 2026 model terlalu awal, manakala radar terlepas hujan lebat di ITU. Paparan masih boleh tersasar atau lewat. Suhu, awan dan ramalan ikut Open-Meteo. Paras *Kolam Tadahan Hujan* ialah anggaran daripada hujan terkumpul, bukan bacaan sensor. Kedua-dua sumber percuma untuk kegunaan bukan komersial dan pendidikan; pautan sumber wajib kekal. Hanya koordinat ITU dihantar, tanpa token atau data pengguna.

**Gambar:** sehingga 5 gambar kerosakan semasa melapor (pilihan) dan sehingga 5 gambar selepas siap (sekurang-kurangnya satu). Gambar ditambah satu demi satu dari kamera atau galeri, dengan pratonton dan butang ✕; menghantar gambar selepas siap yang baharu menggantikan set lama. ID fail Drive disimpan dalam lajur `GAMBAR_SEBELUM` dan `GAMBAR_SELEPAS` yang sama, dipisah koma, jadi tiket lama (satu ID) tidak berubah. Had dalam `MAX_GAMBAR` (Kod.gs) dan `MAXG` (app.js); ubah kedua-duanya bersama.

**Unit dan bilik:** untuk Kuarters Blok A hingga D dan Asrama Pelatih SKM Blok E dan F, pelapor pilih blok, kemudian unit (`A-1-1` hingga `A-4-2`) atau *Kawasan umum*. Untuk Asrama Pegawai, nombor bilik ditaip. Unit disimpan sekali dalam `LOKASI` tiket ("Kuarters Blok A, unit A-2-2"), jadi tiada lajur baharu dan tiket lama tidak berubah. Peraturannya dalam `unitLokasi_` (`Kod.gs`).

**Kalendar:** satu paparan bulanan untuk pasukan dan pengarah (bukan pelapor). Kerja siap ikut tarikh siap, tiket terbuka ikut tarikh dibuka, jadual ikut giliran. Cuti umum, cuti sekolah dan awal bulan Hijrah dibaca dari tab `CUTI` (`TARIKH`, `HINGGA`, `NAMA`, `JENIS`, `NOTA`, `AKTIF`); `JENIS` ialah `Cuti umum`, `Cuti sekolah` atau `Bulan Hijrah`. Senarai awal meliputi 2026 dan 2027 untuk Melaka; tambah tahun baharu terus dalam Sheet. Bos dan Pentadbir ICT boleh tekan satu hari untuk menambah selenggara berkala.

Pentadbir ICT boleh tambah lokasi dari Papan (butang *Tambah lokasi*). Untuk sembunyikan lokasi, tukar `AKTIF` kepada FALSE dalam tab `LOKASI`.

## Fail

| Fail | Kegunaan |
| --- | --- |
| `index.html`, `gaya.css`, `app.js` | Paparan |
| `app.js`: `radar`, `kiraCuaca` | Cuaca peta: baca radar, kira hujan dan paras kolam |
| `pelan.js` | Pelan ITU untuk peta 3D: kedudukan bangunan, jalan, sempadan, dan nama `LOKASI` bagi setiap bangunan. Ubah di sini jika bangunan berubah |
| `adegan.js`, `vendor/three.min.js` | Peta 3D langsung (three.js r149, lesen MIT) |
| `config.js` | URL Apps Script dan Client ID (awam) |
| `sw.js` | Cache rangka paparan; data tiket tidak disimpan |
| `backend/` | Kod Apps Script dan contoh tetapan |
| `demo/` | Demo dengan data rekaan, menjalankan `Kod.gs` sebenar |
| `docs/` | Manual pengguna (sumber dan gambar dalam `docs/manual/`), pemasangan, rekod perubahan dan kerja tinggal |
| `tests/` | `node --test tests/*.test.js` |

Manual: teks dan gambar dalam `docs/manual/`; bina PDF dengan `python3 docs/manual/bina.py`. Guna tangkapan skrin demo sahaja.

Setiap keluaran: naikkan versi dalam `config.js` dan `sw.js` bersama-sama. Tulis perubahan dalam `docs/PERUBAHAN.md`. Jika butang atau aliran berubah, kemas kini manual juga. Bila `Kod.gs` berubah, kemas kini deployment sedia ada supaya URL kekal (lihat [pemasangan](docs/PASANG.md)).
