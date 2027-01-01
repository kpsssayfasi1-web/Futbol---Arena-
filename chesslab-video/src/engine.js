const PATHC=[Math.pow(0.84,2.2),Math.pow(0.62,2.2),Math.pow(0.24,2.2)];
// ---------- math ----------
const M4 = {
  ident(){const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m;},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;},
  persp(fovy,asp,n,f){const t=1/Math.tan(fovy/2),m=new Float32Array(16);m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m;},
  ortho(l,r,b,t,n,f){const m=M4.ident();m[0]=2/(r-l);m[5]=2/(t-b);m[10]=-2/(f-n);m[12]=-(r+l)/(r-l);m[13]=-(t+b)/(t-b);m[14]=-(f+n)/(f-n);return m;},
  lookAt(e,c,u){let z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);const m=M4.ident();
    m[0]=x[0];m[4]=x[1];m[8]=x[2];m[1]=y[0];m[5]=y[1];m[9]=y[2];m[2]=z[0];m[6]=z[1];m[10]=z[2];
    m[12]=-dot(x,e);m[13]=-dot(y,e);m[14]=-dot(z,e);return m;},
  trans(x,y,z){const m=M4.ident();m[12]=x;m[13]=y;m[14]=z;return m;},
  scale(x,y,z){const m=M4.ident();m[0]=x;m[5]=y;m[10]=z;return m;},
  rotY(a){const m=M4.ident(),c=Math.cos(a),s=Math.sin(a);m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m;},
  rotAxis(ax,a){const [x,y,z]=norm(ax),c=Math.cos(a),s=Math.sin(a),t=1-c,m=M4.ident();
    m[0]=t*x*x+c;m[1]=t*x*y+s*z;m[2]=t*x*z-s*y;m[4]=t*x*y-s*z;m[5]=t*y*y+c;m[6]=t*y*z+s*x;m[8]=t*x*z+s*y;m[9]=t*y*z-s*x;m[10]=t*z*z+c;return m;},
  xf(m,p){const x=p[0],y=p[1],z=p[2];const w=m[3]*x+m[7]*y+m[11]*z+m[15];return [(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,(m[2]*x+m[6]*y+m[10]*z+m[14])/w,w];}
};
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
function mulv(a,s){return [a[0]*s,a[1]*s,a[2]*s];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function norm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const eout=t=>1-Math.pow(1-t,3);
const ein=t=>t*t*t;
const eback=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2);};
function srgb(h){const n=parseInt(h.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(v=>Math.pow(v,2.2));}

// ---------- geometry ----------
function G(){return {p:[],n:[]};}
function tri(g,a,b,c,na,nb,nc){g.p.push(...a,...b,...c);g.n.push(...na,...nb,...nc);}
function bez(p0,p1,p2,n){const o=[];for(let i=1;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]);}return o;}
function arcPts(cx,cy,R,a0,a1,n){const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+R*Math.cos(a),cy+R*Math.sin(a)]);}return o;}
// profile builder: P.m(r,y) move; P.l(r,y,crease); P.b(ctrl, end, n); P.a(...)
function Prof(){const pts=[];const api={
  pt(r,y,c){pts.push({r,y,c:!!c});return api;},
  bz(c1,end,n=8){const last=pts[pts.length-1];bez([last.r,last.y],c1,end,n).forEach((q,i)=>pts.push({r:q[0],y:q[1],c:false}));return api;},
  arc(cx,cy,R,a0,a1,n=12){arcPts(cx,cy,R,a0,a1,n).forEach(q=>pts.push({r:Math.max(0,q[0]),y:q[1],c:false}));return api;},
  crease(){pts[pts.length-1].c=true;return api;},
  pts};return api;}
