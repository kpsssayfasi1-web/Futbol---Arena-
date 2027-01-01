// ============================================================================
// gf.js — tek oyun anlatan uzun videolar (ilk örnek: "GPT-6.3 Astra – Claude Fable 5.2").
// Veri: src/<ID>_data.js (tools/build_gf.py üretir; GF.meta varsa adlar, sonuç ve giriş saati oradan gelir,
// yoksa GPT – Fable videosunun sabit yazıları kullanılır). Kilitli stil (CLAUDE.md) aynen kullanılır:
// moveFx7, beam7, kingFx6, threatTint, narrate, moveList3, pieceBadges, evalBar, matBanner, tarama geçişi.
// Parlamasız: yeni eklenen kartlar da mat paneldir (gölge yok, ışıltı yok).
// ============================================================================
const GF_COL={gold:COL.gold,green:COL.green,red:COL.red};
const GF_SW=2.3;            // tarama geçişinin süresi (sn)
const GF_TOTAL_CH=(typeof GF!=='undefined'&&GF.totalCh)||7;
const GFM=(typeof GF!=='undefined'&&GF.meta)||null;   // senaryodaki META (yoksa GPT – Fable yazıları)
const GF_CARD_END=(typeof GF!=='undefined'&&GF.tempo&&GF.tempo.cardEnd)||3.2;      // bölüm kartı bu sürede çekilmeye başlar (0,5 sn'de kaybolur)
const GF_PAN=2.7;           // kartlı bölümlerde (giriş, 1. bölüm) tahta sağa kayar, kartlar soldaki sütunda
const GF_COLX=120;          // kart sütununun sol kenarı (değer çubuğunun sağında)

function gfScene(pos,plyTimes,plies,opt={}){
  const s=new Scene(pos);const promos=[];
  for(const p of plies){const m=plyTimes[p.ply];if(!m)continue;
    const arc=p.c==='w'?0.48:0.46;s.move(m.t,m.d,p.frm,p.to,{arc});
    if(p.rook)s.move(m.t+0.12,m.d,p.rook[0],p.rook[1],{arc:.42});
    if(p.promo)promos.push({ply:p.ply,sq:p.to,c:p.c,type:p.promo,land:m.t+m.d});
    if(p.check){const land=m.t+m.d;s.trem.push({t0:land,t1:land+(p.mate?0.75:0.7),sq:p.check.k,a:p.mate?.04:.026});
      if(p.mate){const k=SQ(p.check.k),a=SQ(p.check.by[0]);s.slump.push({t0:land+0.8,sq:p.check.k,dir:norm2([k[0]-a[0],k[1]-a[1]])});}}}
  s.build();
  // terfi: piyon küçülüp kaybolur, yeni taş yukarıdan iner; sonraki hamleler yeni taşa bağlanır
  for(const pr of promos){const mv=s.moves.find(m=>m.to===pr.sq&&Math.abs(m.t+m.d-pr.land)<1e-6);const pawn=s.pieces[mv.pid];pawn.capT=pr.land+0.05;
    const [x,z]=SQ(pr.sq);const id=s.pieces.length;s.pieces.push({id,c:pr.c,type:pr.type,sq:pr.sq,x0:x,z0:z,ry:hash(id)*0.6,dropT:pr.land,promo:true});
    for(const m of s.moves){if(m.t<=pr.land)continue;if(m.pid===mv.pid)m.pid=id;
      if(m.cap===mv.pid){m.cap=id;s.pieces[id].capT=m.t+m.d*0.8;}}}   // terfi eden taş yenirse o da kalkar
  return s;}

function gfPlyMap(key){const out={};const src=GF.moves[key]||{};for(const k in src)out[+k]=src[k];return out;}

const GFV={};
function gfInit(){if(GFV.ready)return;
  const plies=GF.plies;GFV.plies=plies;GFV.ch=GF.chapters;
  const hookT=gfPlyMap('hook'),gameT=gfPlyMap('game');GFV.hookT=hookT;GFV.gameT=gameT;
  // giriş sahnesi (120. yarım hamleden sonraki pozisyon)
  GFV.SH=gfScene(GF.hook,hookT,plies.filter(p=>p.ply>(GF.hookPly||120)));
  // oyun sahnesi (başlangıç pozisyonu, bütün hamleler)
  GFV.SG=gfScene(GF.initial,gameT,plies);
  // giriş -> 1. bölüm: eski taşlar gömülür, yenileri yükselir
  const c1=GFV.ch[1];GFV.T1=c1?c1.T:Infinity;GFV.drops=[];
  if(c1){const swT=z=>c1.T+gfSweepInv(z);
  GFV.SH.state(c1.T).forEach(o=>{GFV.SH.pieces[o.id].sinkT=swT(o.z)-0.15;});
  // 1. bölümde taşlar tahtaya iner: piyonlar birlikte (tek iniş), arka sıra tek tek
  GFV.ch[1].lines.forEach(L=>{if(!L.drop)return;const c=L.drop,back=c==='w'?'1':'8',pawn=c==='w'?'2':'7';
    const t0=L.t0+0.35;GFV.drops.push(t0+0.55);
    GFV.SG.pieces.forEach(p=>{if(p.c!==c)return;if(p.sq[1]===pawn)p.dropT=t0;});
    'abcdefgh'.split('').forEach((f,i)=>{const p=GFV.SG.pieces.find(q=>q.sq===f+back);if(p){p.dropT=t0+0.75+i*0.2;GFV.drops.push(p.dropT+0.55);}});});}
  // oyunun sonu: son yarım hamlenin inişi (matta ŞAH MAT bandı buradan sayılır; terkte bant "banner" satırında gelir)
  const last=plies.length,lp=plies[last-1],landOf=m=>m?m.t+m.d:null;
  GFV.mateT=landOf(gameT[last])??landOf(hookT[last]);
  const hk=Object.keys(hookT).map(Number);const hl=hk.length?Math.max(...hk):null;
  GFV.hookMateT=(hl&&plies[hl-1].mate)?landOf(hookT[hl]):null;
  GFV.endMate=!!lp.mate;
  // satır listeleri
  GFV.lines=[];GFV.ch.forEach(C=>C.lines.forEach(L=>GFV.lines.push(L)));
  GFV.cam=gfCamKeys();GFV.ready=true;}

