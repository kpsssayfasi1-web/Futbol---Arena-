// Kazanma şeridinin doluluğu yazan yüzdeyle aynı mı? node test/test_serit.cjs
const fs=require('fs'),path=require('path'),assert=require('assert'),kod=fs.readFileSync(path.join(__dirname,'../katman.html'),'utf8'),sus=fs.readFileSync(path.join(__dirname,'../sus.py'),'utf8');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),al=r=>kod.match(r)[0],[KUTU,ARALIK]=al(/const KUTU=.*?;/).match(/[\d.]+/g).map(Number),kesim=new Function('clamp','KUTU','ARALIK',al(/function kesim\(v\)\{.*?\}(?=\s)/)+';return kesim')(clamp,KUTU,ARALIK);
const [K,A]=sus.match(/KUTU, ADIM_Y = ([\d.]+), ([\d.]+)/).slice(1).map(Number);assert(Math.abs(A*100-ARALIK)<1e-6&&Math.abs((K+0.036)*100-KUTU)<0.11,'katman ile sus.py ölçüsü ayrı');
// kesimin altında kalan kutu alanı / bütün kutu alanı = yüzde
for(let v=0;v<=100;v+=0.5){const y=kesim(v);let dolu=0;for(let i=0;i<10;i++){const alt=(i-4.5)*ARALIK-KUTU/2;dolu+=clamp(y-alt,0,KUTU)}assert(Math.abs(dolu/(10*KUTU)*100-v)<1e-6,`%${v}: ${dolu/(10*KUTU)*100}`)}
console.log('OK');
