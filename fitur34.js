// NEXORA fitur34: PANGGILAN GRUP ONLINE (WebRTC mesh, maks. 4 peserta) lewat tabel `signals`.
// Memakai jenis sinyal yang sama dengan fitur15 (invite/accept/reject/busy/offer/answer/ice/end).
// call_id grup selalu diawali "g" supaya dibedakan dari panggilan 1-lawan-1 (awalan "c").
// Alur: penelepon mengundang semua anggota; tiap yang menjawab mengirim "accept" ke semua anggota lain;
// pasangan peserta tersambung langsung, penawar (offer) = id pengguna yang lebih kecil, sehingga tidak bentrok.
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine(),IDS=()=>(NX().ids&&NX().ids())||{};
const ICE=()=>window.NX_ICE||[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}];
const UU=/^[0-9a-f-]{36}$/i,UN=/^[a-z0-9_]{3,20}$/,MAX=4;
const gid=()=>'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const okSdp=(d,t)=>d&&d.type==t&&typeof d.sdp=='string'&&d.sdp.length<19000;
const cleanT=t=>String(t||'').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,30);
const G=()=>CL&&CL.gc;

(()=>{const s=document.createElement('style');s.textContent=
 '#call .ct{position:relative;overflow:hidden;border-radius:16px}'+
 '#call .ct .gv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;background:#000}'+
 '#call .ct.hv>*:not(.gv){position:relative;z-index:1;text-shadow:0 1px 4px #000c}#call .ct.hv .av{opacity:0}';
 document.head.appendChild(s)})();

// ---------- kirim sinyal ----------
async function send(to,id,kind,type,payload){
 const sb=SB(),m=ME();if(!sb||!m)return'Server belum tersambung';
 try{const{error}=await sb.from('signals').insert({call_id:id,sender:m.id,recipient:to,kind,call_type:type?(type=='video'?'video':'voice'):null,payload:payload||{}});return error?(error.message||'error'):null}
 catch(e){return e.message||'error'}}

