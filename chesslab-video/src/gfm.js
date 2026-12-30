// ============================================================================
// gfm.js — çok pozisyonlu uzun videolar (GF.multi; ilk örnek: "En Pahalı 7 Hata", senaryo/yedi_hata.py).
// gf.js'in arayüzünü ve kilitli stilini (moveFx7, beam7, kingFx6, narrate, moveList3, evalBar, matBanner) kullanır;
// farkı: her bölüm kendi sahnesini kurar, bölüm içinde "back" satırında tahta geri sarılır (taşlar kendi karelerine döner).
// Ek mat grafikler: fiyat etiketi (L.fiyat) ve fiş (L.fis). Parlama yok.
// ============================================================================
const GFM_BACK=0.95;       // geri sarmanın süresi (sn)
const GFM_PX=GF_COLX+34;     // kâğıt grafiklerin sol kenarı: kazanma barının etiketini kapatmaz
const GFM_LAG=0.35;         // kamera yana kaymadan kâğıt girmez
const GFM_LAST=3.5;     // kapanıştaki fatura video sonuna kadar kalır
const GFM_PAPER='#efe6d2',GFM_INK='#1a2036',GFM_REDC='#b3261e';
const GMV={};

function gfmTimes(){const o={};for(const k in GF.moves)o[+k]=GF.moves[k];return o;}
function gfmInit(){if(GMV.ready)return;const T=GMV.T=gfmTimes(),P=id=>GF.plies[id-1];
  GFV.ch=GF.chapters;GFV.plies=GF.plies;GFV.lines=[];GF.chapters.forEach(C=>C.lines.forEach(L=>GFV.lines.push(L)));
  GFV.T1=GF.chapters[1].T;GFV.hookT={};GFV.gameT=T;
  GMV.segs=GF.segs.map(sg=>{const C=GF.chapters[sg.ch];return Object.assign({},sg,{T:sg.line<0?(sg.ch===0?0:C.T):C.lines[sg.line].t0,
    S:gfScene(sg.pos,T,sg.pre.concat(sg.ids).map(P))});});
  GMV.segs.forEach((g,i)=>{const nx=GMV.segs[i+1];gfmSoySetup(g);g.end=nx?nx.T:1e9;g.next=nx;g.prev=GMV.segs[i-1];
    // bölüm geçişi: eski taşlar gömülür, yeni pozisyonun taşları tarama çizgisiyle yükselir
    if(nx&&nx.ch!==g.ch)g.S.state(nx.T).forEach(o=>{const p=g.S.pieces[o.id];if(p.sinkT===undefined)p.sinkT=nx.T+gfSweepInv(o.z)-0.15;});
    if(g.line<0&&g.ch>0)g.S.pieces.forEach(p=>{if(!p.promo)p.riseT=g.T+gfSweepInv(p.z0)+0.08;});});
  const mates=GF.plies.filter(p=>p.mate&&T[p.ply]);const bl=GFV.lines.find(L=>L.banner);   // bant, işaretli cümlenin matına aittir
  const lm=(bl&&mates.find(p=>T[p.ply].t>=bl.t0-0.01&&T[p.ply].t<=bl.t1+bl.hold+0.01))||mates[mates.length-1];GMV.mateT=lm?T[lm.ply].t+T[lm.ply].d:null;
  GMV.cam=gfmCamKeys();GMV.ready=true;}
function gfmSegAt(t){let g=GMV.segs[0];for(const s of GMV.segs)if(t>=s.T)g=s;return g;}

