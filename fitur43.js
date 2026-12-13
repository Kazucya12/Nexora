// fitur43: FEED (foto + caption, suka, komentar). Butuh feed-online.sql.
(()=>{
const SB=()=>window.NXO&&NXO.sb&&NXO.sb(),ME=()=>window.NXO&&NXO.mine&&NXO.mine();
const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $f=s=>document.querySelector(s),N=20;
let P=[],names={},busy=false,end=false,pick=null;
const who=id=>names[id]||'pengguna';
const open=()=>!!$f('#sub.on #fdl');
async function getNames(ids){
 const miss=[...new Set(ids)].filter(i=>!names[i]);if(!miss.length)return;
 const{data}=await SB().from('profiles').select('id,username').in('id',miss);
 (data||[]).forEach(p=>names[p.id]=p.username)}

window.fdOpen=()=>{
 if(!SB()||!ME())return T('Masuk dengan akun dulu untuk membuka Feed');
 hal2('Feed','<div id="fdl"><button class="btn" onclick="fdNew()">＋ Posting foto</button><div id="fdp"></div><button class="btn g" id="fdm" onclick="fdMore()" hidden>Muat lagi</button></div>');
 P=[];end=false;load()};
async function load(){
 if(busy)return;busy=true;
 const box=$f('#fdp');if(box&&!P.length)box.innerHTML='<p class="mu fdc">Memuat…</p>';
 try{
  const sb=SB(),m=ME();
  let q=sb.from('posts').select('*,post_likes(count),post_comments(count)').order('created_at',{ascending:false}).limit(N);
  if(P.length)q=q.lt('created_at',P[P.length-1].created_at);
  const{data,error}=await q;if(error)throw error;
  end=data.length<N;
  if(data.length){
   const[l,u]=await Promise.all([
    sb.from('post_likes').select('post_id').eq('user_id',m.id).in('post_id',data.map(p=>p.id)),
    sb.storage.from('posts').createSignedUrls(data.map(p=>p.media_path),3600),
    getNames(data.map(p=>p.owner))]);
   const liked=new Set((l.data||[]).map(x=>x.post_id));
   data.forEach((p,i)=>P.push({...p,url:u.data&&u.data[i]&&u.data[i].signedUrl,liked:liked.has(p.id),
    nl:p.post_likes[0]?p.post_likes[0].count:0,nc:p.post_comments[0]?p.post_comments[0].count:0}))}
  draw()}
 catch(e){const b=$f('#fdp');if(b&&!P.length)b.innerHTML='<p class="mu fdc">Feed gagal dimuat. Pastikan feed-online.sql sudah dijalankan.</p>';T('Gagal memuat feed')}
 finally{busy=false}}
window.fdMore=load;
const card=p=>`<article class="fdk" id="fd-${p.id}">
<header><b>@${h(who(p.owner))}</b><span class="mu">${new Date(p.created_at).toLocaleDateString('id-ID',{day:'numeric',month:'short'})}</span>${p.owner==ME().id?`<button class="ib" aria-label="Hapus postingan" onclick="fdDel('${p.id}')">🗑️</button>`:''}</header>
<img src="${h(p.url)}" alt="${h(p.caption||'Foto postingan')}" loading="lazy" ondblclick="fdLike('${p.id}',true)">
<div class="fda"><button onclick="fdLike('${p.id}')" aria-pressed="${p.liked}">${p.liked?'❤️':'🤍'} ${p.nl}</button><button onclick="fdCom('${p.id}')">💬 ${p.nc}</button></div>
${p.caption?`<p><b>@${h(who(p.owner))}</b> ${h(p.caption)}</p>`:''}</article>`;
function draw(){
 if(!open())return;
 $f('#fdp').innerHTML=P.map(card).join('')||'<p class="mu fdc">Belum ada postingan. Jadilah yang pertama.</p>';
 $f('#fdm').hidden=end}
function redraw(p){const e=$f('#fd-'+p.id);if(e)e.outerHTML=card(p)}

const wait=new Set();
window.fdLike=async(id,only)=>{
 const p=P.find(x=>x.id==id);if(!p||wait.has(id)||(only&&p.liked))return;
 wait.add(id);
 const on=!p.liked,set=v=>{p.liked=v;p.nl+=v?1:-1;redraw(p)};
 set(on);
 try{const t=SB().from('post_likes');
  const{error}=on?await t.insert({post_id:id,user_id:ME().id}):await t.delete().eq('post_id',id).eq('user_id',ME().id);
  if(error&&error.code!='23505')throw error}
 catch(e){set(!on);T('Gagal menyimpan suka')}
 finally{wait.delete(id)}};

window.fdCom=async id=>{
 sheet(`<h3>Komentar</h3><div id="fdcl" data-p="${id}"><p class="mu">Memuat…</p></div><div class="fdi"><input class="fld" id="fdci" maxlength="500" placeholder="Tulis komentar…" onkeydown="if(event.key=='Enter')fdSend('${id}')"><button class="btn" onclick="fdSend('${id}')">Kirim</button></div>`);
 const{data,error}=await SB().from('post_comments').select('*').eq('post_id',id).order('created_at',{ascending:false}).limit(100);
 if(!error)await getNames(data.map(c=>c.user_id));
 const b=$f(`#fdcl[data-p="${id}"]`);if(!b)return;
 const p=P.find(x=>x.id==id),mine=ME().id;
 b.innerHTML=error?'<p class="mu">Komentar gagal dimuat.</p>':data.reverse().map(c=>`<div class="fdr"><span><b>@${h(who(c.user_id))}</b> ${h(c.body)}</span>${c.user_id==mine||(p&&p.owner==mine)?`<button aria-label="Hapus komentar" onclick="fdCDel('${c.id}','${id}')">✕</button>`:''}</div>`).join('')||'<p class="mu">Belum ada komentar.</p>'};
window.fdSend=async id=>{
 const i=$f('#fdci'),v=i&&i.value.trim();if(!v||i.disabled)return;i.disabled=true;
 const{error}=await SB().from('post_comments').insert({post_id:id,user_id:ME().id,body:v});
 if(error){i.disabled=false;return T('Komentar gagal dikirim')}
 const p=P.find(x=>x.id==id);if(p){p.nc++;redraw(p)}
 fdCom(id)};
window.fdCDel=async(c,id)=>{
 const{error}=await SB().from('post_comments').delete().eq('id',c);if(error)return T('Gagal menghapus');
 const p=P.find(x=>x.id==id);if(p){p.nc--;redraw(p)}
 fdCom(id)};

window.fdNew=()=>{
 pick=null;
 sheet('<h3>Postingan baru</h3><div class="fdf"><input type="file" accept="image/*" onchange="fdPick(this)"><img id="fdpv" alt="Pratinjau" hidden><textarea class="fld" id="fdcap" maxlength="1000" rows="3" placeholder="Tulis caption…"></textarea><p class="mu">Terlihat oleh semua pengguna ChatHub.</p><button class="btn" id="fdgo" onclick="fdPost()">Bagikan</button></div>')};
window.fdPick=async el=>{
 const f=el.files[0];if(!f)return;pick=null;
 try{const b=await createImageBitmap(f),k=Math.min(1,1440/Math.max(b.width,b.height)),c=document.createElement('canvas');
  c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  pick=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));
  const v=$f('#fdpv');v.src=URL.createObjectURL(pick);v.hidden=false}
 catch(e){T('Foto tidak bisa dibaca')}};
