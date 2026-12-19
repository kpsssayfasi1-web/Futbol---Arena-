// Uzun video bilgi kartları, ikinci sürüm (18 Aralık 2026, kanal sahibinin isteği: "kart görselleri daha iyi, iyi editlenmiş").
// Kart, anlatımla birlikte büyür: her öğe ilgili cümle başlarken (at = kart koşusundaki cümle sırası) girer,
// panel yumuşakça uzar. Mat, parlamasız; renkler: altın başlık, yeşil iyi, kırmızı kayıp.
// Öğe türleri: title, dots, pair, row, big, elo, results, tc, quote. Senaryoda CARDS[id].items.
// Ayrıca: oyun bölümlerinde cümleye bağlı küçük saatler (L.clock) ve düşünme süresi etiketi (L.think = yarım hamle).

const GC={gold:'#f2b63c',ink:'#0d1428',txt:'#fff',dim:'rgba(255,255,255,0.62)',red:'#e2574c',green:'#5fbf7a',line:'rgba(255,255,255,0.12)'};

// ---------- bayraklar (düz, mat) ----------
function gcFlag(ctx,x,y,h,c){const w=h*1.5;ctx.save();rr(ctx,x,y,w,h,4);ctx.clip();
  if(c==='tr'){ctx.fillStyle='#d8262e';ctx.fillRect(x,y,w,h);const cx=x+w*0.36,cy=y+h/2;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx,cy,h*0.25,0,7);ctx.fill();
    ctx.fillStyle='#d8262e';ctx.beginPath();ctx.arc(cx+h*0.0625,cy,h*0.2,0,7);ctx.fill();ctx.fillStyle='#fff';gcStar(ctx,cx+h*0.31,cy,h*0.125,-Math.PI/2+Math.PI);}
  else if(c==='in'){const s=h/3;ctx.fillStyle='#f0903a';ctx.fillRect(x,y,w,s);ctx.fillStyle='#fff';ctx.fillRect(x,y+s,w,s);ctx.fillStyle='#1d8a3e';ctx.fillRect(x,y+2*s,w,s+1);
    const cx=x+w/2,cy=y+h/2,r=s*0.42;ctx.strokeStyle='#1f2f8a';ctx.lineWidth=Math.max(1,h*0.03);ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
    ctx.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12;ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}ctx.lineWidth=Math.max(0.6,h*0.012);ctx.stroke();}
  else if(c==='uz'){const s=h/3;ctx.fillStyle='#1eb5e6';ctx.fillRect(x,y,w,s);ctx.fillStyle='#fff';ctx.fillRect(x,y+s,w,s);ctx.fillStyle='#1eb53a';ctx.fillRect(x,y+2*s,w,s+1);
    ctx.fillStyle='#ce1126';ctx.fillRect(x,y+s-h*0.02,w,h*0.04);ctx.fillRect(x,y+2*s-h*0.02,w,h*0.04);}
  ctx.restore();ctx.save();ctx.strokeStyle='rgba(255,255,255,0.25)';ctx.lineWidth=1.5;rr(ctx,x,y,w,h,4);ctx.stroke();ctx.restore();return w;}
function gcStar(ctx,cx,cy,r,rot=-Math.PI/2){ctx.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,rr_=i%2?r*0.4:r;ctx.lineTo(cx+Math.cos(a)*rr_,cy+Math.sin(a)*rr_);}ctx.closePath();ctx.fill();}

