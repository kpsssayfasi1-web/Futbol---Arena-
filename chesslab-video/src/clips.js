// ============================================================================
// clips.js — video klipleri. Onaylı örnekler: CLIPS.dam (Damiano matı, bölüm 1)
// ve CLIPS.lolli (Damiano'dan tarama geçişi + Lolli matı, bölüm 2).
// Not: mateFx (kırmızı ışıklı) ESKİDİR, kullanılmıyor; mat efekti kingFx6 içindedir.
// ============================================================================
function norm2(v){const l=Math.hypot(v[0],v[1]);return [v[0]/l,v[1]/l];}
const DAMIANO=['wKc1','wQe2','wRh1','wRd1','wPa2','wPb2','wPc2','wPe4','wPg6','wBd3',
 'bKg8','bRf8','bRa8','bQb6','bNc6','bBd7','bPa7','bPb7','bPd6','bPe5','bPf7','bPg7'];
const LOLLI=['wKg1','wQd2','wRf1','wRa1','wPa2','wPb2','wPc3','wPf6','wPg2','wPh2','wBc4',
 'bKg8','bRe8','bRa8','bQb6','bNc6','bBd7','bPa7','bPb7','bPd6','bPf7','bPg6','bPh7'];
function damiano4(){const s=new Scene(DAMIANO);
  s.move(4.6,0.95,'h1','h8',{arc:.5}).move(6.55,0.6,'g8','h8',{arc:.42}).move(8.35,0.8,'e2','h5',{arc:.5}).move(10.05,0.55,'h8','g8',{arc:.42}).move(12.6,0.85,'h5','h7',{arc:.55});
  s.slump.push({t0:14.25,sq:'g8',dir:norm2([0.35,-1])});
  s.trem.push({t0:5.55,t1:6.3,sq:'g8',a:.026},{t0:9.15,t1:9.9,sq:'h8',a:.026},{t0:13.45,t1:14.2,sq:'g8',a:.04});return s.build();}
function mateFx(st,t,mt,ksq,esc,strength=0.4){if(t<mt)return;const e=Math.min(1,(t-mt)/0.4);const [x,z]=SQ(ksq);st.spot={x,z,r:1.55,i:0.55*e,c:[1,.22,.16],dim:strength*e};
  esc.forEach((sq,k)=>{const q=t-mt-0.35-k*0.15;if(q>0&&q<2.2){const a=q<0.12?q/0.12*1.6:lerp(1.6,0.55,clamp((q-0.12)/0.5,0,1));const [x,z]=SQ(sq);st.hl.push({x,z,a:a*Math.min(1,(2.2-q)/0.3),c:[1,.2,.16]});}});
}
const CLIPS={};
// ================= DAMIANO (sound C, mate banner V1) =================
const D_CHECKS=[{t0:5.55,t1:6.6},{t0:9.15,t1:10.1}],D_MATE=13.45;
const D_NARR=[{t0:.3,t1:2.55,s:"Şah g8'de, kendi taşları arasında sıkışmış.",hi:[0,1]},{t0:2.65,t1:4.35,s:"İlk hamle çok cesur: kale h8'e!",hi:[4,5]},
  {t0:4.6,t1:6.45,s:"Şah! Kale kendini feda ediyor.",hi:[0,1],mood:'red'},{t0:6.55,t1:8.2,s:"Siyahın başka şansı yok, kaleyi alıyor.",hi:[4,5]},
  {t0:8.3,t1:10.0,s:"Vezir h5'e geliyor: yine şah!",hi:[0,1,4],mood:'red'},{t0:10.05,t1:11.45,s:"Tek kaçış karesi: g8.",hi:[3]},
  {t0:11.5,t1:13.4,s:"g6'daki piyon h7'yi koruyor... vezir h7'ye!",hi:[0,2,6]},{t0:13.5,t1:14.5,s:"Şah mat!",hi:[0,1],mood:'red'}];
