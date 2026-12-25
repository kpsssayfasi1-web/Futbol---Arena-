// ============================================================================
// fx.js — hamle ve tahta efektleri
// ONAYLI (kullan): sqPath, moveFx7, beam7, kingFx6, threatTint, invEio7, MRED
// ESKİ/PARLAMALI (KULLANMA — kullanıcı parlama istemiyor): moveFx, kingFx, moveFx4, beam, beam6, moveFx6
// ============================================================================
// ===== automatic move effects: selection, path, trail, ghosts, spotlight, landing flash =====
const PRE=0.42;
function sqPath(from,to){const f0=from.charCodeAt(0)-97,r0=+from[1],f1=to.charCodeAt(0)-97,r1=+to[1];const df=Math.sign(f1-f0),dr=Math.sign(r1-r0);
  const out=[];if(!(f0===f1||r0===r1||Math.abs(f1-f0)===Math.abs(r1-r0)))return out;let f=f0+df,r=r0+dr;while(f!==f1||r!==r1){out.push(String.fromCharCode(97+f)+r);f+=df;r+=dr;}return out;}
function moveFx(S,t,st,opt={}){
  const ms=S.moves;const hl=[],br=[],rings=[],pts=[];let trail=null,spot=null;const ghosts=[];const lastStart=(i)=>i+1<ms.length?ms[i+1].t-PRE:1e9;
  const GOLD=[1.0,0.72,0.22],WG=[1.0,0.9,0.65],REDc=[1.0,0.22,0.18];
  ms.forEach((m,i)=>{const ts=m.t-PRE,land=m.t+m.d,next=lastStart(i);if(t<ts||t>next+0.35)return;
    const capt=m.cap!==undefined;
    // origin square
    let aF=t<land?clamp((t-ts)/0.15,0,1)*0.95:lerp(0.95,0.42,clamp((t-land)/0.4,0,1));if(t>next)aF*=1-clamp((t-next)/0.35,0,1);
    hl.push({x:SQ(m.from)[0],z:SQ(m.from)[1],a:aF,c:GOLD});
    // destination: brackets before landing, flash after
    if(t<land+0.25){const q=clamp((t-ts)/0.28,0,1);const fade=t<land?1:1-(t-land)/0.25;br.push({x:SQ(m.to)[0],z:SQ(m.to)[1],a:q*fade,s:lerp(1.45,1.0,eback(q)),c:capt?REDc:GOLD});}
    if(t<land){const pre=clamp((t-ts)/0.25,0,1);hl.push({x:SQ(m.to)[0],z:SQ(m.to)[1],a:pre*(0.35+0.12*Math.sin((t-ts)*14)),c:capt?REDc:GOLD});}
    else{const q=t-land;let a=q<0.08?lerp(0.6,2.3,q/0.08):lerp(2.3,0.45,eout(clamp((q-0.08)/0.55,0,1)));if(t>next)a*=1-clamp((t-next)/0.35,0,1);
      const c=capt&&q<0.5?[lerp(1,GOLD[0],q/0.5),lerp(0.25,GOLD[1],q/0.5),lerp(0.2,GOLD[2],q/0.5)]:(q<0.3?WG:GOLD);hl.push({x:SQ(m.to)[0],z:SQ(m.to)[1],a,c});}
    // path dots
    if(t<land){const path=sqPath(m.from,m.to);const pp=(t-m.t)/m.d;path.forEach((sq,k)=>{const ap=clamp((t-ts-0.06-k*0.05)/0.12,0,1);const passed=(k+1)/(path.length+1);
      const vis=pp<0?1:clamp((passed-eio(clamp(pp,0,1)))*6,0,1);if(ap*vis>0){const [x,z]=SQ(sq);pts.push(x,0.04,z,GOLD[0]*1.3,GOLD[1]*1.3,GOLD[2]*1.3,ap*vis,0.22,0);}});}
    // landing ripple + dust
    if(t>=land&&t<land+0.7){const q=(t-land)/0.7;rings.push({x:SQ(m.to)[0],z:SQ(m.to)[1],r:0.2+0.75*eout(q),a:(1-q)*0.9,c:capt?REDc:GOLD});}
    // trail, ghosts, spotlight follow moving piece
    const pc=st.pieces.find(p=>p.id===m.pid);
    if(pc&&t>=m.t&&t<land+0.3){const [fx,fz]=SQ(m.from);const a=t<land?Math.min(1,(t-m.t)/0.1):1-(t-land)/0.3;trail={x0:fx,z0:fz,x1:pc.x,z1:pc.z,a:a*0.85,c:capt?[1,.45,.3]:[1,.72,.3]};}
    if(pc&&t>=m.t&&t<land){for(let k=1;k<=3;k++){const tt=t-k*0.035;if(tt<m.t)break;const g=S.state(tt).find(p=>p.id===m.pid);if(g){g.alpha=[0.32,0.2,0.1][k-1];g.c=pc.c;ghosts.push(g);}}}
    if(pc&&t>=ts&&t<land+0.9){const e=Math.min(clamp((t-ts)/0.3,0,1),clamp((land+0.9-t)/0.5,0,1));spot={x:pc.x,z:pc.z,r:1.9,i:0.42*e,c:[1,.85,.6],dim:0.3*e};}
    if(pc&&t>=ts&&t<land+0.35){const e=Math.min(clamp((t-ts)/0.15,0,1),clamp((land+0.35-t)/0.35,0,1));pc.hic=[0.3*e,0.2*e,0.05*e];}
    // capture sparks
    if(capt&&t>=land-0.05&&t<land+0.9){const [x,z]=SQ(m.to);pts.push(...particles(t,[{t0:land-0.04,x,z,y:0.35,n:36,speed:1.3,up:1.6,life:0.75,size:0.11,c:[1.5,0.55,0.3],seed:7+i}]));}
    if(t>=land&&t<land+0.6){const [x,z]=SQ(m.to);pts.push(...particles(t,[{t0:land,x,z,y:0.03,n:14,speed:0.7,up:0.45,life:0.5,size:0.07,c:[0.75,0.62,0.45],seed:50+i}]));}
  });
  st.hl=(st.hl||[]).concat(hl);st.br=br;st.rings=(st.rings||[]).concat(rings);st.pts=(st.pts||[]).concat(pts);if(trail)st.trail=trail;st.ghosts=ghosts;if(spot&&!opt.noSpot)st.spot=spot;
}
// king: stays black, red rim light + ring + tremble (check), stronger for mate
function kingFx(S,t,st,checks,mate){const bk=st.pieces.find(p=>p.type==='k'&&p.c==='b');if(!bk)return;let k=0;
  for(const c of checks){if(t>c.t0&&t<c.t1){const e=Math.min(1,(t-c.t0)/0.12,(c.t1-t)/0.2);k=Math.max(k,e*(0.6+0.4*Math.sin((t-c.t0)*11)));
    st.rings.push({x:bk.x,z:bk.z,r:0.46+0.03*Math.sin((t-c.t0)*11),a:e*0.9,c:[1,.15,.12]});const q=((t-c.t0)%0.6)/0.6;st.rings.push({x:bk.x,z:bk.z,r:0.3+0.7*q,a:(1-q)*e*0.7,c:[1,.15,.12]});}}
  if(mate&&t>mate){const e=Math.min(1,(t-mate)/0.25);k=Math.max(k,e*(0.85+0.15*Math.sin((t-mate)*6)));
    st.rings.push({x:bk.x,z:bk.z,r:0.47,a:e,c:[1,.12,.1]});for(let j=0;j<2;j++){const q=(((t-mate)+j*0.5)%1.0)/1.0;st.rings.push({x:bk.x,z:bk.z,r:0.35+1.0*q,a:(1-q)*e*0.85,c:[1,.15,.12]});}}
  if(k>0)bk.hic=[0.55*k,0.04*k,0.03*k];}
