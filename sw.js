// 앱 파일을 고치면 버전을 올린다
const PRE='galimgil-',V=PRE+'v2',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
// 같은 주소를 쓰는 다른 앱의 캐시는 건드리지 않는다
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.href.startsWith(self.registration.scope),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=='GET'||!(own||font))return;
  const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return r});
  e.respondWith(font?caches.open(V).then(c=>c.match(e.request)).then(r=>r||net()):net().catch(()=>caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||Response.error())));
});
