// fitur85: Reels — laporkan/blokir, simpan, geser progres, tahan 2x/jeda, kecepatan, tayangan, edit caption, tidak tertarik, unduh, draf
(()=>{
const q=s=>document.querySelector(s),sb=()=>window.NXO&&NXO.sb&&NXO.sb(),me=()=>window.NXO&&NXO.mine&&NXO.mine();
const baca85=(k,d)=>{try{return JSON.parse(localStorage.getItem('nx85_'+k))??d}catch(e){return d}};
const tulis85=(k,v)=>{try{localStorage.setItem('nx85_'+k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kunci=k=>k+'_'+((me()||{}).id||'');
const ambil=k=>baca85(kunci(k),[]),simpan=(k,v)=>tulis85(kunci(k),v.slice(k=='lihat'?-500:-200));
let blk=new Set(),laju=1;
window.rlSiap=async()=>{blk=new Set(ambil('blk'));try{const{data}=await sb().from('blocks').select('blocked').eq('blocker',me().id);(data||[]).forEach(x=>blk.add(x.blocked))}catch(e){}};
// saring yang diblokir/disembunyikan; "Untuk Kamu": diikuti + populer + baru, dikurangi kreator yang tidak diminati
window.rlSaring=(L,acak,FL)=>{const hide=new Set(ambil('hide')),bosan=ambil('bosan');
 L=L.filter(p=>!blk.has(p.owner)&&!hide.has(p.id));
 const skor=p=>(FL.has(p.owner)?3:0)+Math.log2(1+((p.post_likes[0]||{}).count||0))-2*bosan.filter(x=>x==p.owner).length-(Date.now()-new Date(p.created_at))/864e5/3;
 return acak?L.sort((a,b)=>skor(b)-skor(a)):L};

// antrean "Untukmu": acak berbobot; yang belum ditonton selalu didahulukan
window.rlAntre=async()=>{const m=me().id;
 const[r,f]=await Promise.all([sb().from('posts').select('id,owner,created_at,post_likes(count)').like('media_path','%.reel').order('created_at',{ascending:false}).limit(300),
  sb().from('follows').select('following').eq('follower',m)]);
 if(r.error)throw r.error;
 const ikut=new Set((f.data||[]).map(x=>x.following)),sudah=new Set(ambil('lihat')),bosan=ambil('bosan'),hide=new Set(ambil('hide'));
 const skor=p=>(sudah.has(p.id)?-100:0)+(p.owner==m?-5:0)+(ikut.has(p.owner)?2:0)+Math.log2(1+(((p.post_likes||[])[0]||{}).count||0))+3/(1+(Date.now()-new Date(p.created_at))/864e5)-2*bosan.filter(x=>x==p.owner).length+Math.random()*4;
 const L=(r.data||[]).filter(p=>!hide.has(p.id)&&!blk.has(p.owner)).map(p=>[skor(p),p]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 // jangan dua Reel berturut-turut dari orang yang sama
 for(let i=1;i<L.length;i++)if(L[i].owner==L[i-1].owner){const j=L.findIndex((p,k)=>k>i&&p.owner!=L[i].owner);if(j>0)L.splice(i,0,...L.splice(j,1))}
 return L.map(p=>p.id)};
const id=e=>e.id.slice(3),milik=e=>((e.querySelector('.rlph')||{}).getAttribute?.('onclick')||'').split("'")[1];
const video=e=>e.querySelector('video');
function buang(e){const n=e.nextElementSibling||e.previousElementSibling;video(e).pause();e.remove();n?n.scrollIntoView():rlOpen()}
const baris=(a,t)=>`<button class="row" data-a="${a}"><span class="m"><b>${t}</b></span></button>`;
function menu(e){
 const i=id(e),o=milik(e),saya=o==me().id,ada=ambil('save').includes(i);
 sheet('<h3>Opsi Reel</h3><div id="m85">'+baris('save',ada?'🔖 Hapus dari Tersimpan':'🔖 Simpan')+baris('laju','⏩ Kecepatan: '+laju+'x')+baris('unduh','⬇️ Unduh video')+
  (saya?baris('edit','✏️ Edit caption'):baris('bosan','🙈 Tidak tertarik')+baris('lapor','🚩 Laporkan')+baris('blok','⛔ Blokir pengguna'))+'</div>');
 q('#m85').onclick=ev=>{const b=ev.target.closest('[data-a]');b&&aksi[b.dataset.a](e,i,o)}}
const aksi={
 save(e,i){const L=ambil('save'),ada=L.includes(i);simpan('save',ada?L.filter(x=>x!=i):[...L,i]);sheetX();T(ada?'Dihapus dari Tersimpan':'Reel disimpan')},
 laju(e){laju={1:1.5,1.5:2,2:.5,.5:1}[laju];document.querySelectorAll('#rlf video').forEach(v=>v.playbackRate=v.defaultPlaybackRate=laju);menu(e)},
 async unduh(e){sheetX();T('Mengunduh…');try{const b=await(await fetch(video(e).dataset.s)).blob(),f=new File([b],'reel.'+(b.type.includes('webm')?'webm':'mp4'),{type:b.type||'video/mp4'});
   if(window.Capacitor&&navigator.canShare?.({files:[f]}))return await navigator.share({files:[f]});
   const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e4)}catch(x){if(x.name!='AbortError')T('Gagal mengunduh')}},
 bosan(e,i,o){simpan('hide',[...ambil('hide'),i]);simpan('bosan',[...ambil('bosan'),o]);sheetX();buang(e);T('Reel seperti ini akan dikurangi')},
 lapor(e,i,o){sheet('<h3>Laporkan Reel</h3><div id="l85">'+['Spam','Penipuan','Pelecehan','Konten dewasa','Kekerasan','Lainnya'].map(x=>baris(x,x)).join('')+'</div>');
  q('#l85').onclick=async ev=>{const b=ev.target.closest('[data-a]');if(!b)return;sheetX();
   const{error}=await sb().from('reports').insert({reporter:me().id,reported:o,reason:b.dataset.a,ctx:'reel:'+i});
   if(error)return T('Laporan gagal: '+error.message);simpan('hide',[...ambil('hide'),i]);buang(e);T('Laporan terkirim. Terima kasih')}},
 blok(e,i,o){sheet('<h3>Blokir pengguna ini?</h3><div class="fdf"><button class="btn" id="b85">Blokir</button></div>');
  q('#b85').onclick=async()=>{sheetX();const{error}=await sb().from('blocks').upsert({blocker:me().id,blocked:o});
   if(error)return T('Gagal memblokir: '+error.message);simpan('blk',[...ambil('blk'),o]);T('Pengguna diblokir');rlOpen()}},
 edit(e,i){const p=e.querySelector('.rlcap p');
  sheet(`<h3>Edit caption</h3><div class="fdf"><textarea class="fld" id="c85" maxlength="500" rows="4">${esc(p&&p.textContent)}</textarea><button class="btn" id="s85">Simpan</button></div>`);
  q('#s85').onclick=async()=>{const c=q('#c85').value.trim();const{data,error}=await sb().from('posts').update({caption:c||null}).eq('id',i).select('id');
   if(error||!data?.length)return T('Gagal. Jalankan reels-tambahan.sql di Supabase');
   let t=e.querySelector('.rlcap p');if(!t){t=document.createElement('p');q('#rl-'+i+' .rlcap').appendChild(t)}t.textContent=c;sheetX();T('Caption diperbarui')}}
};
// geser bar progres
function geser(e){const bar=e.querySelector('.rlp');let on=0;
 const ke=x=>{const v=video(e),r=bar.getBoundingClientRect();if(v.duration)v.currentTime=Math.min(1,Math.max(0,(x-r.left)/r.width))*v.duration;rlTime(v)};
 bar.onpointerdown=ev=>{on=1;bar.setPointerCapture(ev.pointerId);ke(ev.clientX);ev.stopPropagation()};
 bar.onpointermove=ev=>on&&ke(ev.clientX);bar.onpointerup=bar.onpointercancel=()=>on=0;
 ['touchstart','touchmove','touchend'].forEach(n=>bar.addEventListener(n,ev=>ev.stopPropagation()))}
// tahan: tepi kiri/kanan = 2x, tengah = jeda
function tahan(e){const l=e.querySelector('.rlt');let t,aktif,x=0,y=0;
 const lepas=()=>{clearTimeout(t);if(!aktif)return;const v=video(e);aktif=='2x'?v.playbackRate=laju:v.play().catch(()=>{});aktif=0;e.dataset.tahan=Date.now()};
 l.addEventListener('pointerdown',ev=>{x=ev.clientX;y=ev.clientY;t=setTimeout(()=>{const r=l.getBoundingClientRect(),f=(x-r.left)/r.width,v=video(e);
   if(f<.3||f>.7){aktif='2x';v.playbackRate=2;T('Kecepatan 2x')}else{aktif='jeda';v.pause()}},350)});
 l.addEventListener('pointermove',ev=>{if(Math.hypot(ev.clientX-x,ev.clientY-y)>12)clearTimeout(t)});
 ['pointerup','pointercancel','pointerleave'].forEach(n=>l.addEventListener(n,lepas));
 l.oncontextmenu=ev=>ev.preventDefault()}
// ketukan setelah tahan tidak dihitung
document.addEventListener('click',ev=>{const e=ev.target.closest?.('.rls');if(e&&ev.target.classList.contains('rlt')&&Date.now()-e.dataset.tahan<400){ev.stopPropagation();ev.preventDefault()}},true);
// tayangan: tiap putaran (termasuk ulangan) dihitung; pemilik Reel tidak dihitung
function tayang(e){const v=video(e),o=milik(e);
 v.addEventListener('timeupdate',()=>{if(e.hit||v.paused||!v.currentTime||v.currentTime<Math.min(3,(v.duration||3)*.9))return;e.hit=1;simpan('lihat',[...ambil('lihat').filter(x=>x!=id(e)),id(e)]);
  if(o&&o!=me().id)sb().from('post_views').insert({post_id:id(e),user_id:me().id}).then(()=>{},()=>{})})}
const lihat=new IntersectionObserver(es=>es.forEach(x=>{if(x.intersectionRatio<.6)x.target.hit=0}),{threshold:[0,.6]});
let auto=!!baca85('auto',false);
const label=()=>{const b=q('#g85');if(b){b.textContent=auto?'Auto ✓':'Auto';b.setAttribute('aria-pressed',auto);b.setAttribute('aria-label','Gulir otomatis')}};
// selesai: lanjut ke Reel berikutnya, atau muat ulang video supaya suaranya ikut mulai lagi
function selesai(e){e.hit=0;const n=e.nextElementSibling;
 if(auto&&n&&!q('#sheet.on')&&!q('#pf85')&&!document.hidden)return n.scrollIntoView({behavior:'smooth'});
 const v=video(e),bisu=v.muted;v.load();v.muted=bisu;v.play().catch(()=>{})}
function pasang(){
 document.querySelectorAll('#rlf .rls:not([data-85])').forEach(e=>{e.dataset['85']=1;
  e.querySelector('.rlr').insertAdjacentHTML('beforeend','<button aria-label="Opsi lain"><span>⋯</span><small>Lainnya</small></button>');
  e.querySelector('.rlr').lastChild.onclick=()=>menu(e);
  const f=e.querySelector('.rlfo'),nama=e.querySelector('.rlcap b');
  if(f&&nama&&milik(e)!=me().id){const o=milik(e);nama.insertAdjacentHTML('afterend',`<button class="ik85" data-o="${o}"></button>`);
   nama.nextElementSibling.onclick=()=>rlFollow(o);tandai(o,f.textContent.includes('✓'))}
  video(e).defaultPlaybackRate=video(e).playbackRate=laju;geser(e);tahan(e);lihat.observe(e);tayang(e);video(e).loop=false;video(e).onended=()=>selesai(e)});
 const k=q('#rl .rlh');if(k&&!q('#g85')){k.insertAdjacentHTML('beforeend','<button class="rlb" id="g85" style="width:auto;padding:0 8px;font-size:12px"></button>');q('#g85').onclick=()=>{auto=!auto;tulis85('auto',auto);label();T(auto?'Gulir otomatis aktif':'Gulir otomatis mati')};label()}
 const h=q('#rl .rlh');if(h&&!q('#s85h')){h.insertAdjacentHTML('beforeend','<button class="rlb" id="s85h" aria-label="Reels tersimpan">🔖</button>');
  q('#s85h').onclick=()=>{const L=ambil('save');if(!L.length)return T('Belum ada Reel tersimpan');window.rlSimpanan=L;rlOpen();}}}
new MutationObserver(pasang).observe(q('#app')||document.body,{childList:true,subtree:true});
const tutup=window.rlClose,buka=window.rlOpen;
window.rlClose=()=>{window.rlSimpanan=null;tutup()};
window.rlOpen=(...a)=>{const s=window.rlSimpanan;buka(...a);window.rlSimpanan=s;const b=q('#rl .rlh b');if(s&&b)b.textContent='Tersimpan'};
const tandai=(o,ya)=>document.querySelectorAll('.ik85[data-o="'+o+'"]').forEach(b=>{b.textContent=ya?'Diikuti':'Ikuti';b.classList.toggle('ya',ya)});
const ikuti=window.rlFollow;window.rlFollow=async o=>{await ikuti(o);const f=q('#rl .rlfo[data-o="'+o+'"]');f&&tandai(o,f.textContent.includes('✓'))};
// halaman profil pembuat Reel
async function profil(uid){
 if(!q('#rl'))return;q('#pf85')?.remove();
 const semua=[...document.querySelectorAll('#rlf video')],v=(document.querySelector('#rlf .rls:not(.paused) video:not([data-x])')&&semua.find(x=>!x.paused));semua.forEach(x=>x.pause());
 const el=document.createElement('div');el.id='pf85';
 el.innerHTML='<div class="h85"><button class="ib" aria-label="Kembali">←</button><b>Profil</b></div><div class="i85">Memuat…</div>';
 q('#rl').appendChild(el);el.querySelector('.h85 button').onclick=()=>{el.remove();v&&v.isConnected&&v.play().catch(()=>{})};
 const isi=el.querySelector('.i85'),c={count:'exact',head:true},saya=me().id,sendiri=uid==saya;
 const reel=()=>sb().from('posts').select('id,media_path,post_likes(count)').like('media_path','%.reel').order('created_at',{ascending:false}).limit(30);
 try{
  const[p,r,pengikut,ikut,aku]=await Promise.all([
   sb().from('profiles').select('*').eq('id',uid).maybeSingle(),reel().eq('owner',uid),
   sb().from('follows').select('follower',c).eq('following',uid),
   sb().from('follows').select('following',c).eq('follower',uid),
   sb().from('follows').select('following').eq('follower',saya).eq('following',uid)]);
  if(r.error)throw r.error;
  const d=p.data||{},nm=d.username||'pengguna',video=r.data||[],suka=video.reduce((a,x)=>a+(((x.post_likes||[])[0]||{}).count||0),0);
  let ya=!!(aku.data&&aku.data.length),n=pengikut.count||0;
  isi.innerHTML=`<div class="w85"><div class="t85"><div class="a85">${d.avatar?`<img alt="" src="${esc(NX_SERVER.url+'/storage/v1/object/public/avatars/'+d.avatar)}">`:esc(nm.charAt(0).toUpperCase())}</div>
   <div class="d85"><h3>${esc(d.name||d.display_name||nm)} <small>@${esc(nm)}</small></h3>
   <div class="s85"><span><b>${ikut.count||0}</b> Mengikuti</span><span><b id="n85">${n}</b> Pengikut</span><span><b>${suka}</b> Suka</span></div>
   <div class="k85">${sendiri?'<button id="e85">Edit profil</button>':'<button id="f85"></button><button id="m85p">Kirim pesan</button>'}<button id="sh85" aria-label="Bagikan profil">↗</button></div>
   <p>${esc(d.bio||'Belum ada biodata.')}</p></div></div>
   <div class="tb85"><button data-t="v">Video</button>${sendiri?'<button data-t="f">Favorit</button><button data-t="l">Disukai</button>':''}</div><div class="g85"></div></div>`;
  const g=isi.querySelector('.g85');let urut=0;
  async function tab(t){const k=++urut;isi.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==t));g.innerHTML='<p>Memuat…</p>';
   let L=video;
   if(t!='v'){let ids=ambil('save');if(t=='l')ids=((await sb().from('post_likes').select('post_id').eq('user_id',saya).limit(200)).data||[]).map(x=>x.post_id);
    L=ids.length?(await reel().in('id',ids)).data||[]:[]}
   const url=L.length?(await sb().storage.from('posts').createSignedUrls(L.map(x=>x.media_path),3600)).data||[]:[];
   if(k!=urut)return;
   g.innerHTML=L.map((x,i)=>`<button data-i="${x.id}"><video muted playsinline preload="metadata" src="${esc((url[i]||{}).signedUrl)}#t=0.1"></video><small data-v="${x.id}">▷ –</small></button>`).join('')||'<p class="mu">Belum ada video.</p>';
   L.forEach(async x=>{const{count,error}=await sb().from('post_views').select('*',c).eq('post_id',x.id);const s=g.querySelector('[data-v="'+x.id+'"]');if(s&&!error)s.textContent='▷ '+(count||0)});
   g.onclick=ev=>{const b=ev.target.closest('[data-i]');if(!b)return;if(t=='v')window.rlWho=uid;else window.rlSimpanan=L.map(x=>x.id);rlOpen(false,b.dataset.i);tombolX()}}
  isi.querySelector('.tb85').onclick=ev=>{const b=ev.target.closest('[data-t]');b&&tab(b.dataset.t)};
  const f=isi.querySelector('#f85'),label=()=>{f.textContent=ya?'Diikuti ✓':'Ikuti';f.classList.toggle('ut',!ya)};
  if(f){label();f.onclick=async()=>{f.disabled=true;const t=sb().from('follows');
    const{error}=ya?await t.delete().eq('follower',saya).eq('following',uid):await t.insert({following:uid});
    f.disabled=false;if(error)return T('Gagal, coba lagi');ya=!ya;n+=ya?1:-1;label();isi.querySelector('#n85').textContent=n;tandai(uid,ya)};
   isi.querySelector('#m85p').onclick=()=>{const k=NXO.contact(nm,uid);save();render();rlClose();openChat(k)}}
  const e=isi.querySelector('#e85');e&&(e.onclick=()=>{rlClose();sw(3)});
  isi.querySelector('#sh85').onclick=async()=>{const url=(window.NX_API_BASE||location.origin)+'/#add='+nm;
   try{if(navigator.share)await navigator.share({url});else{await navigator.clipboard.writeText(url);T('Tautan disalin')}}catch(x){}};
  tab('v')
 }catch(x){isi.textContent='Profil gagal dimuat.'}}
window.rlUser=profil;
// selama profil terbuka, video Reel tidak boleh berbunyi (termasuk yang baru selesai dimuat)
document.addEventListener('play',ev=>{if(q('#pf85')&&ev.target.closest?.('#rlf'))ev.target.pause()},true);
// ✕ pada Reel yang dibuka dari profil: tutup semua, kembali ke beranda (Chat)
function tombolX(){const h=q('#rl .rlh');if(!h)return;h.insertAdjacentHTML('beforeend','<button class="rlb" aria-label="Tutup, kembali ke beranda" style="order:9">✕</button>');h.lastChild.onclick=()=>{rlClose();sw(0)}}
window.rlTagBuka=async u=>{const{data}=await sb().from('profiles').select('id').eq('username',u).maybeSingle();data?profil(data.id):T('@'+u+' tidak ditemukan')};
// draf (satu per akun) di IndexedDB
const db=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('nx85',1);o.onupgradeneeded=()=>o.result.createObjectStore('d');o.onerror=()=>no(o.error);
 o.onsuccess=()=>{const tx=o.result.transaction('d',mode),r=fn(tx.objectStore('d'));tx.oncomplete=()=>{o.result.close();ok(r.result)};tx.onerror=()=>no(tx.error)}});
let file=null,pakai=0;
const pilih=window.rlPick;window.rlPick=el=>{file=el.files[0]||null;return pilih(el)};
window.rlDrafSelesai=()=>{if(pakai){pakai=0;db('readwrite',s=>s.delete(kunci('draf'))).catch(()=>{})}};
const baru=window.rlNew;window.rlNew=async(...a)=>{file=null;pakai=0;await baru(...a);const go=q('#rlgo');if(!go)return;
 const d=await db('readonly',s=>s.get(kunci('draf'))).catch(()=>null);
 go.insertAdjacentHTML('afterend','<button class="btn g" id="d85s">Simpan draf</button>'+(d?'<button class="btn g" id="d85o">Buka draf</button>':''));
 q('#d85s').onclick=async()=>{if(!file)return T('Pilih video dulu');try{await db('readwrite',s=>s.put({file,cap:q('#rlcap').value},kunci('draf')));sheetX();T('Draf disimpan di perangkat ini')}catch(x){T('Draf gagal disimpan')}};
 if(d)q('#d85o').onclick=async()=>{pakai=1;q('#rlcap').value=d.cap;await window.rlPick({files:[d.file],value:''})}};
document.head.insertAdjacentHTML('beforeend','<style>#rl .rlp{height:22px;background:linear-gradient(#0000 16px,#fff3 16px);display:flex;align-items:flex-end;touch-action:none;cursor:pointer}#rl .rlp i{height:6px}#rl .rlt{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#rl .rlr{gap:8px}#rl .rlfo{display:none}.ik85{width:auto;margin-left:8px;padding:3px 12px;border:1px solid #fff;border-radius:8px;background:none;color:#fff;font:700 12px inherit;vertical-align:middle}.ik85.ya{border-color:#fff6;background:#fff2}#pf85{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;background:var(--bg,#031620);color:var(--tx,#fff)}#pf85 .h85{display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 10px}#pf85 .i85{flex:1;overflow:auto;text-align:center}#pf85 .w85{max-width:860px;margin:0 auto;padding:8px 14px;text-align:left}#pf85 .t85{display:flex;gap:16px;align-items:flex-start}#pf85 .d85{flex:1;min-width:0}#pf85 .a85{flex:none;width:clamp(72px,18vw,128px);aspect-ratio:1;border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:36px;background:#7e57c2;color:#fff}#pf85 .a85 img{width:100%;height:100%;object-fit:cover}#pf85 h3{margin:0 0 6px;font-size:18px;overflow-wrap:anywhere}#pf85 h3 small{font-weight:400;font-size:13px;opacity:.65}#pf85 .s85{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px}#pf85 p{margin:8px 0;font-size:13px}#pf85 .k85{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#pf85 .k85 button{width:auto;border:0;border-radius:99px;padding:8px 14px;background:#8883;color:inherit;font:600 13px inherit}#pf85 .k85 button.ut{background:var(--ac);color:#fff}#pf85 .tb85{display:flex;margin:10px 0 12px;border-bottom:1px solid #8883}#pf85 .tb85 button{width:auto;padding:10px 20px;border:0;border-bottom:2px solid transparent;background:none;color:inherit;font:600 14px inherit;opacity:.6}#pf85 .tb85 button.on{opacity:1;border-color:currentColor}#pf85 .g85{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px}@media(min-width:600px){#pf85 .g85{grid-template-columns:repeat(auto-fill,180px)}}#pf85 .g85 p{grid-column:1/-1}#pf85 .g85 button{position:relative;width:100%;padding:0;border:0;border-radius:8px;overflow:hidden;aspect-ratio:3/4;background:#000}#pf85 .g85 video{width:100%;height:100%;object-fit:cover;pointer-events:none}#pf85 .g85 small{position:absolute;left:8px;bottom:6px;color:#fff;font-weight:700;text-shadow:0 1px 3px #000}</style>');
})();
