# Depth Anything (ONNX, CPU): relative depth, near = 1, far = 0. Cached per image.
import os, numpy as np, cv2, onnxruntime as ort
MODEL = '/tmp/claude-0/s/744081443849/scratchpad/models/depth/onnx/model.onnx'
CACHE = '/tmp/claude-0/s/744081443849/scratchpad/cache'
_s = None
def depth(name, img):
    p = f'{CACHE}/{name}_depth.npy'
    if os.path.exists(p): return np.load(p)
    global _s
    if _s is None: _s = ort.InferenceSession(MODEL)
    H, W = img.shape[:2]; h, w = 518, 518 * W // H // 14 * 14
    x = cv2.resize(img[:, :, ::-1], (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    d = _s.run(None, {'pixel_values': x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]
    d = cv2.resize(d, (W, H), interpolation=cv2.INTER_CUBIC)
    d = (d - np.percentile(d, 1)) / (np.percentile(d, 99.5) - np.percentile(d, 1) + 1e-6)
    d = np.clip(d, 0, 1).astype(np.float32)
    np.save(p, d); return d
