// NEXORA fitur46: PEMILIH STATUS/STORY MODERN
// - "Buat status" jadi layar penuh: tombol Galeri besar (foto ATAU video sekali pilih), Foto kamera, Rekam video,
//   Teks (pilih warna langsung), Suara, Teman Dekat. Bisa seret-lepas file di desktop.
// - Foto/video dari Teman Dekat ikut memakai pemilih ini (spick), tanpa dialog bawaan peramban.
// - Tab Status: kartu "Status saya" + jalan pintas Foto/Video/Teks/Suara.
// Tidak butuh perubahan server/SQL. Semua alur lama (editor, musik, privasi, posting) tetap dipakai.
(()=>{
const q=s=>document.querySelector(s);
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC={
 x:sv('<path d="M6 6l12 12M18 6 6 18"/>'),
 img:sv('<rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4 4"/>'),
 cam:sv('<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>'),
 vid:sv('<rect x="3" y="6" width="13" height="12" rx="3.5"/><path d="m16 11 5-3v8l-5-3z"/>'),
 txt:sv('<path d="M5 7V5h14v2M12 5v14M9 19h6"/>'),
 mic:sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 star:sv('<path d="m12 3.5 2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.8 6.75 19.6l1-5.8L3.5 9.7l5.9-.9z"/>'),
 pl:sv('<path d="M12 5v14M5 12h14"/>'),
 go:sv('<path d="m9 6 6 6-6 6"/>')};

const MAXV=50e6;
let busy=false;

// ---------- baca file -> data siap pakai ----------
function imgData(f){return new Promise((ok,no)=>{
 const u=URL.createObjectURL(f),g=new Image();
 g.onload=()=>{const s=Math.min(1,800/Math.max(g.width,g.height)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(g.width*s));c.height=Math.max(1,Math.round(g.height*s));
  c.getContext('2d').drawImage(g,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.7))};
 g.onerror=()=>{URL.revokeObjectURL(u);no(new Error('img'))};g.src=u})}

function loading(on){busy=on;const p=q('#nxp');if(p)p.classList.toggle('busy',on)}

async function handle(f){
 if(!f||busy)return;
 const vid=/^video\//.test(f.type),img=/^image\//.test(f.type);
 if(!vid&&!img)return T('Pilih foto atau video');
 if(vid&&f.size>MAXV)return T('Video maksimal 50 MB');
 loading(true);
 try{
  const n={type:vid?'video':'foto',bg:BGS[0],priv:'all',pl:[],mus:-1};
  if(vid)n.fid=await bPut(f);else n.d=await imgData(f);
  SN=n;closeP(true);scomp()}
 catch(e){T(vid?'Video tidak bisa dibuka':'Foto tidak bisa dibuka')}
 finally{loading(false)}}

function pickFile(accept,capture){
 const i=document.createElement('input');i.type='file';i.accept=accept;
 if(capture)i.setAttribute('capture',capture);
 i.onchange=()=>{const f=i.files&&i.files[0];if(f)handle(f)};
 i.click()}

function startText(i){SN={type:'teks',bg:BGS[i||0]||BGS[0],priv:'all',pl:[],mus:-1};closeP(true);scomp()}

// ---------- layar pemilih ----------
function build(){
 let p=q('#nxp');if(p)return p;
 p=document.createElement('section');p.id='nxp';p.setAttribute('role','dialog');p.setAttribute('aria-label','Buat status');
 p.innerHTML=`<div class="nxp-bg"></div>
<header class="nxp-h"><button class="nxp-x" data-a="tutup" aria-label="Tutup">${IC.x}</button><div><b>Status baru</b><small>Hilang otomatis setelah 24 jam</small></div></header>
<div class="nxp-b">
 <button class="nxp-hero" data-a="galeri" aria-label="Pilih foto atau video dari galeri">
  <span class="nxp-col" aria-hidden="true"><i class="f1"></i><i class="f2"></i><i class="f3">${IC.vid}</i></span>
  <span class="nxp-ht"><b>Pilih dari galeri</b><small>Foto atau video, maks. 50 MB</small><em class="nxp-dd">atau seret file ke sini</em></span>
  <span class="nxp-go" aria-hidden="true">${IC.go}</span>
 </button>
 <div class="nxp-g">
  <button class="nxp-t" data-a="kamera" style="--c:#27b0e8"><span>${IC.cam}</span><b>Foto</b><small>Buka kamera</small></button>
  <button class="nxp-t" data-a="rekam" style="--c:#ff5d73"><span>${IC.vid}</span><b>Video</b><small>Rekam sekarang</small></button>
  <button class="nxp-t" data-a="teks" style="--c:#ffb020"><span>${IC.txt}</span><b>Teks</b><small>Tulis saja</small></button>
  <button class="nxp-t" data-a="suara" style="--c:#2fd58a"><span>${IC.mic}</span><b>Suara</b><small>Maks. 30 dtk</small></button>
 </div>
 <div class="nxp-s">Tulis dengan warna</div>
 <div class="nxp-sw" role="list">${BGS.map((b,i)=>`<button role="listitem" data-c="${i}" aria-label="Teks warna ${i+1}" style="background:${b}"><b>Aa</b></button>`).join('')}</div>
 <button class="nxp-r" data-a="dekat"><span class="nxp-ri">${IC.star}</span><span class="nxp-rt"><b>Teman Dekat</b><small>Hanya terlihat oleh daftar pilihanmu</small></span>${IC.go}</button>
</div>
<div class="nxp-ld" aria-live="polite"><i></i><span>Menyiapkan…</span></div>`;
 p.addEventListener('click',e=>{
  const c=e.target.closest('[data-c]');if(c)return startText(+c.dataset.c);
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a;
  if(a=='tutup')return closeP();
  if(a=='galeri')return pickFile('image/*,video/*');
  if(a=='kamera')return pickFile('image/*','environment');
  if(a=='rekam')return pickFile('video/*','environment');
  if(a=='teks')return startText(0);
  if(a=='suara'){closeP(true);return window.nxVS?nxVS():T('Status suara belum tersedia')}
  if(a=='dekat'){closeP(true);return window.cfGo&&cfGo()}});
 // seret-lepas (desktop)
 let dc=0;
 p.addEventListener('dragenter',e=>{e.preventDefault();dc++;p.classList.add('drop')});
 p.addEventListener('dragover',e=>e.preventDefault());
 p.addEventListener('dragleave',()=>{dc=Math.max(0,dc-1);if(!dc)p.classList.remove('drop')});
 p.addEventListener('drop',e=>{e.preventDefault();dc=0;p.classList.remove('drop');const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)handle(f)});
 (q('#app')||document.body).appendChild(p);
 return p}

