// ChatHub service worker — network-first, cadangan offline
const V='nexora-dev',F=['./','index.html'];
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
