"""Kapak sahnesi: videonun kendi tahtası ve taşları. --hal a (yeni stil) | b (eski stil) | piyon (maskotun elindeki taş)"""
import sys, math, os; KL=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,KL+'/..')
import bpy; from mathutils import Vector
import sahne; from sahne_renk import srgb
arg=lambda n,d: type(d)(sys.argv[sys.argv.index(n)+1]) if n in sys.argv else d
H=arg('--hal','a'); Y=arg('--boy',50); OR=arg('--ornek',32); CIK=os.path.abspath(arg('--cikis',f'{KL}/../cikti/kapak/{H}.png'))
F='#e9cfa6' if H=='piyon' else arg('--fon','#0f55e0')
if H=='b':
    from sahne_renk import GORUNUM; GORUNUM['kapak']={**GORUNUM['porselen'],'acik':'#f2dfae','koyu':'#1d5a30','cerceve':'#5a2c14','fon':'#0a1a48'}; g='kapak'
else:
    from sahne_renk import GORUNUM; GORUNUM['kapak']={**GORUNUM['porselen'],'fon':F,**({'acik':'#dcc59a','koyu':'#1f57a6'} if H=='a' else {})}; g='kapak'
S=sahne.Sahne(gorunum=g,taraf='w',ornek=OR,cekirdek=3,isik=(3000,1500,300),dunya=0.35)
s=S.s; r=s.render; r.resolution_percentage=Y
i=r.image_settings; i.media_type='IMAGE'; i.file_format='PNG'; i.color_mode='RGBA'; i.color_depth='16'
def nokta(k,o,g,c,h,tur='SPOT',aci=30):
    q=bpy.data.lights.new('n',tur); q.energy=g; q.color=srgb(c)[:3]
    if tur=='SPOT': q.spot_size=math.radians(aci); q.spot_blend=0.6; q.shadow_soft_size=o
    else: q.size=o
    x=bpy.data.objects.new('n',q); x.location=k; x.rotation_euler=(Vector(h)-Vector(k)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(x)
if H=='piyon':
    for o in list(s.collection.objects):
        if o.type in('MESH','FONT') : o.hide_render=True
    r.film_transparent=True; r.resolution_x,r.resolution_y=800,1000; o=S.tas('wP','d4'); o.location=(0,0,0)
    c=S.kam; c.data.type='PERSP'; c.data.lens=100; c.data.shift_x=c.data.shift_y=0; h=Vector((0,0,0.62)); e=math.radians(7); c.location=h+Vector((0,-math.cos(e),math.sin(e)))*7; c.rotation_euler=(h-c.location).to_track_quat('-Z','Y').to_euler(); c.data.dof.use_dof=False
    nokta((-3,4,2.5),1.5,260,'#ffb050',(0,0,.6),'AREA'); nokta((3.4,3.4,2.5),1.5,240,'#ffb050',(0,0,.6),'AREA'); nokta((-2,-4,3),1.5,120,'#fff0dd',(0,0,.6),'AREA')
else:
    S.diz({'e5':'bK'}); k=S.kare['e5']; m=sahne._malzeme('kirmizi','#a00808',0.55,kat=0.1,parlak=0.2); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=srgb('#ff1206'); b.inputs['Emission Strength'].default_value=arg('--parla',0.9); k.data.materials[0]=m
    for n in S.mal['b'].node_tree.nodes:                 # kapakta altın haç karanlıkta kalmasın
        if n.type=='BSDF_PRINCIPLED' and n.inputs['Metallic'].default_value==1.0: n.inputs['Base Color'].default_value=srgb('#f0bf62'); n.inputs['Roughness'].default_value=0.34; n.inputs['Emission Color'].default_value=srgb('#d9922e'); n.inputs['Emission Strength'].default_value=0.28
    if H=='b':
        for o in s.collection.objects:
            if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name=='zemin': o.hide_render=True
        r.film_transparent=True
    x,y=sahne.yer('e5'); h=Vector((x,y,0))
    nokta((x-1.5,y-1.0,11),0.35,arg('--spot',4200),'#fff1d6',h,aci=24)
    nokta((x+3,y+6,4),2.0,420,'#ffc27a',h+Vector((0,0,1)),'AREA'); nokta((x-4,y+6,4),2.0,380,'#ffc27a',h+Vector((0,0,1)),'AREA')
    for o in s.collection.objects:
        if o.type=='LIGHT' and o.data.type=='AREA' and o.name in('ana','serit'): o.data.energy*=arg('--ana',1.0)
    nokta((x-4.5,y-8,5.5),1.6,arg('--on',700),'#fff2e0',h+Vector((0,0,1.4)),'AREA')
    c=S.kam; e=math.radians(arg('--egim',20.0)); a=math.radians(arg('--yan',-24.0)); H0=Vector((x,y,0.9)); D=arg('--uzak',13.0); c.location=H0+Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))*D; c.rotation_euler=(H0-c.location).to_track_quat('-Z','Y').to_euler(); c.data.lens=arg('--mm',60.0); c.data.shift_x=arg('--kx',-0.27); c.data.shift_y=arg('--ky',0.13); c.data.dof.use_dof=True; c.data.dof.focus_distance=D; c.data.dof.aperture_fstop=arg('--f',0.9)
    # arka duvar: yuvarlak geçişli stüdyo
    w=sahne._malzeme('duvar',F if H=='a' else '#0a1a48',0.8,parlak=0.15); v=[];f=[]; n=24
    import numpy as np
    prof=[(-0.56,20+0)]+[(-0.56+8*(1-math.cos(t)),20+8*math.sin(t)) for t in np.linspace(0,math.pi/2,n)]+[(60,28)]
    for z,d in prof: v+=[(-80,d-4,z),(80,d-4,z)]
    f=[(2*q,2*q+1,2*q+3,2*q+2) for q in range(len(prof)-1)]; g=bpy.data.meshes.new('d'); g.from_pydata(v,[],f); g.polygons.foreach_set('use_smooth',[True]*len(f)); o=bpy.data.objects.new('d',g); g.materials.append(w); o.hide_render=H=='b'; s.collection.objects.link(o)
    nokta((x+0,y+6,14),3,arg('--duvar',9000),'#ffffff',(x+arg('--dx',2.0),22,6),aci=75)
if H!='piyon' and '--std' in sys.argv: s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.view_settings.exposure=arg('--poz',-0.9)
r.filepath=CIK; bpy.ops.render.render(write_still=True)
