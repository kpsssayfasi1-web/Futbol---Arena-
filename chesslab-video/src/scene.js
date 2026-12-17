// ---------- scene timeline ----------
const SQ=s=>[s.charCodeAt(0)-97-3.5,3.5-(+s[1]-1)];
const PR={p:.33,r:.36,n:.36,b:.34,q:.37,k:.38};
const PH={p:.78,r:.9,n:1.02,b:1.05,q:1.27,k:1.5};
const COL={gold:srgb('#f2b63c'),red:srgb('#ff4a4a'),green:srgb('#3ee27a'),blue:srgb('#58a6ff'),white:[1,1,1]};
const THEMES={
 A:{dark:srgb('#2b4670'),light:srgb('#cfba8e'),wood:srgb('#3d2615'),wood2:srgb('#1c100a'),inlay:srgb('#d9a947'),table:srgb('#1b2a45'),grain:.45,gloss:150,exp:1.0},
 B:{dark:srgb('#6a4022'),light:srgb('#dcbb8a'),wood:srgb('#2c180c'),wood2:srgb('#110904'),inlay:srgb('#c99a45'),table:srgb('#1e140d'),grain:1.0,gloss:120,exp:1.0},
 C:{dark:srgb('#5b8562'),light:srgb('#ebe9cf'),wood:srgb('#2a2c30'),wood2:srgb('#141518'),inlay:srgb('#b7bac0'),table:srgb('#151a1f'),grain:.15,gloss:140,exp:1.0},
 D:{dark:srgb('#2d2f37'),light:srgb('#dbd8d1'),wood:srgb('#121214'),wood2:srgb('#050506'),inlay:srgb('#d8b25c'),table:srgb('#0f1015'),grain:0,marble:1.0,gloss:170,exp:1.0},
 OLD:{dark:srgb('#8fb4d8'),light:srgb('#f4f4f4'),wood:srgb('#3a2416'),wood2:srgb('#24160d'),inlay:srgb('#d8b45a'),table:srgb('#6b4426'),grain:.2,gloss:60,exp:1.05,reflect:false}
};
const MAT={
 white:{alb:srgb('#e9dcc3'),rim:[.30,.25,.17],spec:.55,gl:55,env:.5,wrap:.3},
 black:{alb:srgb('#17181e'),rim:[.22,.32,.55],spec:1.0,gl:120,env:1.05,wrap:0}
};
for(const k in THEMES){THEMES[k].white=MAT.white;THEMES[k].black=MAT.black;}
THEMES.OLD.white={alb:srgb('#efe6d2'),rim:[0,0,0],spec:.2,gl:20,env:.15,wrap:.2};
THEMES.OLD.black={alb:srgb('#1d2230'),rim:[0,0,0],spec:.3,gl:30,env:.3,wrap:0};

