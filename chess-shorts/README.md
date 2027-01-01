# Satranç Shorts Üretici

> 31 Aralık 2026'dan beri yeni Shorts `film/` motoruyla üretilir (`film/README.md`, `SHORTS-STANDARDI.md`). Aşağısı eski görünümün çizimini ve
> hâlâ kullanılan doğrulama, ses ve altyazı araçlarını anlatır.

Senaryo dosyasından (JSON) 1080x1920, 60 fps, seslendirmeli YouTube Shorts videosu, Shorts kapak görseli ve
YouTube yükleme bilgileri (3 başlık, açıklama, hashtag, etiket) üretir.

**Ekranda neler var:** animasyonlu kanal maskotu (mimikler, göz kırpma, sese göre ağız hareketi) ·
kelime kelime açılan konuşma balonu (vurgulu kelimeler) · Stockfish ile hesaplanan, kayan değerlendirme barı ·
taşların süzülerek oynaması, alma efekti, şah parlaması, mat olan şahın devrilmesi ·
`!!` `!` `★` `!?` `?!` `?` `??` rozetleri ve "MUHTEŞEM / BÜYÜK HATA" etiketleri ·
oklar ve kare vurguları · PAT!/MAT! damgaları · geri sayım · geri sarma · konfeti · kamera zoom ·
hamle şeridi · "Takip et" kapanışı · telifsiz, kodla üretilmiş ses efektleri ve fon.

**Animasyonlar:** yaylanarak oturan değerlendirme barı ve "+3.2 / −4.1 / M3" değişim çipi · hareket eden taşın
iz bırakması, inişte esneme ve toz bulutu · tahtada periyodik ışık süzülmesi · nabız gibi parlayan oklar ·
`!!` `!` `★` için dönen ışın patlaması, `?` `??` için sallanma · tahtayı kapatmayan "DÜŞÜN" süre çubuğu ·
maskotun üstünde duyguya göre küçük ifadeler (?, !, ter damlası, gözyaşı, pırıltı).

**Shorts güvenli alanı:** tahta sağda x=950'de biter; YouTube'un beğen/yorum/paylaş düğmeleri taşları kapatmaz.

> Kanal formatları, ev kuralları ve yeni oturum başlangıç cümleleri: [FORMATLAR.md](FORMATLAR.md)

## Kurulum

```bash
cd chess-shorts
npm install
sudo apt-get install -y stockfish ffmpeg   # Stockfish ve ffmpeg gerekli
# Chromium için: npx playwright install chromium   (bu ortamda hazır)
```

## Kullanım

```bash
node src/render.js scripts/saavedra.json                 # -> output/saavedra.mp4
node src/render.js scripts/englund.json --name "KANAL ADI" --handle @kanaliniz
node src/render.js scripts/saavedra.json --stills 3,20,45 # sadece kontrol kareleri (PNG)
node src/render.js scripts/x.json --music none            # fon müziği kapalı (veya --music muzik.mp3)
node src/render.js scripts/x.json --cover                 # sadece kapak (output/x_kapak.jpg)
node src/render.js scripts/x.json --no-cover --fps 30     # kapaksız, 30 fps
npm test
```

Her render şunları da yazar:

* `output/<video>_kapak.jpg` — 1080x1920 Shorts kapağı.
* `yayin/<video>.md` — 3 başlık önerisi (karakter sayısıyla), açıklama, hashtag'ler, etiketler, sabit yorum.
  YouTube sınırları (başlık ≤100, etiketler ≤500 karakter, ≤15 hashtag) otomatik kontrol edilir.
* `seslendirme/<video>.md` — seslendirme metni ve ElevenLabs komutları.

Önizleme: render bir kez çalıştıktan sonra `renderer/index.html?video=saavedra` dosyasını tarayıcıda aç
(oynat/ileri sar).

## Seslendirme