function lathe(g,pts,seg=48){
  // segment normals
  const sn=[];for(let i=0;i<pts.length-1;i++){const dr=pts[i+1].r-pts[i].r,dy=pts[i+1].y-pts[i].y;const l=Math.hypot(dr,dy)||1;sn.push([dy/l,-dr/l]);}
  for(let i=0;i<pts.length-1;i++){
    const a=pts[i],b=pts[i+1];
    let na=sn[i],nb=sn[i];
    if(i>0&&!a.c){na=[(sn[i-1][0]+sn[i][0]),(sn[i-1][1]+sn[i][1])];const l=Math.hypot(...na)||1;na=[na[0]/l,na[1]/l];}
    if(i<pts.length-2&&!b.c){nb=[(sn[i][0]+sn[i+1][0]),(sn[i][1]+sn[i+1][1])];const l=Math.hypot(...nb)||1;nb=[nb[0]/l,nb[1]/l];}
    if(Math.abs(a.r-b.r)<1e-6&&a.r<1e-6)continue;
    for(let s=0;s<seg;s++){
      const t0=s/seg*Math.PI*2,t1=(s+1)/seg*Math.PI*2;
      const c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1);
      const A0=[a.r*c0,a.y,a.r*s0],A1=[a.r*c1,a.y,a.r*s1],B0=[b.r*c0,b.y,b.r*s0],B1=[b.r*c1,b.y,b.r*s1];
      const NA0=[na[0]*c0,na[1],na[0]*s0],NA1=[na[0]*c1,na[1],na[0]*s1],NB0=[nb[0]*c0,nb[1],nb[0]*s0],NB1=[nb[0]*c1,nb[1],nb[0]*s1];
      tri(g,A0,B0,B1,NA0,NB0,NB1);tri(g,A0,B1,A1,NA0,NB1,NA1);
    }
  }
}
function box(g,c,s,ry=0,rx=0){
  const [hx,hy,hz]=[s[0]/2,s[1]/2,s[2]/2];
  const R=M4.mul(M4.rotY(ry),M4.rotAxis([1,0,0],rx||0));
  const P=v=>{const q=M4.xf(R,v);return [q[0]+c[0],q[1]+c[1],q[2]+c[2]];};
  const N=v=>{const q=M4.xf(R,v);const o=M4.xf(R,[0,0,0]);return norm(sub(q,o));};
  const faces=[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[0,0,-1],[1,0,0]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
  for(const [n,u,v] of faces){
    const ctr=[n[0]*hx,n[1]*hy,n[2]*hz];
    const U=[u[0]*hx,u[1]*hy,u[2]*hz],V=[v[0]*hx,v[1]*hy,v[2]*hz];
    // fix: u,v magnitudes along their own axes
    const q=(a,b)=>P(add(add(ctr,mulv(U,a)),mulv(V,b)));
    const nn=N(n);
    tri(g,q(-1,-1),q(1,-1),q(1,1),nn,nn,nn);tri(g,q(-1,-1),q(1,1),q(-1,1),nn,nn,nn);
  }
}
function sphere(g,c,R,seg=16){const p=Prof();p.arc(0,0,R,-Math.PI/2,Math.PI/2,seg);const pts=p.pts.map(q=>({r:q.r,y:q.y+c[1],c:false}));
  const g2=G();lathe(g2,pts,seg*2);for(let i=0;i<g2.p.length;i+=3){g.p.push(g2.p[i]+c[0],g2.p[i+1],g2.p[i+2]+c[2]);g.n.push(g2.n[i],g2.n[i+1],g2.n[i+2]);}}
function rbase(p,R,top){ // classic stepped base
  p.pt(0,0,1).pt(R,0,1).pt(R,0.035).bz([R+0.012,0.07],[R-0.025,0.095],5).crease()
   .bz([R-0.07,0.1],[R-0.085,0.125],4).bz([R-0.06,0.14],[R-0.07,0.16],4).crease()
   .pt(R-0.13,top,1);
}
function pawnG(){const g=G(),p=Prof();
  p.pt(0,0,1).pt(0.33,0,1).pt(0.33,0.035).bz([0.345,0.075],[0.3,0.1],5).crease().bz([0.25,0.105],[0.235,0.13],4).bz([0.255,0.15],[0.235,0.17],4).crease()
   .pt(0.19,0.185,1).bz([0.13,0.3],[0.105,0.47],10).crease()
   .bz([0.2,0.47],[0.19,0.5],4).bz([0.18,0.53],[0.1,0.535],4).crease()
   .arc(0,0.645,0.125,-1.15,Math.PI/2,16);
  lathe(g,p.pts);return g;}
function rookG(){const g=G(),p=Prof();
  p.pt(0,0,1).pt(0.36,0,1).pt(0.36,0.04).bz([0.375,0.08],[0.33,0.105],5).crease().bz([0.28,0.11],[0.265,0.14],4).bz([0.29,0.16],[0.265,0.185],4).crease()
   .pt(0.215,0.2,1).bz([0.18,0.42],[0.19,0.6],10).crease()
   .bz([0.25,0.6],[0.26,0.64],4).pt(0.26,0.79,1).pt(0.205,0.79,1).pt(0.205,0.72,1).pt(0,0.72,1);
  lathe(g,p.pts);
  const n=6;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.PI/n;box(g,[Math.cos(a)*0.232,0.835,Math.sin(a)*0.232],[0.1,0.1,0.15],-a);}
  return g;}
function bishopG(){const g=G(),p=Prof();
  p.pt(0,0,1).pt(0.34,0,1).pt(0.34,0.04).bz([0.355,0.08],[0.31,0.105],5).crease().bz([0.26,0.11],[0.245,0.14],4).bz([0.27,0.16],[0.245,0.185],4).crease()
   .pt(0.19,0.2,1).bz([0.11,0.45],[0.09,0.62],12).crease()
   .bz([0.19,0.62],[0.18,0.65],4).bz([0.17,0.68],[0.08,0.685],4).crease()
   .bz([0.17,0.76],[0.135,0.86],8).bz([0.1,0.94],[0.035,0.985],8).crease()
   .arc(0,1.02,0.045,-1.0,Math.PI/2,8);
  lathe(g,p.pts);
  // mitre slit: dark-looking notch via thin box tilted (adds shape)
  box(g,[0.0,0.86,0.0],[0.03,0.05,0.27],0.6,0.0);
  return g;}
function queenG(){const g=G(),p=Prof();
  p.pt(0,0,1).pt(0.37,0,1).pt(0.37,0.045).bz([0.385,0.085],[0.335,0.11],5).crease().bz([0.285,0.115],[0.27,0.145],4).bz([0.295,0.165],[0.27,0.19],4).crease()
   .pt(0.21,0.205,1).bz([0.11,0.55],[0.1,0.8],14).crease()
   .bz([0.21,0.8],[0.2,0.835],4).bz([0.19,0.865],[0.1,0.87],4).crease()
   .bz([0.15,0.95],[0.205,1.06],8).crease().pt(0.18,1.075,1).bz([0.12,1.08],[0.1,1.1],4)
   .arc(0,1.1,0.1,0,Math.PI/2,8);
  lathe(g,p.pts);
  const n=9;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;sphere(g,[Math.cos(a)*0.2,1.085,Math.sin(a)*0.2],0.035,8);}
  sphere(g,[0,1.235,0],0.05,10);
  return g;}
function kingG(){const g=G(),p=Prof();
  p.pt(0,0,1).pt(0.38,0,1).pt(0.38,0.045).bz([0.395,0.085],[0.345,0.11],5).crease().bz([0.295,0.115],[0.28,0.145],4).bz([0.305,0.165],[0.28,0.19],4).crease()
   .pt(0.22,0.205,1).bz([0.12,0.58],[0.11,0.86],14).crease()
   .bz([0.22,0.86],[0.21,0.895],4).bz([0.2,0.925],[0.11,0.93],4).crease()
   .bz([0.16,1.0],[0.2,1.1],8).crease().pt(0.17,1.12,1).bz([0.1,1.13],[0.08,1.2],6).bz([0.06,1.24],[0,1.245],4);
  lathe(g,p.pts);
  box(g,[0,1.36,0],[0.07,0.24,0.07]);box(g,[0,1.38,0],[0.2,0.065,0.07]);
  return g;}
