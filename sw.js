const C='lg-v8',A='lg-audio';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
// Install: bypass the browser's HTTP cache so a new version never saves an old copy.
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
// Audio packs live in their own cache, so they survive app updates.
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==A).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const url=new URL(q.url);
// Audio packs: the file name changes whenever the audio does, so a saved copy is always right.
const m=url.pathname.match(/\/(gu|fr)\/a\/([a-z]+)\.[0-9a-f]+\.json$/);
if(m){e.respondWith(caches.open(A).then(async c=>{const hit=await c.match(q);if(hit)return hit;
const r=await fetch(q);if(r.ok){const old=(await c.keys()).filter(k=>{const p=new URL(k.url).pathname;return p.includes(`/${m[1]}/a/${m[2]}.`)&&p!==url.pathname});
await Promise.all(old.map(k=>c.delete(k)));await c.put(q,r.clone())}return r}));return}
const page=q.mode==='navigate'||url.pathname.endsWith('.html')||url.pathname.endsWith('/')||url.pathname.endsWith('.webmanifest');
e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(q,{ignoreSearch:true});
const net=fetch(q.mode==='navigate'?q.url:q,{cache:'no-cache'}).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(q,r.clone());return r});net.catch(()=>{});
// The page itself: newest version when online, saved copy when offline.
if(page)return net.catch(()=>hit||c.match('index.html'));
// Icons, fonts: saved copy straight away, refreshed in the background.
return hit||net.catch(()=>hit)}))});