// ---------------- taşlar ----------------
function gfmRewind(g,t){const q=clamp((t-g.T)/GFM_BACK,0,1);const B=g.S.state(t);if(q>=1)return B;
  const A=g.prev.S.state(g.T),mA={},mB={};A.forEach(o=>{mA[o.id]=o;});B.forEach(o=>{mB[o.id]=o;});const e=eio(q),out=[];
  B.forEach(b=>{const a=mA[b.id];if(!a){out.push(Object.assign({},b,{y:-PH[b.type]*(1-eout(q))}));return;}
    const far=Math.hypot(a.x-b.x,a.z-b.z);out.push(Object.assign({},b,{x:lerp(a.x,b.x,e),z:lerp(a.z,b.z,e),y:far>0.05?0.42*Math.sin(Math.PI*q):0}));});
  A.forEach(a=>{if(!mB[a.id])out.push(Object.assign({},a,{y:-PH[a.type]*ein(q)}));});return out;}
function gfmPieces(g,t){const cur=g.jump?gfmMorph(g,t):g.line>=0?gfmRewind(g,t):g.S.state(t);
  if(g.line<0&&g.prev&&t<g.T+GF_SW+0.6)return g.prev.S.state(t).concat(cur);return cur;}

// ---------------- kamera ----------------
function gfmPanel(L){return !!(L.card||L.fiyat!==undefined||L.fis!==undefined||L.skor||L.merdiven!==undefined);}
function gfmCamKeys(){const K=[],push=(t,k,pan)=>K.push(Object.assign(JSON.parse(JSON.stringify(k)),{t,pan:pan||0}));
  GF.chapters.forEach((C,ci)=>{
    if(ci===0)push(0,gfClose(C.cam||['e4']));
    else{const l=K[K.length-1];push(C.T,l,l.pan);push(C.T+GF_SW*0.9,Object.assign({},GF_WIDE,{el:.9,dist:18.6}),GF_PAN);push(C.T+GF_CARD_END-0.3,Object.assign({},GF_WIDE,{el:.9,dist:18.6}),GF_PAN);}
    let tilt=0;
    C.lines.forEach(L=>{const pl=GF.plies.filter(p=>GMV.T[p.ply]&&GMV.T[p.ply].t>=L.t0-0.01&&GMV.T[p.ply].t<=L.t1+L.hold+0.01);
      const sqs=[];if(pl.length&&pl.length<=2)pl.forEach(p=>sqs.push(p.to));
      (L.ar||[]).forEach(a=>sqs.push(a[0],a[1]));(L.hl||[]).forEach(s=>sqs.push(s));(L.cam||[]).forEach(s=>sqs.push(s));
      tilt=-tilt||0.06;let k,pan=0;
      if(gfmPanel(L)){k=Object.assign({},GF_WIDE,{az:GF_WIDE.az+tilt,dist:GF_WIDE.dist*1.14});pan=GF_PAN;}
      else if(gfmIsCut(L)||L.soy)k=Object.assign({},GF_WIDE,{az:GF_WIDE.az+tilt});
      else k=sqs.length?gfClose(sqs,tilt):(pl.length?gfMid(pl.map(p=>p.to)):Object.assign({},GF_WIDE,{az:GF_WIDE.az+tilt}));
      push(L.t0+0.5,k,pan);push(Math.max(L.t0+0.55,L.t1+L.hold),k,pan);});});
  const l=K[K.length-1];push(GF.total+1,l,l.pan);K.sort((a,b)=>a.t-b.t);return K;}

// ---------------- grafikler ----------------
function gfmRuns(key){const runs=[];let c=null;GFV.lines.forEach(L=>{if(L[key]===undefined){c=null;return;}
  if(c&&c.v===L[key]&&gfChapterAt(L.t0)===c.ci)c.t1=L.t1+L.hold;else{c={v:L[key],t0:L.t0,t1:L.t1+L.hold,ci:gfChapterAt(L.t0)};runs.push(c);}});return runs;}
