// ---------- move quality badges ----------
const BADGE={brilliant:{c:'#21bfa2',s:'!!'},great:{c:'#6f9fc8',s:'!'},best:{c:'#7fb83f',s:'star'},good:{c:'#8fbd42',s:'thumb'},ok:{c:'#8fbd42',s:'check'},
 blunder:{c:'#d43a33',s:'??'},miss:{c:'#df443b',s:'x'},mistake:{c:'#ee9a6a',s:'?'},inacc:{c:'#f4c431',s:'?!'},book:{c:'#d9a07f',s:'book'}};
function drawBadge(ctx,x,y,r,type){const b=BADGE[type];ctx.save();ctx.translate(x,y);
  ctx.shadowColor='rgba(0,0,0,0.45)';ctx.shadowBlur=r*0.35;ctx.shadowOffsetY=r*0.12;
  ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.fillStyle='#1d1f1c';ctx.fill();ctx.shadowColor='transparent';
  ctx.beginPath();ctx.arc(0,0,r*0.84,0,7);ctx.fillStyle=b.c;ctx.fill();
  const g=ctx.createLinearGradient(0,-r,0,r);g.addColorStop(0,'rgba(255,255,255,0.28)');g.addColorStop(0.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,0.12)');ctx.fillStyle=g;ctx.fill();
  ctx.lineWidth=r*0.06;ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.beginPath();ctx.arc(0,0,r*0.78,0,7);ctx.stroke();
  ctx.fillStyle='#fff';ctx.strokeStyle='#fff';const sh=()=>{ctx.shadowColor='rgba(0,0,0,0.35)';ctx.shadowBlur=0;ctx.shadowOffsetY=r*0.07;};sh();
  const k=r*0.84;
  if(['!!','!','??','?','?!'].includes(b.s)){ctx.font=`900 ${k*(b.s.length>1?1.05:1.25)}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.s,0,k*0.06);}
  else if(b.s==='star'){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?k*0.32:k*0.72;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr+k*0.04);}ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=k*0.08;ctx.fill();ctx.stroke();}
  else if(b.s==='check'){ctx.lineWidth=k*0.26;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(-k*0.45,k*0.02);ctx.lineTo(-k*0.12,k*0.34);ctx.lineTo(k*0.5,-k*0.32);ctx.stroke();}
  else if(b.s==='x'){ctx.lineWidth=k*0.27;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-k*0.38,-k*0.38);ctx.lineTo(k*0.38,k*0.38);ctx.moveTo(k*0.38,-k*0.38);ctx.lineTo(-k*0.38,k*0.38);ctx.stroke();}
  else if(b.s==='thumb'){rr(ctx,-k*0.52,-k*0.05,k*0.2,k*0.58,k*0.05);ctx.fill();rr(ctx,-k*0.26,-k*0.12,k*0.72,k*0.65,k*0.16);ctx.fill();
    ctx.save();ctx.translate(-k*0.05,-k*0.08);ctx.rotate(-0.35);rr(ctx,-k*0.08,-k*0.6,k*0.26,k*0.62,k*0.13);ctx.fill();ctx.restore();}
  else if(b.s==='book'){ctx.beginPath();ctx.moveTo(-k*0.58,-k*0.38);ctx.quadraticCurveTo(-k*0.28,-k*0.46,-k*0.04,-k*0.34);ctx.lineTo(-k*0.04,k*0.44);ctx.quadraticCurveTo(-k*0.28,k*0.32,-k*0.58,k*0.38);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(k*0.58,-k*0.38);ctx.quadraticCurveTo(k*0.28,-k*0.46,k*0.04,-k*0.34);ctx.lineTo(k*0.04,k*0.44);ctx.quadraticCurveTo(k*0.28,k*0.32,k*0.58,k*0.38);ctx.closePath();ctx.fill();}
  ctx.restore();}
// badge attached to piece on square: list [{sq,type,t0,t1,h}]
function pieceBadges(ctx,VP,W,H,t,list,vp){for(const b of list){if(t<b.t0||t>b.t1)continue;const q=clamp((t-b.t0)/0.35,0,1);const out=clamp((b.t1-t)/0.2,0,1);
  const [x,z]=SQ(b.sq);const [sx,sy]=proj(VP,[x,b.h,z],W,H,vp);const [sx2,sy2]=proj(VP,[x,b.h+0.45,z],W,H,vp);const r=clamp(Math.hypot(sx2-sx,sy2-sy)*0.62,22,46)*(vp?0.7:1);
  ctx.save();ctx.globalAlpha=out;const s=Math.max(0.01,eback(q));ctx.translate(sx+r*0.95,sy-r*0.55);ctx.scale(s,s);drawBadge(ctx,0,0,r,b.type);ctx.restore();}}

// ---------- evaluation bar ----------
function evalAt(keys,t){let i=0;for(let k=0;k<keys.length;k++)if(keys[k].t<=t)i=k;const toF=v=>0.5+0.5*Math.tanh(v/5);
  const prev=keys[Math.max(0,i-1)],cur=keys[i];const q=i===0?1:eio(clamp((t-cur.t)/0.6,0,1));return {f:lerp(toF(prev.v),toF(cur.v),q),label:cur.l};}
function evalBar(ctx,t,keys,x=34,y=170,h=640,w=30){const e=evalAt(keys,t);ctx.save();
  ctx.fillStyle='rgba(6,10,22,0.75)';rr(ctx,x-8,y-46,w+16,h+60,16);ctx.fill();
  ctx.font=`800 13px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.6)';ctx.textAlign='center';ctx.fillText('KAZANMA',x+w/2,y-24);
  rr(ctx,x,y,w,h,10);ctx.save();ctx.clip();ctx.fillStyle='#1c1f27';ctx.fillRect(x,y,w,h);const wh=h*e.f;
  const g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#fffaf0');g.addColorStop(1,'#d9d2c2');ctx.fillStyle=g;ctx.fillRect(x,y+h-wh,w,wh);
  ctx.fillStyle='rgba(246,196,69,0.9)';ctx.fillRect(x,y+h-wh-2,w,4);ctx.restore();
  ctx.fillStyle='rgba(255,255,255,0.25)';ctx.fillRect(x+w+2,y+h/2-1,6,2);
  const ly=clamp(y+h-wh,y+16,y+h-16);ctx.font=`900 20px ${FONT}`;const tw=ctx.measureText(e.label).width;
  ctx.fillStyle=e.f>=0.5?'#fffaf0':'#1c1f27';rr(ctx,x+w+10,ly-17,tw+22,34,9);ctx.fill();ctx.strokeStyle='#f6c445';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=e.f>=0.5?'#141821':'#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(e.label,x+w+21,ly+1);ctx.restore();}

// ---------- persistent mascot ----------
function mascot(ctx,W,t,reacts){if(!window.MASC)return;let bump=0,txt=null,col='#f6c445';
  for(const r of reacts){const q=t-r.t;if(q>=0&&q<1.8){bump=Math.max(bump,Math.exp(-q*5)*Math.sin(q*18)*0.12+ (q<0.12?q/0.12*0.1:0));txt=r.s;col=r.c||col;}}
  const sz=150,x=W-60-sz,y=36+Math.sin(t*2.1)*3;ctx.save();const s=1+0.012*Math.sin(t*2.1+1)+bump;ctx.translate(x+sz/2,y+sz/2);ctx.scale(s,s);ctx.rotate(bump*0.25);
  ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=18;rr(ctx,-sz/2,-sz/2,sz,sz,28);ctx.fillStyle='#16213b';ctx.fill();ctx.shadowColor='transparent';
  ctx.save();rr(ctx,-sz/2,-sz/2,sz,sz,28);ctx.clip();ctx.drawImage(window.MASC,-sz/2,-sz/2,sz,sz);ctx.restore();
  rr(ctx,-sz/2,-sz/2,sz,sz,28);ctx.lineWidth=4;ctx.strokeStyle=txt?col:'#f6c445';ctx.stroke();ctx.restore();
  if(txt){const r=reacts.find(r=>t-r.t>=0&&t-r.t<1.8&&r.s===txt);const q=t-r.t;const a=Math.min(1,q/0.12,(1.8-q)/0.25);const k=eback(clamp(q/0.3,0,1));
    ctx.save();ctx.globalAlpha=a;ctx.font=`900 28px ${FONT}`;const tw=ctx.measureText(txt).width;const bw=tw+40,bh=56;const bx=x-bw-18,by=y+40;
    ctx.translate(bx+bw,by+bh/2);ctx.scale(k,k);ctx.translate(-(bx+bw),-(by+bh/2));
    ctx.fillStyle='#fff';rr(ctx,bx,by,bw,bh,bh/2);ctx.fill();ctx.beginPath();ctx.moveTo(bx+bw-6,by+bh/2-10);ctx.lineTo(bx+bw+16,by+bh/2);ctx.lineTo(bx+bw-6,by+bh/2+10);ctx.fill();
    ctx.fillStyle=col==='#f6c445'?'#141821':col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,bx+bw/2,by+bh/2+1);ctx.restore();}}

