# SlimSAM (ONNX) point-prompt segmentation with cached image embeddings.
import os, numpy as np, cv2, onnxruntime as ort
R = '/tmp/claude-0/s/744081443849/scratchpad'
MD = R + '/models/sam/onnx'
CACHE = R + '/cache'; os.makedirs(CACHE, exist_ok=True)
_enc = _dec = None
MEAN = np.array([0.485, 0.456, 0.406], np.float32); STD = np.array([0.229, 0.224, 0.225], np.float32)
W, H = 1920, 1080
def _sess():
    global _enc, _dec
    if _enc is None:
        o = ort.SessionOptions(); o.intra_op_num_threads = 4
        _enc = ort.InferenceSession(MD + '/vision_encoder.onnx', o)
        _dec = ort.InferenceSession(MD + '/prompt_encoder_mask_decoder.onnx', o)
    return _enc, _dec
def image(name):
    return cv2.resize(cv2.imread(f'{R}/gorseller/{name}.png'), (W, H), interpolation=cv2.INTER_AREA)
def embed(name):
    p = f'{CACHE}/{name}_sam.npz'
    if os.path.exists(p):
        z = np.load(p); return z['e'], z['pe']
    enc, _ = _sess()
    im = image(name)[:, :, ::-1].astype(np.float32) / 255.0
    s = 1024 / max(W, H); nw, nh = int(round(W * s)), int(round(H * s))
    im = cv2.resize(im, (nw, nh), interpolation=cv2.INTER_LINEAR)
    im = (im - MEAN) / STD
    pad = np.zeros((1024, 1024, 3), np.float32); pad[:nh, :nw] = im
    e, pe = enc.run(None, {'pixel_values': pad.transpose(2, 0, 1)[None]})
    np.savez(p, e=e, pe=pe); return e, pe
def mask(name, pos, neg=(), pick=None):
    """pos/neg: lists of (x,y) in 1920x1080 space. Returns uint8 mask 0/255."""
    e, pe = embed(name); _, dec = _sess()
    s = 1024 / max(W, H)
    pts = [(x * s, y * s) for x, y in list(pos) + list(neg)]
    lab = [1] * len(pos) + [0] * len(neg)
    iou, m = dec.run(None, {'input_points': np.array(pts, np.float32)[None, None], 'input_labels': np.array(lab, np.int64)[None, None],
                            'image_embeddings': e, 'image_positional_embeddings': pe})
    k = int(np.argmax(iou[0, 0])) if pick is None else pick
    lo = m[0, 0, k]                                           # 256x256 logits over the padded 1024 square
    up = cv2.resize(lo, (1024, 1024), interpolation=cv2.INTER_LINEAR)
    nh, nw = int(round(H * s)), int(round(W * s))
    up = cv2.resize(up[:nh, :nw], (W, H), interpolation=cv2.INTER_LINEAR)
    return ((up > 0) * 255).astype(np.uint8), float(iou[0, 0, k])