// ---------- küçük ikonlar (çizgi, 2.5 px) ----------
function gcIcon(ctx,k,x,y,s,col=GC.gold){ctx.save();ctx.translate(x,y);ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2.6;ctx.lineCap='round';ctx.lineJoin='round';const r=s/2;
  if(k==='pin'){ctx.beginPath();ctx.arc(0,-r*0.25,r*0.55,Math.PI*0.85,Math.PI*0.15,false);ctx.lineTo(0,r*0.85);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,-r*0.25,r*0.2,0,7);ctx.fill();}
  else if(k==='cal'){rr(ctx,-r*0.75,-r*0.6,r*1.5,r*1.4,4);ctx.stroke();ctx.beginPath();ctx.moveTo(-r*0.75,-r*0.15);ctx.lineTo(r*0.75,-r*0.15);ctx.moveTo(-r*0.35,-r*0.85);ctx.lineTo(-r*0.35,-r*0.45);ctx.moveTo(r*0.35,-r*0.85);ctx.lineTo(r*0.35,-r*0.45);ctx.stroke();}
  else if(k==='crown'){ctx.beginPath();ctx.moveTo(-r*0.8,r*0.5);ctx.lineTo(-r*0.8,-r*0.35);ctx.lineTo(-r*0.4,r*0.05);ctx.lineTo(0,-r*0.6);ctx.lineTo(r*0.4,r*0.05);ctx.lineTo(r*0.8,-r*0.35);ctx.lineTo(r*0.8,r*0.5);ctx.closePath();ctx.stroke();}
  else if(k==='trophy'){ctx.beginPath();ctx.moveTo(-r*0.5,-r*0.7);ctx.lineTo(r*0.5,-r*0.7);ctx.lineTo(r*0.4,-r*0.05);ctx.quadraticCurveTo(0,r*0.35,-r*0.4,-r*0.05);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,r*0.2);ctx.lineTo(0,r*0.55);ctx.moveTo(-r*0.35,r*0.75);ctx.lineTo(r*0.35,r*0.75);ctx.moveTo(-r*0.5,-r*0.55);ctx.quadraticCurveTo(-r*0.9,-r*0.5,-r*0.45,-r*0.1);ctx.moveTo(r*0.5,-r*0.55);ctx.quadraticCurveTo(r*0.9,-r*0.5,r*0.45,-r*0.1);ctx.stroke();}
  else if(k==='cake'){ctx.beginPath();ctx.arc(0,0,r*0.75,0,7);ctx.stroke();ctx.font=`900 ${Math.round(s*0.5)}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('18',0,1);}
  else if(k==='age'){ctx.beginPath();ctx.arc(0,-r*0.35,r*0.32,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,r*0.75,r*0.62,Math.PI*1.08,Math.PI*1.92);ctx.stroke();}
  else if(k==='clock'){ctx.beginPath();ctx.arc(0,0,r*0.78,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-r*0.5);ctx.moveTo(0,0);ctx.lineTo(r*0.38,r*0.18);ctx.stroke();}
  else if(k==='star'){gcStar(ctx,0,0,r*0.8);}
  else if(k==='check'){ctx.strokeStyle=GC.green;ctx.beginPath();ctx.moveTo(-r*0.6,0);ctx.lineTo(-r*0.15,r*0.45);ctx.lineTo(r*0.65,-r*0.5);ctx.stroke();}
  else if(k==='x'){ctx.strokeStyle=GC.red;ctx.beginPath();ctx.moveTo(-r*0.5,-r*0.5);ctx.lineTo(r*0.5,r*0.5);ctx.moveTo(r*0.5,-r*0.5);ctx.lineTo(-r*0.5,r*0.5);ctx.stroke();}
  else if(k==='arrow'){ctx.beginPath();ctx.moveTo(-r*0.6,0);ctx.lineTo(r*0.6,0);ctx.moveTo(r*0.2,-r*0.4);ctx.lineTo(r*0.6,0);ctx.lineTo(r*0.2,r*0.4);ctx.stroke();}
  else if(k==='swiss'){ctx.beginPath();ctx.arc(-r*0.45,0,r*0.3,0,7);ctx.stroke();ctx.beginPath();ctx.arc(r*0.45,0,r*0.3,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(-r*0.12,0);ctx.lineTo(r*0.12,0);ctx.stroke();}
  ctx.restore();}

// ---------- öğe yükseklikleri ----------
const GC_H={title:112,dots:96,pair:150,row:58,big:120,elo:172,results:78,tc:210,quote:0};
function gcItemH(it){if(it.k==='quote')return 46+it.lines.length*64+(it.src?44:0);if(it.k==='results')return it.rows.length*GC_H.results+(it.rows.some(r=>r[3])?26:0);return GC_H[it.k]||58;}

// ---------- öğe çizimleri: (ctx,it,x,y,w,t,ta,q)  ta = öğenin giriş anı, q = 0..1 giriş ----------
function gcTitle(ctx,it,x,y,w,t,ta,q){ctx.globalAlpha*=q;gcIcon(ctx,it.icon||'pin',x+22,y+42,40);ctx.font=`900 64px ${FONT}`;ctx.fillStyle=GC.txt;ctx.fillText(it.text,x+60+(1-q)*24,y+44);
  if(it.sub){ctx.font=`700 26px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(it.sub,x+62,y+92);}}
