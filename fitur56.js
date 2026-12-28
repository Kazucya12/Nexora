// ChatHub fitur56: tata letak baru (navigasi Chat · Grup · Reels · Telepon · Profil, Reels, Feed). Tab Beranda dihapus; isinya pindah ke tombol pintasan (+) di pojok kanan bawah, di atas navigasi. Warna memakai variabel tema bawaan.
(()=>{
document.head.insertAdjacentHTML('beforeend','<style>#app .ig56{display:inline-block!important;width:1.15em!important;height:1.15em!important;margin:0 .15em 0 0;vertical-align:-.2em}#app .ig56 svg{width:100%!important;height:100%!important;fill:none;stroke:var(--ac);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}</style>');
const q=s=>document.querySelector(s),sb=()=>window.NXO&&NXO.sb&&NXO.sb(),mine=()=>window.NXO&&NXO.mine&&NXO.mine();
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={status:'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6',home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',reel:'M4 4h16v16H4zM4 9h16M10 12l5 3-5 3z',chat:'M4 4h16v12H9l-5 4z',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-8 15-8 16 0',
 group:'M9 11a4 4 0 100-8 4 4 0 000 8M2 21c1-8 13-8 14 0M16 4a4 4 0 010 7M18 14c3 1 4 4 4 7',phone:'M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z'};
// Navigasi: Chat · Grup · Reels · Telepon · Profil (tab 5 = Grup, 1 = Telepon/Panggilan, 3 = Profil; Reels membuka layar penuh)
const NV=[[0,'chat','Chat','sw(0)'],[4,'status','Status','sw(4)'],['r','reel','Reels','rlOpen()'],[1,'phone','Panggilan','sw(1)']];
// Profil pindah ke menu titik tiga
const hm56=window.homeMenu;window.homeMenu=()=>{hm56();const b=q('#sheet .sbox [onclick*="Cari pesan"]');if(!b)return;b.insertAdjacentHTML('beforebegin',sr('👤','Profil','','sheetX();sw(3)'));
const g=q(`#sheet .sbox [onclick*="'grup'"]`);if(g)g.remove();
const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let t;while((t=w.nextNode()))if(t.data.includes('🔎')){const e=document.createElement('span');e.className='ig56';e.innerHTML=ic(CARI);t.replaceWith(e);break}};
const CARI='M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l5 5',KAMERA='M3 7h13v10H3zM16 10l5-3v10l-5-3';
// rapikan panel pintasan: buang yang sudah ada di navigasi/menu, ganti emoji dengan ikon garis
function rapi(p){
 p.querySelectorAll('.c48').forEach(b=>{const n=b.querySelector('b');if(n&&/^(Siaran|Status baru|Status|Panggilan)$/.test(n.textContent.trim()))b.remove()});
 const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);
 L.forEach(t=>{const m=/(🔎|📹)\uFE0F?/u.exec(t.data);if(!m)return;
  const e=document.createElement('span');e.className='ig56';e.innerHTML=ic({'🔎':CARI,'📹':KAMERA}[m[1]]);
  const sisa=t.splitText(m.index);sisa.data=sisa.data.slice(m[0].length);sisa.before(e)})}
const nav=a=>NV.map(n=>`<button data-t="${n[0]}" class="${a===n[0]?'on':''}" onclick="rlClose();${n[3]}"><span>${ic(I[n[1]])}</span>${n[2]}</button>`).join('');
// Tombol pintasan (+, pojok kanan bawah): panel berisi semua isi Beranda lama (Buat, Sosial, Konten, Alat, Reel populer, Trending)
const ik=d=>`<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></i>`;
const BUAT=[['M4 4h16v12H9l-5 4zM12 7v6M9 10h6','Tambah chat','tambahChat()'],['M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z','Pindai QR','qrOpen()'],['M3 10v4h4l8 5V5L7 10zM18 9a4 4 0 010 6','Siaran','blPage()'],['M3 6h6l2 2h10v11H3z','Folder baru','foNew()'],['M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01','Posting foto','fdNew()'],['M4 5h16v14H4zM10 9l5 3-5 3z','Reel baru','rlNew()'],['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 8v8M8 12h8','Status baru','sw(4)']];
function tutup58(){const p=q('#plus58');if(!p)return;p.classList.remove('on');setTimeout(()=>{if(!p.classList.contains('on'))p.innerHTML=''},300)}
window.tambahChat=()=>sheet('<h3>Tambah chat</h3>'+sr('💬','Mulai chat baru','',"sub('kon')")+sr('👥','Grup baru','',"sub('grup')"));
window.buat56=()=>{
 let p=q('#plus58');
 if(!p){p=document.createElement('div');p.id='plus58';q('#app').appendChild(p);
  // ketuk latar / ✕ = tutup; ketuk fitur = tutup panel dulu (juga tutup Reels), lalu fiturnya jalan
  p.addEventListener('click',e=>{const t=e.target;
   if(t.classList.contains('pb58')||t.closest('[data-x58]'))return tutup58();
   if(t.closest('button')){tutup58();if(typeof rlClose=='function')rlClose()}},true)}
 const d=document.createElement('div');
 try{d.innerHTML=window.exp48()}catch(e){d.innerHTML='<div class="body"></div>'}
 const body=d.querySelector('.body')||d;
 body.querySelectorAll('.c48').forEach(b=>{const n=b.querySelector('b');if(n&&/^(Buat Reel|Reels)$/.test(n.textContent.trim()))b.remove()});
 // kelompok Sosial dilebur ke Buat
 const sos=[];body.querySelectorAll('h4').forEach(h=>{if(h.textContent.trim()!='Sosial')return;const g=h.nextElementSibling;if(g){sos.push(...g.querySelectorAll('.c48'));g.remove()}h.remove()});
 const buat='<h4>Buat &amp; Sosial</h4><div class="g48 k57">'+BUAT.map(x=>`<button class="c48" onclick="${x[2]}">${ik(x[0])}<b>${x[1]}</b></button>`).join('')+sos.map(b=>b.outerHTML).join('')+'</div>';
 p.innerHTML=`<div class="pb58"></div><div class="pbx58" role="dialog" aria-label="Menu pintasan"><div class="ph58"><h3>Pintasan</h3><button class="ib" aria-label="Cari" onclick="gsOpen()">🔎</button><button class="ib" data-x58 aria-label="Tutup">✕</button></div><div class="body">${buat}${body.innerHTML}</div></div>`;
 rapi(p);p.classList.add('on')};
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const p=q('#plus58.on');if(p&&!q('#sheet.on')){tutup58()}}});
// tombol pintasan kecil di pojok, di atas navigasi (hanya di Chat; Grup dan Telepon sudah punya tombol di atas)
function fab56(){const m=q('#main');if(!m)return;let b=q('#fab56');
 if(!b){b=document.createElement('button');b.id='fab56';b.setAttribute('aria-label','Pintasan');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';b.onclick=()=>buat56();m.appendChild(b)}
 b.hidden=tab!==0}
// halaman Grup: daftar semua grup (obrolan yang punya anggota), ketuk = buka
const ESC=s=>String(s).replace(/</g,'&lt;');
function grup(){
 const nv=q('#nav');if(!nv)return;let p=q('#p5');
 if(!p){p=document.createElement('div');p.id='p5';p.className='pane';p.style.cssText='display:none;flex-direction:column;flex:1;min-height:0';nv.before(p);
  p.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)openChat(b.dataset.g)});
  p.addEventListener('input',e=>{if(e.target.id=='gq56')isiGrup()})}
 if(tab!==5){return}
 const keep=p.querySelector('#gq56'),v=keep?keep.value:'';
 p.innerHTML=`<div class="top"><h3 style="flex:1">Grup</h3><button class="ib" aria-label="Grup baru" onclick="sub('grup')">${ic('M9 11a4 4 0 100-8 4 4 0 000 8M2 21c1-8 13-8 14 0M19 8v6M16 11h6')}</button></div><input class="srch" id="gq56" placeholder="Cari grup…" aria-label="Cari grup" value="${ESC(v).replace(/"/g,'&quot;')}"><div class="body" id="gl56"></div>`;
 isiGrup()}