// knight: lathe base + bevelled extruded silhouette
function triangulate(poly){const idx=poly.map((_,i)=>i),out=[];let guard=0;
  const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
  const inside=(p,a,b,c)=>area(a,b,p)>=0&&area(b,c,p)>=0&&area(c,a,p)>=0;
  while(idx.length>3&&guard++<2000){let found=false;
    for(let i=0;i<idx.length;i++){const ia=idx[(i+idx.length-1)%idx.length],ib=idx[i],ic=idx[(i+1)%idx.length];const a=poly[ia],b=poly[ib],c=poly[ic];
      if(area(a,b,c)<=1e-9)continue;let ok=true;for(const j of idx){if(j===ia||j===ib||j===ic)continue;if(inside(poly[j],a,b,c)){ok=false;break;}}
      if(ok){out.push([ia,ib,ic]);idx.splice(i,1);found=true;break;}}
    if(!found)break;}
  if(idx.length===3)out.push(idx.slice());return out;}
function knightG(){const g=G(),p=Prof();
  p.pt(0,0,1).pt(0.36,0,1).pt(0.36,0.04).bz([0.375,0.08],[0.33,0.105],5).crease().bz([0.28,0.11],[0.265,0.14],4).bz([0.29,0.16],[0.265,0.185],4).crease()
   .pt(0.25,0.21,1).pt(0,0.21,1);
  lathe(g,p.pts);
  let poly=[[-0.25,0.2],[0.23,0.2],[0.24,0.27],[0.17,0.36],[0.12,0.44],[0.13,0.5],[0.2,0.55],[0.29,0.585],[0.345,0.63],[0.35,0.69],[0.315,0.735],[0.24,0.775],[0.17,0.83],[0.13,0.9],[0.11,0.97],[0.075,1.02],[0.04,0.965],[0.0,0.955],[-0.07,0.935],[-0.15,0.88],[-0.215,0.78],[-0.255,0.65],[-0.28,0.5],[-0.285,0.36],[-0.27,0.27]];
  // ensure CCW
  let A=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];A+=a[0]*b[1]-b[0]*a[1];}if(A<0)poly.reverse();
  const n=poly.length;
  // outward normals per vertex
  const vn=poly.map((q,i)=>{const a=poly[(i+n-1)%n],b=poly[(i+1)%n];const e1=[q[0]-a[0],q[1]-a[1]],e2=[b[0]-q[0],b[1]-q[1]];
    const n1=[e1[1],-e1[0]],n2=[e2[1],-e2[0]];const l1=Math.hypot(...n1),l2=Math.hypot(...n2);let v=[n1[0]/l1+n2[0]/l2,n1[1]/l1+n2[1]/l2];const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l];});
  const B=0.045,T=0.13,Z1=T-B;
  const inset=poly.map((q,i)=>[q[0]-vn[i][0]*B*0.9,q[1]-vn[i][1]*B*0.9]);
  const tris=triangulate(inset);
  for(const s of [1,-1]){const nz=[0,0,s];for(const [a,b,c] of tris){const A_=[inset[a][0],inset[a][1],s*T],B_=[inset[b][0],inset[b][1],s*T],C_=[inset[c][0],inset[c][1],s*T];if(s>0)tri(g,A_,B_,C_,nz,nz,nz);else tri(g,A_,C_,B_,nz,nz,nz);}}
  for(let i=0;i<n;i++){const j=(i+1)%n;const a=poly[i],b=poly[j];const na=[vn[i][0],vn[i][1],0],nb=[vn[j][0],vn[j][1],0];
    const a0=[a[0],a[1],Z1],a1=[a[0],a[1],-Z1],b0=[b[0],b[1],Z1],b1=[b[0],b[1],-Z1];
    tri(g,a0,a1,b1,na,na,nb);tri(g,a0,b1,b0,na,nb,nb);
    for(const s of [1,-1]){const ia=inset[i],ib=inset[j];const A0=[a[0],a[1],s*Z1],B0=[b[0],b[1],s*Z1],A1=[ia[0],ia[1],s*T],B1=[ib[0],ib[1],s*T];
      const nA=norm([vn[i][0],vn[i][1],s*1.0]),nB=norm([vn[j][0],vn[j][1],s*1.0]);
      if(s>0){tri(g,A0,B0,B1,nA,nB,nB);tri(g,A0,B1,A1,nA,nB,nA);}else{tri(g,A0,B1,B0,nA,nB,nB);tri(g,A0,A1,B1,nA,nA,nB);}}}
  // eyes & nostril hints (tiny spheres) + mane ridge
  sphere(g,[0.17,0.82,0.13],0.022,6);sphere(g,[0.17,0.82,-0.13],0.022,6);
  return g;}

