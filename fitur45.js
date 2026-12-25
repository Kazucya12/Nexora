// NEXORA fitur45: ENKRIPSI UJUNG-KE-UJUNG (E2EE) untuk chat 1-lawan-1 online.
// - Tiap akun punya pasangan kunci ECDH P-256 yang dibuat DI PERANGKAT. Kunci privat tidak pernah dikirim ke server
//   (kecuali cadangan yang sudah dienkripsi dengan kata sandi cadangan pilihan pengguna, tabel e2e_backup).
// - Kunci publik disimpan di tabel e2e_keys (lihat e2e.sql). Kunci pesan = ECDH -> HKDF -> AES-256-GCM.
// - Yang dienkripsi: teks, edit pesan, kutipan balasan, foto, stiker, foto sekali-lihat, pesan suara, video, file.
//   Juga: lokasi, kontak, kapsul waktu, reaksi, polling/mini game. Chat grup dienkripsi oleh fitur58.js (kunci pengirim).
//   Belum: tanda baca/online, nama pengirim-penerima & waktu (metadata).
// - Fungsi dipanggil dari fitur12.js: NXE.seal (sebelum kirim), NXE.open (setelah baca), NXE.openBlob (media).
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url||!window.crypto||!crypto.subtle)return;
const NXO=()=>window.NXO||{},SB=()=>NXO().sb&&NXO().sb(),ME=()=>NXO().mine&&NXO().mine();
const te=new TextEncoder(),td=new TextDecoder(),SU=crypto.subtle;
const b64=a=>{a=new Uint8Array(a);let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const hex=a=>[...new Uint8Array(a)].map(x=>x.toString(16).padStart(2,'0')).join('');
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const B64U=/^[A-Za-z0-9_-]{43}$/;
const okPub=j=>!!j&&j.kty=='EC'&&j.crv=='P-256'&&B64U.test(j.x||'')&&B64U.test(j.y||'');
const okXY=j=>!!j&&B64U.test(j.x||'')&&B64U.test(j.y||'');
const cleanPub=j=>({kty:'EC',crv:'P-256',x:j.x,y:j.y});
const fpOf=async j=>hex(await SU.digest('SHA-256',te.encode(j.x+'.'+j.y))).slice(0,16);
const txt=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const noTbl=e=>/relation|schema cache|does not exist|e2e_keys|e2e_backup/i.test((e&&e.message)||'');
const ID=/^[0-9a-f-]{36}$/i;
const aad=(s,r,c,k)=>te.encode(`${s}|${r}|${c}|${k}`);
const RING_MAX=12;

// ---------- status ----------
// state: init | busy | ready | restore (ada kunci di server, tidak di perangkat ini) | conflict (server memakai kunci yang tidak kita punya) | off
const fresh=()=>({uid:null,state:'init',ring:[],srv:null,off:0,peers:{}});
let st=fresh(),kc=new Map(),setting=0,asked=0,warned=0;
const LK=id=>'nx-e2e-kr-'+id,PK=id=>'nx-e2e-pin-'+id;
const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('nx-e2e',1);
 o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>no(o.error);
 o.onsuccess=()=>{const db=o.result,tx=db.transaction('k',mode),r=fn(tx.objectStore('k'));
  tx.oncomplete=()=>{db.close();ok(r.result)};tx.onerror=tx.onabort=()=>{db.close();no(tx.error)}}});
let wk=null;
async function wrapper(){
 if(wk)return wk;
 let k=await idb('readonly',s=>s.get('wrap'));
 if(!k){const n=await SU.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  try{await idb('readwrite',s=>s.add(n,'wrap'))}catch(e){}
  k=await idb('readonly',s=>s.get('wrap'))}
 return wk=k}
const valid=a=>(Array.isArray(a)?a:[]).filter(k=>k&&k.priv&&okPub(k.pub)&&typeof k.fp=='string').slice(-RING_MAX);
async function loadRing(id){
 const raw=localStorage.getItem(LK(id));if(!raw)return[];
 let j;try{j=JSON.parse(raw)}catch(e){return[]}
 if(Array.isArray(j)){const a=valid(j);if(a.length)await putRing(id,a);return a} // format lama -> dienkripsi
 const pt=await SU.decrypt({name:'AES-GCM',iv:unb64(j.iv)},await wrapper(),unb64(j.ct));
 return valid(JSON.parse(td.decode(pt)))}
async function putRing(id,ring){
 let out=JSON.stringify(ring);
 try{const iv=rnd(12),ct=await SU.encrypt({name:'AES-GCM',iv},await wrapper(),te.encode(out));out=JSON.stringify({v:2,iv:b64(iv),ct:b64(ct)})}
 catch(e){console.warn('E2E: IndexedDB tidak tersedia',e)}
 localStorage.setItem(LK(id),out)}