function isiGrup(){
 const b=q('#gl56'),f=((q('#gq56')||{}).value||'').toLowerCase();if(!b)return;
 let hd=[];try{hd=S().hid||[]}catch(e){}
 const L=C.filter(c=>c.g&&!hd.includes(c.n));
 const R=L.filter(c=>c.n.toLowerCase().includes(f));
 b.innerHTML=R.map(c=>`<button class="row" data-g="${ESC(c.n)}">${av(c.n,48,c.on)}<span class="m"><b>${ESC(c.n)}</b><span class="mu">${c.m||''}</span></span><span class="r">${c.t||''}${c.u?`<br><span class="bd">${c.u}</span>`:''}</span></button>`).join('')
  ||(L.length?'<p class="mu" style="padding:24px;text-align:center">Grup tidak ditemukan</p>':'<div class="kosong56"><p class="mu">Belum ada grup.</p><button class="btn" onclick="sub(\'grup\')">Buat grup baru</button></div>')}
const li=window.list;window.list=()=>{li();if(tab===5&&q('#gl56'))isiGrup()};
// geser kiri/kanan pindah tab sesuai urutan navigasi (Chat → Grup → Telepon → Profil)
{let sx=0,sy=0;const URUT=[0,4,'r',1];
 document.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true,capture:true});
 document.addEventListener('touchend',e=>{const t=e.target;if(!t.closest||!t.closest('#main,#rl')||t.closest('input,textarea,.chip,.chips,.fchw,[data-noswipe]'))return;
  const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)<70||Math.abs(dy)>45)return;
  const reel=!!t.closest('#rl'),i=URUT.indexOf(reel?'r':tab),n=URUT[i+(dx<0?1:-1)];if(i<0||n===undefined)return;e.stopPropagation();if(n==='r')return rlOpen();if(reel)rlClose();sw(n)},{capture:true,passive:true})}