// ---------- renderer ----------
const PIECE_VS=`#version 300 es
in vec3 aP;in vec3 aN;uniform mat4 uM,uVP,uLVP;uniform float uMir;out vec3 vW,vN;out vec4 vL;
void main(){vec4 w=uM*vec4(aP,1.);if(uMir>.5)w.y=-w.y;vec3 n=mat3(uM)*aN;if(uMir>.5)n.y=-n.y;vN=n;vW=w.xyz;vL=uLVP*w;gl_Position=uVP*w;}`;
const COMMON=`
uniform vec3 uCam,uL;uniform highp sampler2DShadow uSh;
uniform vec4 uSpot;uniform vec3 uSpotC;uniform float uDim;
vec3 spotMul(vec2 xz){float d=length(xz-uSpot.xy);float f=exp(-d*d/(uSpot.z*uSpot.z));return vec3(1.-uDim*(1.-f))+uSpotC*f*uSpot.w;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 outc(vec3 c){return pow(aces(c*uExp),vec3(1./2.2));}
float shadow(vec4 l){vec3 p=l.xyz/l.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return 1.;float s=0.;
 vec2 o[8]=vec2[](vec2(-.7,-.3),vec2(.6,-.6),vec2(-.2,.8),vec2(.9,.3),vec2(-.9,.5),vec2(.2,-.95),vec2(.4,.7),vec2(-.5,-.9));
 for(int i=0;i<8;i++)s+=texture(uSh,vec3(p.xy+o[i]*uSoft,p.z-.0012));return s/8.;}
vec3 env(vec3 r){vec3 c=mix(vec3(.012,.016,.03),vec3(.06,.07,.1),smoothstep(-.2,.9,r.y));
 c+=vec3(1.,.95,.86)*smoothstep(.86,.975,dot(r,normalize(vec3(-.5,.9,.55))))*3.2;
 c+=vec3(.7,.82,1.)*smoothstep(.92,.985,dot(r,normalize(vec3(.95,.3,.25))))*1.6;
 c+=vec3(.55,.65,.9)*smoothstep(.82,.97,dot(r,normalize(vec3(.05,.45,-1.))))*1.3;return c;}
`;
const PIECE_FS=`#version 300 es
precision highp float;in vec3 vW,vN;in vec4 vL;out vec4 o;
uniform float uExp,uSoft;
${COMMON}
uniform vec3 uAlb,uRim,uHiC;uniform float uSpec,uGl,uEnv,uMir,uWrap,uAlpha;uniform vec4 uTint;
void main(){if(uMir<.5&&vW.y<-.004)discard;if(uMir>.5&&vW.y>.004)discard;vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);vec3 L=uL;
 float sh=uMir>.5?1.:shadow(vL);
 float nl=dot(N,L);float dif=max((nl+uWrap)/(1.+uWrap),0.)*sh;
 vec3 F=normalize(vec3(.8,.35,.6));float fill=max(dot(N,F),0.)*.22;
 float ao=.45+.55*smoothstep(0.,.35,abs(vW.y));
 vec3 amb=mix(vec3(.05,.045,.04),vec3(.16,.18,.24),N.y*.5+.5)*ao;
 vec3 H=normalize(L+V);float sp=pow(max(dot(N,H),0.),uGl)*uSpec*sh*(uGl+8.)/40.;
 float fr=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);
 vec3 rim=uRim*pow(1.-max(dot(N,V),0.),2.5)*smoothstep(-.3,.6,dot(N,normalize(vec3(0.,.4,-1.))));
 vec3 c=uAlb*(amb+dif*vec3(1.,.95,.88)*1.25+fill*vec3(.75,.85,1.))+sp*vec3(1.,.97,.92)+env(R)*mix(fr,1.,.0)*uEnv*ao+rim;
 c*=spotMul(vW.xz);c+=uHiC*.03+uHiC*pow(1.-max(dot(N,V),0.),3.5)*2.4;
 vec3 tc=uTint.rgb*(.12+.75*dif+.08)+sp*.6;c=mix(c,tc,uTint.a);
 float a=uAlpha;if(uMir>.5){a=.32*exp(-abs(vW.y)*2.2);}
 o=vec4(outc(c),a);}`;
