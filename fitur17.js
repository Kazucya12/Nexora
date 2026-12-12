// NEXORA fitur17: STORY ONLINE (Supabase). Butuh schema_story.sql.
// Story kamu diunggah ke server, dilihat kontak online sesuai privasi, penonton/reaksi asli.
// Kontak lokal (demo) tetap memakai demo bawaan fitur2.js.
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine(),IDS=()=>(NX().ids&&NX().ids())||{};
const GR=/^linear-gradient\([#0-9a-zA-Z,%. ()-]{3,110}\)$/,UN=/^[a-z0-9_]{3,20}$/,HTTPS=/^https:\/\/[^"'\s<>]+$/;
const un=s=>String(s==null?'':s).replace(/&lt;/g,'<');
const RS={},VW={},names={},seenV=new Set(),busyP=new Set();
let loading=0,subSb=null,subFor=null,chS=null,cleaned=null,lt=0;
const nameOf=id=>{for(const[n,i]of Object.entries(IDS()))if(i==id)return n;return names[id]||null};
const temp=e=>!navigator.onLine||/fetch|network|load failed|timeout/i.test((e&&e.message)||'');

// ---------- ambil story kontak ----------
const conv=(x,n)=>({
 id:'s'+x.id,srv:x.id,n,type:['foto','video','teks'].includes(x.kind)?x.kind:'teks',
 text:esc(x.body||''),cap:esc(x.caption||''),bg:GR.test(x.bg||'')?x.bg:BGS[0],
 mus:Number.isInteger(x.mus)&&x.mus>=0&&x.mus<MUS.length?x.mus:-1,
 w:Date.parse(x.created_at),priv:x.priv,pl:[],hl:x.hl?1:0,mp:x.media_path||null,ap:x.audio_path||null,real:1,
 fid:x.media_path?'rs:'+x.id:null,mf:x.audio_path?'rs:a'+x.id:0});
async function load(){
 const sb=SB(),m=ME();if(!sb||!m||loading)return;loading=1;
 try{
  const ids=Object.values(IDS());if(!ids.length)return;
  const since=new Date(Date.now()-864e5).toISOString();
  const{data,error}=await sb.from('stories').select('*').in('owner',ids).gte('created_at',since).order('created_at');
  if(error||!data)return;
  const R={};
  for(const x of data){const n=nameOf(x.owner);if(!n||!x.client_id)continue;
   const s=conv(x,n),old=((RS[n]||[]).find(o=>o.srv==s.srv));
   if(old&&old.signed){s.d=old.d;s.signed=old.signed}
   (R[n]=R[n]||[]).push(s)}
  Object.keys(RS).forEach(k=>delete RS[k]);Object.assign(RS,R);
  sbar()}
 finally{loading=0}}
async function sign(L){
 const sb=SB();if(!sb)return;
 await Promise.all(L.map(async s=>{
  if(s.signed&&Date.now()-s.signed<3e6)return;
  try{
   if(s.mp){const{data}=await sb.storage.from('stories').createSignedUrl(s.mp,3600),u=data&&data.signedUrl;
    if(u&&HTTPS.test(u)){if(s.type=='foto')s.d=u;else UC.set(s.fid,u)}}
   if(s.ap){const{data}=await sb.storage.from('stories').createSignedUrl(s.ap,3600),u=data&&data.signedUrl;
    if(u&&HTTPS.test(u))UC.set(s.mf,u)}
   s.signed=Date.now()}
  catch(e){}}))}

// ---------- tanda sudah dilihat ----------
const seenMap=()=>S().nxsv||{};
function markSeen(s){
 const sv={...seenMap()};
 if(!sv[s.srv]){sv[s.srv]=1;const k=Object.keys(sv);if(k.length>400)k.slice(0,k.length-400).forEach(x=>delete sv[x]);sS({nxsv:sv})}
 if(!seenV.has(s.srv)){seenV.add(s.srv);const sb=SB(),m=ME();
  sb&&m&&sb.from('story_views').upsert({story_id:s.srv,viewer:m.id},{onConflict:'story_id,viewer',ignoreDuplicates:true}).then(()=>{},()=>{})}}
function upView(s,o){const sb=SB(),m=ME();
 sb&&m&&sb.from('story_views').upsert({story_id:s.srv,viewer:m.id,...o},{onConflict:'story_id,viewer'}).then(()=>{},()=>{})}

// ---------- baris story di beranda ----------
window.sbar=()=>{
 const e=document.querySelector('.stories');if(!e)return;
 const m=myS(),sn=S().seen||{},day=new Date().toDateString(),sv=seenMap();
 let h=`<div onclick="${m.length?"sview('me',0)":'snew()'}"><span class="ring ${m.length?'':'no'}">${av(me,56)}</span><br>Story Kamu</div><div onclick="snew()"><span class="ring no"><div class="av" style="width:56px;height:56px;font-size:24px;background:var(--card)">＋</div></span><br>Tambah</div>`;
 const ks=K.filter(k=>!(S().hid||[]).includes(k)&&!blk(k)).map(k=>{
  const rl=RS[k];
  if(rl&&rl.length)return{k,un:rl.some(s=>!sv[s.srv])};
  if(IDS()[k])return null;
  return demoS(k)?{k,un:sn[k]!=day}:null}).filter(Boolean);
 ks.sort((a,b)=>(b.un?1:0)-(a.un?1:0));
 ks.forEach(x=>{h+=`<div onclick="sview('${x.k}',0)"><span class="ring ${x.un?'':'seen'}">${av(x.k,56)}</span><br>${x.k.slice(0,9)}</div>`});
 e.innerHTML=h;
 const f=S().foto;if(f){const a=e.querySelector('.av');a.style.background=`url(${f}) center/cover`;a.textContent=''}};

// ---------- lihat story kontak ----------
const sv0=window.sview;
window.sview=async(who,i)=>{
 if(who=='me'||!RS[who]||!RS[who].length)return sv0(who,i);
 if(blk(who))return;
 const L=RS[who].slice();await sign(L);
 const sv=seenMap(),first=L.findIndex(s=>!sv[s.srv]);
 SV={who,L,i:first>=0?first:Math.min(i||0,L.length-1)};sshow()};
const ss1=window.sshow;
window.sshow=()=>{
 ss1();const s=SV&&SV.L[SV.i];if(!s||!s.srv)return;
 if(SV.who=='me')loadViews(s).then(()=>updEye(s));
 else markSeen(s)};
function updEye(s){
 const b=document.querySelector('#story .svr button[aria-label="Penonton"]');
 if(b&&SV&&SV.L[SV.i]===s)b.textContent='👁 '+(VW[s.srv]||[]).length}

// ---------- penonton asli (story saya) ----------
async function loadViews(s){
 const sb=SB();if(!sb||!s.srv)return;
 const{data,error}=await sb.from('story_views').select('viewer,rx,rp,seen_at').eq('story_id',s.srv).order('seen_at');
 if(error||!data)return;
 const miss=[...new Set(data.map(v=>v.viewer).filter(v=>!nameOf(v)))];
 if(miss.length){const{data:P}=await sb.from('profiles').select('id,username').in('id',miss);
  (P||[]).forEach(p=>{if(UN.test(p.username))names[p.id]='@'+p.username})}
 VW[s.srv]=data.map(v=>({n:nameOf(v.viewer)||'Pengguna',w:Date.parse(v.seen_at),
  rx:String(v.rx||'').replace(/[<>&"']/g,'').slice(0,8),rp:esc(String(v.rp||'').slice(0,200))}))}
const svs0=window.svs;
window.svs=s=>s&&s.srv?(VW[s.srv]||[]):(ME()?[]:svs0(s));
const sw0=window.sviews;
window.sviews=async()=>{
 const s=SV&&SV.L[SV.i];if(s&&s.srv)await loadViews(s);
 sw0();
 if(s&&s.srv){const p=document.querySelector('#sheet .sbox p:last-of-type');if(p&&/disimulasikan/.test(p.textContent))p.textContent='Daftar penonton asli dari server.'}};

// ---------- reaksi, balasan, sorotan, hapus ----------
const rx0=window.srx;
window.srx=r=>{const s=SV&&SV.who!='me'&&SV.L[SV.i];rx0(r);if(s&&s.srv)upView(s,{rx:r})};
const rp0=window.srp;
window.srp=()=>{const s=SV&&SV.who!='me'&&SV.L[SV.i],i=document.getElementById('sri'),v=i&&i.value.trim();rp0();if(s&&s.srv&&v)upView(s,{rp:v.slice(0,200)})};
const shl0=window.shl;
window.shl=()=>{const s=SV&&SV.L[SV.i];shl0();const sb=SB();
 if(s&&s.srv&&sb)sb.from('stories').update({hl:!!s.hl}).eq('id',s.srv).then(()=>{},()=>{})};
const sd0=window.sdel;
window.sdel=()=>{const s=SV&&SV.L[SV.i];sd0();if(s&&s.srv)rmSrv(s)};
async function rmSrv(s){
 const sb=SB(),m=ME();if(!sb||!m)return;
 try{await sb.storage.from('stories').remove([m.id+'/'+s.id+'-m',m.id+'/'+s.id+'-a']);
  await sb.from('stories').delete().eq('id',s.srv)}catch(e){}}

// ---------- unggah story sendiri ----------
async function push(r){
 const sb=SB(),m=ME();
 if(!sb||!m||!r||r.srv||r.priv=='me'||busyP.has(r.id)||(r.tries||0)>=4)return;
 busyP.add(r.id);
 const mark=f=>{const st=S().stories||[],a=st.find(x=>x.id==r.id);if(a){f(a);sS({stories:st})}f(r)};
 try{
  const base=m.id+'/'+r.id;let mp=null,ap=null;
  const up=async(path,b)=>{
   if(b.size>52428800)throw new Error('File lebih dari 50 MB');
   const{error}=await sb.storage.from('stories').upload(path,b,{contentType:b.type||'application/octet-stream',upsert:true});
   if(error)throw error};
  if(r.type=='foto'){if(!r.d)throw new Error('Foto tidak ditemukan');await up(mp=base+'-m',await(await fetch(r.d)).blob())}
  else if(r.type=='video'){const b=r.fid&&await bGet(r.fid);if(!b)throw new Error('Video tidak ditemukan');await up(mp=base+'-m',b)}
  if(r.mf){const b=await bGet(r.mf);if(b)await up(ap=base+'-a',b)}
  const ids=IDS(),pl=(r.pl||[]).map(n=>ids[n]).filter(Boolean),teks=r.type=='teks';
  const{data,error}=await sb.from('stories').upsert({
   client_id:r.id,kind:r.type,body:teks?un(r.text).slice(0,300):null,caption:teks?null:un(r.cap).slice(0,200)||null,
   bg:teks&&GR.test(r.bg||'')?r.bg:null,mus:r.mus>=0?r.mus:-1,media_path:mp,audio_path:ap,
   priv:r.priv||'all',pl,hl:!!r.hl},{onConflict:'owner,client_id'}).select('id').single();
  if(error)throw error;
  mark(a=>{a.srv=data.id})}
 catch(e){
  if(!temp(e)){mark(a=>{a.tries=(a.tries||0)+1});T('Story gagal diunggah: '+((e&&e.message)||e))}}
 finally{busyP.delete(r.id)}}
const sp0=window.spost;
window.spost=()=>{
 const n0=(S().stories||[]).length;sp0();
 const st=S().stories||[];
 if(st.length>n0){if(ME()&&st[st.length-1].priv!='me')T('Mengunggah story…');push(st[st.length-1])}};
function syncOwn(){
 if(!ME())return;
 (S().stories||[]).filter(s=>Date.now()-s.w<864e5&&!s.srv&&s.priv!='me').forEach(push)}
async function cleanup(){
 const sb=SB(),m=ME();if(!sb||!m||cleaned===m.id)return;cleaned=m.id;
 try{
  const{data}=await sb.from('stories').select('id,client_id').eq('owner',m.id).eq('hl',false).lt('created_at',new Date(Date.now()-864e5).toISOString()).limit(50);
  if(!data||!data.length)return;
  const paths=[];data.forEach(x=>{paths.push(m.id+'/'+x.client_id+'-m',m.id+'/'+x.client_id+'-a')});
  await sb.storage.from('stories').remove(paths);
  await sb.from('stories').delete().in('id',data.map(x=>x.id));if(data.length>=50){cleaned='';setTimeout(cleanup,800)}}
 catch(e){}}

// ---------- story hilang setelah 24 jam (kecuali Sorotan) ----------
function expire(){
 try{
  const now=Date.now(),DAY=864e5;let ch=0;
  for(const k of Object.keys(RS)){const a=RS[k],b=a.filter(s=>now-s.w<DAY);if(b.length!=a.length){ch=1;if(b.length)RS[k]=b;else delete RS[k]}}
  const st=S().stories||[],keep=st.filter(s=>s.hl||now-s.w<DAY);
  if(keep.length!=st.length){sS({stories:keep});ch=1}
  if(ch&&window.sbar)sbar()}
 catch(e){}}
setInterval(expire,6e4);setTimeout(expire,3000);
setInterval(()=>{cleaned=null;cleanup()},36e5);

// ---------- langganan realtime ----------
function boot(){
 const sb=SB(),m=ME();
 if(!sb||!m){subSb=null;subFor=null;return}
 if(subSb===sb&&subFor===m.id)return;
 subSb=sb;subFor=m.id;
 try{
  const tr=()=>{clearTimeout(lt);lt=setTimeout(load,800)};
  chS=sb.channel('story-'+m.id)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'stories'},tr)
   .on('postgres_changes',{event:'*',schema:'public',table:'story_views'},()=>{
    const s=SV&&SV.who=='me'&&SV.L[SV.i];if(s&&s.srv)loadViews(s).then(()=>updEye(s))})
   .subscribe()}
 catch(e){console.warn('story',e)}
 load();syncOwn();cleanup()}
setInterval(boot,1500);
setInterval(()=>{if(!document.hidden&&ME()){load();syncOwn()}},45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ME())load()});
})();
