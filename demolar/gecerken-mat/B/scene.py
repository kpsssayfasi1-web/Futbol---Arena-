import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from bl_common import *
FPS=12; DUR=23.6; MOTION_BLUR=False
TEX=HERE+'/B/tex/'
K=json.load(open(TEX+'kontur.json'))
def hx(h): 
    f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (1,3,5))
def back(x,a=1.9): x-=1; return 1+(a+1)*x**3+a*x*x
def build():
    S=reset(); random.seed(7); S.render.fps=FPS
    def paper(name,col,img=None,mp=None,rough=.85,grain=.07):
        m,b,nt=principled(name,Roughness=rough,Specular_IOR_Level=.25); N,L=nt.nodes,nt.links
        tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=34; n.inputs['Detail'].default_value=4
        L.new(tc.outputs['Object'],n.inputs['Vector'])
        bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.22; bp.inputs['Distance'].default_value=.02; L.new(n.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
        mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=.7; mr.inputs[3].default_value=1-grain*2; mr.inputs[4].default_value=1+grain; L.new(n.outputs[0],mr.inputs[0])
        mu=N.new('ShaderNodeVectorMath'); mu.operation='SCALE'; L.new(mr.outputs[0],mu.inputs['Scale']); L.new(mu.outputs[0],b.inputs['Base Color'])
        if img:
            t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(TEX+img); t.extension='EXTEND'
            if mp=='UV': L.new(tc.outputs['UV'],t.inputs[0])
            else:
                g=N.new('ShaderNodeMapping'); g.inputs['Location'].default_value=(mp[0],mp[1],0); g.inputs['Scale'].default_value=(mp[2],mp[3],1); L.new(tc.outputs['Object'],g.inputs[0]); L.new(g.outputs[0],t.inputs[0])
            L.new(t.outputs[0],mu.inputs[0])
        else: mu.inputs[0].default_value=col
        return m
    CREAM=paper('krem',hx('#FFF3D8')); TEAL=paper('petrol',hx('#3B948B')); LIGHT=paper('acik',hx('#F7E6BE')); PAGE=paper('sayfa',hx('#E8CF9C')); RED=paper('kirmizi',hx('#D8342F')); DRED=paper('koyukirmizi',hx('#96222A'))
    MUST=paper('hardal',hx('#F0AC35')); WOODP=paper('kapi',hx('#8A4A26')); NAVY=paper('lacivert',hx('#262a55')); ORG=paper('turuncu',hx('#EE7A33'))
    def empty(name,loc=(0,0,0),parent=None):
        o=link(bpy.data.objects.new(name,None)); o.location=loc; o.parent=parent; return o
    def cut(name,polys,mat,th,parent=None,z=0.):
        """polys: [[dış, delik...], ...] yerel XY; kalınlık z yönünde"""
        cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=th/2; cu.bevel_depth=.0035; cu.bevel_resolution=0
        for g in polys:
            for ring in g:
                sp=cu.splines.new('POLY'); sp.points.add(len(ring)-1); sp.use_cyclic_u=True
                for p,(x,y) in zip(sp.points,ring): p.co=(x,y,0,1)
        cu.materials.append(mat); o=link(bpy.data.objects.new(name,cu)); o.parent=parent; o.location.z=z; return o
    def rect(x0,x1,y0,y1): return [[[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]]]
    def boxo(name,x0,x1,y0,y1,z0,z1,mat,parent=None):
        me=bpy.data.meshes.new(name); v=[(x,y,z) for z in(z0,z1) for y in(y0,y1) for x in(x0,x1)]
        me.from_pydata(v,[],[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]); me.materials.append(mat); o=link(bpy.data.objects.new(name,me)); o.parent=parent; return o
    # --- masa
    wood,b,nt=principled('masa',Roughness=.42,Specular_IOR_Level=.4); N,L=nt.nodes,nt.links
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.09,1.1,1); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=7; n.inputs['Distortion'].default_value=.8
    r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.33; e[0].color=(.055,.021,.009,1); e[1].position=.7; e[1].color=(.23,.10,.042,1)
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector']); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
    boxo('masa',-40,47,-40,47,-.9,-.42,wood)
    # --- kitap
    HX=3.5; Lh=empty('sol',(HX,0,0)); Rh=empty('sag',(HX,0,0)); Y0,Y1=-1.2,8.2; W=4.85
    for h,s in((Lh,-1),(Rh,1)):
        a,b_=sorted((0,s*W))
        for i in range(5): boxo('yaprak',a+(.02*i if s<0 else 0),b_-(.02*i if s>0 else 0),Y0+.01*i,Y1-.01*i,-.34+i*.066,-.34+i*.066+.058,PAGE,h)
        a,b_=sorted((s*-.02,s*(W+.13))); boxo('kapak',a,b_,Y0-.14,Y1+.14,-.42,-.345,DRED,h)
    me=bpy.data.meshes.new('kapakon'); w,h=W+.13,Y1-Y0+.28
    me.from_pydata([(0,Y0-.14,-.424),(-w,Y0-.14,-.424),(-w,Y1+.14,-.424),(0,Y1+.14,-.424)],[],[(0,1,2,3)])
    uv=me.uv_layers.new(); 
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    me.materials.append(paper('kapakresim',None,'kapak.png','UV',rough=.5,grain=.04)); o=link(bpy.data.objects.new('kapakon',me)); o.parent=Lh
    side=lambda x:Lh if x<3.5 else Rh
    for x in range(8):
        for y in range(8):
            o=boxo('kare',-.487,.487,-.487,.487,0,.022+random.uniform(0,.008),LIGHT if (x+y)%2 else TEAL,side(x)); o.location=(x-HX,y,-.012); o.rotation_euler.z=math.radians(random.gauss(0,.45))
    # --- taşlar
    def scale_poly(n,which,s,cx,base): return [[[[ (x-cx)*s,(base-y)*s] for x,y in ring] for ring in g] for g in K[n][which]]
    def standing(n,s,parent,front_mat,th=.022):
        W_,H_=K[n]['size']; base=max(p[1] for g in K[n]['arka'] for p in g[0]); cx=W_/2
        a=cut(n+'a',scale_poly(n,'arka',s,cx,base),CREAM,th,parent); f=cut(n+'o',scale_poly(n,'on',s,cx,base),front_mat(W_,H_,s,cx,base),th,parent,.034)
        if n=='bP': cut(n+'r',scale_poly(n,'on',s,cx,base),front_mat(W_,H_,s,cx,base),th,parent,-.034)
        return a,f
    mats={}
    def pmat(n):
        def g(W_,H_,s,cx,base):
            # yerel (x,y) -> doku: u=(x/s+cx)/W, v=1-(base-y/s)/H
            if n not in mats: mats[n]=paper(n,None,n+'_dolu.png',(cx/W_,1-base/H_,1/(s*W_),1/(s*H_)),grain=.05)
            return mats[n]
        return g
    P={}; SC={'p':1.42,'n':1.42,'b':1.5,'r':1.4,'q':1.55,'k':1.72}
    for s,t,c in fen_items():
        root=empty('t_'+s,parent=side(sq(s).x)); standing(c+t.upper(),SC[t]/560,root,pmat(c+t.upper()))
        cut('ayak',rect(-.24,.24,-.05,.2),CREAM,.012,root).rotation_euler.x=0
        P[s]=(root,sq(s),random.random())
    PG={s:side(sq(s).x) for s in P}
    # --- kırmızı akordeon şerit
    NS=26; LENK=(sq('f7')-sq('b3')).length; D=Vector((1,1,0)).normalized(); SID=Vector((1,-1,0)).normalized(); FULL=(LENK-.95)*1.05
    rm=bpy.data.meshes.new('serit'); rm.from_pydata([(0,0,0)]*(2*(NS+1)),[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(NS)]); rm.materials.append(RED)
    rib=link(bpy.data.objects.new('serit',rm)); sm=rib.modifiers.new('k','SOLIDIFY'); sm.thickness=.014
    head=cut('ok',[[[[-.3,0],[0,.42],[.3,0]]]],RED,.02); head.rotation_euler=(0,0,math.radians(-45))
    # --- kapı (e6)
    G=empty('kapi'); G.location=sq('e6')
    wd,ht,ow,oh=.72,1.5,.44,.72
    arch=[[ow*math.cos(a),oh+ow*.75*math.sin(a)] for a in [math.pi*i/14 for i in range(15)]]
    cren=[]; nx=5; 
    for i in range(nx):
        x1=wd-2*wd*i/nx; x0=wd-2*wd*(i+1)/nx; h=ht if i%2==0 else ht-.17; cren+=[[x1,h],[x0,h]]
    fac=[[[-wd,0],[-ow,0]]+arch[::-1]+[[ow,0],[wd,0]]+cren]
    grow=lambda ring,k:[[x*(1+k),y*(1+k*.6)] for x,y in ring]
    cut('g0',[[[[-wd-.05,0],[-ow+.03,0]]+[[x*.93,y-.02] for x,y in arch[::-1]]+[[ow-.03,0],[wd+.05,0]]+[[x*1.07,y+.05] for x,y in cren]]],CREAM,.02,G)
    cut('g1',[fac],MUST,.022,G,.03)
    for _ in range(17):
        x=random.choice([-1,1])*random.uniform(ow+.05,wd-.1); y=random.uniform(.06,1.24)
        cut('tugla',rect(x-.06,x+.06,y-.025,y+.025),ORG,.01,G,.046)
    for x in(-.35,0,.35): cut('tugla',rect(x-.07,x+.07,1.33-.05*abs(x)-.03,1.33-.05*abs(x)+.02),ORG,.01,G,.046)
    leaf=[]
    for s in(-1,1):
        hz=empty('men',(s*ow,0,.0),G); pts=[[0,0]]+[[p[0]-s*ow,p[1]] for p in (arch if s>0 else arch[::-1])[:8]]+[[-s*ow+s*.012,0]]
        cut('kanat',[[pts]],WOODP,.026,hz)
        for y in(.2,.62): cut('mentese',rect(*sorted((-s*.03,-s*.32)),y-.03,y+.03),NAVY,.012,hz,.022)
        cut('tokmak',[[[[-s*(ow-.09)+.035*math.cos(a),.45+.035*math.sin(a)] for a in [i*math.pi/6 for i in range(12)]]]],MUST,.02,hz,.03)
        leaf.append((hz,s))
    # --- patlama yıldızı, yelpaze, yazı
    star=empty('yildiz',(5,6.42,.95)); 
    def st(R,r,n,ph=0): return [[[ (R if i%2==0 else r)*math.cos(math.pi*i/n+ph),(R if i%2==0 else r)*math.sin(math.pi*i/n+ph)] for i in range(2*n)]]
    cut('y0',[st(1.32,.86,13)],CREAM,.02,star); cut('y1',[st(1.2,.78,13)],RED,.02,star,.03); cut('y2',[st(.92,.62,13,.1)],MUST,.02,star,.06); star.rotation_euler.x=math.radians(80)
    fan=empty('yelpaze',(4.45,7.86,.0)); wed=[]; NW=15; aw=math.pi/NW
    for i in range(NW):
        o=cut('dilim',[[[[0,0]]+[[3.55*math.cos(a),3.55*math.sin(a)] for a in [aw*1.12*k/6 for k in range(7)]]]],MUST if i%2==0 else CREAM,.012,fan,.004*i-.05); wed.append((o,i))
    yaz=empty('yazi',(4.45,7.45,0)); s=3.55/1230; W_,H_=K['sahmat']['size']
    let=empty('harf',(0,1.93,0),yaz); base=330
    cut('h0',scale_poly('sahmat','arka',s,W_/2,base),CREAM,.03,let); cut('h1',scale_poly('sahmat','on',s,W_/2,base),RED,.05,let,.045)
    # --- konfeti
    conf=[]; cm=[RED,MUST,TEAL,CREAM,ORG,NAVY]
    for i in range(130):
        w=random.uniform(.05,.1); o=cut('konf',rect(-w,w,-w*.55,w*.55),cm[i%6],.004)
        conf.append((o,Vector((random.uniform(.5,8.2),random.uniform(1.5,7.6),random.uniform(4.0,8.8))),random.uniform(1.4,2.3),random.random()*6.28,Euler([random.uniform(-6,6) for _ in range(3)])))
    bits=[]
    for i in range(30):
        w=random.uniform(.03,.075); o=cut('parca',[[[[random.uniform(-w,-w*.3),-w],[w,random.uniform(-w,0)],[random.uniform(0,w),w]]]],[NAVY,CREAM,NAVY,MUST][i%4],.006)
        a=random.uniform(0,6.28); v=random.uniform(.6,2.1); bits.append((o,Vector((math.cos(a)*v,math.sin(a)*v,random.uniform(1.4,3.6))),Euler([random.uniform(-9,9) for _ in range(3)])))
    # --- masa süsleri
    def pencil(loc,rz,col):
        for r0,r1,z0,z1,m in((.13,.13,0,5.2,paper('kalem',hx(col),rough=.4)),(.13,.035,5.2,5.62,LIGHT),(.035,.004,5.62,5.75,NAVY),(.135,.135,-.35,0,RED)):
            bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=6 if r0==r1 else 12,radius1=r0,radius2=r1,depth=z1-z0)
            for v in bm.verts: v.co.z+=(z0+z1)/2
            me=bpy.data.meshes.new('kalem'); bm.to_mesh(me); bm.free(); me.materials.append(m); o=link(bpy.data.objects.new('kalem',me)); o.location=loc; o.rotation_euler=(math.radians(90),0,rz)
    pencil((-3.6,6.5,-.29),math.radians(18),'#2F7F79'); pencil((9.9,1.2,-.29),math.radians(170),'#F0AC35'); pencil((10.6,2.2,-.29),math.radians(160),'#D8342F')
    for i in range(34):
        x,y=random.choice([(random.uniform(-6,-1.9),random.uniform(-4,10)),(random.uniform(9,13),random.uniform(-4,10)),(random.uniform(-3,10),random.uniform(-6,-1.8)),(random.uniform(-3,10),random.uniform(9,13))]); w=random.uniform(.08,.28)
        o=cut('kirpik',[[[[random.uniform(-w,0),-w],[w,random.uniform(-w,w*.4)],[random.uniform(-w,w),w]]]],cm[i%6],.012); o.location=(x,y,-.40); o.rotation_euler=(random.uniform(-.1,.1),random.uniform(-.1,.1),random.uniform(0,6))
    # --- fon: gece mavisi kâğıt duvar, asılı yıldızlar ve hilal
    WALL=paper('duvar',hx('#2C3F78')); boxo('duvar',-40,48,19,19.4,-.6,40,WALL); boxo('tepe',-40,48,17.2,17.4,-.6,1.6,paper('tepe',hx('#1F2C5A'))) 
    for i in range(46):
        x=random.uniform(-9,17); z=random.uniform(1.2,17); q=random.uniform(.16,.42)
        o=cut('yil',[st(q,q*.45,5,.31)],MUST if i%3 else CREAM,.03); o.location=(x,random.uniform(13.5,18.4),z); o.rotation_euler=(math.radians(90),0,random.uniform(-.3,.3))
        boxo('ip',x-.008,x+.008,o.location.y+.03,o.location.y+.04,z,24,CREAM)
    ay=[[1.5*math.cos(a),1.5*math.sin(a)] for a in [math.radians(50+260*k/30) for k in range(31)]]; ic=[[.62+1.17*math.cos(a),1.17*math.sin(a)] for a in [math.radians(281-202*k/24) for k in range(25)]]
    o=cut('ay',[[ay+ic]],CREAM,.05); o.location=(-.6,16.5,8.6); o.rotation_euler=(math.radians(90),0,0)
    # --- ışık
    area('on',(3,-13,8),(4,5,.5),5,900,(1,.93,.84)); area('duvarisik',(4,8,13),(4,19,6),5,700,(1,.86,.66))
    key=area('key',(-6,-1.5,11),(3.8,4,0),1.5,2300,(1,.83,.62)); fill=area('dolgu',(13,-6,9),(4,4,0),7,560,(.70,.82,1)); top=area('arka',(6,15,7),(4,5,0),4,520,(1,.75,.55))
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.23,.18,.16,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.exposure=.22
    V=Vector
    shots=[ # baş,son,fov,p0,p1,t0,t1,odak,f
     (0,2.45,38,V((6.0,-2.6,13.2)),V((4.0,-7.5,21.5)),V((5.95,3.4,0)),V((3.6,3.4,0)),V((3.6,3.4,.4)),4,'io'),
     (2.45,4.75,40,V((5.4,-5.6,6.2)),V((4.7,-3.6,4.6)),V((4.5,4.0,.2)),V((4.6,4.6,.45)),V((4.8,5.5,.8)),1.6,'o'),
     (4.75,7.35,42,V((1.5,-4.6,3.7)),V((-.5,-2.5,5.0)),V((2.1,1.2,.45)),V((2.55,4.1,.3)),V((2,2.4,.6)),1.4,'io'),
     (7.35,9.4,38,V((4.3,1.0,2.1)),V((4.75,1.8,1.9)),V((5,6,.95)),V((5,6,.92)),V((5,6,.8)),1.1,'l'),
     (9.4,11.95,42,V((2.0,-1.0,3.1)),V((2.3,-.1,2.35)),V((3.5,5.0,.55)),V((3.6,4.6,.68)),V((3.3,4.4,.6)),1.4,'l'),
     (11.95,15.15,36,V((3.9,-2.6,2.2)),V((3.35,-1.7,1.7)),V((3.5,4,.62)),V((3.5,4,.6)),V((3.5,4,.5)),1.0,'l'),
     (15.15,17.45,42,V((3.9,-.8,2.1)),V((3.1,-.6,1.9)),V((3.4,4.3,.75)),V((3.3,4.5,.85)),V((3.2,4.4,.6)),1.4,'l'),
     (17.45,20.45,42,V((1.9,-.6,3.0)),V((3.3,-.2,3.1)),V((3.3,4.4,.6)),V((4.75,5.8,.95)),V((4.5,5.5,.8)),1.4,'io'),
     (20.45,DUR,42,V((4.6,-1.0,2.9)),V((4.45,-4.4,4.0)),V((4.8,6.5,1.5)),V((4.45,6.4,1.75)),V((4.8,6.4,1.2)),2.2,'o')]
    cams=[(a,b,cam(f'cam{i}',fov)) for i,(a,b,fov,*_) in enumerate(shots)]
    def apply(t):
        R=random.Random(int(round(t*FPS))); jit=lambda s:R.gauss(0,s)
        th=lerp(170,0,ease(prog(t,.0,1.55))); th=th-0 if t<1.55 else 2.2*math.exp(-(t-1.55)*7)*abs(math.cos((t-1.55)*14)); Lh.rotation_euler.y=math.radians(th)
        hop=lambda x:abs(math.sin(x*math.pi*3))*.09*(0<x<1)
        for s,(root,p,q) in P.items():
            up=1.25+.085*(p.x*.35+p.y*.95)+q*.12; a=prog(t,up,up+.42); ang=lerp(3,84,back(a)) if a>0 else 3
            pos=p.copy(); rz=jit(.35); hide=False
            if s=='d1': x=ease(prog(t,5.3,6.05)); pos=p.lerp(sq('b3'),x); pos.z=hop(x); rz+=7*math.sin(x*math.pi*6)*(0<x<1)
            if s=='d7': x=ease(prog(t,9.7,10.6)); pos=p.lerp(sq('d5'),x); pos.z=hop(x); rz+=8*math.sin(x*math.pi*6)*(0<x<1)
            if s=='e5': x=ease(prog(t,15.7,16.55)); pos=p.lerp(sq('d6'),x); pos.z=.42*math.sin(math.pi*x); rz+=-14*math.sin(x*math.pi)
            rx=ang+jit(.4); ry=0
            if s=='d7' and t>=16.2:
                u=t-16.2; pos=sq('d5')+V((-.12*u+.3*math.sin(u*4.5),-.35*u-.7*u*u,1.75*u-.2*u*u)); rx=84-190*u; rz=55*math.sin(u*4); ry=110*u; hide=u>2.2
            if s=='f7':
                for t0,am in((6.55,9),(19.15,13)):
                    if t>t0: rz+=am*math.exp(-(t-t0)*1.6)*math.sin((t-t0)*21)
                if 6.5<t<10.5: rz+=1.8*math.sin(t*19)
            if s=='c6' and False: pass
            root.location=pos-V((HX,0,0))+V((jit(.004),jit(.004)-.1,.012)); root.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(rz))
            for c in root.children: c.hide_render=hide
        # şerit
        A=sq('b3')+D*.42; m5=(sq('d5')-sq('b3')).length-.42-.62; mk=LENK-.42-.80
        ln=0
        if t>=6.15: ln=lerp(.25,mk,back(prog(t,6.15,6.7),1.2))
        if t>=10.2: ln=lerp(mk,m5,back(prog(t,10.2,10.65),2.2))
        if t>=17.75: ln=lerp(m5,m5-.35,ease(prog(t,17.75,18.4)))
        if t>=18.4: ln=lerp(m5-.35,mk,back(prog(t,18.75,19.2),1.3))
        rib.hide_render=head.hide_render=ln<=0
        if ln>0:
            h=min(ln/NS,FULL/NS); z=math.sqrt(max(0,(FULL/NS)**2-h*h)); z=min(z,.2)
            for i in range(NS+1):
                c=A+D*(ln*i/NS)+V((0,0,.055+(z if i%2 else 0)))
                rm.vertices[2*i].co=c+SID*.13; rm.vertices[2*i+1].co=c-SID*.13
            rm.update(); head.location=A+D*(ln-.02)+V((0,0,.075))
        # kapı
        g=back(prog(t,9.9,10.4)); dn=ease(prog(t,19.75,20.2)); G.rotation_euler=(math.radians(lerp(0,88,g)*(1-dn)),0,math.radians(-45+jit(.3)))
        vis=9.9<t<20.2
        for c in G.children_recursive: c.hide_render=not vis
        op=1-back(prog(t,10.75,11.05),1.2) if t<17 else back(prog(t,17.6,18.05),1.4)
        for hz,s_ in leaf: hz.rotation_euler.y=math.radians(s_*108*op)
        # yıldız
        x=prog(t,19.1,19.4); star.scale=(max(.001,back(x,2.5)*(1-ease(prog(t,20.45,20.7)))),)*3; star.rotation_euler.y=math.radians(8*math.sin(t*5))
        for c in star.children: c.hide_render=not(19.1<t<20.7)
        x=back(prog(t,20.4,21.0),1.1); fan.rotation_euler.x=math.radians(82)
        for o,i in wed: o.rotation_euler.z=max(0,i*aw*x); o.hide_render=t<20.4
        x=prog(t,20.62,21.05); yaz.rotation_euler.x=math.radians(82); let.scale=(max(.001,back(x,2.4)),)*3; let.rotation_euler.z=math.radians(jit(.5))
        for c in let.children: c.hide_render=t<20.62
        for o,p,v,ph,e in conf:
            u=t-20.6; o.hide_render=u<0
            if u>=0: z=p.z-v*u; o.location=(p.x+.25*math.sin(u*3+ph),p.y+.2*math.cos(u*2.6+ph),max(.05,z)); q=u if z>.05 else (p.z-.05)/v; o.rotation_euler=(e.x*q,e.y*q,e.z*q) if z>.05 else (0,0,e.z)
        for o,v,e in bits:
            u=t-16.25; o.hide_render=not(0<=u<3.6); T=min(u,(v.z+math.sqrt(v.z**2+2*6*.5))/6)
            if u>=0: o.location=sq('d5')+V((v.x*T,v.y*T,max(.05,.5+v.z*T-3*T*T))); o.rotation_euler=(e.x*T,e.y*T,e.z*T)
        key.data.energy=2300*(1+jit(.008))
        for (a,b,c),(_,_,fov,p0,p1,t0,t1,foc,f,md) in zip(cams,shots):
            if a<=t+1e-6<b:
                x=clamp((t-a)/(b-a)); x=ease(x) if md=='io' else eout(x) if md=='o' else x
                k=.05*math.exp(-abs(t-19.17)*7)*(t>19.12)+.03*math.exp(-abs(t-11.03)*8)*(t>10.98)
                aim(c,p0.lerp(p1,x)+V((jit(1),jit(1),jit(1)))*(.004+k),t0.lerp(t1,x),0,foc,f)
    return S,cams,apply,[],None