const SHADOW_VS=`#version 300 es
in vec3 aP;in vec3 aN;uniform mat4 uM,uLVP;out float vY;void main(){vec4 w=uM*vec4(aP,1.);vY=w.y;gl_Position=uLVP*w;}`;
const SHADOW_FS=`#version 300 es
precision mediump float;in float vY;out vec4 o;void main(){if(vY<-.004)discard;o=vec4(1.);}`;
const GROUND_VS=`#version 300 es
in vec3 aP;in vec3 aN;uniform mat4 uVP,uLVP;out vec3 vW,vN;out vec4 vL;void main(){vW=aP;vN=aN;vL=uLVP*vec4(aP,1.);gl_Position=uVP*vec4(aP,1.);}`;
const GROUND_FS=`#version 300 es
precision highp float;in vec3 vW,vN;in vec4 vL;out vec4 o;
uniform float uExp,uSoft;
${COMMON}
uniform int uKind;uniform vec3 uDark,uLight,uWood,uWood2,uInlay,uTable;uniform float uGrain,uGloss,uMarble;
uniform vec3 uDarkB,uLightB,uWoodB,uWood2B,uInlayB,uTableB;uniform float uGrainB,uMarbleB,uSweep,uSweepA;
uniform sampler2D uLab;
uniform vec4 uHL[16];uniform vec3 uHC[16];uniform int uNH;
uniform vec4 uRing[12];uniform vec3 uRC[12];uniform int uNR;
uniform vec3 uPc[40];uniform int uNP;uniform float uTime;
uniform vec4 uBr[4];uniform vec3 uBrC[4];uniform int uNB;uniform vec4 uMk[12];uniform float uMkR[12];uniform int uNM;uniform vec4 uTrail;uniform float uTrailA;uniform vec3 uTrailC;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);vec3 L=uL;float sh=shadow(vL);
 bool BB=vW.z<uSweep;vec3 cD=BB?uDarkB:uDark,cL=BB?uLightB:uLight,cW=BB?uWoodB:uWood,cW2=BB?uWood2B:uWood2,cI=BB?uInlayB:uInlay,cT=BB?uTableB:uTable;float gG=BB?uGrainB:uGrain,gM=BB?uMarbleB:uMarble;
 vec3 alb;vec3 hadd=vec3(0.);float gloss=uGloss;float x=vW.x,z=vW.z;
 if(uKind==2){ // table
   float r=length(vW.xz);float pool=exp(-r*r/70.);
   float edge=max(abs(x),abs(z));float bsh=1.-.6*smoothstep(5.6,4.4,edge);
   alb=cT*(.25+.95*pool)*bsh*(0.92+0.08*vn(vW.xz*6.));
   vec3 c=alb*(.35+.85*max(dot(N,L),0.)*sh)*spotMul(vW.xz);
   o=vec4(outc(c),1.);return;}
 bool sq=uKind==0&&abs(x)<4.&&abs(z)<4.;
 if(sq){
   float f=floor(x+4.),rk=floor(4.-z);bool dk=mod(f+rk,2.)<.5;
   vec3 base=dk?cD:cL;
   float gr=fbm(vec2(x*1.3+f*7.1,z*14.+rk*3.3));float mb=fbm(vW.xz*2.2+fbm(vW.xz*4.)*2.);
   base*=mix(1.,.86+.24*gr,gG);base*=mix(1.,.85+.3*mb,gM);
   vec2 fp=fract(vec2(x,z)+4.);float e=min(min(fp.x,1.-fp.x),min(fp.y,1.-fp.y));base*=.92+.08*smoothstep(0.,.03,e);
   alb=base;
   for(int i=0;i<12;i++){if(i>=uNM)break;vec4 k=uMk[i];float r=uMkR[i];float d=length(vec2(x,z)-k.xy);
     if(k.z<.5){float cov=1.-smoothstep(r-.015,r,d);alb*=1.-cov*k.w*.5;}else if(k.z<1.5){float cov=smoothstep(r-.075,r-.055,d)*(1.-smoothstep(r-.012,r+.004,d));alb*=1.-cov*k.w*.5;}else if(k.z<2.5){float cov=1.-smoothstep(r-.015,r,d);alb=mix(alb,uTrailC,cov*k.w);}else{float cov=smoothstep(r-.085,r-.065,d)*(1.-smoothstep(r-.012,r+.004,d));alb=mix(alb,k.z<3.5?uTrailC:vec3(.55,.05,.04),cov*k.w);}}
   vec2 sqc=vec2(f-3.5,3.5-rk);
   for(int i=0;i<16;i++){if(i>=uNH)break;vec4 h=uHL[i];if(abs(h.x-sqc.x)<.1&&abs(h.y-sqc.y)<.1){vec2 d=abs(vec2(x,z)-h.xy);float m=max(d.x,d.y);float eg=smoothstep(.22,.5,m);float rim=smoothstep(.40,.465,m)*(1.-smoothstep(.475,.5,m));float a=min(h.z,1.);
     alb=mix(alb,uHC[i],a*(.62+.18*eg));}}
 } else {
   bool side=uKind==1;vec2 gp=abs(x)>abs(z)?vec2(z,x):vec2(x,z);
   float w=fbm(vec2(gp.x*1.2,gp.y*22.+fbm(vec2(gp.x*.6,gp.y*3.))*4.));
   alb=mix(cW2,cW,smoothstep(.25,.75,w));
   float m=max(abs(x),abs(z));
   if(!side){float il=smoothstep(.035,.0,abs(m-4.09))+smoothstep(.025,.0,abs(m-4.53))*.8;alb=mix(alb,cI,il);
     vec2 uv=vec2(x,-z)/9.2+.5;vec4 lb=texture(uLab,uv);alb=mix(alb,cI*1.15,lb.a);
     alb*=1.-.35*smoothstep(4.04,4.0,m)*step(4.,m);}
   gloss=uGloss*.6;
 }
 // contact AO from pieces
 float ao=1.;if(uKind==0){for(int i=0;i<40;i++){if(i>=uNP)break;vec3 p=uPc[i];float d=length(vW.xz-p.xy);ao*=1.-.55*p.z*exp(-d*d/(.16));}}
 // rings
 vec3 add=vec3(0.);if(uKind==0){for(int i=0;i<12;i++){if(i>=uNR)break;vec4 r=uRing[i];float d=length(vW.xz-r.xy);float k=exp(-pow((d-r.z)/.045,2.))*r.w+exp(-pow((d-r.z)/.16,2.))*r.w*.35;add+=uRC[i]*k;}}
 float nl=max(dot(N,L),0.);
 vec3 amb=vec3(.1,.11,.14);
 vec3 H=normalize(L+V);float sp=pow(max(dot(N,H),0.),gloss)*.35*sh;
 float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);
 float sw=0.;
 if(uKind==0){for(int i=0;i<4;i++){if(i>=uNB)break;vec4 b=uBr[i];vec2 q=abs((vW.xz-b.xy)/(.5*b.w));float th=.07/b.w;
   float l1=step(.86,q.x)*step(q.x,.86+th*2.)*step(.52,q.y)*step(q.y,.86+th*2.);float l2=step(.86,q.y)*step(q.y,.86+th*2.)*step(.52,q.x)*step(q.x,.86+th*2.);
   hadd+=uBrC[i]*max(l1,l2)*b.z*3.2;}
   vec2 pa=vW.xz-uTrail.xy,ba=uTrail.zw-uTrail.xy;float L2=max(dot(ba,ba),1e-4);float hh=clamp(dot(pa,ba)/L2,0.,1.);float dd=length(pa-ba*hh);
   float cov=1.-smoothstep(.055,.07,dd);alb=mix(alb,uTrailC,cov*uTrailA);}
 vec3 c=(alb*(amb+nl*sh*vec3(1.,.95,.88)*1.15)*ao+sp+env(R)*fr*.9*ao)*spotMul(vW.xz)+add*1.6+hadd+vec3(1.,.72,.28)*sw;
 o=vec4(outc(c),1.);}`;
