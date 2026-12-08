const PREFIX='daley-games:'+self.registration.scope+':';
const CACHE=PREFIX+'1.2-buddy-polish-20261208-3';
const ART=PREFIX+'environment-art-v1';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./environments/bubble.webp','./environments/cloud1.webp','./environments/cloud2.webp','./environments/cloud3.webp','./environments/cloud4.webp','./environments/diamond-sky.webp','./environments/diamond.webp','./environments/fire-sky.webp','./environments/fire.webp','./environments/meadow-sky.webp','./environments/meadow.webp','./environments/rain.webp','./environments/snow-sky.webp','./environments/snow.webp'];
const ROOT=new URL('./',self.registration.scope);
const absolute=f=>new URL(f,ROOT).href;
const assets=FILES.filter(f=>f.startsWith('./environments/'));
const assetUrls=new Set(assets.map(absolute));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const code=await caches.open(CACHE),art=await caches.open(ART);
 await code.addAll(FILES.filter(f=>!assets.includes(f)).map(f=>new Request(absolute(f),{cache:'reload'})));
 const previous=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k.includes('1.2-test-20261207-1'));
 await Promise.allSettled(assets.map(async f=>{const u=absolute(f);if(await art.match(u))return;for(const k of previous){const r=await (await caches.open(k)).match(u);if(r){await art.put(u,r);return}}await art.add(new Request(u,{cache:'reload'}))}));
})()));
self.addEventListener('message',event=>{if(event.data==='ACTIVATE_UPDATE')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE&&k!==ART)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;if(event.request.mode==='navigate'){event.respondWith(caches.open(CACHE).then(c=>c.match(absolute('./index.html'))).then(r=>r||fetch(event.request)));return}const isArt=assetUrls.has(url.href);if(isArt||FILES.some(f=>absolute(f)===url.href))event.respondWith(caches.open(isArt?ART:CACHE).then(async c=>{let r=await c.match(event.request);if(r)return r;const response=await fetch(event.request);if(response.ok)await c.put(event.request,response.clone());return response}))});