// Fiyat etiketi: delikli kâğıt etiket, sayı sayarak yazılır; altta hatadan önceki ve sonraki değer
function gfmTag(ctx,t){for(const r of gfmRuns('fiyat')){r.t0+=GFM_LAG;const a=win(t,r.t0-0.05,r.t1+0.25,.25,.35);if(a<=0)continue;
  const p=GF.prices.find(x=>x.rank===GF.chapters[r.ci].rank),q=eback(clamp((t-r.t0+0.05)/0.5,0,1));const x=GFM_PX,y=330,w=570,h=330,c=54;
  ctx.save();ctx.globalAlpha=a;ctx.translate(x+40,y+h/2);ctx.rotate(-0.035+0.12*(1-q));ctx.scale(0.85+0.15*q,0.85+0.15*q);ctx.translate(-40,-h/2);
  ctx.beginPath();ctx.moveTo(c,0);ctx.lineTo(w,0);ctx.lineTo(w,h);ctx.lineTo(c,h);ctx.lineTo(0,h-c);ctx.lineTo(0,c);ctx.closePath();
  ctx.fillStyle=GFM_PAPER;ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=GC.gold;ctx.stroke();
  ctx.beginPath();ctx.arc(46,h/2,17,0,7);ctx.fillStyle='#0d1428';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=GC.gold;ctx.stroke();
  ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='rgba(26,32,54,0.7)';ctx.font=`800 25px ${FONT}`;ctx.fillText(`${p.rank}. SIRA  ·  STOCKFISH FİYATI`,92,48);
  const qn=eout(clamp((t-r.t0-0.15)/1.0,0,1)),txt=qn>=1?p.txt:(p.p*qn).toFixed(1).replace('.',',');
  ctx.fillStyle=GFM_REDC;ctx.font=`900 150px ${FONT}`;ctx.fillText(txt,86,150);const nw=ctx.measureText('8,8').width;   // en geniş sayı: sayarken PİYON yazısına binmez
  ctx.fillStyle=GFM_INK;ctx.font=`900 42px ${FONT}`;ctx.fillText('PİYON',86+nw+22,182);
  ctx.strokeStyle='rgba(26,32,54,0.35)';ctx.lineWidth=3;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(92,240);ctx.lineTo(w-34,240);ctx.stroke();ctx.setLineDash([]);
  const s=(l,v,xx)=>{ctx.font=`800 24px ${FONT}`;ctx.fillStyle='rgba(26,32,54,0.65)';ctx.fillText(l,xx,284);const lw=ctx.measureText(l).width;ctx.font=`900 36px ${FONT}`;ctx.fillStyle=GFM_INK;ctx.fillText(v,xx+lw+12,283);};
  s('ÖNCE',p.a_txt,92);s('SONRA',p.z_txt,330);ctx.restore();}}
// Fiş: yedi satır; bilinen fiyatlar yazılı, gerisi "?"; son açılan satır vurgulu
function gfmBill(ctx,t){for(const r of gfmRuns('fis')){r.t0+=GFM_LAG;if(r.t1>GF.total-GFM_LAST)r.t1=GF.total+1;const a=win(t,r.t0-0.05,r.t1+0.3,.3,.35);if(a<=0)continue;
  const x=GFM_PX,y=250,w=606,rh=68,h=132+7*rh+34,q=eout(clamp((t-r.t0+0.05)/0.5,0,1));ctx.save();ctx.globalAlpha=a;ctx.translate(x,y-(1-q)*50);
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,h);const n=20;for(let i=1;i<=n;i++){ctx.lineTo(w-(i-0.5)*w/n,h+16);ctx.lineTo(w-i*w/n,h);}ctx.closePath();
  ctx.fillStyle=GFM_PAPER;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(242,182,60,0.8)';ctx.stroke();
  ctx.textBaseline='middle';ctx.fillStyle=GFM_INK;ctx.textAlign='left';ctx.font=`900 38px ${FONT}`;ctx.fillText('FATURA',34,50);
  ctx.textAlign='right';ctx.font=`800 22px ${FONT}`;ctx.fillStyle='rgba(26,32,54,0.6)';ctx.fillText('STOCKFISH · PİYON',w-34,52);
  const dash=yy=>{ctx.strokeStyle='rgba(26,32,54,0.35)';ctx.lineWidth=3;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(34,yy);ctx.lineTo(w-34,yy);ctx.stroke();ctx.setLineDash([]);};dash(90);
  const P=[...GF.prices].sort((m,z)=>z.rank-m.rank);
  P.forEach((p,i)=>{const yy=132+i*rh,known=i<r.v,hot=i===r.v-1,qi=eout(clamp((t-r.t0-0.1-i*0.05)/0.35,0,1)),qh=hot?eback(clamp((t-r.t0-0.5)/0.45,0,1)):1;ctx.save();ctx.globalAlpha*=qi;
    if(hot){ctx.fillStyle='rgba(242,182,60,0.42)';rr(ctx,18,yy-30,(w-36)*clamp(qh,0,1),60,12);ctx.fill();}
    ctx.textAlign='left';ctx.font=`900 28px ${FONT}`;ctx.fillStyle=known?GFM_REDC:'rgba(26,32,54,0.45)';ctx.fillText(p.rank+'.',36,yy+1);
    ctx.font=`800 28px ${FONT}`;ctx.fillStyle=known?GFM_INK:'rgba(26,32,54,0.4)';ctx.fillText(known?p.name:'· · · · · · · ·',84,yy+1);
    ctx.textAlign='right';ctx.font=`900 32px ${FONT}`;ctx.fillStyle=known?(p.p===null?GFM_REDC:GFM_INK):'rgba(26,32,54,0.45)';
    ctx.translate(w-36,yy+1);if(hot)ctx.scale(Math.max(0.01,qh),Math.max(0.01,qh));ctx.fillText(known?p.txt:'?',0,0);ctx.restore();});
  ctx.restore();}}
