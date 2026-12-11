// NEXORA service worker — network-first, cadangan offline
const V='nexora-v39',F=['./','index.html','style.css','app.js','fitur.js','fitur2.js','fitur3.js','fitur4.js','fitur5.js','fitur6.js','fitur7.js','fitur8.js','fitur9.js','fitur10.js','fitur11.js','fitur11.css','supabase.js','config.js','nxotp.js','fitur12.js','fitur13.js','fitur14.js','fitur15.js','fitur16.js','fitur17.js','fitur18.js','fitur19.js','fitur20.js','fitur2.css','fitur3.css','fitur4.css','fitur5.css','fitur6.css','fitur7.css','fitur8.css','fitur9.css','fitur10.css','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(F.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
 e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