function hash(i){let x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);}
class Scene{
  constructor(pos){this.pieces=pos.map((s,i)=>{const c=s[0],t=s[1].toLowerCase(),sq=s.slice(2);const [x,z]=SQ(sq);
    return {id:i,c,type:t,sq,x0:x,z0:z,ry:t==='n'?(c==='w'?-0.45:Math.PI+0.45):(hash(i)*0.6)}});
    this.moves=[];this.trem=[];this.slump=[];this.topples=[];this.flyoff=[];this.drops=[];this.grave={w:0,b:0};}
  move(t,d,from,to,o={}){this.moves.push({t,d,from,to,arc:o.arc??0.45,old:!!o.old,check:!!o.check,mate:!!o.mate});return this;}
  topple(t,d,sq,dir){this.topples.push({t,d,sq,dir:[dir[0]/Math.hypot(...dir),dir[1]/Math.hypot(...dir)]});return this;}
  build(){const map={};this.pieces.forEach(p=>{map[p.sq]=p.id;});
    this.moves.sort((a,b)=>a.t-b.t);
    for(const m of this.moves){m.pid=map[m.from];m.cap=map[m.to];delete map[m.from];map[m.to]=m.pid;
      if(m.cap!==undefined){const cp=this.pieces[m.cap];cp.capT=m.t+m.d*0.8;}}
    for(const tp of this.topples){let id=null;for(const m of this.moves){if(m.t<tp.t&&m.to===tp.sq)id=m.pid;}if(id===null)id=this.pieces.findIndex(p=>p.sq===tp.sq);tp.pid=id;}
    return this;}
  at(sq,t){let id=this.pieces.findIndex(p=>p.sq===sq);for(const m of this.moves){if(m.t<=t){if(m.to===sq)id=m.pid;else if(m.from===sq)id=-1;}}return id;}
  state(t){
    const out=[];const land=[];
    for(const p of this.pieces){
      let x=p.x0,z=p.z0,y=0,o={id:p.id,c:p.c,type:p.type,ry:p.ry,pr:PR[p.type]};
      if(p.dropT!==undefined){const q=(t-p.dropT)/0.55;if(q<0)continue;if(q<1){y=3.2*(1-eoutB(q));}const lq=(t-p.dropT-0.55)/0.2;if(lq>0&&lq<1){o.sy=1-0.08*Math.sin(Math.PI*lq);o.sx=1+0.04*Math.sin(Math.PI*lq);}}
      for(const m of this.moves){if(m.pid!==p.id)continue;const [fx,fz]=SQ(m.from),[tx,tz]=SQ(m.to);
        if(t>=m.t+m.d){x=tx;z=tz;const q=(t-m.t-m.d);if(q<0.14&&!m.old){const u=q/0.14;o.sy=1-0.09*Math.sin(Math.PI*u);o.sx=1+0.045*Math.sin(Math.PI*u);}
          if(q<0.75&&!m.old){const dir=[tx-fx,tz-fz];const l=Math.hypot(...dir)||1;o.tilt=0.075*Math.exp(-q*6.5)*Math.sin(q*26);o.tdir=[dir[0]/l,dir[1]/l];o.pr=0;}}
        else if(t>=m.t-0.16&&t<m.t&&!m.old){const q=(t-m.t+0.16)/0.16;o.sy=1-0.06*Math.sin(Math.PI*q);o.sx=1+0.025*Math.sin(Math.PI*q);}
        else if(t>=m.t){let pq=(t-m.t)/m.d;if(m.old){const e=sstep(0,1,pq);x=lerp(fx,tx,e);z=lerp(fz,tz,e);}else{
          const H=m.arc;const L1=0.2,L2=0.8;const u=clamp((pq-0.07)/0.86,0,1);const e=eio(u);x=lerp(fx,tx,e);z=lerp(fz,tz,e);
          y=pq<L1?H*eout(pq/L1):pq>L2?H*(1-ein((pq-L2)/(1-L2))):H+0.02*Math.sin((pq-L1)/(L2-L1)*Math.PI);
          const dir=[tx-fx,tz-fz];const l=Math.hypot(...dir);o.tilt=0.11*Math.sin(Math.PI*2*u)*Math.min(1,l/2);o.tdir=[dir[0]/l,dir[1]/l];o.pr=0;}}
      }
      if(p.capT!==undefined&&t>=p.capT){const q=(t-p.capT)/0.22;if(q>=1)continue;o.s=q<0.3?1+0.1*(q/0.3):1.1*(1-ein((q-0.3)/0.7));}
      if(p.sinkT!==undefined&&t>=p.sinkT){const q=(t-p.sinkT)/0.4;if(q>=1)continue;y=-PH[p.type]*ein(q);}
      if(p.riseT!==undefined){const q=(t-p.riseT)/0.55;if(q<=0)continue;if(q<1){y=-PH[p.type]*(1-eout(q));}}
      for(const sl of this.slump){if(t>sl.t0&&this.at(sl.sq,sl.t0)===p.id){o.tilt=0.13*eout(clamp((t-sl.t0)/0.9,0,1));o.tdir=sl.dir;o.pr=PR[p.type];}}
      for(const tr of this.trem){if(t>tr.t0&&t<tr.t1&&this.at(tr.sq,tr.t0)===p.id){const e=Math.min(1,(t-tr.t0)/0.1,(tr.t1-t)/0.15);x+=Math.sin(t*75)*tr.a*e;z+=Math.sin(t*61+1)*tr.a*0.5*e;}}
      for(const tp of this.topples){if(tp.pid!==p.id)continue;const q=(t-tp.t)/tp.d;if(q>0){const qq=clamp(q,0,1);
        const ang=(Math.PI/2-0.2)*bounceT(qq);o.tilt=ang;o.tdir=tp.dir;o.pr=PR[p.type];}}
      for(const f of this.flyoff){if(t<f.t0)continue;const k=f.order.indexOf(p.id);if(k<0)continue;const q=t-f.t0-k*f.stag;if(q>0){y+=4.5*q*q+0.6*q;o.spin=q*3*(hash(p.id)>.5?1:-1);o.spinAx=norm([hash(p.id+3)-.5,0.2,hash(p.id+7)-.5]);if(y>14)o.visible=false;}}
      o.x=x;o.y=y;o.z=z;out.push(o);}
    return out;}
}
function eoutB(x){const n1=7.5625,d1=2.75;if(x<1/d1)return n1*x*x;if(x<2/d1)return n1*(x-=1.5/d1)*x+.75;if(x<2.5/d1)return n1*(x-=2.25/d1)*x+.9375;return n1*(x-=2.625/d1)*x+.984375;}
function bounceT(x){ // fall with small rebound
  if(x<0.62){const u=x/0.62;return u*u;}const u=(x-0.62)/0.38;return 1-0.07*Math.sin(Math.PI*u)*(1-u);}

