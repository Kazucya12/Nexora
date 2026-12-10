// NEXORA fitur 11: penataan ulang UI/UX
(()=>{
const I={chat:'M4 5h16v11H9l-5 4z',st:'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M17 3v6M14 6h6',kom:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 19c0-6 12-6 12 0M16 5a3 3 0 0 1 0 6M18 14c3 1 3 3 3 5',tel:'M5 4h4l2 5-2 1c1 3 3 4 5 5l1-2 5 2v4c-9 2-17-8-15-15',cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const TABS=[[0,'chat','Chat'],[4,'st','Status'],[2,'kom','Komunitas'],[1,'tel','Panggilan']];
const D=()=>S().f11||{},put=o=>sS({f11:{...D(),...o}}),has=(k,n)=>(D()[k]||[]).includes(n),flip=(k,n)=>put({[k]:has(k,n)?D()[k].filter(x=>x!=n):[...(D()[k]||[]),n]});
const nameOf=r=>((r.getAttribute('onclick')||'').match(/openChat\('(.*)'\)/)||[])[1];

// ---------- daftar chat: sematkan, belum dibaca, favorit, arsip ----------
let FLT='all';
const li0=window.list;window.list=()=>{li0();const box=$('#cl');if(!box)return;const ar=(S().f8||{}).ar||[];
 const rows=[...box.querySelectorAll('.row')];
 rows.forEach(r=>{const n=nameOf(r);if(!n)return;const c=C.find(x=>x.n==n)||{};
  if(FLT=='u')r.hidden=!c.u||ar.includes(n);if(FLT=='v')r.hidden=!has('fav',n)||ar.includes(n);
  if(has('pin',n))r.querySelector('.r').insertAdjacentHTML('beforeend','<br>📌');
  r.oncontextmenu=e=>{e.preventDefault();rowMenu(n)}});
 rows.filter(r=>has('pin',nameOf(r))).reverse().forEach(r=>box.prepend(r));
 if(FLT=='all'&&ar.length&&!($('#q')||{}).value)box.insertAdjacentHTML('afterbegin',`<button class="row arc" onclick="foS('ar')"><span class="ico">📦</span><span class="m"><b>Diarsipkan</b></span>${ar.length}</button>`);
 paint();badge()};
const paint=()=>{const e=$('#fch');if(!e)return;const u=C.filter(c=>c.u).length,g=C.filter(c=>c.g).length;
 e.innerHTML=[['all','Semua'],['u','Belum dibaca'+(u?' '+u:'')],['v','Favorit'],['g','Grup'+(g?' '+g:'')],...((S().f8||{}).fo||[]).map(f=>[f.id,f.n])].map(c=>`<button class="chip${FLT==c[0]?' on':''}" onclick="foS('${c[0]}')">${esc(c[1])}</button>`).join('')+'<button class="chip" aria-label="Folder baru" onclick="foNew()">＋</button>'};
const fs0=window.foS;window.foS=id=>{FLT=id;fs0(id)};
for(const k of ['arT','foOk','foDel']){const f=window[k];window[k]=a=>{if(k=='foDel'&&FLT==a)FLT='all';f(a);paint()}}
window.rowMenu=n=>{sheet(`<h3>${esc(n)}</h3>`+[['📌',has('pin',n)?'Lepas sematan':'Sematkan chat','pin'],['⭐',has('fav',n)?'Hapus dari favorit':'Tambah ke favorit','fav'],['✉️','Tandai dibaca / belum','u'],['📦','Arsipkan / keluarkan','ar'],['🔕','Bisukan','mu']].map(a=>sr(a[0],a[1],'',`rowDo('${a[2]}','${n}')`)).join(''))};
window.rowDo=(k,n)=>{if(k=='pin'||k=='fav')flip(k,n);else if(k=='u'){const c=C.find(x=>x.n==n);if(c){c.u=c.u?0:1;save()}}else{cur=n;return k=='ar'?arT():muSheet()}list()};

// ---------- navigasi, header, FAB ----------
function badge(){const b=$('#nav [data-t="0"] span');if(!b)return;const u=C.filter(c=>c.u).length;b.innerHTML=ic('chat')+(u?`<sup>${u}</sup>`:'')}
const fab=document.createElement('button');fab.id='fab';fab.textContent='＋';fab.setAttribute('aria-label','Buat baru');$('#main').appendChild(fab);
fab.onclick=()=>sheet('<h3>Buat baru</h3>'+sr('👤','Kontak baru','',"sub('kon')")+sr('👥','Grup baru','',"sub('grup')")+sr('🔳','Pindai / Kode QR','','qrOpen()')+sr('📣','Daftar siaran','','blPage()')+sr('🌐','Komunitas & saluran','','sw(2)')+sr('📁','Folder baru','','foNew()'));
window.tap11=l=>{const b=$(`#p0 .top [aria-label="${l}"]`)||[...document.querySelectorAll('#p0 .top .ib:not(.n11)')].find(x=>x.textContent==l);b&&b.click()};
window.homeMenu=()=>sheet('<h3>Menu</h3>'+sr('🔎','Cari pesan','',"tap11('Cari pesan')")+sr('👥','Grup baru','',"sub('grup')")+sr('📣','Daftar siaran','','blPage()')+sr('⭐','Pesan berbintang','',"sub('fav')")+sr('🌈','Aura Mood','',"tap11('🌈')")+sr('⚙️','Pengaturan','','sw(3)'));

// ---------- Pengaturan dikelompokkan ----------
const GRP=[['Akun & keamanan',/^(Akun|Privasi|Status,)/],['Tampilan',/^(Tema|Bahasa)/],['Chat & notifikasi',/^(Notifikasi|Mode fokus|Balas cepat|Terjadwal|Daftar siaran|Chat$|Cadangan)/],['Data & bantuan',/./]];
const HIDE=/^(Personalisasi 2|Bersihkan|Kode QR|Aura)/;
function settings(){const body=$('#p3 .body'),card=$('#p3 .card');if(!card)return;
 $('#p3 .top').innerHTML='<button class="ib" aria-label="Kembali" onclick="sw(0)">←</button><h3 style="flex:1">Pengaturan</h3><button class="ib" aria-label="Kode QR" onclick="qrOpen()">🔳</button>';
 const av0=card.querySelector('.av');if(av0)av0.onclick=()=>{const r=[...body.querySelectorAll('.row')].find(x=>/Aura/.test(x.textContent));r&&r.click()};
 const rows=[...body.querySelectorAll(':scope>.row')],used=new Set();
 GRP.forEach(([t,re])=>{const g=rows.filter(r=>{const n=(r.querySelector('b')||{}).textContent||'';return!used.has(r)&&!HIDE.test(n)&&re.test(n)});if(!g.length)return;
  body.insertAdjacentHTML('beforeend',`<div class="sec">${t}</div>`);g.forEach(r=>{used.add(r);if(r.querySelector('b').textContent=='Chat')r.querySelector('b').textContent='Cadangan & riwayat';body.appendChild(r)})});
 rows.filter(r=>!used.has(r)).forEach(r=>{r.dataset.hide=1;body.appendChild(r)});
 card.insertAdjacentHTML('afterend','<input class="srch" placeholder="Cari pengaturan…" aria-label="Cari pengaturan">');
 card.nextElementSibling.oninput=e=>{const q=e.target.value.toLowerCase();body.querySelectorAll(':scope>.row').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q));body.querySelectorAll(':scope>.sec').forEach(s=>s.hidden=!!q)}}
const sub0=window.sub;window.sub=k=>{sub0(k);const b=$('#sub.on .body');if(!b)return;
 if(k=='sto')b.insertAdjacentHTML('beforeend',rw('🧹','Bersihkan per chat','Ukuran & hapus media',"$('#p3 [data-hide]')&&[...document.querySelectorAll('#p3 [data-hide]')].find(r=>/Bersihkan/.test(r.textContent)).click()"));
 if(k=='tema')b.insertAdjacentHTML('beforeend',rw('✨','Bubble & ukuran teks','Personalisasi lanjutan',"sub('pers')"))};

// ---------- render ----------
const rd0=window.render;window.render=()=>{rd0();
 let p4=$('#p4');if(!p4){p4=document.createElement('div');p4.id='p4';p4.className='pane';p4.style.cssText='flex-direction:column;flex:1;min-height:0';$('#nav').before(p4)}
 p4.style.display=tab==4?'flex':'none';
 const all=[...document.querySelectorAll('#p0 .stories,#p3 .stories')],hs=$('#p3 .stories');
 p4.innerHTML=`<div class="top"><h3 style="flex:1">Status</h3><button class="ib" aria-label="Buat status" onclick="snew()">${ic('cam')}</button></div><div class="body"></div>`;
 const pb=p4.querySelector('.body');if(all[0])pb.appendChild(all[0]);if(hs&&hs!==all[0]){const t=hs.previousElementSibling;t&&t.classList.contains('sec')&&pb.appendChild(t);pb.appendChild(hs)}
 const top=$('#p0 .top');top.querySelector('h3').style.flex=1;
 if(!top.querySelector('.n11'))top.insertAdjacentHTML('beforeend',`<button class="ib n11" aria-label="Kamera" onclick="snew()">${ic('cam')}</button><button class="ib n11" aria-label="Menu" onclick="homeMenu()">⋮</button>`);
 $('#q').placeholder='🔍 Cari obrolan atau pesan…';
 $('#nav').innerHTML=TABS.map(t=>`<button data-t="${t[0]}" class="${tab==t[0]?'on':''}" onclick="sw(${t[0]})"><span>${ic(t[1])}</span>${t[2]}</button>`).join('');
 fab.hidden=tab!=0;settings();list()};

// geser antar tab mengikuti urutan baru
let x=0,y=0;const app=$('#app');app.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true,capture:true});
app.addEventListener('touchend',e=>{const t=e.target;if(!t.closest('#main')||t.closest('input,textarea,.chip,.fchw,[data-noswipe]'))return;const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)<70||Math.abs(dy)>45)return;e.stopPropagation();const i=TABS.findIndex(a=>a[0]==tab),n=TABS[i+(dx<0?1:-1)];i>=0&&n&&sw(n[0])},{capture:true,passive:true});

