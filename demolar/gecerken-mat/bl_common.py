import bpy, bmesh, math, random, sys, os, time
from mathutils import Vector, Matrix, Euler, Quaternion
HERE=os.path.dirname(os.path.abspath(__file__)); CL=os.environ['CHESSLAB'].rstrip('/')
GLB=CL+'/chess-shorts/assets/long3d/sinema.glb'
FEN='4nrn1/pp1p1kbp/2p3p1/4P3/7Q/2P5/PP3PPP/3B2K1'
def sq(s): return Vector((ord(s[0])-97, int(s[1])-1, 0))
def fen_items():
    out=[]
    for r,row in enumerate(FEN.split('/')):
        x=0
        for c in row:
            if c.isdigit(): x+=int(c)
            else: out.append((chr(97+x)+str(8-r), c.lower(), 'w' if c.isupper() else 'b')); x+=1
    return out
def clamp(x,a=0.,b=1.): return max(a,min(b,x))
def prog(t,a,b): return clamp((t-a)/(b-a))
def ease(x): return x*x*(3-2*x)
def eout(x): return 1-(1-x)**3
def ein(x): return x**3
def lerp(a,b,x): return a+(b-a)*x
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene
def link(o): bpy.context.scene.collection.objects.link(o); return o
def principled(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for a,v in k.items():
        a=a.replace('_',' ')
        if isinstance(v,tuple) and len(v)==3: v=(*v,1)
        b.inputs[a].default_value=v
    return m,b,m.node_tree
def area(name,loc,target,size,power,color,size_y=None):
    l=bpy.data.lights.new(name,'AREA'); l.energy=power; l.color=color; l.size=size
    if size_y: l.shape='RECTANGLE'; l.size_y=size_y
    o=link(bpy.data.objects.new(name,l)); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def cycles(scene,w,h,spp,threads=0):
    r=scene.render; r.engine='CYCLES'; c=scene.cycles; c.device='CPU'
    c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.09; c.adaptive_min_samples=5
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_quality='FAST'
    c.max_bounces=4; c.diffuse_bounces=1; c.glossy_bounces=3; c.transmission_bounces=3; c.transparent_max_bounces=6
    c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    r.resolution_x=w; r.resolution_y=h; r.use_persistent_data=True
    if threads: r.threads_mode='FIXED'; r.threads=threads
    r.image_settings.file_format='PNG'; r.image_settings.color_depth='8'; r.image_settings.compression=20
def cam(name,vfov):
    c=bpy.data.cameras.new(name); c.sensor_fit='VERTICAL'; c.lens_unit='FOV'; c.angle=math.radians(vfov)
    c.dof.use_dof=True; c.clip_end=300; c.clip_start=.02
    return link(bpy.data.objects.new(name,c))
def aim(o,pos,tgt,roll=0,focus=None,f=2.8):
    o.location=pos; q=(Vector(tgt)-Vector(pos)).to_track_quat('-Z','Y')
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=q@Quaternion((0,0,1),roll)
    fp=Vector(focus if focus is not None else tgt)
    o.data.dof.focus_distance=max(.05,(fp-Vector(pos)).dot(q@Vector((0,0,-1)))); o.data.dof.aperture_fstop=f
