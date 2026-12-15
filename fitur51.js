/* fitur51 — terima share dari aplikasi lain (teks & satu gambar)
   Web/PWA: lewat share_target di manifest + sw.js.  APK: lewat NxBridge.takeShare (MainActivity). */
(()=>{
 let PEND=null;
 const siap=()=>typeof uid!='undefined'&&!!uid&&!guest&&!!$('#main.on')&&!$('#lk.on');
 const NX=()=>{try{return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.NxBridge||null}catch(e){return null}};

 const tampil=()=>{
  if(!PEND||!siap())return;
  const rows=C.map((c,i)=>`<button class="row" onclick="nxShareTo(${i})">${av(c.n,40,c.on)}<span class="m"><b>${esc(c.n)}</b></span></button>`).join('');
  sheet(`<h3>Kirim ke…</h3><div style="max-height:55vh;overflow:auto">${rows||'<p class="mu" style="padding:0 16px">Belum ada chat</p>'}</div><div class="pad" style="padding-top:8px"><button class="btn g" onclick="nxShareX()">Batal</button></div>`);
 };
 window.nxShareX=()=>{PEND=null;sheetX()};
 window.nxShareTo=i=>{
  const c=C[i],p=PEND;if(!c||!p)return;PEND=null;sheetX();
  openChat(c.n);
  setTimeout(()=>{
   if(p.text){const mi=$('#mi');if(mi){mi.value=p.text.slice(0,4000);mi.focus()}T('Teks siap, ketuk kirim')}
   if(p.blob&&window.nxFotoKirim)window.nxFotoKirim(p.blob);
  },80);
 };

 const masuk=p=>{if(!p||(!p.text&&!p.blob))return;PEND=p;tunggu()};
 const tunggu=()=>{let n=0;const t=setInterval(()=>{n++;if(siap()){clearInterval(t);tampil()}else if(n>120||!PEND)clearInterval(t)},1000)};

 // ---- Web / PWA: sw.js menyimpan isi share di cache "nx-share" lalu membuka ?share=1
 (async()=>{
  if(!/[?&]share=1/.test(location.search)||!window.caches)return;
  try{history.replaceState(null,'',location.pathname)}catch(_){}
  try{
   const c=await caches.open('nx-share'),rt=await c.match('t'),rf=await c.match('f');
   const text=rt?await rt.text():'',blob=rf?await rf.blob():null;
   await c.delete('t');await c.delete('f');
   masuk({text:text.trim(),blob});
  }catch(_){}
 })();

 // ---- APK: ambil kiriman dari MainActivity
 const ambil=async()=>{
  const p=NX();if(!p||!p.takeShare||!siap())return;
  try{const r=await p.takeShare();
   if(r&&(r.text||r.img))masuk({text:r.text||'',blob:r.img?await(await fetch(r.img)).blob():null})}catch(_){}
 };
 if(NX()){
  window.addEventListener('nxshare',ambil);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)ambil()});
  let n=0;const t=setInterval(()=>{n++;if(siap()){clearInterval(t);ambil()}else if(n>90)clearInterval(t)},2000);
 }
})();
