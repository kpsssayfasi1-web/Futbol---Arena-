# İskelet: Ölü padişahın emirleri (Zigetvar, 1566)

Durum: 25 Aralık 2026, kanal sahibinin onayını bekliyor. Senaryo bu iskelet onaylanmadan yazılmaz. Beceri: `yt-script`.

- **Ana soru:** 50.000 kişilik ordu, padişahının öldüğünü 48 gün nasıl anlamadı ve sır nasıl bozuldu?
- **Ters köşe:** Sırrı kimse sızdırarak bozmuyor. Haberi, saklayanlar kendileri veriyor; şafaktan önce okumaya başlayan altı hafızdan biri de olayı bize anlatan Selânikî.
- **Büyük çizim:** Otağın kesiti. Üstte boş taht, altında tabut; kapıdan dilekçeler giriyor, emirler çıkıyor. Video boyunca aynı çizim büyür.
- **İp:** Köşede gün sayacı (1'den 48'e) ve sırrı bilenlerin halkası.
- **Süre hedefi:** 12-14 dakika.

## Açılış seçenekleri

`hookscore.py` İngilizce çeviriyle, yalnızca karşılaştırma için (beşinin de sonucu "WEAK").

1. **Öneri (41):** "7 Eylül 1566. Düşman komutanının kesik başı padişahın otağına getiriliyor. İçeriden yazılı cevap çıkıyor: Bu askerler ödüllendirilsin. Padişah on saattir ölü." Bir olayla başlar, soruyu izleyici kendi sorar.
2. **En yüksek puan (54, "The Question"):** "Bir padişahın ölümü, kendi ordusundan 48 gün nasıl saklanır?" Daha açık, ama daha düz.

## Bölümler

| # | Süre | Olay | Tahtada | Sonrakini doğuran |
|---|---|---|---|---|
| 1 | 0:00-0:45 | Kesik baş otağa gelir, içeriden cevap çıkar. Padişah ölüdür. | Otağ, giren mızrak, çıkan kâğıt | Kâğıdı kim yazdı? |
| 2 | 0:45-2:15 | Bir ay geriye. 72 yaşındaki padişah on yıl sonra yeniden seferde. Kale düşmüyor, o sabırsız. | İstanbul'dan Zigetvar'a yol, su içindeki dört parçalı kale | Kale düşmeden padişah ölürse? |
| 3 | 2:15-3:45 | Gece bir ile bir buçuk arası. Sokollu'ya gizli not gelir, hekim doğrular. Konuşana ölüm cezası. | Gece, tek ışıklı çadır, bilenlerin halkası | Ordu sabah emir bekliyor |
| 4 | 3:45-5:15 | Sokollu ölü padişah adına emir çıkarttırır: kale bugün alınacak. Divana süslü giysiyle, gülerek gider. Kale öğlen düşer. İlk sahneye dönülür. | Emrin otağdan kaleye uzanan yolu | Zafer kazanıldı, padişah neden görünmüyor? |
| 5 | 5:15-6:45 | On iki kişi cenaze namazını gizlice kılar. Tabut tahtın altına konur. İtiraz: neden saklıyorlar? Önceki padişahlarda da yapılmıştı (I. Mehmed 40-41 gün, II. Murad 13 gün). | **Büyük çizim:** otağın kesiti | Yeni padişah Kütahya'da |
| 6 | 6:45-8:15 | Selim'e mektup. Kurye bile içeriğini bilmiyor. Soran olursa: "Babam kışı Budin'de geçirecek." Budin yolu ve sarayı gerçekten hazırlatılır. | Kütahya-Zigetvar haritası, sahte rota kesik çizgiyle | Orduyu bu arada oyalamak gerek |
| 7 | 8:15-10:00 | Cafer Ağa padişahın yazısını taklit eder. Kale onarımı, yeni hedefler. Padişah cuma namazında görünmez, fısıltı başlar. 8 Ekim'de iki kaçak: "hasta" ya da "ölmüş". | İki el yazısı yan yana, yayılan fısıltı, sayaç 31 | Selim Filibe'ye varır, artık yola çıkılmalı |
| 8 | 10:00-11:45 | 42. gün: beden topraktan çıkarılır, ordu ölü padişahıyla yola düşer. Belgrad'a dört konak kala, şafaktan önce altı hafız okumaya başlar. **Ters köşe.** 48. gün: Selim Belgrad'da. | Uyuyan ordugâh, altı küçük figür, sayaç 48'de durur | Tahtın altındaki yere ne oldu? |
| 9 | 11:45-13:00 | Otağın yerine türbe yapılır, sonra yıkılır, yeri unutulur. 2015'te bir bağ tepesinde temeli bulunur. Tam ortasında soyguncuların iki metrelik çukuru. | Otağın kesiti aynı yerde türbeye, sonra boş çukura döner | Son görüntü: çukur |