async function saveRing(){try{await putRing(st.uid,st.ring);return true}catch(e){T&&T('Penyimpanan browser penuh/tidak tersedia, kunci enkripsi tidak tersimpan');return false}}
const pins=()=>{try{return JSON.parse(localStorage.getItem(PK(st.uid))||'{}')||{}}catch(e){return{}}};
const savePins=P=>{try{localStorage.setItem(PK(st.uid),JSON.stringify(P))}catch(e){}};
// TOFU: kunci pertama lawan bicara dicatat; bila berubah -> tandai "berubah" sampai pengguna memeriksa kode keamanan
function note(id,fp){const P=pins(),p=P[id];if(!p){P[id]={fp,ok:false};savePins(P);return false}
 if(p.fp!=fp){P[id]={fp,ok:false,chg:1};savePins(P);return true}return !!p.chg}
const warn=m=>{if(!warned){warned=1;try{T(m)}catch(e){}}};

// ---------- kripto ----------
async function gen(){
 const k=await SU.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const priv=await SU.exportKey('jwk',k.privateKey),pub=cleanPub(await SU.exportKey('jwk',k.publicKey));
 return{pub,priv,fp:await fpOf(pub)}}
async function shared(mk,otherPub){
 const ofp=await fpOf(otherPub),id=mk.fp+'|'+ofp;if(kc.has(id))return kc.get(id);
 const sk=await SU.importKey('jwk',mk.priv,{name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
 const pk=await SU.importKey('jwk',cleanPub(otherPub),{name:'ECDH',namedCurve:'P-256'},false,[]);
 const bits=await SU.deriveBits({name:'ECDH',public:pk},sk,256);
 const hk=await SU.importKey('raw',bits,'HKDF',false,['deriveKey']);
 const key=await SU.deriveKey({name:'HKDF',hash:'SHA-256',salt:te.encode('nexora-e2e-v1'),info:te.encode([mk.fp,ofp].sort().join('|'))},hk,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 kc.set(id,key);return key}
// salin kunci pesan ke Android agar balasan dari notifikasi ikut terenkripsi
async function toNative(peerId,peer,mk){
 const N=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.NxBridge,ids=NXO().ids&&NXO().ids(),me=ME();
 const n=ids&&Object.keys(ids).find(k=>ids[k]==peerId);if(!N||!n||!me)return;
 const sk=await SU.importKey('jwk',mk.priv,{name:'ECDH',namedCurve:'P-256'},false,['deriveBits']);
 const pk=await SU.importKey('jwk',cleanPub(peer.pub),{name:'ECDH',namedCurve:'P-256'},false,[]);
 const hk=await SU.importKey('raw',await SU.deriveBits({name:'ECDH',public:pk},sk,256),'HKDF',false,['deriveBits']);
 const key=await SU.deriveBits({name:'HKDF',hash:'SHA-256',salt:te.encode('nexora-e2e-v1'),info:te.encode([mk.fp,peer.fp].sort().join('|'))},hk,256);
 const xy=p=>({x:p.x,y:p.y});
 await N.e2eKey({from:n.replace(/^@/,''),data:JSON.stringify({me:me.id,peer:peerId,sp:xy(mk.pub),rp:xy(peer.pub),key:b64(key)})})}
const curKey=()=>st.state=='ready'?(st.ring.find(k=>k.fp==st.srv)||null):null;

async function getPeer(id,force){
 if(!ID.test(id||''))return null;
 const c=st.peers[id];if(c&&!force&&Date.now()-c.t<300000)return c.pub?c:null;
 const sb=SB();if(!sb)return null;
 const{data,error}=await sb.from('e2e_keys').select('pub').eq('user_id',id).maybeSingle();
 if(error){if(noTbl(error))st.off=1;return null}
 const pub=data&&okPub(data.pub)?cleanPub(data.pub):null;
 st.peers[id]={t:Date.now(),pub,fp:pub?await fpOf(pub):null};
 return pub?st.peers[id]:null}

// ---------- kirim: enkripsi baris `messages` ----------
const BLOBK=['vn','video','file'],IMGK=['img','stk','once'];
// Mengembalikan undefined bila TIDAK dienkripsi (kirim biasa), atau {blob} (blob terenkripsi / null) bila dienkripsi.
async function seal(row,peerId,blob){
 try{
  if(st.off||st.state!='ready')return;
  const kind=row.kind;
  if(!(kind=='text'||kind=='edit'||kind=='loc'||kind=='cap'||kind=='ct'||kind=='re'||BLOBK.includes(kind)||IMGK.includes(kind)))return;
  const peer=await getPeer(peerId),mk=curKey(),me=ME();if(!peer||!mk||!me)return;
  if(!row.client_id)return;
  note(peerId,peer.fp);
  toNative(peerId,peer,mk).catch(()=>{});
  const m={...(row.meta||{})},keep={};
  for(const f of['rid','qm','ref'])if(f in m){keep[f]=m[f];delete m[f]}
  delete m.e2;delete m.e2b;
  let isBlob=BLOBK.includes(kind)||IMGK.includes(kind);
  if(IMGK.includes(kind)){
   if(!/^data:image\/(png|jpeg|gif|webp);base64,/.test(row.img||''))return;
   blob=await(await fetch(row.img)).blob();m.k=kind;row.kind='file';row.img=null}
  else if(BLOBK.includes(kind)&&!blob)return;
  const body=row.body==null?'':String(row.body);
  if(isBlob)m.t=blob.type||'';
  const pay={b:body,m},iv=rnd(12),A=aad(me.id,peerId,row.client_id,row.kind),key=await shared(mk,peer.pub);
  const ct=await SU.encrypt({name:'AES-GCM',iv,additionalData:A},key,te.encode(JSON.stringify(pay)));
  const e2={v:1,sp:{x:mk.pub.x,y:mk.pub.y},rp:{x:peer.pub.x,y:peer.pub.y},iv:b64(iv),ct:b64(ct)};
  row.meta={...keep,e2};
  if(row.kind=='text'||row.kind=='edit')row.body='🔒 Pesan terenkripsi';
  else if(row.kind=='re')row.body='🔒';
  let out=null;
  if(isBlob){
   row.meta.e2b=1;row.meta.name='terenkripsi';
   const biv=rnd(12),bct=await SU.encrypt({name:'AES-GCM',iv:biv,additionalData:A},key,await blob.arrayBuffer());
   out=new Blob([biv,bct],{type:'application/octet-stream'})}
  return{blob:out}
 }catch(e){console.warn('E2E seal',e);return}}

// ---------- terima: buka baris `messages` ----------
async function openOne(r,me){
 const e=r.meta&&r.meta.e2;
 if(!e||e.v!=1||!okXY(e.sp)||!okXY(e.rp)||typeof e.iv!='string'||typeof e.ct!='string')throw new Error('format');
 const sf=await fpOf(e.sp),rf=await fpOf(e.rp),mine=r.sender==me;
 const mk=st.ring.find(k=>k.fp==(mine?sf:rf));if(!mk)throw new Error('kunci');
 const key=await shared(mk,mine?e.rp:e.sp);
 const pt=await SU.decrypt({name:'AES-GCM',iv:unb64(e.iv),additionalData:aad(r.sender,r.recipient,r.client_id,r.kind)},key,unb64(e.ct));
 const p=JSON.parse(td.decode(pt));
 if(!mine){note(r.sender,sf);const q=await getPeer(r.sender),k=curKey();if(q&&k)toNative(r.sender,q,k).catch(()=>{})}
 const m=p.m&&typeof p.m=='object'?p.m:{};delete m.e2;delete m.e2b;
 r.body=typeof p.b=='string'?p.b:'';
 r.meta={...(r.meta||{}),...m}}
// gerbang kirim: 'send' boleh dikirim polos (sudah disetujui), 'wait' tahan, 'no' ditolak pengguna
let held=0;
const hold=()=>{if(Date.now()-held>60000){held=Date.now();try{T('Pesan ditahan: enkripsi belum siap. Dicoba lagi otomatis')}catch(e){}}return'wait'};
function consent(key,msg,ask){
 const K='nx-e2e-plain-'+((ME()||{}).id);let C={};try{C=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
 if(C[key])return'send';if(!ask)return'wait';
 if(!confirm(msg))return'no';
 C[key]=1;try{localStorage.setItem(K,JSON.stringify(C))}catch(e){}return'send'}
const noKey=id=>{const c=st.peers[id];return!!c&&!c.pub&&Date.now()-c.t<300000};
async function gate(id,ask){
 if(st.state!='ready')return hold();
 await getPeer(id);
 if(!noKey(id))return hold();
 if(pins()[id]){if(ask)try{T('Kunci lawan bicara hilang dari server. Pesan ditahan')}catch(e){}return'wait'}
 return consent(id,'Lawan bicara belum mengaktifkan enkripsi. Kirim TANPA enkripsi?',ask)}
let warnedPlain=0;
async function open(rows,me){
 for(const r of rows||[]){
  if(!r)continue;
  if(!r.meta||!r.meta.e2){
   if(r.sender!=me){
    if(r.kind=='text'||r.kind=='edit'){}
    else if(r.kind!='re'&&Date.now()-warnedPlain>60000){warnedPlain=Date.now();try{T('🔓 Ada media masuk tanpa enkripsi')}catch(e){}}}
   continue}
  try{await openOne(r,me)}
  catch(e){r.body=r.kind=='text'?'🔒 Pesan terenkripsi — tidak bisa dibuka di perangkat ini':'';r.meta={...r.meta,nxefail:1}}}}
async function openBlob(b,r,me){
 const e=r.meta&&r.meta.e2;if(!e||!okXY(e.sp)||!okXY(e.rp))throw new Error('format');
 const sf=await fpOf(e.sp),rf=await fpOf(e.rp),mine=r.sender==me;
 const mk=st.ring.find(k=>k.fp==(mine?sf:rf));if(!mk)throw new Error('kunci');
 const key=await shared(mk,mine?e.rp:e.sp),buf=new Uint8Array(await b.arrayBuffer());
 if(buf.length<29)throw new Error('data');
 const pt=await SU.decrypt({name:'AES-GCM',iv:buf.slice(0,12),additionalData:aad(r.sender,r.recipient,r.client_id,r.kind)},key,buf.slice(12));
 const t=/^[\w.+\/-]{1,100}(;codecs=[\w.,]+)?$/.test(r.meta.t||'')?r.meta.t:'';
 return new Blob([pt],{type:t})}

// ---------- cadangan kunci (dibungkus kata sandi) ----------
const IT=600000;
async function wrapKey(pass,salt){
 const base=await SU.importKey('raw',te.encode(pass),'PBKDF2',false,['deriveKey']);
 return SU.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:IT},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function wrap(ring,pass){
 const salt=rnd(16),iv=rnd(12),k=await wrapKey(pass,salt);
 const ct=await SU.encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify(ring)));
 return{v:1,it:IT,s:b64(salt),iv:b64(iv),ct:b64(ct)}}
async function unwrap(w,pass){
 if(!w||w.v!=1||w.it!=IT)throw new Error('format');
 const k=await wrapKey(pass,unb64(w.s));
 const pt=await SU.decrypt({name:'AES-GCM',iv:unb64(w.iv)},k,unb64(w.ct));
 const a=JSON.parse(td.decode(pt));
 if(!Array.isArray(a))throw new Error('format');
 const out=[];for(const k2 of a){if(k2&&k2.priv&&okPub(k2.pub)&&(await fpOf(k2.pub))==k2.fp)out.push({pub:cleanPub(k2.pub),priv:k2.priv,fp:k2.fp})}
 return out}

// ---------- siapkan kunci ----------
async function publish(k){
 const sb=SB(),me=ME();if(!sb||!me)return false;
 const{error}=await sb.from('e2e_keys').upsert({user_id:me.id,pub:k.pub,updated_at:new Date().toISOString()});
 if(error){if(noTbl(error)){st.off=1;warn('Enkripsi belum aktif di server: jalankan e2e.sql di Supabase')}else warn('Gagal menyimpan kunci enkripsi: '+error.message);return false}
 st.srv=k.fp;return true}
// cadangan otomatis memakai password login (hanya disimpan di memori)
async function simpanAuto(){const p=window.nxPass;if(!p||st.state!='ready')return;
 try{let ring=st.ring,simpan;
  const{data,error:e0}=await SB().from('e2e_backup').select('wrapped').eq('user_id',st.uid).maybeSingle();if(e0)return;
  if(data)try{const lama=await unwrap(data.wrapped,p),ada=new Set(ring.map(k=>k.fp));ring=[...lama.filter(k=>!ada.has(k.fp)),...ring].slice(-RING_MAX);simpan=data.wrapped.lama}catch(e){simpan=data.wrapped.lama||data.wrapped}
  const baru=ring.some(k=>!st.ring.some(x=>x.fp==k.fp));if(baru){st.ring=ring;kc.clear();if(!await saveRing())return}
  const w=await wrap(ring,p);if(simpan)w.lama=simpan;
  if(baru&&window.nxMuat)setTimeout(nxMuat,500);const{error}=await SB().from('e2e_backup').upsert({user_id:st.uid,wrapped:w,updated_at:new Date().toISOString()});if(error)console.warn('E2E cadangan',error)}catch(e){console.warn('E2E cadangan',e)}}
async function pulihAuto(){const p=window.nxPass;if(!p)return false;
 try{const{data,error}=await SB().from('e2e_backup').select('wrapped').eq('user_id',st.uid).maybeSingle();if(error)return null;if(!data)return false;
  const ring=await unwrap(data.wrapped,p);if(!ring.some(k=>k.fp==st.srv))return false;
  const seen=new Set(ring.map(k=>k.fp));st.ring=[...st.ring.filter(k=>!seen.has(k.fp)),...ring].slice(-RING_MAX);kc.clear();
  if(!await saveRing())return false;st.state='ready';return true}catch(e){return false}}
async function setup(){
 const sb=SB(),me=ME();if(!sb||!me||setting)return;setting=1;
 try{
  let auto;const uid=me.id;st={...fresh(),uid,state:'busy'};kc.clear();asked=0;
  try{st.ring=await loadRing(uid)}catch(e){console.warn('E2E load',e);st.ring=[]}
  if(st.uid!=uid)return;
  const{data,error}=await sb.from('e2e_keys').select('pub').eq('user_id',uid).maybeSingle();
  if(st.uid!=uid)return;
  if(error){st.state='off';if(noTbl(error)){st.off=1;warn('Enkripsi belum aktif di server: jalankan e2e.sql di Supabase')}return}
  const sp=data&&okPub(data.pub)?cleanPub(data.pub):null;st.srv=sp?await fpOf(sp):null;
  if(st.ring.length){
   if(sp&&st.ring.some(k=>k.fp==st.srv))st.state='ready';
   else if(!sp){st.state=(await publish(st.ring[st.ring.length-1]))?'ready':'off'}
   else st.state='conflict'}
  else if(!sp){
   const k=await gen();st.ring=[k];
   if(!await saveRing()){st.ring=[];st.state='off';return}
   st.state=(await publish(k))?'ready':'off';
   if(st.state=='ready'&&!window.nxPass)T('🔒 Chat 1-lawan-1 kini dienkripsi ujung-ke-ujung. Buat cadangan kunci di Pengaturan › Keamanan akun')}
  else if(!(auto=await pulihAuto())){st.state='restore';if(!window.nxPass&&!asked){asked=1;setTimeout(()=>window.nxeRestore&&nxeRestore(1),1500)}}
  if(st.state=='conflict')auto=await pulihAuto();
  // baru login & kunci lama tidak bisa dipulihkan: buat kunci baru otomatis
  if(window.nxPass&&auto===false&&(st.state=='restore'||st.state=='conflict'))await nxeRotateOk();
  else await simpanAuto();
 }finally{setting=0}}
setInterval(()=>{const me=ME();
 if(!me||!SB()){if(st.uid){st=fresh();kc.clear()}return}
 if(st.uid!=me.id&&!setting)setup()},1500);

// ---------- tampilan ----------
const label=()=>({ready:'Aktif',restore:'Perlu dipulihkan',conflict:'Kunci tidak cocok',off:'Tidak aktif',busy:'Menyiapkan…',init:'Menyiapkan…'}[st.state]||'');
const safety=async(a,b)=>{
 const[x,y]=[a,b].map(j=>j.x+'.'+j.y).sort(),h=new Uint8Array(await SU.digest('SHA-256',te.encode(x+'|'+y)));
 let n=0n;for(const v of h.subarray(0,25))n=(n<<8n)|BigInt(v);
 return n.toString().padStart(60,'0').slice(-60).match(/.{5}/g)};
const curN=()=>typeof cur=='undefined'?null:cur;
const peerId=()=>(NXO().ids&&NXO().ids()||{})[curN()];
const fld=(id,ph)=>`<input class="fld" id="${id}" type="password" placeholder="${ph}" autocomplete="new-password">`;

window.nxePage=async()=>{
 if(typeof lock=='function'&&lock())return;
 const sb=SB();if(!sb)return T('Server belum terhubung');
 const R=(i,t,d,f)=>rw(i,t,d,f);
 let bk='';
 try{const{data,error}=await sb.from('e2e_backup').select('updated_at').eq('user_id',ME().id).maybeSingle();bk=error?'Tidak bisa dicek':data?'Ada · '+new Date(data.updated_at||Date.now()).toLocaleDateString('id-ID'):'Belum ada'}catch(e){bk='Tidak bisa dicek'}
 const me=st.ring.find(k=>k.fp==st.srv);
 let h=`<p class="mu" style="padding:12px 16px">Pesan, foto, video, file, dan pesan suara di chat 1-lawan-1 dikunci di perangkatmu dan hanya bisa dibuka lawan bicaramu — server hanya menyimpan data teracak. Lokasi, kontak, kapsul waktu, reaksi, polling, mini game, dan chat grup juga ikut dikunci. Yang belum terlindungi: siapa berbicara dengan siapa dan kapan.</p>`
  +`<div class="sec">Status</div>`+R('🔒','Enkripsi ujung-ke-ujung',label()+(me?' · kode kunci '+me.fp.slice(0,8):''),"nxePage()");
 if(st.state=='ready')h+=`<div class="sec">Cadangan kunci</div>`+R('🗝️','Cadangkan kunci',bk+' · dilindungi kata sandi cadangan','nxeBackup()')
  +`<div class="sec">Lanjutan</div>`+R('🔄','Buat kunci baru','Kunci lama tetap dipakai untuk membuka pesan lama','nxeRotate()');
 else if(st.state=='restore'||st.state=='conflict')h+=`<div class="sec">Perbaiki</div>`+R('🗝️','Pulihkan kunci dari cadangan','Cadangan: '+bk,'nxeRestore()')+R('🆕',st.state=='restore'?'Buat kunci baru (pesan lama tidak terbuka)':'Pakai kunci perangkat ini','Ganti kunci milikmu di server','nxeRotate()');
 else if(st.state=='off')h+=`<p class="mu" style="padding:0 16px">Fitur ini belum aktif di server. Admin perlu menjalankan e2e.sql di Supabase.</p>`;
 hal2('Enkripsi ujung-ke-ujung',h,'')};
window.nxeBackup=()=>{
 if(st.state!='ready')return T('Kunci belum siap');
 sheet(`<h3>Cadangkan kunci</h3><p class="mu" style="padding:0 16px">Dengan cadangan, kamu bisa membuka pesan lama setelah ganti HP atau masuk di perangkat baru. Kata sandi ini <b>tidak bisa direset</b> — kalau lupa, cadangan tidak bisa dibuka.</p><div class="pad" style="gap:10px">${fld('nxb1','Kata sandi cadangan (min. 12 karakter)')}${fld('nxb2','Ulangi kata sandi cadangan')}<button class="btn" id="nxbk" onclick="nxeBackupOk()">Simpan cadangan</button></div>`)};
window.nxeBackupOk=async()=>{
 const a=$('#nxb1').value;if(a.length<12)return T('Minimal 12 karakter');if(/^(.)\1*$|^\d+$/.test(a))return T('Jangan hanya angka atau satu huruf berulang');if(a!=$('#nxb2').value)return T('Kata sandi tidak sama');
 const b=$('#nxbk');b.disabled=true;b.textContent='Menyimpan…';
 try{const w=await wrap(st.ring,a),{error}=await SB().from('e2e_backup').upsert({user_id:ME().id,wrapped:w,updated_at:new Date().toISOString()});
  if(error)throw error;sheetX();T('Cadangan kunci tersimpan');if(document.querySelector('#sub.on'))nxePage()}
 catch(e){b.disabled=false;b.textContent='Simpan cadangan';T(noTbl(e)?'Jalankan e2e.sql di Supabase dulu':'Gagal menyimpan cadangan')}};
window.nxeRestore=auto=>{
 if(st.state!='restore'&&st.state!='conflict'&&auto)return;
 sheet(`<h3>Pulihkan kunci</h3><p class="mu" style="padding:0 16px">${auto?'Akunmu sudah punya kunci enkripsi di perangkat lain. ':''}Masukkan kata sandi cadangan untuk membuka pesan lamamu di perangkat ini.</p><div class="pad" style="gap:10px">${fld('nxr1','Kata sandi cadangan')}<button class="btn" id="nxrk" onclick="nxeRestoreOk()">Pulihkan</button><button class="btn g" onclick="sheetX();nxeRotate()">Tidak punya cadangan · buat kunci baru</button></div>`)};
window.nxeRestoreOk=async()=>{
 const p=$('#nxr1').value;if(!p)return T('Isi kata sandi cadangan');
 const b=$('#nxrk');b.disabled=true;b.textContent='Memulihkan…';
 try{
  const{data,error}=await SB().from('e2e_backup').select('wrapped').eq('user_id',ME().id).maybeSingle();
  if(error)throw error;if(!data)throw new Error('none');
  let ring;try{ring=await unwrap(data.wrapped,p)}catch(e){try{ring=await unwrap(data.wrapped.lama,p)}catch(x){b.disabled=false;b.textContent='Pulihkan';return T('Kata sandi cadangan salah')}}
  const seen=new Set(st.ring.map(k=>k.fp));for(const k of ring)if(!seen.has(k.fp)){st.ring.push(k);seen.add(k.fp)}
  st.ring=st.ring.slice(-RING_MAX);kc.clear();await saveRing();
  if(st.ring.some(k=>k.fp==st.srv)){st.state='ready';sheetX();T('Kunci dipulihkan. Pesan baru akan terbuka')}
  else{st.state='conflict';sheetX();T('Cadangan ini lebih lama dari kunci di server. Pilih "Pakai kunci perangkat ini" atau buat kunci baru')}
  if(document.querySelector('#sub.on'))nxePage()}
 catch(e){b.disabled=false;b.textContent='Pulihkan';T(e&&e.message=='none'?'Belum ada cadangan kunci untuk akun ini':'Gagal memulihkan')}};
window.nxeRotate=()=>sheet(`<h3>${st.state=='conflict'?'Pakai kunci perangkat ini?':'Buat kunci baru?'}</h3><p class="mu" style="padding:0 16px">${st.state=='restore'?'Pesan lama yang terenkripsi untuk kunci sebelumnya <b>tidak akan bisa dibuka</b> di perangkat ini. ':''}Lawan bicaramu akan melihat peringatan "kode keamanan berubah" sampai mereka memeriksanya.</p><div class="pad" style="gap:10px"><button class="btn" onclick="nxeRotateOk()">Lanjutkan</button><button class="btn g" onclick="sheetX()">Batal</button></div>`);
window.nxeRotateOk=async()=>{
 sheetX();
 try{
  let k;
  if(st.state=='conflict'&&st.ring.length)k=st.ring[st.ring.length-1];
  else{k=await gen();st.ring.push(k);st.ring=st.ring.slice(-RING_MAX)}
  if(!await saveRing())return;
  kc.clear();
  if(await publish(k)){st.state='ready';simpanAuto();T('Kunci enkripsi diperbarui. Perbarui juga cadangan kuncimu');if(document.querySelector('#sub.on'))nxePage()}}
 catch(e){T('Gagal membuat kunci')}};

// salin kode keamanan (ada cara cadangan bila clipboard ditolak, mis. di WebView)
window.nxeSalin=async t=>{
 try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)return T('Gagal menyalin')}
 T('Kode disalin')};
