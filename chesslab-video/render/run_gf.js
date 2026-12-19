// Uzun video için parça render'ı (görüntü, sessiz). Ses ve birleştirme: tools/finish_gf.py
// Kullanım:
//   node render/run_gf.js --stills 3,40.5           -> out/still_gf_<t>.jpg
//   node render/run_gf.js --range 0,120 [--fps 30]  -> out/gf_part_0000-0120.mp4
//   node render/run_gf.js --sfx                     -> out/gf.sfx.json
// Shorts (dikey 1080x1920): --vertical --data gfs_data.js --name gfs
// Motor: varsayılan three.js (src/engine3.js); eski WebGL2 motoru için --engine old (src/engine.js)
const path=require('path'),fs=require('fs'),{spawn}=require('child_process');
let chromium;try{({chromium}=require('playwright'));}catch(e){({chromium}=require('/opt/npm-tools/node_modules/playwright'));}
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'out');fs.mkdirSync(OUT,{recursive:true});
const arg=(k)=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:null;};
const VERT=process.argv.includes('--vertical');const VW=VERT?1080:1920,VH=VERT?1920:1080;
const DATA=arg('--data')||'gf_data.js';const PFX=arg('--name')||'gf';
(async()=>{
 const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'];
 const opt={args};if(process.env.CHROME_PATH)opt.executablePath=process.env.CHROME_PATH;
 const b=await chromium.launch(opt);const p=await b.newPage({viewport:{width:VW,height:VH}});
 p.on('pageerror',e=>{console.log('HATA:',e.message);process.exitCode=1;});p.on('console',m=>{if(m.type()==='error')console.log('KONSOL:',m.text());});
 await p.goto('file://'+path.join(ROOT,'render','page.html')+`?w=${VW}&h=${VH}&data=${DATA}${arg('--engine')?'&engine='+arg('--engine'):''}`);
 const dur=await p.evaluate(()=>setup('gf'));console.log('süre',dur.toFixed(1),'sn');
 if(process.argv.includes('--sfx')){const ev=await p.evaluate(()=>sfx());fs.writeFileSync(path.join(OUT,PFX+'.sfx.json'),JSON.stringify({dur,events:ev},null,1));console.log('ses olayları',ev.length);await b.close();return;}
 const st=arg('--stills');if(st){for(const t of st.split(',').map(Number)){const d=await p.evaluate(t=>frame(t),t);const f=path.join(OUT,`still_${PFX}_${t}.jpg`);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log('kare',f);}await b.close();return;}
 const [a,z]=(arg('--range')||`0,${dur}`).split(',').map(Number);const fps=+(arg('--fps')||30);
 const f0=Math.round(a*fps),f1=Math.min(Math.round(z*fps),Math.round(dur*fps));
 const name=`${PFX}_part_${String(Math.round(a)).padStart(4,'0')}-${String(Math.round(z)).padStart(4,'0')}.mp4`,vid=path.join(OUT,name);
 const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',vid]);
 const s=Date.now();for(let i=f0;i<f1;i++){const d=await p.evaluate(t=>frame(t),i/fps);const buf=Buffer.from(d.split(',')[1],'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
   if((i-f0)%150===0)console.log(`${name} ${i-f0}/${f1-f0} kare, ${((Date.now()-s)/1000).toFixed(0)} sn`);}
 ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));await b.close();if(code!==0){console.log('ffmpeg hata',code);process.exit(1);}console.log('HAZIR:',vid);
})();