// windows
const win=(t,a,b,fi=.25,fo=.25)=>t<a||t>b?0:Math.min(1,(t-a)/fi,(b-t)/fo);
function camAt(keys,t){let i=0;while(i<keys.length-2&&t>keys[i+1].t)i++;const a=keys[i],b=keys[i+1]||a;const u=b.t>a.t?eio(clamp((t-a.t)/(b.t-a.t),0,1)):0;
  const L=(k)=>lerp(a[k],b[k],u);const tg=[lerp(a.tgt[0],b.tgt[0],u),lerp(a.tgt[1],b.tgt[1],u),lerp(a.tgt[2],b.tgt[2],u)];
  const az=L('az'),el=L('el'),d=L('dist');const eye=[tg[0]+d*Math.sin(az)*Math.cos(el),tg[1]+d*Math.sin(el),tg[2]+d*Math.cos(az)*Math.cos(el)];
  return {eye,tgt:tg,fov:L('fov'),roll:lerp(a.roll||0,b.roll||0,u)};}
function applyRoll(c){if(!c.roll)return c;const f=norm(sub(c.tgt,c.eye));const r=norm(cross(f,[0,1,0]));const up=cross(r,f);c.up=norm(add(mulv(up,Math.cos(c.roll)),mulv(r,Math.sin(c.roll))));return c;}
function shake(c,t,hits){let a=[0,0,0];for(const h of hits){const q=t-h.t;if(q>0&&q<0.6){const k=h.a*Math.exp(-q*9);a=add(a,[Math.sin(q*61)*k,Math.sin(q*47+1)*k,Math.sin(q*53+2)*k]);}}c.eye=add(c.eye,a);c.tgt=add(c.tgt,mulv(a,0.5));return c;}

function boardFx(t,arrows,hls,rings){
  const fx=[];for(const a of arrows){const al=win(t,a.t0,a.t1,.15,.3);if(al<=0)continue;const prog=a.grow?clamp((t-a.t0)/a.grow,0,1):1;arrowFx(fx,SQ(a.from),SQ(a.to),a.c,0.9*al,eout(prog),a.w||0.17);}
  const hl=[];for(const h of hls){let al=win(t,h.t0,h.t1,.2,.3);if(al<=0)continue;if(h.pulse)al*=0.65+0.35*Math.sin((t-h.t0)*7);const [x,z]=SQ(h.sq);hl.push({x,z,a:al*(h.a??0.6),c:h.c});}
  const rg=[];for(const r of rings){if(r.type==='ripple'){const q=(t-r.t0)/(r.d||0.6);if(q<0||q>1)continue;const [x,z]=r.sq?SQ(r.sq):[r.x,r.z];rg.push({x,z,r:0.15+(r.r||0.7)*eout(q),a:(1-q)*(r.a||1),c:r.c});}
    else{const al=win(t,r.t0,r.t1,.2,.3);if(al<=0)continue;const [x,z]=SQ(r.sq);rg.push({x,z,r:0.42+0.04*Math.sin((t-r.t0)*6),a:al*(0.7+0.3*Math.sin((t-r.t0)*6)),c:r.c});}}
  return {fx,hl,rings:rg};}
