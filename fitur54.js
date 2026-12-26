// NEXORA fitur54: REELS — video pendek layar penuh, geser atas/bawah, suka, komentar, unggah.
// Memakai tabel & bucket yang sama dengan Feed (posts, post_likes, post_comments, bucket "posts"); tidak butuh SQL baru.
// Reel dikenali dari ekstensi file ".reel" pada media_path (Feed foto menyaring ekstensi ini).
(()=>{
const SB=()=>window.NXO&&NXO.sb&&NXO.sb(),ME=()=>window.NXO&&NXO.mine&&NXO.mine();
const h=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $r=s=>document.querySelector(s),N=8,MAXMB=50,MAXSEC=90;
let R=[],names={},busy=false,end=false,mineOnly=false,io=null,cur=-1,pick=null,M=false;
try{M=localStorage.getItem('nexora_rl_mute')=='1'}catch(e){}
const who=id=>names[id]||'pengguna';
async function getNames(ids){
 const miss=[...new Set(ids)].filter(i=>!names[i]);if(!miss.length)return;
 const{data}=await SB().from('profiles').select('id,username').in('id',miss);
 (data||[]).forEach(p=>names[p.id]=p.username)}
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+' jt':n>=1e4?(n/1e3).toFixed(1)+' rb':String(n);
const vids=()=>[...document.querySelectorAll('#rlf .rls')];
const vid=id=>{const e=$r('#rl-'+id);return e&&e.querySelector('video')};

let only=null,FL=new Set(),AV={};
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IK={back:sv('M15 5l-7 7 7 7'),plus:sv('M12 5v14M5 12h14'),vol:sv('M11 5L6 9H3v6h3l5 4zM15 9a4 4 0 010 6M18 6a8 8 0 010 12'),mute:sv('M11 5L6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6')};
window.rlOpen=(mine,startId)=>{
 only=window.rlWho||null;window.rlWho=null;
 if(!SB()||!ME())return T('Masuk dengan akun dulu untuk membuka Reels');
 rlClose();mineOnly=!!mine;R=[];end=false;cur=-1;
 const o=document.createElement('div');o.id='rl';o.className=mine?'on mine':'on';
 o.innerHTML=`<div class="rlh"><button class="rlb" aria-label="Kembali" onclick="rlClose()">${IK.back}</button><b>${mine?'Reels Saya':'Reels'}</b><span style="flex:1"></span><button class="rlb" id="rlm" aria-label="Suara" onclick="rlMute()">${M?IK.mute:IK.vol}</button><button class="rlb" aria-label="Buat Reel" onclick="rlNew()">${IK.plus}</button></div><div id="rlf" tabindex="-1"></div>`;
 ($r('#app')||document.body).appendChild(o);
 io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>=.6)activate(vids().indexOf(e.target))}),{root:$r('#rlf'),threshold:[.6]});
 load(startId)};
window.rlMine=()=>rlOpen(true);
window.rlClose=()=>{
 const o=$r('#rl');if(!o)return;
 o.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
 io&&io.disconnect();io=null;o.remove();cur=-1};

