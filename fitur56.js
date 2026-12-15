// ChatHub fitur56: tata letak baru (Beranda, navigasi, Reels, Feed, Chat). Warna memakai variabel tema bawaan.
(()=>{
const q=s=>document.querySelector(s),sb=()=>window.NXO&&NXO.sb&&NXO.sb(),mine=()=>window.NXO&&NXO.mine&&NXO.mine();
const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',reel:'M4 4h16v16H4zM4 9h16M10 12l5 3-5 3z',chat:'M4 4h16v12H9l-5 4z',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-8 15-8 16 0'};
const nav=a=>[[5,'home','Beranda','sw(5)'],['r','reel','Reels','rlOpen()'],['+'],[0,'chat','Chat','sw(0)'],[3,'user','Profil','sw(3)']].map(n=>n[0]=='+'
 ?'<button class="plus56" aria-label="Buat" onclick="buat56()"><i>＋</i></button>'
 :`<button data-t="${n[0]}" class="${a===n[0]?'on':''}" onclick="rlClose();${n[3]}"><span>${ic(I[n[1]])}</span>${n[2]}</button>`).join('');
window.buat56=()=>sheet('<h3>Buat</h3><div class="fdf"><button class="btn" onclick="sheetX();fdNew()">Posting foto</button><button class="btn" onclick="sheetX();rlNew()">Reel baru</button><button class="btn g" onclick="sheetX();sw(4)">Status</button></div>');
function pasang(){
 const n=q('#nav');if(n&&!n.querySelector('.plus56'))n.innerHTML=nav(tab);
 else if(n)n.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==String(tab)));
 const r=q('#rl');
 if(r&&!r.querySelector('.tab56')){
  r.insertAdjacentHTML('beforeend',`<nav class="nav nav56">${nav('r')}</nav>`);
  const t=window.rlTab||'';
  r.querySelector('.rlh').insertAdjacentHTML('afterend','<div class="tab56">'+[['','Untukmu'],['ikut','Mengikuti'],['trend','Trend']].map(x=>`<button class="${t==x[0]?'on':''}" onclick="window.rlTab='${x[0]}';rlOpen()">${x[1]}</button>`).join('')+'</div>')}
 const l=q('#fdl');if(l&&!l.querySelector('.tulis56'))l.insertAdjacentHTML('afterbegin','<button class="tulis56" onclick="fdNew()">Apa yang kamu pikirkan?</button>');
 const s=q('#st48');if(s&&!q('.judul56'))s.insertAdjacentHTML('afterend','<h4 class="judul56">Chat Terbaru</h4>');
}
// Beranda
const old=window.exp48;
window.exp48=()=>{
 const d=document.createElement('div');d.innerHTML=old();
 const top=d.querySelector('.top'),body=d.querySelector('.body');
 top.innerHTML=`<button class="av56" aria-label="Profil" onclick="sw(3)">${String(me||'?').replace('@','').charAt(0).toUpperCase().replace(/[<&]/,'?')}</button><h3 style="flex:1">Chat<em>Hub</em></h3><button class="ib" aria-label="Cari" onclick="gsOpen()">🔎</button>`;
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
