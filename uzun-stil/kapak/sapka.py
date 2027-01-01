"""Yılbaşı şapkası: kumaş benzetimi + kürk. Birim = 100 piksel (maskot kesitinin pikseli).
Benzetim (kumas.npy, depoda): sapka.py --uc B --benzet --uzun 4.9 --bas 1.3 --bukum 2.5 --kare 95
Çizim: sapka.py --ornek 128 --tel 170000 -> cikti/kapak/sapka.png"""
import bpy, numpy as np, math, sys, os
from mathutils import Vector, Matrix
B=os.path.dirname(os.path.abspath(__file__))
arg=lambda n,d: type(d)(sys.argv[sys.argv.index(n)+1]) if n in sys.argv else d
OR=arg('--ornek',32); YUZDE=arg('--boy',100); KARE=arg('--kare',70); CIK=arg('--cikis',B+'/../cikti/kapak/sapka.png')
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
C=Vector((2.90,0,-1.28)); R=2.46; UC=arg('--uc','A'); DOS=arg('--dosya',B+'/parca/kumas.npy')
ek=Vector((-0.25,-0.30,0.92)).normalized()                       # şapkanın ekseni: baş sola yatık, kenarın önü aşağıda
M=Matrix.Translation(C)@ek.to_track_quat('Z','Y').to_matrix().to_4x4()
def nesne(ad,v,f,mal=None):
    g=bpy.data.meshes.new(ad); g.from_pydata([tuple(x) for x in v],[],f); g.update(); o=bpy.data.objects.new(ad,g); s.collection.objects.link(o)
    g.polygons.foreach_set('use_smooth',[True]*len(g.polygons)); 
    if mal: g.materials.append(mal)
    return o
# malzemeler
def mal(ad,renk,pur,**k):
    m=bpy.data.materials.new(ad); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*renk,1); b.inputs['Roughness'].default_value=pur
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
kadife=mal('kadife',(0.50,0.004,0.010),0.6,Sheen_Weight=0.22,Sheen_Roughness=0.35,Sheen_Tint=(1,0.35,0.28,1),Specular_IOR_Level=0.25)
n,l=kadife.node_tree.nodes,kadife.node_tree.links; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=38; t.inputs['Detail'].default_value=6; bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=0.10; bp.inputs['Distance'].default_value=0.02
ko=n.new('ShaderNodeTexCoord'); l.new(ko.outputs['Object'],t.inputs['Vector']); l.new(t.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs['Normal'],n['Principled BSDF'].inputs['Normal'])
kurk=mal('kurk',(0.97,0.95,0.90),0.6,Subsurface_Weight=0.0,Specular_IOR_Level=0.35); ic=mal('ic',(0.93,0.89,0.82),0.9)
# koni
YAT={'A':(-2.3,-0.9,0),'B':(-1.9,-1.5,0)}[UC]; NA,NB=96,64; L=arg('--uzun',6.6)
v=[];f=[]
for j in range(NB+1):
    u=j/NB; r=R*(1-u)**0.80*0.985+0.10*u; r=r if u<1 else 0.10
    for i in range(NA):
        a=2*math.pi*i/NA; h=L*u; yat=Vector(YAT)*(u**2)*1.3                 # ucu baştan hafif sola ve öne yatık
        v.append(M@(Vector((r*math.cos(a),r*math.sin(a),h)))+yat)
for j in range(NB):
    for i in range(NA): a=j*NA+i;b=j*NA+(i+1)%NA; f.append((a,b,b+NA,a+NA))
f.append(tuple(NB*NA+i for i in range(NA)))
sap=nesne('sapka',v,f,kadife)
if '--benzet' in sys.argv:
    vg=sap.vertex_groups.new(name='sabit'); vg.add(list(range(NA*6)),1.0,'REPLACE')
    # baş (çarpışma)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1); bas=bpy.context.object; bas.matrix_world=M@Matrix.Diagonal((R*0.93,R*0.93,arg('--bas',1.75),1)); bas.modifiers.new('c','COLLISION'); bas.collision.thickness_outer=0.04; bas.collision.cloth_friction=12; bas.hide_render=True
    bpy.ops.mesh.primitive_torus_add(major_radius=R+0.05,minor_radius=0.30,major_segments=64,minor_segments=16); hk=bpy.context.object; hk.matrix_world=M@Matrix.Translation((0,0,-0.02)); hk.modifiers.new('c','COLLISION'); hk.collision.thickness_outer=0.03; hk.collision.cloth_friction=8; c=sap.modifiers.new('k','CLOTH'); q=c.settings; q.quality=10; q.mass=0.35; q.vertex_group_mass='sabit'; q.tension_stiffness=q.compression_stiffness=22; q.shear_stiffness=10; q.bending_stiffness=arg('--bukum',1.2); q.air_damping=2; q.tension_damping=q.compression_damping=12; q.bending_damping=2
    c.collision_settings.use_collision=True; c.collision_settings.distance_min=0.03; c.collision_settings.use_self_collision=True; c.collision_settings.self_distance_min=0.03; c.point_cache.frame_end=KARE
    s.gravity={'A':(-3.2,-1.8,-9.0),'B':(-3.0,-2.8,-9.0)}[UC]; s.frame_end=KARE
    for k in range(1,KARE+1): s.frame_set(k)
    d=bpy.context.evaluated_depsgraph_get(); g=bpy.data.meshes.new_from_object(sap.evaluated_get(d)); P=np.array([x.co for x in g.vertices]); np.save(DOS,P) 
    print('uc',P[NB*NA:].mean(0)); sys.exit()
