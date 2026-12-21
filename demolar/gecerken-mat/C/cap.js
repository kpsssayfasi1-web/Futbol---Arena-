// node cap.js out w h fps k/n | t1,t2,..
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const [,,out,w,h,fps,sel]=process.argv;const CL=process.env.CHESSLAB.replace(/\/$/,'');const DUR=23.6;
const map={'/nm/':CL+'/chess-shorts/node_modules/','/glb/':CL+'/chess-shorts/assets/long3d/','/fonts/':CL+'/chess-shorts/assets/fonts/','/C/':__dirname+'/'};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const k=Object.keys(map).find(k=>u.startsWith(k));const f=k&&path.join(map[k],path.normalize(u.slice(k.length)));if(!f||!fs.existsSync(f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':f.endsWith('js')?'text/javascript':f.endsWith('html')?'text/html':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('console',m=>{if(m.type()=='error'||/ERROR/.test(m.text()))console.log('SAYFA',m.text().slice(0,900))});
await p.goto(`http://127.0.0.1:${srv.address().port}/C/index.html?w=${w}&h=${h}`);await p.waitForFunction('window.ready||window.err',null,{timeout:90000});const e=await p.evaluate('window.err');if(e){console.log(e);process.exit(1)}
const N=Math.round(DUR*fps);let fr;if(sel.includes('/')){const[k,n]=sel.split('/').map(Number);fr=[...Array(N).keys()].filter(f=>f%n==k)}else fr=sel.split(',').map(x=>Math.round(x*fps));
for(const f of fr){const o=`${out}/${String(f).padStart(5,'0')}.jpg`;if(fs.existsSync(o))continue;const t0=Date.now();const d=await p.evaluate(t=>{frame(t);return document.querySelector('canvas').toDataURL('image/jpeg',.96)},f/fps);fs.writeFileSync(o+'.t',Buffer.from(d.split(',')[1],'base64'));fs.renameSync(o+'.t',o);if(fr.length<30||f%50==0)console.log('KARE',f,Date.now()-t0)}
await b.close();srv.close()})()