function gfSweepZ(q){return lerp(-4.9,4.9,eio(clamp(q/GF_SW,0,1)));}
function gfSweepInv(z){let lo=0,hi=GF_SW;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(gfSweepZ(m)<z)lo=m;else hi=m;}return (lo+hi)/2;}

function gfPanAt(K,t){let i=0;while(i<K.length-2&&t>K[i+1].t)i++;const a=K[i],b=K[i+1]||a;const u=b.t>a.t?eio(clamp((t-a.t)/(b.t-a.t),0,1)):0;return lerp(a.pan||0,b.pan||0,u);}
function gfApplyPan(cam,p){if(!p)return cam;const r=norm(cross(sub(cam.tgt,cam.eye),[0,1,0]));cam.eye=add(cam.eye,mulv(r,-p));cam.tgt=add(cam.tgt,mulv(r,-p));return cam;}
function gfChapterAt(t){let i=0;GFV.ch.forEach((C,k)=>{if(t>=C.T)i=k;});return i;}

// ---------------- kamera ----------------
const GF_WIDE={az:.06,el:.76,dist:16,tgt:[0,1.3,0.35],fov:30};
function gfClose(sqs,tilt=0){let x=0,z=0;sqs.forEach(s=>{const p=SQ(s);x+=p[0];z+=p[1];});x/=sqs.length;z/=sqs.length;
  // kareler birbirinden uzaksa (ok uçları, iki kanat) hepsi kadraja girsin: biraz uzak ve yüksek
  let sp=0;sqs.forEach(a=>sqs.forEach(b=>{const p=SQ(a),q=SQ(b);sp=Math.max(sp,Math.hypot(p[0]-q[0],p[1]-q[1]));}));const k=clamp((sp-2.5)/4,0,1);
  // uzak sıralardaki odakta (rakip tarafı) kamera biraz daha yukarıdan bakar, tahtanın arkası arayüzün altına girmez
  const far=clamp((-z-1)/2.5,0,1);
  return {az:clamp(0.1+x*0.07+tilt,-0.4,0.6),el:.45+0.12*k+0.06*far,dist:9.8+3.4*k,tgt:[x*0.72*(1-0.3*k),1.25,z*0.72*(1-0.3*k)],fov:30};}
function gfMid(sqs){const c=gfClose(sqs);return {az:c.az*0.6,el:.68,dist:14,tgt:[c.tgt[0]*0.5,1.3,c.tgt[2]*0.5+0.2],fov:30};}
function gfCamKeys(){const K=[];const push=(t,k)=>{K.push(Object.assign(JSON.parse(JSON.stringify(k)),{t}));};
  GFV.ch.forEach((C,ci)=>{
    const map=ci===0?GFV.hookT:GFV.gameT;
    if(ci===0)push(0,GF.startCam?gfMid(GF.startCam):gfClose(GF.hookCam||['g4','h4']));
    else{push(C.T,K.length?K[K.length-1]:GF_WIDE);push(C.T+GF_SW*0.9,Object.assign({},GF_WIDE,{el:.9,dist:17.2}));}
    let tilt=0;
    C.lines.forEach((L,li)=>{const sqs=[];let focus=false;
      const pl=GFV.plies.filter(p=>map[p.ply]&&map[p.ply].t>=L.t0-0.01&&map[p.ply].t<=L.t1+L.hold+0.01);
      if(pl.length&&pl.length<=2){focus=true;pl.forEach(p=>{sqs.push(p.to);});}
      (L.ar||[]).forEach(a=>{sqs.push(a[0],a[1]);focus=true;});(L.hl||[]).forEach(s=>{sqs.push(s);focus=true;});(L.cam||[]).forEach(s=>{sqs.push(s);focus=true;});
      tilt=-tilt||0.06;
      let k=focus?gfClose(sqs,tilt):(pl.length?gfMid(pl.map(p=>p.to)):Object.assign({},GF_WIDE,{az:GF_WIDE.az+tilt}));
      if(ci===1){const f=li/Math.max(1,C.lines.length-1);k=Object.assign({},GF_WIDE,{az:lerp(-0.32,0.42,f),el:lerp(0.66,0.8,Math.sin(f*Math.PI)),dist:lerp(15,16.5,f),tgt:[0,1.3,0.45]});}
      push(L.t0+0.5,k);push(L.t1+L.hold,k);});
  });
  const last=K[K.length-1];push(GF.total,Object.assign({},last,{el:.62,dist:12.5}));
  K.sort((a,b)=>a.t-b.t);
  // kartlı bölümler (giriş ve 1. bölüm): tahta sağa kayar; 2. bölümün tarama geçişinde yerine döner
  const c2=GFV.ch[2];K.forEach(k=>{if(window.VH>window.VW||GF.short||(c2&&k.t>c2.T+0.01)){k.pan=0;return;}
    if(k.dist>=12){k.pan=GF_PAN;k.dist*=1.14;}else{k.pan=GF_PAN*((GFM&&GFM.clock&&k.t<GFV.T1)?0.8:0.42);k.dist*=(GFM&&GFM.clock&&k.t<GFV.T1)?1.12:1.08;}});
  // dikey (Shorts): yatay görüş dar olduğu için geniş açı ve biraz daha uzak; tahta ekranın ortasında.
  // Yakın çekim dikeyde en az 13,4 uzaklıkta ve en az 0,6 yükseklik açısıyla (uzak sıraya odakta öndeki taşlar kadrajı kapatmasın), iki uç kareyi gösteren çekim (ok, iki kanat) 18,6'ya kadar: kenar kareler kesilmez
  if(window.VH>window.VW)K.forEach(k=>{k.fov=GF_V.fov;k.dist=k.dist<13.3?lerp(13.4,18.6,clamp((k.dist-9.8)/3.4,0,1)):k.dist*GF_V.dist;k.el=Math.max(k.el,0.6);k.tgt=[k.tgt[0]*0.8,k.tgt[1]+GF_V.dy,k.tgt[2]*0.6];});
  return K;}
