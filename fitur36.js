// NEXORA fitur36: MUSIK STORY ala Instagram — pilih lagu, tampil label lagu, lagu ikut diputar di story.
// Sumber lagu: JioSaavn lewat /api/jiosaavn (lagu penuh, id huruf-angka). Cadangan + story lama: iTunes Search API (cuplikan 30 dtk, id angka).
// Tanpa perubahan server/SQL: id lagu + durasi disisipkan sebagai karakter tak terlihat di keterangan (foto/video)
// atau teks (story teks), lalu penonton mengambil data lagunya lewat iTunes lookup (di-cache di perangkat).
(()=>{
const API='https://itunes.apple.com/',RSS='https://rss.applemarketingtools.com/api/v2/id/music/most-played/30/songs.json';
const HTTPS=/^https:\/\/[^"'\s<>]+$/;
const q=s=>document.querySelector(s);
const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=ms=>{const s=Math.round((ms||0)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

// ---------- penanda tak terlihat: "id:detik" ----------
const Z=['\u200b','\u200c','\u200d','\u2060'];
const enc=s=>'\u2063'+[...s].map(c=>{const n=c.charCodeAt(0)&255;return Z[n>>6]+Z[(n>>4)&3]+Z[(n>>2)&3]+Z[n&3]}).join('')+'\u2063';
const dec=s=>{const m=/\u2063([\u200b\u200c\u200d\u2060]+)\u2063/.exec(String(s||''));if(!m||m[1].length%4)return null;
 let o='';for(let i=0;i<m[1].length;i+=4){let n=0;for(let j=0;j<4;j++)n=n*4+Z.indexOf(m[1][i+j]);o+=String.fromCharCode(n)}return o};
const strip=s=>String(s||'').replace(/\u2063[\u200b\u200c\u200d\u2060]*\u2063/g,'');

// ---------- jaringan: fetch, cadangan JSONP ----------
function jsonp(url){return new Promise((ok,no)=>{
 const cb='nxj'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),s=document.createElement('script');
 const done=()=>{clearTimeout(t);delete window[cb];s.remove()},t=setTimeout(()=>{done();no(new Error('timeout'))},9000);
 window[cb]=d=>{done();ok(d)};s.onerror=()=>{done();no(new Error('jsonp'))};
 s.src=url+(url.includes('?')?'&':'?')+'callback='+cb;document.head.appendChild(s)})}
async function J(url){
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);const r=await fetch(url,{signal:c.signal});clearTimeout(t);if(!r.ok)throw new Error('http '+r.status);return await r.json()}
 catch(e){return jsonp(url)}}

// ---------- JioSaavn (lewat /api/jiosaavn di Vercel; di APK lewat NX_API_BASE) ----------
const JU=p=>(window.NX_API_BASE||'')+'/api/jiosaavn?'+p;
async function JA(p,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms||10000);
 try{const r=await fetch(JU(p),{signal:c.signal});if(!r.ok)throw new Error('http '+r.status);return await r.json()}finally{clearTimeout(t)}}
const nj=x=>{if(!x||!x.id||!/^[\w-]{1,40}$/.test(String(x.id)))return null;
 const art=String(x.img||'');
 return{id:String(x.id),t:String(x.title||'Lagu').slice(0,80),a:String(x.artist||'').slice(0,60),art:HTTPS.test(art)?art:'',url:'',ms:0,j:1}};
const isIT=id=>/^\d+$/.test(String(id));
const UC={};// alamat audio JioSaavn (hanya di memori, bisa kedaluwarsa)
async function urlOf(sg){
 if(!sg)return'';if(!sg.j)return sg.url||'';
 if(UC[sg.id]&&UC[sg.id].exp>Date.now())return UC[sg.id].url;
 const d=await JA('action=song&id='+encodeURIComponent(sg.id));
 const u=String(d&&d.url||'');if(!HTTPS.test(u))return'';
 UC[sg.id]={url:u,exp:Date.now()+9e4};
 if(d.title&&!sg.t){sg.t=String(d.title).slice(0,80);sg.a=String(d.artist||'').slice(0,60)}
 return u}

// ---------- data lagu ----------
const norm=x=>{if(!x||!x.previewUrl||!x.trackId||!HTTPS.test(String(x.previewUrl)))return null;
 const art=String(x.artworkUrl100||'').replace('100x100','200x200');
 return{id:String(x.trackId).replace(/\D/g,'').slice(0,15),t:String(x.trackName||'Lagu').slice(0,80),a:String(x.artistName||'').slice(0,60),art:HTTPS.test(art)?art:'',url:String(x.previewUrl),ms:+x.trackTimeMillis||0}};
const SCK='nx-songs';
let SC={};try{SC=JSON.parse(localStorage.getItem(SCK))||{}}catch(e){}
const saveSC=()=>{try{const k=Object.keys(SC);if(k.length>120)k.slice(0,k.length-120).forEach(x=>delete SC[x]);localStorage.setItem(SCK,JSON.stringify(SC))}catch(e){}};
const remember=L=>{L.forEach(s=>{SC[s.id]=s});saveSC();return L};
async function searchIT(term){const d=await J(API+'search?media=music&entity=song&limit=30&country=ID&term='+encodeURIComponent(term));return remember((d.results||[]).map(norm).filter(Boolean))}
async function search(term){
 try{const d=await JA('action=search&q='+encodeURIComponent(term));const L=(Array.isArray(d)?d:[]).map(nj).filter(Boolean);if(L.length)return remember(L)}catch(e){}
 return searchIT(term)}
async function recs(){
 try{const L=await search('lagu indonesia terbaru');if(L.length&&L[0].j)return L}catch(e){}
 try{const d=await J(RSS),ids=((d.feed||{}).results||[]).map(x=>String(x.id).replace(/\D/g,'')).filter(Boolean).slice(0,30);
  if(ids.length){const r=await J(API+'lookup?country=ID&id='+ids.join(','));const L=(r.results||[]).map(norm).filter(Boolean);
   if(L.length){const o={};L.forEach(s=>o[s.id]=s);return remember(ids.map(i=>o[i]).filter(Boolean))}}}
 catch(e){}
 return searchIT('top hits indonesia')}
async function getSong(id){
 if(!isIT(id)){
  const d=await JA('action=song&id='+encodeURIComponent(id));const u=String(d&&d.url||'');
  if(!HTTPS.test(u))throw new Error('none');
  UC[id]={url:u,exp:Date.now()+9e4};
  const sg=nj({id,title:d.title||(SC[id]&&SC[id].t),artist:d.artist||(SC[id]&&SC[id].a),img:d.img||(SC[id]&&SC[id].art)});
  if(!sg)throw new Error('none');sg.url=u;SC[id]={...sg,url:''};saveSC();return sg}
 if(SC[id])return SC[id];
 const d=await Promise.race([J(API+'lookup?country=ID&id='+id),new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),9000))]);
 const sg=(d.results||[]).map(norm).find(Boolean);if(!sg)throw new Error('none');SC[sg.id]=sg;saveSC();return sg}

