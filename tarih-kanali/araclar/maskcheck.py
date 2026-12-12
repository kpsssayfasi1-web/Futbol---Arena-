import sys, cv2, numpy as np, canli, hareket
names = [n for n in (sys.argv[2:] or hareket.S) if hareket.S[n].get('layers')]
COL = [(0, 255, 0), (255, 0, 255), (0, 200, 255), (255, 255, 0), (0, 0, 255), (255, 120, 0)]
thumbs = []
for n in names:
    im = canli.image(n); ov = im.copy()
    for i, L in enumerate(hareket.S[n]['layers']):
        m = canli.layer_mask(n, L) > 0
        ov[m] = (ov[m] * 0.35 + np.array(COL[i % 6]) * 0.65).astype(np.uint8)
    cv2.putText(ov, n, (20, 1050), cv2.FONT_HERSHEY_SIMPLEX, 2.5, (0, 255, 255), 6)
    thumbs.append(cv2.resize(ov, (640, 360)))
while len(thumbs) % 3: thumbs.append(np.zeros((360, 640, 3), np.uint8))
rows = [np.hstack(thumbs[i:i + 3]) for i in range(0, len(thumbs), 3)]
for k in range(0, len(rows), 3):
    cv2.imwrite(f'{sys.argv[1]}_{k // 3}.jpg', np.vstack(rows[k:k + 3]), [cv2.IMWRITE_JPEG_QUALITY, 82])
print(len(names))