function invEio(y){let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(eio(m)<y)lo=m;else hi=m;}return lo;}
// ===== v4 move language (inspired by reference): glowing piece + lit square path + red threat beams =====
const PRE4=0.32,YEL=[1.0,0.74,0.02],YEL_T=[1.0,0.7,0.06],REDT=[1.0,0.16,0.12];
function sqList(m){const p=sqPath(m.from,m.to);return [m.from,...p,m.to];}
function moveFx4(S,t,st){const ms=S.moves;const hl=[],br=[],rings=[];let pts=[];let spot=null;
  ms.forEach((m,i)=>{const ts=m.t-PRE4,land=m.t+m.d,next=i+1<ms.length?ms[i+1].t-PRE4:1e9;if(t<ts||t>next+0.4)return;
    const capt=m.cap!==undefined;const list=sqList(m);const n=list.length;const pq=clamp((t-m.t)/m.d,0,1);const e=eio(pq);
    const fadeNext=t>next?1-clamp((t-next)/0.4,0,1):1;
    list.forEach((sq,k)=>{const [x,z]=SQ(sq);const f=n>1?k/(n-1):1;let a=0;const isFrom=k===0,isTo=k===n-1;
      if(isFrom){a=clamp((t-ts)/0.12,0,1)*1.05;}
      else{const tOn=m.t+m.d*invEio(clamp(n>2?(f-0.45/(n-1)):0.5,0,1));if(t<m.t){a=isTo?clamp((t-ts)/0.2,0,1)*(0.32+0.1*Math.sin((t-ts)*16)):0;}else{a=clamp((t-tOn)/0.07,0,1)*1.15;}}
      if(t>land){const fo=land+0.18+k*0.045;if(isTo){const q=t-land;a=q<0.07?lerp(1.15,2.4,q/0.07):lerp(2.4,0.5,eout(clamp((q-0.07)/0.6,0,1)));}
        else if(isFrom){a=lerp(1.05,0.32,clamp((t-fo)/0.4,0,1));}else{a*=1-clamp((t-fo)/0.32,0,1);}}
      a*=fadeNext;if(a>0.005)hl.push({x,z,a,c:capt&&isTo&&t<land+0.5?REDT:(isTo&&t>land&&t<land+0.25?[1,0.95,0.6]:YEL)});});
    if(t<land+0.2&&t>=ts){const q=clamp((t-ts)/0.25,0,1);const fd=t<land?1:1-(t-land)/0.2;br.push({x:SQ(m.to)[0],z:SQ(m.to)[1],a:q*fd*0.8,s:lerp(1.4,1.0,eback(q)),c:capt?REDT:YEL});}
    if(t>=land&&t<land+0.7){const q=(t-land)/0.7;rings.push({x:SQ(m.to)[0],z:SQ(m.to)[1],r:0.2+0.8*eout(q),a:(1-q)*0.95,c:capt?REDT:YEL});
      pts=pts.concat(particles(t,[{t0:land,x:SQ(m.to)[0],z:SQ(m.to)[1],y:0.03,n:16,speed:0.75,up:0.5,life:0.5,size:0.07,c:[0.8,0.66,0.4],seed:50+i}]));}
    const pc=st.pieces.find(p=>p.id===m.pid);
    if(pc&&t>=ts&&t<land+0.45){const k=Math.min(clamp((t-ts)/0.14,0,1),clamp((land+0.45-t)/0.4,0,1));pc.tint=[...YEL_T,0.78*k];}
    if(capt){const cp=st.pieces.find(p=>p.id===m.cap);if(cp&&t>=ts){cp.tint=[...REDT,0.6*clamp((t-ts)/0.15,0,1)];}
      if(t>=land-0.05&&t<land+0.9){const [x,z]=SQ(m.to);pts=pts.concat(particles(t,[{t0:land-0.04,x,z,y:0.35,n:40,speed:1.3,up:1.6,life:0.75,size:0.11,c:[1.5,0.5,0.25],seed:7+i}]));}}
    if(pc&&t>=ts&&t<land+0.8){const k=Math.min(clamp((t-ts)/0.25,0,1),clamp((land+0.8-t)/0.5,0,1));spot={x:pc.x,z:pc.z,r:2.0,i:0.3*k,c:[1,.88,.55],dim:0.2*k};}
  });
  st.hl=(st.hl||[]).concat(hl);st.br=br;st.rings=(st.rings||[]).concat(rings);st.pts=(st.pts||[]).concat(pts);st.ghosts=[];if(spot)st.spot=spot;}