const GF_V={fov:44,dist:1.22,dy:-0.6,card:1480,banner:1610};

// ---------------- HUD parçaları ----------------
function gfChapterCard(ctx,W,H,t,C){const t0=C.T+0.1,t1=C.T+GF_CARD_END;const ca=win(t,t0,t1,.3,.5);if(ca<=0)return;ctx.save();
  const g=ctx.createLinearGradient(0,0,W*0.6,0);g.addColorStop(0,`rgba(6,10,22,${0.85*ca})`);g.addColorStop(1,'rgba(6,10,22,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const num=String(C.no).padStart(2,'0');const q=clamp((t-t0)/0.8,0,1),e=eout(q);ctx.globalAlpha=ca;ctx.textBaseline='alphabetic';
  ctx.font=`900 300px ${FONT}`;ctx.lineWidth=4;ctx.strokeStyle='#f2b63c';ctx.strokeText(num,150-(1-e)*80,560);ctx.fillStyle='rgba(242,182,60,0.12)';ctx.fillText(num,150-(1-e)*80,560);
  const q2=eout(clamp((t-t0-0.35)/0.7,0,1));ctx.font=`900 92px ${FONT}`;ctx.fillStyle='#fff';ctx.globalAlpha=ca*q2;ctx.fillText(C.title,160+(1-q2)*60,690);
  const lw=lerp(0,560,eout(clamp((t-t0-0.6)/0.7,0,1)));ctx.fillStyle='#f2b63c';ctx.fillRect(162,722,lw,5);
  const q3=clamp((t-t0-0.9)/0.5,0,1);ctx.globalAlpha=ca*q3;ctx.font=`700 36px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.8)';ctx.fillText(C.sub,162,785);
  for(let i=0;i<GF_TOTAL_CH;i++){const on=i<C.no;const qa=clamp((t-t0-1.0-i*0.06)/0.3,0,1);ctx.globalAlpha=ca*qa;ctx.beginPath();ctx.arc(180+i*42,852,on?11:8,0,7);ctx.fillStyle=on?'#f2b63c':'rgba(255,255,255,0.3)';ctx.fill();}
  ctx.globalAlpha=ca*q3;ctx.font=`700 22px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillText(`BÖLÜM ${C.no} / ${GF_TOTAL_CH}`,480,860);ctx.restore();}

// bilgi kartı: mat koyu panel, altın çizgi, satırlar sırayla girer. Soldaki sütunda durur (tahta sağa kaymıştır),
// bölüm kartı çekilmeden girmez, genişliği yazıya göre ayarlanır.
function gfInfoCard(ctx,W,H,t){const runs=[];let cur=null;GFV.lines.forEach(L=>{if(!L.card){cur=null;return;}if(cur&&cur.id===L.card){cur.t1=L.t1+L.hold;cur.lines.push(L);}else{cur={id:L.card,t0:L.t0,t1:L.t1+L.hold,lines:[L]};runs.push(cur);}});
  for(const r of runs){const ci=gfChapterAt(r.t0);const s0=ci>0?Math.max(r.t0,GFV.ch[ci].T+GF_CARD_END+0.5):r.t0;
    const a=win(t,s0-0.1,r.t1+0.25,.3,.35);if(a<=0)continue;const cd=GF.cards[r.id];
    if(cd.items){r.s0=s0;gfCard2(ctx,W,H,t,cd,r,a);continue;}   // ikinci sürüm kartlar (src/gfcards.js)
    ctx.save();
    ctx.font=`700 30px ${FONT}`;let tw=0;cd.rows.forEach(s=>{tw=Math.max(tw,ctx.measureText(s).width);});(cd.bars||[]).forEach(b=>{tw=Math.max(tw,ctx.measureText(b[0]).width+110);});
    ctx.font=`800 28px ${FONT}`;tw=Math.max(tw,ctx.measureText(cd.head).width);
    if(cd.big){ctx.font=`900 104px ${FONT}`;const bw=ctx.measureText(cd.big).width;ctx.font=`800 24px ${FONT}`;tw=Math.max(tw,bw+20+ctx.measureText(cd.unit||'').width);}
    const x=GF_COLX,y=300,w=Math.max(460,Math.min(660,tw+68)),rows=cd.rows.length,h=92+rows*58+(cd.big?118:0)+(cd.bars?cd.bars.length*92:0);
    const q=eout(clamp((t-s0+0.1)/0.45,0,1));ctx.globalAlpha=a;ctx.translate((1-q)*-40,0);
    ctx.fillStyle='rgba(10,16,32,0.92)';rr(ctx,x,y,w,h,22);ctx.fill();ctx.strokeStyle='rgba(246,196,69,0.45)';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#f2b63c';ctx.fillRect(x+34,y+78,lerp(0,150,q),4);
    ctx.font=`800 28px ${FONT}`;ctx.fillStyle='#f2b63c';ctx.textBaseline='middle';ctx.fillText(cd.head,x+34,y+48);
    let yy=y+128;
    if(cd.big){const qn=clamp((t-s0-0.2)/1.2,0,1);const num=parseInt(cd.big,10);const txt=isNaN(num)?cd.big:String(Math.round(num*eout(qn)))+cd.big.replace(/[0-9]/g,'');
      ctx.font=`900 104px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(txt,x+34,yy+16);const fw=ctx.measureText(cd.big).width;ctx.font=`800 24px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.7)';ctx.fillText(cd.unit||'',x+54+fw,yy+34);yy+=118;}
    (cd.bars||[]).forEach((br,i)=>{const qb=eout(clamp((t-s0-0.3-i*0.35)/0.9,0,1));ctx.font=`700 30px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(br[0],x+34,yy);
      const bw=w-68,bx=x+34,by=yy+26;ctx.fillStyle='rgba(255,255,255,0.12)';rr(ctx,bx,by,bw,22,11);ctx.fill();ctx.fillStyle=i===0?'#e9dcc3':'#6b7fa8';rr(ctx,bx,by,Math.max(22,bw*br[1]/100*qb),22,11);ctx.fill();
      ctx.font=`900 30px ${FONT}`;ctx.fillStyle='#f2b63c';ctx.textAlign='right';ctx.fillText('%'+Math.round(br[1]*qb),x+w-34,yy);ctx.textAlign='left';yy+=92;});
    cd.rows.forEach((s,i)=>{const qa=clamp((t-s0-0.25-i*0.35)/0.35,0,1);ctx.globalAlpha=a*qa;ctx.font=`700 30px ${FONT}`;ctx.fillStyle='#fff';
      ctx.fillText(s,x+34+(1-eout(qa))*20,yy+i*58);});
    ctx.restore();}}

// ---------------- ana çizim ----------------
function gfRender(t,R,ctx,W,H){gfInit();const V=H>W;const ci=gfChapterAt(t);const C=GFV.ch[ci];const inHook=t<GFV.T1+GF_SW+0.6;
  const S=GFV.SG;let pieces=t<GFV.T1?[]:S.state(t);if(inHook)pieces=GFV.SH.state(t).filter(p=>p.visible!==false).concat(pieces);
  const st={pieces,hl:[],rings:[],pts:[],fx:[]};
  // tema ve tarama geçişi
  let theme=THEMES[C.theme];if(ci>0&&t<C.T+GF_SW+0.05){const prev=THEMES[GFV.ch[ci-1].theme];theme=prev;st.sweep={z:gfSweepZ(t-C.T),a:1,theme:THEMES[C.theme]};}
  // satır okları ve işaretli kareler
  const plyMap=t<GFV.T1?GFV.hookT:GFV.gameT;
  for(const L of GFV.lines){const e=L.t1+L.hold;if(t<L.t0-0.1||t>e+0.4)continue;
    (L.ar||[]).forEach(a=>{beam7(st.fx,a[0],a[1],t,L.t0+0.2,e+0.3,GF_COL[a[2]],a[2]==='gold'?0.14:0.13);
      if(a[2]==='red'&&a[0]!==a[1])threatTint(st,t,a[1],L.t0+0.2,e+0.3,t<GFV.T1?GFV.SH:S);});
    (L.hl||[]).forEach(sq=>{const [x,z]=SQ(sq);st.hl.push({x,z,a:0.5*win(t,L.t0+0.15,e+0.3,.3,.3),c:COL.gold});});}
  // şah okları ve hamle efektleri
  const SC=t<GFV.T1?GFV.SH:S;const checks=[];let mateT=null,ksq=null,esc=[];
  for(const p of GFV.plies){const m=plyMap[p.ply];if(!m||!p.check)continue;const land=m.t+m.d;
    if(p.mate){mateT=land;ksq=p.check.k;esc=p.esc;}else checks.push({t0:land,t1:land+1.0,sq:p.check.k});
    if(t>land-0.05&&t<land+1.2)p.check.by.forEach(b=>beam7(st.fx,b,p.check.k,t,land,land+1.1));}
  moveFx7(SC,t,st);kingFx6(t,st,checks.filter(c=>t>c.t0-1&&t<c.t1+1),null,(mateT!==null&&t>mateT-0.01)?mateT:null,ksq||'h4',esc);
  // giriş matı: kral efekti tarama geçişine kadar sürsün
  const hits=[];for(const p of GFV.plies){const m=plyMap[p.ply];if(m&&p.check)hits.push({t:m.t+m.d,a:p.mate?.09:.03});}
  const cam=shake(gfApplyPan(camAt(GFV.cam,t),gfPanAt(GFV.cam,t)),t,hits.filter(h=>Math.abs(t-h.t)<1));const VP=R.render(st,cam,theme);
  ctx.drawImage(R.gl.canvas,0,0);vignette(ctx,W,H,.6);
  {const g=ctx.createLinearGradient(0,0,0,V?330:300);g.addColorStop(0,'rgba(6,10,22,0.62)');g.addColorStop(1,'rgba(6,10,22,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,V?330:300);
   const gx=ctx.createLinearGradient(W-560,0,W,0);gx.addColorStop(0,'rgba(6,10,22,0)');gx.addColorStop(1,'rgba(6,10,22,0.45)');ctx.fillStyle=gx;ctx.fillRect(W-560,0,560,V?700:620);}
  brand(ctx,ci===0?(GFM?GFM.brand:'GPT-6.3 ASTRA  ·  CLAUDE FABLE 5.2'):`${String(C.no).padStart(2,'0')} / ${String(GF_TOTAL_CH).padStart(2,'0')}  ·  ${C.title}`);
  // değer çubuğu
  const keys=[];if(t<GFV.T1){keys.push(GF.hookEval?{t:0,v:GF.hookEval[0],l:GF.hookEval[1]}:{t:0,v:-10,l:'-M2'});for(const p of GFV.plies){const m=GFV.hookT[p.ply];if(m)keys.push({t:m.t+m.d,v:p.v,l:p.l});}}
  else{keys.push({t:0,v:0.35,l:'+0.4'});for(const p of GFV.plies){const m=GFV.gameT[p.ply];if(m)keys.push({t:m.t+m.d,v:p.v,l:p.l});}}
  const evA=GF.short?1:1-win(t,GFV.T1+0.2,(GFV.ch[2]?GFV.ch[2].T:1e9)+0.2,.4,.4);if(evA>0.01){ctx.save();ctx.globalAlpha=evA;if(V)evalBar(ctx,t,keys,34,250,330);else evalBar(ctx,t,keys,34,200,620);ctx.restore();}
  // rozetler (taşın üstünde) ve hamle listesi
  const badges=[],rows=[];for(const p of GFV.plies){const m=plyMap[p.ply];if(!m)continue;const land=m.t+m.d;
    badges.push({sq:p.to,type:p.badge,t0:land,t1:land+(m.focus?1.9:1.05),h:p.promo?1.5:1.3});
    rows.push({t:land,n:p.c==='w'?p.n+'.':'',m:(p.c==='b'?'... ':'')+p.san,c:p.c,mate:p.mate?1:0,badge:p.badge});}
  pieceBadges(ctx,VP,W,H,t,badges.filter(b=>t>=b.t0-0.1&&t<=b.t1+0.1));
  const vis=rows.filter(r=>t>=r.t).slice(V?-5:-6);if(vis.length)moveList3(ctx,t,vis);
  gfInfoCard(ctx,W,H,t);if(t<GFV.T1+1)gfIntroFx(ctx,W,H,t);if(typeof gfExtraFx==='function')gfExtraFx(ctx,W,H,t);
  narrate(ctx,W,t,GFV.lines.map(L=>({t0:L.t0,t1:L.t1,s:L.s,hi:L.hi,mood:L.mood,sp:L.sp})));
  if(ci>0)gfChapterCard(ctx,W,H,t,C);
  if(V){ctx.save();ctx.translate(W/2,GF_V.banner);ctx.scale(0.84,0.84);ctx.translate(-(W/2-70),-H*0.19);}
  {const bL=GFV.lines.find(L=>L.banner);const b0=bL?bL.t0+0.4:GFV.mateT+1.15;const bn=GFM?GFM.banner:{title:'ŞAH MAT',sub:'61... Vg4#  ·  FABLE 5.2 KAZANDI'};
   matBanner(ctx,W,H,t,b0,b0+3.7,bn.title,bn.sub);}if(V)ctx.restore();
  if(C.clocks)gfClockStrip(ctx,W,H,t,C);if(typeof gfLineClocks==='function')gfLineClocks(ctx,W,H,t);
  if(GF.short)gfEndCard(ctx,W,H,t);
  if(!GF.short){ctx.fillStyle='rgba(0,0,0,'+(1-clamp(t/0.4,0,1))+')';ctx.fillRect(0,0,W,H);}ctx.fillStyle='rgba(0,0,0,'+clamp((t-(GF.total-0.5))/0.5,0,1)+')';ctx.fillRect(0,0,W,H);}

function gfSfx(){gfInit();const ev=[];
  const add=(S,from,to,mate)=>{for(const m of S.moves){const land=+(m.t+m.d).toFixed(3);if(land<from||land>to)continue;
    // rok: kale için ayrı ses yok (tek iniş = tek tok ses)
    if(S.moves.some(o=>o!==m&&Math.abs(o.t-(m.t-0.12))<1e-6&&o.d===m.d))continue;
    const [x]=SQ(m.to);ev.push({t:land,v:1.0,heavy:(mate&&Math.abs(land-mate)<0.01)?0.8:(m.cap!==undefined?0.6:0),pan:+(x/5).toFixed(2)});}};
  add(GFV.SH,0,GFV.T1,GFV.hookMateT);add(GFV.SG,GFV.T1,1e9,GFV.endMate?GFV.mateT:null);
  GFV.drops.forEach(t=>ev.push({t:+t.toFixed(3),v:1.0,heavy:0,pan:0}));
  const promo=GFV.SG.pieces.filter(p=>p.promo&&p.dropT>GFV.T1).concat(GFV.SH.pieces.filter(p=>p.promo&&p.dropT<GFV.T1));
  promo.forEach(p=>ev.push({t:+(p.dropT+0.55).toFixed(3),v:0.9,heavy:0,pan:+(p.x0/5).toFixed(2)}));
  return ev.sort((a,b)=>a.t-b.t);}

// klipler: tamamı ve paralel render için parçalar (gf_0 ... gf_3)
CLIPS.gf={get dur(){return GF.total;},init(){gfInit();},render(t,R,ctx,W,H){gfRender(t,R,ctx,W,H);},sfx(){return gfSfx();}};

// ---------------- giriş grafikleri (mat paneller, parlama yok) ----------------
function gfPanel(ctx,x,y,w,h,col='rgba(246,196,69,0.55)'){ctx.fillStyle='rgba(10,16,32,0.9)';rr(ctx,x,y,w,h,22);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.stroke();}
function gfPieceIcon(ctx,x,y,r,white){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=white?'#efe6d2':'#17181e';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=white?'#b9ab90':'#6b7fa8';ctx.stroke();
  ctx.fillStyle=white?'#17181e':'#efe6d2';ctx.font=`900 ${r*1.15}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('♚',x,y+2);ctx.textAlign='left';}
function gfLineWin(L,extra=0.45){return [L.t0,L.t1+L.hold+extra];}
function gfVs(ctx,W,H,t,L){const [a,b]=gfLineWin(L,0.9);const al=win(t,a,b,.3,.4);if(al<=0)return;ctx.save();ctx.globalAlpha=al;
  const q1=eout(clamp((t-a)/0.6,0,1)),q2=eout(clamp((t-a-0.25)/0.6,0,1)),qv=eback(clamp((t-a-0.5)/0.45,0,1));const V=H>W;if(!V){ctx.restore();return gfVsCol(ctx,t,a,b,al);}const y=GF_V.card,w=440,h=150,cx=W/2;
  ctx.save();ctx.translate(-(1-q1)*260,0);gfPanel(ctx,cx-60-w,y,w,h);gfPieceIcon(ctx,cx-60-w+75,y+h/2,40,true);
  const w_=GFM?GFM.white:{top:'BEYAZ · OpenAI',name:'GPT-6.3 Astra'},b_=GFM?GFM.black:{top:'SİYAH · Anthropic',name:'Claude Fable 5.2'};
  ctx.textBaseline='middle';ctx.font=`800 ${GFM?19:22}px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillText(w_.top,cx-60-w+135,y+48);
  ctx.font=`900 ${V?36:46}px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(w_.name,cx-60-w+135,y+98);ctx.restore();
  ctx.save();ctx.translate((1-q2)*260,0);gfPanel(ctx,cx+60,y,w,h);gfPieceIcon(ctx,cx+60+75,y+h/2,40,false);
  ctx.textBaseline='middle';ctx.font=`800 ${GFM?19:22}px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillText(b_.top,cx+60+135,y+48);
  ctx.font=`900 ${V?36:46}px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(b_.name,cx+60+135,y+98);ctx.restore();
  ctx.save();ctx.translate(cx,y+h/2);ctx.scale(Math.max(0.01,qv),Math.max(0.01,qv));ctx.beginPath();ctx.arc(0,0,58,0,7);ctx.fillStyle='#f2b63c';ctx.fill();
  ctx.fillStyle='#0d1428';ctx.font=`900 44px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('VS',0,3);ctx.restore();ctx.restore();}
function gfVsCol(ctx,t,a,b,al){ctx.save();ctx.globalAlpha=al;const x=GF_COLX,w=560,h=130,y1=320,y2=y1+h+70;
  const q1=eout(clamp((t-a)/0.6,0,1)),q2=eout(clamp((t-a-0.25)/0.6,0,1)),qv=eback(clamp((t-a-0.5)/0.45,0,1));
  const plate=(y,q,white,top,name)=>{ctx.save();ctx.translate(-(1-q)*200,0);gfPanel(ctx,x,y,w,h);gfPieceIcon(ctx,x+72,y+h/2,40,white);ctx.textBaseline='middle';
    ctx.font=`800 22px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillText(top,x+132,y+42);ctx.font=`900 44px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(name,x+132,y+88);ctx.restore();};
  const w_=GFM?GFM.white:{top:'BEYAZ · OpenAI',name:'GPT-6.3 Astra'},b_=GFM?GFM.black:{top:'SİYAH · Anthropic',name:'Claude Fable 5.2'};
  plate(y1,q1,true,w_.top,w_.name+(w_.elo?'  '+w_.elo:''));plate(y2,q2,false,b_.top,b_.name+(b_.elo?'  '+b_.elo:''));
  ctx.save();ctx.translate(x+w/2,y1+h+35);ctx.scale(Math.max(0.01,qv),Math.max(0.01,qv));ctx.beginPath();ctx.arc(0,0,40,0,7);ctx.fillStyle='#f2b63c';ctx.fill();
  ctx.fillStyle='#0d1428';ctx.font=`900 32px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('VS',0,2);ctx.restore();ctx.restore();}
function gfCounter(ctx,x,y,t,t0,val,unit,prefix='',suffix=''){const q=clamp((t-t0)/1.1,0,1);const v=Math.round(val*eout(q));const a=clamp((t-t0)/0.3,0,1);ctx.save();ctx.globalAlpha*=a;
  gfPanel(ctx,x-210,y,420,170);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`900 84px ${FONT}`;ctx.fillStyle='#f2b63c';ctx.fillText(prefix+v+suffix,x,y+72);
  ctx.font=`800 24px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.75)';ctx.fillText(unit,x,y+136);ctx.restore();}
function gfSayac(ctx,W,H,t,L){const [a,b]=gfLineWin(L,0.9);const al=win(t,a,b,.3,.4);if(al<=0)return;ctx.save();ctx.globalAlpha=al;
  if(H>W){const cx=W/2;gfCounter(ctx,cx-230,GF_V.card,t,a,3,'SAAT SÜRDÜ','','+');gfCounter(ctx,cx+230,GF_V.card,t,a+0.45,61,'HAMLEDE BİTTİ');}
  else{const cx=GF_COLX+210;gfCounter(ctx,cx,320,t,a,3,'SAAT SÜRDÜ','','+');gfCounter(ctx,cx,520,t,a+0.45,61,'HAMLEDE BİTTİ');}ctx.restore();}
function gfKazanan(ctx,W,H,t,L){const [a,b]=gfLineWin(L,0.6);const al=win(t,a,b,.3,.4);if(al<=0)return;ctx.save();ctx.globalAlpha=al;const q=eout(clamp((t-a)/0.55,0,1));
  const V=H>W;const w=V?860:600,h=150,x=V?W/2-w/2:GF_COLX,y=(V?GF_V.card:380)+(1-q)*40;gfPanel(ctx,x,y,w,h);gfPieceIcon(ctx,x+80,y+h/2,42,!!(GFM&&GFM.winner.white));ctx.textBaseline='middle';
  ctx.font=`800 24px ${FONT}`;ctx.fillStyle='#f2b63c';ctx.fillText(GFM?GFM.winner.top:'KAZANAN · SİYAH · 0-1',x+150,y+50);ctx.font=`900 50px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(GFM?GFM.winner.name:'Claude Fable 5.2',x+150,y+102);ctx.restore();}
function gfChips(ctx,W,H,t,L){if(!L.chips)return;const [a,b]=gfLineWin(L,1.2);if(t<a||t>b)return;const V=H>W;const cx=W/2,w=400,gap=36,tot=L.chips.length*w+(L.chips.length-1)*gap;
  L.chips.forEach((c,i)=>{const q=clamp((t-c.t)/0.4,0,1);if(q<=0)return;const out=clamp((b-t)/0.35,0,1);ctx.save();ctx.globalAlpha=out*Math.min(1,q*2);
    const x=V?cx-tot/2+i*(w+gap):GF_COLX+(1-eback(q))*-50,y=V?GF_V.card+(1-eback(q))*50:300+i*182;gfPanel(ctx,x,y,w,160);drawBadge(ctx,x+62,y+80,34,c.b);ctx.textBaseline='middle';
    ctx.font=`900 44px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(c.m,x+118,y+62);ctx.font=`800 22px ${FONT}`;ctx.fillStyle='#f2b63c';ctx.fillText(c.l,x+120,y+114);ctx.restore();});}
function gfKurali(ctx,W,H,t,L){const [a,b]=gfLineWin(L,0.9);const al=win(t,a,b,.3,.4);if(al<=0)return;ctx.save();ctx.globalAlpha=al;const cx=W/2-70;
  const q=clamp((t-a-0.2)/1.4,0,1);const v=Math.round(122*eio(q));const w=620,h=170,x=H>W?W/2-w/2:GF_COLX,y=H>W?GF_V.card:380;gfPanel(ctx,x,y,w,h);ctx.textBaseline='middle';
  ctx.font=`900 80px ${FONT}`;ctx.fillStyle='#fff';ctx.fillText(`${v} / 122`,x+50,y+75);ctx.font=`800 24px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.7)';ctx.fillText('YARIM HAMLE · STOCKFISH İLE KONTROL',x+52,y+138);
  if(q>=1){const s=eback(clamp((t-a-1.6)/0.4,0,1));ctx.save();ctx.translate(x+w-90,y+h/2);ctx.scale(Math.max(0.01,s),Math.max(0.01,s));drawBadge(ctx,0,0,46,'ok');ctx.restore();}ctx.restore();}
function gfIntroFx(ctx,W,H,t){if(GFM&&GFM.clock)gfSaat(ctx,W,H,t);for(const L of GFV.ch[0].lines){if(L.fx==='vs')gfVs(ctx,W,H,t,L);else if(L.fx==='sayac')gfSayac(ctx,W,H,t,L);else if(L.fx==='kazanan')gfKazanan(ctx,W,H,t,L);else if(L.fx==='kurali')gfKurali(ctx,W,H,t,L);if(L.chips)gfChips(ctx,W,H,t,L);}}

// Shorts kapanışı: sessiz 1,5 sn "CHESSLAB · ABONE OL" yazısı (mat panel, parlama yok)
function gfEndCard(ctx,W,H,t){const t0=GF.total-1.5;if(t<t0-0.3)return;const a=clamp((t-t0+0.3)/0.3,0,1);ctx.save();
  ctx.fillStyle=`rgba(6,10,22,${0.78*a})`;ctx.fillRect(0,0,W,H);ctx.globalAlpha=a;const q=eout(clamp((t-t0+0.3)/0.5,0,1));
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f6c445';ctx.font=`900 90px ${FONT}`;ctx.fillText('♞',W/2,H*0.42-(1-q)*30);
  ctx.fillStyle='#fff';ctx.font=`900 78px ${FONT}`;ctx.fillText('CHESSLAB',W/2,H*0.5);
  ctx.fillStyle='#f2b63c';ctx.fillRect(W/2-lerp(0,180,q),H*0.5+62,lerp(0,360,q),5);
  ctx.font=`800 44px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.85)';ctx.fillText('ABONE OL',W/2,H*0.5+130);ctx.restore();}
CLIPS.gfs=CLIPS.gf;

// ---------------- saat grafikleri (GF.meta.clock varsa) ----------------
function gfFmt(sec){sec=Math.max(0,Math.round(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`;}
function gfClockPlate(ctx,x,y,w,h,label,txt,white,hot,a){ctx.save();ctx.globalAlpha*=a;gfPanel(ctx,x,y,w,h,hot?'rgba(220,70,60,0.85)':'rgba(246,196,69,0.55)');
  gfPieceIcon(ctx,x+46,y+h/2,24,white);ctx.textBaseline='middle';ctx.font=`800 ${Math.round(h*0.17)}px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.65)';ctx.fillText(label,x+84,y+h*0.3);
  ctx.font=`900 ${Math.round(h*0.4)}px ${FONT}`;ctx.fillStyle=hot?'#ff6a5c':'#fff';ctx.fillText(txt,x+84,y+h*0.67);ctx.restore();}
// Giriş: iki büyük satranç saati. Gukesh'in saati kayıttaki değerden (b_from) hamlenin yapıldığı andaki kayıt
// değerine (b_to) iner, hamle inince durur; ardından 40. hamle tamamlandığı için "+50:00" eklenir.
// İlk satırda tek başına sütunun üstünde, VS levhaları ekrandayken aşağı kayar, sonra geri çıkar; hamleden sonra kaybolur.
function gfSaat(ctx,W,H,t){const K=GFM.clock,L0=GFV.ch[0].lines[0];const mv=GFV.hookT[K.move];if(!mv)return;const land=mv.t+mv.d;
  const vsL=GFV.ch[0].lines.find(L=>L.fx==='vs');const t1=land+3.6;const a=win(t,L0.t0-0.2,t1,.3,.45);if(a<=0)return;
  const vsE=vsL?vsL.t1+vsL.hold+0.9:0;const dn=vsL?eio(clamp((t-vsL.t0)/0.6,0,1))*(1-eio(clamp((t-vsE)/0.6,0,1))):0;const x=GF_COLX,w=560,h=lerp(150,118,dn),y=lerp(320,700,dn),gap=lerp(28,22,dn);
  const q=clamp((t-L0.t0)/Math.max(0.1,land-L0.t0),0,1);let bs=lerp(K.b_from,K.b_to,q);
  const bon=clamp((t-land-0.9)/0.9,0,1);if(bon>0)bs=K.b_to+K.bonus*eout(bon);
  const W_=GFM.white,B_=GFM.black;const qi=eout(clamp((t-L0.t0+0.1)/0.5,0,1));
  // dikey (Shorts): iki saat tahtanın altında yan yana; VS levhaları gelince bir sıra aşağı iner
  const V=H>W,vw=440,vh=lerp(150,126,dn),vy=GF_V.card+dn*172,vx=W/2-vw-12;
  ctx.save();if(V)ctx.translate(0,(1-qi)*50);else ctx.translate(-(1-qi)*60,0);
  if(V){gfClockPlate(ctx,vx,vy,vw,vh,B_.name.toLocaleUpperCase('tr-TR')+' · SAAT',gfFmt(bs),false,q<1&&bon<=0,1);
    gfClockPlate(ctx,W/2+12,vy,vw,vh,W_.name.toLocaleUpperCase('tr-TR')+' · SAAT',gfFmt(K.w),true,false,1);}
  else{gfClockPlate(ctx,x,y,w,h,B_.name.toLocaleUpperCase('tr-TR')+' · SAAT',gfFmt(bs),false,q<1&&bon<=0,1);
    gfClockPlate(ctx,x,y+h+gap,w,h,W_.name.toLocaleUpperCase('tr-TR')+' · SAAT',gfFmt(K.w),true,false,1);}
  if(bon>0){const s=eback(clamp((t-land-0.9)/0.45,0,1));ctx.save();if(V)ctx.translate(vx+vw-96,vy+vh/2);else ctx.translate(x+w-96,y+h/2);ctx.scale(Math.max(0.01,s),Math.max(0.01,s));
    ctx.fillStyle='#f2b63c';rr(ctx,-74,-30,148,60,30);ctx.fill();ctx.fillStyle='#0d1428';ctx.font=`900 32px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+50:00',0,2);ctx.restore();}
  ctx.restore();}
// Saatli bölüm: sol altta iki küçük saat; değerler kayıttaki [%clk], her hamlenin inişinde güncellenir.
function gfClockStrip(ctx,W,H,t,C,al){const a=al!==undefined?al:win(t,C.T+GF_CARD_END+0.2,C.end+0.3,.4,.4);if(a<=0)return;const W_=GFM.white,B_=GFM.black;
  let cw=null,cb=null;for(const p of GFV.plies){const m=GFV.gameT[p.ply];if(!m||p.clk===undefined||t<m.t+m.d)continue;if(p.c==='w')cw=p.clk;else cb=p.clk;}
  if(cw===null||cb===null)return;const x=GF_COLX,y=H-150,w=330,h=96;
  // 40. hamle bonusu: kayıttaki değer bonustan önce; "elli dakika ekleniyor" cümlesinde (L.bonus) iki saate de eklenir
  const bL=GFV.lines.find(L=>L.bonus),K=GFM.clock;let hotB=cb<300;
  if(bL&&K&&t>bL.t0+0.3){const q=eout(clamp((t-bL.t0-0.3)/0.9,0,1));const lb=GFV.plies.filter(p=>p.c==='b'&&p.clk!==undefined&&GFV.gameT[p.ply]&&t>=GFV.gameT[p.ply].t+GFV.gameT[p.ply].d).pop();
    if(lb&&lb.ply===K.move){cb+=K.bonus*q;hotB=false;}}
  gfClockPlate(ctx,x,y,w,h,W_.name.toLocaleUpperCase('tr-TR'),gfFmt(cw),true,false,a);gfClockPlate(ctx,x+w+18,y,w,h,B_.name.toLocaleUpperCase('tr-TR'),gfFmt(cb),false,hotB,a);}