function openP(){
 if(window.lock&&lock())return;
 const s=q('#sheet');s&&s.classList.remove('on');
 const p=build();p.classList.remove('out');
 p.classList.add('on');
 const g=p.querySelector('.nxp-hero');g&&g.focus({preventScroll:true})}

function closeP(now){
 const p=q('#nxp');if(!p)return;
 if(now){p.classList.remove('on','out');return}
 p.classList.add('out');setTimeout(()=>{p.classList.remove('on','out')},200)}

document.addEventListener('keydown',e=>{if(e.key=='Escape'&&q('#nxp.on')&&!busy)closeP()});

window.snew=()=>{if(window.lock&&lock())return;openP()};

// foto/video dari Teman Dekat (cfPick) memakai pemilih file yang sama
const sp0=window.spick;
window.spick=t=>{
 if(t=='foto')return pickFile('image/*');
 if(t=='video')return pickFile('video/*');
 return sp0?sp0(t):startText(0)};

// ---------- tab Status: kartu "Status saya" ----------
function mine(){try{return typeof myS=='function'?myS():[]}catch(e){return[]}}
function hero(){
 if(typeof tab=='undefined'||tab!=4)return;
 const b=q('#p4 .body');if(!b)return;
 const n=mine().length;
 let h=b.querySelector('.nx46h');
 const html=`<div class="nx46h"><button class="nx46c" data-a="${n?'lihat':'baru'}" aria-label="${n?'Lihat status saya':'Buat status baru'}">
  <span class="nx46a">${typeof av=='function'?av(me,54):''}<i>${IC.pl}</i></span>
  <span class="nx46t"><b>Status saya</b><small>${n?n+' status aktif · ketuk untuk melihat':'Bagikan momen yang hilang dalam 24 jam'}</small></span></button>
  <div class="nx46q"><button data-a="galeri">${IC.img}<span>Foto & video</span></button><button data-a="teks">${IC.txt}<span>Teks</span></button><button data-a="suara">${IC.mic}<span>Suara</span></button></div>
  <div class="nx46s">Pembaruan terbaru</div></div>`;
 if(h)h.outerHTML=html;else b.insertAdjacentHTML('afterbegin',html);
 const w=b.querySelector('.nx46h');
 w.addEventListener('click',e=>{
  const x=e.target.closest('[data-a]');if(!x)return;
  const a=x.dataset.a;
  if(a=='lihat')return sview('me',0);
  if(a=='baru')return snew();
  if(window.lock&&lock())return;
  if(a=='galeri')return pickFile('image/*,video/*');
  if(a=='teks')return startText(0);
  if(a=='suara')return window.nxVS?nxVS():snew()})}

const r0=window.render;
if(r0)window.render=function(){const r=r0.apply(this,arguments);try{hero()}catch(e){}return r};
const sb0=window.sbar;
if(sb0)window.sbar=function(){const r=sb0.apply(this,arguments);try{hero()}catch(e){}return r};
})();
