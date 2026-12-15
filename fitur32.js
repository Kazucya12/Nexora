// ChatHub fitur32: Profil bergaya Instagram dengan Daftar teman.
(()=>{
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I={plus:sv('<path d="M12 4v16M4 12h16"/>'),lock:sv('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
 down:sv('<path d="m6 9 6 6 6-6"/>'),qr:sv('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>'),
 menu:sv('<path d="M3 6h18M3 12h18M3 18h18"/>'),add:sv('<circle cx="10" cy="8" r="4"/><path d="M2 20c0-4 4-6 8-6s8 2 8 6M19 6v6M16 9h6"/>'),
 grid:sv('<path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>'),video:sv('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m10 8 6 4-6 4Z"/>'),
 media:sv('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>')};
let TAB=0;
const MOOD=['😄 Senang','😌 Santai','🔥 Semangat','💖 Romantis','🌧️ Sendu','🎯 Fokus','😴 Capek','🌙 Misterius'];
const uname=()=>me.toLowerCase().replace(/[^a-z0-9_]/g,'')||'pengguna';
const foto=()=>(X().foto||S().foto||'');
const pasang=(el,f)=>{if(f&&el){el.style.background=`url("${f}") center/cover`;el.textContent=''}};

function media(){const kunci=(S().f8||{}).cl||[],A=[];
 for(const n in M){if(kunci.includes(n))continue;M[n].forEach(m=>{if(m.del||m.gone||m.once)return;
  if(m.img&&/^(data:image|https:)/.test(m.img))A.push({d:m.img});else if(m.vid)A.push({ic:'▶',t:'Video'});else if(m.file)A.push({ic:'📄',t:m.file.name})})}
 return A.reverse()}

function grid(){
 const el=$('#p32grid');if(!el)return;
 const st=myS().slice().sort((a,b)=>b.w-a.w);
 const L=TAB==0?st.filter(s=>s.type!='video'):TAB==1?st.filter(s=>s.type=='video'):media();
 const E=[['Belum ada postingan','Buat story pertamamu.','Buat story'],['Belum ada video','Video story-mu muncul di sini.','Unggah video'],['Belum ada media','Foto dan file dari obrolan muncul di sini.','']][TAB];
 if(!L.length){el.innerHTML=`<div class="p32empty"><b>${E[0]}</b><span>${E[1]}</span>${E[2]?`<button>${E[2]}</button>`:''}</div>`;
  const b=el.querySelector('button');b&&(b.onclick=()=>snew());return}
 el.innerHTML=`<div class="p32grid">${L.map((x,i)=>{
  if(TAB==2)return`<button data-i="${i}">${x.d?'':`<span>${x.ic}</span><small>${esc(String(x.t||'').slice(0,16))}</small>`}</button>`;
  return`<button data-i="${i}">${x.type=='teks'?`<small class="tx">${esc(String(x.text||'').slice(0,60))}</small>`:x.type=='video'?'<span>▶</span>':''}</button>`}).join('')}</div>`;
 el.querySelectorAll('button').forEach(b=>{const x=L[b.dataset.i];
  if(TAB==2){pasang(b,x.d);b.setAttribute('aria-label','Buka media');b.onclick=()=>sub('berkas');return}
  if(x.type=='foto')pasang(b,x.d);else if(x.type=='teks')b.style.background=x.bg||'var(--card)';
  b.setAttribute('aria-label','Buka story');b.onclick=()=>{SV={who:'me',L,i:+b.dataset.i};sshow()}})}

function akunSheet(){sheet(`<h3>@${uname()}</h3>`+sr('✏️','Edit profil','',"sheetX();lock()||sub('edit')")+sr('⚙️','Pengaturan','','sheetX();nxSet()')+sr('🚪',guest?'Daftar akun':'Keluar dari akun','','sheetX();keluar()'))}

function profil(){
 const p=$('#p3');if(!p)return;
 // ikon Profil di menu bawah = foto sendiri
 const nb=$('#nav [data-t="3"] span');
 if(nb){nb.innerHTML=av(me,26);nb.firstElementChild.classList.add('p32nav');pasang(nb.firstElementChild,foto())}
 if(!p.classList.contains('vpro'))return;
 const body=$('#p3 .body'),top=$('#p3 .top');if(!body||!top)return;
 const teman=K.filter(k=>!blk(k)&&(!window.NXFR||NXFR.isF(k))),st=myS(),a=(S().aura&&(!+S().aura.u||+S().aura.u>Date.now()))?MOOD[S().aura.i]:null;

 top.innerHTML=`<button class="ib" data-x="story" aria-label="Buat story">${I.plus}</button>
  <button class="p32user" data-x="akun">${I.lock}<span>${uname()}</span>${I.down}</button>
  <button class="ib" data-x="qr" aria-label="QR profil">${I.qr}</button><button class="ib" data-x="set" aria-label="Pengaturan">${I.menu}</button>`;

 let box=$('#pro32');if(!box){box=document.createElement('div');box.id='pro32';body.prepend(box)}
 box.innerHTML=`<div class="p32head">
   <div class="p32ava"><button class="p32note" data-x="aura">${a?a:'Bagikan mood…'}</button>
    <button class="p32pic" data-x="foto" aria-label="Ganti foto profil">${av(me,92)}</button><button class="p32add" data-x="story" aria-label="Buat story">${I.plus}</button></div>
   <div class="p32info"><b class="p32name">${esc(me)}</b>
    <div class="p32stat"><button data-x="post"><b>${st.length}</b>postingan</button><button data-x="teman"><b>${teman.length}</b>teman</button><button data-x="sorot"><b>${st.filter(s=>s.hl).length}</b>sorotan</button></div></div>
  </div>
  ${bio?`<p class="p32bio">${esc(bio)}</p>`:''}
  <div class="p32act"><button data-x="edit">Edit profil</button><button data-x="bagi">Bagikan profil</button><button data-x="teman" aria-label="Tambah teman">${I.add}</button></div>
  ${window.NXFR&&NXFR.n()?`<button class="p32req" data-x="req">👋 ${NXFR.n()} permintaan teman · Ketuk untuk menjawab</button>`:''}
  <div id="p32hl"></div>
  <div class="p32sec"><b>Daftar teman</b><button data-x="semua">Lihat semua</button></div>
  <div class="p32friends" data-noswipe>${teman.map((k,i)=>{const c=C.find(x=>x.n==k);return`<div class="p32card">${av(k.replace(/^@/,'')||k,84)}<b>${esc(k)}</b><span>${c&&c.on?'Online':'Teman ChatHub'}</span><button data-f="${i}">Kirim pesan</button></div>`}).join('')}
   <div class="p32card cari"><div class="p32plus">${I.add}</div><b>${teman.length?'Cari teman':'Belum ada teman'}</b><span>Temukan lewat username</span><button data-x="teman">Tambah teman</button></div></div>
  <div class="p32tabs" role="tablist">${[['grid','Postingan'],['video','Video'],['media','Media chat']].map((t,i)=>`<button role="tab" aria-label="${t[1]}" aria-selected="${TAB==i}" data-t="${i}">${I[t[0]]}</button>`).join('')}</div>
  <div id="p32grid"></div>`;

 pasang(box.querySelector('.p32pic .av'),foto());
 const hl=$('#hlbox');hl&&$('#p32hl').appendChild(hl);

 const act={story:()=>snew(),akun:akunSheet,qr:()=>qrOpen(),set:()=>nxSet(),aura:()=>auraSheet(),
  foto:()=>lock()||pilihFoto(d=>{setX({foto:d});render()}),edit:()=>lock()||sub('edit'),bagi:()=>nxShare(),
  teman:()=>sub('kon'),req:()=>frSheet(),post:()=>$('#p32grid').scrollIntoView({behavior:'smooth'}),
  sorot:()=>hlPick(),
  semua:()=>{if(!teman.length)return sub('kon');sheet('<h3>Daftar teman</h3>'+teman.map((k,i)=>sr('👤',esc(k),'',`p32chat(${i})`)).join(''))}};
 p.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>act[b.dataset.x]());
 window.p32chat=i=>{sheetX();openChat(teman[i])};
 box.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>openChat(teman[b.dataset.f]));
 box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{TAB=+b.dataset.t;box.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-selected',x==b));grid()});
 grid()}

const rd=window.render;window.render=()=>{rd();profil()};
if($('#main').classList.contains('on'))render();
})();
