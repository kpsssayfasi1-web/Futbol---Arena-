import sys, json, time, cv2, numpy as np
sys.path.insert(0, '.')
import render
plan = json.load(open('plan.json'))
for s in plan['subs']: s['rgba'] = None
TS = [float(x) for x in sys.argv[2:]]; out = []
for T in TS:
    t0 = time.time(); f = render.make_frame(plan, T); print(T, '%.2fs' % (time.time() - t0), flush=True)
    out.append(cv2.resize(f, (640, 360)))
while len(out) % 3: out.append(np.zeros_like(out[0]))
rows = [np.hstack(out[i:i + 3]) for i in range(0, len(out), 3)]
cv2.imwrite(sys.argv[1], np.vstack(rows))