// thick glowing red threat beam (halo + core), drawn with grow
function beam(fx,from,to,t,t0,t1,col=COL.red,w=0.18){const al=win(t,t0,t1,.12,.25);if(al<=0)return;const g=eout(clamp((t-t0)/0.35,0,1));
  arrowFx(fx,SQ(from),SQ(to),col,0.32*al,g,w*2.6,0.03);arrowFx(fx,SQ(from),SQ(to),col,0.95*al,g,w,0.035);arrowFx(fx,SQ(from),SQ(to),[1,0.85,0.8],0.7*al,g,w*0.35,0.04);}
function threatTint(st,t,sq,t0,t1,S){const al=win(t,t0,t1,.15,.25);if(al<=0)return;const id=S.at(sq,t0);const p=st.pieces.find(p=>p.id===id);if(p)p.tint=[...REDT,0.72*al*(0.8+0.2*Math.sin((t-t0)*9))];}
// ===== v6: no glow. Physical motion + matte markers only =====
const PRE6=0.32,MRED=[0.78,0.16,0.14];
function moveFx6(S,t,st){const marks=[];let pts=[];
  S.moves.forEach((m,i)=>{const ts=m.t-PRE6,land=m.t+m.d;if(t<ts||t>land+0.7)return;const capt=m.cap!==undefined;const [tx,tz]=SQ(m.to);
    if(t<land){const a=clamp((t-ts)/0.2,0,1)*(t>land-0.12?clamp((land-t)/0.12,0,1):1);marks.push({x:tx,z:tz,type:capt?1:0,a});}
    if(t>=land&&t<land+0.7)pts=pts.concat(particles(t,[{t0:land,x:tx,z:tz,y:0.02,n:capt?30:18,speed:capt?1.0:0.65,up:0.4,life:0.55,size:0.08,c:[0.32,0.29,0.26],seed:50+i}]));
    if(capt){const cp=st.pieces.find(p=>p.id===m.cap);if(cp&&t>=ts)cp.tint=[...MRED,0.5*clamp((t-ts)/0.2,0,1)];}
  });
  st.marks=(st.marks||[]).concat(marks);st.ptsDark=(st.ptsDark||[]).concat(pts);st.ghosts=[];st.br=[];}
