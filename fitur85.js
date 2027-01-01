// fitur85: Reels — laporkan/blokir, simpan, geser progres, tahan 2x/jeda, kecepatan, tayangan, edit caption, tidak tertarik, unduh, draf
(()=>{
const q=s=>document.querySelector(s),sb=()=>window.NXO&&NXO.sb&&NXO.sb(),me=()=>window.NXO&&NXO.mine&&NXO.mine();
const baca85=(k,d)=>{try{return JSON.parse(localStorage.getItem('nx85_'+k))??d}catch(e){return d}};
const tulis85=(k,v)=>{try{localStorage.setItem('nx85_'+k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const kunci=k=>k+'_'+((me()||{}).id||'');
const ambil=k=>baca85(kunci(k),[]),simpan=(k,v)=>tulis85(kunci(k),v.slice(-200));
let blk=new Set(),laju=1;
window.rlSiap=async()=>{blk=new Set(ambil('blk'));try{const{data}=await sb().from('blocks').select('blocked').eq('blocker',me().id);(data||[]).forEach(x=>blk.add(x.blocked))}catch(e){}};
// saring yang diblokir/disembunyikan; "Untuk Kamu": diikuti + populer + baru, dikurangi kreator yang tidak diminati
window.rlSaring=(L,acak,FL)=>{const hide=new Set(ambil('hide')),bosan=ambil('bosan');
 L=L.filter(p=>!blk.has(p.owner)&&!hide.has(p.id));
 const skor=p=>(FL.has(p.owner)?3:0)+Math.log2(1+((p.post_likes[0]||{}).count||0))-2*bosan.filter(x=>x==p.owner).length-(Date.now()-new Date(p.created_at))/864e5/3;
 return acak?L.sort((a,b)=>skor(b)-skor(a)):L};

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
// tayangan: dihitung setelah 3 detik, sekali per akun
async function tayang(e){const s=e.querySelector('.v85');try{const t=()=>sb().from('post_views');
  await t().upsert({post_id:id(e),user_id:me().id},{onConflict:'post_id,user_id',ignoreDuplicates:true});
  const{count,error}=await t().select('*',{count:'exact',head:true}).eq('post_id',id(e));if(!error&&s)s.textContent='👁 '+count}catch(x){}}
const lihat=new IntersectionObserver(es=>es.forEach(x=>{const e=x.target;clearTimeout(e.t85);if(x.intersectionRatio>=.6)e.t85=setTimeout(()=>e.isConnected&&tayang(e),3000)}),{threshold:[0,.6]});
let auto=!!baca85('auto',false);
const label=()=>{const b=q('#g85');if(b){b.textContent=auto?'Auto ✓':'Auto';b.setAttribute('aria-pressed',auto);b.setAttribute('aria-label','Gulir otomatis')}};
// selesai: lanjut ke Reel berikutnya, atau muat ulang video supaya suaranya ikut mulai lagi
function selesai(e){const n=e.nextElementSibling;
 if(auto&&n&&!q('#sheet.on')&&!document.hidden)return n.scrollIntoView({behavior:'smooth'});
 const v=video(e),bisu=v.muted;v.load();v.muted=bisu;v.play().catch(()=>{})}
function pasang(){
 document.querySelectorAll('#rlf .rls:not([data-85])').forEach(e=>{e.dataset['85']=1;
  e.querySelector('.rlr').insertAdjacentHTML('beforeend','<button aria-label="Opsi lain"><span>⋯</span><small>Lainnya</small></button>');
  e.querySelector('.rlr').lastChild.onclick=()=>menu(e);
  e.querySelector('.rlcap').insertAdjacentHTML('afterbegin','<small class="v85"></small> ');
  video(e).defaultPlaybackRate=video(e).playbackRate=laju;geser(e);tahan(e);lihat.observe(e);video(e).loop=false;video(e).onended=()=>selesai(e)});
 const k=q('#rl .rlh');if(k&&!q('#g85')){k.insertAdjacentHTML('beforeend','<button class="rlb" id="g85" style="width:auto;padding:0 8px;font-size:12px"></button>');q('#g85').onclick=()=>{auto=!auto;tulis85('auto',auto);label();T(auto?'Gulir otomatis aktif':'Gulir otomatis mati')};label()}
 const h=q('#rl .rlh');if(h&&!q('#s85h')){h.insertAdjacentHTML('beforeend','<button class="rlb" id="s85h" aria-label="Reels tersimpan">🔖</button>');
  q('#s85h').onclick=()=>{const L=ambil('save');if(!L.length)return T('Belum ada Reel tersimpan');window.rlSimpanan=L;rlOpen();}}}
new MutationObserver(pasang).observe(q('#app')||document.body,{childList:true,subtree:true});
const tutup=window.rlClose,buka=window.rlOpen;
window.rlClose=()=>{window.rlSimpanan=null;tutup()};
window.rlOpen=(...a)=>{const s=window.rlSimpanan;buka(...a);window.rlSimpanan=s;const b=q('#rl .rlh b');if(s&&b)b.textContent='Tersimpan'};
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
document.head.insertAdjacentHTML('beforeend','<style>#rl .rlp{height:22px;background:linear-gradient(#0000 16px,#fff3 16px);display:flex;align-items:flex-end;touch-action:none;cursor:pointer}#rl .rlp i{height:6px}#rl .rlt{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#rl .rlr{gap:8px}.v85{display:block}</style>');
})();