// kode keamanan per chat
window.nxeInfo=async()=>{
 const id=peerId(),n=curN();if(!id)return T('Chat ini tidak online');
 sheet('<h3>Enkripsi ujung-ke-ujung</h3><p class="mu" style="padding:0 16px">Memuat…</p>');
 const peer=await getPeer(id,true),mk=curKey();
 if(!peer||!mk){sheet(`<h3>Belum terenkripsi</h3><p class="mu" style="padding:0 16px">${!mk?'Enkripsi di perangkatmu belum aktif (lihat Pengaturan › Keamanan akun › Enkripsi).':esc(n)+' belum mengaktifkan enkripsi, jadi pesan ke dia dikirim tanpa enkripsi ujung-ke-ujung. Setelah dia memperbarui aplikasi dan masuk, chat ini otomatis terenkripsi.'}</p>`);return}
 const num=await safety(mk.pub,peer.pub),p=pins()[id]||{};
 sheet(`<h3>🔒 Chat ini terenkripsi</h3><p class="mu" style="padding:0 16px">${p.chg?'⚠️ Kode keamanan '+esc(n)+' berubah (mungkin ia ganti HP atau pasang ulang). ':''}Untuk memastikan tak ada pihak ketiga, cocokkan angka ini dengan yang tampil di HP ${esc(n)} (bacakan lewat telepon atau bertemu langsung). Kalau sama, chat kalian aman.</p><div class="pad" style="gap:10px"><div style="font:600 18px/1.7 ui-monospace,monospace;letter-spacing:1px;text-align:center;word-spacing:6px;user-select:all">${num.slice(0,4).join(' ')}<br>${num.slice(4,8).join(' ')}<br>${num.slice(8,12).join(' ')}</div><div id="nxqr"></div><button class="btn g" onclick="nxeSalin('${num.slice(0,12).join(' ')}')">📋 Salin kode</button><button class="btn g" onclick="nxeQR('${num.join('')}')">Tampilkan QR</button><button class="btn g" onclick="nxeScan('${num.join('')}')">Pindai QR lawan bicara</button><button class="btn" onclick="nxeVerify()">${p.ok?'✓ Sudah terverifikasi':'Tandai sudah cocok'}</button></div>`)};
