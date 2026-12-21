// NEXORA fitur15: PANGGILAN SUNGGUHAN (WebRTC antar pengguna online).
// Sinyal (invite/offer/answer/ice/...) lewat tabel Supabase `signals` (lihat schema_panggilan.sql).
// Hanya untuk kontak online (@username) 1-lawan-1. Kontak lokal/grup tetap memakai demo bawaan fitur2.js.
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine(),IDS=()=>(NX().ids&&NX().ids())||{};
const ICE=()=>window.NX_ICE||[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
const OKK=['invite','offer','answer','ice','accept','reject','busy','end'],CID=/^[A-Za-z0-9_-]{6,64}$/,UU=/^[0-9a-f-]{36}$/i,UN=/^[a-z0-9_]{3,20}$/;
const cid=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const names={};
let subSb=null,subFor=null,ch=null,lastSig=0,dr=0,chain=Promise.resolve();
const seen=new Set();

// ---------- kirim sinyal ----------
async function snd(to,id,kind,type,payload){
 const sb=SB(),m=ME();if(!sb||!m)return'Server belum tersambung';
 try{const{error}=await sb.from('signals').insert({call_id:id,sender:m.id,recipient:to,kind,call_type:type?(type=='video'?'video':'voice'):null,payload:payload||{}});return error?(error.message||'error'):null}
 catch(e){return e.message||'error'}}

// ---------- media ----------
async function getMedia(type){
 const a={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
 if(type=='video'){
  try{return await navigator.mediaDevices.getUserMedia({audio:a,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}})}
  catch(e){T('Kamera tidak bisa dipakai, lanjut sebagai panggilan suara');if(CL){CL.type='audio';CL.cam=false}}}
 return navigator.mediaDevices.getUserMedia({audio:a,video:false})}

// ---------- WebRTC ----------
const vsender=pc=>pc.getSenders().find(s=>s.track&&s.track.kind=='video');
// pengirim video: di panggilan suara memakai transceiver cadangan (dibuat saat panggilan dimulai) supaya berbagi layar tidak perlu negosiasi ulang
const vs=o=>o&&(o.vt?o.vt.sender:(o.pc&&vsender(o.pc)));
// saluran kontrol kecil antar-peserta (mis. "lawan mulai/berhenti berbagi layar")
function setDc(o,d){o.dc2=d;
 d.onopen=()=>{if(CL&&CL.on===o&&CL.sh)dsend(o,{k:'share',on:1})};
 d.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}
  if(m&&m.k=='share'&&CL&&CL.on===o){o.rsh=!!m.on;attach();if(o.rsh)T('Lawan bicara membagikan layar')}}}
const dsend=(o,m)=>{try{if(o&&o.dc2&&o.dc2.readyState=='open')o.dc2.send(JSON.stringify(m))}catch(e){}};
function mkpc(){
 const o=CL.on,pc=new RTCPeerConnection({iceServers:ICE()});o.pc=pc;o.rs=new MediaStream();
 CL.s.getTracks().forEach(t=>pc.addTrack(t,CL.s));
 if(!CL.s.getVideoTracks().length)o.vt=pc.addTransceiver('video',{direction:'sendrecv'});
 pc.ondatachannel=e=>{if(e.channel.label=='nx')setDc(o,e.channel)};
 pc.ontrack=e=>{if(!o.rs.getTracks().includes(e.track))o.rs.addTrack(e.track);
  if(e.track.kind=='video')e.track.onunmute=()=>{if(CL&&CL.on===o&&CL.type!='video')o.rsh=1;attach()};
  attach()};
 pc.onicecandidate=e=>{if(e.candidate)snd(o.to,o.id,'ice',null,{c:e.candidate.toJSON()})};
 pc.onconnectionstatechange=()=>{
  if(!CL||CL.on!==o)return;const s=pc.connectionState;clearTimeout(o.dc);
  if(s=='connected')liveOn();
  else if(s=='failed'){endCall();T('Koneksi gagal. Jaringan ini mungkin butuh TURN server')}
  else if(s=='disconnected')o.dc=setTimeout(()=>{if(CL&&CL.on===o&&pc.connectionState!='connected'){endCall();T('Koneksi terputus')}},8000)};
 return pc}
async function makeOffer(){
 const o=CL.on,pc=mkpc();setDc(o,pc.createDataChannel('nx'));const d=await pc.createOffer();await pc.setLocalDescription(d);
 await snd(o.to,o.id,'offer',null,{d:{type:d.type,sdp:d.sdp}})}
