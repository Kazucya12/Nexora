// NEXORA fitur59: riwayat panggilan - hapus (satu / semua / sesuai filter) + blokir panggilan suara & video call per kontak.
// Daftar blokir panggilan disimpan di S().cb = { '@user': 'all' | 'video' } (terpisah dari blokir kontak biasa).
(()=>{
const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KB=()=>S().cb||{};
const nm=c=>c.ps&&c.ps.length>1?c.ps.slice(0,2).join(', ')+(c.ps.length>2?' +'+(c.ps.length-2):''):(c.title||c.n||'');
const one=c=>c&&c.ps&&c.ps.length==1?c.ps[0]:null;
const tp=t=>t=='video'?'video':'audio';
const refresh=()=>{try{if(typeof tab!='undefined'&&tab==1)window.p1()}catch(e){}};

// true kalau panggilan jenis `type` dari/ke kontak `n` diblokir
window.cbk=(n,type)=>{const v=KB()[n];return v=='all'||(v=='video'&&tp(type)=='video')};

// ---------- hapus ----------
function setCalls(L){sS({calls:L});refresh()}
window.cdel=id=>{setCalls(callsL().filter(c=>c.id!=id));T('Dihapus dari riwayat')};
window.cdelWho=id=>{const c=callsL().find(x=>x.id==id);if(!c)return;const k=nm(c);
 setCalls(callsL().filter(x=>nm(x)!=k));T('Riwayat dengan '+k+' dihapus')};
window.cdelFilter=()=>{
 const f=c=>cfl==1?c.dir=='miss':cfl==2?c.dir=='in':cfl==3?c.dir=='out':true;
 const n=callsL().filter(f).length;if(!n)return T('Tidak ada riwayat untuk dihapus');
 sheet(`<h3>Hapus ${n} riwayat?</h3><p class="mu">Riwayat yang dihapus tidak bisa dikembalikan.</p>
 <button class="row cd-danger" onclick="sheetX();cdelDo()"><span class="ico">🗑️</span><span class="m"><b>Ya, hapus</b></span></button>
 <button class="row" onclick="sheetX()"><span class="ico">✖</span><span class="m"><b>Batal</b></span></button>`)};
window.cdelDo=()=>{const f=c=>cfl==1?c.dir=='miss':cfl==2?c.dir=='in':cfl==3?c.dir=='out':true;
 setCalls(callsL().filter(c=>!f(c)));T('Riwayat dihapus')};

// ---------- blokir ----------
function setCb(n,v){const o={...KB()};if(v)o[n]=v;else delete o[n];sS({cb:o});refresh()}
window.cblock=(id,v)=>{const c=callsL().find(x=>x.id==id),n=one(c);if(!n)return;
 setCb(n,v);T(v=='video'?'Video call dari '+n+' diblokir':'Panggilan dari '+n+' diblokir')};
window.cunblock=id=>{const c=callsL().find(x=>x.id==id),n=one(c);if(!n)return;setCb(n,null);T('Blokir panggilan dibuka')};
window.cunblockN=i=>{const n=Object.keys(KB())[i];if(n==null)return;setCb(n,null);T('Blokir panggilan dibuka');cblList()};

// ---------- menu per baris ----------
window.clMenu59=id=>{const c=callsL().find(x=>x.id==id);if(!c)return;
 const n=one(c),v=n?KB()[n]:null;
 let h=`<h3>${E(nm(c))}</h3>`;
 h+=sr('🗑️','Hapus dari riwayat','',`cdel('${id}')`);
 h+=sr('🧹','Hapus semua riwayat dengan kontak ini','',`cdelWho('${id}')`);
 if(n){
  if(v)h+=sr('✅','Buka blokir panggilan',v=='video'?'Saat ini: video call diblokir':'Saat ini: suara & video diblokir',`cunblock('${id}')`);
  else{h+=sr('🚫','Blokir panggilan suara & video','Panggilan dari dan ke kontak ini ditolak',`cblock('${id}','all')`);
       h+=sr('📵','Blokir video call saja','Panggilan suara tetap bisa',`cblock('${id}','video')`)}
 }
 sheet(h)};

// ---------- menu header ----------
window.cmenuTop=()=>{
 const nb=Object.keys(KB()).length,f=['semua','tak terjawab','masuk','keluar'][cfl||0];
 sheet('<h3>Riwayat panggilan</h3>'
  +sr('🗑️',cfl?'Hapus riwayat '+f:'Hapus semua riwayat','','cdelFilter()')
  +sr('🚫','Panggilan diblokir',nb?nb+' kontak':'Belum ada','cblList()'))};
window.cblList=()=>{const k=Object.keys(KB());
 sheet('<h3>Panggilan diblokir</h3>'+(k.length?k.map((n,i)=>`<div class="row" style="cursor:default">${av(n,40)}<span class="m"><b>${E(n)}</b><span class="mu">${KB()[n]=='video'?'Video call diblokir':'Suara & video diblokir'}</span></span><button class="chip" onclick="cunblockN(${i})">Buka blokir</button></div>`).join(''):'<p class="mu">Belum ada kontak yang panggilannya diblokir.</p>'))};

// ---------- sisipkan tombol ke daftar riwayat ----------
const p23=window.p1;
window.p1=()=>{p23();
 const top=document.querySelector('#p1 .top');
 if(top&&!top.querySelector('.cd-more')){const b=document.createElement('button');b.className='ib cd-more';b.setAttribute('aria-label','Menu riwayat panggilan');b.textContent='⋮';b.onclick=()=>cmenuTop();top.insertBefore(b,top.lastElementChild)}
 document.querySelectorAll('#p1 .tl-card').forEach(card=>{
  const m=(card.innerHTML.match(/tlCall\('([^']+)'/)||[])[1];if(!m)return;
  const c=callsL().find(x=>x.id==m),n=one(c);
  if(n&&KB()[n]){const s=card.querySelector('.tl-info span');if(s&&!s.querySelector('.cd-bl'))s.insertAdjacentHTML('beforeend',' · <em class="cd-bl">🚫 Diblokir</em>')}
  if(!card.querySelector('.cd-dots')){const b=document.createElement('button');b.className='tl-btn cd-dots';b.setAttribute('aria-label','Opsi panggilan');b.textContent='⋮';b.onclick=()=>clMenu59(m);card.appendChild(b)}})};
refresh();

// ---------- tegakkan blokir ----------
const sc9=window.startCall;
window.startCall=o=>{
 if(o&&o.dir=='out'){const n=one(o);if(n&&cbk(n,o.type))return T('Panggilan ke '+n+' diblokir. Buka blokir di riwayat panggilan')}
 if(o&&o.dir=='in'){const n=one(o);if(n&&cbk(n,o.type))return T('Panggilan dari '+n+' diblokir')}
 return sc9(o)};
// (panggilan masuk online ditolak langsung di fitur15.js lewat cbk())
})();