const lib=(g,src)=>window[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
window.nxeQR=async code=>{try{await lib('qrcode','https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js');
 const q=qrcode(0,'M');q.addData('nxsafe:'+code);q.make();const b=$('#nxqr');
 if(b){b.innerHTML=`<img alt="QR kode keamanan" src="${q.createDataURL(6,12)}" style="display:block;margin:auto;width:220px;max-width:100%;image-rendering:pixelated">`}}catch(e){T('QR gagal dimuat')}};
window.nxeScan=async code=>{const id=peerId();let s;
 try{await lib('jsQR','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js');
  s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
  const b=$('#nxqr');if(!b)throw 0;b.innerHTML='<video playsinline muted style="width:100%;max-height:45vh;border-radius:12px"></video>';
  const v=b.firstChild,c=document.createElement('canvas'),g=c.getContext('2d');v.srcObject=s;await v.play();
  const stop=()=>s.getTracks().forEach(t=>t.stop());
  const tick=async()=>{
   if(!v.isConnected||!v.offsetParent||peerId()!=id)return stop();
   if(v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;g.drawImage(v,0,0);
    const q=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);
    if(q&&q.data.startsWith('nxsafe:')){stop();
     if(q.data=='nxsafe:'+code){T('✓ Kode cocok, chat terverifikasi');nxeVerify()}
     else{b.innerHTML='<p style="text-align:center">⚠️ Kode TIDAK cocok. Jangan kirim hal rahasia.</p>'}return}}
   setTimeout(tick,300)};tick()
 }catch(e){s&&s.getTracks().forEach(t=>t.stop());T('Kamera tidak bisa dibuka')}};
