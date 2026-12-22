# eSelenggara ITU

Tiket dan jadual selenggara untuk Unit Selenggara, Institut Teknologi Unggas.

- **Paparan:** PWA statik di GitHub Pages. Tema clay cerah (satu tema sahaja); merah dan kuning dikhaskan untuk status.
- **Pelayan:** Google Apps Script (`backend/Kod.gs`).
- **Data:** Google Sheets. Gambar disimpan dalam folder Drive persendirian.
- **Log masuk:** Google. Pasukan disemak dalam tab `PASUKAN`; pelapor disemak dalam tab `PELAPOR` (`NAMA`, `EMEL`, `AKTIF`). Akaun yang tiada dalam dua tab itu, atau `AKTIF` bukan TRUE, ditolak.

Repo ini awam. Jangan simpan nama staf, e-mel, ID Sheet atau rahsia di sini.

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

**Kalendar:** satu paparan bulanan untuk pasukan dan pengarah (bukan pelapor). Kerja siap ikut tarikh siap, tiket terbuka ikut tarikh dibuka, jadual ikut giliran. Cuti umum, cuti sekolah dan awal bulan Hijrah dibaca dari tab `CUTI` (`TARIKH`, `HINGGA`, `NAMA`, `JENIS`, `NOTA`, `AKTIF`); `JENIS` ialah `Cuti umum`, `Cuti sekolah` atau `Bulan Hijrah`. Senarai awal meliputi 2026 dan 2027 untuk Melaka; tambah tahun baharu terus dalam Sheet.

Pentadbir ICT boleh tambah lokasi dari Papan (butang *Tambah lokasi*). Untuk sembunyikan lokasi, tukar `AKTIF` kepada FALSE dalam tab `LOKASI`.

## Fail

| Fail | Kegunaan |
| --- | --- |
| `index.html`, `gaya.css`, `app.js` | Paparan |
| `config.js` | URL Apps Script dan Client ID (awam) |
| `sw.js` | Cache rangka paparan; data tiket tidak disimpan |
| `backend/` | Kod Apps Script dan contoh tetapan |
| `demo/` | Demo dengan data rekaan, menjalankan `Kod.gs` sebenar |
| `tests/` | `node --test tests/*.test.js` |

Pemasangan: [docs/PASANG.md](docs/PASANG.md). Setiap keluaran: naikkan versi dalam `config.js` dan `sw.js` bersama-sama.
