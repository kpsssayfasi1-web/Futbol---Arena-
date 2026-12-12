# Derinkuyu kapak promptları

Kanalın kilitli stiliyle (ortak/stil.md) kapak için ayrıca üretilecek görseller. Kapak kuralları: tek büyük konu, yakın kamera, sert ışık-gölge, yazı için bir tarafta sakin boş alan.

**Yöntem 1 (önerilen):** Görsel yazısız üretilir, Claude kalın kapak yazısını `araclar/kapak.py` ile ekler. Türkçe harfler (İ, Ş, Ğ, Ç) kusursuz çıkar.
**Yöntem 2:** Promptun sonuna "Yazılı ek" satırı eklenir, yazıyı uygulama çizer. Harf hatası çıkabilir; kontrol et.

Her promptun sonuna aynı **kapak eki** gelir:

```
YouTube thumbnail composition: one big, clear subject seen close up, strong contrast between warm orange lamp light and deep night-blue shadows, rich saturated colors, crisp details that stay readable when the image is very small. Color palette: soft rose-beige tuff, apricot ochre, terracotta red, earth brown, deep night blue, turquoise accents, warm orange lamp light. 16:9.
```

Yazısız sürümde en sona: `no text, no letters, no numbers, no watermark.`

## 1. İÇERİDEN KİLİTLİ

```
Low-poly 3D diorama in the style of a cozy mobile game: simple faceted shapes, smooth flat shading, soft ambient occlusion, gentle fog. Close cutaway of an underground tuff tunnel that fills the whole frame. On the right half, a giant round rolling stone door with a hole in its center has almost sealed the passage; blinding warm golden light leaks through the thin gap beside it. Behind the gap a small low-poly girl in Byzantine-era clothing peeks out, her round toy-like head with two small black dot eyes, short line eyebrows raised in fear and a thin worried line mouth. Two small open clay oil lamps with single flames glow in wall niches. The left third of the image is calm, darker rock wall with empty space.
```

Yazılı ek: `Large bold title text "İÇERİDEN KİLİTLİ" on the empty left side, chunky rounded cream letters with a thick dark navy outline and a soft drop shadow, the word "KİLİTLİ" in golden yellow, spelled exactly like this with Turkish letters.`

## 2. SESİNİ ÇIKARMA!

```
Low-poly 3D diorama in the style of a cozy mobile game: simple faceted shapes, smooth flat shading, soft ambient occlusion. A close cutaway cross-section that fills the whole frame: at the top, the boots and spears of Arab soldiers walking on a village street, cropped by the frame; below a thin layer of tuff rock, a tiny low-ceiling cave where a Byzantine family huddles together lit by one small open clay oil lamp. In front, the father holds one finger to his lips to say "hush"; the mother and two children look up at the ceiling in fear. Their round toy-like heads have two small black dot eyes, short line eyebrows and thin line mouths showing fear. A goat lies quietly beside them with a natural goat face. The thick rock band between the street and the cave is calm and empty across the frame.
```

Yazılı ek: `Large bold title text "SESİNİ ÇIKARMA!" across the rock band between the street and the cave, chunky rounded golden yellow letters with a thick dark navy outline and a soft drop shadow, spelled exactly like this with Turkish letters.`

## 3. 85 METRE AŞAĞIDA

```
Low-poly 3D diorama in the style of a cozy mobile game: simple faceted shapes, smooth flat shading, gentle fog. A dramatic vertical cutaway looking down a very deep, narrow ventilation shaft cut into layered rose-beige tuff, many floors of small carved rooms on both sides fading from warm daylight at the top to deep night blue at the bottom. At the very bottom, far below, one tiny low-poly figure holds up a small open clay oil lamp, a single warm point of light in the darkness. The right third of the image is plain dark rock with empty space.
```

Yazılı ek: `Large bold title text "85 METRE" with "AŞAĞIDA" below it on the empty right side, chunky rounded letters with a thick dark navy outline and a soft drop shadow, "85 METRE" in golden yellow and "AŞAĞIDA" in cream, spelled exactly like this with Turkish letters.`

## 4. EVİNİN ALTINDAN ŞEHİR ÇIKTI!

```
Low-poly 3D diorama in the style of a cozy mobile game: simple faceted shapes, smooth flat shading, soft ambient occlusion. Close view inside a small 1960s Cappadocian village house: a villager in a flat cap and vest has just broken through the stone back wall with a sledgehammer. Through the jagged hole a huge glowing underground city opens up below: many levels of carved rooms, staircases and passages lit by warm orange oil lamps, fading into night-blue depth. The villager stands on the left, seen from behind and slightly to the side, his round toy-like head turned so his two small black dot eyes and line eyebrows raised high in shock are visible, thin line mouth. Dust floats in a beam of light from a single hanging bulb. The top edge is calm, plain wall and ceiling with empty space.
```

Yazılı ek: `Large bold title text "EVİNİN ALTINDAN" with "ŞEHİR ÇIKTI!" below it along the top, chunky rounded cream letters with a thick dark navy outline and a soft drop shadow, "ŞEHİR ÇIKTI!" in golden yellow, spelled exactly like this with Turkish letters.`
