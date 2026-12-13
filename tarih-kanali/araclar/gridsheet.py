import sys, cv2, numpy as np
R='/tmp/claude-0/s/744081443849/scratchpad'
def thumb(name):
    im = cv2.resize(cv2.imread(f'{R}/gorseller/{name}.png'), (1920, 1080))
    for x in range(0, 1920, 100):
        cv2.line(im, (x, 0), (x, 1079), (255, 255, 255) if x % 500 else (0, 255, 255), 1)
    for y in range(0, 1080, 100):
        cv2.line(im, (0, y), (1919, y), (255, 255, 255) if y % 500 else (0, 255, 255), 1)
    for x in range(0, 1920, 200):
        for y in range(0, 1080, 200):
            cv2.putText(im, f'{x//100},{y//100}', (x + 4, y + 26), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 0), 4)
            cv2.putText(im, f'{x//100},{y//100}', (x + 4, y + 26), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (255, 255, 255), 2)
    cv2.putText(im, name, (20, 1060), cv2.FONT_HERSHEY_SIMPLEX, 2.2, (0, 0, 0), 8)
    cv2.putText(im, name, (20, 1060), cv2.FONT_HERSHEY_SIMPLEX, 2.2, (0, 255, 255), 3)
    return cv2.resize(im, (960, 540), interpolation=cv2.INTER_AREA)
names = sys.argv[2:]
while len(names) % 4: names.append(None)
rows = []
for i in range(0, len(names), 2):
    rows.append(np.hstack([thumb(n) if n else np.zeros((540, 960, 3), np.uint8) for n in names[i:i + 2]]))
cv2.imwrite(sys.argv[1], np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80])
