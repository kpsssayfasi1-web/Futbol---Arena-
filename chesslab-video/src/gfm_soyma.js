// ============================================================================
// gfm_soyma.js — taş soyma ve ileri sarma (ilk örnek: "Stockfish'i Taş Taş Soyduk", senaryo/tas_tas.py). gfm.js kullanır.
//   L.ileri   tahta kayıttaki başka bir ana geçer: aynı taşlar yeni karelerine kayar, fazlalar gömülür, eksikler yükselir
//   L.soy     beyazın taşları cümleyle birlikte tahtaya gömülür (karesi mat kırmızı), kazanma barı o anda düşer
//   L.skor    on maçlık sonuç kartı, L.merdiven  puan tablosu (bilinen basamak sayısı). Sayılar deney kaydından (GF.ladder).
// ============================================================================
const GFM_JUMP=1.15,GFM_SOY0=0.7,GFM_SOYD=0.45;
const GFM_WIN='#2f8f5b',GFM_DRAW='#c98a1b';
function gfmIsCut(L){return L.back!==undefined||L.ileri!==undefined;}

// ---------- taş soyma ----------
function gfmSoySetup(g){if(!g.soy)return;const lines=GF.chapters[g.ch].lines,nth={};
  g.soyT=g.soy.map(([code,k])=>{const i=nth[k]=(nth[k]===undefined?0:nth[k]+1),L=lines[k],sq=code.slice(2),[x,z]=SQ(sq);
    const t=L.t0+(gfmIsCut(L)?GFM_JUMP:0)+GFM_SOY0+i*GFM_SOYD,id=g.S.pieces.length;
    g.S.pieces.push({id,c:code[0],type:code[1].toLowerCase(),sq,x0:x,z0:z,ry:code[1]==='N'?-0.45:hash(id)*0.6,sinkT:t});return {sq,t,t0:L.t0+(gfmIsCut(L)?GFM_JUMP:0.1)};});}
function gfmSoyMarks(g,t,st){(g.soyT||[]).forEach(s=>{const a=0.62*win(t,s.t0,s.t+0.75,.25,.4);if(a>0){const [x,z]=SQ(s.sq);st.hl.push({x,z,a,c:[0.62,0.12,0.1]});}});}
function gfmSoyEv(g){return g.soyT?[{t:Math.max(...g.soyT.map(s=>s.t))+0.2,v:g.ev[0],l:g.ev[1]}]:[];}

// ---------- ileri sarma: iki konum arasında taş eşleme ----------
function gfmMatch(A,B){const pairs=[];A.forEach(a=>B.forEach(b=>{if(a.c===b.c&&a.type===b.type)pairs.push([Math.hypot(a.x-b.x,a.z-b.z),a.id,b.id]);}));
  pairs.sort((p,q)=>p[0]-q[0]);const ua=new Set(),m={};pairs.forEach(([,a,b])=>{if(ua.has(a)||m[b]!==undefined)return;ua.add(a);m[b]=a;});return m;}
function gfmMorph(g,t){const q=clamp((t-g.T)/GFM_JUMP,0,1),B=g.S.state(t);if(q>=1)return B;
  const A=g.prev.S.state(g.T),m=g.match||(g.match=gfmMatch(A,g.S.state(g.T))),byA={},used=new Set();A.forEach(a=>{byA[a.id]=a;});const e=eio(q),out=[];
  B.forEach(b=>{const a=byA[m[b.id]];if(!a){out.push(Object.assign({},b,{y:-PH[b.type]*(1-eout(q))}));return;}used.add(a.id);
    const far=Math.hypot(a.x-b.x,a.z-b.z);out.push(Object.assign({},b,{x:lerp(a.x,b.x,e),z:lerp(a.z,b.z,e),y:far>0.05?0.42*Math.sin(Math.PI*q):0}));});
  A.forEach(a=>{if(!used.has(a.id))out.push(Object.assign({},a,{y:-PH[a.type]*ein(q)}));});return out;}
function gfmJumpTag(ctx,W,H,t){for(const g of GMV.segs){if(!g.jump||!g.hamle)continue;const a=win(t,g.T+0.1,g.T+2.6,.25,.35);if(a<=0)continue;
  ctx.save();ctx.globalAlpha=a;ctx.font=`900 30px ${FONT}`;const txt=g.hamle+'. HAMLE',w=ctx.measureText(txt).width+112,x=GF_COLX,y=H-150;gfPanel(ctx,x,y,w,64,'rgba(246,196,69,0.5)');
  ctx.fillStyle=GC.gold;[0,18].forEach(d=>{ctx.beginPath();ctx.moveTo(x+28+d,y+20);ctx.lineTo(x+46+d,y+32);ctx.lineTo(x+28+d,y+44);ctx.closePath();ctx.fill();});
  ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='#fff';ctx.fillText(txt,x+84,y+34);ctx.restore();}}

// ---------- kâğıt grafikler ----------
function gfmSheet(ctx,w,h){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,h);const n=20;for(let i=1;i<=n;i++){ctx.lineTo(w-(i-0.5)*w/n,h+16);ctx.lineTo(w-i*w/n,h);}ctx.closePath();
  ctx.fillStyle=GFM_PAPER;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(242,182,60,0.8)';ctx.stroke();}