function gcDots(ctx,it,x,y,w,t,ta,q){ctx.globalAlpha*=clamp(q*2,0,1);ctx.font=`800 26px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(it.label,x,y+18);
  const n=it.n,gap=Math.min(46,(w-20)/n),r=15;for(let i=0;i<n;i++){const qi=eback(clamp((t-ta-0.15-i*0.07)/0.35,0,1));const cx=x+r+i*gap,cy=y+64;
    ctx.save();ctx.translate(cx,cy);ctx.scale(Math.max(0.01,qi),Math.max(0.01,qi));ctx.beginPath();ctx.arc(0,0,r,0,7);const hot=it.hl&&it.hl.includes(i+1);
    ctx.fillStyle=hot?GC.gold:'rgba(255,255,255,0.14)';ctx.fill();ctx.strokeStyle=hot?GC.gold:'rgba(255,255,255,0.35)';ctx.lineWidth=2;ctx.stroke();
    ctx.font=`800 15px ${FONT}`;ctx.fillStyle=hot?GC.ink:'rgba(255,255,255,0.8)';ctx.textAlign='center';ctx.fillText(String(i+1),0,1);ctx.restore();}}
function gcPair(ctx,it,x,y,w,t,ta,q){ctx.globalAlpha*=clamp(q*2,0,1);ctx.font=`800 26px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(it.label,x,y+18);
  (it.pairs||[]).forEach((p,i)=>{const qi=eout(clamp((t-ta-0.25-i*0.3)/0.45,0,1));if(qi<=0)return;const yy=y+58+i*44,cw=150;ctx.save();ctx.globalAlpha*=qi;
    const join=lerp(80,0,qi);[[x+join*-0.3,0],[x+w-cw+join*0.3,1]].forEach(([px,s])=>{ctx.fillStyle='rgba(255,255,255,0.1)';rr(ctx,px,yy-17,cw,34,17);ctx.fill();
      ctx.font=`800 22px ${FONT}`;ctx.fillStyle=GC.txt;ctx.textAlign='center';ctx.fillText(p,px+cw/2,yy+1);ctx.textAlign='left';});
    ctx.strokeStyle=GC.gold;ctx.lineWidth=3;ctx.setLineDash([8,8]);ctx.beginPath();ctx.moveTo(x+cw+14,yy);ctx.lineTo(x+cw+14+(w-2*cw-28)*qi,yy);ctx.stroke();ctx.setLineDash([]);ctx.restore();});}
function gcRow(ctx,it,x,y,w,t,ta,q){ctx.globalAlpha*=q;const ix=x+16;if(it.icon)gcIcon(ctx,it.icon,ix,y+2,32,it.col||GC.gold);const tx=x+(it.icon?48:0)+(1-eout(q))*20;
  ctx.font=`700 30px ${FONT}`;ctx.fillStyle=it.col==='red'?GC.red:GC.txt;ctx.fillText(it.text,tx,y+2);
  if(it.tag){const tw=ctx.measureText(it.text).width;ctx.font=`800 20px ${FONT}`;const gw=ctx.measureText(it.tag).width+24;ctx.fillStyle=it.tagCol||GC.gold;rr(ctx,tx+tw+14,y-14,gw,30,15);ctx.fill();
    ctx.fillStyle=GC.ink;ctx.fillText(it.tag,tx+tw+26,y+2);}}