// Bölüm kartı: gfChapterCard ile aynı düzen, büyük sayı hatanın sırası (7 -> 1)
function gfmChapterCard(ctx,W,H,t,C){const t0=C.T+0.1,t1=C.T+GF_CARD_END,ca=win(t,t0,t1,.3,.5);if(ca<=0)return;ctx.save();
  const g=ctx.createLinearGradient(0,0,W*0.6,0);g.addColorStop(0,`rgba(6,10,22,${0.85*ca})`);g.addColorStop(1,'rgba(6,10,22,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const e=eout(clamp((t-t0)/0.8,0,1)),num=C.big||C.rank+'.';ctx.globalAlpha=ca;ctx.textBaseline='alphabetic';ctx.font=`900 270px ${FONT}`;ctx.lineWidth=4;ctx.strokeStyle='#f2b63c';
  if(C.big)ctx.lineWidth=8;ctx.strokeText(num,150-(1-e)*80,460);if(C.big){ctx.fillStyle='#0b1226';ctx.fillText(num,150-(1-e)*80,460);}ctx.fillStyle='rgba(242,182,60,0.12)';ctx.fillText(num,150-(1-e)*80,460);
  // başlık iki satır: tahtanın üstüne taşmaz
  const cut=C.title.lastIndexOf(' '),rows=[C.title.slice(0,cut),C.title.slice(cut+1)];ctx.font=`900 80px ${FONT}`;ctx.fillStyle='#fff';
  rows.forEach((s,i)=>{const q=eout(clamp((t-t0-0.35-i*0.12)/0.7,0,1));ctx.globalAlpha=ca*q;ctx.fillText(s,160+(1-q)*60,590+i*88);});
  ctx.globalAlpha=ca;ctx.fillStyle='#f2b63c';ctx.fillRect(162,712,lerp(0,480,eout(clamp((t-t0-0.6)/0.7,0,1))),5);
  const q3=clamp((t-t0-0.9)/0.5,0,1);ctx.globalAlpha=ca*q3;ctx.font=`700 36px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.8)';ctx.fillText(C.sub,162,775);
  for(let i=0;i<GF.totalCh;i++){const on=i<C.no;ctx.globalAlpha=ca*clamp((t-t0-1.0-i*0.06)/0.3,0,1);ctx.beginPath();ctx.arc(180+i*42,852,on?11:8,0,7);ctx.fillStyle=on?'#f2b63c':'rgba(255,255,255,0.3)';ctx.fill();}
  ctx.restore();}

// ---------------- ana çizim ----------------
// Satırda sq karesine inen hamle varsa iniş anı, yoksa 0
function gfmLandOn(g,L,sq){let r=0;g.ids.forEach(i=>{const m=GMV.T[i];if(GF.plies[i-1].to===sq&&m.t>=L.t0-0.01&&m.t<=L.t1+L.hold)r=Math.max(r,m.t+m.d);});return r;}
function gfmRender(t,R,ctx,W,H){gfmInit();const T=GMV.T,ci=gfChapterAt(t),C=GF.chapters[ci],g=gfmSegAt(t);
  const st={pieces:gfmPieces(g,t).filter(p=>p.visible!==false),hl:[],rings:[],pts:[],fx:[]};
  let theme=THEMES[C.theme];if(ci>0&&t<C.T+GF_SW+0.05){theme=THEMES[GF.chapters[ci-1].theme];st.sweep={z:gfSweepZ(t-C.T),a:1,theme:THEMES[C.theme]};}
  const inSeg=x=>x>=g.T-0.01&&x<g.end;
  for(const L of GFV.lines){if(!inSeg(L.t0))continue;const e=Math.min(L.t1+L.hold,g.end-0.35);const s=L.t0+(L.ileri!==undefined?GFM_JUMP:L.back!==undefined?GFM_BACK:0.2);if(t<L.t0-0.1||t>e+1.6)continue;
    (L.ar||[]).forEach(a=>{const sa=Math.max(s,gfmLandOn(g,L,a[0])),ea=Math.max(e+0.3,sa+1.2);   // ok, taş o kareye indikten sonra çıkar
      beam7(st.fx,a[0],a[1],t,sa,ea,GF_COL[a[2]],a[2]==='gold'?0.14:0.13);if(a[2]==='red'&&a[0]!==a[1])threatTint(st,t,a[1],sa,ea,g.S);});
    (L.hl||[]).forEach(sq=>{const [x,z]=SQ(sq);st.hl.push({x,z,a:0.5*win(t,s-0.05,e+0.3,.3,.3),c:COL.gold});});}
  gfmSoyMarks(g,t,st);
  const own=g.ids.map(i=>GF.plies[i-1]),checks=[],hits=[];let mate=null,ksq='h4',esc=[];
  for(const p of own){const m=T[p.ply];if(!m||!p.check)continue;const land=m.t+m.d;hits.push({t:land,a:p.mate?.09:.03});
    if(p.mate){mate=land;ksq=p.check.k;esc=p.esc;}else checks.push({t0:land,t1:land+1.0,sq:p.check.k});
    p.check.by.forEach(b=>beam7(st.fx,b,p.check.k,t,land,land+1.1));}
  if(t<g.end-0.02)moveFx7({moves:g.S.moves.filter(m=>m.t>=g.T)},t,st);
  kingFx6(t,st,checks,null,mate!==null&&t>mate-0.01?mate:null,ksq,esc);
  const cam=shake(gfApplyPan(camAt(GMV.cam,t),gfPanAt(GMV.cam,t)),t,hits.filter(h=>Math.abs(t-h.t)<1));const VP=R.render(st,cam,theme);
  ctx.drawImage(R.gl.canvas,0,0);vignette(ctx,W,H,.6);
  {const a=ctx.createLinearGradient(0,0,0,300);a.addColorStop(0,'rgba(6,10,22,0.62)');a.addColorStop(1,'rgba(6,10,22,0)');ctx.fillStyle=a;ctx.fillRect(0,0,W,300);
   const b=ctx.createLinearGradient(W-560,0,W,0);b.addColorStop(0,'rgba(6,10,22,0)');b.addColorStop(1,'rgba(6,10,22,0.45)');ctx.fillStyle=b;ctx.fillRect(W-560,0,560,620);}
  brand(ctx,ci===0?GF.meta.brand:C.etiket?`${C.etiket}  ·  ${C.title}`:`${C.rank}. SIRA  ·  ${C.title}${C.sen==='b'?'  ·  SİYAH SENSİN':''}`);
  // kazanma barı: parçanın açılış değeri + hamlelerin iniş anları (bölüm başında eski değer tarama bitene kadar kalır)
  const keys=[];GMV.segs.forEach(s=>{keys.push({t:s.T+(s.line<0?(s.ch?GF_SW:0):GFM_BACK*0.7),v:(s.ev0||s.ev)[0],l:(s.ev0||s.ev)[1]});keys.push(...gfmSoyEv(s));s.ids.forEach(i=>{const p=GF.plies[i-1],m=T[i];keys.push({t:m.t+m.d,v:p.v,l:p.l});});});
  evalBar(ctx,t,keys.sort((a,b)=>a.t-b.t),34,200,620);
  const rows=[],badges=[];g.pre.concat(g.ids).forEach(i=>{const p=GF.plies[i-1],m=T[i],land=m.t+m.d;
    rows.push({t:land,n:p.c==='w'?p.n+'.':'',m:(p.c==='b'?'... ':'')+p.san,c:p.c,mate:p.mate?1:0,badge:p.badge});
    if(g.ids.includes(i))badges.push({sq:p.to,type:p.badge,t0:land,t1:Math.min(land+(m.focus?1.9:1.05),g.end),h:p.promo?1.5:1.3});});
  pieceBadges(ctx,VP,W,H,t,badges.filter(b=>t>=b.t0-0.1&&t<=b.t1+0.1));
  const vis=rows.filter(r=>t>=r.t).slice(-6);if(vis.length)moveList3(ctx,t,vis);
  gfInfoCard(ctx,W,H,t);gfmTag(ctx,t);gfmBill(ctx,t);if(GF.ladder){gfmSkorCard(ctx,t);gfmMerdiven(ctx,t);}gfmJumpTag(ctx,W,H,t);gfExtraFx(ctx,W,H,t);
  narrate(ctx,W,t,GFV.lines.map(L=>({t0:L.t0,t1:L.t1,s:L.s,hi:L.hi,mood:L.mood,sp:L.sp})));
  if(ci>0)gfmChapterCard(ctx,W,H,t,C);
  if(GFV.lines.some(L=>L.banner)){const b0=GMV.mateT+1.15,nx=GFV.lines.find(L=>L.t0>b0);   // bant sonraki cümlenin balonuyla çakışmaz
    if(nx)matBanner(ctx,W,H,t,GMV.mateT+0.35,GMV.mateT+3.2,GF.meta.banner.title,GF.meta.banner.sub,262);   // video ortasında: balonun altında
    else matBanner(ctx,W,H,t,b0,b0+3.7,GF.meta.banner.title,GF.meta.banner.sub);}
  const o=clamp((t-(GF.total-0.5))/0.5,0,1);if(o>0){ctx.fillStyle=`rgba(0,0,0,${o})`;ctx.fillRect(0,0,W,H);}}

function gfmSfx(){gfmInit();const ev=[];GMV.segs.forEach(g=>g.ids.forEach(i=>{const p=GF.plies[i-1],m=GMV.T[i],land=+(m.t+m.d).toFixed(3),[x]=SQ(p.to);
    const mv=g.S.moves.find(q=>q.to===p.to&&Math.abs(q.t-m.t)<1e-6);ev.push({t:land,v:1.0,heavy:p.mate?0.8:(mv&&mv.cap!==undefined?0.6:0),pan:+(x/5).toFixed(2)});
    if(p.promo)ev.push({t:+(land+0.55).toFixed(3),v:0.9,heavy:0,pan:+(x/5).toFixed(2)});}));return ev.sort((a,b)=>a.t-b.t);}

if(typeof GF!=='undefined'&&GF.multi)CLIPS.gf={get dur(){return GF.total;},init(){gfmInit();},render(t,R,ctx,W,H){gfmRender(t,R,ctx,W,H);},sfx(){return gfmSfx();}};