CLIPS.dam={dur:19.2,init(){this.S=damiano4();},render(t,R,ctx,W,H){const S=this.S;
  const st={pieces:S.state(t),hl:[],rings:[],pts:[],fx:[]};
  beam7(st.fx,'h1','h8',t,2.8,4.3,COL.gold,0.14);beam7(st.fx,'e2','h5',t,7.25,8.0,COL.gold,0.14);beam7(st.fx,'g6','h7',t,11.5,13.3,COL.green,0.12);
  beam7(st.fx,'h8','g8',t,5.6,6.5);beam7(st.fx,'h5','h8',t,9.2,10.0);beam7(st.fx,'h7','g8',t,13.5,19.2);
  if(t>10.1&&t<11.4){const [x,z]=SQ('g8');st.hl.push({x,z,a:0.55*win(t,10.1,11.4),c:COL.green});}
  moveFx7(S,t,st);kingFx6(t,st,[{t0:5.55,t1:6.55,sq:'g8'},{t0:9.15,t1:10.05,sq:'h8'}],null,D_MATE,'g8',['h8','f8','f7','g7']);
  const K=[{t:0,az:-.3,el:.42,dist:9.8,tgt:[2.0,0.9,-2.6],fov:30},{t:2.6,az:-.08,el:.8,dist:16.5,tgt:[0.2,1.3,0.4],fov:30},{t:4.2,az:-.02,el:.7,dist:14.5,tgt:[1.6,1.3,0.2],fov:30},
    {t:5.8,az:.22,el:.42,dist:10.2,tgt:[2.8,1.25,-2.4],fov:30},{t:7.4,az:.2,el:.46,dist:10.6,tgt:[2.6,1.2,-2.2],fov:30},{t:8.7,az:.06,el:.6,dist:12.5,tgt:[2.0,1.3,-0.6],fov:30},
    {t:10.5,az:.36,el:.4,dist:9.4,tgt:[2.9,1.25,-2.7],fov:30},{t:12.3,az:.3,el:.45,dist:9.2,tgt:[2.6,1.2,-2.5],fov:30},{t:13.4,az:.2,el:.6,dist:12,tgt:[2.4,1.25,-2.2],fov:30},{t:19.2,az:.34,el:.56,dist:12.8,tgt:[2.3,1.35,-2.2],fov:30}];
  const cam=shake(camAt(K,t),t,[{t:5.55,a:.03},{t:7.15,a:.03},{t:D_MATE,a:.09}]);const VP=R.render(st,cam,THEMES.A);
  ctx.drawImage(R.gl.canvas,0,0);vignette(ctx,W,H,.6);brand(ctx,'01 / 07  ·  DAMİANO MATI');
  evalBar(ctx,t,[{t:0,v:9,l:'M3'},{t:5.55,v:9.3,l:'M2'},{t:9.15,v:9.6,l:'M1'},{t:13.45,v:100,l:'1-0'}],34,200,620);
  pieceBadges(ctx,VP,W,H,t,[{sq:'h8',type:'brilliant',t0:5.55,t1:6.2,h:0.95},{sq:'h8',type:'best',t0:7.15,t1:8.0,h:1.5},{sq:'h5',type:'great',t0:9.15,t1:9.9,h:1.3},{sq:'g8',type:'best',t0:10.6,t1:12.2,h:1.5},{sq:'h7',type:'best',t0:13.45,t1:30,h:1.3}]);
  narrate(ctx,W,t,D_NARR);moveList3(ctx,t,[{t:5.55,n:'1.',m:'Kh8+',c:'w',badge:'brilliant'},{t:7.15,n:'',m:'Şxh8',c:'b',badge:'best'},{t:9.15,n:'2.',m:'Vh5+',c:'w',badge:'great'},{t:10.6,n:'',m:'Şg8',c:'b',badge:'best'},{t:13.45,n:'3.',m:'Vh7#',c:'w',mate:1,badge:'best'}]);
  matBanner(ctx,W,H,t,14.6,18.3,'ŞAH MAT','DAMİANO MATI  ·  BÖLÜM 1 / 7');
  ctx.fillStyle='rgba(0,0,0,'+(1-clamp(t/0.4,0,1))+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(0,0,0,'+clamp((t-18.7)/0.5,0,1)+')';ctx.fillRect(0,0,W,H);}};

// ================= LOLLI with chapter transition =================
const SW0=1.4,SW1=3.7;const swZ=t=>lerp(-4.9,4.9,eio(clamp((t-SW0)/(SW1-SW0),0,1)));
function swTime(z){let lo=SW0,hi=SW1;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(swZ(m)<z)lo=m;else hi=m;}return (lo+hi)/2;}
const L_MATE=15.9;
CLIPS.lolli={dur:20.6,init(){this.T1=19.2;this.S1=damiano4();const fin=this.S1.state(this.T1);fin.forEach(o=>{this.S1.pieces[o.id].sinkT=this.T1+swTime(o.z)-0.15;});
  const s2=new Scene(LOLLI);s2.pieces.forEach(p=>{p.riseT=swTime(p.z0)+0.08;});
  s2.move(7.8,0.75,'b6','b2',{arc:.5}).move(11.3,0.9,'d2','h6',{arc:.5}).move(13.4,0.6,'b2','a1',{arc:.45}).move(15.2,0.7,'h6','g7',{arc:.55});
  s2.slump.push({t0:L_MATE+0.8,sq:'g8',dir:norm2([0.35,-1])});
  s2.trem.push({t0:L_MATE,t1:L_MATE+0.75,sq:'g8',a:.04});this.S2=s2.build();},
 render(t,R,ctx,W,H){const S2=this.S2;
  const p1=this.S1.state(this.T1+t).filter(p=>p.visible!==false);const st={pieces:p1.concat(S2.state(t)),hl:[],rings:[],pts:[],fx:[]};
  if(t<SW0+0.3){kingFx6(this.T1+t,st,[],null,D_MATE,'g8',[]);}
  const sz=swZ(t);const sa=t<SW0?0:t>SW1?Math.max(0,1-(t-SW1)/0.3):Math.min(1,(t-SW0)/0.2);st.sweep={z:t<SW0?-100:(t>SW1?100:sz),a:sa,theme:THEMES.B};
  // explanation beams + threatened pieces
  beam7(st.fx,'b6','b2',t,6.3,7.75);threatTint(st,t,'b2',6.3,8.4,S2);
  beam7(st.fx,'d2','h6',t,10.3,11.25,COL.gold,0.14);
  beam7(st.fx,'h6','g7',t,12.35,15.15);beam7(st.fx,'f6','g7',t,12.6,15.15,COL.green,0.12);
  if(t>12.35&&t<15.2){const [x,z]=SQ('g7');st.hl.push({x,z,a:0.6*win(t,12.35,15.2),c:MRED});}
  beam7(st.fx,'b2','a1',t,12.9,13.35);threatTint(st,t,'a1',12.9,13.95,S2);
  beam7(st.fx,'g7','g8',t,L_MATE+0.05,30);
  moveFx7(S2,t,st);kingFx6(t,st,[],null,t>8?L_MATE:null,'g8',['h8','f8']);
  const K=[{t:0,az:.34,el:.56,dist:12.8,tgt:[2.3,1.35,-2.2],fov:30},{t:1.35,az:0,el:.98,dist:17.5,tgt:[-3.0,0,0.9],fov:30},{t:5.0,az:-.04,el:.96,dist:17.2,tgt:[-2.8,0,0.9],fov:30},
    {t:6.8,az:-.2,el:.58,dist:12.5,tgt:[-1.6,1.2,0.6],fov:30},{t:8.9,az:-.14,el:.6,dist:12.8,tgt:[-1.4,1.2,0.6],fov:30},{t:10.4,az:.02,el:.72,dist:15.5,tgt:[0.8,1.3,0.2],fov:30},
    {t:12.4,az:.2,el:.5,dist:11.5,tgt:[2.2,1.25,-1.6],fov:30},{t:13.3,az:-.02,el:.76,dist:16.5,tgt:[0.2,1.3,0.4],fov:30},{t:14.4,az:-.02,el:.76,dist:16.5,tgt:[0.2,1.3,0.4],fov:30},
    {t:15.6,az:.4,el:.55,dist:9.8,tgt:[2.5,1.2,-2.4],fov:30},{t:16.6,az:.45,el:.72,dist:12,tgt:[2.3,1.25,-2.3],fov:30},{t:20.6,az:.55,el:.7,dist:12.8,tgt:[2.2,1.35,-2.2],fov:30}];
  const cam=shake(camAt(K,t),t,[{t:8.55,a:.03},{t:14.0,a:.03},{t:L_MATE,a:.09}]);const VP=R.render(st,cam,THEMES.A);
  ctx.drawImage(R.gl.canvas,0,0);vignette(ctx,W,H,.6);brand(ctx,t<2.6?'01 / 07  ·  DAMİANO MATI':'02 / 07  ·  LOLLİ MATI');
  const ca=win(t,1.5,6.0,.3,.5);if(ca>0){ctx.save();const g=ctx.createLinearGradient(0,0,W*0.6,0);g.addColorStop(0,`rgba(6,10,22,${0.85*ca})`);g.addColorStop(1,'rgba(6,10,22,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const q=clamp((t-1.5)/0.8,0,1),e=eout(q);ctx.globalAlpha=ca;ctx.textBaseline='alphabetic';
    ctx.font=`900 300px ${FONT}`;ctx.lineWidth=4;ctx.strokeStyle='#f2b63c';ctx.strokeText('02',150-(1-e)*80,560);ctx.fillStyle='rgba(242,182,60,0.12)';ctx.fillText('02',150-(1-e)*80,560);
    const q2=eout(clamp((t-1.85)/0.7,0,1));ctx.font=`900 96px ${FONT}`;ctx.fillStyle='#fff';ctx.globalAlpha=ca*q2;ctx.fillText('LOLLİ MATI',160+(1-q2)*60,690);
    const lw=lerp(0,560,eout(clamp((t-2.1)/0.7,0,1)));ctx.fillStyle='#f2b63c';ctx.fillRect(162,722,lw,5);
    const q3=clamp((t-2.4)/0.5,0,1);ctx.globalAlpha=ca*q3;ctx.font=`700 36px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.8)';ctx.fillText('Piyon + Vezir  ·  Hedef: g7',162,785);
    for(let i=0;i<7;i++){const on=i<2;const qa=clamp((t-2.5-i*0.06)/0.3,0,1);ctx.globalAlpha=ca*qa;ctx.beginPath();ctx.arc(180+i*42,852,on?11:8,0,7);ctx.fillStyle=on?'#f2b63c':'rgba(255,255,255,0.3)';ctx.fill();}
    ctx.globalAlpha=ca*q3;ctx.font=`700 22px ${FONT}`;ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillText('BÖLÜM 2 / 7',480,860);ctx.restore();}
  const eva=clamp((t-5.6)/0.4,0,1);if(eva>0){ctx.save();ctx.globalAlpha=eva;evalBar(ctx,t,[{t:0,v:0.4,l:'+0.4'},{t:8.55,v:7.9,l:'+7.9'},{t:12.2,v:9.6,l:'+9.6'},{t:14.0,v:9.9,l:'M1'},{t:L_MATE,v:100,l:'1-0'}],34,200,620);ctx.restore();}
  pieceBadges(ctx,VP,W,H,t,[{sq:'b2',type:'blunder',t0:8.55,t1:11.0,h:1.3},{sq:'h6',type:'great',t0:12.2,t1:13.1,h:1.3},{sq:'a1',type:'blunder',t0:14.0,t1:14.9,h:1.3},{sq:'g7',type:'best',t0:L_MATE,t1:30,h:1.3}]);
  narrate(ctx,W,t,[{t0:1.5,t1:3.4,s:"Sıradaki desen: Lolli matı.",hi:[2,3]},{t0:6.2,t1:7.7,s:"Siyahın gözü b2'deki piyonda.",hi:[2]},{t0:7.8,t1:10.2,s:"Piyonu aldı ama bu büyük bir hata!",hi:[4,5,6],mood:'red'},
    {t0:10.25,t1:11.3,s:"Çünkü vezir h6'ya geliyor!",hi:[1,2]},{t0:11.35,t1:13.3,s:"Tehdit: g7'de mat. f6 piyonu koruyor.",hi:[0,1,3]},{t0:13.35,t1:15.1,s:"Siyah kaleyi de alıyor... çok geç.",hi:[5,6],mood:'red'},
    {t0:15.2,t1:16.3,s:"Vezir g7'ye!",hi:[0,1]},{t0:16.35,t1:17.2,s:"Şah mat!",hi:[0,1],mood:'red'}]);
  if(t>7.5)moveList3(ctx,t,[{t:8.55,n:'',m:'... Vxb2',c:'b',badge:'blunder'},{t:12.2,n:'',m:'Vh6',c:'w',badge:'great'},{t:14.0,n:'',m:'... Vxa1',c:'b',badge:'blunder'},{t:L_MATE,n:'',m:'Vg7#',c:'w',mate:1,badge:'best'}]);
  matBanner(ctx,W,H,t,17.05,19.9,'ŞAH MAT','LOLLİ MATI  ·  BÖLÜM 2 / 7');
  ctx.fillStyle='rgba(0,0,0,'+(1-clamp(t/0.3,0,1))+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(0,0,0,'+clamp((t-20.1)/0.5,0,1)+')';ctx.fillRect(0,0,W,H);}};

// ===== SFX: each landing gets exactly ONE "thud C" (locked sound). No other sound effects. =====
function sfxFromScene(S,mateT){return S.moves.map(m=>{const land=+(m.t+m.d).toFixed(3);const [x]=SQ(m.to);
  return {t:land,v:1.0,heavy:(mateT&&Math.abs(land-mateT)<0.01)?0.8:(m.cap!==undefined?0.6:0),pan:+(x/5).toFixed(2)};});}
CLIPS.dam.sfx=function(){return sfxFromScene(this.S,D_MATE);};
CLIPS.lolli.sfx=function(){return sfxFromScene(this.S2,L_MATE);};