const FX_VS=`#version 300 es
in vec3 aP;in vec4 aC;in vec2 aU;uniform mat4 uVP;out vec4 vC;out vec2 vU;void main(){vC=aC;vU=aU;gl_Position=uVP*vec4(aP,1.);}`;
const FX_FS=`#version 300 es
precision mediump float;in vec4 vC;in vec2 vU;out vec4 o;uniform float uT;void main(){float ax=abs(vU.x);float e=1.-smoothstep(.8,1.,ax);vec3 c=vC.rgb;float al=vC.a*e;
 if(vU.y>=0.){float f=fract((vU.y-uT*1.4)*2.2);float band=smoothstep(.0,.06,f)*(1.-smoothstep(.42,.5,f));c*=1.-band*.28;al*=mix(.35,1.,smoothstep(.28,.75,vU.y));}
 c*=mix(1.,.72,smoothstep(.72,.95,ax));o=vec4(c,al);}`;
const PT_VS=`#version 300 es
in vec3 aP;in vec4 aC;in vec2 aU;uniform mat4 uVP;uniform float uPx;out vec4 vC;void main(){vC=aC;vec4 c=uVP*vec4(aP,1.);gl_Position=c;gl_PointSize=uPx*aU.x/c.w;}`;
const PT_FS=`#version 300 es
precision mediump float;in vec4 vC;out vec4 o;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=exp(-r*r*18.);o=vec4(vC.rgb*a*vC.a,a*vC.a);}`;

