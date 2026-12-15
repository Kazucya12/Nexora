// ChatHub fitur25: Profil dan Pengaturan jadi dua halaman terpisah.
(()=>{
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ME=sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>');
const GEAR=sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9 7 7m10 10 2.1 2.1M2 12h3m14 0h3M4.9 19.1 7 17M17 7l2.1-2.1"/>');
const QR=sv('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>');
const BACK=sv('<path d="m15 5-7 7 7 7"/>');
let SET=false;
const uname=()=>me.toLowerCase().replace(/[^a-z0-9_]/g,'')||'pengguna';

// media & file dari chat; chat terkunci dan foto sekali lihat tidak ditampilkan di profil
function media(){const kunci=(S().f8||{}).cl||[],A=[];
 for(const n in M){if(kunci.includes(n))continue;M[n].forEach((m,i)=>{if(m.del||m.gone||m.once)return;
  if(m.img)A.push({k:'foto',d:m.img,i});else if(m.vid)A.push({k:'video',i});else if(m.file)A.push({k:'file',i,nm:m.file.name})})}
 return A.reverse()}
const tile=a=>`<button class="pm" onclick="sub('berkas')" aria-label="${a.k}">${a.k=='foto'&&/^(data:image|https:)/.test(a.d)?`<img src="${a.d}" alt="">`:a.k=='video'?'<span>▶</span>':`<span>📄</span><small>${esc(String(a.nm||'').slice(0,14))}</small>`}</button>`;

window.nxShare=async()=>{if(lock())return;const t=`Cari aku di ChatHub: @${uname()}`;
 try{if(navigator.share)return await navigator.share({title:'ChatHub',text:t});await navigator.clipboard.writeText(t);T('Username disalin')}catch(e){if(!e||e.name!='AbortError')T('Tidak bisa membagikan')}};

function susun(){
 const p=$('#p3'),card=$('#p3 .card'),body=$('#p3 .body'),top=$('#p3 .top');if(!p||!card||!body||!top)return;
 p.classList.toggle('vset',SET);p.classList.toggle('vpro',!SET);
 top.innerHTML=SET?`<button class="ib" aria-label="Kembali ke profil" onclick="nxProfil()">${BACK}</button><h3 style="flex:1">Pengaturan</h3>`
  :`<h3 style="flex:1">Profil</h3><button class="ib" aria-label="QR profil" onclick="qrOpen()">${QR}</button><button class="ib" aria-label="Pengaturan" onclick="nxSet()">${GEAR}</button>`;
 // kartu profil
 const share=card.querySelector('.btn.g');if(share)share.onclick=nxShare;
 const nama=card.querySelector('h3');if(nama){let e=nama.nextElementSibling;while(e&&!(e.matches('p.mu')&&e.textContent.startsWith('@')))e=e.nextElementSibling;
  const b=e&&e.nextElementSibling;if(b&&b.matches('p')){b.className='pbio';if(!b.textContent.trim()){b.textContent='Belum ada bio. Ketuk Edit Profil untuk menambahkan.';b.classList.add('kosong')}}}
 // aura, sorotan, media, QR
 const old=$('#pro25');old&&old.remove();
 const a=typeof aura=='function'?aura():null,A=media(),box=document.createElement('div');box.id='pro25';
 box.innerHTML=`<button class="paura" onclick="auraSheet()" style="--mc:${a?a.m[2]:'var(--ac)'}"><span class="pae">${a?a.m[0]:'🌈'}</span><span><b>Aura Mood</b><small>${a?a.m[1]+' · sedang aktif':'Pilih suasana hatimu'}</small></span><i>›</i></button>
 <div id="phl"></div>
 <div class="phead"><span>Media dan file bersama</span><button onclick="sub('berkas')">${A.length?'Lihat semua ('+A.length+')':'Buka'}</button></div>
 ${A.length?`<div class="pgrid">${A.slice(0,6).map(tile).join('')}</div>`:'<p class="mu pnone">Belum ada foto atau file di obrolan.</p>'}
 <button class="pqr" onclick="qrOpen()">${QR}<span><b>QR profil</b><small>@${uname()} · Bagikan agar mudah ditambahkan</small></span><i>›</i></button>`;
 card.after(box);
 const h=$('#hlbox');if(h)$('#phl').appendChild(h);
 // judul grup pengaturan
 body.querySelectorAll(':scope>.sec').forEach(s=>{if(s.textContent=='Tampilan')s.textContent='Tampilan & personalisasi'});
 // menu bawah
 const nav=$('#nav');if(nav&&!nav.querySelector('[data-t="3"]'))nav.insertAdjacentHTML('beforeend',`<button data-t="3" class="${tab==3?'on':''}" onclick="sw(3)"><span>${ME}</span>Profil</button>`)}

window.nxSet=()=>{SET=true;if(tab!=3)sw0(3);else render();const b=$('#p3 .body');b&&(b.scrollTop=0)};
window.nxProfil=()=>{SET=false;render()};
const sw0=window.sw;window.sw=i=>{SET=false;sw0(i)};
const hm=window.homeMenu;window.homeMenu=()=>{hm();const b=$('#sheet .sbox [onclick*="sw(3)"]');if(b){b.removeAttribute('onclick');b.onclick=()=>{sheetX();nxSet()}}};
const rd=window.render;window.render=()=>{rd();susun()};
if($('#main').classList.contains('on'))render();
})();
