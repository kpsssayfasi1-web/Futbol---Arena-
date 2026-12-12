# Procedural ambient bed: slow D-dorian pad + low drone + soft cave air, long reverb.
import numpy as np, sys, wave
SR = 44100
dur = float(sys.argv[1]); out = sys.argv[2]
N = int(dur * SR); t = np.arange(N) / SR
rng = np.random.default_rng(7)

def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X, len(x))

def note(freq, start, length, amp):
    n0 = int(start * SR); n1 = min(N, int((start + length) * SR))
    if n1 <= n0: return np.zeros(0), n0
    tt = np.arange(n1 - n0) / SR
    env = np.minimum(1, tt / 4.0) * np.minimum(1, (length - tt) / 5.0)
    env = np.clip(env, 0, 1) ** 1.5
    sig = np.zeros_like(tt)
    for det in (-0.35, 0.0, 0.4):  # soft detuned voices
        f = freq * (1 + det / 100)
        ph = rng.uniform(0, 2 * np.pi)
        sig += np.sin(2 * np.pi * f * tt + ph) + 0.25 * np.sin(4 * np.pi * f * tt + ph) + 0.08 * np.sin(6 * np.pi * f * tt)
    return sig * env * amp, n0

L = np.zeros(N); R = np.zeros(N)
# drone D2 + A2, slowly breathing
drone = (np.sin(2*np.pi*73.42*t) + 0.6*np.sin(2*np.pi*110.0*t+1) + 0.3*np.sin(2*np.pi*146.83*t+2))
drone *= 0.55 + 0.15*np.sin(2*np.pi*t/23.0)
L += 0.10*drone; R += 0.10*drone
# chord cycle (D dorian, calm, slightly mysterious)
chords = [[146.83, 220.0, 293.66, 349.23],   # Dm
          [116.54, 174.61, 233.08, 293.66],  # Bb
          [130.81, 196.0, 261.63, 329.63],   # C
          [146.83, 220.0, 261.63, 349.23],   # Dm7-ish
          [110.0, 164.81, 220.0, 261.63],    # Am
          [116.54, 174.61, 220.0, 293.66]]   # Bbmaj7
step = 14.0; i = 0; s = 0.0
while s < dur:
    ch = chords[i % len(chords)]
    for k, f in enumerate(ch):
        sig, n0 = note(f, s + 0.3*k, step + 6, 0.045 / (1 + 0.3*k))
        pan = 0.3 + 0.4 * (k % 2)
        L[n0:n0+len(sig)] += sig * (1 - pan); R[n0:n0+len(sig)] += sig * pan
    # sparse high bell-like tone
    if i % 2 == 1:
        f = ch[-1] * 2
        n0 = int((s + 6) * SR); ln = int(7 * SR)
        if n0 + ln < N:
            tt = np.arange(ln) / SR
            b = (np.sin(2*np.pi*f*tt) + 0.3*np.sin(2*np.pi*f*2.76*tt)) * np.exp(-tt/2.2) * 0.02
            L[n0:n0+ln] += b*0.7; R[n0:n0+ln] += b*0.3
    s += step; i += 1
# cave air
air = lowpass(rng.standard_normal(N), 400) * (0.6 + 0.4*np.sin(2*np.pi*t/37.0))
L += 0.015*air; R += 0.015*np.roll(air, 2000)
L = lowpass(L, 2500); R = lowpass(R, 2500)
# reverb: convolve with decaying noise IR (stereo decorrelated)
def reverb(x, seed):
    r = np.random.default_rng(seed); ln = int(3.5*SR)
    ir = r.standard_normal(ln) * np.exp(-np.arange(ln)/SR/1.1); ir = lowpass(ir, 3000); ir /= np.sqrt((ir**2).sum())
    M = len(x) + ln
    y = np.fft.irfft(np.fft.rfft(x, M) * np.fft.rfft(ir, M), M)[:len(x)]
    return 0.6*x + 0.8*y
L = reverb(L, 1); R = reverb(R, 2)
# fade in/out
fi = int(2*SR); fo = int(8*SR)
for ch in (L, R):
    ch[:fi] *= np.linspace(0, 1, fi); ch[-fo:] *= np.linspace(1, 0, fo)
st = np.stack([L, R], 1); st /= np.abs(st).max() * 1.12
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print('ok', dur)
