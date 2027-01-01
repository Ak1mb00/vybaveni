const V='vybaveni-35',F=['./','index.html','manifest.webmanifest','ikona-192.png','vendor/zxing.js','vendor/zxing-bin.js','vendor/jspdf.js','vendor/autotable.js','vendor/fonts.js','vendor/qrcode.js',...['b-latin-400','b-latin-500','b-latin-600','b-latin-700','b-latin-ext-400','b-latin-ext-500','b-latin-ext-600','b-latin-ext-700','s-latin-600','s-latin-700','s-latin-ext-600','s-latin-ext-700'].map(x=>'vendor/pismo-'+x+'.woff2')];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vybaveni-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* nejdřív síť, ať se aktualizace projeví hned; bez spojení uložená kopie */
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  /* čtečka čísel je velká a nemění se: jednou stáhnout, pak rovnou z telefonu */
  if(/\/vendor\/(ort|cislo-)/.test(u.pathname)){e.respondWith(caches.open('cteni-1').then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));return}
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