async function setRemote(o,d){
 await o.pc.setRemoteDescription({type:d.type,sdp:d.sdp});
 for(const c of o.pend.splice(0))await o.pc.addIceCandidate(c).catch(()=>{})}
const okSdp=(d,t)=>d&&d.type==t&&typeof d.sdp=='string'&&d.sdp.length<19000;
function liveOn(){
 if(!CL||!CL.on||CL.st=='live')return;
 tone.stop();clearTimeout(CL.cn);CL.st='live';CL.t0=Date.now();CL.j[0]=1;ui();CL.iv=setInterval(tickC,1000);tickC()}

// ---------- tampilan audio/video lawan ----------
(()=>{const s=document.createElement('style');s.textContent=
 '#rv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;z-index:0}'+
 '#call.rvon .cht,#call.rvon .cg,#call.rvon .cc{position:relative;z-index:1}'+
 '#call.rvon .cg{background:transparent}#call.rvon .ct{visibility:hidden}'+
 '#call.rvon .cht,#call.rvon .cc{background:linear-gradient(#0009,#0000)}#call.rvon .cc{background:linear-gradient(#0000,#0009)}'+
    '#rv.sh{object-fit:contain}';
 document.head.appendChild(s)})();
function attach(){
 const o=CL&&CL.on;if(!o||!o.rs)return;
 let a=document.getElementById('rau');
 if(!a){a=document.createElement('audio');a.id='rau';a.autoplay=true;a.setAttribute('playsinline','');document.body.appendChild(a)}
 if(a.srcObject!==o.rs)a.srcObject=o.rs;
 a.play&&a.play().catch(()=>{});
 const c=document.getElementById('call');if(!c)return;
 const hv=(CL.type=='video'||o.rsh)&&o.rs.getVideoTracks().length>0;let v=document.getElementById('rv');
 if(hv){
  if(!v){v=document.createElement('video');v.id='rv';v.autoplay=true;v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');c.insertBefore(v,c.firstChild)}
  if(v.srcObject!==o.rs)v.srcObject=o.rs;
  v.classList.toggle('sh',!!o.rsh);
  v.play&&v.play().catch(()=>{});c.classList.add('rvon')}
 else{v&&v.remove();c.classList.remove('rvon')}}
const ui1=window.ui;
window.ui=()=>{ui1();const o=CL&&CL.on;if(!o)return;
 const l=document.querySelector('#call .cht>span.mu');if(l){l.textContent='Online';l.title='Tersambung langsung (WebRTC)'}
 const c=document.getElementById('cs');if(c&&CL.st=='conn')c.textContent='Menghubungkan…';
 attach()};

// ---------- panggilan keluar ----------
const sc0=window.startCall;
async function outCall(o,n,to){
 if(CL)return T('Sedang dalam panggilan');
 if(!ME()||!SB())return T('Server belum tersambung. Coba lagi sebentar.');
 try{if(window.Notification&&Notification.permission=='default')Notification.requestPermission()}catch(e){}
 const id=cid(),on={id,to,n,pend:[],pc:null};
 CL={title:n,ps:[n],type:o.type,dir:'out',t0:0,mute:0,cam:o.type=='video',spk:0,st:'out',s:null,j:[],on};
 ui();tone('out');
 let s;
 try{s=await getMedia(o.type)}
 catch(e){if(CL&&CL.on===on){on.nosig=1;endCall();T('Mikrofon tidak bisa dipakai')}return}
 if(!CL||CL.on!==on){s.getTracks().forEach(t=>t.stop());return}
 CL.s=s;ui();
 const er=await snd(to,id,'invite',CL.type);
 if(er){if(CL&&CL.on===on){on.nosig=1;endCall()}T(/signals/i.test(er)?'Tabel signals belum ada. Jalankan schema_panggilan.sql di Supabase':'Gagal memanggil: '+er);return}
 if(!CL||CL.on!==on)return;
 CL.cn=setTimeout(()=>{if(CL&&CL.on===on&&CL.st=='out'){endCall();T('Tidak dijawab')}},45000)}
window.startCall=o=>{
 const n=o&&o.dir=='out'&&o.ps&&o.ps.length==1?o.ps[0]:null,to=n&&IDS()[n];
 if(!to)return sc0(o);
 return outCall({...o,type:o.type=='video'?'video':'audio'},n,to)};

// ---------- panggilan masuk ----------
async function onInvite(r){
 const sb=SB(),m=ME();if(!sb||!m)return;
 if(CL){if(CL.on&&CL.on.id==r.call_id)return;return snd(r.sender,r.call_id,'busy')}
 const type=r.call_type=='video'?'video':'audio';
 let u=names[r.sender];
 if(!u){const{data}=await sb.from('profiles').select('username').eq('id',r.sender).maybeSingle();u=data&&data.username;if(!UN.test(u||''))return;names[r.sender]=u}
 if(CL)return snd(r.sender,r.call_id,'busy');
 const n='@'+u,P=S().ctl||{},known=K.includes(n);
 if(blk(n)||(window.cbk&&cbk(n,type))||P.call=='none'||(P.call=='contacts'&&!known))return snd(r.sender,r.call_id,'reject');
 NXO.contact(u,r.sender);save();if(typeof list=='function')list();
 sc0({title:n,ps:[n],type,dir:'in'});
 if(!CL)return;
 CL.on={id:r.call_id,to:r.sender,n,pend:[],pc:null};
 try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}
 if(document.hidden&&window.Notification&&Notification.permission=='granted')try{new Notification('Panggilan '+(type=='video'?'video':'suara')+' masuk',{body:n,tag:'nxcall'})}catch(e){}}
