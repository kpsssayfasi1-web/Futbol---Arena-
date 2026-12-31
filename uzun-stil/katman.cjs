// node katman.cjs [t1,t2…]: yazı katmanını cikti/yazi/<kare>.png olarak yazar (cikti/veri.json: birlestir.py --veri)
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{const V=JSON.parse(fs.readFileSync(__dirname+'/cikti/veri.json')),d=__dirname+'/cikti/yazi';fs.mkdirSync(d,{recursive:true});const L=process.argv[2]?process.argv[2].split(',').map(x=>Math.round(x*V.fps)):Array.from({length:V.kare},(_,i)=>i);let s=0;
const TUR={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ttf':'font/ttf'};
await Promise.all([0,1,2].slice(0,Math.min(3,L.length)).map(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error('HATA',e.message);process.exitCode=1});
await p.route('http://yerel.test/**',r=>{const f=path.join(__dirname,decodeURIComponent(new URL(r.request().url()).pathname));if(!f.startsWith(__dirname)||!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({status:200,contentType:TUR[path.extname(f)],body:fs.readFileSync(f)})});
await p.goto('http://yerel.test/katman.html');await p.evaluate(v=>kur(v),V);while(s<L.length){const f=L[s++];fs.writeFileSync(`${d}/${String(f).padStart(5,'0')}.png`,Buffer.from(await p.evaluate(t=>kare(t),f/V.fps),'base64'));}await b.close()}));console.log(L.length,'katman')})().catch(e=>{console.error(e);process.exit(1)});