function kingFx6(t,st,checks,ksqAt,mate,ksq,esc){
  for(const c of checks){const a=win(t,c.t0,c.t1,.12,.25);if(a>0){const [x,z]=SQ(c.sq);st.hl.push({x,z,a:0.75*a,c:MRED});}}
  if(mate!==null&&t>mate){const e=Math.min(1,(t-mate)/0.3);const [x,z]=SQ(ksq);st.hl.push({x,z,a:0.85*e,c:MRED});st.spot={x,z,r:1.7,i:0,c:[1,1,1],dim:0.3*e};
    esc.forEach((sq,k)=>{const q=t-mate-0.4-k*0.18;if(q>0){const a=Math.min(1,q/0.15)*0.55;const [x,z]=SQ(sq);st.hl.push({x,z,a,c:MRED});}});}}
function beam6(fx,from,to,t,t0,t1,col=COL.red,w=0.16){const al=win(t,t0,t1,.12,.25);if(al<=0)return;const g=eout(clamp((t-t0)/0.35,0,1));arrowFx(fx,SQ(from),SQ(to),col,0.88*al,g,w,0.03);}
// ===== v7: matte path animation (painted line + footprint dots) + animated markers =====
function invEio7(y){let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(eio(m)<y)lo=m;else hi=m;}return lo;}
function moveFx7(S,t,st){const marks=[];let pts=[];let trail=null;
  S.moves.forEach((m,i)=>{const ts=m.t-0.32,land=m.t+m.d;if(t<ts||t>land+1.0)return;const capt=m.cap!==undefined;const [fx,fz]=SQ(m.from),[tx,tz]=SQ(m.to);
    // destination marker pops in (scale with overshoot), vanishes under the landing piece
    if(t<land){const q=clamp((t-ts)/0.28,0,1);const sc=Math.max(0,eback(q));const out=t>land-0.1?clamp((land-t)/0.1,0,1):1;
      marks.push({x:tx,z:tz,type:capt?4:3,a:0.95*Math.min(1,q*2)*out,r:0.44*sc});}
    // footprint dots on every square the piece passes (origin + intermediate)
    const list=[m.from,...sqPath(m.from,m.to)];const n=list.length+1;
    list.forEach((sq,k)=>{const f=k/(n-1);const tOn=m.t+m.d*(0.07+0.86*invEio7(f))+(k===0?0.02:0);if(t<tOn)return;
      let r=0.11*Math.max(0,eback(clamp((t-tOn)/0.22,0,1)));const tOff=land+0.15+k*0.07;if(t>tOff)r*=1-eout(clamp((t-tOff)/0.22,0,1));if(r<=0.002)return;
      const [x,z]=SQ(sq);marks.push({x,z,type:2,a:0.95,r});});
    // painted line follows the piece, then gets wiped from origin to destination
    const pc=st.pieces.find(p=>p.id===m.pid);
    if(pc&&t>=m.t&&t<land+0.6){let x0=fx,z0=fz,x1=pc.x,z1=pc.z,a=Math.min(1,(t-m.t)/0.08)*0.85;
      if(t>=land+0.15){const q=eio(clamp((t-land-0.15)/0.4,0,1));x0=lerp(fx,tx,q);z0=lerp(fz,tz,q);x1=tx;z1=tz;if(q>=0.999)a=0;}
      trail={x0,z0,x1,z1,a,c:capt?[0.62,0.12,0.1]:PATHC};}
    if(t>=land&&t<land+0.6)pts=pts.concat(particles(t,[{t0:land,x:tx,z:tz,y:0.02,n:capt?30:18,speed:capt?1.0:0.65,up:0.4,life:0.55,size:0.08,c:[0.32,0.29,0.26],seed:50+i}]));
    if(capt){const cp=st.pieces.find(p=>p.id===m.cap);if(cp&&t>=ts)cp.tint=[...MRED,0.5*clamp((t-ts)/0.2,0,1)];}
  });
  st.marks=(st.marks||[]).concat(marks);st.ptsDark=(st.ptsDark||[]).concat(pts);st.ghosts=[];st.br=[];if(trail)st.trail=trail;st.time=t;}
// animated arrow: draws in, head pops, flowing stripes, retracts into the target on exit
function beam7(fx,from,to,t,t0,t1,col=COL.red,w=0.16){if(t<t0||t>t1+0.02)return;const A=SQ(from),B=SQ(to);
  const g=eout(clamp((t-t0)/0.4,0,1));const ex=t>t1-0.3?eio(clamp((t-(t1-0.3))/0.3,0,1)):0;
  const F=[lerp(A[0],B[0],ex*0.75),lerp(A[1],B[1],ex*0.75)];const al=0.9*(1-ex*0.9)*Math.min(1,(t-t0)/0.08);if(Math.hypot(B[0]-F[0],B[1]-F[1])<0.45)return;
  arrowFx(fx,F,B,col,al,g,w,0.03);}
