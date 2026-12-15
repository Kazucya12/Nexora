// ChatHub fitur38: menu ⋮ di penonton story (Pesan, Telepon, Lihat kontak, Notifikasi, Sembunyikan, Laporkan,
// Simpan, Salin teks; untuk story sendiri: Penonton, Sorotan, Hapus) + tombol suka ♥.
(()=>{
const q=s=>document.querySelector(s),A=window.NXO||{};
const SBc=()=>(window.NXO&&NXO.sb&&NXO.sb())||null,IDS=()=>(window.NXO&&NXO.ids&&NXO.ids())||{};
const un=h=>{const t=document.createElement('textarea');t.innerHTML=h||'';return t.value};
const lst=k=>Array.isArray(S()[k])?S()[k]:[];
const LIKE='❤️';

// ---------- menu ⋮ ----------
function closeM(keepHold){const m=q('#nx38m');if(m){m.classList.add('out');setTimeout(()=>m.remove(),180)}if(!keepHold&&SV)SV.hold=0}
function item(ic,t,sub,fn){return`<button class="nx38-i" data-f="${fn}"><span class="ic">${ic}</span><span class="tx"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></button>`}
const ACT={};
function openM(){
 if(!SV||q('#nx38m'))return;const s=SV.L[SV.i],own=SV.who=='me',who=SV.who;SV.hold=1;
 const v=q('#story video');if(v)v.pause();
 const snt=lst('snt').includes(who);
 let h='';
 if(own){
  h=item('👁','Penonton','', 'views')+item(s.hl?'⭐':'☆',s.hl?'Hapus dari Sorotan':'Tambah ke Sorotan','Tampil di profil terus','hl')
   +(s.type=='teks'?'':item('⬇️','Simpan ke galeri','','save'))
   +((s.text||s.cap)?item('📋','Salin teks','','copy'):'')
   +item('🗑️','Hapus postingan','Hapus story ini dari server','del');
 }else{
  h=item('💬','Pesan','','msg')+item('📞','Telepon suara','','call-a')+item('🎥','Telepon video','','call-v')
   +item('👤','Lihat kontak','','info')
   +item(snt?'🔕':'🔔',snt?'Matikan notifikasi':'Dapatkan notifikasi','Beri tahu jika '+who+' posting story','ntf')
   +item('🙈','Sembunyikan','Story '+who+' tidak tampil di beranda','hide')
   +(s.type=='teks'?'':item('⬇️','Simpan ke galeri','','save'))
   +((s.text||s.cap)?item('📋','Salin teks','','copy'):'')
   +item('🚩','Laporkan','','rep');
 }
 const m=document.createElement('div');m.id='nx38m';
 m.innerHTML=`<div class="nx38-bk"></div><div class="nx38-box" role="menu">${own?'<div class="nx38-hd" id="nx38h">Story kamu</div>':''}${h}</div>`;
 document.getElementById('app').appendChild(m);
 m.querySelector('.nx38-bk').onclick=()=>closeM();
 m.querySelector('.nx38-box').onclick=e=>{const b=e.target.closest('.nx38-i');if(!b)return;const f=ACT[b.dataset.f];if(f)f(s,who)};
 if(own)likeCount(s);
}
async function likeCount(s){
 const sb=SBc(),e=q('#nx38h');if(!sb||!s.srv||!e)return;
 try{const{data}=await sb.from('story_views').select('rx').eq('story_id',s.srv);
  if(data&&q('#nx38h')){const n=data.filter(x=>x.rx==LIKE).length;q('#nx38h').textContent='Story kamu · '+data.length+' penonton · ❤️ '+n+' suka'}}catch(e){}}
const leave=()=>{closeM(true);sclose();render()};
ACT.views=()=>{closeM();sviews()};
ACT.hl=()=>{closeM();shl()};
ACT.msg=(s,w)=>{leave();openChat(w)};
ACT['call-a']=(s,w)=>{leave();call(w,'audio')};
ACT['call-v']=(s,w)=>{leave();call(w,'video')};
ACT.info=(s,w)=>{leave();openChat(w);setTimeout(()=>{try{cur=w;window.info11&&info11()}catch(e){}},380)};
ACT.rep=(s,w)=>{closeM();cur=w;repSheet()};
ACT.ntf=(s,w)=>{
 const L=lst('snt'),on=L.includes(w);sS({snt:on?L.filter(x=>x!=w):[...L,w]});closeM();
 T(on?'Notifikasi story '+w+' dimatikan':'Kamu akan diberi tahu saat '+w+' posting story');
 if(!on){try{window.Notification&&Notification.permission=='default'&&Notification.requestPermission()}catch(e){}}};
ACT.hide=(s,w)=>{const L=lst('shid');if(!L.includes(w))sS({shid:[...L,w]});leave();T('Story '+w+' disembunyikan')};
ACT.copy=s=>{closeM();const t=un([s.text,s.cap].filter(Boolean).join('\n'));
 (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>T('Teks disalin'),()=>T('Gagal menyalin'))};
ACT.save=async s=>{closeM();
 try{let u=s.type=='foto'?s.d:await bUrl(s.fid);if(!u)return T('File belum siap');
  try{const r=await fetch(u),b=await r.blob();u=URL.createObjectURL(b)}catch(e){}
  const a=document.createElement('a');a.href=u;a.download='nexora-story-'+Date.now()+(s.type=='video'?'.mp4':'.jpg');document.body.appendChild(a);a.click();a.remove();T('Menyimpan…')}
 catch(e){T('Gagal menyimpan')}};
ACT.del=()=>{
 const b=q('#nx38m .nx38-box');if(!b)return;
 b.innerHTML='<div class="nx38-cf"><b>Hapus story ini?</b><span>Story dihapus dari perangkat dan server, termasuk dari Sorotan.</span><div><button class="nx38-no">Batal</button><button class="nx38-yes">Hapus</button></div></div>';
 b.querySelector('.nx38-no').onclick=()=>closeM();
 b.querySelector('.nx38-yes').onclick=()=>{closeM(true);sdel();if(SV)SV.hold=0}};

// ---------- tombol ⋮ di bar atas + tombol suka ----------
const likes=()=>S().slk||{};
const keyOf=s=>String(s.srv||s.id);
function decorate(){
 if(!SV)return;const s=SV.L[SV.i],own=SV.who=='me';
 const t=q('#story .svt');
 if(t&&!t.querySelector('.nx38-more')){
  const b=document.createElement('button');b.className='ib nx38-more';b.setAttribute('aria-label','Menu story');b.textContent='⋮';b.onclick=openM;
  const x=t.querySelector('button:last-child');x?t.insertBefore(b,x):t.appendChild(b)}
 const row=q('#story .svi');
 if(!own&&row&&s&&!row.querySelector('.nx38-like')){
  const l=document.createElement('button');l.className='nx38-like'+(likes()[keyOf(s)]?' on':'');l.setAttribute('aria-label','Suka');l.textContent=likes()[keyOf(s)]?'♥':'♡';
  l.onclick=()=>toggleLike(s,l);row.appendChild(l)}
}
function toggleLike(s,l){
 const k=keyOf(s),m={...likes()},on=!m[k];if(on)m[k]=1;else delete m[k];
 const ks=Object.keys(m);if(ks.length>300)ks.slice(0,ks.length-300).forEach(x=>delete m[x]);
 sS({slk:m});l.classList.toggle('on',on);l.textContent=on?'♥':'♡';
 if(on){l.classList.remove('pop');void l.offsetWidth;l.classList.add('pop');try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}}
 T(on?'Kamu menyukai story ini':'Suka dibatalkan');
 const sb=SBc(),me=NXO.mine&&NXO.mine();
 if(sb&&me&&s.srv)sb.from('story_views').upsert({story_id:s.srv,viewer:me.id,rx:on?LIKE:''},{onConflict:'story_id,viewer'}).then(()=>{},()=>{})}

const ss0=window.sshow;
window.sshow=()=>{ss0();decorate()};

// ---------- story yang disembunyikan ----------
function hideMuted(){
 const L=lst('shid'),e=q('.stories');if(!e)return;
 if(L.length){e.querySelectorAll(':scope>div[onclick]').forEach(d=>{const m=/sview\('([^']+)'/.exec(d.getAttribute('onclick')||'');if(m&&L.includes(m[1]))d.remove()})}
 const old=e.querySelector('.nx38-hid');if(old)old.remove();
 if(L.length){const d=document.createElement('div');d.className='nx38-hid';d.onclick=hidSheet;d.innerHTML='<span class="ring no"><div class="av" style="width:56px;height:56px;font-size:22px;background:var(--card)">🙈</div></span><br>'+L.length+' tersembunyi';e.appendChild(d)}}
function hidSheet(){
 const L=lst('shid');
 sheet('<h3>Story disembunyikan</h3>'+(L.map(n=>`<div class="row" style="cursor:default">${av(n,40)}<span class="m"><b>${n}</b></span><button class="chip" onclick="nx38show('${n}')">Tampilkan</button></div>`).join('')||'<p class="mu">Tidak ada.</p>'))}
window.nx38show=n=>{sS({shid:lst('shid').filter(x=>x!=n)});sheetX();window.sbar&&sbar();T('Story '+n+' ditampilkan lagi')};
const sb0=window.sbar;
if(typeof sb0=='function')window.sbar=function(){const r=sb0.apply(this,arguments);hideMuted();return r};

// ---------- notifikasi story baru dari kontak pilihan ----------
let last=new Date().toISOString();const told=new Set();
async function poll(){
 if(document.hidden)return;const L=lst('snt');if(!L.length)return;
 const sb=SBc(),ids=IDS(),own=L.map(n=>[n,ids[n]]).filter(x=>x[1]);if(!sb||!own.length)return;
 try{
  const{data}=await sb.from('stories').select('id,owner,created_at').in('owner',own.map(x=>x[1])).gt('created_at',last).order('created_at');
  if(!data||!data.length)return;
  last=data[data.length-1].created_at;
  data.forEach(r=>{if(told.has(r.id))return;told.add(r.id);const n=(own.find(x=>x[1]==r.owner)||[])[0];if(!n)return;
   T('🔔 '+n+' membagikan story baru');try{navigator.vibrate&&navigator.vibrate([30,40,30])}catch(e){}
   try{window.Notification&&Notification.permission=='granted'&&new Notification('ChatHub',{body:n+' membagikan story baru'})}catch(e){}});
  window.sbar&&sbar()}catch(e){}}
setInterval(poll,45000);
})();
