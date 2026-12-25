// NEXORA fitur58: ENKRIPSI UJUNG-KE-UJUNG UNTUK CHAT GRUP + cadangan paket stiker pribadi.
// Cara kerja grup (model "kunci pengirim", butuh grup-e2e.sql):
// - Tiap pengirim punya kunci AES-256 acak per grup. Kunci itu dibungkus untuk setiap anggota memakai kunci pasangan ECDH
//   milik fitur45 (kunci identitas), lalu disimpan di tabel group_keys. Server hanya melihat data teracak.
// - Yang dienkripsi: teks, foto, stiker, suara, video, file, lokasi, kapsul waktu, polling (+suara/tutup), reaksi, edit, hapus.
// - Kunci diganti otomatis saat ada anggota keluar/dikeluarkan. Anggota baru tidak bisa membuka pesan sebelum ia masuk.
// - Bila ada anggota yang belum mengaktifkan enkripsi (aplikasi lama), pesan grup dikirim tanpa enkripsi dan ada spanduk peringatan.
// - Belum: siapa mengirim ke grup mana, jenis pesan, dan waktu (metadata).
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url||!window.crypto||!crypto.subtle)return;
const NXO=()=>window.NXO||{},SB=()=>NXO().sb&&NXO().sb(),ME=()=>NXO().mine&&NXO().mine();
const te=new TextEncoder(),td=new TextDecoder(),SU=crypto.subtle;
const b64=a=>{a=new Uint8Array(a);let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=a=>[...a].map(x=>x.toString(16).padStart(2,'0')).join('');
const GID=/^[0-9a-f-]{36}$/i,KID=/^[0-9a-f]{16}$/,MIME=/^[\w.+\/-]{1,100}(;codecs=[\w.,]+)?$/;
const DECOY=['🧩','🗳️'];
const LOCK='🔒 Pesan terenkripsi — tidak bisa dibuka di perangkat ini';
let off=0,wt=0;const status={},why={};
const warn=m=>{if(Date.now()-wt<60000)return;wt=Date.now();try{T(m)}catch(e){}};

// ---------- penyimpanan kunci pengirim (di perangkat) ----------
const SK=()=>'nx-gsk-'+(ME()||{}).id;
const load=()=>{try{return JSON.parse(localStorage.getItem(SK()))||{}}catch(e){return{}}};
const store=S=>{try{localStorage.setItem(SK(),JSON.stringify(S))}catch(e){warn('Penyimpanan penuh, kunci grup tidak tersimpan')}};
const kcache=new Map();
async function aes(raw64){const id='r'+raw64;if(kcache.has(id))return kcache.get(id);
 const k=await SU.importKey('raw',unb64(raw64),{name:'AES-GCM'},false,['encrypt','decrypt']);kcache.set(id,k);return k}

// ---------- anggota grup ----------
const mem={};
async function members(gid){const c=mem[gid];if(c&&Date.now()-c.t<45000)return c.ids;
 const{data,error}=await SB().from('group_members').select('user_id').eq('group_id',gid);
 if(error||!data)return null;const ids=data.map(r=>r.user_id);mem[gid]={t:Date.now(),ids};return ids}

// ---------- siapkan kunci pengirim untuk dikirim ----------
const locks={};
function prep(gid){const p=(locks[gid]||Promise.resolve()).catch(()=>{}).then(()=>prep1(gid));locks[gid]=p;return p}
async function prep1(gid){
 try{
  delete why[gid];
  const sb=SB(),me=ME();
  if(off||!sb||!me||!GID.test(gid||'')||!window.NXE||!NXE.ready())return null;
  const ids=await members(gid);if(!ids||!ids.includes(me.id))return null;
  const fps={};
  for(const id of ids){const p=await NXE.peer(id);if(!p||!p.pub){if(NXE.noKey(id)){status[gid]=0;why[gid]=id}return null}fps[id]=p.fp}
  const S=load();let g=S[gid];
  if(g&&Object.keys(g.w||{}).some(i=>!ids.includes(i))){ // ada anggota keluar -> ganti kunci
   g={kid:'',k:'',w:{},old:{...(g.old||{}),[g.kid]:g.k}}}
  if(!g||!g.kid){const old=g&&g.old||{};const keep=Object.keys(old).slice(-7);const o2={};keep.forEach(k=>o2[k]=old[k]);
   g={kid:hex(rnd(8)),k:b64(rnd(32)),w:{},old:o2}}
  const need=ids.filter(i=>g.w[i]!==fps[i]);
  if(need.length){
   const raw=unb64(g.k),rows=[];
   for(const id of need){const pr=await NXE.pairFor(id);if(!pr)return null;const iv=rnd(12);
    const ct=await SU.encrypt({name:'AES-GCM',iv,additionalData:te.encode(`${gid}|${me.id}|${id}|${g.kid}`)},pr.key,raw);
    rows.push({group_id:gid,sender:me.id,recipient:id,kid:g.kid,wrapped:{v:1,sp:pr.sp,rp:pr.rp,iv:b64(iv),ct:b64(ct)}})}
   const{error}=await sb.from('group_keys').upsert(rows,{onConflict:'group_id,sender,recipient,kid'});
   if(error){if(/relation|schema cache|does not exist|group_keys/i.test(error.message)){off=1;warn('Enkripsi grup belum aktif di server: jalankan grup-e2e.sql di Supabase')}return null}
   need.forEach(i=>g.w[i]=fps[i])}
  S[gid]=g;store(S);status[gid]=1;
  // APK: titipkan kunci kirim grup ke Android supaya "Balas" di notifikasi bisa terenkripsi
  const N=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.NxBridge;
  if(N&&N.e2eKey)N.e2eKey({from:'g:'+gid,data:JSON.stringify({me:me.id,gid,kid:g.kid,key:g.k})}).catch(()=>{});
  return{gid,kid:g.kid,key:await aes(g.k)}
 }catch(e){console.warn('NXG prep',e);return null}}

const A=(gid,sender,cid,kind,kid,t)=>te.encode(`${gid}|${sender}|${cid}|${kind}|${kid}|${t}`);

// enkripsi blob (suara/video/file) sebelum diunggah
async function encBlob(gk,cid,kind,blob){
 const me=ME(),iv=rnd(12);gk.bt=blob.type||'';
 const ct=await SU.encrypt({name:'AES-GCM',iv,additionalData:A(gk.gid,me.id,cid,kind,gk.kid,'b')},gk.key,await blob.arrayBuffer());
 return new Blob([iv,ct],{type:'application/octet-stream'})}

// enkripsi baris group_messages (mengubah `row` di tempat). Mengembalikan true bila siap dikirim.
async function seal(gk,row,isBlob){
 const me=ME(),sb=SB();let imgK;
 if(row.img){ // foto/stiker dikirim sebagai file terenkripsi
  const b=await(await fetch(row.img)).blob();if(!/^image\//.test(b.type))throw new Error('gambar');
  imgK=row.kind;row.kind='file';isBlob=true;
  const enc=await encBlob(gk,row.client_id,'file',b);
  const up=await sb.storage.from('media').upload(`g/${gk.gid}/${me.id}/${row.client_id}`,enc,{contentType:'application/octet-stream'});
  if(up.error&&!/exist|duplicate/i.test(up.error.message))throw up.error;
  row.img=null;row.meta=row.meta&&row.meta.snd?{snd:row.meta.snd}:null}
 const pay={b:row.body==null?null:row.body,m:row.meta||null};
 if(imgK)pay.k=imgK;if(isBlob)pay.t=gk.bt||'';
 const iv=rnd(12),ct=await SU.encrypt({name:'AES-GCM',iv,additionalData:A(gk.gid,me.id,row.client_id,row.kind,gk.kid,'m')},gk.key,te.encode(JSON.stringify(pay)));
 row.meta={e2g:{v:1,k:gk.kid,iv:b64(iv),ct:b64(ct),b:isBlob?1:0}};
 if(row.kind=='text'&&!DECOY.includes(row.body))row.body='🔒 Pesan terenkripsi';
 return true}

// ---------- terima ----------
const rk=new Map();
async function getKey(gid,sender,kid){
 if(!KID.test(kid||''))throw new Error('kid');
 const ck=`${gid}|${sender}|${kid}`;if(rk.has(ck))return rk.get(ck);
 const me=ME(),sb=SB();let key=null;
 if(sender==me.id){const g=load()[gid];if(g){const raw=g.kid==kid?g.k:(g.old||{})[kid];if(raw)key=await aes(raw)}}
 if(!key){
  let data=null;
  for(let i=0;i<3&&!data;i++){
   const r=await sb.from('group_keys').select('wrapped').eq('group_id',gid).eq('sender',sender).eq('recipient',me.id).eq('kid',kid).maybeSingle();
   data=r.data;if(!data)await new Promise(ok=>setTimeout(ok,600))}
  if(!data)throw new Error('belum ada kunci');
  const w=data.wrapped||{},pk=await NXE.pairOpen(w.sp,w.rp,sender==me.id);
  const raw=await SU.decrypt({name:'AES-GCM',iv:unb64(w.iv),additionalData:te.encode(`${gid}|${sender}|${me.id}|${kid}`)},pk,unb64(w.ct));
  key=await aes(b64(raw))}
 rk.set(ck,key);return key}

function gate(gid,ask){
 if(!window.NXE)return'wait';
 if(!NXE.ready()||!why[gid])return NXE.hold();
 return NXE.consent('g:'+gid+':'+why[gid],'Ada anggota grup yang belum mengaktifkan enkripsi. Kirim ke grup ini TANPA enkripsi?',ask)}

async function open(rows,meId){
 for(const r of rows||[]){
  const e=r&&r.meta&&r.meta.e2g;if(!r||r.sender==meId)continue;
  if(!e){continue}
  try{
   if(e.v!=1||typeof e.iv!='string'||typeof e.ct!='string')throw new Error('format');
   const key=await getKey(r.group_id,r.sender,e.k);
   const pt=await SU.decrypt({name:'AES-GCM',iv:unb64(e.iv),additionalData:A(r.group_id,r.sender,r.client_id,r.kind,e.k,'m')},key,unb64(e.ct));
   const p=JSON.parse(td.decode(pt));
   r.body=p.b==null?r.body:String(p.b);r.meta=p.m&&typeof p.m=='object'?p.m:{};
   r.nxgk=e.k;r.nxgt=MIME.test(p.t||'')?p.t:'';
   if(e.b){if(p.k=='img'||p.k=='stk')r.nxgimg=p.k;else r.nxgb=1}
   status[r.group_id]=1;
  }catch(x){
   r.meta={};
   if(DECOY.includes(r.body))r.nxgskip=1;else{r.kind='text';r.body=LOCK}}}}
async function decBlob(r,b){
 const key=await getKey(r.group_id,r.sender,r.nxgk),buf=new Uint8Array(await b.arrayBuffer());
 if(buf.length<29)throw new Error('data');
 const pt=await SU.decrypt({name:'AES-GCM',iv:buf.slice(0,12),additionalData:A(r.group_id,r.sender,r.client_id,r.kind,r.nxgk,'b')},key,buf.slice(12));
 return new Blob([pt],{type:r.nxgt||''})}

// ---------- spanduk di dalam grup ----------
const dr0=window.draw;
if(dr0)window.draw=()=>{dr0();
 try{const c=typeof C!='undefined'&&typeof cur!='undefined'&&C.find(x=>x.n==cur),ms=document.getElementById('ms');
  if(!c||!c.gid||!ms||ms.querySelector('.nxg'))return;
  const s=status[c.gid];if(s===undefined)return;
  ms.insertAdjacentHTML('afterbegin',`<div class="nxeb nxg">${s?'🔒 Pesan grup ini dienkripsi ujung-ke-ujung.':'🔓 Ada anggota yang belum mengaktifkan enkripsi, pesan grup belum terenkripsi.'}</div>`)}catch(e){}};
// cek status begitu grup dibuka supaya spanduk akurat
const oc0=window.openChat;
if(oc0)window.openChat=n=>{oc0(n);try{const c=C.find(x=>x.n==n);if(c&&c.gid&&window.NXE)prep(c.gid).then(()=>{if(typeof cur!='undefined'&&cur==n&&window.draw)draw()})}catch(e){}};

window.NXG={gate,prep,encBlob,seal,open,decBlob,status:()=>status};

// ---------- cadangan: sertakan paket stiker pribadi ----------
const STK_MAX=24,SIMG=/^image\/(png|gif|webp|jpeg)$/;
let lastD=null;
const bb0=window.bkBuild;
if(typeof bb0=='function')window.bkBuild=async function(w){
 const r=await bb0.apply(this,arguments);
 try{const P=Array.isArray(S().stk)?S().stk:[],out=[];
  for(const s of P.slice(0,STK_MAX)){if(!s||typeof s.fid!='string')continue;const b=await bGet(s.fid);
   if(!b||b.size>2e6)continue;out.push({id:String(s.id),k:s.k=='gif'?'gif':'png',t:b.type,d:b64(await b.arrayBuffer()),snd:s.snd})}
  if(out.length)r.o.stkpack=out}catch(e){}
 return r};
const bd0=window.bkDec;
if(typeof bd0=='function')window.bkDec=async function(){const d=await bd0.apply(this,arguments);lastD=d;return d};
const br0=window.bkRestore;
if(typeof br0=='function')window.bkRestore=async function(){
 lastD=null;const hasil=await br0.apply(this,arguments);
 const d=lastD;lastD=null;
 if(!d||!Array.isArray(d.stkpack)||BKT!=='')return hasil; // BKT kosong = pemulihan sukses
 try{const have=Array.isArray(S().stk)?S().stk.filter(s=>s&&typeof s.fid=='string'):[],ids=new Set(have.map(s=>String(s.id))),add=[];
  for(const s of d.stkpack){if(have.length+add.length>=STK_MAX)break;
   if(!s||!/^[a-z0-9]{1,24}$/i.test(String(s.id))||ids.has(String(s.id))||typeof s.d!='string'||s.d.length>3e6)continue;
   const t=SIMG.test(s.t||'')?s.t:'image/png',fid=await bPut(new Blob([unb64(s.d)],{type:t}));
   add.push({id:String(s.id),fid,k:s.k=='gif'?'gif':'png',...(window.nxSnd&&nxSnd.ok(s.snd)?{snd:s.snd}:{})});ids.add(String(s.id))}
  if(add.length){sS({stk:[...have,...add]});save();T(add.length+' stiker pribadi ikut dipulihkan')}}catch(e){}return hasil};
})();
