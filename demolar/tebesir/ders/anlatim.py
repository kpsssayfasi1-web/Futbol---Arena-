"""Geçici (ücretsiz, yerel) sesle anlatım: cümleler ayrı seslendirilir, kelime anları cümle içi harf payından bulunur.
-> cikti/anlatim.wav, cikti/anlatim.json"""
import json, re, wave, numpy as np
from piper_tts import PiperVoice, SynthesisConfig
METIN = ["İsveç, bin altı yüz yirmi sekiz.", "Dünyanın en güçlü savaş gemilerinden biri denize açılıyor.", "Adı Vasa.", "Üstünde altmış dört top var.", "Ama daha ilk yolculuğunda batıyor!", "Neden?", "Çünkü ağırlık çok yukarıda.", "Toplar iki kat, dipteki taş ise az.", "Hafif bir rüzgâr yetiyor.", "Gemi yana yatıyor, top deliklerinden su doluyor.", "Yolculuk yalnızca bin üç yüz metre sürüyor."]
ARA = [.16, .14, .18, .16, .22, .22, .18, .18, .14, .24, 0]
if __name__ == '__main__':
    v = PiperVoice.load('cikti/ses-model/dfki.onnx'); par, kel, t = [], [], .12; sr = v.config.sample_rate; par.append(np.zeros(int(t * sr)))
    for i, (c, a) in enumerate(zip(METIN, ARA)):
        x = np.concatenate([q.audio_float_array for q in v.synthesize(c, SynthesisConfig(length_scale=.92, noise_scale=.5))]); g = np.flatnonzero(np.abs(x) > .02); x = x[max(0, g[0] - 300):g[-1] + 900]
        ks = c.split(); ag = [len(re.sub(r'\W', '', k)) + 1.2 + (2.2 if k[-1] in ',' else 0) for k in ks]; u = t
        for k, w in zip(ks, ag): d = len(x) / sr * w / sum(ag); kel.append([i, k, round(u, 3), round(u + d, 3)]); u += d
        par += [x, np.zeros(int(a * sr))]; t += len(x) / sr + int(a * sr) / sr
    x = np.concatenate(par); x /= np.abs(x).max(); w = wave.open('cikti/anlatim.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 30000).astype('<i2').tobytes()); w.close(); json.dump(kel, open('cikti/anlatim.json', 'w'), ensure_ascii=False)
    print(round(t, 2), 'sn'); print(' '.join(f'{k}@{a:.1f}' for _, k, a, _ in kel))
