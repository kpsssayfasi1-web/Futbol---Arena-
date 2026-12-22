# Mekân: karanlık Paris salonu. Cycles ile bir kez, küresel (equirect) HDR olarak çizilir; sahnede arka plan, ışık ve yansıma kaynağıdır.
# python salon.py <cikti.exr> [genişlik] [örnek]        eksenler: Blender (X,Y,Z) = sahne (x,-z,y)
import bpy, math, random, sys
from mathutils import Vector
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 2048; SPP=int(sys.argv[3]) if len(sys.argv)>3 else 48
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; random.seed(4)
def mat(n,col,rough=.5,metal=0,emit=None,es=0,bump=None):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    return m,nt,b
def add(o,m): o.data.materials.append(m); return o
def box(c,s,m,bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=2
    return add(o,m)
def cyl(c,r,h,m,rot=(0,0,0),v=32): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=c,rotation=rot,vertices=v); return add(bpy.context.object,m)
def ball(c,r,m,s=(1,1,1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=c,segments=24,ring_count=12); o=bpy.context.object; o.scale=s; return add(o,m)
X,Y,Z=3.6,4.6,3.7
wall,_,_=mat('duvar',(.030,.062,.058),.55); trim,_,_=mat('altin',(.78,.52,.20),.28,1); dark,_,_=mat('lambri',(.018,.034,.032),.45)
ceil,_,_=mat('tavan',(.16,.13,.10),.8); cur,_,_=mat('perde',(.16,.020,.018),.75); black,_,_=mat('siyah',(.01,.01,.01),.4); marb,_,_=mat('mermer',(.55,.50,.44),.25)
fl,nt,b=mat('parke',(.10,.045,.018),.24); br=nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Color1'].default_value=(.16,.070,.026,1); br.inputs['Color2'].default_value=(.085,.036,.014,1); br.inputs['Mortar'].default_value=(.012,.006,.003,1)
br.inputs['Scale'].default_value=1; br.inputs['Brick Width'].default_value=.62; br.inputs['Row Height'].default_value=.095; br.inputs['Mortar Size'].default_value=.003
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.radians(45)); nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'],br.inputs['Vector']); nt.links.new(br.outputs['Color'],b.inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=1); f=bpy.context.object; f.scale=(X*2,Y*2,1); bpy.ops.object.transform_apply(scale=True); add(f,fl)
box((0,0,Z+.05),(X*2,Y*2,.1),ceil)
for s in (-1,1): box((s*(X+.05),0,Z/2),(.1,Y*2,Z),wall); box((0,s*(Y+.05),Z/2),(X*2,.1,Z),wall)
rug,nt,b=mat('hali',(.10,.012,.012),.95); cyl((0,0,.006),1.75,.012,rug,v=96); cyl((0,0,.004),1.82,.010,mat('hali2',(.42,.28,.11),.9)[0],v=96)
g2=mat('hali3',(.34,.21,.08),.9)[0]; g3=mat('hali4',(.022,.050,.046),.95)[0]
for i,(r1,m) in enumerate(((1.62,g2),(1.60,g3),(1.36,g2),(1.34,rug),(.98,g2),(.965,g3),(.70,g2),(.685,rug))): cyl((0,0,.0125+i*.0006),r1,.001,m,v=96)
for k in range(24):   # halı bordürü: baklava dizisi
    a=k/24*6.2832; bpy.ops.mesh.primitive_cylinder_add(radius=.085,depth=.001,location=(1.48*math.cos(a),1.48*math.sin(a),.0185),rotation=(0,0,a),vertices=4); add(bpy.context.object,g2)
    bpy.ops.mesh.primitive_cylinder_add(radius=.13,depth=.001,location=(1.16*math.cos(a),1.16*math.sin(a),.0185),rotation=(0,0,a),vertices=4); add(bpy.context.object,g3)
# lambri ve altın çıtalar
def frame(axis,pos,c,w,h,z,t=.022):
    for dz in (-h/2,h/2):
        p=(pos,c,z+dz) if axis=='x' else (c,pos,z+dz); s=(t,w+t,t) if axis=='x' else (w+t,t,t); box(p,s,trim)
    for dc in (-w/2,w/2):
        p=(pos,c+dc,z) if axis=='x' else (c+dc,pos,z); s=(t,t,h) if axis=='x' else (t,t,h); box(p,s,trim)
for s in (-1,1):
    box((s*X,0,.45),(.05,Y*2,.9),dark); box((0,s*Y,.45),(X*2,.05,.9),dark)
    for z,h in ((.92,.05),(.09,.18),(Z-.12,.10),(Z-.28,.03)): box((s*X,0,z),(.09,Y*2,h),trim if h<.06 else dark); box((0,s*Y,z),(X*2,.09,h),trim if h<.06 else dark)
bulb,_,_=mat('ampul',(1,.8,.5),.4,0,(1.0,.60,.26),70); shade,_,_=mat('abajur',(.9,.7,.45),.8,0,(1.0,.56,.24),3.2)
def sconce(x,y,nx,ny):
    box((x+nx*.03,y+ny*.03,1.78),(.05+abs(ny)*.05,.05+abs(nx)*.05,.30),trim)
    for d in (-.13,.13):
        cx,cy=x+nx*.16+abs(ny)*d,y+ny*.16+abs(nx)*d; cyl((cx,cy,1.80),.018,.16,marb); ball((cx,cy,1.92),.026,bulb,(1,1,1.5)); cyl((cx,cy,1.71),.035,.02,trim)