// ---------- favorit (tersimpan per akun) ----------
const favs=()=>{const f=S().nxfav;return Array.isArray(f)?f.filter(x=>x&&x.id&&(x.j||HTTPS.test(x.url||''))):[]};
const isFav=id=>favs().some(x=>x.id==id);
function togFav(sg){let f=favs();f=f.some(x=>x.id==sg.id)?f.filter(x=>x.id!=sg.id):[sg,...f].slice(0,60);sS({nxfav:f})}

// ---------- pemutar pratinjau (picker & layar buat) ----------
const PA=new Audio();PA.preload='auto';let PM='pick';
PA.ontimeupdate=()=>{if(PM=='clip'&&SN&&SN.song&&PA.currentTime>=(SN.sdur||15))PA.currentTime=0};
const stopPA=()=>{pt++;try{PA.pause()}catch(e){}};
let pt=0;
async function playPA(sg,mode){PM=mode;const my=++pt;let u=sg.url;
 if(sg.j){try{u=await urlOf(sg)}catch(e){u=''}}
 if(my!==pt||!u)return;
 if(PA.dataset.id!=sg.id||PA.src!=u){PA.src=u;PA.dataset.id=sg.id}PA.loop=false;PA.currentTime=0;PA.play().catch(()=>{})}

// ---------- label lagu (muncul di layar story) ----------
function pillEl(sg){
 const e=document.createElement('div');e.className='nxsong';
 e.innerHTML=`<span class="nxs-c">${sg&&sg.art?`<img src="${h(sg.art)}" alt="">`:'🎵'}</span><span class="nxs-m"><b>${h(sg?sg.t:'Memuat lagu…')}</b><small>${h(sg?sg.a:'')}</small></span><span class="nxs-eq"><u></u><u></u><u></u></span>`;
 return e}

