#!/bin/sh
# Bina demo berasingan (data contoh, tanpa pelayan) dalam folder yang diberi.
set -e; cd "$(dirname "$0")/.."; O="$1"; mkdir -p "$O/vendor" "$O/assets"
cp gaya.css adegan.js app.js config.js "$O/"; cp vendor/* "$O/vendor/"; cp assets/ikon-192.png assets/ikon-512.png "$O/assets/"
{ cat demo/gas-tiruan.js; echo "const SHEET_ID='s',EICT_SHEET_ID='e',CLIENT_ID='',PORTAL_URL='';"; cat backend/Kod.gs demo/lokasi.js demo/data.js; cat <<'J'
document.getElementById('demo').innerHTML='<label for="role">Lihat sebagai<select id="role"><option value="bos">Bos unit</option><option value="admin">Pentadbir ICT</option><option value="s1">Staf 1</option><option value="g1">Staf ganti</option><option value="lapor">Pelapor</option></select></label>';
document.getElementById('role').onchange=e=>{DEMO.siapa=e.target.value;eSelenggara.tukar()};
document.getElementById('kaki').textContent='Demo dengan tiket, kos dan kontraktor rekaan. Perubahan hilang bila halaman dimuat semula. Tiada e-mel atau Telegram dihantar.';
J
} > "$O/demo.js"
{ echo '<!DOCTYPE html><html lang="ms-MY"><head><meta charset="utf-8"><title>eSelenggara ITU</title>'
echo '<meta name="claude:search" content="Interactive demo of a maintenance helpdesk for a poultry institute, in Malay. A 3D low-poly map of buildings and chicken houses shows open work; people report faults, a supervisor assigns and verifies jobs, staff record parts and photos, and outside contractor quotes and costs are tracked. Navy header, 3D popups, sample data. Also a CMMS or work order system.">'
echo '<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="gaya.css"></head><body>'
sed -n '/<!--BADAN-->/,/<!--\/BADAN-->/p' index.html
echo '<script src="config.js"></script><script src="demo.js"></script><script src="vendor/three.min.js"></script><script src="adegan.js"></script><script src="app.js"></script></body></html>'; } > "$O/index.html"