// ---------- chat: menu ringkas, Info Kontak, lampiran ----------
const KEEP=/^(Cari|Bisukan|Arsipkan|Keluarkan dari arsip|Terjemahan)/;
const cm0=window.cmenu;const split=()=>{cm0();return[...document.querySelectorAll('#sheet .sbox .row')]};
window.cmenu=()=>{split().forEach(r=>{if(!KEEP.test(r.querySelector('b').textContent))r.remove()});$('#sheet .sbox').insertAdjacentHTML('beforeend',sr('ℹ️','Info kontak','Media, privasi, tampilan','info11()'))};
window.info11=()=>{const n=cur,rows=split().filter(r=>!KEEP.test(r.querySelector('b').textContent));sheetX();const s=$('#sub');s.classList.add('on');
 s.innerHTML=`<div class="top"><button class="ib" aria-label="Kembali" onclick="$('#sub').classList.remove('on')">←</button><h3>Info</h3></div><div class="body"><div style="display:grid;place-items:center;padding:16px">${av(n,88)}<h3>${esc(n)}</h3></div></div>`;
 const b=s.querySelector('.body');rows.forEach(r=>{r.addEventListener('click',()=>s.classList.remove('on'),true);b.appendChild(r)})};
const op0=window.openChat;window.openChat=n=>{op0(n);const w=$('#chat .top div[style*="flex:1"]');if(w){w.classList.add('who');w.onclick=info11}
 const i=$('#mi'),e=$('#chat .inp [aria-label="Emoji"]');i&&e&&i.before(e)};
const at0=window.attSheet;window.attSheet=()=>{at0();const g=$('#sheet .ag2');if(!g)return;[...g.children].forEach(b=>{if(!/(Foto|Video|Dokumen|Lokasi|Kontak|Polling)$/.test(b.textContent.trim())||/langsung/.test(b.textContent))b.dataset.more=1});
 g.insertAdjacentHTML('beforeend','<button onclick="this.parentNode.classList.add(\'all\');this.remove()"><span>➕</span>Lainnya</button>')};
if(me)render();
})();