// ================= PICKER =================
const TABS=[['rec','Disarankan'],['mood','Suasana hati'],['genre','Genre'],['fav','Favorit']];
const SUB={
 mood:[['Santai','chill acoustic'],['Semangat','upbeat workout'],['Galau','sad ballad'],['Romantis','romantic love songs'],['Pesta','party dance hits'],['Fokus','lofi instrumental']],
 genre:[['Pop','pop hits'],['Hip hop','hip hop'],['Rock','rock hits'],['Dangdut','dangdut'],['Jazz','jazz'],['R&B','r&b soul'],['EDM','edm'],['Akustik','acoustic cover'],['K-Pop','k-pop'],['Indie','indie']]};
let P=null,tok=0,dbt=0;

window.nxPilihLagu=cb=>openPicker(false,cb);
function openPicker(focus,cb){
 {const old=q('#nxpick');if(old){if(old.classList.contains('out'))old.remove();else return}}
 P={tab:'rec',sub:0,term:'',list:[],st:'load',play:'',cb};
 const o=document.createElement('div');o.id='nxpick';
 o.innerHTML=`<div class="nxp-bk"></div><div class="nxp-sh"><div class="nxp-hd" role="button" aria-label="Tutup"><i></i></div>
<div class="nxp-sr"><span>🔍</span><input id="nxpq" placeholder="Cari lagu atau artis" autocomplete="off" enterkeyhint="search"></div>
<div class="nxp-ch" id="nxpc"></div><div class="nxp-ch" id="nxps"></div><div class="nxp-ls" id="nxpl"></div></div>`;
 document.body.appendChild(o);
 o.querySelector('.nxp-bk').onclick=closePicker;o.querySelector('.nxp-hd').onclick=closePicker;
 const inp=o.querySelector('#nxpq');
 inp.oninput=()=>{clearTimeout(dbt);dbt=setTimeout(()=>{P.term=inp.value.trim();load()},450)};
 inp.onkeydown=e=>{if(e.key=='Enter'){clearTimeout(dbt);P.term=inp.value.trim();inp.blur();load()}};
 o.querySelector('#nxpc').onclick=e=>{const b=e.target.closest('button');if(!b)return;P.tab=b.dataset.t;P.sub=0;P.term='';inp.value='';load()};
 o.querySelector('#nxps').onclick=e=>{const b=e.target.closest('button');if(!b)return;P.sub=+b.dataset.i;P.term='';inp.value='';load()};
 o.querySelector('#nxpl').onclick=onList;
 chips();load();if(focus===true)setTimeout(()=>{try{inp.focus()}catch(e){}},250)}

function closePicker(){stopPA();P=null;tok++;const o=q('#nxpick');if(!o)return;o.classList.add('out');setTimeout(()=>o.remove(),270)}

function chips(){
 const c=q('#nxpc'),s=q('#nxps');if(!c||!P)return;
 c.innerHTML=TABS.map(t=>`<button class="nxp-chip ${!P.term&&P.tab==t[0]?'on':''}" data-t="${t[0]}">${t[1]}</button>`).join('');
 const sub=!P.term&&SUB[P.tab];
 s.style.display=sub?'':'none';
 s.innerHTML=sub?SUB[P.tab].map((x,i)=>`<button class="nxp-chip sm ${P.sub==i?'on':''}" data-i="${i}">${h(x[0])}</button>`).join(''):''}

async function load(){
 if(!P)return;const my=++tok;stopPA();P.play='';P.st='load';chips();draw();
 try{
  let L;
  if(P.term)L=await search(P.term);
  else if(P.tab=='fav')L=favs();
  else if(P.tab=='rec')L=await recs();
  else L=await search(SUB[P.tab][P.sub][1]);
  if(my!==tok||!P)return;P.list=L;P.st='ok'}
 catch(e){if(my!==tok||!P)return;P.list=[];P.st='err'}
 draw()}

