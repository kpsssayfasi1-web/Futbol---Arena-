"""Eski kapak stilinin başlığı: kabartmalı 3B harf, kalın lacivert kontur."""
import bpy, math, os, sys; from mathutils import Vector
KL=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,KL+'/..'); from sahne_renk import srgb
OR=int(sys.argv[1]); Y=int(sys.argv[2]); bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
F=bpy.data.fonts.load(KL+'/lilita.ttf')
def mal(ad,a,b=None,pur=.35,y0=0,y1=1):
    m=bpy.data.materials.new(ad); m.use_nodes=True; n,l=m.node_tree.nodes,m.node_tree.links; p=n['Principled BSDF']; p.inputs['Roughness'].default_value=pur; p.inputs['Coat Weight'].default_value=.35; p.inputs['Base Color'].default_value=srgb(a)
    if b:
        g=n.new('ShaderNodeNewGeometry'); x=n.new('ShaderNodeSeparateXYZ'); l.new(g.outputs['Position'],x.inputs[0]); r=n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=y0; r.inputs['From Max'].default_value=y1; l.new(x.outputs['Y'],r.inputs[0]); c=n.new('ShaderNodeMix'); c.data_type='RGBA'; c.inputs[6].default_value=srgb(a); c.inputs[7].default_value=srgb(b); l.new(r.outputs[0],c.inputs[0]); l.new(c.outputs[2],p.inputs['Base Color'])
    return m
lac=mal('lac','#070d2a',pur=1); q=lac.node_tree.nodes['Principled BSDF']; q.inputs['Coat Weight'].default_value=0; q.inputs['Specular IOR Level'].default_value=.05
def satir(metin,boy,x,y,m):
    for kat in (0,1):
        c=bpy.data.curves.new('y','FONT'); c.body=metin; c.font=F; c.size=boy; c.align_x='CENTER'; c.resolution_u=24; c.space_character=1.06
        if kat: c.extrude=.10; c.bevel_depth=.035; c.bevel_resolution=6; z=.30; c.materials.append(m)
        else: c.offset=.0; c.extrude=.20; c.bevel_depth=.13; c.bevel_resolution=6; z=-.05; c.materials.append(lac)
        o=bpy.data.objects.new('y',c); o.location=(x,y,z); o.rotation_euler.z=math.radians(4); s.collection.objects.link(o)
satir('SUÇ',2.75,-.15,.28,mal('sari','#ff9d00','#ffd83a',y0=.2,y1=2.2)); satir('KİMDE?',1.95,.12,-1.5,mal('beyaz','#f3efe8'))
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.88,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
def isik(k,o,g,r):
    q=bpy.data.lights.new('i','AREA'); q.size=o; q.energy=g; q.color=r; i=bpy.data.objects.new('i',q); i.location=k; i.rotation_euler=(-Vector(k)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(i)
isik((-3,6,7),3,620,(1,.96,.9)); isik((5,-2,6),4,160,(1,.9,.8))
k=bpy.data.cameras.new('k'); ko=bpy.data.objects.new('k',k); ko.location=(.0,-1.2,14); ko.rotation_euler=(math.atan2(1.6,14),0,0); k.lens=68; s.collection.objects.link(ko); s.camera=ko
s.render.engine='CYCLES'; c=s.cycles; c.samples=OR; c.use_denoising=True; s.render.film_transparent=True; s.render.resolution_x,s.render.resolution_y=1400,1000; s.render.resolution_percentage=Y; s.view_settings.view_transform='Standard'; s.render.threads_mode='FIXED'; s.render.threads=2
s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=os.path.abspath(KL+'/../cikti/kapak/baslik.png'); bpy.ops.render.render(write_still=True)