const acc0=window.acc;
window.acc=async()=>{
 const o=CL&&CL.on;if(!o)return acc0();if(o.acc)return;o.acc=1;
 clearTimeout(CL.to);tone.stop();CL.st='conn';ui();
 let s;
 try{s=await getMedia(CL.type)}catch(e){T('Mikrofon tidak bisa dipakai');if(CL&&CL.on===o)endCall();return}
 if(!CL||CL.on!==o){s.getTracks().forEach(t=>t.stop());return}
 CL.s=s;mkpc();
 const er=await snd(o.to,o.id,'accept',CL.type);
 if(er){endCall();T('Gagal menjawab: '+er);return}
 if(CL&&CL.on===o)ui()};

// ---------- terima sinyal ----------
async function onSig(r){
 if(!OKK.includes(r.kind)||!CID.test(r.call_id||'')||!UU.test(r.sender||''))return;
 if(r.call_id.charAt(0)=='g')return window.gcSig&&window.gcSig(r);
 if(r.kind=='invite')return onInvite(r);
 const o=CL&&CL.on;if(!o||o.id!=r.call_id||o.to!=r.sender||o.fin)return;
 const p=r.payload||{};
 if(r.kind=='accept'){if(CL.dir!='out'||o.pc)return;clearTimeout(CL.cn);tone.stop();CL.st='conn';ui();return makeOffer()}
 if(r.kind=='reject'||r.kind=='busy'||r.kind=='end'){
  const msg=r.kind=='reject'?'Panggilan ditolak':r.kind=='busy'?'Sedang sibuk':'';
  o.remote=1;endCall();if(msg)T(msg);return}
 if(r.kind=='offer'){
  if(!o.pc||CL.dir!='in'||!okSdp(p.d,'offer'))return;
  await setRemote(o,p.d);const a=await o.pc.createAnswer();await o.pc.setLocalDescription(a);
  return snd(o.to,o.id,'answer',null,{d:{type:a.type,sdp:a.sdp}})}
 if(r.kind=='answer'){if(!o.pc||CL.dir!='out'||!okSdp(p.d,'answer'))return;return setRemote(o,p.d)}
 if(r.kind=='ice'){
  const c=p.c;if(!c||typeof c.candidate!='string'||c.candidate.length>1000)return;
  const ci={candidate:c.candidate,sdpMid:c.sdpMid==null?null:String(c.sdpMid),sdpMLineIndex:c.sdpMLineIndex==null?null:+c.sdpMLineIndex};
  if(o.pc&&o.pc.remoteDescription)await o.pc.addIceCandidate(ci).catch(()=>{});else o.pend.push(ci)}}
function feed(r){
 if(!r||r.id==null)return;r.id=+r.id;if(seen.has(r.id))return;seen.add(r.id);
 if(seen.size>2000){const a=[...seen].slice(0,1000);a.forEach(x=>seen.delete(x))}
 lastSig=Math.max(lastSig,r.id);
 chain=chain.then(()=>onSig(r)).catch(e=>console.warn('sinyal',e))}
async function drain(){
 const sb=SB(),m=ME();if(!sb||!m||dr)return;dr=1;
 try{
  let q=sb.from('signals').select('*').eq('recipient',m.id).order('id').limit(100);
  q=lastSig?q.gt('id',lastSig):q.gte('created_at',new Date(Date.now()-45000).toISOString());
  const{data}=await q;(data||[]).forEach(feed)}
 catch(e){}finally{dr=0}}

