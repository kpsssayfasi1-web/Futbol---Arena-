// Kâğıt taş dokuları: cburnett SVG'leri kâğıt renklerine boyanır, saydam PNG olur
const {chromium}=require('playwright');const fs=require('fs');
const P=process.env.CHESSLAB.replace(/\/$/,'')+'/chess-shorts/assets/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:640,height:640}});
for(const c of 'wb')for(const t of 'PNBRQK'){let s=fs.readFileSync(P+`pieces/cburnett/${c}${t}.svg`,'utf8');
 s=c=='w'?s.replace(/#fff(?![0-9a-f])/gi,'#F8E9C8').replace(/#000/g,'#2B2A4C'):s.replace(/#000/g,'#262a55').replace(/#fff(?![0-9a-f])|#ececec/gi,'#F2C879');
 if(c=='b')s=s.replace('<svg ','<svg fill="#262a55" ');s=s.replace(/width="45" height="45"/,'width="560" height="560"');
 await p.setContent(`<body style="margin:0;background:transparent"><div style="padding:40px">${s}</div>`);await p.screenshot({path:`B/tex/${c}${t}.png`,omitBackground:true});}
const face=(f,n,w)=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${fs.readFileSync(P+'fonts/'+f).toString('base64')});${w}}`;
const F=face('playfair-display-latin-900-normal.woff2','PF','unicode-range:U+0-FF')+face('playfair-display-latin-ext-900-normal.woff2','PF','unicode-range:U+100-24F');
await p.setViewportSize({width:960,height:1880});
await p.setContent(`<style>${F}body{margin:0;width:960px;height:1880px;background:#8f1f24;font-family:PF;color:#f3c766;text-align:center;position:relative}
.f{position:absolute;inset:50px;border:9px solid #f3c766;border-radius:26px}.g{position:absolute;inset:76px;border:3px solid #f3c766;border-radius:16px}</style><div class=f></div><div class=g></div>
<div style="padding-top:240px;font-size:136px;line-height:1.12">GEÇERKEN<br>ALARAK<br><span style="font-size:250px">MAT</span></div>
<svg style="margin-top:90px" width="560" height="560" viewBox="0 0 45 45"><path fill="#f3c766" d="M22.5 9a4 4 0 0 0-3.22 6.38 6.48 6.48 0 0 0-.87 10.65c-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47a6.46 6.46 0 0 0-.87-10.65A4.01 4.01 0 0 0 22.5 9"/></svg>
<div style="font-size:70px;letter-spacing:14px;margin-top:40px">CHESSLAB</div>`);await p.waitForTimeout(400);await p.screenshot({path:'B/tex/kapak.png'});
await p.setViewportSize({width:1500,height:420});await p.setContent(`<style>${F}body{margin:0;background:transparent;font:900 300px PF;text-align:center;color:#c3272b;line-height:400px;white-space:nowrap}</style>ŞAH MAT`);await p.waitForTimeout(300);await p.screenshot({path:'B/tex/sahmat.png',omitBackground:true});
await b.close()})()
