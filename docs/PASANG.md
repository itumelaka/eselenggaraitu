# Pemasangan

Semua di akaun Google dan GitHub ITU.

1. **Sheet:** cipta satu Google Sheet kosong. Fungsi `sediakan` akan cipta semua tab.
2. **Apps Script:** cipta projek, masukkan `Kod.gs`, `appsscript.json`, dan `Tetapan.gs` berdasarkan `Tetapan.contoh.gs`.
3. **Google Cloud:** pada OAuth Client ID yang digunakan, tambah `https://itumelaka.github.io/eselenggaraitu/` di *Authorized redirect URIs*.
4. **Script Properties:** isi `GOOGLE_CLIENT_SECRET`. Pilihan: `FONNTE_TOKEN` untuk makluman WhatsApp.
5. Jalankan `sediakan` sekali dan benarkan akses. Ia cipta tab, folder gambar, trigger harian jam 7 pagi, dan trigger WhatsApp setiap minit.
   Kemudian jalankan `isiCuti` sekali untuk mengisi tab `CUTI`.
6. Isi tab `PASUKAN`. Peranan: `BOS`, `STAF`, `GANTI`, `ADMIN`, `PANTAU` (lihat semua dan boleh lapor kerosakan; tidak boleh ubah apa-apa lain).
   Pelapor: tampal senarai dalam tab `PELAPOR` (`NAMA`, `EMEL`, `AKTIF`). Hanya baris `TRUE` boleh log masuk.
   WhatsApp: isi lajur `TELEFON` bos dan staf (contoh `0123456789`), kemudian jalankan `ujiWhatsApp`. Fonnte tidak rasmi, jadi guna nombor khas untuk penghantar. E-mel tetap dihantar.
7. **Deploy > New deployment > Web app**, *Execute as: Me*, *Who has access: Anyone*. Salin URL `/exec` ke `config.js`.
8. GitHub: *Settings > Pages*, sumber cabang `main`.

Bila `Kod.gs` berubah, guna *Manage deployments > Edit > New version* supaya URL kekal sama.

Host luar baharu mesti ditambah dalam `urlFetchWhitelist` (`appsscript.json`). Jika URL `/exec` bertukar, ubah `config.js` dan CSP dalam `index.html` bersama-sama.

## Jika peta 3D tidak keluar

Papan biasa akan dipaparkan sendiri, jadi kerja masih boleh diteruskan. Jika peranti lain memaparkan peta 3D dengan betul, masalahnya pada pelayar peranti itu.

1. Buka `chrome://restart` untuk memulakan semula Chrome, kemudian buka sistem dan tekan *Peta 3D*.
2. Dalam `chrome://settings/system`, pastikan pecutan grafik (*Use graphics acceleration when available*) dihidupkan, kemudian mulakan semula Chrome.
3. Semak status WebGL dalam `chrome://gpu`. Jika PC dikawal dari jauh, cuba juga terus di hadapan PC itu.