P=np.load(DOS); sap.data.vertices.foreach_set('co',P.astype(np.float32).ravel()); sap.data.update(); sap.modifiers.new('a','SUBSURF').render_levels=2; sap.modifiers.new('s','SOLIDIFY').thickness=0.05
uc=Vector(P[NB*NA:].mean(0)); print('uc',uc, 'sinir',P.min(0),P.max(0))
# kürk
rg=np.random.default_rng(3)
def normal(x): return x/np.linalg.norm(x,axis=-1,keepdims=True)
def kurkle(ad,kok,nor,boy,say,kiv=0.5):
    N=len(kok); A=8; t=np.linspace(0,1,A)
    # öbekler: her tel yakınındaki öbek merkezine doğru kıvrılır
    from scipy.spatial import cKDTree
    K=max(60,N//say); m=rg.choice(N,K,replace=False); yon=normal(nor[m]+rg.normal(size=(K,3))*0.42+np.array([0,0,-0.16])); _,e=cKDTree(kok[m]).query(kok)
    yo=normal(nor*0.35+yon[e]*0.85+rg.normal(size=(N,3))*0.13); b=boy*(0.55+0.65*rg.random((N,1)))*(0.8+0.4*rg.random(K)[e][:,None])
    uc=kok[m][e]+yon[e]*boy*0.95; yan=normal(np.cross(yo,rg.normal(size=(N,3))))
    p=kok[:,None]+yo[:,None]*b[:,None]*t[None,:,None]; cek=(t**1.6)[None,:,None]*0.55; p=p*(1-cek)+(kok[m][e][:,None]*0.35+kok[:,None]*0.65+yon[e][:,None]*b[:,None]*t[None,:,None])*cek
    p+=yan[:,None]*(np.sin(t*math.pi*kiv*2)[None,:,None]*b[:,None]*0.10); p[...,2]-=(t**2)[None]*b*0.18
    h=bpy.data.hair_curves.new(ad); h.add_curves([A]*N); h.attributes['position'].data.foreach_set('vector',p.astype(np.float32).ravel())
    ra=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT'); ra.data.foreach_set('value',np.broadcast_to(0.0055*(1-0.75*t),(N,A)).astype(np.float32).ravel())
    h.materials.append(kurk); o=bpy.data.objects.new(ad,h); s.collection.objects.link(o)
# kenar: halka
r1=0.27; Nt=arg('--tel',90000); a=rg.random(Nt)*2*math.pi; b=rg.random(Nt)*2*math.pi; dalga=lambda a: 1+0.05*np.sin(5*a+1)+0.04*np.sin(9*a+2)
M3=np.array(M.to_3x3()); mt=np.array(M.translation)
def halka(a,b,r): w=dalga(a)*r; x=np.stack([(R+0.05+w*np.cos(b))*np.cos(a),(R+0.05+w*np.cos(b))*np.sin(a),w*1.12*np.sin(b)+0.02],-1); nn=np.stack([np.cos(b)*np.cos(a),np.cos(b)*np.sin(a),np.sin(b)],-1); return x@M3.T+mt, nn@M3.T
from scipy.spatial import cKDTree
x,y=halka(a,b,r1); uz,_=cKDTree(P[96*34:]).query(x); x,y=x[uz>0.16],y[uz>0.16]; kurkle('kenar',x,y,0.25,60)
ga,gb=np.meshgrid(np.linspace(0,2*math.pi,160,endpoint=False),np.linspace(0,2*math.pi,24,endpoint=False),indexing='ij'); x,_=halka(ga.ravel(),gb.ravel(),r1*0.72); nesne('halka',x,[(i*24+j,((i+1)%160)*24+j,((i+1)%160)*24+(j+1)%24,i*24+(j+1)%24) for i in range(160) for j in range(24)],ic)
# ponpon
pr=0.36; pm=np.array(uc)+np.array([0,-0.05,-0.22]); y=normal(rg.normal(size=(Nt//2,3))); kurkle('ponpon',pm+y*pr*0.9,y,0.34,55)
bpy.ops.mesh.primitive_uv_sphere_add(radius=pr*0.9,location=pm); bpy.context.object.data.materials.append(ic)
# ışık: maskotunkiyle aynı (önden yumuşak, arkadan iki yandan altın kenar)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,0.86,0.74,1); w.node_tree.nodes['Background'].inputs[1].default_value=0.75
def isik(k,o,g,r,hedef=C):
    q=bpy.data.lights.new('i','AREA'); q.size=o; q.energy=g; q.color=r; i=bpy.data.objects.new('i',q); i.location=k; i.rotation_euler=(hedef-Vector(k)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(i)
isik((7.5,-11,7),5,1250,(1,0.93,0.85)); isik((-7,7,5),4,2600,(1,0.55,0.20)); isik((12,7,4),4,2600,(1,0.58,0.22)); isik((-6,-9,1),6,180,(1,0.8,0.7))
# kamera: dik izdüşüm, çerçeve = x -1.5..8.5, z 2.0..-5.5
k=bpy.data.cameras.new('k'); k.type='ORTHO'; k.ortho_scale=10.0; ko=bpy.data.objects.new('k',k); ko.location=(3.5,-30,-1.75); ko.rotation_euler=(math.pi/2,0,0); s.collection.objects.link(ko); s.camera=ko
s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=OR; c.use_denoising=True; c.max_bounces=6; s.cycles_curves.shape='RIBBONS'; s.render.film_transparent=True; s.render.resolution_x,s.render.resolution_y=2000,1500; s.render.resolution_percentage=YUZDE
s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.view_settings.exposure=arg('--poz',-0.35); s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='16'; s.render.filepath=os.path.abspath(CIK); bpy.ops.render.render(write_still=True)
