/* Pelan ITU. Koordinat ialah piksel pada imej satelit (utara di atas): x, y, lebar, dalam, putaran darjah ikut jam.
   lokasi = nama dalam tab LOKASI yang berada di bangunan itu. Bangunan tanpa lokasi tetap dilukis.
   Repo ini awam: jangan letak nama orang, bilik sensitif atau kediaman individu. */
window.PELAN = (() => {
  const k = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const b = (no, nama, rupa, x, y, w, d, r = 0, lokasi = [nama]) => ({no, nama, rupa, x, y, w, d, r, lokasi});
  const P = {
    bangunan:[
      b('1', 'Unit Pemprosesan dan Baja', 'kilang', 90, 66, 56, 28, 0, ['Unit Pemprosesan', 'Unit Baja']),
      b('2', 'Pejabat Pegawai Ayam Kampung', 'pejabat', 78, 109, 20, 18, -25), b('3', 'Stor Ayam Kampung A', 'stor', 122, 166, 20, 11),
      b('4', 'Reban Ayam Kampung A', 'reban', 176, 188, 82, 25), b('5', 'Reban Ayam Kampung B', 'reban', 203, 227, 81, 25), b('6', 'Reban Ayam Kampung C', 'reban', 229, 262, 82, 24), b('5B', 'Stor Ayam Kampung B & C', 'stor', 170, 247, 16, 11),
      b('7', 'Reban Pullet', 'reban', 257, 319, 84, 26), b('8', 'Reban Ayam Pedaging', 'reban', 385, 346, 87, 25), b('9', 'Reban Ayam Penelur', 'reban', 344, 405, 89, 24),
      b('10', 'Bangunan Latih Amal & Stor TEM', 'stor', 371, 89, 82, 26, 0, ['Latih Amal / Stor TEM']),
      b('11', 'Reban Puyuh A', 'reban', 504, 177, 84, 25), b('12', 'Pejabat Pegawai Puyuh', 'pejabat', 576, 157, 24, 18), b('13', 'Reban Puyuh B', 'reban', 515, 224, 47, 25), b('14', 'Reban Puyuh C', 'reban', 533, 298, 85, 26),
      b('15', 'Pejabat Pegawai Ayam Pedaging', 'pejabat', 347, 445, 24, 19, 35), b('16', 'Unit Penetasan', 'dewan', 444, 476, 84, 42, 32), b('17', 'Bio-Sekuriti', 'dewan', 395, 500, 44, 46, 32), b('F', 'Genset Unit Penetasan', 'stor', 457, 524, 15, 13, 32), b('18', 'Garaj', 'garaj', 535, 523, 23, 54, 37),
      b('19', 'Asrama Pelatih SKM Blok F', 'blok', 653, 293, 50, 25), b('20', 'Asrama Pelatih SKM Blok E', 'blok', 705, 314, 46, 27, 32), b('21', 'Kuarters Blok D', 'blok', 683, 358, 24, 50, 34), b('22', 'Kuarters Blok C', 'blok', 640, 396, 46, 25, 32), b('23', 'Kuarters Blok B', 'blok', 620, 426, 48, 25, 33), b('24', 'Kuarters Blok A', 'blok', 584, 470, 58, 26, 34),
      b('25', 'Bungalow 1', 'rumah', 681, 449, 25, 18, 30), b('26', 'Bungalow 2', 'rumah', 657, 481, 20, 16, 30, ['Bungalow Pegawai 1']), b('26B', 'Bungalow 3', 'rumah', 642, 502, 19, 16, 30, ['Bungalow Pegawai 2']),
      b('27', 'Court Volleyball', 'volley', 701, 242, 23, 32, 31), b('27B', 'Court Futsal', 'futsal', 740, 263, 46, 30, 31), b('28', 'Surau ITU', 'surau', 620, 557, 32, 22, 20, ['Surau ITU', 'Surau']),
      b('29', 'Genset Utama', 'garaj', 578, 625, 45, 12, 33), b('29B', 'Tangki Air ITU', 'tangki', 582, 602, 15, 15), b('30', 'Dewan Makan', 'dewan', 692, 605, 50, 40, -12),
      b('31', 'Kompleks Asrama Pegawai', 'kompleks', 675, 666, 74, 74, 0, ['Asrama Pegawai']),
      b('32', 'Kompleks Latihan', 'dewan', 738, 659, 46, 68, -5, ['Unit Latihan', 'Unit HEP', 'Unit SKM', 'Pejabat Ketua HEP', 'Pejabat Ketua SKM', 'Pejabat Ketua Ladang', 'Bilik Kuliah Serindit', 'Bilik Kuliah Belibis', 'Bilik Komputer', 'Perpustakaan', 'Auditorium', 'Bilik AV', 'Bilik Multimedia', 'Bilik Pegawai Latihan', 'Bilik Utility Latihan', 'Bilik Pegawai HEP']),
      b('N', 'Luar Auditorium', 'pejabat', 772, 653, 22, 25, -5), b('33', 'Pejabat Pentadbiran', 'dewan', 762, 716, 58, 42, -8, ['Bangunan Pentadbiran', 'Pejabat Pentadbiran', 'Bilik Kuliah Merak', 'Unit Selenggara', 'Lobby Utama', 'Lobby Utama ITU']),
      b('34', 'Kompleks Makmal', 'dewan', 803, 597, 24, 46, -18, ['Makmal', 'Makmal Penyelidikan']), b('P', 'Pos Guard Main Gate', 'guard', 828, 739, 13, 11, -8, ['Pos Guard']),
      b('35', 'Unit Kuarantin', 'dewan', 825, 777, 39, 13, -8), b('36', 'Rumah Pam Air Utama ITU', 'pam', 851, 798, 21, 12, -8),
      b('K', 'Kolam Tadahan Hujan', 'kolam', 249, 88, 130, 66),
      b('A', 'STP', 'stp', 30, 15, 44, 14, 0, ['STP', 'Sewage Treatment Plant']), b('B', 'Pos Guard Kedua (tidak aktif)', 'guard0', 26, 55, 10, 11, 0, ['Pos Guard Kedua']), b('C', 'Insinerator', 'cerobong', 137, 70, 14, 13), b('M', 'Lobby Kompleks Asrama Pegawai', 'pejabat', 700, 712, 12, 12)
    ],
    kolam:[[182,55],[214,58],[256,61],[298,67],[313,78],[311,96],[294,113],[264,119],[226,126],[210,116],[196,94],[185,71]],
    kompleks:{luar:[[663,636],[712,628],[712,698],[677,706],[636,676]], lubang:[[679,653],[691,662],[688,680],[677,684],[666,672]]},
    sempadan:[[8,2],[62,4],[80,25],[190,33],[430,58],[545,80],[625,118],[700,180],[821,271],[760,350],[688,527],[770,540],[871,571],[838,640],[828,675],[848,754],[862,758],[878,779],[893,804],[866,822],[793,791],[770,770],[700,732],[600,674],[520,604],[420,542],[330,482],[260,402],[200,342],[170,292],[130,212],[80,140],[45,92],[28,84],[8,40]],
    jalan:[
      [[30,41],[110,40],[185,41],[300,49],[430,66],[545,92],[612,126],[640,152]], [[46,41],[50,85],[76,130],[107,184],[150,258],[200,333],[262,402],[330,470],[356,492]],
      [[356,492],[384,462],[394,428],[430,375],[472,322],[477,300],[470,245],[442,206],[424,152],[424,66]], [[190,288],[330,288],[474,287]], [[222,170],[262,215],[290,270],[292,288]],
      [[612,126],[596,160],[587,195],[588,325],[560,376],[520,432],[486,490],[455,546]], [[640,152],[617,172],[606,205],[606,345],[570,415],[532,464]], [[472,322],[560,376]],
      [[532,464],[556,500],[610,524],[690,532],[748,558],[788,606],[798,655],[806,715],[822,753]], [[790,262],[762,300],[716,372],[655,440],[610,524]], [[606,262],[690,264],[752,300]],
      [[688,534],[650,600],[622,655],[600,664]], [[455,546],[535,618],[600,664],[690,718],[760,758],[822,757],[884,751]]],
    tar:[[[462,380],[540,420],[520,465],[500,495],[487,482],[472,457],[430,432],[428,418],[447,402]], [[532,477],[555,470],[600,507],[575,522],[552,555],[532,573],[489,543]], [[672,543],[684,560],[665,586],[665,628],[650,620],[648,632],[659,636],[637,658],[631,674],[596,652],[638,592]], [[833,672],[872,668],[880,744],[862,752],[850,742]]],
    // Pulau rumput dan petak parkir: [x1, y1, x2, y2, bilangan petak, panjang garisan, dua belah].
    pulau:[[[448,422],[490,445],[485,457],[446,435]]],
    petak:[[466,401,522,434,14,10,1], [560,476,594,503,9,9,0], [655,594,655,616,6,-8,0], [606,646,628,660,7,-8,0]],
    lebuh:[[[60,-14],[200,9],[400,22],[530,38],[602,75],[700,160],[850,268],[925,300]], [[932,440],[904,500],[886,558],[879,625],[880,695],[892,750],[911,795],[938,842]]],
    pokok:[[165,85],[180,105],[195,130],[205,150],[88,130],[155,170],[215,195],[280,195],[292,235],[318,78],[300,110],[430,170],[438,195],[478,250],[476,270],[495,155],[590,130],[600,245],[625,185],[675,262],[655,250],[735,297],[320,318],[215,295],[245,295],[300,292],[232,355],[265,375],[300,372],[328,384],[344,383],[360,384],[376,383],[394,383],[385,370],[418,372],[400,400],[312,448],[340,475],[430,518],[505,390],[526,372],[555,350],[545,390],[620,345],[640,360],[690,420],[697,392],[660,460],[650,520],[588,522],[560,556],[480,560],[510,575],[533,600],[640,570],[655,605],[690,555],[715,565],[740,585],[745,615],[775,570],[770,625],[800,640],[815,690],[735,700],[735,735],[655,650],[815,675],[760,185],[700,205],[640,470],[570,440]],
    depoh:[778,740], gate:[842,753]
  };
  // Bangunan bagi satu nama lokasi: nama tepat dahulu, kemudian awalan nama, akhir sekali corak umum.
  P.cari = nama => { const n = k(nama), a = P.bangunan, no = x => a.find(p => p.no === x); return a.find(p => p.lokasi.some(x => k(x) === n)) || a.find(p => n.startsWith(k(p.nama))) || (/^bungalow/.test(n) ? no('25') : /^(stp|sewage)/.test(n) ? no('A') : /^kuarters [a-d]\b/.test(n) ? a.find(p => k(p.nama) === 'kuarters blok ' + n[9]) : /^bilik/.test(n) ? no('33') : undefined); };
  // Bahagian pada Papan, ikut bangunan.
  P.bahagian = nama => { const p = P.cari(nama), n = p ? p.no : ''; return /^33$/.test(n) ? 'Pentadbiran' : /^(32|N)$/.test(n) ? 'Kompleks Latihan' : /^(19|2[0-6]B?|31|M)$/.test(n) ? 'Asrama dan kuarters' : 'Makmal dan kemudahan'; };
  return P;
})();
