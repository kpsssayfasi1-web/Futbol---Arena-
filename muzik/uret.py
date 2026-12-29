# -*- coding: utf-8 -*-
"""Arka plan müziği üretir (ACE-Step 1.5 XL turbo, MIT lisansı). Kurulum ve kurallar: muzik/README.md

  python3 muzik/uret.py --ruh gerilim --sure 64 --cikti chess-shorts/muzik/<id>.ogg
  python3 muzik/uret.py --ruh sinsi --sure 60 --ek "slower, more space" --tohum 2 --cikti ...
"""
import argparse, os, subprocess, tempfile

os.environ.setdefault("HF_HUB_DISABLE_XET", "1")   # ortamın ağı yalnız normal indirme adresine izin veriyor
MODEL = "ACE-Music/acestep-v15-xl-turbo-diffusers"
ORTAK = "instrumental, modern production, clean mix, "
# ad: (tarif, vuruş/dakika, ton). Orkestra, koro ve opera havası yok (kanal sahibi, 29 Aralık 2026).
RUHLAR = dict(
    gerilim=("dark electronic thriller, deep pulsing sub bass, distorted analog synth, industrial percussion, "
             "ticking hi-hats, heavy hits, dread building to a dramatic drop", 110, "C minor"),
    sinsi=("dark trap beat, 808 bass, muted electric guitar plucks, finger snaps, sneaky, confident, tense pauses, "
           "crisp hi-hats", 84, "F minor"),
    duygu=("intimate emotional ambient, lone soft piano, warm analog synth pad, slow lo-fi beat, vinyl texture, "
           "melancholic, heartfelt, swelling in the second half", 72, "A minor"),
    rekabet=("dark synthwave, driving arpeggiated synth bass, punchy electronic drums, competitive, determined, "
             "night race energy, rising tension", 118, "E minor"),
    gizem=("mysterious downtempo electronica, kalimba and muted bells, soft glitch beat, deep warm bass, curious, "
           "suspended, late night", 90, "D minor"),
    zafer=("epic hip hop beat, huge drums, rising synth brass stabs, distorted bass, triumphant, bold, powerful", 92,
           "G minor"),
)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ruh", choices=sorted(RUHLAR), required=True)
    ap.add_argument("--sure", type=float, required=True, help="saniye (en fazla 240)")
    ap.add_argument("--cikti", required=True)
    ap.add_argument("--tohum", type=int, default=1, help="aynı ruhun başka bir parçası için değiştir")
    ap.add_argument("--ek", default="", help="tarife eklenecek İngilizce sözler (konuya özel renk)")
    a = ap.parse_args()
    if not 10 <= a.sure <= 240:
        ap.error("--sure 10 ile 240 arasında olmalı")
    import torch, soundfile as sf
    from diffusers import AceStepPipeline
    torch.set_num_threads(os.cpu_count() or 4)
    p = AceStepPipeline.from_pretrained(MODEL, torch_dtype=torch.bfloat16, low_cpu_mem_usage=True)
    p.vae.to(torch.float32)
    decode = p.vae.decode
    p.vae.decode = lambda z, *k, **w: decode(z.float(), *k, **w)
    tarif, bpm, ton = RUHLAR[a.ruh]
    with torch.no_grad():
        x = p(prompt=ORTAK + tarif + (", " + a.ek if a.ek else ""), lyrics="[Instrumental]", audio_duration=a.sure,
              num_inference_steps=8, bpm=bpm, keyscale=ton, timesignature="4",
              generator=torch.Generator().manual_seed(a.tohum * 1000 + ord(a.ruh[0]))).audios[0]
    x = x.float().cpu().numpy()
    os.makedirs(os.path.dirname(os.path.abspath(a.cikti)), exist_ok=True)
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, "m.wav")
        sf.write(wav, x.T if x.shape[0] < 8 else x, 48000)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, a.cikti], check=True)
    print("MÜZİK HAZIR:", a.cikti)


if __name__ == "__main__":
    main()