async function media(type){
 const a={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
 if(type=='video'){
  try{return await navigator.mediaDevices.getUserMedia({audio:a,video:{facingMode:'user',width:{ideal:480},height:{ideal:360}}})}
  catch(e){T('Kamera tidak bisa dipakai, lanjut sebagai panggilan suara');if(CL){CL.type='audio';CL.cam=false}}}
 return navigator.mediaDevices.getUserMedia({audio:a,video:false})}

// ---------- koneksi antar peserta ----------
function mk(x){
 const gc=G();if(gc.pcs[x])return gc.pcs[x];
 const pc=new RTCPeerConnection({iceServers:ICE()}),P=gc.pcs[x]={pc,pend:gc.ipend[x]||[],rs:new MediaStream(),dc:0,offered:0};delete gc.ipend[x];
 CL.s&&CL.s.getTracks().forEach(t=>pc.addTrack(t,CL.s));
 pc.ontrack=e=>{e.track.onmute=e.track.onunmute=()=>draw();if(e.streams&&e.streams[0])P.rs=e.streams[0];else P.rs.addTrack(e.track);draw()};
 pc.onicecandidate=e=>{if(e.candidate)send(x,gc.id,'ice',null,{c:e.candidate.toJSON()})};
 pc.onconnectionstatechange=()=>{
  if(G()!==gc||gc.pcs[x]!==P)return;const s=pc.connectionState;clearTimeout(P.dc);
  if(s=='connected'){gc.st[x]='live';if(gc.scr)put(P,x,gc.scr);goLive();draw()}
  else if(s=='failed')drop(x,'Koneksi dengan '+(gc.names[x]||'peserta')+' gagal. Jaringan mungkin butuh TURN')
  else if(s=='disconnected')P.dc=setTimeout(()=>{if(G()===gc&&gc.pcs[x]===P&&pc.connectionState!='connected')drop(x,(gc.names[x]||'peserta')+' terputus')},8000)};
 return P}
async function offer(x){
 const gc=G();if(!gc)return;
 try{const P=mk(x);if(P.offered)return;P.offered=1;const d=await P.pc.createOffer();await P.pc.setLocalDescription(d);
  await send(x,gc.id,'offer',null,{d:{type:d.type,sdp:d.sdp}})}
 catch(e){console.warn('gc offer',e)}}
async function setRemote(P,d){
 await P.pc.setRemoteDescription({type:d.type,sdp:d.sdp});
 for(const c of P.pend.splice(0))await P.pc.addIceCandidate(c).catch(()=>{})}
function join(x){const gc=G();if(!gc||gc.fin)return;gc.st[x]='conn';if(ME().id<x)offer(x);draw()}
function goLive(){
 if(!CL||!CL.gc||CL.st=='live')return;
 tone.stop();clearTimeout(CL.cn);clearTimeout(CL.to);CL.st='live';CL.t0=Date.now();ui();CL.iv=setInterval(tickC,1000);tickC()}
function drop(x,msg){
 const gc=G();if(!gc||gc.fin)return;
 const P=gc.pcs[x];if(P){clearTimeout(P.dc);try{P.pc.close()}catch(e){}delete gc.pcs[x]}
 gc.st[x]='left';if(msg)T(msg);draw();check('Semua peserta keluar')}
function check(msg){
 const gc=G();if(!gc||gc.fin)return;
 if(gc.ord.some(x=>{const s=gc.st[x]||'ring';return s=='ring'||s=='conn'||s=='live'}))return;
 T(msg||'Panggilan berakhir');endCall()}

// ---------- tampilan ----------
function draw(){
 const gc=G();if(!gc)return;
 const LB={ring:CL.dir=='in'?'':'Memanggil…',conn:'Menghubungkan…',live:'Terhubung',left:'Keluar',reject:'Menolak',busy:'Sibuk'};
 gc.ord.forEach((x,i)=>{
  const t=document.getElementById('ct'+i),P=gc.pcs[x],s=gc.st[x]||'ring';CL.j[i]=s=='live'?1:0;
  let a=document.getElementById('gau'+i);
  if(P&&P.rs&&s!='left'){if(!a){a=document.createElement('audio');a.id='gau'+i;a.autoplay=true;a.setAttribute('playsinline','');document.body.appendChild(a)}
   if(a.srcObject!==P.rs)a.srcObject=P.rs;a.play&&a.play().catch(()=>{})}
  else if(a){a.srcObject=null;a.remove()}
  if(!t)return;
  const sm=t.querySelector('small');if(sm)sm.textContent=LB[s]||'';
  let v=t.querySelector('video.gv');const hv=P&&P.rs&&s!='left'&&P.rs.getVideoTracks().some(k=>!k.muted);
  if(hv){if(!v){v=document.createElement('video');v.className='gv';v.autoplay=true;v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');t.insertBefore(v,t.firstChild)}
   if(v.srcObject!==P.rs)v.srcObject=P.rs;v.play&&v.play().catch(()=>{});t.classList.add('hv')}
  else{v&&v.remove();t.classList.remove('hv')}})}
const ui2=window.ui;
window.ui=()=>{ui2();const gc=G();if(!gc)return;
 const l=document.querySelector('#call .cht>span.mu');if(l){l.textContent='Online';l.title='Tersambung langsung (WebRTC)'}
 const c=document.getElementById('cs');if(c&&CL.st=='conn')c.textContent='Menghubungkan…';
 draw()};

// ---------- panggilan keluar ----------
async function gcOut(o){
 const m=ME(),ids=IDS(),ord=o.ps.map(p=>ids[p]);
 if(!m||!SB())return T('Server belum tersambung. Coba lagi sebentar.');
 if(!ord.every(i=>UU.test(i||''))||new Set(ord).size!=ord.length||ord.includes(m.id))return sc1(o);
 const id=gid(),type=o.type=='video'?'video':'audio',names={};o.ps.forEach((p,i)=>names[ord[i]]=p);
 const gc={id,g:[m.id,...ord],ord,names,pcs:{},ipend:{},joined:{},ack:{},st:{},joinedMe:1,type};
 CL={title:o.title,ps:[...o.ps],type,dir:'out',t0:0,mute:0,cam:type=='video',spk:0,st:'out',s:null,j:[],gc};
 try{if(window.Notification&&Notification.permission=='default')Notification.requestPermission()}catch(e){}
 ui();tone('out');
 let s;
 try{s=await media(type)}catch(e){if(CL&&CL.gc===gc){gc.remote=1;endCall();T('Mikrofon tidak bisa dipakai')}return}
 if(!CL||CL.gc!==gc){s.getTracks().forEach(t=>t.stop());return}
 CL.s=s;ui();
 for(const x of ord){
  const er=await send(x,id,'invite',CL.type,{g:gc.g,t:cleanT(o.title)});
  if(er){if(CL&&CL.gc===gc)endCall();T(/signals/i.test(er)?'Tabel signals belum ada. Jalankan schema_panggilan.sql di Supabase':'Gagal memanggil: '+er);return}}
 if(!CL||CL.gc!==gc)return;
 CL.cn=setTimeout(()=>{if(CL&&CL.gc===gc&&CL.st=='out'){endCall();T('Tidak dijawab')}},45000)}

const sc1=window.startCall;
window.startCall=o=>{
 if(o&&o.dir=='out'&&Array.isArray(o.ps)&&o.ps.length>=2){
  const ids=IDS();
  if(o.ps.every(p=>ids[p])){
   if(CL)return T('Sedang dalam panggilan');
   if(o.ps.length>MAX-1)return T('Panggilan grup online maksimal '+MAX+' orang (kamu + '+(MAX-1)+')');
   return gcOut({...o,type:o.type=='video'?'video':'audio'})}}
 return sc1(o)};

// ---------- panggilan masuk ----------
async function onInv(r,p){
 const sb=SB(),m=ME();if(!sb||!m)return;
 const g=Array.isArray(p.g)?[...new Set(p.g.map(String))]:[];
 if(g.length<3||g.length>MAX||!g.every(i=>UU.test(i))||!g.includes(m.id)||!g.includes(r.sender))return;
 if(CL){if(CL.gc&&CL.gc.id==r.call_id)return grow(r.sender,g);return send(r.sender,r.call_id,'busy')}
 const{data}=await sb.from('profiles').select('id,username').in('id',g),nz={};
 (data||[]).forEach(x=>{if(UN.test(x.username||''))nz[x.id]=x.username});
 const ord=g.filter(i=>i!=m.id);if(!ord.every(i=>nz[i]))return;
 if(CL)return send(r.sender,r.call_id,'busy');
 const u=nz[r.sender],n='@'+u,P=S().ctl||{},known=K.includes(n);
 if(blk(n)||P.call=='none'||(P.call=='contacts'&&!known))return send(r.sender,r.call_id,'reject');
 NXO.contact(u,r.sender);save();if(typeof list=='function')list();
 const type=r.call_type=='video'?'video':'audio',ps=ord.map(i=>'@'+nz[i]),names={};ord.forEach(i=>names[i]='@'+nz[i]);
 window.startCall({title:cleanT(p.t)||'Panggilan grup',ps,type,dir:'in'});
 if(!CL)return;
 CL.gc={id:r.call_id,g,ord,names,pcs:{},ipend:{},joined:{},ack:{},st:{},inviter:r.sender,joinedMe:0,type};
 try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}
 if(document.hidden&&window.Notification&&Notification.permission=='granted')try{new Notification('Panggilan grup '+(type=='video'?'video':'suara')+' masuk',{body:n+' dan '+(ps.length-1)+' lainnya',tag:'nxcall'})}catch(e){}}

const acc1=window.acc;
window.acc=async()=>{
 const gc=G();if(!gc)return acc1();if(gc.acc)return;gc.acc=1;
 clearTimeout(CL.to);tone.stop();CL.st='conn';ui();
 let s;
 try{s=await media(CL.type)}catch(e){T('Mikrofon tidak bisa dipakai');if(CL&&CL.gc===gc)endCall();return}
 if(!CL||CL.gc!==gc){s.getTracks().forEach(t=>t.stop());return}
 CL.s=s;gc.joinedMe=1;
 for(const x of gc.ord)send(x,gc.id,'accept',CL.type);
 for(const x of gc.ord)if(gc.joined[x])join(x);
 ui()};

// ---------- terima sinyal (dipanggil dari fitur15.onSig untuk call_id berawalan "g") ----------
window.gcSig=async r=>{
 const m=ME();if(!m)return;const p=r.payload||{};
 if(r.kind=='invite')return onInv(r,p);
 const gc=G();if(!gc||gc.id!=r.call_id||gc.fin)return;
 const x=r.sender;if(x==m.id||!gc.g.includes(x))return;
 const nm=gc.names[x]||'Peserta';
 if(r.kind=='accept'){if(gc.joinedMe&&!gc.ack[x]){gc.ack[x]=1;send(x,gc.id,'accept',CL.type)}gc.joined[x]=1;gc.st[x]='conn';if(gc.joinedMe)join(x);else draw();return}
 if(r.kind=='reject'||r.kind=='busy'){gc.st[x]=r.kind=='reject'?'reject':'busy';draw();T(nm+(r.kind=='reject'?' menolak':' sedang sibuk'));check('Tidak ada yang menjawab');return}
 if(r.kind=='end'){
  if(!gc.joinedMe&&x==gc.inviter){gc.remote=1;endCall();T('Panggilan dibatalkan');return}
  return drop(x,nm+' keluar')}
 if(r.kind=='offer'){
  if(!gc.joinedMe||!okSdp(p.d,'offer'))return;
  const P=mk(x);await setRemote(P,p.d);const a=await P.pc.createAnswer();await P.pc.setLocalDescription(a);
  return send(x,gc.id,'answer',null,{d:{type:a.type,sdp:a.sdp}})}
 if(r.kind=='answer'){const P=gc.pcs[x];if(!P||!okSdp(p.d,'answer'))return;return setRemote(P,p.d)}
 if(r.kind=='ice'){
  const c=p.c;if(!c||typeof c.candidate!='string'||c.candidate.length>1000)return;
  const ci={candidate:c.candidate,sdpMid:c.sdpMid==null?null:String(c.sdpMid),sdpMLineIndex:c.sdpMLineIndex==null?null:+c.sdpMLineIndex},P=gc.pcs[x];
  if(P&&P.pc.remoteDescription)await P.pc.addIceCandidate(ci).catch(()=>{});else if(P)P.pend.push(ci);else(gc.ipend[x]||(gc.ipend[x]=[])).push(ci)}};

// ---------- akhiri & kontrol ----------
const ec2=window.endCall;
window.endCall=()=>{
 const gc=G();
 if(gc&&!gc.fin){
  gc.fin=1;
  if(gc.scr){gc.scr.onended=null;gc.scr.stop()}
  if(!gc.remote){
   if(!gc.joinedMe&&gc.inviter)send(gc.inviter,gc.id,'reject');
   else gc.ord.forEach(x=>{const s=gc.st[x];if(s!='reject'&&s!='busy'&&s!='left')send(x,gc.id,'end')})}
  Object.values(gc.pcs).forEach(P=>{clearTimeout(P.dc);try{P.pc.close()}catch(e){}});
  document.querySelectorAll('audio[id^=gau]').forEach(a=>{a.srcObject=null;a.remove()});
  const sb=SB();setTimeout(()=>{sb&&sb.from('signals').delete().eq('call_id',gc.id).then(()=>{},()=>{})},15000)}
 ec2()};
async function grow(from,g){
 const gc=G();if(!gc||!gc.g.includes(from))return;
 const add=g.filter(i=>!gc.g.includes(i));if(!add.length||gc.g.length+add.length>MAX)return;
 const{data}=await SB().from('profiles').select('id,username').in('id',add);
 (data||[]).forEach(u=>{if(G()!==gc||gc.g.includes(u.id)||!UN.test(u.username||''))return;
  gc.g.push(u.id);gc.ord.push(u.id);gc.names[u.id]='@'+u.username;CL.ps.push('@'+u.username);CL.j.push(0)});
 ui()}
const ca1=window.cadd;
window.cadd=()=>{
 const gc=G();if(!gc)return ca1();
 if(!gc.joinedMe)return T('Jawab panggilan dulu');
 if(gc.g.length>=MAX)return T('Sudah penuh (maksimal '+MAX+' orang)');
 const ids=IDS(),list=K.filter(n=>UU.test(ids[n]||'')&&!gc.g.includes(ids[n])&&!blk(n));
 if(!list.length)return T('Tidak ada kontak online lain');
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9999;background:#000b;display:flex;align-items:flex-end';
 o.innerHTML='<div style="width:100%;max-height:60%;overflow:auto;padding:16px;border-radius:20px 20px 0 0;background:#0d2230;color:#fff"><b>Tambah peserta</b></div>';
 o.onclick=e=>{if(e.target==o)o.remove()};
 list.forEach(n=>{const b=document.createElement('button');b.textContent=n;b.style.cssText='display:block;width:100%;padding:14px 4px;text-align:left;color:#fff';
  b.onclick=async()=>{o.remove();if(G()!==gc||gc.g.length>=MAX)return;
   const x=ids[n],g=[...gc.g,x],p={g,t:cleanT(CL.title)};
   for(const y of gc.ord)await send(y,gc.id,'invite',CL.type,p);
   gc.g.push(x);gc.ord.push(x);gc.names[x]=n;CL.ps.push(n);CL.j.push(0);ui();
   const er=await send(x,gc.id,'invite',CL.type,p);if(er)T('Gagal mengundang: '+er)};
  o.firstChild.appendChild(b)});
 document.body.appendChild(o)};
// ---------- berbagi layar (pengirim: browser desktop) ----------
async function reoffer(x,P){
 const d=await P.pc.createOffer();await P.pc.setLocalDescription(d);
 await send(x,G().id,'offer',null,{d:{type:d.type,sdp:d.sdp}})}
function put(P,x,t){
 const tr=P.pc.getTransceivers().find(r=>r.receiver.track.kind=='video');
 if(tr&&/send/.test(tr.direction))return tr.sender.replaceTrack(t);
 if(t){P.pc.addTrack(t,CL.s);return reoffer(x,P)}}
function stopShare(){
 const gc=G();if(!gc||!gc.scr)return;const k=gc.scr;gc.scr=null;k.onended=null;k.stop();
 const cam=CL.s&&CL.s.getVideoTracks()[0]||null;
 Object.entries(gc.pcs).forEach(([x,P])=>put(P,x,cam));T('Berbagi layar berhenti')}
const cs1=window.csh;
window.csh=async()=>{
 const gc=G();if(!gc)return cs1&&cs1();
 if(gc.scr)return stopShare();
 if(!navigator.mediaDevices.getDisplayMedia)return T('Berbagi layar hanya bisa dari browser desktop');
 let k;try{k=(await navigator.mediaDevices.getDisplayMedia({video:true})).getVideoTracks()[0]}catch(e){return}
 if(G()!==gc)return k.stop();
 gc.scr=k;k.onended=stopShare;
 Object.entries(gc.pcs).forEach(([x,P])=>put(P,x,k));T('Layar dibagikan. Ketuk lagi untuk berhenti')};
const cf1=window.cflip;
if(cf1)window.cflip=async()=>{await cf1();const gc=G(),t=gc&&CL.s&&CL.s.getVideoTracks()[0];
 if(t)Object.values(gc.pcs).forEach(P=>{const sd=P.pc.getSenders().find(s=>s.track&&s.track.kind=='video');sd&&sd.replaceTrack(t).catch(()=>{})})};
})();
