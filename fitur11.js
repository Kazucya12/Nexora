// NEXORA fitur 11: penataan ulang UI/UX
(()=>{
const I={home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',cari:'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l4 4',chat:'M4 5h16v11H9l-5 4z',st:'M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4M17 3v6M14 6h6',kom:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M3 19c0-6 12-6 12 0M16 5a3 3 0 0 1 0 6M18 14c3 1 3 3 3 5',tel:'M5 4h4l2 5-2 1c1 3 3 4 5 5l1-2 5 2v4c-9 2-17-8-15-15',cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const TABS=[[0,'home','Beranda'],[5,'cari','Explore'],[2,'kom','Komunitas']];
const D=()=>S().f11||{},put=o=>sS({f11:{...D(),...o}}),has=(k,n)=>(D()[k]||[]).includes(n),flip=(k,n)=>put({[k]:has(k,n)?D()[k].filter(x=>x!=n):[...(D()[k]||[]),n]});
const nameOf=r=>((r.getAttribute('onclick')||'').match(/openChat\('(.*)'\)/)||[])[1];

// ---------- daftar chat: sematkan, belum dibaca, favorit, arsip ----------
let FLT='all';
const li0=window.list;window.list=()=>{li0();const box=$('#cl');if(!box)return;const ar=(S().f8||{}).ar||[];
 const rows=[...box.querySelectorAll('.row')];
 rows.forEach(r=>{const n=nameOf(r);if(!n)return;const c=C.find(x=>x.n==n)||{};
  if(FLT=='u')r.hidden=!c.u||ar.includes(n);if(FLT=='v')r.hidden=!has('fav',n)||ar.includes(n);
  if(has('pin',n))r.querySelector('.r').insertAdjacentHTML('beforeend','<br><span class="pico">📌</span>');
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
function badge(){const b=$('#nav [data-t="0"] span');if(!b)return;const u=C.filter(c=>c.u).length;b.querySelectorAll('sup').forEach(x=>x.remove());if(u)b.insertAdjacentHTML('beforeend',`<sup>${u}</sup>`)}
const fab=document.createElement('button');fab.id='fab';fab.textContent='＋';fab.setAttribute('aria-label','Buat baru');$('#main').appendChild(fab);
fab.onclick=()=>sheet('<h3>Buat baru</h3>'+sr('👤','Cari pengguna','',"sub('kon')")+sr('👥','Grup baru','',"sub('grup')")+sr('🔳','Pindai / Kode QR','','qrOpen()')+sr('📣','Daftar siaran','','blPage()')+sr('🌐','Komunitas & saluran','','sw(2)')+sr('📁','Folder baru','','foNew()'));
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
 $('#q').placeholder='Cari obrolan atau pesan…';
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

// ---------- ikon garis seragam ----------
(()=>{
const c=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`,box='M4 5h16v14H4z',doc='M6 3h8l4 4v14H6zM14 3v4h4',bell='M6 17V10a6 6 0 0 1 12 0v7l2 1H4zM10 21h4',pin='M9 3h6l-1 7 4 4H6l4-4zM12 14v7',tag='M4 4h8l8 8-8 8-8-8z'+c(8.5,8.5,1),zap='M13 2L5 14h6l-1 8 9-13h-6z';
const P={'📎':'M20 11l-8 8a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8','😊':c(12,12,9)+'M8 14c2 3 6 3 8 0M9 9v1M15 9v1','🎤':'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3','⏹':'M7 7h10v10H7z','➤':'M3 11l18-8-8 18-2-8z','🎥':'M3 7h12v10H3zM15 11l6-4v10l-6-4','📞':'M5 4h4l2 5-2 1c1 3 3 4 5 5l1-2 5 2v4c-9 2-17-8-15-15','⋮':c(12,5,1)+c(12,12,1)+c(12,19,1),'←':'M20 12H4M10 6l-6 6 6 6','✕':'M6 6l12 12M18 6L6 18','🔍':c(10,10,6)+'M15 15l6 6','🔳':'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3M20 17v3h-3','📷':'M4 8h4l2-3h4l2 3h4v11H4z'+c(12,13,3.5),'🖼':box+'M4 17l5-5 4 4 3-3 4 4'+c(15,9,1),'🎬':'M4 8h16v12H4zM4 8l2-4 14 1-1 3M10 11l5 3-5 3z','📄':doc,'🗜':doc+'M10 7h2M10 11h2M10 15h2','📍':'M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12'+c(12,10,2.5),'👤':c(12,8,4)+'M4 21c0-8 16-8 16 0','👥':c(9,8,3)+'M3 20c0-7 12-7 12 0M16 5a3 3 0 0 1 0 6M18 14c3 1 3 3 3 5','⏰':c(12,13,8)+'M12 9v4l3 2M3 6l4-3M21 6l-4-3','⏳':'M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9','🎮':'M7 8h10a4 4 0 0 1 4 8c-2 2-4-1-5-2H8c-1 1-3 4-5 2a4 4 0 0 1 4-8M7 10v4M5 12h4','🧩':box+'M8 15c3-8 4 3 8-5','🏷':tag,'📊':'M5 20V10M12 20V4M19 20v-7','👁':'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12'+c(12,12,3),'📡':c(12,12,2)+'M7 17a7 7 0 0 1 0-10M17 7a7 7 0 0 1 0 10','➕':'M12 5v14M5 12h14','🔑':c(8,12,4)+'M12 12h9M18 12v4','🔒':'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3','🎨':c(12,12,9)+c(8,10,1)+c(12,7.5,1)+c(16,10,1),'🔔':bell,'🔕':bell+'M3 3l18 18','💾':'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0','❓':c(12,12,9)+'M9.5 9a2.5 2.5 0 1 1 3.5 2.5c-1 .5-1 1-1 2M12 17v.5','✔':c(12,12,9)+'M8 12l3 3 5-6','📣':'M4 10v4h4l10 5V5L8 10zM8 14l1 6','🌐':c(12,12,9)+'M3 12h18M12 3c-8 9 0 18 0 18s8-9 0-18','🌙':'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10','⚡':zap,'🧹':'M19 4l-7 8M8 11l6 5-3 5-8-4z','🗂':'M3 6h6l2 2h10v11H3z','📁':'M3 6h6l2 2h10v11H3z','📦':'M3 4h18v4H3zM5 8v12h14V8M9 12h6','📤':'M12 15V3M7 8l5-5 5 5M4 14v7h16v-7','⭐':'M12 3l3 6 6 1-4.500 4.500 1 6.500-5.500-3-5.500 3 1-6.500L3 10l6-1z','🛡':'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z','ℹ':c(12,12,9)+'M12 11v6M12 7v.5','🌈':'M3 18a9 9 0 0 1 18 0M7 18a5 5 0 0 1 10 0','📌':pin,'✉':box+'M4 6l8 7 8-7','⚙':c(12,12,3)+c(12,12,7)+'M12 2v3M12 19v3M2 12h3M19 12h3','🙈':'M3 3l18 18M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12','⛔':c(12,12,9)+'M6 6l12 12','🚩':'M5 21V4h13l-3 4 3 4H5','✨':'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z','📝':doc+'M9 12h6M9 16h6','🗑':'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14','🎙':'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3'};
const SEL='.ico,.ag2 button>span,.ib,.send,.pico';
const paint=()=>document.querySelectorAll(SEL).forEach(e=>{if(e.firstElementChild||e.closest('#p0 .top')&&!e.classList.contains('n11'))return;const k=e.textContent.trim().replace(/\uFE0F/g,''),d=P[k];if(d)e.innerHTML=`<svg class="li" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`});
new MutationObserver(paint).observe(document.getElementById('app'),{childList:true,subtree:true});paint();
})();

// ---------- geser chat + tekan lama ----------
(()=>{
let r,x,y,dx,t;const p0=document.getElementById('p0'),name=e=>((e.getAttribute('onclick')||'').match(/openChat\('(.*)'\)/)||[])[1];
const end=()=>{clearTimeout(t);if(r){r.style.transform='';r.removeAttribute('data-sw')}r=null};
p0.addEventListener('touchstart',e=>{end();const b=e.target.closest('#cl .row');if(!b||!name(b))return;r=b;dx=0;x=e.touches[0].clientX;y=e.touches[0].clientY;b.setAttribute('data-noswipe','');t=setTimeout(()=>{const n=name(b);end();window.skip11=Date.now();rowMenu(n)},600)},{passive:true});
p0.addEventListener('touchmove',e=>{if(!r)return;dx=e.touches[0].clientX-x;const dy=e.touches[0].clientY-y;if(Math.abs(dx)>10||Math.abs(dy)>10)clearTimeout(t);if(Math.abs(dy)>Math.abs(dx))return end();r.style.transform=`translateX(${Math.max(-110,Math.min(110,dx))}px)`;r.dataset.sw=dx>0?'pin':'ar'},{passive:true});
p0.addEventListener('touchend',()=>{if(!r)return;const n=name(r),d=dx;end();if(Math.abs(d)>10)window.skip11=Date.now();
 if(d>80){rowDo('pin',n);T('Sematan diperbarui')}else if(d<-80)sheet(`<h3>${n}</h3>`+sr('📦','Arsipkan / keluarkan','',`rowDo('ar','${n}')`)+sr('🔕','Bisukan','',`rowDo('mu','${n}')`))},{passive:true});
p0.addEventListener('touchcancel',end);
p0.addEventListener('click',e=>{if(Date.now()-(window.skip11||0)<500){e.stopPropagation();e.preventDefault()}},true);
})();

// ---------- paket kenyamanan ----------
(()=>{
const O=()=>S().f11||{},put=o=>sS({f11:{...O(),...o}}),F8=()=>S().f8||{},NT='Catatan Saya';
const nm=r=>((r.getAttribute('onclick')||'').match(/openChat\('(.*)'\)/)||[])[1];

// urungkan arsip
const bar=document.createElement('div');bar.id='undo';document.body.appendChild(bar);let ut;
function undo(msg,old){bar.innerHTML=`<span>${msg}</span><button>Urungkan</button>`;bar.classList.add('on');clearTimeout(ut);ut=setTimeout(()=>bar.classList.remove('on'),5000);
 bar.querySelector('button').onclick=()=>{sS({f8:{...F8(),ar:old}});bar.classList.remove('on');list()}}
const ar0=window.arT;window.arT=()=>{const old=[...(F8().ar||[])];ar0();undo(old.length<(F8().ar||[]).length?'Chat diarsipkan':'Chat dikembalikan',old)};

// pilih banyak chat
let SM=null,armed=0;const sb=document.createElement('div');sb.id='sbar';$('#main').appendChild(sb);
const mark=()=>{document.querySelectorAll('#cl .row').forEach(r=>r.classList.toggle('picked',!!SM&&SM.has(nm(r))));sb.classList.toggle('on',!!SM);
 if(SM)sb.innerHTML=`<b>${SM.size}</b><button onclick="bulk('ar')">Arsipkan</button><button onclick="bulk('mu')">Bisukan 8 jam</button><button onclick="bulk('del')">${armed?'Yakin?':'Hapus'}</button><button onclick="selChats(0)">Batal</button>`};
window.selChats=n=>{SM=n===0?null:new Set(n?[n]:[]);armed=0;if(SM&&tab)sw(0);mark()};
window.bulk=k=>{const L=[...SM];if(!L.length)return T('Pilih chat dulu');
 if(k=='del'){if(!armed){armed=1;return mark()}L.forEach(n=>(M[n]||[]).forEach(m=>payFid(m).forEach(bDel)));C=C.filter(c=>!L.includes(c.n));L.forEach(n=>delete M[n]);if(L.includes(cur))closeChat();save();T('Chat dihapus')}
 if(k=='ar'){const old=[...(F8().ar||[])];sS({f8:{...F8(),ar:[...new Set([...old,...L])]}});undo(L.length+' chat diarsipkan',old)}
 if(k=='mu'){const mu={...(F8().mu||{})};L.forEach(n=>mu[n]=Date.now()+288e5);sS({f8:{...F8(),mu}});T('Chat dibisukan')}
 selChats(0);list()};
$('#p0').addEventListener('click',e=>{const r=e.target.closest('#cl .row'),n=r&&nm(r);if(!SM||!n)return;e.stopPropagation();if(n!=NT){SM.has(n)?SM.delete(n):SM.add(n);armed=0;mark()}},true);
const rm0=window.rowMenu;window.rowMenu=n=>{if(SM)return;rm0(n);$('#sheet .sbox').insertAdjacentHTML('beforeend',sr('✔','Pilih beberapa chat','',`selChats('${n}')`))};
const hm0=window.homeMenu;window.homeMenu=()=>{hm0();$('#sheet .sbox').insertAdjacentHTML('beforeend',sr('✔','Pilih chat','','selChats()'))};
const sw0=window.sw;window.sw=i=>{if(SM&&i)selChats(0);sw0(i)};

// petunjuk, ulang tahun, layar kosong
const md=d=>d.slice(5),today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(5,10);
window.hintOk=()=>{try{localStorage.setItem('nexora_hint','1')}catch(e){}list()};
window.greet=n=>{openChat(n);const i=$('#mi');if(i)i.value='Selamat ulang tahun! 🎉 Semoga sehat dan bahagia selalu.'};
const li0=window.list;window.list=()=>{li0();const box=$('#cl');if(!box)return;const rows=[...box.querySelectorAll('.row:not(.arc)')];
 const empty=(t,b,f)=>box.insertAdjacentHTML('beforeend',`<div class="kosong"><p class="mu">${t}</p><button class="btn" onclick="${f}">${b}</button></div>`);
 if(!C.some(c=>c.n!=NT))empty('Belum ada obrolan.','Tambah kontak pertama',"sub('kon')");
 else if(rows.length&&rows.every(r=>r.hidden)&&!($('#q')||{}).value)empty('Tidak ada obrolan di filter ini.','Lihat semua',"foS('all')");
 let seen=1;try{seen=localStorage.getItem('nexora_hint')}catch(e){}
 if(!seen&&C.some(c=>c.n!=NT))box.insertAdjacentHTML('afterbegin','<div class="tip"><span><b>Coba ini:</b> geser kanan untuk sematkan, geser kiri untuk arsip, tekan lama untuk menu.</span><button onclick="hintOk()">Mengerti</button></div>');
 Object.entries(O().bd||{}).forEach(([n,d])=>{if(md(d)==today()&&C.some(c=>c.n==n))box.insertAdjacentHTML('afterbegin',`<div class="tip"><span>🎂 <b>${esc(n)}</b> ulang tahun hari ini</span><button onclick="greet('${n}')">Ucapkan</button></div>`)});mark()};

// ketuk dua kali = ❤️
const ma0=window.mact;let last='',tm;window.mact=(ev,id)=>{if($('#chat.selmode')||ev.target.closest('a,button,audio,video,img'))return ma0(ev,id);
 const f={target:ev.target,currentTarget:ev.currentTarget,preventDefault(){},stopPropagation(){}};
 if(last==id){clearTimeout(tm);last='';return rx(id,'❤️')}clearTimeout(tm);last=id;tm=setTimeout(()=>{last='';ma0(f,id)},260)};

// tombol turun ke bawah
let base=null;const far=e=>e.scrollHeight-e.scrollTop-e.clientHeight>150;
const upd=()=>{const e=$('#ms'),b=$('#down');if(!e||!b)return;const f=far(e);if(!f)base=null;else if(base==null)base=M[cur].length;const n=f?M[cur].slice(base).filter(m=>!m.me).length:0;b.hidden=!f;b.innerHTML='⌄'+(n?`<sup>${n}</sup>`:'')};
const dr0=window.draw;window.draw=()=>{const e=$('#ms'),keepY=e&&base!=null&&!(M[cur]||[]).slice(-1)[0]?.me?e.scrollTop:null;dr0();if(keepY!=null)$('#ms').scrollTop=keepY;upd()};
const op0=window.openChat;window.openChat=n=>{base=null;op0(n);const e=$('#ms');if(!e)return;e.addEventListener('scroll',upd,{passive:true});
 $('#chat .inp').insertAdjacentHTML('beforebegin','<div class="dwrap"><button id="down" aria-label="Ke pesan terbaru" hidden>⌄</button></div>');$('#down').onclick=()=>{$('#ms').scrollTop=$('#ms').scrollHeight;upd()}};

// tab Momen + ulang tahun di Info
const in0=window.info11;window.info11=()=>{in0();const n=cur,s=$('#sub'),b=s.querySelector('.body'),head=b.firstElementChild,rows=[...b.children].slice(1);
 const info=document.createElement('div'),mo=document.createElement('div');rows.forEach(r=>info.appendChild(r));
 info.insertAdjacentHTML('afterbegin',`<label class="row"><span class="ico">🎂</span><span class="m"><b>Ulang tahun</b></span><input type="date" id="ultah" value="${(O().bd||{})[n]||''}"></label>`);
 const ms=M[n]||[],caps=ms.filter(m=>m.cap&&!m.del),games=ms.filter(m=>m.gm&&!m.del).length,board=(S().bd||{})['c:'+n];
 mo.innerHTML=caps.map(m=>`<div class="row"><span class="ico">⏳</span><span class="m"><b>Kapsul Waktu</b><span class="mu">Dikirim ${m.t}</span></span></div>`).join('')+(games?`<div class="row"><span class="ico">🎮</span><span class="m"><b>${games} game dimainkan</b></span></div>`:'')+(board?'<button class="row" id="mb"><span class="ico">🧩</span><span class="m"><b>Buka Papan Bersama</b></span></button>':'')||'<p class="mu" style="padding:24px;text-align:center">Belum ada momen. Kirim Kapsul Waktu atau main game dari 📎 › Lainnya.</p>';
 mo.hidden=true;b.append(head);head.insertAdjacentHTML('afterend','<div class="chips"><button class="chip on">Info</button><button class="chip">Momen</button></div>');b.append(info,mo);
 const ch=b.querySelectorAll('.chips .chip');ch.forEach((c,i)=>c.onclick=()=>{ch.forEach(x=>x.classList.toggle('on',x==c));info.hidden=i!=0;mo.hidden=i!=1});
 const mb=mo.querySelector('#mb');if(mb)mb.onclick=()=>{s.classList.remove('on');boardOpen()};
 info.querySelector('#ultah').onchange=e=>{const bd={...(O().bd||{})};e.target.value?bd[n]=e.target.value:delete bd[n];put({bd});T('Tersimpan');list()}};

// tema AMOLED
const amo=v=>{document.documentElement.toggleAttribute('data-amoled',v);try{localStorage.setItem('nexora_amoled',v?'1':'')}catch(e){}};
try{amo(!!localStorage.getItem('nexora_amoled'))}catch(e){}
window.amoled11=()=>{const v=!document.documentElement.hasAttribute('data-amoled');if(v)tema({t:'dark'});amo(v);sub('tema')};
const su0=window.sub;window.sub=k=>{su0(k);const b=$('#sub.on .body');if(k=='tema'&&b)b.insertAdjacentHTML('afterbegin',`<button class="row" onclick="amoled11()"><span class="m"><b>Hitam AMOLED</b><span class="mu">Untuk tema gelap</span></span>${document.documentElement.hasAttribute('data-amoled')?'●':'○'}</button>`)};
if(me)render();
})();

// ---------- panel stiker & emoji menempel di bawah kolom ketik ----------
(()=>{
const keep=()=>{const b=$('#sheet.dock .sbox');return b?b.scrollTop:0};
const toBottom=()=>{const m=$('#ms');if(m)m.scrollTop=m.scrollHeight};
const sh0=window.sheet;window.sheet=h=>{const y=keep(),was=!!$('#sheet.on.dock');sh0(h);
 const s=$('#sheet'),stk=h.includes('Stikerku'),dock=!!$('#chat.has')&&(stk||h.includes('Emoji & GIF'));s.classList.toggle('dock',dock);if(!dock)return;
 const box=s.querySelector('.sbox');box.insertAdjacentHTML('afterbegin',`<div class="dtab"><button class="chip${stk?'':' on'}" onclick="emSheet()">Emoji & GIF</button><button class="chip${stk?' on':''}" onclick="stkSheet()">Stiker</button><button class="x" aria-label="Tutup panel" onclick="sheetX()">✕</button></div>`);
 $('#mi')&&$('#mi').blur();const same=s.dataset.k==String(stk);s.dataset.k=stk;if(was)box.scrollTop=same?y:0;else setTimeout(toBottom,60)};
const x0=window.sheetX;window.sheetX=()=>{x0();const s=$('#sheet');s&&s.classList.remove('dock')};
// panel tetap terbuka setelah stiker terkirim
for(const k of ['stkTap','skSend']){const f=window[k];if(f)window[k]=async(...a)=>{const open=!!$('#sheet.dock'),y=keep();await f(...a);if(open&&!$('#sheet.on')){stkSheet();setTimeout(()=>{const b=$('#sheet .sbox');b&&(b.scrollTop=y);toBottom()},60)}else toBottom()}}
document.addEventListener('focusin',e=>{if(e.target.id=='mi'&&$('#sheet.dock'))sheetX()});
const cl0=window.closeChat;window.closeChat=()=>{if($('#sheet.dock'))sheetX();cl0()};
})();
