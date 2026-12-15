// ChatHub service worker — network-first, cadangan offline
const V='nexora-v86',F=['fitur47.js','fitur47.css','fitur48.js','fitur48.css','./','index.html','style.css','app.js','fitur.js','fitur2.js','fitur3.js','fitur4.js','fitur5.js','fitur6.js','fitur7.js','fitur8.js','fitur9.js','fitur10.js','fitur11.js','fitur11.css','supabase.js','config.js','nxotp.js','fitur12.js','fitur13.js','fitur14.js','fitur15.js','fitur16.js','fitur17.js','fitur18.js','fitur19.js','fitur20.js','fitur21.js','fitur22.js','fitur22.css','fitur23.js','fitur23.css','fitur24.js','fitur24.css','fitur25.js','fitur25.css','fitur26.js','fitur26.css','fitur27.js','fitur27.css','fitur28.js','fitur28.css','fitur29.js','fitur30.js','fitur31.js','fitur32.js','fitur32.css','fitur33.js','fitur34.js','fitur35.js','fitur35.css','fitur36.js','fitur36.css','fitur37.css','fitur38.css','fitur38.js','fitur39.js','fitur40.js','fitur41.js','fitur42.js','fitur43.js','fitur43.css','fitur44.css','fitur45.js','fitur46.js','fitur46.css','badge-96.png','fitur2.css','fitur3.css','fitur4.css','fitur5.css','fitur6.css','fitur7.css','fitur8.css','fitur9.css','fitur10.css','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(F.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// terima share dari aplikasi lain (Web Share Target): simpan di cache lalu buka aplikasi
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='POST'||new URL(r.url).pathname.split('/').pop()!='share-target')return;
 e.respondWith((async()=>{try{const fd=await r.formData(),f=fd.get('media'),t=[fd.get('title'),fd.get('text'),fd.get('url')].filter(x=>x&&String(x).trim()).map(String).join('\n'),c=await caches.open('nx-share');
  await c.put('t',new Response(t));if(f&&f.size)await c.put('f',new Response(f,{headers:{'Content-Type':f.type||'image/jpeg'}}));else await c.delete('f')}catch(x){}
  return Response.redirect(new URL('index.html?share=1',self.registration.scope).href,303)})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||new URL(r.url).origin!=location.origin)return;
 e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put(r,c));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
// ketukan pada notifikasi pesan: teruskan aksi (buka / balas / tandai dibaca) ke aplikasi
self.addEventListener('notificationclick',e=>{const d=e.notification.data;if(!d||!d.n)return;e.notification.close();
 const pesan={nx:'notif',n:d.n,act:e.action||'open',text:e.reply||''};
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l[0];if(!c)return self.clients.openWindow('./index.html');
  c.postMessage(pesan);if(pesan.act=='open')return c.focus()}))});
