# Chess Lab — 3D Satranç Video Üreticisi

Bu proje, Chess Lab kanalının uzun videolarındaki 3D satranç sahnelerini **kodla** üretir.
Çıktı: 1920×1080, 30 fps, sesli `.mp4`.

Sohbette onaylanan son hâl budur:
- `dam` klibi → **Damiano matı** (Bölüm 1/7), ~19 sn
- `lolli` klibi → Damiano'dan **tarama geçişi** + **Lolli matı** (Bölüm 2/7), ~21 sn

---

## 1. Kurulum (Claude Code'da bir kez)

Gerekenler: Node.js 18+, Python 3 + numpy, ffmpeg.

```bash
npm install                      # playwright
npx playwright install chromium  # tarayıcı (3D çizim için)
pip install numpy                # ses üretimi
# ffmpeg yüklü değilse: apt-get install -y ffmpeg
```

Kendi Chrome'unu kullanmak istersen: `CHROME_PATH=/usr/bin/google-chrome node render/run.js dam`

## 2. Video üretme

```bash
node render/run.js dam            # -> out/dam.mp4
node render/run.js lolli          # -> out/lolli.mp4
node render/run.js dam --stills 5.3,13.5   # sadece kontrol kareleri (out/still_*.jpg)
```

Her render şunları yapar:
1. Her kareyi WebGL ile çizer (ekran kartı gerekmez, yazılımsal çizim).
2. Her taş inişine **tek bir tok ses (Ses C)** koyar (`audio/sfx.py`).
3. Görüntü + sesi `out/<klip>.mp4` olarak birleştirir.

Süre: 2 çekirdekli makinede saniyelik video başına ~20 sn (19 sn'lik klip ≈ 6 dk).

## 3. Klasör yapısı

| Dosya | Ne işe yarar |
|---|---|
| `src/engine.js` | 3D motor: taş modelleri, tahta, ışık, gölge, yansıma, tahta temaları |
| `src/scene.js` | Pozisyon + hamle zaman çizelgesi, taş hareket fiziği, temalar (A–D), yardımcılar |
| `src/fx.js` | Hamle yolu animasyonu, varış halkası, oklar, şah efekti (parlamasız) |
| `src/hud.js` | Maskot + tek satır konuşma balonu, hamle listesi, rozetler, kazanma barı, ŞAH MAT bandı |
| `src/clips.js` | Videoların senaryosu (hamle saatleri, anlatım, kamera). **Yeni bölümler buraya eklenir.** |
| `render/page.html`, `render/run.js` | Kareleri çizip videoya çeviren çalıştırıcı |
| `audio/sfx.py` | Kilitli hamle sesi (Ses C) |
| `assets/mascot.png` | Maskot (eski videodan kesildi, 184 px). **Daha net bir maskot görseliyle değiştirmen önerilir** (kare, en az 512×512). |
| `assets/Montserrat.ttf` | Yazı tipi (OFL lisanslı) |
| `CLAUDE.md` | Claude Code için kilitli stil kuralları ve yeni bölüm ekleme rehberi |

## 4. Claude Code'a nasıl iş verilir? (örnek komutlar)

- "CLAUDE.md'yi oku ve 3. bölüm olarak **Anastasia matını** ekle, `ana` adlı klip oluştur, geçişle Lolli'den bağla."
- "`dam` klibinde anlatım metnini şu cümlelerle değiştir: …"
- "7 mat desenini sırayla birleştiren tek uzun video üret."

Seslendirme (ElevenLabs) ayrı üretilir; balondaki anlatım metni ile ses aynı zamanlamaya getirilmelidir (bkz. CLAUDE.md → Anlatım).