async function load(startId){
 if(busy||end)return;busy=true;
 const box=$r('#rlf');if(box&&!R.length)box.innerHTML='<p class="rlmsg">Memuat…</p>';
 try{
  const sb=SB(),m=ME();
  let q=sb.from('posts').select('*,post_likes(count),post_comments(count)').like('media_path','%.reel').order('created_at',{ascending:false}).limit(N);
  if(only)q=q.eq('owner',only);
  else if(mineOnly)q=q.eq('owner',m.id);
  else if(window.rlTab=='ikut'){const f=await sb.from('follows').select('following').eq('follower',m.id);q=q.in('owner',(f.data||[]).map(x=>x.following))}
  if(R.length)q=q.lt('created_at',R[R.length-1].created_at);
  const{data,error}=await q;if(error)throw error;
  end=data.length<N;
  if(startId&&!R.length&&!data.some(p=>p.id==startId)){const one=await sb.from('posts').select('*,post_likes(count),post_comments(count)').eq('id',startId).like('media_path','%.reel').maybeSingle();if(one.data)data.unshift(one.data)}
  if(data.length){const ow=[...new Set(data.map(p=>p.owner))];
   const[fo,av]=await Promise.all([sb.from('follows').select('following').eq('follower',m.id).in('following',ow),sb.from('profiles').select('id,avatar').in('id',ow)]);
   FL=new Set([...FL,...(fo.data||[]).map(x=>x.following)]);(av.data||[]).forEach(x=>AV[x.id]=x.avatar)}
  if(window.rlTab=='trend'&&!mineOnly){data.sort((a,b)=>((b.post_likes[0]||{}).count||0)-((a.post_likes[0]||{}).count||0));end=true}
  const fresh=[];
  if(data.length){
   const[l,u]=await Promise.all([
    sb.from('post_likes').select('post_id').eq('user_id',m.id).in('post_id',data.map(p=>p.id)),
    sb.storage.from('posts').createSignedUrls(data.map(p=>p.media_path),3600),
    getNames(data.map(p=>p.owner))]);
   const liked=new Set((l.data||[]).map(x=>x.post_id));
   data.forEach((p,i)=>{const r={...p,url:u.data&&u.data[i]&&u.data[i].signedUrl,liked:liked.has(p.id),
    nl:p.post_likes[0]?p.post_likes[0].count:0,nc:p.post_comments[0]?p.post_comments[0].count:0};R.push(r);fresh.push(r)})}
  const f=$r('#rlf');if(!f)return;
  if(!R.length){f.innerHTML=`<p class="rlmsg">${mineOnly?'Kamu belum mengunggah Reel.':'Belum ada Reel. Jadilah yang pertama!'}<br><button class="rlpill" onclick="rlNew()">＋ Buat Reel</button></p>`;return}
  if(f.querySelector('.rlmsg'))f.innerHTML='';
  f.insertAdjacentHTML('beforeend',fresh.map(item).join(''));
  const all=vids();fresh.forEach(r=>{const e=$r('#rl-'+r.id);e&&io&&io.observe(e)});
  if(startId){const e=$r('#rl-'+startId);e&&e.scrollIntoView()}
  if(cur<0&&all.length)activate(0)}
 catch(e){const f=$r('#rlf');if(f&&!R.length)f.innerHTML='<p class="rlmsg">Reels gagal dimuat.<br><small>Pastikan feed-online.sql sudah dijalankan dan bucket "posts" bisa diakses.</small></p>';else T('Gagal memuat Reels')}
 finally{busy=false}}

const item=p=>`<section class="rls" id="rl-${p.id}">
<video playsinline loop preload="auto" ${M?'muted':''} data-s="${h(p.url)}" onloadedmetadata="rlMeta(this)" onerror="this.parentNode.classList.add('err')" ontimeupdate="rlTime(this)"></video>
<div class="rlt" onclick="rlTap('${p.id}',event)"></div>
<div class="rler">Video tidak bisa diputar</div>
<div class="rlp"><i></i></div>
<div class="rlr">
 <div class="rlav"><button class="rlph" aria-label="Lihat Reels pengguna" onclick="rlUser('${p.owner}')">${AV[p.owner]?`<img alt="" src="${h(NX_SERVER.url+'/storage/v1/object/public/avatars/'+AV[p.owner])}">`:h(String(who(p.owner)).charAt(0).toUpperCase())}</button>${p.owner==ME().id?'':`<button class="rlfo" data-o="${p.owner}" aria-label="Ikuti" onclick="rlFollow('${p.owner}')">${FL.has(p.owner)?'✓':'+'}</button>`}</div>
 <button class="rlk" aria-pressed="${p.liked}" aria-label="Suka" onclick="rlLike('${p.id}')"><span>${p.liked?'❤️':'🤍'}</span><small>${fmt(p.nl)}</small></button>
 <button class="rlc" aria-label="Komentar" onclick="rlCom('${p.id}')"><span>💬</span><small>${fmt(p.nc)}</small></button>
 <button aria-label="Bagikan" onclick="rlShare('${p.id}')"><span>↗️</span><small>Bagikan</small></button>
 ${p.owner==ME().id?`<button aria-label="Hapus Reel" onclick="rlDel('${p.id}')"><span>🗑️</span><small>Hapus</small></button>`:''}
</div>
<div class="rlcap"><b onclick="rlUser('${p.owner}')">@${h(who(p.owner))}</b><small class="rlw"></small>${p.caption?`<p>${h(p.caption)}</p>`:''}</div>
<div class="rlpa">▶</div></section>`;

window.rlMeta=v=>{v.parentNode.classList.toggle('wide',v.videoWidth>v.videoHeight)};
window.rlUser=id=>{window.rlWho=id;rlOpen()};
window.rlFollow=async id=>{
 const t=SB().from('follows'),on=FL.has(id);
 const{error}=on?await t.delete().eq('follower',ME().id).eq('following',id):await t.insert({following:id});
 if(error)return T('Gagal, coba lagi');
 on?FL.delete(id):FL.add(id);
 document.querySelectorAll('.rlfo[data-o="'+id+'"]').forEach(b=>b.textContent=on?'+':'✓')};
window.rlShare=async id=>{
 const url=(window.NX_API_BASE||location.origin)+'/?reel='+id;
 try{if(navigator.share)await navigator.share({title:'Reel di ChatHub',url});else{await navigator.clipboard.writeText(url);T('Tautan disalin')}}
 catch(e){if(e.name!='AbortError')T('Tidak bisa membagikan')}};