window.nxeVerify=async()=>{const id=peerId(),peer=id&&await getPeer(id);if(!peer)return;const P=pins();P[id]={fp:peer.fp,ok:true};savePins(P);sheetX();T('Ditandai terverifikasi');window.draw&&draw()};

// baris di Keamanan akun & menu chat
const sp0=window.secPage;
if(sp0)window.secPage=async()=>{await sp0();const b=document.querySelector('#sub .body');
 if(b&&SB()&&!b.querySelector('[data-nxe]'))b.insertAdjacentHTML('afterbegin',`<div data-nxe class="sec">Enkripsi</div>`+rw('🔒','Enkripsi ujung-ke-ujung',label(),'nxePage()'))};
const cm0=window.cmenu;
if(cm0)window.cmenu=()=>{cm0();const b=document.querySelector('#sheet .sbox');
 if(b&&peerId())b.insertAdjacentHTML('beforeend',sr('🔒','Enkripsi ujung-ke-ujung',st.state=='ready'?((pins()[peerId()]||{}).chg?'⚠️ Kode keamanan berubah':'Lihat kode keamanan'):label(),'nxeInfo()'))};

// spanduk di atas pesan
const dr0=window.draw;
if(dr0)window.draw=()=>{dr0();
 const id=peerId(),ms=document.getElementById('ms');if(!id||!ms)return;
 const c=st.peers[id],p=pins()[id]||{};
 let t='';
 const aman=st.state=='ready'&&c&&c.pub;
 if(aman)t='';
 else if(st.state=='ready'&&c&&!c.pub)t='🔓 Lawan bicara belum mengaktifkan enkripsi, pesan belum terenkripsi.';
 else if(st.state=='restore'||st.state=='conflict')t='🔓 Kunci enkripsi perlu dipulihkan di perangkat ini. Ketuk untuk memperbaiki.';
 if(t||aman)ms.querySelectorAll('.sysm').forEach(e=>{if(e.textContent.startsWith('Pesan dikirim lewat server'))e.remove()});
 if(t)ms.insertAdjacentHTML('afterbegin',`<button class="nxeb" onclick="${st.state=='restore'||st.state=='conflict'?'nxePage()':'nxeInfo()'}">${t}</button>`)};