window.fdPost=async()=>{
 const btn=$f('#fdgo');if(!pick)return T('Pilih foto dulu');if(btn.disabled)return;btn.disabled=true;btn.textContent='Mengunggah…';
 const sb=SB(),m=ME(),path=m.id+'/'+Date.now()+'.jpg';
 try{
  let{error}=await sb.storage.from('posts').upload(path,pick,{contentType:'image/jpeg'});if(error)throw error;
  ({error}=await sb.from('posts').insert({owner:m.id,media_path:path,caption:$f('#fdcap').value.trim()||null}));
  if(error){await sb.storage.from('posts').remove([path]);throw error}
  sheetX();T('Postingan dibagikan');fdOpen()}
 catch(e){btn.disabled=false;btn.textContent='Bagikan';T('Gagal mengunggah')}};
window.fdDel=id=>sheet(`<h3>Hapus postingan?</h3><div class="fdf"><button class="btn" onclick="fdDel2('${id}')">Hapus</button><button class="btn g" onclick="sheetX()">Batal</button></div>`);
window.fdDel2=async id=>{
 const p=P.find(x=>x.id==id);sheetX();if(!p)return;
 const{error}=await SB().from('posts').delete().eq('id',id);if(error)return T('Gagal menghapus');
 await SB().storage.from('posts').remove([p.media_path]);
 P=P.filter(x=>x!==p);draw()};

// tombol Feed di navigasi bawah (navigasi digambar ulang oleh fitur lain)
function btn(){const n=$f('#nav');if(!n||n.querySelector('[data-fd]'))return;
 const b=document.createElement('button');b.dataset.fd=1;b.innerHTML='<span><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="1.6"/><path d="M5 19l5.5-6 4 4 2.5-2.5 4 4"/></svg></span>Feed';b.onclick=fdOpen;
 n.insertBefore(b,n.querySelector('[data-t="3"]'))}
const nav=$f('#nav');if(nav)new MutationObserver(btn).observe(nav,{childList:true});
btn();
})();