function gfmDash(ctx,x0,x1,y){ctx.strokeStyle='rgba(26,32,54,0.35)';ctx.lineWidth=3;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();ctx.setLineDash([]);}
// On maç: yeşil 1, altın yarım, kırmızı 0; altta toplam puan
function gfmSkorCard(ctx,t){const runs=[];let c=null;GFV.lines.forEach(L=>{if(!L.skor){c=null;return;}if(c&&c.v===L.skor[0]&&gfChapterAt(L.t0)===c.ci)c.t1=L.t1+L.hold;else{c={v:L.skor[0],t0:L.t0,t1:L.t1+L.hold,ci:gfChapterAt(L.t0)};runs.push(c);}});
  for(const r of runs){const t0=r.t0+GFM_LAG,a=win(t,t0-0.05,r.t1+0.25,.25,.35);if(a<=0)continue;const s=GF.ladder.find(x=>x.step===r.v);
    const w=606,h=400,q=eout(clamp((t-t0+0.05)/0.5,0,1)),k=clamp((r.t1-t0-0.75)/2.15,0.3,1),u=(t-t0)/k; // k: kısa cümlede kart hızlanır, puan cümle bitmeden okunur
    ctx.save();ctx.globalAlpha=a;ctx.translate(GFM_PX,300-(1-q)*50);gfmSheet(ctx,w,h);
    ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=GFM_INK;ctx.font=`900 36px ${FONT}`;ctx.fillText(s.name,34,50);
    ctx.textAlign='right';ctx.font=`800 22px ${FONT}`;ctx.fillStyle='rgba(26,32,54,0.6)';ctx.fillText('10 MAÇ',w-34,52);gfmDash(ctx,34,w-34,92);
    s.res.forEach((v,i)=>{const qi=eback(clamp((u-0.25-i*0.13)/0.35,0,1));if(qi<=0)return;const x=78+(i%5)*112,y=148+Math.floor(i/5)*86;ctx.save();ctx.translate(x,y);ctx.scale(qi,qi);
      ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.fillStyle=v===1?GFM_WIN:v===0.5?GFM_DRAW:GFM_REDC;ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font=`900 32px ${FONT}`;ctx.fillText(v===0.5?'½':String(v),0,2);ctx.restore();});
    gfmDash(ctx,34,w-34,290);const qs=eback(clamp((u-1.75)/0.4,0,1));if(qs>0){ctx.textAlign='left';ctx.font=`800 28px ${FONT}`;ctx.fillStyle='rgba(26,32,54,0.65)';ctx.fillText('STOCKFISH',36,346);
      ctx.save();ctx.translate(w-36,346);ctx.scale(qs,qs);ctx.textAlign='right';ctx.font=`900 40px ${FONT}`;ctx.fillStyle='rgba(26,32,54,0.55)';ctx.fillText('/ 10',0,6);const tw=ctx.measureText('/ 10').width;ctx.font=`900 82px ${FONT}`;ctx.fillStyle=GFM_INK;ctx.fillText(s.txt,-tw-14,0);ctx.restore();}
    ctx.restore();}}
// Puan tablosu: eksik taş sayısı, sonuç çubuğu, puan; bilinmeyen basamak "?"
function gfmMerdiven(ctx,t){const R=GF.ladder.filter(x=>x.n);for(const r of gfmRuns('merdiven')){r.t0+=GFM_LAG;if(r.t1>GF.total-GFM_LAST)r.t1=GF.total+1;const a=win(t,r.t0-0.05,r.t1+0.3,.3,.35);if(a<=0)continue;
  const x=GFM_PX,w=606,rh=68,h=132+R.length*rh+30,q=eout(clamp((t-r.t0+0.05)/0.5,0,1));ctx.save();ctx.globalAlpha=a;ctx.translate(x,250-(1-q)*50);gfmSheet(ctx,w,h);
  ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=GFM_INK;ctx.font=`900 38px ${FONT}`;ctx.fillText('EKSİK TAŞ',34,50);
  ctx.textAlign='right';ctx.font=`800 22px ${FONT}`;ctx.fillStyle='rgba(26,32,54,0.6)';ctx.fillText('10 MAÇTA PUAN',w-34,52);gfmDash(ctx,34,w-34,90);
  R.forEach((p,i)=>{const yy=132+i*rh,known=i<r.v,hot=i===r.v-1&&r.v<R.length,qi=eout(clamp((t-r.t0-0.1-i*0.05)/0.35,0,1)),qh=hot?eout(clamp((t-r.t0-0.45)/0.6,0,1)):qi;ctx.save();ctx.globalAlpha*=qi;
    if(hot){ctx.fillStyle='rgba(242,182,60,0.34)';rr(ctx,18,yy-31,w-36,62,12);ctx.fill();}
    ctx.textAlign='left';ctx.font=`900 32px ${FONT}`;ctx.fillStyle=known?GFM_INK:'rgba(26,32,54,0.4)';ctx.fillText('−'+p.n,36,yy+1);
    const bx=112,bw=356,val=p.res.reduce((m,v)=>m+v,0)/10;ctx.fillStyle='rgba(26,32,54,0.1)';rr(ctx,bx,yy-17,bw,34,17);ctx.fill();
    if(known&&val>0){ctx.fillStyle=val>=0.75?GFM_WIN:val>=0.5?GFM_DRAW:GFM_REDC;rr(ctx,bx,yy-17,Math.max(34,bw*val*qh),34,17);ctx.fill();}
    ctx.textAlign='right';ctx.font=`900 34px ${FONT}`;ctx.fillStyle=known?(val===0?GFM_REDC:GFM_INK):'rgba(26,32,54,0.45)';ctx.fillText(known?p.txt:'?',w-36,yy+1);ctx.restore();});
  ctx.restore();}}