// ---------- ŞAH MAT broadcast banner ----------
function matBanner(ctx,W,H,t,t0,t1,title,sub,y){const q=t-t0;if(q<0||t>t1+0.5)return;const out=clamp((t1+0.5-t)/0.5,0,1);
  ctx.save();
  ctx.globalAlpha=out;const cy=y||H*0.19;const bw=lerp(0,1080,eout(clamp(q/0.45,0,1)));const bh=150,sk=40;const cx=W/2-70;const x0=cx-bw/2;
  // shadow plate
  ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=40;ctx.beginPath();ctx.moveTo(x0+sk,cy-bh/2);ctx.lineTo(x0+bw+sk*0,cy-bh/2);ctx.lineTo(x0+bw-sk,cy+bh/2);ctx.lineTo(x0,cy+bh/2);ctx.closePath();
  const g=ctx.createLinearGradient(0,cy-bh/2,0,cy+bh/2);g.addColorStop(0,'#16223f');g.addColorStop(1,'#0a1124');ctx.fillStyle=g;ctx.fill();ctx.shadowColor='transparent';
  ctx.save();ctx.clip();
  // gold edges
  ctx.fillStyle='#f2b63c';ctx.fillRect(x0,cy-bh/2,bw,4);ctx.fillRect(x0,cy+bh/2-4,bw,4);
  // red king block
  const rb=170;const rx=x0+sk*0.2;const rq=eout(clamp((q-0.15)/0.35,0,1));
  ctx.beginPath();ctx.moveTo(rx+sk,cy-bh/2);ctx.lineTo(rx+sk+rb*rq,cy-bh/2);ctx.lineTo(rx+rb*rq,cy+bh/2);ctx.lineTo(rx,cy+bh/2);ctx.closePath();
  const rg=ctx.createLinearGradient(0,cy-bh/2,0,cy+bh/2);rg.addColorStop(0,'#e8403a');rg.addColorStop(1,'#a3191b');ctx.fillStyle=rg;ctx.fill();
  ctx.globalAlpha=out*rq;ctx.fillStyle='#fff';ctx.font=`110px "DejaVu Sans"`;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.save();ctx.translate(rx+sk/2+rb/2,cy+4);ctx.rotate(lerp(0.0,0.28,eout(clamp((q-0.6)/0.5,0,1))));ctx.fillText('♚',0,0);ctx.restore();ctx.globalAlpha=out;
  // title text into offscreen for shine
  if(!window._mb){window._mb=document.createElement('canvas');window._mb.width=900;window._mb.height=170;}
  const oc=window._mb,o=oc.getContext('2d');o.clearRect(0,0,900,170);o.font=`900 118px ${FONT}`;o.textBaseline='middle';o.textAlign='left';
  const tg=o.createLinearGradient(0,20,0,150);tg.addColorStop(0,'#fff3c4');tg.addColorStop(0.45,'#f6c445');tg.addColorStop(0.55,'#e3a32b');tg.addColorStop(1,'#a8701c');o.fillStyle=tg;
  const sp=lerp(40,10,eout(clamp((q-0.2)/0.6,0,1)));let tx=10;for(const ch of title){o.fillText(ch,tx,90);tx+=o.measureText(ch).width+sp;}
  o.globalCompositeOperation='source-atop';const shx=lerp(-300,1100,clamp((q-0.55)/0.8,0,1));const sg=o.createLinearGradient(shx-120,0,shx+120,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(0.5,'rgba(255,255,255,0.85)');sg.addColorStop(1,'rgba(255,255,255,0)');
  o.globalCompositeOperation='source-over';
  const textW=tx-sp;const tq=eout(clamp((q-0.2)/0.5,0,1));ctx.globalAlpha=out*tq;const tx0=x0+rb+70+(1-tq)*60;
  ctx.drawImage(oc,0,0,Math.min(textW+20,900),170,tx0,cy-85,Math.min(textW+20,900),170);
  ctx.restore();
  // sub tag
  const sq=eout(clamp((q-0.55)/0.4,0,1));ctx.globalAlpha=out*sq;ctx.font=`800 26px ${FONT}`;const sw=ctx.measureText(sub).width+60;const sy=cy+bh/2+22+(1-sq)*-20;const W2=cx*2;
  ctx.fillStyle='#f2b63c';ctx.beginPath();ctx.moveTo(cx-sw/2+16,sy);ctx.lineTo(cx+sw/2+16,sy);ctx.lineTo(cx+sw/2-16,sy+46);ctx.lineTo(cx-sw/2-16,sy+46);ctx.closePath();ctx.fill();
  ctx.fillStyle='#0d1428';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(sub,cx,sy+24);
  ctx.restore();}
// ===== mascot narrator: big mascot + single-line speech bubble + move list under it =====
const MS=210,MX=()=>(window.VW||1920)-44-MS,MY=26;const VERT=()=>(window.VH||1080)>(window.VW||1920);
const NARR_FONT=40;let NARR_MAXW=1000;
function chunkLine(ctx,L){if(L._ch)return L._ch;if(VERT())NARR_MAXW=640;ctx.font=`800 ${NARR_FONT}px ${FONT}`;const words=L.s.split(' ');const sp=ctx.measureText(' ').width;
  const ch=[];let cur=[],w=0;words.forEach((wd,i)=>{const ww=ctx.measureText(wd).width;if(cur.length&&w+sp+ww>NARR_MAXW){ch.push(cur);cur=[];w=0;}cur.push(i);w+=(cur.length>1?sp:0)+ww;});if(cur.length)ch.push(cur);
  // balance chunks so they are similar length
  if(ch.length>1){const n=ch.length,per=Math.ceil(words.length/n);const out=[];for(let k=0;k<n;k++)out.push([...Array(words.length).keys()].slice(k*per,(k+1)*per));
    const ok=out.every(c=>c.length&&c.reduce((a,i)=>a+ctx.measureText(words[i]).width,0)+sp*(c.length-1)<=NARR_MAXW);if(ok){L._ch=out.filter(c=>c.length);L._w=words;return L._ch;}}
  L._ch=ch;L._w=words;return ch;}
function wordStarts(L,words){if(L._ws)return L._ws;let a=L.t0+0.05,b=L.t1-0.25;if(L.sp){a=L.t0+L.sp[0];b=L.t0+L.sp[1];}
  const len=words.map(w=>Math.max(2,w.replace(/[^\p{L}\p{N}]/gu,'').length)+1);const tot=len.reduce((x,y)=>x+y,0);let c=0;
  L._ws=len.map(l=>{const s=a+(b-a)*c/tot;c+=l;return s;});return L._ws;}
function narrate(ctx,W,t,lines){let bump=0,mood=null,act=null;
  for(const L of lines){if(t<L.t0||t>L.t1)continue;act=L;}
  let bubble=null;
  if(act){const L=act;const ch=chunkLine(ctx,L);const words=L._w;const ws=wordStarts(L,words);let wi=-1;ws.forEach((s,i)=>{if(t>=s)wi=i;});
    let ci=ch.findIndex(c=>c.includes(Math.max(0,wi)));if(ci<0)ci=0;const chunk=ch[ci];const cStart=ci===0?L.t0:ws[chunk[0]];
    const sinceWord=wi>=0?t-ws[wi]:0;if(wi>=0)bump=Math.exp(-sinceWord*14)*0.035;mood=L.mood;
    bubble={L,chunk,words,wi,pop:clamp((t-cStart)/0.18,0,1),end:clamp((L.t1-t)/0.15,0,1),start:clamp((t-L.t0)/0.15,0,1)};}
  // mascot
  const x=MX(),y=MY+Math.sin(t*2.0)*3;const col=mood==='red'?'#ff4d45':mood==='teal'?'#21bfa2':'#f6c445';
  if(window.MASC){ctx.save();const s=1+0.01*Math.sin(t*2.1)+bump;ctx.translate(x+MS/2,y+MS*0.62);ctx.scale(s,s);ctx.rotate(Math.sin(t*9)*bump*0.6);ctx.translate(-(x+MS/2),-(y+MS*0.62));
    ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=24;rr(ctx,x,y,MS,MS,34);ctx.fillStyle='#16213b';ctx.fill();ctx.shadowColor='transparent';
    ctx.save();rr(ctx,x,y,MS,MS,34);ctx.clip();const im=window.MASC,mg=im.width*0.022;ctx.drawImage(im,mg,mg,im.width-2*mg,im.height-2*mg,x,y,MS,MS);ctx.restore();rr(ctx,x,y,MS,MS,34);ctx.lineWidth=5;ctx.strokeStyle=col;ctx.stroke();
    // isim plakası: kartın alt kenarına oturur, kırpılmaz
    ctx.font=`800 19px ${FONT}`;const nw=ctx.measureText('CHESSLAB').width+30,nh=32,ny=y+MS-nh/2+4;ctx.fillStyle='#f6c445';rr(ctx,x+MS/2-nw/2,ny,nw,nh,nh/2);ctx.fill();
    ctx.lineWidth=2.5;ctx.strokeStyle='#121a33';ctx.stroke();ctx.fillStyle='#121a33';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CHESSLAB',x+MS/2,ny+nh/2+1);ctx.textAlign='left';ctx.restore();}
  if(!bubble)return;
  const {L,chunk,words,wi}=bubble;ctx.save();ctx.font=`800 ${NARR_FONT}px ${FONT}`;const sp=ctx.measureText(' ').width;const ws=chunk.map(i=>ctx.measureText(words[i]).width);
  const tw=ws.reduce((a,b)=>a+b,0)+sp*(chunk.length-1);const bh=78,pad=34;const bw=tw+pad*2;const bx=x-26-bw,by=MY+MS*(VERT()?0.74:0.36)-bh/2;
  const a=Math.min(bubble.end,bubble.start);ctx.globalAlpha=a;const k=0.92+0.08*eback(bubble.pop);ctx.translate(bx+bw,by+bh/2);ctx.scale(k,k);ctx.translate(-(bx+bw),-(by+bh/2));
  ctx.shadowColor='rgba(0,0,0,0.5)';ctx.shadowBlur=22;ctx.fillStyle='rgba(12,19,38,0.94)';rr(ctx,bx,by,bw,bh,bh/2);ctx.fill();
  ctx.beginPath();ctx.moveTo(bx+bw-14,by+bh/2-13);ctx.lineTo(bx+bw+20,by+bh/2+2);ctx.lineTo(bx+bw-14,by+bh/2+13);ctx.closePath();ctx.fill();ctx.shadowColor='transparent';
  ctx.lineWidth=3;ctx.strokeStyle=col;rr(ctx,bx,by,bw,bh,bh/2);ctx.stroke();
  let tx=bx+pad;ctx.textBaseline='middle';chunk.forEach((i,j)=>{const on=i<=wi;const cur=i===wi;const key=L.hi&&L.hi.includes(i);
    ctx.fillStyle=!on?'rgba(255,255,255,0.42)':key?(L.mood==='red'?'#ff6a60':L.mood==='teal'?'#3fe0c0':'#f6c445'):'#ffffff';
    if(cur){ctx.save();ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=14;ctx.fillText(words[i],tx,by+bh/2+2);ctx.restore();}else ctx.fillText(words[i],tx,by+bh/2+2);
    if(key&&on){ctx.fillRect(tx,by+bh/2+24,ws[j],3);}tx+=ws[j]+sp;});
  ctx.restore();}
function moveList3(ctx,t,rows){const vis=rows.filter(r=>t>=r.t);if(!vis.length)return;const x=MX(),y=MY+MS+30,w=MS;ctx.save();const al=clamp((t-rows[0].t)/0.3,0,1);ctx.globalAlpha=al;
  const h=22+vis.length*42;ctx.fillStyle='rgba(10,16,32,0.82)';rr(ctx,x,y,w,h,18);ctx.fill();ctx.strokeStyle='rgba(246,196,69,0.35)';ctx.lineWidth=2;ctx.stroke();
  ctx.textBaseline='middle';vis.forEach((r,i)=>{const cur=i===vis.length-1;const ra=clamp((t-r.t)/0.25,0,1);ctx.globalAlpha=al*ra;const yy=y+32+i*42;
    if(cur){ctx.fillStyle='rgba(246,196,69,0.18)';rr(ctx,x+8,yy-18,w-16,36,10);ctx.fill();}
    ctx.font=`600 20px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.5)';ctx.fillText(r.n,x+18,yy);
    ctx.font=`800 24px ${FONT}`;ctx.fillStyle=r.mate?'#f6c445':r.c==='w'?'#ffffff':'#a9bddb';ctx.fillText(r.m,x+52,yy,w-101);   // uzun hamle (fxg1=A) simgeye değmez
    if(r.badge)drawBadge(ctx,x+w-30,yy,15,r.badge);});ctx.restore();}

// ===== ŞAH MAT variant 2: cinematic centred title =====
function matCinema(ctx,W,H,t,t0,t1,sub){const q=t-t0;if(q<0||t>t1+0.5)return;const out=clamp((t1+0.5-t)/0.5,0,1);ctx.save();
  if(q<0.35){ctx.fillStyle=`rgba(255,235,200,${0.5*(1-q/0.35)})`;ctx.fillRect(0,0,W,H);}
  const cy=H*0.22;const sc=lerp(1.9,1,eout(clamp(q/0.32,0,1)));const a=clamp(q/0.12,0,1)*out;
  // shock ring
  if(q<0.9){const rq=q/0.9;ctx.globalAlpha=(1-rq)*0.8*out;ctx.strokeStyle='#ffd27a';ctx.lineWidth=10*(1-rq)+1;ctx.beginPath();ctx.ellipse(W/2,cy,200+900*eout(rq),60+260*eout(rq),0,0,7);ctx.stroke();}
  ctx.globalAlpha=a;ctx.translate(W/2,cy);ctx.scale(sc,sc);ctx.font=`900 170px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';
  const txt='ŞAH MAT';const sh=Math.max(0,1-q/0.5)*14;
  if(sh>0.2){ctx.globalAlpha=a*0.6;ctx.fillStyle='#ff3b30';ctx.fillText(txt,-sh,0);ctx.fillStyle='#38d0ff';ctx.fillText(txt,sh,0);ctx.globalAlpha=a;}
  for(let d=10;d>0;d--){ctx.fillStyle=`rgb(${90+d*4},${50+d*3},${10})`;ctx.fillText(txt,0,d*1.2);}
  const g=ctx.createLinearGradient(0,-80,0,80);g.addColorStop(0,'#fff6d0');g.addColorStop(0.45,'#ffcf4d');g.addColorStop(0.55,'#eaa327');g.addColorStop(1,'#b8741a');
  ctx.shadowColor='rgba(255,190,70,0.7)';ctx.shadowBlur=40;ctx.fillStyle=g;ctx.fillText(txt,0,0);ctx.shadowBlur=0;
  ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,0.5)';ctx.strokeText(txt,0,0);ctx.setTransform(1,0,0,1,0,0);
  const lq=eout(clamp((q-0.4)/0.5,0,1));ctx.globalAlpha=out*lq;ctx.fillStyle='#f2b63c';ctx.fillRect(W/2-300*lq,cy+108,600*lq,3);
  ctx.font=`700 34px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,0.9)';ctx.fillText(sub,W/2,cy+150);ctx.restore();}

// ===== ŞAH MAT variant 3: ribbon + rotating sunburst + confetti =====
function matRibbon(ctx,W,H,t,t0,t1,sub){const q=t-t0;if(q<0||t>t1+0.5)return;const out=clamp((t1+0.5-t)/0.5,0,1);ctx.save();
  const cx=W/2,cy=H*0.74;const s=eback(clamp(q/0.45,0,1));
  // sunburst
  ctx.save();ctx.translate(cx,cy);ctx.rotate(q*0.25);ctx.globalAlpha=0.9*out*clamp(q/0.4,0,1);const R=620*s;
  for(let i=0;i<24;i++){const a0=i/24*Math.PI*2;const g=ctx.createRadialGradient(0,0,40,0,0,R);g.addColorStop(0,'rgba(255,214,120,1)');g.addColorStop(0.6,'rgba(255,190,80,0.35)');g.addColorStop(1,'rgba(255,190,80,0)');ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,a0,a0+Math.PI/24);ctx.closePath();ctx.fill();}ctx.restore();
  ctx.globalAlpha=out;ctx.translate(cx,cy);ctx.scale(s,s);
  const w=860,h=140;// ribbon tails
  const tail=(dir)=>{ctx.beginPath();ctx.moveTo(dir*(w/2-40),-h*0.32);ctx.lineTo(dir*(w/2+120),-h*0.32);ctx.lineTo(dir*(w/2+80),h*0.06);ctx.lineTo(dir*(w/2+120),h*0.44);ctx.lineTo(dir*(w/2-40),h*0.44);ctx.closePath();ctx.fillStyle='#0b1430';ctx.fill();ctx.strokeStyle='#c8902a';ctx.lineWidth=4;ctx.stroke();};
  tail(-1);tail(1);
  ctx.beginPath();ctx.moveTo(-w/2,-h/2);ctx.lineTo(w/2,-h/2);ctx.lineTo(w/2+28,0);ctx.lineTo(w/2,h/2);ctx.lineTo(-w/2,h/2);ctx.lineTo(-w/2-28,0);ctx.closePath();
  const bg=ctx.createLinearGradient(0,-h/2,0,h/2);bg.addColorStop(0,'#1e2f5c');bg.addColorStop(1,'#0c1631');ctx.fillStyle=bg;ctx.shadowColor='rgba(0,0,0,0.55)';ctx.shadowBlur=30;ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=7;ctx.strokeStyle='#e3a83a';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#ffe29a';ctx.stroke();
  ctx.font=`900 108px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';const g=ctx.createLinearGradient(0,-50,0,50);g.addColorStop(0,'#fff3c4');g.addColorStop(0.5,'#f6c445');g.addColorStop(1,'#c27f1e');
  ctx.fillStyle='#5a3507';ctx.fillText('ŞAH MAT',0,8);ctx.fillStyle=g;ctx.fillText('ŞAH MAT',0,2);
  // crown
  const cq=eback(clamp((q-0.25)/0.4,0,1));ctx.save();ctx.translate(0,-h/2-48);ctx.scale(cq,cq);ctx.beginPath();ctx.arc(0,0,52,0,7);ctx.fillStyle='#b8221c';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#f2b63c';ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='64px "DejaVu Sans"';ctx.fillText('♚',0,4);ctx.restore();
  ctx.setTransform(1,0,0,1,0,0);const sq=clamp((q-0.5)/0.3,0,1);ctx.globalAlpha=out*sq;ctx.font=`800 30px ${FONT}`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(sub,cx,cy+h/2+48);
  // confetti
  ctx.globalAlpha=out;for(let i=0;i<90;i++){const st=0.05*hash(i);const qq=q-st;if(qq<0)continue;const x=cx+(hash(i+3)-0.5)*1500+Math.sin(qq*3+i)*30;const y=-40+qq*(260+200*hash(i+9));if(y>H+20)continue;
    ctx.save();ctx.translate(x,y);ctx.rotate(qq*(3+4*hash(i+1)));ctx.fillStyle=['#f6c445','#ffffff','#e8403a','#21bfa2','#6f9fc8'][i%5];ctx.fillRect(-7,-4,14,8*Math.abs(Math.cos(qq*6+i)));ctx.restore();}
  ctx.restore();}
function variantTag(ctx,t,text,a=1){ctx.save();ctx.globalAlpha=a;ctx.font=`800 28px ${FONT}`;const w=ctx.measureText(text).width+48;ctx.fillStyle='rgba(10,16,32,0.85)';rr(ctx,48,40,w,58,29);ctx.fill();ctx.strokeStyle='#f6c445';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#f6c445';ctx.textBaseline='middle';ctx.fillText(text,72,70);ctx.restore();}