## Kaynağı olan temel bilgiler

| Bilgi | Kaynak |
|---|---|
| Ölüm 7 Eylül, gece 01:00-01:30; kale aynı gün öğlen düştü; konuşana ölüm cezası; padişah adına "bugün alın" emri; kesik başa otağdan yazılı cevap; Budin söylentisi; 8 Ekim'deki kaçaklar | [Fodor ve Varga 2016](https://epa.oszk.hu/00600/00617/00014/pdf/EPA00617_tortenelmi_szemle_2016_2_181-202.pdf) (Feridun Bey'in metnine dayanarak) |
| 50.000 asker, 48 gün, türbenin 2015'te bulunuşu, soyguncu çukuru | [Fodor ve Pap 2018](https://real.mtak.hu/80878/1/062.2018.71.2.4.pdf) |
| Bedenin tahtın altında 42 gün kalması (Feridun Bey'in kendi cümlesi) | [Peker, Pap ve ark.](https://dergipark.org.tr/en/download/article-file/821258) |
| Süslü giysiyle divan, Selim'e mektup, Cafer Ağa'nın taklit yazısı, onarımla oyalama | [Gökbilgin 1966](https://epa.oszk.hu/00000/00018/00230/pdf/EPA00018_hadtortenelmi_1966_04_793-799.pdf) |
| On iki kişilik namaz, altı hafız ve Selânikî | [Yurdaydın 1952](https://dergipark.org.tr/en/download/article-file/1654402) |
| Önceki padişahların gizlenen ölümleri | [tahnit makalesi, 2022](https://dergipark.org.tr/en/download/article-file/2529329) |
| 25 Ekim'de Belgrad'da buluşma, 6 Aralık'ta isyan sesleri arasında İstanbul'a dönüş | [Önal 2025](https://dergipark.org.tr/tr/download/article-file/5198852) |

**42 mi, 48 mi?** İkisi de doğru: 42 gün tahtın altında (7 Eylül-19 Ekim), 48 gün Belgrad'daki buluşmaya kadar (25 Ekim). Tarihler bu hesabı tutuyor; iki sayının ilişkisini böyle kurmak bizim yorumumuz.

## Videoda açıkça söylenecekler

- Ana tanık Feridun Bey, Sokollu'nun kendi sır kâtibi; efendisini övmek için nedeni var.
- Kalbin altın kapta gömüldüğü söylentisi kanıtlı değil. Feridun Bey iç organlardan söz etmiyor; Nicolas Vatin bunu sonradan doğmuş bir efsane sayıyor.

## Senaryodan önce kapanacak boşluklar

1. Dönüş yolunda bedenin nasıl taşındığı ve ordunun ne gördüğü. Minyatürde cenaze arabasının perdesinden bir kavuk görünüyor ([Parladır 2007](https://dergipark.org.tr/tr/download/article-file/152365)); bunun askeri kandırmak için olduğunu gösteren kaynak henüz yok. Aday: [Vatin, Zigetvar türbesi](https://books.openedition.org/pur/104660) (site bu ortamda kapalı).
2. Haber ile Belgrad'daki buluşmanın kesin sırası ve günü: hafızlar Belgrad'dan dört konak önce okuyor, yani ordu 48. günden birkaç gün önce öğrenmiş olabilir. Selânikî'nin tam metni gerekli.
3. Feridun Bey ve Selânikî alıntılarının Türkçe asılları. Gökbilgin'in makalesi Macarca; alıntılar çeviriden geri çevrilmez.
4. On iki kişilik namazın kale düşmeden önce mi sonra mı kılındığı.
