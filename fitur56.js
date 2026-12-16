// ChatHub fitur56: tata letak baru (navigasi Chat · Reels · + · Profil, Reels, Feed). Tab Beranda dihapus; isinya pindah ke tombol +. Warna memakai variabel tema bawaan.
(()=>{
const q=s=>document.querySelector(s),sb=()=>window.NXO&&NXO.sb&&NXO.sb(),mine=()=>window.NXO&&NXO.mine&&NXO.mine();
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',reel:'M4 4h16v16H4zM4 9h16M10 12l5 3-5 3z',chat:'M4 4h16v12H9l-5 4z',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-8 15-8 16 0'};
const nav=a=>[[0,'chat','Chat','sw(0)'],['r','reel','Reels','rlOpen()'],['+'],[3,'user','Profil','sw(3)']].map(n=>n[0]=='+'
 ?'<button class="plus56" aria-label="Menu pintasan" onclick="buat56()"><i>＋</i></button>'
 :`<button data-t="${n[0]}" class="${a===n[0]?'on':''}" onclick="rlClose();${n[3]}"><span>${ic(I[n[1]])}</span>${n[2]}</button>`).join('');
// Tombol +: panel pintasan berisi semua isi Beranda lama (Buat, Sosial, Konten, Alat, Reel populer, Trending)
const ik=d=>`<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></i>`;
const BUAT=[['M4 4h16v12H9l-5 4z','Chat baru',"sub('kon')"],['M9 11a4 4 0 100-8 4 4 0 000 8M2 21c1-8 13-8 14 0M19 8v6M16 11h6','Grup baru',"sub('grup')"],['M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2z','Pindai QR','qrOpen()'],['M3 10v4h4l8 5V5L7 10zM18 9a4 4 0 010 6','Siaran','blPage()'],['M3 6h6l2 2h10v11H3z','Folder baru','foNew()'],['M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01','Posting foto','fdNew()'],['M4 5h16v14H4zM10 9l5 3-5 3z','Reel baru','rlNew()'],['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 8v8M8 12h8','Status baru','sw(4)']];
function tutup58(){const p=q('#plus58');if(!p)return;p.classList.remove('on');setTimeout(()=>{if(!p.classList.contains('on'))p.innerHTML=''},300)}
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
 const buat='<h4>Buat</h4><div class="g48 k57">'+BUAT.map(x=>`<button class="c48" onclick="${x[2]}">${ik(x[0])}<b>${x[1]}</b></button>`).join('')+'</div>';
 p.innerHTML=`<div class="pb58"></div><div class="pbx58" role="dialog" aria-label="Menu pintasan"><div class="ph58"><h3>Pintasan</h3><button class="ib" aria-label="Cari" onclick="gsOpen()">🔎</button><button class="ib" data-x58 aria-label="Tutup">✕</button></div><div class="body">${buat}${body.innerHTML}</div></div>`;
 p.classList.add('on')};
document.addEventListener('keydown',e=>{if(e.key=='Escape'){const p=q('#plus58.on');if(p&&!q('#sheet.on')){tutup58()}}});
function pasang(){
 const n=q('#nav');if(n&&!n.querySelector('.plus56'))n.innerHTML=nav(tab);
 else if(n)n.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==String(tab)));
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
const rd=window.render;window.render=()=>{rd();pasang()};
let raf=0;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pasang)}).observe(q('#app'),{childList:true,subtree:true});
})();
// tautan Reel yang dibagikan: ?reel=<id>
(()=>{const id=new URLSearchParams(location.search).get('reel');if(!/^[\w-]{1,40}$/.test(id||''))return;
let n=0;const t=setInterval(()=>{const ok=window.NXO&&NXO.mine&&NXO.mine();if(!ok&&++n<60)return;clearInterval(t);
 if(ok){rlOpen(false,id);history.replaceState(null,'',location.pathname)}else T('Masuk dulu untuk membuka Reel')},500)})();