function draw(){
 const l=q('#nxpl');if(!l||!P)return;
 if(P.st=='load'){l.innerHTML='<p class="nxp-n">Memuat lagu…</p>';return}
 if(P.st=='err'){l.innerHTML='<p class="nxp-n">Tidak bisa memuat lagu. Cek internet kamu.<br><button class="nxp-chip on" data-r="1">Coba lagi</button></p>';return}
 if(!P.list.length){l.innerHTML=`<p class="nxp-n">${P.tab=='fav'&&!P.term?'Belum ada lagu favorit. Ketuk ☆ pada lagu.':'Lagu tidak ditemukan.'}</p>`;return}
 l.innerHTML=P.list.map((s,i)=>`<div class="nxp-r${P.play==s.id?' pl':''}" data-i="${i}"><button class="nxp-cv" data-a="play" aria-label="Putar cuplikan">${s.art?`<img src="${h(s.art)}" alt="" loading="lazy">`:'<em>🎵</em>'}<i>${P.play==s.id?'❚❚':'▶'}</i></button><div class="nxp-m"><b>${h(s.t)}</b><small>${h(s.a)}${s.ms?' · '+fmt(s.ms):''}</small></div><button class="nxp-st" data-a="fav" aria-label="Favorit">${isFav(s.id)?'★':'☆'}</button><button class="nxp-go" data-a="use" aria-label="Pakai lagu ini">➜</button></div>`).join('')}

function onList(e){
 const r=e.target.closest('.nxp-r'),b=e.target.closest('button');
 if(b&&b.dataset.r){load();return}
 if(!r||!b||!P)return;const s=P.list[+r.dataset.i];if(!s)return;
 const a=b.dataset.a;
 if(a=='play'){if(P.play==s.id){stopPA();P.play=''}else{playPA(s,'pick');P.play=s.id}PA.onended=()=>{if(P){P.play='';draw()}};draw()}
 else if(a=='fav'){togFav(s);if(P.tab=='fav'&&!P.term)P.list=favs();draw()}
 else if(a=='use')pick(s)}

function pick(s){
 const cb=P&&P.cb;closePicker();
 if(cb)return cb(s);
 if(SN.mf)bDel(SN.mf);
 SN.mf=0;SN.mus=-1;SN.mfd=0;SN.mfr=0;SN.song=s;SN.sdur=SN.sdur||15;
 scomp();playPA(s,'clip')}

// ================= LAYAR BUAT STORY =================
const sc1=window.scomp;
// editor layar penuh (fitur24): tombol "Cari lagu" masuk ke panel Musik
function decPanel(){
 const ep=q('#story .epanel');if(!ep||!SN||SN.vs)return;
 const row=ep.firstElementChild;
 if(!row||!/smus\(-1\)/.test(row.innerHTML)||row.querySelector('.nxs-pick'))return;
 const f=row.firstElementChild;if(SN.song&&f)f.classList.remove('on');
 const b=document.createElement('button');b.className='chip nxs-pick'+(SN.song?' on':'');
 b.textContent=SN.song?'🎵 Ganti lagu':'🔍 Cari lagu';b.onclick=()=>openPicker(true);
 row.insertBefore(b,row.firstChild);
 if(SN.song){
  const d=document.createElement('div');d.className='erow nxdurrow';
  d.innerHTML='<span class="mu">Durasi lagu</span>'+[10,15,30].map(n=>`<button class="chip${SN.sdur==n?' on':''}" data-d="${n}">${n} dtk</button>`).join('')+'<button class="chip" data-x="1">✕ Hapus lagu</button>';
  d.onclick=e=>{const t=e.target.closest('button');if(!t)return;
   if(t.dataset.x){SN.song=null;stopPA();return scomp()}
   SN.sdur=+t.dataset.d;d.querySelectorAll('[data-d]').forEach(x=>x.classList.toggle('on',x===t))};
  ep.appendChild(d)}}
function editorUI(){
 const sv=q('#story .sv'),ep=q('#story .epanel');if(!sv||!ep)return;

 if(!SN._an){SN._an=1;sv.classList.add('nxin')}
 if(SN.song&&!sv.querySelector('.nxsong'))sv.appendChild(pillEl(SN.song));
 if(!ep._nx){ep._nx=1;new MutationObserver(decPanel).observe(ep,{childList:true})}
 decPanel()}