* `seslendirme/<video>.md` — her satırın zamanı, tonu ve ElevenLabs'e verilecek etiketli metni.
* Ses dosyalarını `vo/<video>/01.mp3, 02.mp3 ...` olarak koy. Varsa sahne süreleri sese göre ayarlanır,
  maskotun ağzı sesin şiddetine göre hareket eder. Yoksa okuma hızına göre tahmini süre kullanılır.
* `node src/tts.js scripts/<video>.json` — TTS komutlarını listeler (kare adları "ce sekiz" diye okunur).
* Ton: varsayılan `minimal`: satır başına en fazla bir hafif etiket (`[warmly]`, `[curious]`, `[serious]`),
  fısıltı ve heyecan yok; ünlemler noktaya, BÜYÜK HARF kelimeler normale çevrilir. Diğer stiller: `plain`
  (etiketsiz), `calm` (eski videolar, `[softly]` içerir), `energetic` (coşkulu).
* `node src/tts.js scripts/<video>.json --generate` — eksik ses dosyalarını ElevenLabs ile üretir.

## Pozisyondan mata: devamını kurgulamak

```bash
node src/mateline.js "<fen>" [--moves "c7 Rd6+"] [--depth 24]
```

Stockfish her iki tarafı da oynar: saldıran en hızlı matı, savunan en uzun direnişi seçer; çıktıdaki hamleleri
sahnelere (`moves`, hızlı bitiş için `"fast": true`) koyarak "normal bir pozisyon... birkaç hamle sonra mat"
videosu kurgulanır. Örnek: `scripts/lasker.json` (Ed. Lasker - Thomas 1912, vezir fedası ve şah avı).

## Handikap maçları

```bash
node src/handicap.js --name vezirsiz --remove d1 [--strong-depth 18] [--weak-skill 5] [--weak-depth 10]
```

Taş eksik taraf tam güçte Stockfish, karşısı düşük beceri seviyesinde Stockfish'tir. Maç bir kez oynanır ve
`maclar/<ad>.json`'a ayarlarla birlikte yazılır; aynı adla yeniden oynatılamaz (sonuç seçilmez).

## Kendi bulmacalarımız

```bash
node src/puzzlegen.js --games 80 --seed 1        # Stockfish kendi kendine oynar, taktikleri bulur
node src/puzzle2script.js 0 3 --theme walnut     # 0. adaydan scripts/bulmaca-03.json üretir
```

* Üretici, Stockfish'in çeşitli açılışlardan, ara sıra insan gibi hata yaparak oynadığı oyunlardaki her
  pozisyonu tarar; 2-4 hamlede mat ya da tek kazandıran hamle olan pozisyonları aday seçer.
* Adaylar derin analizle yeniden kontrol edilir: ilk hamle **tek çözüm** olmalı (ikinci en iyi hamle aynı
  hızda mat etmemeli / belirgin şekilde zayıf olmalı). Sonuç `puzzles/candidates.json` içinde güzellik
  puanına göre sıralanır (feda, sessiz hamle, terfi, az taş...).
* `puzzle2script.js` hazır bir senaryo şablonu yazar (kanca, süre sayacı, adım adım çözüm, MAT damgası,
  kapanış, kapak). Yayınlamadan önce `say`/`caption` satırlarını ve `youtube` bölümünü elden geçir.

## Yeni video yazmak

`scripts/` içindeki dosyaları kopyala. Sahne alanları:

| Alan | Açıklama |
|------|----------|
| `say` | Seslendirme metni (konuşma dili; kareleri `c8` yazabilirsin) |
| `caption` | Balondaki yazı. `*vurgu*` sarı işaretlenir. Notasyon Türkçe: Ş V K F A |
| `mood` | `neutral smile excited shock think smug worried sad` (maskot + ses tonu) |
| `move` / `moves` | İngilizce SAN (`Nf3`, `c8=R`); chess.js ile doğrulanır |
| `glyph` | Son hamleye rozet: `!!` `!` `★` `!?` `?!` `?` `??` |
| `arrows` | `[["c8","a8","red"]]` — renkler: green red yellow blue |
| `highlights` | `[["c6","green"]]` |
| `banner` | `{"text":"PAT!","color":"red"}` (red gold green blue) |
| `fx` | `["shake","flash","confetti"]` |
| `zoom` | `{"square":"c8","scale":1.15}` |
| `timer` | Saniye cinsinden "durdur ve düşün" sayacı |
| `mark` / `goto` | Pozisyonu işaretle / oraya geri sar (alternatif varyant göstermek için) |
| `fast` | `true`: çok hamleli sahne hızlı oynar, "HIZLI İLERİ" / "MATA n HAMLE" sayacı görünür |
| `cta` | `true` ise kapanış kartı ("Takip et"; yatay videoda "Abone ol") |
| `chapter` + `fen` | Yeni bölüm: tahta bu pozisyona geçer, "BÖLÜM N" kartı çıkar (uzun dersler) |
| `chaptersDone` | `true`: bölümler bitti, liste hepsini ✓ gösterir (kapanış sahnesi) |
| `kalite` (senaryonun üstünde) | `2`: 3B masada güçlendirilmiş ışık, malzeme, gölge ve hafif tahta yansıması (`renderer3d/quality.js`); yoksa eski çizim |
| `tts` | Seslendirme komutunu elle yazmak için (isteğe bağlı) |
| `threat` | Saldırı altındaki taşların kareleri: taş iki kez kısa titrer, karesi kırmızı parlar (`threatAt`: sahne başından saniye) |
| `movesAt` | Çok hamleli sahnede her hamlenin başlama anı (sahne başından saniye), anlatımla eşlemek için |
| `arrowsAt` | Okların sırayla çizileceği anlar (sahne başından saniye), anlatımla eşlemek için. Ok renkleri: kırmızı saldırı, yeşil iyi hamle/koruma, mavi plan, sarı dikkat |
| `theme` | Bu sahnede başka bir tahta teması (nadiren) |

Başlık seviyesinde: `layout` (`portrait` = 1080x1920 Shorts, varsayılan; `landscape` = 1920x1080 uzun video,
bölüm listesi ve 1280x720 kapakla), `title`, `subtitle`, `fen`, `orientation` (white/black), `theme` (walnut/marble/burgundy/lavender/neon/paper/coral/slate/royal/emerald/ocean),
`pieceSet` (cburnett/merida/mpchess/celtic; chessnut eski videolarda), `channel: {name, handle}`, `style` (calm/energetic) ve:

**`cover`** — Shorts kapağı:

```json
"cover": {
  "scene": 8,                              // hangi sahnenin sonundaki pozisyon
  "lines": ["VEZİR ÇIKARMA!", "*KALE ÇIKAR!*"],  // dev başlık, *vurgu* renkli
  "chip": "1895'in efsane bulmacası",
  "arrows": [["c7","c8","green"]], "highlights": [["e1","red"]],
  "sticker": {"text": "PAT?", "color": "red", "side": "left"},   // red gold green blue teal
  "mascot": {"mood": "shock", "side": "right"},
  "badge": false, "lastMove": []
}
```

**`youtube`** — yükleme bilgileri:

```json
"youtube": {
  "titles": ["...", "...", "..."],
  "description": "...",
  "hashtags": ["#satranç", "#chesslab"],
  "tags": ["chesslab", "chess lab", "satranç", "satranç nasıl oynanır"],
  "pinnedComment": "..."
}
```

Açıklamanın sonuna kanal satırı ve hashtag'ler otomatik eklenir (eski 2B taş setlerinde taş atfı da).

## Lisanslar

* Taşlar: cburnett ve merida (GPLv2+), chessnut (Apache 2.0) — Lichess deposundan. Video açıklamasına
  "Satranç taşları: Colin M.L. Burnett (cburnett), GPLv2+" gibi bir atıf eklemen önerilir.
* Font: Poppins (SIL OFL) — `assets/fonts/OFL-Poppins.txt`. Video açıklamasında atıf gerekmez.
* Ses efektleri ve fon: bu projede kodla üretilir, telif yok.
