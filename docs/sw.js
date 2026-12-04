const prefix='parkpoint-studio:'+self.registration.scope+':';
const cache=prefix+'b33093bf04b5';
const files=["./","./index.html","./manifest.webmanifest","./parkpoint.png","./icon-192.png","./icon-512.png","./assets/index-BAK4bIab.js","./assets/index-DNw0Ebxq.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request))||fetch(e.request).catch(()=>e.request.mode==='navigate'?c.match('./index.html'):Response.error())))});
