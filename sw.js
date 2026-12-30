const V='vybaveni-12',F=['./','index.html','manifest.webmanifest','ikona-192.png','vendor/zxing.js','vendor/zxing-bin.js','vendor/jspdf.js','vendor/autotable.js','vendor/fonts.js','vendor/qrcode.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vybaveni-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* nejdřív síť, ať se aktualizace projeví hned; bez spojení uložená kopie */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