function gcBig(ctx,it,x,y,w,t,ta,q){ctx.globalAlpha*=clamp(q*2,0,1);const qn=clamp((t-ta-0.1)/1.1,0,1);const num=parseInt(it.v,10);const txt=String(Math.round(num*eout(qn)));
  ctx.font=`900 104px ${FONT}`;ctx.fillStyle=GC.txt;ctx.fillText(txt,x,y+48);const fw=ctx.measureText(it.v).width;ctx.font=`800 24px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(it.unit||'',x+20+fw,y+66);}
function gcElo(ctx,it,x,y,w,t,ta,q){ctx.globalAlpha*=clamp(q*2,0,1);ctx.font=`800 26px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(it.label||'ELO',x,y+14);
  const lo=it.lo||2500,hi=it.hi||2800,bw=w-270;it.bars.forEach((b,i)=>{const yy=y+52+i*48,qb=eout(clamp((t-ta-0.2-i*0.25)/0.9,0,1));gcFlag(ctx,x,yy-14,28,b[2]);
    ctx.font=`800 24px ${FONT}`;ctx.fillStyle=GC.txt;ctx.fillText(b[0],x+52,yy);const bx=x+190-10,L=bw*(b[1]-lo)/(hi-lo);ctx.fillStyle=GC.line;rr(ctx,bx,yy-12,bw,24,12);ctx.fill();
    ctx.fillStyle=b[3]||(i===0?'#6b7fa8':'#e9dcc3');rr(ctx,bx,yy-12,Math.max(24,L*qb),24,12);ctx.fill();ctx.font=`900 24px ${FONT}`;ctx.fillStyle=GC.txt;ctx.textAlign='right';ctx.fillText(String(Math.round(lo+(b[1]-lo)*qb)),x+w,yy);ctx.textAlign='left';});
  if(it.diff){const qd=eback(clamp((t-ta-1.0)/0.4,0,1));if(qd>0){ctx.save();ctx.translate(x+w/2,y+150);ctx.scale(Math.max(0.01,qd),Math.max(0.01,qd));ctx.font=`900 24px ${FONT}`;const dw=ctx.measureText(it.diff).width+36;
    ctx.fillStyle=GC.gold;rr(ctx,-dw/2,-18,dw,36,18);ctx.fill();ctx.fillStyle=GC.ink;ctx.textAlign='center';ctx.fillText(it.diff,0,1);ctx.restore();}}}
