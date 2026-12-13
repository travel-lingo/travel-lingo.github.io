const C='lg-v6';
const FILES=['./','index.html','gu/audio.json','fr/audio.json','manifest.webmanifest','icon-192.png','icon-512.png'];
// Install: bypass the browser's HTTP cache so a new version never saves an old copy.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const url=new URL(q.url);
const page=q.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname.endsWith('/')||url.pathname.endsWith('.webmanifest');
e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(q,{ignoreSearch:true});
const net=fetch(q.mode==='navigate'?q.url:q,{cache:'no-cache'}).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(q,r.clone());return r});net.catch(()=>{});
// The page itself: newest version when online, saved copy when offline.
if(page)return net.catch(()=>hit||c.match('index.html'));
// Audio, icons, fonts: saved copy straight away, refreshed in the background.
return hit||net.catch(()=>hit)}))});
