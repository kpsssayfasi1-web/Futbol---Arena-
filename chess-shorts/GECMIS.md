# Chess Lab: üretim geçmişi

Claude her yeni videoda bu tabloya bakarak format seçer (son 3 videonun formatı seçilmez, işlenmiş konu
tekrarlanmaz) ve video bitince en alta bir satır ekler.

| # | Tarih | Video (id) | Format | Konu |
|---|-------|------------|--------|------|
| 1 | 2026-12-05 | `saavedra` | 5. Efsane Oyunlar ve Etütler | Saavedra pozisyonu, 1895 |
| 2 | 2026-12-05 | `lasker` | 5. Efsane Oyunlar ve Etütler | Ed. Lasker - Thomas, Londra 1912 |
| 3 | 2026-12-05 | `englund` | 4. Açılış Tuzağı | Englund gambiti tuzağı |
| 4 | 2026-12-05 | `bulmaca-01` | 3. Bulmaca | 3 hamlede mat |
| 5 | 2026-12-05 | `bulmaca-02` | 3. Bulmaca | 2 hamlede mat |
| 6 | 2026-12-05 | `bogulmus-mat` | 2. Mat Deseni Dersi | Ders 1: boğulmuş mat |
| 7 | 2026-12-05 | `zorlayici-hamle` | 1. Laboratuvar Dersi | Zorlayıcı hamleler, kale eksikken 4 hamlede mat |
| 8 | 2026-12-05 | `yedi-mat-deseni` | 6. Uzun Ders (yatay) | 7 temel mat deseni |
| 9 | 2026-12-05 | `epolet-mati` | 2. Mat Deseni Dersi | Ders 2: epolet matı |
| 10 | 2026-12-05 | `terfi-karesi` | 1. Laboratuvar Dersi | Terfi karesinin bekçisini uzaklaştırmak |
| 11 | 2026-12-06 | `catal-at` | 7. Taktik Motif Dersi | Ders 1: atın çatalı (üçlü çatal, Af6+!) |
| 12 | 2026-12-06 | `karsi-karsiya` | 8. Oyunsonu Tekniği | Ders 1: karşı karşıya gelme (opozisyon) |
| 13 | 2026-12-06 | `yedinci-yatay` | 9. Taşın Gücü | Yedinci yataydaki iki kale (domuzlar), 3 hamlede mat · hafta konusu |
| 14 | 2026-12-06 | `pencere-savunma` | 12. Savunma Dersi | Arka yatay: h3? değil g3! · hafta konusu |
| 15 | 2026-12-06 | `zayif-kare-g7` | 14. Zayıf Kare | g7 karesi, Vh6! ve Vg7# · hafta konusu |
| 16 | 2026-12-06 | `italyan-merkez` | 15. Açılış Fikri | İtalyan oyunu: c3 ve d4 ile merkez |
| 17 | 2026-12-06 | `pat-hatasi` | 16. Tek Hata | Vezirle kazanırken pat (Vc7??) |
| 18 | 2026-12-07 | `sah-avi` | 1. Laboratuvar Dersi | Vezir fedasıyla şah avı: Vxg7+!!, iki kale yedinci yatayda, 5 hamlede mat · hafta konusu |
| 19 | 2026-12-07 | `anastasya-mati` | 2. Mat Deseni Dersi | Anastasya matı, sıra önemli: Ae7+! Vxh7+!! Kh3# · hafta konusu |
| 20 | 2026-12-07 | `cifte-sah` | 7. Taktik Motif Dersi | Açarak şah ve çifte şah: Ae6+! ile 3 hamlede mat · hafta konusu |
| 21 | 2026-12-07 | `at-terfisi` | 13. Kural ve İstisna | Terfide vezir değil at: f8=V?? mat olur, f8=A+! çatal |
| 22 | 2026-12-07 | `merkezi-ac` | 11. Plan Dersi | Merkezde kalan şah: exd6+! ile dosyayı aç, d7# · hafta konusu |
| 23 | 2026-12-07 | `tehdide-tehdit` | 12. Savunma Dersi | Üç tehdide tek kurtarış: Vg3? değil Vd2! |
| 24 | 2026-12-08 | `opera-oyunu` | 30. Ölümsüz Oyun (uzun) | Opera Oyunu, Morphy 1858: Vb3!, Axb5!, Kxd7!, Vb8+!! ve opera matı · hafta konusu |
| 25 | 2026-12-08 | `kolaydan-imkansiza` | 33. Kolaydan İmkânsıza (uzun) | 10 seviye mat: 1 hamleden 4 hamleye, tek çözümlü (son: Vh3!!) · hafta konusu |
| 26 | 2026-12-08 | `handikap-maclari` | 39. Handikap Maçları (uzun) | Atsız, kalesiz, vezirsiz Stockfish (derinlik 18) beceri 5'e karşı: 3 maç, 3 galibiyet |
| 27 | 2026-12-11 | `iki-tehdit` | 20. Kıl Payı | İkisi de mata bir hamle uzak: Vxf7+!, Kxh7+!! ve Vh5# · hafta konusu |
| 28 | 2026-12-11 | `sessiz-piyon` | 19. Motorun Hamlesi | Sessiz c3!!: b1–h7 köşegenini açar, a5–e1'i kapatır; Vxg7# |
| 29 | 2026-12-11 | `cilgin-feda` | 22. Ya Zafer Ya Felaket | İki fil fedası Fxh7+!!, Fg8+!!; Axf6+ ve Vh7# · hafta konusu |
| 30 | 2026-12-11 | `kenardaki-at` | 28. Yanlış Bilinenler (ders) | "At kenarda kötüdür" tutmuyor: Ah5!! ve Vxh7# |
| 31 | 2026-12-11 | `rokla-mat` | 25. Nadir Matlar | Ae5+!! ile c6'daki atı sapt, O-O-O# |
| 32 | 2026-12-11 | `uc-seviye` | 23. Acemi, Orta, Usta | Vxh2+?? / Fxa4 (iyi) / Kh6!! ve Af2# |
| 33 | 2026-12-11 | `deli-kale` | 17. Ters Köşe | Vxd5? sonrası deli kale Kxg2+!! ile pat; doğrusu Vd4+! ve Vg7# |
| 34 | 2026-12-11 | `lucena-sirri` | 21. İlginç Bilgiler | Lucena pozisyonu Lucena'nın 1497 kitabında yok; ilk anlatım Salvio (1634). Köprü kurma |
