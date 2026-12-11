// saves the app on the phone so it opens without wifi. Change the version when the app changes; pictures stay in their own drawer.
const C='vision-board-v1',P='vision-board-pics-v1',PICS=173;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('vision-board-')&&k!==C&&k!==P).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// the page asks for this a few seconds after it opens: every picture, a few at a time
let busy=false;
self.addEventListener('message',e=>{if(e.data!=='pics'||busy)return;busy=true;e.waitUntil((async()=>{const c=await caches.open(P),l=[];for(let i=0;i<PICS;i++){const n=String(i).padStart(3,'0');l.push('./t/'+n+'.webp','./p/'+n+'.webp')}
  l.sort((a,b)=>(a[2]==='t'?0:1)-(b[2]==='t'?0:1));
  for(let i=0;i<l.length;i+=6)await Promise.all(l.slice(i,i+6).map(async u=>{try{if(!(await c.match(u)))await c.add(u)}catch(x){}}));busy=false})())});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./',cp))}return r}).catch(()=>caches.match('./')));return}
  if(u.origin===location.origin&&/\/[pt]\/\d+\.webp$/.test(u.pathname)){e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(P).then(c=>c.put(e.request,cp))}return r})));return}
  if(u.origin===location.origin||u.host.endsWith('fonts.googleapis.com')||u.host.endsWith('fonts.gstatic.com')){
    e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);return hit||net}));
  }
});