function pasang(){
 const n=q('#nav');if(n&&!n.querySelector('[data-t="r"]'))n.innerHTML=nav(tab);
 else if(n)n.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==String(tab)));
 fab56();
 const r=q('#rl');
 if(r&&!r.querySelector('.tab56')){
  r.insertAdjacentHTML('beforeend',`<nav class="nav nav56">${nav('r')}</nav>`);
  const t=window.rlTab||'';
  r.querySelector('.rlh').insertAdjacentHTML('afterend','<div class="tab56">'+[['ikut','Mengikuti'],['trend','Trend'],['','Untukmu']].map(x=>`<button class="${t==x[0]?'on':''}" onclick="window.rlTab='${x[0]}';rlOpen()">${x[1]}</button>`).join('')+'</div>')}
 const l=q('#fdl');if(l&&!l.querySelector('.tulis56'))l.insertAdjacentHTML('afterbegin','<button class="tulis56" onclick="fdNew()">Apa yang kamu pikirkan?</button>');
 const s=q('#st48');if(s&&!q('.judul56'))s.insertAdjacentHTML('afterend','<h4 class="judul56">Chat Terbaru</h4>');
}
// Isi panel +
const old=window.exp48;
window.exp48=()=>{
 const d=document.createElement('div');d.innerHTML=old();
 const body=d.querySelector('.body');
 body.querySelector('.ban48').outerHTML=`<div class="ban48"><div><b>👑 ChatHub Premium</b><small>Semua fitur terbuka, gratis</small><button onclick="prem48()">Lihat fitur →</button></div><span class="crown56">👑</span></div>`;
 body.querySelector('.g48').insertAdjacentHTML('afterend','<div class="h56"><h4>🔥 Reel populer</h4><button onclick="rlOpen()">Lihat semua ›</button></div><div class="pop56" id="pop56"></div>');
 setTimeout(populer);return d.innerHTML};
let cache='',at=0;
async function populer(){
 const show=()=>{const b=q('#pop56');if(b)b.innerHTML=cache||'<p class="mu">Belum ada Reel.</p>'};
 if(!sb()||!mine()||Date.now()-at<60000)return show();at=Date.now();
 try{const{data}=await sb().from('posts').select('id,media_path,post_likes(count)').like('media_path','%.reel').order('created_at',{ascending:false}).limit(30);
  const top=(data||[]).map(p=>({...p,n:p.post_likes[0]?p.post_likes[0].count:0})).sort((a,b)=>b.n-a.n).slice(0,3);
  const u=top.length?(await sb().storage.from('posts').createSignedUrls(top.map(p=>p.media_path),3600)).data:[];
  cache=top.map((p,i)=>`<button onclick="rlOpen(false,'${p.id}')"><video muted playsinline preload="metadata" src="${u[i].signedUrl}#t=0.5"></video><small>❤️ ${p.n}</small></button>`).join('')}catch(e){at=0}
 show()}
const rd=window.render;window.render=()=>{rd();grup();pasang()};
let raf=0;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pasang)}).observe(q('#app'),{childList:true,subtree:true});
})();
// tautan Reel yang dibagikan: ?reel=<id>
(()=>{const id=new URLSearchParams(location.search).get('reel');if(!/^[\w-]{1,40}$/.test(id||''))return;
let n=0;const t=setInterval(()=>{const ok=window.NXO&&NXO.mine&&NXO.mine();if(!ok&&++n<60)return;clearInterval(t);
 if(ok){rlOpen(false,id);history.replaceState(null,'',location.pathname)}else T('Masuk dulu untuk membuka Reel')},500)})();

