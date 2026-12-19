// Chess Lab video renderer
// Kullanım:
//   node render/run.js <klip>                 -> out/<klip>.mp4 (görüntü + ses)
//   node render/run.js <klip> --stills 2,5.5  -> out/still_<klip>_<t>.jpg (kontrol kareleri)
//   --engine old                              -> eski WebGL2 motoru (varsayılan three.js)
// Klip adları src/clips.js içindeki CLIPS anahtarlarıdır (dam, lolli, ...).
const path=require('path'),fs=require('fs'),{spawn,spawnSync}=require('child_process');
let chromium;try{({chromium}=require('playwright'));}catch(e){({chromium}=require('/opt/npm-tools/node_modules/playwright'));}
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'out');fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const [clipName,flag,arg]=process.argv.slice(2);if(!clipName){console.log('Kullanım: node render/run.js <klip> [--stills t1,t2]');process.exit(1);}
 const args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files'];
 const opt={args};if(process.env.CHROME_PATH)opt.executablePath=process.env.CHROME_PATH;
 const b=await chromium.launch(opt);const p=await b.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>console.log('HATA:',e.message));
 await p.goto('file://'+path.join(ROOT,'render','page.html')+(process.argv.includes('--engine')&&process.argv[process.argv.indexOf('--engine')+1]==='old'?'?engine=old':''));
 const dur=await p.evaluate(n=>setup(n),clipName);
 if(flag==='--stills'){for(const t of arg.split(',').map(Number)){const d=await p.evaluate(t=>frame(t),t);const f=path.join(OUT,`still_${clipName}_${t}.jpg`);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log('kare',f);}await b.close();return;}
 const fps=30,n=Math.round(dur*fps),vid=path.join(OUT,`${clipName}.video.tmp.mp4`);
 const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',vid]);
 const s=Date.now();for(let i=0;i<n;i++){const d=await p.evaluate(t=>frame(t),i/fps);const buf=Buffer.from(d.split(',')[1],'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(i%60===0)console.log(`${clipName} ${i}/${n} kare, ${((Date.now()-s)/1000).toFixed(0)} sn`);}
 ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code!==0){console.log('ffmpeg hata',code);process.exit(1);}
 // ses: her inişte tek tok ses (C)
 const ev=await p.evaluate(()=>sfx());await b.close();
 const evf=path.join(OUT,`${clipName}.sfx.json`),wav=path.join(OUT,`${clipName}.wav`);fs.writeFileSync(evf,JSON.stringify({dur,events:ev},null,1));
 const py=spawnSync('python3',[path.join(ROOT,'audio','sfx.py'),evf,wav],{stdio:'inherit'});if(py.status!==0){console.log('ses üretilemedi');process.exit(1);}
 const fin=path.join(OUT,`${clipName}.mp4`);
 const mx=spawnSync('ffmpeg',['-y','-v','error','-i',vid,'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest',fin],{stdio:'inherit'});
 if(mx.status===0){fs.unlinkSync(vid);console.log('HAZIR:',fin);}
})();
