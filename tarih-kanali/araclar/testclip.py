import sys, subprocess, time, numpy as np, cv2, canli, hareket
name, d, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
sc = canli.Scene(name, hareket.S[name])
if out.endswith('.jpg'):
    ts = [float(x) for x in sys.argv[4].split(',')]
    fr = [cv2.resize(sc.render(t, d), (960, 540)) for t in ts]
    while len(fr) % 2: fr.append(np.zeros_like(fr[0]))
    cv2.imwrite(out, np.vstack([np.hstack(fr[i:i + 2]) for i in range(0, len(fr), 2)]), [cv2.IMWRITE_JPEG_QUALITY, 85]); sys.exit()
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1920x1080', '-r', '30', '-i', '-',
                       '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
t0 = time.time(); n = int(d * 30)
for i in range(n): ff.stdin.write(sc.render(i / 30, d).tobytes())
ff.stdin.close(); ff.wait(); print(name, 'ms/frame %.0f' % ((time.time() - t0) / n * 1000))