// ================= ikon menu seragam (garis) + rasa aplikasi =================
(()=>{
const R='M4 4h16v16H4z',O='M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18';
const P={'🗑':'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13','⭐':'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z','🚫':O+'M6 6l12 12',
'🌐':O+'M3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18','👤':'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-8 15-8 16 0','🔕':'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM4 4l16 16',
'🔔':'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4','✖':'M6 6l12 12M18 6L6 18','❌':'M6 6l12 12M18 6L6 18','✔':O+'M8 12l3 3 5-6','✅':O+'M8 12l3 3 5-6','☑':R+'M8 12l3 3 5-6',
'👥':'M9 11a4 4 0 100-8 4 4 0 000 8M2 21c1-8 13-8 14 0M16 4a4 4 0 010 7M18 14c3 1 4 4 4 7','📁':'M3 6h6l2 2h10v11H3z','🧹':'M14 4l-4 8M7 12h8l2 8H5z',
'⏰':O+'M12 7v5l3 2','🕒':O+'M12 7v5l3 2','⏱':O+'M12 7v5l3 2','✏':'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3','✍':'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3','📝':'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
'🖼':R+'M4 17l5-5 4 4 3-3 4 4','↩':'M9 7l-5 5 5 5M4 12h11a5 5 0 0 1 5 5','↪':'M15 7l5 5-5 5M20 12H9a5 5 0 0 0-5 5','📋':'M8 4h8v4H8zM8 6H5v15h14V6h-3','📤':'M12 15V4M7 9l5-5 5 5M4 15v5h16v-5',
'⬇':'M12 4v11M7 10l5 5 5-5M4 20h16','📢':'M3 10v4h4l8 5V5l-8 5zM18 9c2 2 2 4 0 6','📣':'M3 10v4h4l8 5V5l-8 5zM18 9c2 2 2 4 0 6','📦':'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
'🔒':'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4','🔓':'M5 11h14v10H5zM8 11V7a4 4 0 0 1 7.5-2','🔁':'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4',
'♻':'M20 11a8 8 0 0 0-14-5L4 8M4 3v5h5M4 13a8 8 0 0 0 14 5l2-2M20 21v-5h-5','📌':'M9 3h6l-1 7 3 4H7l3-4zM12 14v7','🚪':'M14 4H5v16h9M10 12h11M17 8l4 4-4 4','ℹ':O+'M12 11v6M12 7h.01',
'🌅':'M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M5 9l2 2M19 9l-2 2','🚩':'M5 21V4h13l-3 4 3 4H5','🔢':'M9 4L7 20M17 4l-2 16M4 9h16M3 15h16','⚙':'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
'＋':'M12 5v14M5 12h14','➕':'M12 5v14M5 12h14','⚡':'M13 2L5 14h6l-1 8 9-13h-6z','📵':'M7 3h10v18H7zM4 4l16 16','💬':'M4 4h16v12H9l-5 4z','🔍':'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5','🔎':'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5',
'⏳':'M6 3h12M6 21h12M7 3c0 6 10 12 10 18M17 3c0 6-10 12-10 18','🛡':'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z','📅':'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5','📷':'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7','🎬':'M3 7h13v10H3zM16 10l5-3v10l-5-3','💡':'M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11','🔊':'M4 9v6h4l5 4V5L8 9zM16 8c3 2 3 6 0 8','🎙':'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3','🔳':'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z','🎨':O+'M8 9h.01M12 7h.01M16 9h.01M8 14h.01'};
function ganti(){document.querySelectorAll('.ico').forEach(e=>{if(e.firstElementChild)return;const k=e.textContent.trim().replace(/\uFE0F/g,''),d=P[k];
 if(d)e.innerHTML=`<span class="ig56"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></span>`})}
let tunggu=0;new MutationObserver(()=>{if(!tunggu)tunggu=requestAnimationFrame(()=>{tunggu=0;ganti()})}).observe(document.body,{childList:true,subtree:true});ganti();
document.head.insertAdjacentHTML('beforeend','<style>html,body{overscroll-behavior:none}#app{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#app :is(input,textarea,[contenteditable],.rcode){-webkit-user-select:text;user-select:text}#app img{-webkit-user-drag:none}</style>');
})();