window.scomp=()=>{
 if(SN&&!SN.vs&&SN.song&&(SN.mf||SN.mus>=0)){SN.song=null;stopPA()}
 sc1();
 if(!SN||SN.vs)return;
 if(q('#story .sv.ed')){editorUI();return}
 const ch=q('#story .scp .chips');if(!ch)return;
 const f=ch.firstElementChild;if(SN.song&&f)f.classList.remove('on');
 const b=document.createElement('button');b.className='chip'+(SN.song?' on':'');b.textContent=SN.song?'🎵 Ganti lagu':'🎵 Pilih lagu';b.onclick=()=>openPicker();
 ch.insertBefore(b,ch.firstChild);
 if(SN.song){
  const host=q('#story .svb');if(host)host.appendChild(pillEl(SN.song));
  const d=document.createElement('div');d.className='chips nxdur';
  d.innerHTML='<span class="nxd-l">Durasi lagu</span>'+[10,15,30].map(n=>`<button class="chip ${SN.sdur==n?'on':''}" data-d="${n}">${n} dtk</button>`).join('')+'<button class="chip" data-x="1">✕ Hapus lagu</button>';
  d.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.x){SN.song=null;stopPA();return scomp()}SN.sdur=+t.dataset.d;scomp()};
  ch.parentNode.insertBefore(d,ch)}};

const sm0=window.smus;if(sm0)window.smus=k=>{if(SN&&SN.song){SN.song=null;stopPA()}return sm0(k)};

const scl0=window.sclose;
window.sclose=()=>{stopPA();return scl0()};

const sp0=window.spost;
window.spost=()=>{
 const s=SN&&SN.song;
 if(!s||SN.vs||(SN.type=='teks'&&!(SN.text||'').trim())){stopPA();return sp0()}
 const mk=enc(s.id+':'+(SN.sdur||15)),t0=SN.text,c0=SN.cap;
 stopPA();
 if(SN.type=='teks')SN.text=(SN.text||'').trim()+mk;else SN.cap=(SN.cap||'').slice(0,100)+mk;
 try{return sp0()}finally{SN.text=t0;SN.cap=c0}};

// ================= LAYAR LIHAT STORY =================
const ss0=window.sshow;
window.sshow=()=>{
 ss0();
 try{
  if(!SV)return;
  const s=SV.L[SV.i];if(!s)return;
  const pl=dec(s.cap)||dec(s.text);
  const cp=q('#story .cap');if(cp&&/\u2063/.test(cp.textContent)){const t=strip(cp.textContent);if(t.trim())cp.textContent=t;else cp.remove()}
  const sx=q('#story .stx');if(sx&&/\u2063/.test(sx.innerHTML))sx.innerHTML=strip(sx.innerHTML);
  const m=/^([\w-]{4,40}):(\d{1,2})$/.exec(pl||'');if(!m)return;
  const id=m[1],D=Math.min(Math.max(+m[2]||15,5),30),me=SV,host=q('#story .sv');if(!host)return;
  const pill=pillEl(null);pill.querySelector('b').textContent='Memuat lagu…';host.appendChild(pill);
  const v=q('#story video');if(v)v.muted=true;
  let ready=0;
  if(!v){clearInterval(SV.iv);SV.e=0;
   SV.iv=setInterval(()=>{
    if(SV!==me){clearInterval(me.iv);return}
    if(SV.hold||q('#sheet.on')||!ready)return;
    SV.e+=60;const p=SV.e/(D*1e3),bar=q('#story .sp2 i:nth-child('+(SV.i+1)+') b');
    if(bar)bar.style.width=Math.min(100,p*100)+'%';
    if(p>=1)sgo(1)},60)}
  getSong(id).then(sg=>{
   if(SV!==me||SV.L[SV.i]!==s)return;
   const np=pillEl(sg);pill.replaceWith(np);
   const a=document.createElement('audio');a.src=sg.url;a.autoplay=true;a.preload='auto';a.onerror=()=>{delete SC[id];saveSC()};
   (q('#story .svb')||host).appendChild(a);a.play().catch(()=>{});ready=1})
  .catch(()=>{if(SV!==me||SV.L[SV.i]!==s)return;const b=pill.querySelector('b');if(b)b.textContent='Lagu tidak tersedia';const e=pill.querySelector('.nxs-eq');if(e)e.remove();ready=1})}
 catch(e){}};
})();