const jam=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
window.rlTime=v=>{const w=v.parentNode.querySelector('.rlw');if(w&&v.duration)w.textContent=jam(v.currentTime)+' / '+jam(v.duration);
 const i=v.parentNode.querySelector('.rlp i');if(i&&v.duration)i.style.width=(v.currentTime/v.duration*100)+'%'};

function win(i){vids().forEach((el,j)=>{const v=el.querySelector('video'),d=Math.abs(j-i);
 if(d<=1){if(!v.getAttribute('src')&&v.dataset.s){v.muted=M;v.src=v.dataset.s}}
 else if(d>2&&v.getAttribute('src')){v.pause();v.removeAttribute('src');v.load()}})}
function play(v){v.muted=M;const pr=v.play();
 if(pr&&pr.catch)pr.catch(()=>{if(!v.muted){M=true;mi();v.muted=true;v.play().catch(()=>{})}})}
function activate(i){
 if(i<0||i==cur)return;
 const L=vids();cur=i;win(i);
 L.forEach((el,j)=>{const v=el.querySelector('video');if(j!=i){v.pause();el.classList.remove('paused')}});
 const v=L[i]&&L[i].querySelector('video');if(v){L[i].classList.remove('paused');play(v)}
 if(i>=L.length-3)load()}
const mi=()=>{const b=$r('#rlm');if(b)b.innerHTML=M?IK.mute:IK.vol};
window.rlMute=()=>{M=!M;try{localStorage.setItem('nexora_rl_mute',M?'1':'0')}catch(e){}
 document.querySelectorAll('#rlf video').forEach(v=>v.muted=M);mi();
 const v=vids()[cur]&&vids()[cur].querySelector('video');if(v&&v.paused)play(v)};

let lt=0,lid=null,tm=0;
window.rlTap=(id,ev)=>{
 const n=Date.now();
 if(lid==id&&n-lt<300){clearTimeout(tm);lt=0;heart(id,ev);rlLike(id,true);return}
 lt=n;lid=id;tm=setTimeout(()=>{const v=vid(id);if(!v)return;
  if(v.paused){play(v);v.parentNode.classList.remove('paused')}else{v.pause();v.parentNode.classList.add('paused')}},300)};
function heart(id,ev){const e=$r('#rl-'+id);if(!e)return;const r=e.getBoundingClientRect(),s=document.createElement('span');
 s.className='rlhrt';s.textContent='❤️';s.style.left=(ev.clientX-r.left)+'px';s.style.top=(ev.clientY-r.top)+'px';e.appendChild(s);setTimeout(()=>s.remove(),800)}

const wait=new Set();
function upd(p){const e=$r('#rl-'+p.id);if(!e)return;
 const k=e.querySelector('.rlk');k.setAttribute('aria-pressed',p.liked);k.firstChild.textContent=p.liked?'❤️':'🤍';k.lastChild.textContent=fmt(p.nl);
 e.querySelector('.rlc small').textContent=fmt(p.nc)}
window.rlLike=async(id,only)=>{
 const p=R.find(x=>x.id==id);if(!p||wait.has(id)||(only&&p.liked))return;
 wait.add(id);const on=!p.liked,set=v=>{p.liked=v;p.nl+=v?1:-1;upd(p)};
 set(on);
 try{const t=SB().from('post_likes');
  const{error}=on?await t.insert({post_id:id,user_id:ME().id}):await t.delete().eq('post_id',id).eq('user_id',ME().id);
  if(error&&error.code!='23505')throw error}
 catch(e){set(!on);T('Gagal menyimpan suka')}
 finally{wait.delete(id)}};

window.rlCom=async id=>{
 sheet(`<h3>Komentar</h3><div id="fdcl" data-p="${id}"><p class="mu">Memuat…</p></div><div class="fdi"><input class="fld" id="rlci" maxlength="500" placeholder="Tulis komentar…" onkeydown="if(event.key=='Enter')rlSend('${id}')"><button class="btn" onclick="rlSend('${id}')">Kirim</button></div>`);
 const{data,error}=await SB().from('post_comments').select('*').eq('post_id',id).order('created_at',{ascending:false}).limit(100);
 if(!error)await getNames(data.map(c=>c.user_id));
 const b=$r(`#fdcl[data-p="${id}"]`);if(!b)return;
 const p=R.find(x=>x.id==id),mine=ME().id;
 b.innerHTML=error?'<p class="mu">Komentar gagal dimuat.</p>':data.reverse().map(c=>`<div class="fdr"><span><b>@${h(who(c.user_id))}</b> ${h(c.body)}</span>${c.user_id==mine||(p&&p.owner==mine)?`<button aria-label="Hapus komentar" onclick="rlCDel('${c.id}','${id}')">✕</button>`:''}</div>`).join('')||'<p class="mu">Belum ada komentar.</p>'};