function particles(t,bursts){const pts=[];for(const b of bursts){const q=t-b.t0;if(q<0||q>b.life)continue;for(let i=0;i<b.n;i++){const h1=hash(i+b.seed),h2=hash(i*3+b.seed+1),h3=hash(i*7+b.seed+2);
  const th=h1*Math.PI*2,sp=b.speed*(0.4+0.8*h2),up=b.up*(0.5+h3);const life=b.life*(0.5+0.5*hash(i+99));if(q>life)continue;
  const x=b.x+Math.cos(th)*sp*q,z=b.z+Math.sin(th)*sp*q,y=b.y+up*q-2.2*q*q;if(y<0.02)continue;const a=1-q/life;const c=b.c;const tw=0.6+0.4*Math.sin(q*30+i);
  pts.push(x,y,z,c[0]*tw,c[1]*tw,c[2]*tw,a,b.size*(0.6+0.8*hash(i+5)),0);}}return pts;}

// ---------- 2D HUD helpers ----------
const FONT='Montserrat';
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function proj(VP,p,W,H,vp){const q=M4.xf(VP,p);const [vx,vy,vw,vh]=vp||[0,0,W,H];return [vx+(q[0]*.5+.5)*vw,(H-vy-vh)+(1-(q[1]*.5+.5))*vh];}
function callout(ctx,VP,W,H,pos,text,col,al,vp,scale=1,below=false){if(al<=0)return;const [sx,sy]=proj(VP,pos,W,H,vp);ctx.save();ctx.globalAlpha=al;
  const s=scale;ctx.font=`800 ${26*s}px ${FONT}`;const tw=ctx.measureText(text).width;const w=tw+36*s,h=46*s;const bx=sx-w/2,by=below?sy+26*s+(1-al)*20:sy-h-26*s-(1-al)*20;
  ctx.fillStyle='rgba(8,14,28,0.88)';rr(ctx,bx,by,w,h,h/2);ctx.fill();ctx.lineWidth=3*s;ctx.strokeStyle=col;ctx.stroke();
  ctx.beginPath();if(below){ctx.moveTo(sx-9*s,by);ctx.lineTo(sx,by-14*s);ctx.lineTo(sx+9*s,by);}else{ctx.moveTo(sx-9*s,by+h);ctx.lineTo(sx,by+h+14*s);ctx.lineTo(sx+9*s,by+h);}ctx.closePath();ctx.fillStyle=col;ctx.fill();
  ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,sx,by+h/2+1);ctx.restore();}
function subtitle(ctx,W,H,t,lines,y){for(const L of lines){const al=win(t,L.t0,L.t1,.12,.18);if(al<=0)continue;
  const words=L.s.split(' ');ctx.save();ctx.globalAlpha=al;ctx.font=`700 50px ${FONT}`;ctx.textBaseline='middle';
  const sp=ctx.measureText(' ').width;const ws=words.map(w=>ctx.measureText(w).width);const tot=ws.reduce((a,b)=>a+b,0)+sp*(words.length-1);
  let x=W/2-tot/2;const dur=(L.t1-L.t0-0.3);const per=dur/words.length;
  ctx.fillStyle='rgba(6,10,22,0.62)';rr(ctx,W/2-tot/2-34,y-44,tot+68,88,20);ctx.fill();
  words.forEach((w,i)=>{const wt=L.t0+0.1+i*per;const on=t>=wt;const key=L.hi&&L.hi.includes(i);
    ctx.fillStyle=on?(key?'#f6c445':'#ffffff'):'rgba(255,255,255,0.78)';ctx.fillText(w,x,y+2);x+=ws[i]+sp;});ctx.restore();}}
function brand(ctx,chap){ctx.save();ctx.fillStyle='#f6c445';ctx.font=`900 30px ${FONT}`;ctx.textBaseline='middle';ctx.fillText('♞',58,62);
  ctx.fillStyle='#fff';ctx.font=`800 24px ${FONT}`;ctx.fillText('CHESS LAB',96,64);
  if(chap){ctx.fillStyle='rgba(255,255,255,0.65)';ctx.font=`600 20px ${FONT}`;ctx.fillText(chap,60,104);}ctx.restore();}
function pill(ctx,x,y,text,col,al=1,size=26){if(al<=0)return;ctx.save();ctx.globalAlpha=al;ctx.font=`800 ${size}px ${FONT}`;const w=ctx.measureText(text).width+50,h=size*1.9;
  ctx.fillStyle='rgba(8,14,28,0.78)';rr(ctx,x-w/2,y-h/2,w,h,h/2);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.stroke();ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y+1);ctx.restore();}