function gcResults(ctx,it,x,y,w,t,ta,q,run){const rows=it.rows;let yy=y;ctx.save();
  rows.forEach((r,i)=>{const a0=gcAt(run,r[4]===undefined?i:r[4]),qi=eout(clamp((t-a0)/0.4,0,1));if(qi<=0){yy+=GC_H.results;return;}
    if(i>0){ctx.strokeStyle=GC.line;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+26,yy-GC_H.results+52);ctx.lineTo(x+26,yy-GC_H.results+52+(GC_H.results-44)*qi);ctx.stroke();}
    ctx.save();ctx.globalAlpha*=qi;const res=r[2];const col=res==='L'?GC.red:res==='W'?GC.green:GC.gold;const s=eback(qi);ctx.save();ctx.translate(x+26,yy+16);ctx.scale(s,s);
    ctx.beginPath();ctx.arc(0,0,22,0,7);ctx.fillStyle=res==='?'?'rgba(242,182,60,0.18)':col;ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=3;ctx.stroke();ctx.font=`900 22px ${FONT}`;ctx.textAlign='center';ctx.fillStyle=res==='?'?GC.gold:GC.ink;
    ctx.fillText(res==='L'?'0':res==='W'?'1':'?',0,1);ctx.restore();ctx.font=`800 22px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(r[0],x+64,yy+2);ctx.font=`800 30px ${FONT}`;ctx.fillStyle=GC.txt;ctx.fillText(r[1],x+64+(1-qi)*20,yy+34);
    if(r[3]){const a1=gcAt(run,r[5]===undefined?i:r[5]);const qt=eback(clamp((t-a1-0.2)/0.4,0,1));if(qt>0){const nw=ctx.measureText(r[1]).width;ctx.font=`800 19px ${FONT}`;const gw=ctx.measureText(r[3]).width+22;
      ctx.save();ctx.translate(x+64+nw+16,yy+34);ctx.scale(qt,qt);ctx.fillStyle=GC.gold;rr(ctx,0,-14,gw,28,14);ctx.fill();ctx.fillStyle=GC.ink;ctx.fillText(r[3],11,1);ctx.restore();}}
    ctx.restore();yy+=GC_H.results;});ctx.restore();}
// süre kontrolü: 1–40. hamle şeridi (100 dk), 40. hamlede +50 dk işareti, her hamlede +30 sn
function gcTc(ctx,it,x,y,w,t,ta,q,run){ctx.globalAlpha*=clamp(q*2,0,1);const s1=gcAt(run,it.at2!==undefined?it.at2:1),s3=gcAt(run,it.at4!==undefined?it.at4:3);
  gcIcon(ctx,'clock',x+26,y+40,52);ctx.font=`900 86px ${FONT}`;ctx.fillStyle=GC.txt;const qn=clamp((t-ta-0.1)/1.0,0,1);ctx.fillText(String(Math.round(100*eout(qn))),x+68,y+42);const nw=ctx.measureText('100').width;
  ctx.font=`800 24px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(it.unit||'DAKİKA · İLK 40 HAMLE',x+86+nw,y+58);
  const by=y+122,bw=w,seg=bw*0.72,qa=eout(clamp((t-ta-0.3)/0.8,0,1));ctx.fillStyle=GC.line;rr(ctx,x,by,bw,26,13);ctx.fill();ctx.fillStyle='#6b7fa8';rr(ctx,x,by,Math.max(26,seg*qa),26,13);ctx.fill();
  ctx.font=`800 20px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText('1. HAMLE',x,by+52);const hot=clamp((t-s3)/0.4,0,1);
  const qb=eout(clamp((t-s1)/0.6,0,1));if(qb>0){ctx.save();ctx.globalAlpha*=qb;ctx.fillStyle=GC.gold;rr(ctx,x+seg+6,by,(bw-seg-6)*qb,26,13);ctx.fill();ctx.restore();}
  const mx=x+seg;ctx.save();ctx.strokeStyle=hot>0?GC.red:GC.txt;ctx.lineWidth=hot>0?5:3;ctx.beginPath();ctx.moveTo(mx,by-16);ctx.lineTo(mx,by+42);ctx.stroke();
  ctx.font=`900 22px ${FONT}`;ctx.fillStyle=hot>0?GC.red:GC.txt;ctx.textAlign='center';ctx.fillText('40. HAMLE',mx,by+60);ctx.restore();
  if(qb>0){const s=eback(qb);ctx.save();ctx.translate(x+seg+(bw-seg)/2+3,by-30);ctx.scale(s,s);ctx.font=`900 22px ${FONT}`;ctx.fillStyle=GC.gold;ctx.textAlign='center';ctx.fillText('+50 DK',0,0);ctx.restore();}}
function gcQuote(ctx,it,x,y,w,t,ta,q){ctx.globalAlpha*=q;ctx.font=`900 120px Georgia, serif`;ctx.fillStyle='rgba(242,182,60,0.9)';ctx.fillText('“',x-6,y+46);
  it.lines.forEach((s,i)=>{const qi=clamp((t-ta-0.15-i*0.35)/0.4,0,1);ctx.save();ctx.globalAlpha*=qi;ctx.font=`italic 800 40px ${FONT}`;ctx.fillStyle=GC.txt;ctx.fillText(s,x+58+(1-eout(qi))*20,y+50+i*64);ctx.restore();});
  if(it.src){ctx.font=`700 22px ${FONT}`;ctx.fillStyle=GC.dim;ctx.fillText(it.src,x+60,y+50+it.lines.length*64+10);}}
const GC_DRAW={title:gcTitle,dots:gcDots,pair:gcPair,row:gcRow,big:gcBig,elo:gcElo,results:gcResults,tc:gcTc,quote:gcQuote};

function gcAt(run,k){const L=run.lines[Math.min(k||0,run.lines.length-1)];return Math.max(run.s0,L.t0+0.12);}

// kart koşusu: aynı kartı taşıyan ardışık cümleler; öğe i, at cümlesi başlarken (+d sn) girer
function gcItemW(ctx,it){const m=(f,s)=>{ctx.font=f;return ctx.measureText(s).width;};
  if(it.k==='row')return (it.icon?48:0)+m(`700 30px ${FONT}`,it.text)+(it.tag?m(`800 20px ${FONT}`,it.tag)+44:0);
  if(it.k==='title')return 64+Math.max(m(`900 64px ${FONT}`,it.text),m(`700 26px ${FONT}`,it.sub||''));
  if(it.k==='quote')return 64+Math.max(...it.lines.map(l=>m(`italic 800 40px ${FONT}`,l)));
  if(it.k==='results')return 64+Math.max(...it.rows.map(r=>m(`800 30px ${FONT}`,r[1])+(r[3]?m(`800 19px ${FONT}`,r[3])+44:0)));
  if(it.k==='tc')return 600;
  return 500;}
function gfCard2(ctx,W,H,t,cd,run,a){const pad=34;ctx.font=`800 26px ${FONT}`;const hw=ctx.measureText(cd.head).width+(cd.flag?80:0);
  const x=GF_COLX,y=300,w=cd.w||clamp(Math.max(hw,...cd.items.map(it=>gcItemW(ctx,it)))+2*pad,560,760);ctx.save();ctx.globalAlpha=a;const q0=eout(clamp((t-run.s0+0.1)/0.45,0,1));ctx.translate((1-q0)*-40,0);
  // sonuçlar listesi satır satır uzar (henüz söylenmemiş tur için boş yer kalmaz)
  const resH=it=>it.rows.reduce((s,r,i)=>s+GC_H.results*eio(clamp((t-gcAt(run,r[4]===undefined?i:r[4])+0.05)/0.45,0,1)),0)+(it.rows.some(r=>r[3])?26:0);
  const items=cd.items.map(it=>{const ta=gcAt(run,it.at)+(it.d||0);return {it,ta,q:clamp((t-ta)/0.45,0,1),h:(it.k==='results'?resH(it):gcItemH(it))+(it.gap||14)};});
  let h=96;items.forEach(o=>{h+=o.h*eio(clamp((t-o.ta+0.05)/0.45,0,1));});h+=18;
  gfPanel(ctx,x,y,w,h,'rgba(246,196,69,0.42)');
  // başlık: altın yazı, bayrak sağda, altın çizgi uzar
  ctx.textBaseline='middle';ctx.font=`800 26px ${FONT}`;ctx.fillStyle=GC.gold;ctx.fillText(cd.head,x+pad,y+48);
  if(cd.flag)gcFlag(ctx,x+w-pad-54,y+30,36,cd.flag);ctx.fillStyle=GC.gold;ctx.fillRect(x+pad,y+76,lerp(0,150,q0),4);
  ctx.save();rr(ctx,x,y,w,h,22);ctx.clip();let yy=y+104;
  for(const o of items){const vis=eio(clamp((t-o.ta+0.05)/0.45,0,1));if(vis<=0)continue;ctx.save();ctx.globalAlpha*=clamp(vis*1.4,0,1);
    const base=o.it.k==='row'?yy+22:yy;GC_DRAW[o.it.k](ctx,o.it,x+pad,base,w-2*pad,t,o.ta,eout(o.q),run);ctx.restore();yy+=o.h*vis;}
  ctx.restore();ctx.restore();}

// ---------- oyun bölümlerinde: cümleye bağlı saatler ve düşünme süresi ----------
// L.clock: sol altta iki saat (kayıttaki [%clk]); L.think = yarım hamle: o hamlede harcanan süre etiketi.
function gfLineClocks(ctx,W,H,t){if(!GFM||t<GFV.T1)return;const C=GFV.ch[gfChapterAt(t)];
  for(const L of GFV.lines){if(!L.clock&&!L.think)continue;const a=win(t,L.t0-0.1,L.t1+L.hold+0.6,.35,.4);if(a<=0)continue;
    if(!C.clocks)gfClockStrip(ctx,W,H,t,{T:-99,end:1e9},a);if(L.think)gfThink(ctx,W,H,t,L,a);}}
function gfThink(ctx,W,H,t,L,a){const p=GFV.plies[L.think-1];if(!p||p.clk===undefined)return;const pr=GFV.plies[L.think-3];const prev=pr&&pr.clk!==undefined?pr.clk:6000;
  const bonus=(L.think===81||L.think===82)?3000:0;const spent=prev+30+bonus-p.clk;const q=eback(clamp((t-L.t0-0.15)/0.45,0,1));const qn=clamp((t-L.t0-0.2)/1.1,0,1);
  const x=GF_COLX+(p.c==='w'?0:348),y=H-150-70;ctx.save();ctx.globalAlpha=a;ctx.translate(x+165,y+22);ctx.scale(Math.max(0.01,q),Math.max(0.01,q));
  const txt='DÜŞÜNDÜ  '+gfFmt(spent*eout(qn));ctx.font=`900 26px ${FONT}`;const tw=ctx.measureText(txt).width+64;ctx.fillStyle=GC.gold;rr(ctx,-tw/2,-24,tw,48,24);ctx.fill();
  gcIcon(ctx,'clock',-tw/2+30,0,28,GC.ink);ctx.fillStyle=GC.ink;ctx.textBaseline='middle';ctx.fillText(txt,-tw/2+50,2);ctx.restore();}

// ---------- YouTube kurgu öğeleri (19 Aralık 2026) ----------
// fx 'abone': videonun ~%40-50'sinde sağ altta 4,5 sn sessiz "CHESSLAB · ABONE OL" etiketi (seslendirmede çağrı yok).
function gfExtraFx(ctx,W,H,t){if(GF.short)return;
  for(const L of GFV.lines){if(L.fx==='abone')gfSubPill(ctx,W,H,t,L.t0+0.2);}}
function gfSubPill(ctx,W,H,t,t0){const t1=t0+4.5;const a=win(t,t0,t1,.35,.4);if(a<=0)return;const q=eback(clamp((t-t0)/0.5,0,1));
  ctx.save();ctx.globalAlpha=a;ctx.font=`900 30px ${FONT}`;const txt='CHESSLAB  ·  ABONE OL';const w=ctx.measureText(txt).width+120,h=68;
  const x=W-w-60+(1-q)*(w+80),y=H-140;gfPanel(ctx,x,y,w,h,'rgba(246,196,69,0.6)');
  ctx.fillStyle=GC.gold;ctx.beginPath();ctx.arc(x+40,y+h/2,20,0,7);ctx.fill();ctx.fillStyle=GC.ink;ctx.font=`900 24px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('♞',x+40,y+h/2+1);
  ctx.textAlign='left';ctx.font=`900 30px ${FONT}`;ctx.fillStyle=GC.txt;ctx.fillText(txt,x+76,y+h/2+2);ctx.restore();}
