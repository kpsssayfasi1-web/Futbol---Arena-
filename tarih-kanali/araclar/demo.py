import sys, subprocess, time, numpy as np
sys.path.insert(0, '.')
import parallax
from hareket import S, WARM
SHOTS = {
 's004': (dict(S['s004'], light=0.13), dict(split=0.44, tz=(0.0, 0.075), tx=(18, -22), ty=(4, -4), pivot=0.55, focus=(0.74, 0.6), dof=9, center=(980, 560))),
 's012': (dict(S['s012'], light=0.14), dict(split=0.78, tz=(0.0, 0.05), tx=(-70, 40), ty=(6, -6), pivot=0.45, focus=(0.88, 0.15), dof=7, bloom=0.45, center=(1150, 640))),
}
out = sys.argv[1]; d = float(sys.argv[2]) if len(sys.argv) > 2 else 5.0
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '30', '-i', '-',
                       '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for name in sys.argv[3:] or SHOTS:
    spec, cam = SHOTS[name]; sh = parallax.Shot(name, spec, cam); t0 = time.time()
    for i in range(int(d * 30)):
        fr = sh.render(i / 30, d)
        k = min(1, i / 9, (d * 30 - 1 - i) / 9)          # short dip between shots
        ff.stdin.write((fr * (0.15 + 0.85 * k) if k < 1 else fr).astype(np.uint8).tobytes())
    print(name, 'ms/frame %.0f' % ((time.time() - t0) / (d * 30) * 1000), flush=True)
ff.stdin.close(); ff.wait()
