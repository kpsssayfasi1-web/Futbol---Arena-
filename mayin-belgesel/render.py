"""python render.py <çıktı> <en> <boy> <örnek> <iş parçacığı> <k/n | zaman,zaman...> [--preview]"""
import sys, os, math, time, bpy
import timeline as T, scene
out, w, h, spp, th, sel = sys.argv[1:7]; prev = '--preview' in sys.argv
S, apply, movers, _ = scene.build(prev); os.makedirs(out, exist_ok=True)
r = S.render; r.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = int(spp); c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.adaptive_min_samples = max(3, int(spp) - 1)
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'FAST'; c.denoising_prefilter = 'FAST'
c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 0; c.transparent_max_bounces = 2; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
c.light_sampling_threshold = .02; c.use_light_tree = False
r.resolution_x, r.resolution_y = int(w), int(h); r.use_persistent_data = True; r.fps = T.FPS
if int(th): r.threads_mode = 'FIXED'; r.threads = int(th)
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.image_settings.color_depth = '8'; r.image_settings.compression = 15
N = int(round(T.CARD * T.FPS)); r.use_motion_blur = not prev; r.motion_blur_shutter = .5
step = int(os.environ.get('STEP', 1))
if '/' in sel: k, n = map(int, sel.split('/')); frames = [f for i, f in enumerate(range(int(os.environ.get('BAS', 0)), int(os.environ.get('SON', N)), step)) if i % n == k]
else: frames = [int(round(float(x) * T.FPS)) for x in sel.split(',')]
if '/' in sel: frames.sort(key=lambda f: (0 if f % 30 == 0 else 1 if f % 6 == 0 else 2, f))
for kv in os.environ.get('CY', '').split():
    k_, v_ = kv.split('='); setattr(c, k_, type(getattr(c, k_))(eval(v_)) if not isinstance(getattr(c, k_), str) else v_)
cuts = {math.ceil(s[1] * T.FPS - 1e-6) for s in __import__('shots').SHOTS}
yon = {}
def key(f):
    for o in movers:
        if o.hide_render: continue
        if o.rotation_mode == 'QUATERNION':                         # q ile -q aynı dönüş; işaret atlarsa ara değer savrulur, kare puslanır
            q = o.rotation_quaternion.copy()
            if o.name in yon and q.dot(yon[o.name]) < 0: q.negate(); o.rotation_quaternion = q
            yon[o.name] = q
        o.keyframe_insert('location', frame=f); o.keyframe_insert('scale', frame=f); o.keyframe_insert('rotation_quaternion' if o.rotation_mode == 'QUATERNION' else 'rotation_euler', frame=f)
for f in frames:
    p = f'{out}/{f:05d}.png'
    if os.path.exists(p): continue
    t0 = time.time()
    if r.use_motion_blur:
        for o in movers: o.animation_data_clear()
        for df in ((0, 1, 0) if f in cuts else (-1, 1, 0) if f + 1 not in cuts else (-1, 0)): apply((f + df * .5) / T.FPS if df else f / T.FPS); key(f + df * .5 if df else f)
        S.frame_set(f)
    apply(f / T.FPS); r.filepath = p + '.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(p + '.tmp.png', p)
    print('KARE', f, round(time.time() - t0, 2), flush=True)