const op0=window.openChat;
if(op0)window.openChat=n=>{op0(n);const id=(NXO().ids&&NXO().ids()||{})[n];if(id)getPeer(id).then(()=>{if(curN()==n&&window.draw)draw()}).catch(()=>{})};
const css=document.createElement('style');
css.textContent='#ms:has(.nxeb) .e73{display:none}.nxeb{display:block;margin:6px auto 10px;max-width:92%;border:0;border-radius:12px;padding:7px 12px;font:inherit;font-size:12px;line-height:1.4;text-align:center;background:rgba(255,214,102,.14);color:inherit;opacity:.85;cursor:pointer}';
document.head.appendChild(css);

// bantuan untuk enkripsi grup (fitur58.js): membungkus/membuka kunci pengirim grup dengan kunci pasangan ECDH
async function pairFor(id){const peer=await getPeer(id),mk=curKey();if(!peer||!mk)return null;
 return{key:await shared(mk,peer.pub),sp:{x:mk.pub.x,y:mk.pub.y},rp:{x:peer.pub.x,y:peer.pub.y},fp:peer.fp}}
async function pairOpen(sp,rp,mine){if(!okXY(sp)||!okXY(rp))throw new Error('format');
 const sf=await fpOf(sp),rf=await fpOf(rp),mk=st.ring.find(k=>k.fp==(mine?sf:rf));if(!mk)throw new Error('kunci');
 return shared(mk,mine?rp:sp)}
window.NXE={resave:simpanAuto,gate,consent,noKey,hold,pairFor,pairOpen,peer:getPeer,ready:()=>st.state=='ready',seal,open,openBlob,state:()=>st.state,label,_t:{gen,wrap,unwrap,getPeer,get st(){return st},set st(v){st=v},kc}};
})();
