/** Chesslab: YouTube Studio verilerini bu tabloya yazar. Yalnız okuma izni ister. */
const KANAL = "UCxUXkBqs4VeZOIEvCoYI41g";
const BASLANGIC = "2026-12-01";
const TEMEL = "views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost,likes,comments,shares";
const TRAFIK = "views,engagedViews,estimatedMinutesWatched,averageViewDuration";

/** 1. ADIM: Bağlantıyı dener, tabloya dokunmaz. */
function deneme() {
  const kanallar = (YouTube.Channels.list("snippet", { mine: true }).items || []).map(k => k.snippet.title + " (" + k.id + ")");
  console.log("Bu hesabın kanalı: " + (kanallar.join(", ") || "yok"));
  const s = sorgu("day", "views,estimatedMinutesWatched", { startDate: gun(-9) });
  console.log(s.rows.length ? "BAŞARILI. Son gün: " + s.rows[s.rows.length - 1].join(" | ") : "İzin var ama veri gelmedi.");
}

/** 2. ADIM: Bir kez çalıştırılır. Verileri yazar ve her akşam için zamanlar. */
function kur() {
  guncelle();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "guncelle").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("guncelle").timeBased().everyDays(1).atHour(19).nearMinute(30).create();
  console.log("KURULDU. Tablo her akşam 19.30 civarında yenilenecek.");
}

/** Bütün sayfaları yeniler. Bir bölüm hata verirse ötekiler yine yazılır. */
function guncelle() {
  const durum = [["Son çalışma", Utilities.formatDate(new Date(), "Europe/Istanbul", "yyyy-MM-dd HH:mm")]];
  const bolum = (ad, is) => {
    try {
      const t = is();
      yaz(ad, t.basliklar, t.satirlar);
      durum.push([ad, t.satirlar.length + " satır"]);
      return t;
    } catch (h) {
      durum.push([ad, "HATA: " + h.message]);
      return null;
    }
  };
  const rapor = (boyut, olcu, ek) => () => tablo(sorgu(boyut, olcu, ek));

  const gunluk = bolum("Günlük", rapor("day", TEMEL, { sort: "day" }));
  const turler = bolum("Günlük tür", rapor("day,creatorContentType", "views,engagedViews,estimatedMinutesWatched,averageViewDuration", { sort: "day" }));
  const videolar = bolum("Videolar", () => adEkle(sorgu("video", TEMEL, { sort: "-views", maxResults: 200 })));
  bolum("Videolar 7 gün", () => adEkle(sorgu("video", TEMEL, { sort: "-views", maxResults: 200, startDate: gun(-9) })));
  bolum("Trafik 28 gün", rapor("insightTrafficSourceType", TRAFIK, { sort: "-views", startDate: gun(-30) }));
  bolum("Arama kelimeleri", rapor("insightTrafficSourceDetail", "views,estimatedMinutesWatched,averageViewDuration",
    { sort: "-views", maxResults: 25, startDate: gun(-30), filters: "insightTrafficSourceType==YT_SEARCH" }));
  if (videolar) {
    const yeniler = videolar.satirlar.slice().sort((a, b) => a[2] < b[2] ? 1 : -1).slice(0, 15);
    bolum("Video trafik", () => adEkle(sorgu("video,insightTrafficSourceType", TRAFIK, { filters: "video==" + yeniler.map(v => v[0]).join(",") })));
    bolum("İzlenme eğrisi", () => egri(yeniler));
  }
  bolum("Tıklama oranı", () => adEkle(sorgu("video", "videoThumbnailImpressions,videoThumbnailImpressionsClickRate,views", { sort: "-views", maxResults: 200 })));

  if (turler) {
    const dk = turler.satirlar.filter(r => /^video_?on_?demand$/i.test(r[1])).reduce((t, r) => t + r[4], 0);
    durum.push(["Uzun video toplam saat", Math.round(dk / 6) / 10]);
  }
  if (gunluk && gunluk.satirlar.length) {
    durum.push(["Verinin son günü", gunluk.satirlar[gunluk.satirlar.length - 1][0]]);
    durum.push(["Kazanılan eksi kaybedilen abone", gunluk.satirlar.reduce((t, r) => t + r[6] - r[7], 0)]);
  }
  yaz("Durum", ["Bilgi", "Değer"], durum);
  durum.forEach(d => console.log(d.join(": ")));
}

function gun(fark) {
  return Utilities.formatDate(new Date(Date.now() + fark * 864e5), "America/Los_Angeles", "yyyy-MM-dd");
}

function sorgu(boyut, olcu, ek) {
  const s = YouTubeAnalytics.Reports.query(Object.assign(
    { ids: "channel==" + KANAL, startDate: BASLANGIC, endDate: gun(0), dimensions: boyut, metrics: olcu }, ek));
  return { basliklar: s.columnHeaders.map(b => b.name), rows: s.rows || [] };
}

function tablo(s) {
  return { basliklar: s.basliklar, satirlar: s.rows };
}

/** İlk sütunu video olan rapora başlık, yayın tarihi ve süre ekler. */
function adEkle(s) {
  const kimlik = Array.from(new Set(s.rows.map(r => r[0]))), bilgi = {};
  for (let i = 0; i < kimlik.length; i += 50) {
    (YouTube.Videos.list("snippet,contentDetails", { id: kimlik.slice(i, i + 50).join(","), maxResults: 50 }).items || [])
      .forEach(v => { bilgi[v.id] = [v.snippet.title, v.snippet.publishedAt, v.contentDetails.duration]; });
  }
  return {
    basliklar: ["video", "başlık", "yayın", "süre"].concat(s.basliklar.slice(1)),
    satirlar: s.rows.map(r => [r[0]].concat(bilgi[r[0]] || ["(bulunamadı)", "", ""], r.slice(1)))
  };
}

/** Her video için izleyicinin yüzde kaçının kaldığı: 1. noktadan 100. noktaya. */
function egri(videolar) {
  const satirlar = videolar.map(v => {
    const s = sorgu("elapsedVideoTimeRatio", "audienceWatchRatio", { filters: "video==" + v[0] });
    const oran = s.rows.map(r => Math.round(r[1] * 1000) / 1000).slice(0, 100);
    return [v[0], v[1], v[3]].concat(oran, Array(100 - oran.length).fill(""));
  });
  return { basliklar: ["video", "başlık", "süre"].concat(Array.from({ length: 100 }, (_, i) => "%" + (i + 1))), satirlar: satirlar };
}

function yaz(ad, basliklar, satirlar) {
  const dosya = SpreadsheetApp.getActiveSpreadsheet();
  const sayfa = dosya.getSheetByName(ad) || dosya.insertSheet(ad);
  // Formül gibi başlayan yazılar (arama kelimeleri, başlıklar) düz metin kalsın.
  const guvenli = h => typeof h === "string" && /^[=+\-@]/.test(h) ? "'" + h : h;
  const veri = [basliklar].concat(satirlar).map(r => r.map(guvenli));
  sayfa.clearContents();
  sayfa.getRange(1, 1, veri.length, basliklar.length).setValues(veri);
  sayfa.setFrozenRows(1);
}
