import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const directory = new URL('../docs/', import.meta.url);
const assets = await readdir(new URL('assets/', directory));
const files = ['./','./index.html','./manifest.webmanifest','./parkpoint.png','./icon-192.png','./icon-512.png',...assets.map(file=>'./assets/'+file)];
const digest=createHash('sha256');
for (const path of files.slice(1)) digest.update(await readFile(new URL(path,directory)));
const version=digest.digest('hex').slice(0,12);
const program=`const prefix='parkpoint-studio:'+self.registration.scope+':';
const cache=prefix+'${version}';
const files=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request))||fetch(e.request).catch(()=>e.request.mode==='navigate'?c.match('./index.html'):Response.error())))});
`;
await writeFile(new URL('sw.js',directory),program);
await writeFile(new URL('.nojekyll', directory),'');