// ---------- langganan realtime ----------
function boot(){
 const sb=SB(),m=ME();
 if(!sb||!m){if(subFor){subFor=null;subSb=null;ch=null;lastSig=0}return}
 if(subSb===sb&&subFor===m.id)return;
 subSb=sb;subFor=m.id;lastSig=0;
 try{
  ch=sb.channel('sinyal-'+m.id)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'signals',filter:'recipient=eq.'+m.id},p=>feed(p.new))
   .subscribe(s=>{if(s=='SUBSCRIBED')drain()})}
 catch(e){console.warn('sinyal',e)}
 sb.from('signals').delete().lt('created_at',new Date(Date.now()-36e5).toISOString()).then(()=>{},()=>{})}
window.nxDrain=drain;
setInterval(boot,1500);
setInterval(()=>{if(subFor&&!document.hidden)drain()},2500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drain()});

// ---------- akhiri panggilan ----------
const ec1=window.endCall;
window.endCall=()=>{
 const o=CL&&CL.on;
 if(o&&!o.fin){
  o.fin=1;clearTimeout(o.dc);
  if(!o.remote&&!o.nosig)snd(o.to,o.id,CL.dir=='in'&&CL.st=='in'?'reject':'end');
  try{o.pc&&o.pc.close()}catch(e){}
  const au=document.getElementById('rau');if(au){au.srcObject=null;au.remove()}
  const sb=SB();setTimeout(()=>{sb&&sb.from('signals').delete().eq('call_id',o.id).then(()=>{},()=>{})},15000)}
 ec1()};

// ---------- kontrol lain ----------
const cadd0=window.cadd;
window.cadd=()=>{
 const o=CL&&CL.on;if(!o)return cadd0();
 if(CL.st!='live')return T('Tunggu sampai panggilan tersambung');
 const ids=IDS(),list=K.filter(n=>UU.test(ids[n]||'')&&ids[n]!=o.to&&!blk(n));
 if(!list.length)return T('Tidak ada kontak online lain');
 const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:9999;background:#000b;display:flex;align-items:flex-end';
 w.innerHTML='<div style="width:100%;max-height:60%;overflow:auto;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));border-radius:20px 20px 0 0;background:#0d2230;color:#fff"><b>Tambah peserta</b><p style="font-size:13px;opacity:.7;margin:6px 0">Panggilan dialihkan ke panggilan grup. Lawan bicara perlu menjawab lagi.</p></div>';
 w.onclick=e=>{if(e.target==w)w.remove()};
 list.forEach(n=>{const b=document.createElement('button');b.textContent=n;b.style.cssText='display:block;width:100%;padding:14px 4px;text-align:left;color:#fff';
  b.onclick=()=>{w.remove();if(!CL||CL.on!==o)return T('Panggilan sudah berakhir');
   const ps=[o.n,n],type=CL.type;endCall();window.startCall({title:ps.join(', '),ps,type,dir:'out'})};
  w.firstChild.appendChild(b)});
 document.body.appendChild(w)};
const cf0=window.cflip;
if(cf0)window.cflip=async()=>{
 await cf0();const o=CL&&CL.on,t=CL&&CL.s&&CL.s.getVideoTracks()[0],sd=o&&o.pc&&vsender(o.pc);
 if(sd&&t&&!CL.sh)sd.replaceTrack(t).catch(()=>{})};
const csh0=window.csh,csx0=window.csx;
if(csh0)window.csh=async()=>{
 const had=!!(CL&&CL.sh);await csh0();
 const o=CL&&CL.on;
 if(o&&o.pc&&!had&&CL.sh){
  const tr=CL.sh.getVideoTracks()[0],sd=vs(o);
  if(!tr)return;
  try{tr.contentHint='detail'}catch(e){}
  tr.onended=()=>window.csx();// tombol "Stop sharing" bawaan browser
  if(sd){await sd.replaceTrack(tr).catch(()=>{});dsend(o,{k:'share',on:1})}
  else T('Berbagi layar belum bisa dipakai di panggilan ini')}};
if(csx0)window.csx=()=>{
 const was=CL&&CL.sh;csx0();
 const o=CL&&CL.on;
 if(was&&o&&o.pc){const sd=vs(o),v=CL.s&&CL.s.getVideoTracks()[0];
  if(sd)sd.replaceTrack(v||null).catch(()=>{});
  dsend(o,{k:'share',on:0})}};
})();
