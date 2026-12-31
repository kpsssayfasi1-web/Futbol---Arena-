// Önce telefondaki kopya, yoksa internet
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||e.request.cache==='no-store'||u.pathname.endsWith('/liste.json'))return;
  const k=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open('sozluk').then(c=>c.match(k,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