function vignette(ctx,W,H,s=0.55){const g=ctx.createRadialGradient(W/2,H*0.48,H*0.35,W/2,H/2,H*1.05);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${s})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function moveList(ctx,W,t,rows,x,y){const vis=rows.filter(r=>t>=r.t);if(!vis.length)return;ctx.save();const al=clamp((t-rows[0].t)/0.3,0,1);ctx.globalAlpha=al;
  const w=250,h=60+vis.length*46;ctx.fillStyle='rgba(8,14,28,0.72)';rr(ctx,x,y,w,h,18);ctx.fill();ctx.strokeStyle='rgba(246,196,69,0.35)';ctx.lineWidth=2;ctx.stroke();
  ctx.font=`700 17px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.55)';ctx.textBaseline='middle';ctx.fillText('HAMLELER',x+22,y+30);
  vis.forEach((r,i)=>{const cur=i===vis.length-1;const ra=clamp((t-r.t)/0.25,0,1);ctx.globalAlpha=al*ra;const yy=y+70+i*46;
    if(cur){ctx.fillStyle='rgba(246,196,69,0.16)';rr(ctx,x+10,yy-20,w-20,40,10);ctx.fill();}
    ctx.font=`600 22px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.5)';ctx.fillText(r.n,x+22,yy);
    ctx.font=`800 24px ${FONT}`;ctx.fillStyle=r.c==='w'?'#ffffff':'#9fb3d1';if(r.mate)ctx.fillStyle='#f6c445';ctx.fillText(r.m,x+70,yy);
    if(r.tag){ctx.font=`800 20px ${FONT}`;ctx.fillStyle=r.tagc||'#f6c445';ctx.fillText(r.tag,x+170,yy);}});ctx.restore();}
function bigTitle(ctx,W,H,t,t0,t1,title,sub){const al=win(t,t0,t1,.2,.4);if(al<=0)return;ctx.save();const q=clamp((t-t0)/0.7,0,1);
  ctx.globalAlpha=al*0.32;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=al;
  const sp=lerp(60,14,eout(q));ctx.font=`900 150px ${FONT}`;ctx.textBaseline='middle';ctx.textAlign='left';
  const letters=title.split('');const ws=letters.map(l=>ctx.measureText(l).width);const tot=ws.reduce((a,b)=>a+b,0)+sp*(letters.length-1);let x=W/2-tot/2;const y=H*0.2;
  const g=ctx.createLinearGradient(0,y-70,0,y+70);g.addColorStop(0,'#ffe08a');g.addColorStop(0.55,'#f2b63c');g.addColorStop(1,'#b8781a');
  ctx.shadowColor='rgba(242,182,60,0.55)';ctx.shadowBlur=40*al;ctx.fillStyle=g;
  letters.forEach((l,i)=>{const li=clamp((t-t0-i*0.04)/0.35,0,1);ctx.globalAlpha=al*li;ctx.fillText(l,x,y+(1-eback(li))*30);x+=ws[i]+sp;});
  ctx.shadowBlur=0;const lw=lerp(0,520,eout(clamp((t-t0-0.3)/0.6,0,1)));ctx.globalAlpha=al;ctx.fillStyle='#f2b63c';ctx.fillRect(W/2-lw/2,y+92,lw,4);
  ctx.font=`700 34px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,'+clamp((t-t0-0.5)/0.4,0,1)+')';ctx.fillText(sub,W/2,y+140);ctx.restore();}
function labelCanvas(){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');const S=2048/9.2;
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${S*0.3}px ${FONT}`;
  const P=(wx,wz)=>[(wx+4.6)*S,(wz+4.6)*S]; // canvas drawn as seen from camera: top=far(-z)
  for(let i=0;i<8;i++){const L='abcdefgh'[i].toUpperCase();const fx=i-3.5;let [a,b]=P(fx,4.31);x.fillText(L,a,b);[a,b]=P(fx,-4.31);x.fillText(L,a,b);
    const rz=3.5-i;[a,b]=P(-4.31,rz);x.fillText(String(i+1),a,b);[a,b]=P(4.31,rz);x.fillText(String(i+1),a,b);}
  return c;}
