# Pemasangan

Semua di akaun Google dan GitHub ITU.

1. **Sheet:** cipta satu Google Sheet kosong. Fungsi `sediakan` akan cipta semua tab.
2. **Apps Script:** cipta projek, masukkan `Kod.gs`, `appsscript.json`, dan `Tetapan.gs` berdasarkan `Tetapan.contoh.gs`.
3. **Google Cloud:** pada OAuth Client ID yang digunakan, tambah `https://itumelaka.github.io/eselenggaraitu/` di *Authorized redirect URIs*.
4. **Script Properties:** isi `GOOGLE_CLIENT_SECRET`. Pilihan: `FONNTE_TOKEN` untuk makluman WhatsApp.
5. Jalankan `sediakan` sekali dan benarkan akses. Ia cipta tab, folder gambar, trigger harian jam 7 pagi, dan trigger WhatsApp setiap minit.
   Kemudian jalankan `isiCuti` sekali untuk mengisi tab `CUTI`.
6. Isi tab `PASUKAN`. Peranan: `BOS`, `STAF`, `GANTI`, `ADMIN`, `PANTAU` (lihat semua, tidak boleh ubah apa-apa).
   Pelapor: tampal senarai dalam tab `PELAPOR` (`NAMA`, `EMEL`, `AKTIF`). Hanya baris `TRUE` boleh log masuk.
   WhatsApp: isi lajur `TELEFON` bos dan staf (contoh `0123456789`), kemudian jalankan `ujiWhatsApp`. Fonnte tidak rasmi, jadi guna nombor khas untuk penghantar. E-mel tetap dihantar.
7. **Deploy > New deployment > Web app**, *Execute as: Me*, *Who has access: Anyone*. Salin URL `/exec` ke `config.js`.
8. GitHub: *Settings > Pages*, sumber cabang `main`.

Bila `Kod.gs` berubah, guna *Manage deployments > Edit > New version* supaya URL kekal sama.

Host luar baharu mesti ditambah dalam `urlFetchWhitelist` (`appsscript.json`). Jika URL `/exec` bertukar, ubah `config.js` dan CSP dalam `index.html` bersama-sama.
