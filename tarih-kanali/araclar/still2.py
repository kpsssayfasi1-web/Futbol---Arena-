import sys, json, cv2, numpy as np, time
sys.path.insert(0, '.')
import render
plan = json.load(open(sys.argv[1])); ts = [float(x) for x in sys.argv[3:]]
fr = []
for T in ts:
    t0 = time.time(); f = render.make_frame(plan, T); print(T, '%.0f ms' % ((time.time() - t0) * 1000), flush=True)
    cv2.putText(f, f'{T:.1f}', (20, 1060), 0, 1.6, (0, 255, 255), 4); fr.append(cv2.resize(f, (960, 540)))
while len(fr) % 2: fr.append(np.zeros_like(fr[0]))
rows = [np.hstack(fr[i:i + 2]) for i in range(0, len(fr), 2)]
cv2.imwrite(sys.argv[2], np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 82])