window.rlSend=async id=>{
 const i=$r('#rlci'),v=i&&i.value.trim();if(!v||i.disabled)return;i.disabled=true;
 const{error}=await SB().from('post_comments').insert({post_id:id,user_id:ME().id,body:v});
 if(error){i.disabled=false;return T('Komentar gagal dikirim')}
 const p=R.find(x=>x.id==id);if(p){p.nc++;upd(p)}
 rlCom(id)};
window.rlCDel=async(c,id)=>{
 const{error}=await SB().from('post_comments').delete().eq('id',c);if(error)return T('Gagal menghapus');
 const p=R.find(x=>x.id==id);if(p){p.nc=Math.max(0,p.nc-1);upd(p)}
 rlCom(id)};

window.rlDel=id=>sheet(`<h3>Hapus Reel?</h3><div class="fdf"><button class="btn" onclick="rlDel2('${id}')">Hapus</button><button class="btn g" onclick="sheetX()">Batal</button></div>`);
window.rlDel2=async id=>{
 const p=R.find(x=>x.id==id);sheetX();if(!p)return;
 const{error}=await SB().from('posts').delete().eq('id',id);if(error)return T('Gagal menghapus');
 await SB().storage.from('posts').remove([p.media_path]);
 const e=$r('#rl-'+p.id),i=R.indexOf(p),v=e&&e.querySelector('video');
 R.splice(i,1);if(v){v.pause();v.removeAttribute('src');v.load()}
 if(e){io&&io.unobserve(e);const nx=e.nextElementSibling||e.previousElementSibling;e.remove();cur=-1;
  if(nx&&nx.classList.contains('rls'))nx.scrollIntoView();else $r('#rlf').innerHTML='<p class="rlmsg">Belum ada Reel.</p>'}
 T('Reel dihapus')};

window.rlNew=()=>{
 if(!SB()||!ME())return T('Masuk dengan akun dulu untuk membuat Reel');
 pick=null;
 sheet(`<h3>Reel baru</h3><div class="fdf"><input type="file" accept="video/*" onchange="rlPick(this)"><video id="rlpv" playsinline muted controls hidden style="width:100%;max-height:260px;border-radius:12px;background:#000"></video><textarea class="fld" id="rlcap" maxlength="500" rows="2" placeholder="Tulis caption…"></textarea><p class="mu">Maks. ${MAXMB} MB dan ${MAXSEC} detik. Terlihat oleh semua pengguna ChatHub.</p><button class="btn" id="rlgo" onclick="rlPost()">Bagikan</button></div>`)};
window.rlPick=el=>{
 const f=el.files[0];if(!f)return;pick=null;
 if(!/^video\//.test(f.type))return T('Pilih file video');
 if(f.size>MAXMB*1048576)return T('Video terlalu besar (maks. '+MAXMB+' MB)');
 const v=$r('#rlpv'),u=URL.createObjectURL(f);
 v.onloadedmetadata=()=>{if(v.duration!==Infinity&&v.duration>MAXSEC+.5){v.hidden=true;URL.revokeObjectURL(u);return T('Video terlalu panjang (maks. '+MAXSEC+' detik)')}pick=f;v.hidden=false};
 v.onerror=()=>{v.hidden=true;T('Video tidak bisa dibaca di perangkat ini')};
 v.src=u};
window.rlPost=async()=>{
 const btn=$r('#rlgo');if(!pick)return T('Pilih video dulu');if(btn.disabled)return;btn.disabled=true;btn.textContent='Mengunggah…';
 const sb=SB(),m=ME(),path=m.id+'/'+Date.now()+'.reel';
 try{
  let{error}=await sb.storage.from('posts').upload(path,pick,{contentType:pick.type||'video/mp4'});if(error)throw error;
  ({error}=await sb.from('posts').insert({owner:m.id,media_path:path,caption:$r('#rlcap').value.trim()||null}));
  if(error){await sb.storage.from('posts').remove([path]);throw error}
  sheetX();T('Reel dibagikan');
  if($r('#rl'))rlOpen(mineOnly);else rlOpen()}
 catch(e){btn.disabled=false;btn.textContent='Bagikan';T('Gagal mengunggah: '+((e&&e.message)||'tidak diketahui'))}};

document.addEventListener('visibilitychange',()=>{if(!$r('#rl'))return;const e=vids()[cur],v=e&&e.querySelector('video');
 if(!v)return;if(document.hidden)v.pause();else if(!e.classList.contains('paused'))play(v)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$r('#rl')&&!$r('#sheet.on'))rlClose()});
})();
