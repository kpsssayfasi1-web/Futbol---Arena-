import json, sys, cv2
sys.argv += []
import render
plan = json.load(open('plan.json'))
for T in sys.argv[1:]:
    f = render.make_frame(plan, float(T))
    cv2.imwrite(f'still_{T}.jpg', cv2.resize(f, (960, 540)), [cv2.IMWRITE_JPEG_QUALITY, 85])