for y in (-3.5,-1.75,0,1.75,3.5):
    frame('x',X-.02,y,1.25,1.95,2.05); frame('x',X-.02,y,1.25,.5,.48)
for x in (-2.55,2.55): frame('y',Y-.02,x,1.3,1.95,2.05); frame('y',Y-.02,x,1.3,.5,.48)
for x in (-2.4,0,2.4): frame('y',-Y+.02,x,1.7,1.95,2.05)
for y in (-2.62,.88,2.62): sconce(X,y,-1,0)
for x in (-1.55,1.55): sconce(x,Y,0,-1)
for x in (-1.2,1.2): sconce(x,-Y,0,1)
# karşı duvar: şömine, ayna
box((0,Y-.18,.62),(1.75,.36,1.24),marb,.02); box((0,Y-.34,.50),(1.05,.10,.86),black); box((0,Y-.20,1.27),(1.95,.46,.07),marb,.015)
em,_,_=mat('kor',(1,.3,.05),.6,0,(1.0,.26,.05),26)
for i in range(26): ball((random.uniform(-.38,.38),Y-.44+random.uniform(-.03,.05),.12+random.uniform(0,.13)),random.uniform(.02,.05),em)
mir,_,_=mat('ayna',(.85,.85,.82),.05,1); box((0,Y-.03,2.15),(1.15,.03,1.45),mir); 
for z in (1.42,2.88): box((0,Y-.05,z),(1.32,.08,.09),trim,.02)
for x in (-.62,.62): box((x,Y-.05,2.15),(.09,.08,1.5),trim,.02)
for x in (-.72,-.6,.62,.76): cyl((x,Y-.22,1.42),.022,.24,marb); ball((x,Y-.22,1.57),.018,bulb,(1,1,1.7))
# sol duvar: iki uzun pencere, akşam mavisi, ağır perdeler, kitaplık
sky,_,_=mat('gok',(0,0,0),1,0,(.13,.27,.62),1.15)
for y in (-2.3,2.0):
    box((-X+.01,y,1.95),(.03,1.25,2.7),sky)
    for yy in (-.62,-.21,.21,.62): box((-X+.05,y+yy,1.95),(.05,.045,2.7),dark)
    for zz in (.6,1.27,1.95,2.62,3.3): box((-X+.05,y,zz),(.05,1.25,.045),dark)
    for sd in (-1,1):
        for k in range(8): cyl((-X+.16+.045*math.sin(k*2.4),y+sd*(.70+.075*k),1.85),.062,3.1,cur,v=16)
    box((-X+.15,y,3.42),(.16,2.6,.10),trim,.02)
wood,_,_=mat('dolap',(.045,.020,.010),.35); box((-X+.18,-.15,1.35),(.36,1.35,2.7),wood)
for r in range(6):
    y=-.76
    while y<.45:
        w=random.uniform(.025,.055); h=random.uniform(.22,.33); c=random.choice([(.16,.03,.02),(.03,.08,.06),(.12,.08,.03),(.03,.04,.09),(.20,.14,.07)])
        box((-X+.35,y,.24+r*.42+h/2),(.05,w*.9,h),mat('k',c,.6)[0]); y+=w
# avize: tahtanın çok üstünde ışık halkası
for i in range(12):
    a=i/12*6.2832; p=(.62*math.cos(a),.62*math.sin(a),2.95); ball(p,.024,bulb,(1,1,1.6)); cyl((p[0],p[1],2.86),.014,.12,marb)
bpy.ops.mesh.primitive_torus_add(location=(0,0,2.78),major_radius=.62,minor_radius=.018,major_segments=64); add(bpy.context.object,trim); cyl((0,0,3.3),.012,.9,trim)
# koltuk ve ayaklı lamba silüetleri
vel,_,_=mat('kadife',(.012,.055,.050),.8)
for x,y,r in ((2.55,2.9,.6),(-2.4,3.35,-.5),(2.5,-3.3,2.4)):
    for c,s in (((0,0,.32),(.75,.7,.28)),((0,.32,.75),(.75,.14,.75)),((.36,0,.5),(.12,.7,.35)),((-.36,0,.5),(.12,.7,.35))):
        o=box((0,0,0),s,vel,.05); q=Vector(c); q.rotate(__import__('mathutils').Euler((0,0,r))); o.location=(x+q.x,y+q.y,q.z); o.rotation_euler=(0,0,r)
cyl((3.05,1.75,.8),.015,1.6,trim); bpy.ops.mesh.primitive_cone_add(radius1=.24,radius2=.15,depth=.32,location=(3.05,1.75,1.68)); add(bpy.context.object,shade)
wld=bpy.data.worlds.new('w'); sc.world=wld; wld.use_nodes=True; wld.node_tree.nodes['Background'].inputs[1].default_value=0
c=bpy.data.cameras.new('c'); c.type='PANO'
try: c.panorama_type='EQUIRECTANGULAR'
except Exception: c.cycles.panorama_type='EQUIRECTANGULAR'
o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.location=(0,0,.95); o.rotation_euler=(math.pi/2,0,0); sc.camera=o
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.cycles.max_bounces=6; sc.cycles.sample_clamp_indirect=6; sc.cycles.caustics_reflective=False
r.resolution_x=W; r.resolution_y=W//2; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='16'; r.image_settings.color_mode='RGB'; r.filepath=out; bpy.ops.render.render(write_still=True); print('tamam')
import numpy as np
im=bpy.data.images.load(out); w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); np.save(out.rsplit('.',1)[0]+'.npy',a.reshape(h,w,4)[::-1,:,:3])   # üst satır = tavan
