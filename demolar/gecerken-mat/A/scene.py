import sys,os; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from bl_common import *
FPS=24; DUR=23.6
def build():
    S=reset(); random.seed(4)
    S.render.fps=FPS
    bpy.ops.import_scene.gltf(filepath=GLB)
    mesh={o.name:o.data for o in bpy.data.objects if o.type=='MESH'}
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    # --- malzemeler
    ivory,b,_=principled('ivory',Base_Color=(.86,.74,.56),Roughness=.22,Coat_Weight=.6,Coat_Roughness=.06)
    def gold_band(name,base,rough):
        m,b,nt=principled(name,Base_Color=base,Roughness=rough,Coat_Weight=1.,Coat_Roughness=.03)
        N=nt.nodes; L=nt.links
        tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sx.inputs[0])
        a=N.new('ShaderNodeMath'); a.operation='COMPARE'; a.inputs[1].default_value=.095; a.inputs[2].default_value=.028
        L.new(sx.outputs['Z'],a.inputs[0])
        g=N.new('ShaderNodeBsdfPrincipled'); g.inputs['Base Color'].default_value=(1,.56,.17,1); g.inputs['Metallic'].default_value=1; g.inputs['Roughness'].default_value=.2
        mx=N.new('ShaderNodeMixShader'); L.new(a.outputs[0],mx.inputs[0]); L.new(b.outputs[0],mx.inputs[1]); L.new(g.outputs[0],mx.inputs[2])
        out=next(n for n in N if n.type=='OUTPUT_MATERIAL'); L.new(mx.outputs[0],out.inputs[0])
        return m,b,nt,mx,out
    obs,*_=gold_band('obsidyen',(.012,.012,.016),.16)
    kingm,kb,nt,kmx,kout=gold_band('sah',(.012,.012,.016),.16)
    N,L=nt.nodes,nt.links
    tc=N.new('ShaderNodeTexCoord'); no=N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=6
    ad=N.new('ShaderNodeVectorMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=(.16,)*3
    L.new(tc.outputs['Object'],no.inputs['Vector']); L.new(no.outputs['Color'],ad.inputs[0]); L.new(tc.outputs['Object'],ad.inputs[2])
    vo=N.new('ShaderNodeTexVoronoi'); vo.feature='DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value=5.; L.new(ad.outputs[0],vo.inputs['Vector'])
    mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=0; mr.inputs[2].default_value=.05; mr.inputs[3].default_value=1; mr.inputs[4].default_value=0
    L.new(vo.outputs['Distance'],mr.inputs[0])
    crack=N.new('ShaderNodeValue'); crack.name='crack'; crack.outputs[0].default_value=0
    ml=N.new('ShaderNodeMath'); ml.operation='MULTIPLY'; L.new(mr.outputs[0],ml.inputs[0]); L.new(crack.outputs[0],ml.inputs[1])
    em=N.new('ShaderNodeEmission'); em.inputs[0].default_value=(1,.21,.02,1); L.new(ml.outputs[0],em.inputs[1])
    asd=N.new('ShaderNodeAddShader'); L.new(kmx.outputs[0],asd.inputs[0]); L.new(em.outputs[0],asd.inputs[1]); L.new(asd.outputs[0],kout.inputs[0])
    def marble(name,c0,c1,rough,vein):
        m,b,nt=principled(name,Roughness=rough,Coat_Weight=.5,Coat_Roughness=.03)
        N,L=nt.nodes,nt.links
        tc=N.new('ShaderNodeTexCoord'); n1=N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.3; n1.inputs['Detail'].default_value=7; n1.inputs['Distortion'].default_value=1.6
        L.new(tc.outputs['Object'],n1.inputs['Vector'])
        r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
        e[0].position=.42; e[0].color=(*c0,1); e[1].position=.6; e[1].color=(*c0,1)
        k=e.new(.5); k.color=(*vein,1); k=e.new(.47); k.color=(*c1,1); k=e.new(.53); k.color=(*c1,1)
        L.new(n1.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color']); return m
    dark=marble('koyu',(.012,.013,.018),(.02,.02,.026),.13,(.22,.12,.035))
    light=marble('acik',(.40,.36,.31),(.36,.32,.27),.17,(.17,.14,.11))
    brass,*_=principled('pirinc',Base_Color=(.9,.52,.18),Metallic=1.,Roughness=.24)
    frame,*_=principled('cerceve',Base_Color=(.012,.011,.012),Roughness=.25,Coat_Weight=.6)
    # --- tahta
    def box(name,x0,x1,y0,y1,z0,z1,mat,bev=0):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((lerp(x0,x1,v.co.x+.5),lerp(y0,y1,v.co.y+.5),lerp(z0,z1,v.co.z+.5)))
        if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=2,affect='EDGES')
        me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat)
        return link(bpy.data.objects.new(name,me))
    for x in range(8):
        for y in range(8): box(f's{x}{y}',x-.488,x+.488,y-.488,y+.488,-.1,0,light if (x+y)%2 else dark,.008)
    box('fuga',-.52,7.52,-.52,7.52,-.12,-.012,brass)
    for a in ((-.98,-.52,-.98,7.98),(7.52,7.98,-.98,7.98),(-.52,7.52,-.98,-.52),(-.52,7.52,7.52,7.98)): box('cer',*a,-.3,.03,frame,.02)
    water,b,nt=principled('su',Base_Color=(.004,.005,.008),Roughness=.07)
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.4; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.06
    nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    N,L=nt.nodes,nt.links; cd=N.new('ShaderNodeCameraData'); mp=N.new('ShaderNodeMapRange'); mp.interpolation_type='SMOOTHSTEP'; mp.inputs[1].default_value=9; mp.inputs[2].default_value=48
    he=N.new('ShaderNodeEmission'); he.inputs[0].default_value=(.052,.046,.056,1); mx=N.new('ShaderNodeMixShader'); L.new(cd.outputs['View Distance'],mp.inputs[0]); L.new(mp.outputs[0],mx.inputs[0]); L.new(b.outputs[0],mx.inputs[1]); L.new(he.outputs[0],mx.inputs[2])
    L.new(mx.outputs[0],next(n for n in N if n.type=='OUTPUT_MATERIAL').inputs[0])
    box('zemin',-190,197,-190,197,-.42,-.32,water)
    # --- taşlar
    P={}
    for s,t,c in fen_items():
        me=mesh[t].copy(); me.materials.clear(); me.materials.append(ivory if c=='w' else (kingm if t=='k' else obs))
        o=link(bpy.data.objects.new(f'{c}{t}_{s}',me)); o.location=sq(s)
        if t=='n': o.rotation_euler.z=math.radians(200 if s=='e8' else -20)
        if t=='b': o.rotation_euler.z=math.radians(-45 if c=='w' else 120)
        P[s]=o
    # --- parçalanan piyon: voronoi kırığı, içi erimiş altın
    molten=bpy.data.materials.new('erimis'); molten.use_nodes=True; nt=molten.node_tree; nt.nodes.clear()
    e=nt.nodes.new('ShaderNodeEmission'); e.name='E'; e.inputs[0].default_value=(1,.13,.012,1); e.inputs[1].default_value=2.6
    o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o.inputs[0])
    tcm=nt.nodes.new('ShaderNodeTexCoord'); nm=nt.nodes.new('ShaderNodeTexNoise'); nm.inputs['Scale'].default_value=16; nm.inputs['Detail'].default_value=3
    rm=nt.nodes.new('ShaderNodeValToRGB'); q=rm.color_ramp.elements; q[0].position=.36; q[0].color=(.10,.006,.002,1); q[1].position=.68; q[1].color=(1,.55,.12,1); q=q.new(.5); q.color=(1,.14,.012,1)
    nt.links.new(tcm.outputs['Object'],nm.inputs['Vector']); nt.links.new(nm.outputs[0],rm.inputs[0]); nt.links.new(rm.outputs[0],e.inputs[0])
    src=bmesh.new(); src.from_mesh(mesh['p']); bmesh.ops.remove_doubles(src,verts=src.verts,dist=1e-4)
    seeds=[]
    while len(seeds)<84:
        z=random.uniform(.02,.86); r=(.24 if z<.2 else .2 if z>.52 else .12); a=random.uniform(0,6.283); q=r*math.sqrt(random.random())
        seeds.append(Vector((q*math.cos(a),q*math.sin(a),z)))
    shards=[]
    for i,s0 in enumerate(seeds):
        bm=src.copy()
        for s1 in sorted((s for s in seeds if s is not s0),key=lambda s:(s-s0).length)[:16]:
            if not bm.verts: break
            r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(s0+s1)/2,plane_no=(s1-s0).normalized(),clear_outer=True)
            ed=[x for x in r['geom_cut'] if isinstance(x,bmesh.types.BMEdge) and x.is_valid]
            if ed:
                f=bmesh.ops.triangle_fill(bm,edges=ed,use_beauty=True)
                for x in f['geom']:
                    if isinstance(x,bmesh.types.BMFace): x.material_index=1; x.smooth=False
        if len(bm.verts)<6: bm.free(); continue
        c=sum((v.co for v in bm.verts),Vector())/len(bm.verts)
        for v in bm.verts: v.co-=c
        me=bpy.data.meshes.new('kirik'); bm.to_mesh(me); bm.free(); me.materials.append(obs); me.materials.append(molten)
        ob=link(bpy.data.objects.new(f'kirik{i}',me))
        rad=Vector((c.x,c.y,0)); rad=rad.normalized() if rad.length>.01 else Vector((1,0,0))
        # beyaz piyon sağdan (e5) sol üste geçiyor: savrulma sola ve öne ağırlıklı
        vel=rad*random.uniform(.7,2.3)+Vector((-.7,-.55,0))*random.uniform(.3,1.3)+Vector((0,0,random.uniform(.6,3.0)*(.45+c.z)))
        ax=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()
        shards.append((ob,c,vel,ax,random.uniform(2,11),max(.02,min(me.vertices[k].co.length for k in range(len(me.vertices))))))
    src.free()
    # --- ışın, kıvılcım, toz
    def emis(name,col,st):
        m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
        e=nt.nodes.new('ShaderNodeEmission'); e.name='E'; e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=st
        o=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],o.inputs[0]); return m
    beamm=emis('isin',(1,.23,.02),9)
    nt=beamm.node_tree; lp=nt.nodes.new('ShaderNodeLightPath'); mm=nt.nodes.new('ShaderNodeMapRange'); mm.inputs[3].default_value=9; mm.inputs[4].default_value=2.6
    nt.links.new(lp.outputs['Is Camera Ray'],mm.inputs[0]); nt.links.new(mm.outputs[0],nt.nodes['E'].inputs[1])
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=14,radius1=1,radius2=1,depth=1)
    for v in bm.verts: v.co.z+=.5
    me=bpy.data.meshes.new('isin'); bm.to_mesh(me); bm.free(); me.materials.append(beamm)
    beam=link(bpy.data.objects.new('isin',me)); beam.rotation_mode='QUATERNION'; beam.rotation_quaternion=Vector((1,1,0)).to_track_quat('Z','Y')
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); ball=bpy.data.meshes.new('ball'); bm.to_mesh(ball); bm.free(); ball.materials.append(emis('kiv',(1,.33,.05),4))
    sparks=[]
    for i in range(80):
        o=link(bpy.data.objects.new('kiv',ball)); a=random.uniform(-1.5,1.5)+math.radians(225); v=random.uniform(.5,2.4)
        sparks.append((o,Vector((math.cos(a)*v,math.sin(a)*v,random.uniform(.2,2.6))),random.random(),random.uniform(.35,.8),random.uniform(.004,.011)))
    dust=ball.copy(); dust.materials.clear(); dust.materials.append(emis('toz',(1,.5,.22),.7)); motes=[]
    for i in range(110):
        o=link(bpy.data.objects.new('toz',dust)); o.scale=(random.uniform(.002,.0055),)*3
        motes.append((o,Vector((random.uniform(-1,8),random.uniform(-1.5,8),random.uniform(.2,3.2))),random.random()*6.28))
    bk=ball.copy(); bk.materials.clear(); bk.materials.append(emis('bokeh',(1,.36,.09),5))
    for i in range(70):
        a=random.uniform(0,6.283); d=random.uniform(16,34); o=link(bpy.data.objects.new('bk',bk)); o.location=(3.5+d*math.cos(a),3.5+d*math.sin(a),random.choice([random.uniform(.3,2),random.uniform(2,9)])); o.scale=(random.uniform(.09,.2),)*3
    # --- ışık
    key=area('key',(-4.5,1,6.5),(3.5,4,0),3.2,420,(1,.80,.58))
    rim=area('rim',(6.5,14,6.2),(3.5,4,.3),8,1150,(.42,.62,1.),2.2)
    rimr=area('rimr',(13,2,4),(4,4,.4),2.5,420,(.6,.72,1.),4)
    ov=area('ust',(3.5,3.5,8),(3.5,3.5,0),4,75,(1,.92,.85))
    kl=bpy.data.lights.new('sahisik','POINT'); kl.color=(1,.12,.03); kl.shadow_soft_size=.1; kl.energy=0; klo=link(bpy.data.objects.new('sahisik',kl)); klo.location=(4.55,5.55,1.0)
    pl=bpy.data.lights.new('patlama','POINT'); pl.color=(1,.3,.06); pl.shadow_soft_size=.12; pl.energy=0; plo=link(bpy.data.objects.new('patlama',pl)); plo.location=(3,3.9,.55)
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links; tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],sx.inputs[0])
    rr=N.new('ShaderNodeValToRGB'); e=rr.color_ramp.elements; e[0].position=0; e[0].color=(.052,.046,.056,1); e[1].position=.55; e[1].color=(.002,.003,.007,1); k=e.new(.09); k.color=(.030,.034,.052,1); k=e.new(.24); k.color=(.010,.015,.03,1)
    L.new(sx.outputs['Z'],rr.inputs[0]); L.new(rr.outputs[0],N['Background'].inputs[0])
    S.view_settings.view_transform='Khronos PBR Neutral'
    try: pass
    except Exception as ex: print(ex)
    S.view_settings.exposure=.1
    # --- hikâye
    H=.62; D=Vector((1,1,0)).normalized()
    d5=sq('d5'); LEN5=(d5-sq('b3')).length; LENK=(sq('f7')-sq('b3')).length
    def story(t):
        s=dict(bishop=sq('d1'),bp=sq('d7'),wp=sq('e5'),sh=None,beam=0.,blen=0.,crack=0.,spark=None,kl=0.,pl=0.,dim=1.)
        if t<1.9:                                   # açılış kancası: patlama anı
            s.update(bishop=sq('b3'),sh=.05+.2*t,beam=1.,blen=LENK-.2,wp=sq('e5').lerp(sq('d6'),.55+.45*eout(prog(t,0,1.9)))+Vector((0,0,.1*(1-prog(t,0,1.9)))),pl=34*(1-.75*prog(t,0,1.9)),kl=18,crack=0,dim=.8); return s
        s['bishop']=sq('d1').lerp(sq('b3'),ease(prog(t,5.3,6.0)))
        if t>=6.2:
            s['beam']=1.; s['blen']=lerp(.1,LENK-.2,eout(prog(t,6.2,6.5))); s['kl']=26*prog(t,6.42,6.5)*(.85+.15*math.sin(t*23)); s['dim']=lerp(1,.7,prog(t,6.2,6.6))
        s['bp']=sq('d7').lerp(sq('d5'),ease(prog(t,9.75,10.5)))
        if t>=10.36: s['blen']=LEN5-.13; s['spark']=t-10.36; s['kl']=0
        w=lerp(0,1,ease(prog(t,15.75,16.5))) if t<16.5 else 1
        s['wp']=sq('e5').lerp(sq('d6'),w)+Vector((0,0,.16*math.sin(math.pi*w)))
        if t>=16.22:                                # ağır çekim
            u=t-16.22; s['sh']=u*.9 if u<.1 else .09+(u-.1)*.24 if u<1.45 else .414+(u-1.45)*1.1
            s['pl']=60*math.exp(-u*1.3); s['spark']=None if u>.1 else s['spark']
        if t>=17.6: s['blen']=lerp(LEN5-.13,LENK-.2,ease(prog(t,17.6,19.15)))
        if t>=19.1: s['kl']=46*prog(t,19.1,19.2)*(1+.6*math.exp(-(t-19.1)*3)); s['crack']=2.6*ease(prog(t,19.15,20.9)); s['dim']=lerp(.7,.34,prog(t,19.15,20.8))
        return s
    # --- çekimler: (baş, son, fov, konum0, konum1, hedef0, hedef1, odak, f, yatıklık0, yatıklık1)
    V=Vector
    shots=[
     (0,1.9,40,V((4.15,1.75,.62)),V((3.45,1.55,.8)),V((3.1,4.3,.62)),V((3.05,4.3,.6)),lambda t:V((3,3.9,.5)),2.2,-.06,0),
     (1.9,4.75,52,V((6.9,-3.0,2.2)),V((4.3,-2.6,6.6)),V((4.3,4.4,.6)),V((4.05,3.75,0)),lambda t:V((3.6,3.6,.3)),5.6,.05,0),
     (4.75,6.2,42,V((-1.25,4.1,1.05)),V((-1.0,4.35,1.2)),V((2.3,.9,.5)),V((1.2,1.9,.62)),lambda t:story(t)['bishop']+V((0,0,.8)),2.4,0,0),
     (6.2,7.35,48,V((-.75,.0,1.75)),V((-.35,.4,1.9)),V((3.3,4.3,.45)),V((3.5,4.5,.45)),lambda t:V((2.8,3.8,.6)),3.2,0,0),
     (7.35,9.55,40,V((2.6,3.75,1.0)),V((3.5,3.1,1.25)),V((5,6,.92)),V((5,6,.88)),lambda t:V((5,6,1)),2.2,.04,-.02),
     (9.55,11.95,44,V((2.75,.1,1.6)),V((3.1,.6,1.2)),V((3.2,5.2,.35)),V((3.25,4.3,.5)),lambda t:story(t)['bp']+V((0,0,.6)),2.6,0,0),
     (11.95,15.15,37,V((4.7,-.35,.75)),V((3.3,.35,.7)),V((3.5,4,.62)),V((3.48,4,.58)),lambda t:V((3.5,3.85,.6)),2.0,0,0),
     (15.15,17.55,42,V((4.4,.9,1.2)),V((2.95,1.2,.72)),V((3.4,4.3,.5)),V((3.0,4.35,.62)),lambda t:V((3.1,4.0,.5)),2.4,.03,-.05),
     (17.55,20.5,44,V((1.7,1.95,1.15)),V((3.55,4.2,1.12)),V((3.6,4.6,.6)),V((5,6,.98)),lambda t:V((3,4,.6)).lerp(V((5,6,1)),ease(prog(t,17.6,18.9))),2.4,-.05,.0),
     (20.5,DUR,42,V((3.4,1.6,2.0)),V((3.9,-1.9,5.2)),V((4.9,5.9,.75)),V((4.0,4.55,.2)),lambda t:V((5,6,1)),4.0,0,0)]
    cams=[]
    for i,(a,b,fov,p0,p1,t0,t1,foc,f,r0,r1) in enumerate(shots):
        c=cam(f'cam{i}',fov); cams.append((a,b,c))
        for fr in range(max(0,int(a*FPS)-2),int(math.ceil(b*FPS))+3):
            t=fr/FPS; x=clamp((t-a)/(b-a),-.05,1.05)
            x=ease(clamp(x)) if i in (8,) else 1-(1-clamp(x))**1.9 if i in (1,9) else x
            shake=Vector((math.sin(t*61),math.sin(t*47+1),math.sin(t*53+2)))
            k=.03*math.exp(-abs(t-10.5)*7)*(t>10.45)+.035*math.exp(-abs(t-16.25)*6)*(t>16.2)+.04*math.exp(-abs(t-19.15)*6)*(t>19.12)+.02*math.exp(-abs(t-6.45)*8)*(t>6.42)
            hand=Vector((math.sin(t*1.3),math.sin(t*1.7+2),math.sin(t*1.1+4)))*.008
            aim(c,p0.lerp(p1,x)+shake*k+hand,t0.lerp(t1,x)+hand,lerp(r0,r1,x),foc(t),f)
            c.keyframe_insert('location',frame=fr); c.keyframe_insert('rotation_quaternion',frame=fr); c.data.dof.keyframe_insert('focus_distance',frame=fr)
    G=9.8*.55
    def shard_pos(c,v,T,rad):
        z=c.z+v.z*T-.5*G*T*T; x=Vector((c.x+v.x*T,c.y+v.y*T,0))
        # yere değince tek küçük sekme
        disc=v.z*v.z+2*G*max(0,c.z-rad); tb=(v.z+math.sqrt(disc))/G
        if T>tb:
            u=T-tb; vz=.32*math.sqrt(disc); z=max(rad,rad+vz*u-.5*G*u*u); f=tb+(1-math.exp(-2.5*u))/2.5; x=Vector((c.x+v.x*f,c.y+v.y*f,0))
        return Vector((x.x,x.y,z)),min(T,tb+.25*(1-math.exp(-4*max(0,T-tb))))
    def apply(t):
        s=story(t)
        P['d1'].location=s['bishop']; P['d7'].location=s['bp']; P['e5'].location=s['wp']
        P['d7'].hide_render=s['sh'] is not None
        for ob,c,v,ax,w,rad in shards:
            ob.hide_render=s['sh'] is None
            if s['sh'] is not None:
                p,T=shard_pos(c,v,s['sh'],rad); ob.location=d5+p; ob.rotation_mode='QUATERNION'; ob.rotation_quaternion=Quaternion(ax,w*T)
        heat=1 if s['sh'] is None else math.exp(-max(0,s['sh']-.3)*1.6); molten.node_tree.nodes['E'].inputs[1].default_value=2.6*heat
        beam.hide_render=s['beam']<=0
        pulse=1+.12*math.sin(t*37)+.08*math.sin(t*91); beam.location=sq('b3')+D*.14+V((0,0,H)); beam.scale=(.0115*pulse,.0115*pulse,max(.01,s['blen']-.14))
        for o,v,ph,life,r in sparks:
            sp=s['spark']; o.hide_render=True
            if sp is None or (ph>.35 and sp>.7): continue
            q=(sp+ph*life*(sp>.1)); u=q%life; o.hide_render=False
            o.location=d5-D*.15+V((0,0,H))+v*u+V((0,0,-4.5*u*u)); 
            if o.location.z<.01: o.hide_render=True
            o.scale=(r*(1-u/life),)*3
        for o,p,ph in motes: o.location=p+V((.15*math.sin(t*.4+ph),.15*math.cos(t*.33+ph),.12*math.sin(t*.5+2*ph)))
        crack.outputs[0].default_value=s['crack']; kl.energy=s['kl']; pl.energy=s['pl']
        for l,e in ((key,420),(rim,1150),(rimr,420),(ov,75)): l.data.energy=e*(s['dim'] if l is not rim else .35+.65*s['dim'])
    movers=[P['d1'],P['d7'],P['e5']]+[x[0] for x in shards]+[x[0] for x in sparks]
    return S,cams,apply,movers,story