class Renderer{
  constructor(canvas){
    const gl=this.gl=canvas.getContext('webgl2',{antialias:true,stencil:true,preserveDrawingBuffer:true,alpha:false});
    this.W=canvas.width;this.H=canvas.height;
    const mk=(vs,fs)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const sh=gl.createShader(t);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh)+s.slice(0,0));gl.attachShader(p,sh);}
      gl.bindAttribLocation(p,0,'aP');gl.bindAttribLocation(p,1,'aN');gl.bindAttribLocation(p,2,'aC');gl.bindAttribLocation(p,3,'aU');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
      const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const inf=gl.getActiveUniform(p,i);u[inf.name.replace('[0]','')]=gl.getUniformLocation(p,inf.name);}return {p,u};};
    this.pPiece=mk(PIECE_VS,PIECE_FS);this.pShadow=mk(SHADOW_VS,SHADOW_FS);this.pGround=mk(GROUND_VS,GROUND_FS);this.pFx=mk(FX_VS,FX_FS);this.pPt=mk(PT_VS,PT_FS);
    const mesh=g=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.p),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
      const b2=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b2);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.n),gl.STATIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return {v,n:g.p.length/3};};
    this.meshes={p:mesh(pawnG()),r:mesh(rookG()),n:mesh(knightG()),b:mesh(bishopG()),q:mesh(queenG()),k:mesh(kingG())};
    // ground: top quad, sides, table
    const quad=(g,a,b,c,d,n)=>{tri(g,a,b,c,n,n,n);tri(g,a,c,d,n,n,n);};
    const top=G();const E=4.62;quad(top,[-E,0,E],[E,0,E],[E,0,-E],[-E,0,-E],[0,1,0]);
    const side=G();const Y=-0.32;quad(side,[-E,Y,E],[E,Y,E],[E,0,E],[-E,0,E],[0,0,1]);quad(side,[E,Y,-E],[-E,Y,-E],[-E,0,-E],[E,0,-E],[0,0,-1]);quad(side,[E,Y,E],[E,Y,-E],[E,0,-E],[E,0,E],[1,0,0]);quad(side,[-E,Y,-E],[-E,Y,E],[-E,0,E],[-E,0,-E],[-1,0,0]);
    const tab=G();const T=60;quad(tab,[-T,Y,T],[T,Y,T],[T,Y,-T],[-T,Y,-T],[0,1,0]);
    this.gTop=mesh(top);this.gSide=mesh(side);this.gTab=mesh(tab);
    // shadow map
    this.SM=2048;this.shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,this.SM,this.SM);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    this.shFb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shTex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    this.L=norm([-0.55,1.0,0.6]);
    this.LVP=M4.mul(M4.ortho(-7,7,-7,7,1,40),M4.lookAt(mulv(this.L,18),[0,0,0],[0,1,0]));
    // dynamic buffers for fx
    this.fxVao=gl.createVertexArray();gl.bindVertexArray(this.fxVao);this.fxBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.FLOAT,false,36,12);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,36,28);gl.bindVertexArray(null);
    this.labTex=null;
  }
  setLabels(cv){const gl=this.gl;if(!this.labTex)this.labTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.labTex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}
  pieceModel(pc){
    let m=M4.trans(pc.x,pc.y,pc.z);
    if(pc.tilt){const piv=[pc.tdir[0]*pc.pr,0,pc.tdir[1]*pc.pr];const ax=[pc.tdir[1],0,-pc.tdir[0]];
      m=M4.mul(m,M4.mul(M4.trans(...piv),M4.mul(M4.rotAxis(ax,pc.tilt),M4.trans(-piv[0],0,-piv[2]))));}
    if(pc.spin)m=M4.mul(m,M4.rotAxis(pc.spinAx||[1,0,0],pc.spin));
    m=M4.mul(m,M4.rotY(pc.ry||0));
    const s=pc.s||1;m=M4.mul(m,M4.scale(s*(pc.sx||1),s*(pc.sy||1),s*(pc.sx||1)));
    return m;}
  render(st,cam,theme,vp){
    const gl=this.gl;const [vx,vy,vw,vh]=vp||[0,0,this.W,this.H];
    const pcs=st.pieces.filter(p=>p.visible!==false);
    const models=pcs.map(p=>this.pieceModel(p));
    // shadow
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.shFb);gl.viewport(0,0,this.SM,this.SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.colorMask(false,false,false,false);
    gl.useProgram(this.pShadow.p);gl.uniformMatrix4fv(this.pShadow.u.uLVP,false,this.LVP);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);gl.disable(gl.CULL_FACE);
    pcs.forEach((p,i)=>{const me=this.meshes[p.type];gl.uniformMatrix4fv(this.pShadow.u.uM,false,models[i]);gl.bindVertexArray(me.v);gl.drawArrays(gl.TRIANGLES,0,me.n);});
    gl.colorMask(true,true,true,true);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(vx,vy,vw,vh);gl.enable(gl.SCISSOR_TEST);gl.scissor(vx,vy,vw,vh);
    gl.clearColor(0,0,0,1);gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    const VP=M4.mul(M4.persp(cam.fov*Math.PI/180,vw/vh,0.3,120),M4.lookAt(cam.eye,cam.tgt,cam.up||[0,1,0]));this.lastVP=VP;
    const exp=theme.exp||1.0;
    // ground
    const G_=this.pGround,u=G_.u;gl.useProgram(G_.p);
    gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uLVP,false,this.LVP);gl.uniform3fv(u.uCam,cam.eye);gl.uniform3fv(u.uL,this.L);gl.uniform1f(u.uExp,exp);gl.uniform1f(u.uSoft,0.0016);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shTex);gl.uniform1i(u.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.labTex);gl.uniform1i(u.uLab,1);
    for(const k of ['Dark','Light','Wood','Wood2','Inlay','Table'])gl.uniform3fv(u['u'+k],theme[k.toLowerCase()]);
    {const TB=(st.sweep&&st.sweep.theme)||theme;for(const k of ['Dark','Light','Wood','Wood2','Inlay','Table'])gl.uniform3fv(u['u'+k+'B'],TB[k.toLowerCase()]);gl.uniform1f(u.uGrainB,TB.grain||0);gl.uniform1f(u.uMarbleB,TB.marble||0);gl.uniform1f(u.uSweep,st.sweep?st.sweep.z:-100);gl.uniform1f(u.uSweepA,st.sweep?st.sweep.a:0);}
    gl.uniform1f(u.uGrain,theme.grain||0);
    const SP=st.spot||{x:0,z:0,r:3,i:0,c:[1,1,1],dim:0};const setSpot=(uu)=>{gl.uniform4fv(uu.uSpot,[SP.x,SP.z,SP.r,SP.i]);gl.uniform3fv(uu.uSpotC,SP.c||[1,.9,.7]);gl.uniform1f(uu.uDim,SP.dim||0);};setSpot(u);
    const BR=new Float32Array(16),BC=new Float32Array(12);const bs=(st.br||[]).slice(0,4);bs.forEach((b,i)=>{BR.set([b.x,b.z,b.a,b.s],i*4);BC.set(b.c,i*3);});gl.uniform4fv(u.uBr,BR);gl.uniform3fv(u.uBrC,BC);gl.uniform1i(u.uNB,bs.length);
    const MK=new Float32Array(48),MR=new Float32Array(12);const mk=(st.marks||[]).slice(0,12);mk.forEach((k,i)=>{MK.set([k.x,k.z,k.type,k.a],i*4);MR[i]=k.r??(k.type===1?0.49:0.17);});gl.uniform4fv(u.uMk,MK);gl.uniform1fv(u.uMkR,MR);gl.uniform1i(u.uNM,mk.length);
    const TR=st.trail||{x0:0,z0:0,x1:0,z1:0,a:0,c:PATHC};gl.uniform4fv(u.uTrail,[TR.x0,TR.z0,TR.x1,TR.z1]);gl.uniform1f(u.uTrailA,TR.a);gl.uniform3fv(u.uTrailC,TR.c);gl.uniform1f(u.uMarble,theme.marble||0);gl.uniform1f(u.uGloss,theme.gloss||120);
    const HL=new Float32Array(64),HC=new Float32Array(48);const hs=(st.hl||[]).slice(-16);hs.forEach((h,i)=>{HL.set([h.x,h.z,h.a,0],i*4);HC.set(h.c,i*3);});gl.uniform4fv(u.uHL,HL);gl.uniform3fv(u.uHC,HC);gl.uniform1i(u.uNH,hs.length);
    const RG=new Float32Array(48),RC=new Float32Array(36);const rs=(st.rings||[]).slice(-12);rs.forEach((r,i)=>{RG.set([r.x,r.z,r.r,r.a],i*4);RC.set(r.c,i*3);});gl.uniform4fv(u.uRing,RG);gl.uniform3fv(u.uRC,RC);gl.uniform1i(u.uNR,rs.length);
    const PC=new Float32Array(120);let np=0;pcs.forEach(p=>{if(np<40&&p.y<1.2&&p.y>-0.05&&!p.tilt){PC.set([p.x,p.z,clamp(1-p.y/0.9,0,1)*(p.type==='p'?0.8:1)*(p.s??1)],np*3);np++;}});gl.uniform3fv(u.uPc,PC);gl.uniform1i(u.uNP,np);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.ALWAYS,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);
    gl.uniform1i(u.uKind,2);gl.bindVertexArray(this.gTab.v);gl.drawArrays(gl.TRIANGLES,0,this.gTab.n);
    gl.uniform1i(u.uKind,1);gl.bindVertexArray(this.gSide.v);gl.drawArrays(gl.TRIANGLES,0,this.gSide.n);
    gl.stencilFunc(gl.ALWAYS,1,255);gl.uniform1i(u.uKind,0);gl.bindVertexArray(this.gTop.v);gl.drawArrays(gl.TRIANGLES,0,this.gTop.n);
    // reflections
    const P_=this.pPiece,pu=P_.u;gl.useProgram(P_.p);
    gl.uniformMatrix4fv(pu.uVP,false,VP);gl.uniformMatrix4fv(pu.uLVP,false,this.LVP);gl.uniform3fv(pu.uCam,cam.eye);gl.uniform3fv(pu.uL,this.L);gl.uniform1f(pu.uExp,exp);gl.uniform1f(pu.uSoft,0.0016);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.shTex);gl.uniform1i(pu.uSh,0);setSpot(pu);gl.uniform1f(pu.uAlpha,1);
    const drawPieces=(mir)=>{gl.uniform1f(pu.uMir,mir);pcs.forEach((p,i)=>{const mat=p.c==='w'?theme.white:theme.black;
      gl.uniform3fv(pu.uAlb,mat.alb);gl.uniform3fv(pu.uRim,mat.rim);gl.uniform1f(pu.uSpec,mat.spec);gl.uniform1f(pu.uGl,mat.gl);gl.uniform1f(pu.uEnv,mat.env);gl.uniform1f(pu.uWrap,mat.wrap);gl.uniform3fv(pu.uHiC,p.hic||[0,0,0]);gl.uniform4fv(pu.uTint,p.tint||[0,0,0,0]);
      gl.uniformMatrix4fv(pu.uM,false,models[i]);const me=this.meshes[p.type];gl.bindVertexArray(me.v);gl.drawArrays(gl.TRIANGLES,0,me.n);});};
    if(theme.reflect!==false){gl.clear(gl.DEPTH_BUFFER_BIT);gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      drawPieces(1);
      gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);gl.useProgram(G_.p);gl.stencilFunc(gl.ALWAYS,0,255);
      for(const [k,m] of [[2,this.gTab],[1,this.gSide],[0,this.gTop]]){gl.uniform1i(u.uKind,k);gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n);}
      gl.colorMask(true,true,true,true);gl.useProgram(P_.p);}
    gl.disable(gl.STENCIL_TEST);
    // arrows (fx) before pieces
    const fx=st.fx||[];
    if(fx.length){const F=this.pFx;gl.useProgram(F.p);gl.uniformMatrix4fv(F.u.uVP,false,VP);gl.uniform1f(F.u.uT,st.time||0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
      gl.bindVertexArray(this.fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(fx),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,fx.length/9);gl.depthMask(true);gl.disable(gl.BLEND);gl.useProgram(P_.p);}
    drawPieces(0);
    const gh=st.ghosts||[];if(gh.length){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(pu.uMir,0);
      for(const g of gh){const mat=g.c==='w'?theme.white:theme.black;gl.uniform3fv(pu.uAlb,mat.alb);gl.uniform3fv(pu.uRim,mat.rim);gl.uniform1f(pu.uSpec,mat.spec);gl.uniform1f(pu.uGl,mat.gl);gl.uniform1f(pu.uEnv,mat.env);gl.uniform1f(pu.uWrap,mat.wrap);gl.uniform3fv(pu.uHiC,g.hic||[.12,.08,.02]);gl.uniform1f(pu.uAlpha,g.alpha);gl.uniform4fv(pu.uTint,[0,0,0,0]);
        gl.uniformMatrix4fv(pu.uM,false,this.pieceModel(g));const me=this.meshes[g.type];gl.bindVertexArray(me.v);gl.drawArrays(gl.TRIANGLES,0,me.n);}
      gl.uniform1f(pu.uAlpha,1);gl.depthMask(true);gl.disable(gl.BLEND);}
    const pd=st.ptsDark||[];
    if(pd.length){const Pp=this.pPt;gl.useProgram(Pp.p);gl.uniformMatrix4fv(Pp.u.uVP,false,VP);gl.uniform1f(Pp.u.uPx,vh*1.0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
      const arr=pd.slice();for(let i=0;i<arr.length;i+=9)arr[i+6]*=0.55;
      gl.bindVertexArray(this.fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,arr.length/9);gl.depthMask(true);gl.disable(gl.BLEND);}
    const pts=st.pts||[];
    if(pts.length){const Pp=this.pPt;gl.useProgram(Pp.p);gl.uniformMatrix4fv(Pp.u.uVP,false,VP);gl.uniform1f(Pp.u.uPx,vh*1.0);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);
      gl.bindVertexArray(this.fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,this.fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,pts.length/9);gl.depthMask(true);gl.disable(gl.BLEND);}
    gl.disable(gl.SCISSOR_TEST);
    return VP;
  }
}
// arrow mesh builder -> push into fx array (pos3,col4,uv2)
function arrowFx(out,from,to,col,alpha,prog,width=0.17,y=0.012){
  const d=[to[0]-from[0],to[1]-from[1]];const len=Math.hypot(...d);const u=[d[0]/len,d[1]/len],n=[-u[1],u[0]];
  const st=0.28,en=len-0.12;const L=en-st;const head=0.46,hw=width*2.6;const cur=st+L*prog;
  const P=(s,w)=>[from[0]+u[0]*s+n[0]*w,y,from[1]+u[1]*s+n[1]*w];
  const v=(p,ux,uy)=>{out.push(p[0],p[1],p[2],col[0],col[1],col[2],alpha,ux,uy);};
  const shaftEnd=Math.min(cur,en-head);
  if(shaftEnd>st){const a=P(st,-width),b=P(shaftEnd,-width),c=P(shaftEnd,width),d2=P(st,width);
    v(a,-1,st);v(b,-1,shaftEnd);v(c,1,shaftEnd);v(a,-1,st);v(c,1,shaftEnd);v(d2,1,st);}
  if(cur>en-head){const hp=clamp((cur-(en-head))/head,0,1);const b0=en-head;const tip=b0+head*hp;const w=hw*Math.max(0.05,eback(hp));const tip2=b0+head*Math.max(0.05,eback(hp));
    const a=P(b0,-w),b=P(b0,w),c=P(tip2,0);v(a,-0.7,-1);v(b,0.7,-1);v(c,0,-1);}
}
