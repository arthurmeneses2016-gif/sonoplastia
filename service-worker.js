const CACHE_NAME='central-iasd-shell-v5';
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/sonoplastia-20261204.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(u.origin!==self.location.origin||r.method!=='GET')return;
if(r.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname==='/sonoplastia/'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE_NAME).then(c=>c.put(r,cp));return res;}).catch(()=>caches.match(r).then(c=>c||caches.match('./index.html'))));return;}
e.respondWith(caches.match(r).then(c=>c||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE_NAME).then(c=>c.put(r,cp));}return res;})));});