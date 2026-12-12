import sys, time, numpy as np, cv2, canli, hareket
names = sys.argv[2:]; rows = []
for n in names:
    t0 = time.time(); sc = canli.Scene(n, hareket.S[n]); t1 = time.time()
    a = sc.render(0.25, 4.0); t2 = time.time(); b = sc.render(1.9, 4.0)
    print(n, 'prep %.1fs frame %.0fms' % (t1 - t0, (t2 - t1) * 1000), flush=True)
    r = np.hstack([cv2.resize(a, (800, 450)), cv2.resize(b, (800, 450))])
    cv2.putText(r, n, (10, 440), 0, 1.5, (0, 255, 255), 4); rows.append(r)
for k in range(0, len(rows), 3):
    cv2.imwrite(f'{sys.argv[1]}_{k // 3}.jpg', np.vstack(rows[k:k + 3]), [cv2.IMWRITE_JPEG_QUALITY, 80])
