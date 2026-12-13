# LaMa (ONNX, CPU) inpainting for the background behind moving cut-outs.
import numpy as np, cv2, onnxruntime as ort
MODEL = '/tmp/claude-0/s/744081443849/scratchpad/models/lama/lama_fp32.onnx'
_s = None
def _sess():
    global _s
    if _s is None:
        o = ort.SessionOptions(); o.intra_op_num_threads = 4
        _s = ort.InferenceSession(MODEL, o)
    return _s

def _run(crop, m):
    """crop BGR uint8 (512x512), m uint8 0/255 -> BGR uint8"""
    x = crop[:, :, ::-1].astype(np.float32).transpose(2, 0, 1)[None] / 255.0
    k = (m > 127).astype(np.float32)[None, None]
    y = _sess().run(None, {'image': x, 'mask': k})[0][0].transpose(1, 2, 0)
    if y.max() <= 1.5: y = y * 255
    return np.clip(y, 0, 255).astype(np.uint8)[:, :, ::-1]

def inpaint(img, hole, ctx=1.7):
    """img BGR uint8 HxW, hole uint8 mask. Each hole region is filled from a square crop around it."""
    H, W = hole.shape; out = img.copy()
    n, lab, st, _ = cv2.connectedComponentsWithStats((hole > 0).astype(np.uint8))
    for i in range(1, n):
        x, y, w, h = st[i, :4]
        side = int(max(w, h) * ctx) + 32; side = min(side, H)
        cx, cy = x + w / 2, y + h / 2
        x0 = int(min(max(cx - side / 2, 0), W - side)); y0 = int(min(max(cy - side / 2, 0), H - side))
        crop = out[y0:y0 + side, x0:x0 + side]; m = ((lab[y0:y0 + side, x0:x0 + side] == i) * 255).astype(np.uint8)
        r = _run(cv2.resize(crop, (512, 512), interpolation=cv2.INTER_AREA), cv2.resize(m, (512, 512), interpolation=cv2.INTER_NEAREST))
        r = cv2.resize(r, (side, side), interpolation=cv2.INTER_CUBIC)
        a = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 2)[:, :, None]
        out[y0:y0 + side, x0:x0 + side] = (crop * (1 - a) + r * a).astype(np.uint8)
    return out
