// NEXORA fitur60: ambil kredensial TURN sementara dari /api/turn (Cloudflare) supaya panggilan tembus jaringan seluler.
// Hasil disimpan di window.NX_ICE (dipakai fitur15 & fitur34). Bila gagal, pengaturan lama (config.js / bawaan) tetap dipakai.
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const REFRESH=6*3600e3;let last=0,busy=0,off=0;
async function get(){
 if(busy||off)return;busy=1;
 try{
  const sb=window.NXO&&NXO.sb&&NXO.sb();if(!sb)return;
  const{data}=await sb.auth.getSession();const tk=data&&data.session&&data.session.access_token;if(!tk)return;
  const r=await fetch((window.NX_API_BASE||'')+'/api/turn',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:tk})});
  if(r.status==503){off=1;return}
  const j=await r.json();
  if(j&&j.ok&&Array.isArray(j.iceServers)&&j.iceServers.length){window.NX_ICE=j.iceServers;last=Date.now()}
 }catch(e){}finally{busy=0}}
setInterval(()=>{if(!last||Date.now()-last>REFRESH)get()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&last&&Date.now()-last>REFRESH)get()});
})();
