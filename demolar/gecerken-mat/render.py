"""python render.py A out w h spp threads k/n | kare listesi"""
import sys,importlib.util,time,os
from pathlib import Path
D,out,w,h,spp,th,sel=sys.argv[1:8]
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
sp=importlib.util.spec_from_file_location('sc',f'{HERE}/{D}/scene.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
from bl_common import *
S,cams,apply,movers,story=m.build(); cycles(S,int(w),int(h),int(spp),int(th))
os.makedirs(out,exist_ok=True); N=int(round(m.DUR*m.FPS))
if '/' in sel: k,n=map(int,sel.split('/')); frames=[f for f in range(N) if f%n==k]
else: frames=[int(float(x)*m.FPS) for x in sel.split(',')]
MB=getattr(m,'MOTION_BLUR',True)
S.render.use_motion_blur=MB; S.render.motion_blur_shutter=.45
for f in frames:
    p=f'{out}/{f:05d}.png'
    if os.path.exists(p): continue
    t0=time.time()
    if MB:
        for o in movers: o.animation_data_clear()
        for df in (-1,1,0):
            apply((f+df)/m.FPS)
            for o in movers:
                for q in ('location','scale'): o.keyframe_insert(q,frame=f+df)
                if o.rotation_mode=='QUATERNION': o.keyframe_insert('rotation_quaternion',frame=f+df)
        S.frame_set(f)
        apply(f/m.FPS)
    else: S.frame_set(f); apply(f/m.FPS)
    S.camera=next(c for a,b,c in cams if a<=f/m.FPS+1e-6<b)
    S.render.filepath=p+'.tmp.png'; bpy.ops.render.render(write_still=True); os.rename(p+'.tmp.png',p)
    print('KARE',f,round(time.time()-t0,2),flush=True)
