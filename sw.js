// Keeps the whole planner and the last live data on the phone, so it opens with no signal offshore.
const C='ghost-run-1',FILES=['./','index.html','app.js','live.js','tides.js','chart.js','forecast.js','boats.js','seafloor.jpg','logo.png','mark-white.png','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C&&n.startsWith('ghost-run-')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const key=/raw\.githubusercontent\.com/.test(r.url)?r.url.split('?')[0]:r;
 e.respondWith(fetch(r).then(a=>{if(a.ok||a.type==='opaque'){const b=a.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,b)))}return a}).catch(async()=>{const m=await caches.match(key,{ignoreSearch:new URL(r.url).origin===location.origin});if(m)return m;throw new Error('offline')}))});
