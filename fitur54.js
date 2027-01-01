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

let antre=[],gen=0,kur=null,tagar='',only=null,FL=new Set(),AV={};
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IK={back:sv('M15 5l-7 7 7 7'),plus:sv('M12 5v14M5 12h14'),vol:sv('M11 5L6 9H3v6h3l5 4zM15 9a4 4 0 010 6M18 6a8 8 0 010 12'),mute:sv('M11 5L6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6')};
window.rlOpen=(mine,startId)=>{
 only=window.rlWho||null;window.rlWho=null;tagar=window.rlTagar||'';window.rlTagar='';
 if(!SB()||!ME())return T('Masuk dengan akun dulu untuk membuka Reels');
 rlClose();gen++;busy=false;mineOnly=!!mine;R=[];end=false;cur=-1;
 const o=document.createElement('div');o.id='rl';o.className=mine?'on mine':'on';
 o.innerHTML=`<div class="rlh"><button class="rlb" aria-label="Kembali" onclick="rlClose()">${IK.back}</button><b>${tagar?'#'+tagar:mine?'Reels Saya':'Reels'}</b><span style="flex:1"></span><button class="rlb" id="rlm" aria-label="Suara" onclick="rlMute()">${M?IK.mute:IK.vol}</button><button class="rlb" aria-label="Buat Reel" onclick="rlNew()">${IK.plus}</button></div><div id="rlf" tabindex="-1"></div>`;
 ($r('#app')||document.body).appendChild(o);
 io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>=.6)activate(vids().indexOf(e.target))}),{root:$r('#rlf'),threshold:[.6]});
 load(startId)};
window.rlMine=()=>rlOpen(true);
window.rlClose=()=>{
 const o=$r('#rl');if(!o)return;
 o.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
 io&&io.disconnect();io=null;o.remove();cur=-1};

async function load(startId){
 if(busy||end)return;busy=true;let lagi=false;const g=gen;if(!R.length)kur=null;
 const box=$r('#rlf');if(box&&!R.length)box.innerHTML='<p class="rlmsg">Memuat…</p>';
 try{
  const sb=SB(),m=ME();
  let q=sb.from('posts').select('*,post_likes(count),post_comments(count)').like('media_path','%.reel').order('created_at',{ascending:false}).limit(N);
  await window.rlSiap?.();
  const fyp=!!window.rlAntre&&!tagar&&!only&&!mineOnly&&!window.rlSimpanan&&!window.rlTab;let ids=null;
  if(fyp){if(!R.length)antre=await window.rlAntre();if(g!=gen)return;ids=antre.splice(0,N);q=q.in('id',ids)}
  else if(window.rlSimpanan){q=q.in('id',window.rlSimpanan)}
  else if(tagar)q=q.filter('caption','imatch','#'+tagar+'($|[^a-z0-9_])');
  else if(only)q=q.eq('owner',only);
  else if(mineOnly)q=q.eq('owner',m.id);
  else if(window.rlTab=='ikut'){const f=await sb.from('follows').select('following').eq('follower',m.id);q=q.in('owner',(f.data||[]).map(x=>x.following))}
  if(kur&&!fyp)q=q.lt('created_at',kur);
  const{data,error}=await q;if(g!=gen)return;if(error)throw error;
  end=data.length<N;
  if(data.length)kur=data[data.length-1].created_at;
  if(fyp){end=!antre.length;data.sort((a,b)=>ids.indexOf(a.id)-ids.indexOf(b.id))}
  if(startId&&!R.length&&!data.some(p=>p.id==startId)){const one=await sb.from('posts').select('*,post_likes(count),post_comments(count)').eq('id',startId).like('media_path','%.reel').maybeSingle();if(one.data)data.unshift(one.data)}
  if(data.length){const ow=[...new Set(data.map(p=>p.owner))];
   const[fo,av]=await Promise.all([sb.from('follows').select('following').eq('follower',m.id).in('following',ow),sb.from('profiles').select('id,avatar').in('id',ow)]);
   FL=new Set([...FL,...(fo.data||[]).map(x=>x.following)]);(av.data||[]).forEach(x=>AV[x.id]=x.avatar)}
  if(window.rlTab=='trend'&&!mineOnly&&!tagar){data.sort((a,b)=>((b.post_likes[0]||{}).count||0)-((a.post_likes[0]||{}).count||0));end=true}
  if(window.rlSaring){const n=data.length;data.splice(0,n,...window.rlSaring(data,!mineOnly&&!tagar&&!only&&!window.rlSimpanan&&window.rlTab!='trend'&&!fyp,FL));lagi=n&&!data.length&&!end}
  const fresh=[];
  if(data.length){
   const[l,u]=await Promise.all([
    sb.from('post_likes').select('post_id').eq('user_id',m.id).in('post_id',data.map(p=>p.id)),
    sb.storage.from('posts').createSignedUrls(data.map(p=>p.media_path),3600),
    getNames(data.map(p=>p.owner))]);
   const liked=new Set((l.data||[]).map(x=>x.post_id));
   data.forEach((p,i)=>{const r={...p,url:u.data&&u.data[i]&&u.data[i].signedUrl,liked:liked.has(p.id),
    nl:p.post_likes[0]?p.post_likes[0].count:0,nc:p.post_comments[0]?p.post_comments[0].count:0};R.push(r);fresh.push(r)})}
  const f=$r('#rlf');if(!f||g!=gen)return;
  if(!R.length&&!lagi){f.innerHTML=`<p class="rlmsg">${tagar?'Belum ada Reel dengan #'+tagar+'.':mineOnly?'Kamu belum mengunggah Reel.':'Belum ada Reel. Jadilah yang pertama!'}<br><button class="rlpill" onclick="rlNew()">＋ Buat Reel</button></p>`;return}
  if(f.querySelector('.rlmsg'))f.innerHTML='';
  f.insertAdjacentHTML('beforeend',fresh.map(item).join(''));
  const all=vids();fresh.forEach(r=>{const e=$r('#rl-'+r.id);e&&io&&io.observe(e)});
  if(startId){const e=$r('#rl-'+startId);e&&e.scrollIntoView()}
  if(cur<0&&all.length)activate(0)}
 catch(e){const f=$r('#rlf');if(f&&!R.length)f.innerHTML='<p class="rlmsg">Reels gagal dimuat.<br><small>Pastikan feed-online.sql sudah dijalankan dan bucket "posts" bisa diakses.</small></p>';else T('Gagal memuat Reels')}
 finally{if(g==gen){busy=false;if(lagi&&$r('#rlf'))load(startId)}}}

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
<div class="rlcap"><b onclick="rlUser('${p.owner}')">@${h(who(p.owner))}</b><small class="rlw"></small>${p.caption?`<p>${tautTag(p.caption)}</p>`:''}</div>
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
 // hanya kalau browser memblokir suara; video yang terpotong karena digeser (AbortError) diabaikan.
 // Pilihan suara (M) tidak diubah, jadi reel berikutnya tetap dicoba dengan suara.
 if(pr&&pr.catch)pr.catch(e=>{if(e&&e.name=='NotAllowedError'&&!v.muted){v.muted=true;v.play().catch(()=>{});T('Ketuk video untuk menyalakan suara')}})}
const bisu=v=>v&&v.muted&&!M&&!v.paused;
function activate(i){
 if(i<0||i==cur)return;
 const L=vids();cur=i;win(i);
 L.forEach((el,j)=>{const v=el.querySelector('video');if(j!=i){v.pause();el.classList.remove('paused')}});
 const v=L[i]&&L[i].querySelector('video');if(v){L[i].classList.remove('paused');play(v)}
 if(i>=L.length-3)load()}
const mi=()=>{const b=$r('#rlm');if(b)b.innerHTML=M?IK.mute:IK.vol};
window.rlMute=()=>{const c=vids()[cur]&&vids()[cur].querySelector('video');if(bisu(c)){c.muted=false;return}M=!M;try{localStorage.setItem('nexora_rl_mute',M?'1':'0')}catch(e){}
 document.querySelectorAll('#rlf video').forEach(v=>v.muted=M);mi();
 const v=vids()[cur]&&vids()[cur].querySelector('video');if(v&&v.paused)play(v)};

let lt=0,lid=null,tm=0;
window.rlTap=(id,ev)=>{
 const n=Date.now();
 if(lid==id&&n-lt<300){clearTimeout(tm);lt=0;heart(id,ev);rlLike(id,true);return}
 lt=n;lid=id;tm=setTimeout(()=>{const v=vid(id);if(!v)return;
  if(bisu(v)){v.muted=false;return}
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

// ---------- komentar: teks, balasan, gambar, stiker, suara ----------
// Isi media disimpan di bucket "posts"; kolom body hanya berisi penanda ⟦jenis:path⟧
let balas='',perekam=null,daftarK=[];
const stiker=()=>{try{return JSON.parse(localStorage.getItem('nx_stk'))||[]}catch(e){return[]}};
const simpanStiker=L=>{try{localStorage.setItem('nx_stk',JSON.stringify(L.slice(0,24)));return 1}catch(e){T('Tempat stiker penuh');return 0}};
const urai=b=>{let m=b.match(/^⟦re:([^⟧]*)⟧/),re='';if(m){re=m[1];b=b.slice(m[0].length)}
 m=b.match(/^⟦(img|stk|vn):([\w-]+\/[\w.-]+)⟧$/);return m?{re,jenis:m[1],path:m[2]}:{re,teks:b}};
// gambar diperkecil; stiker tetap PNG supaya transparan
const kecil=(file,max,tipe)=>new Promise(async(ok,no)=>{try{const g=await createImageBitmap(file),k=Math.min(1,max/Math.max(g.width,g.height)),c=document.createElement('canvas');c.width=g.width*k;c.height=g.height*k;c.getContext('2d').drawImage(g,0,0,c.width,c.height);ok(c.toDataURL(tipe,.82))}catch(e){no(e)}});
const pilihGambar=f=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>i.files[0]&&f(i.files[0]);i.click()};
async function kirimIsi(id,body){const{error}=await SB().from('post_comments').insert({post_id:id,user_id:ME().id,body:(balas?`⟦re:${balas}⟧`:'')+body});
 if(error){T('Komentar gagal dikirim');return 0}const p=R.find(x=>x.id==id);if(p){p.nc++;upd(p)}balas='';rlCom(id);return 1}
async function kirimMedia(id,jenis,blob,cadangan){T('Mengirim…');const st=SB().storage.from('posts'),path=ME().id+'/c'+Date.now()+'.'+(jenis=='vn'?'vn':jenis=='stk'?'png':'jpg');
 let{error}=await st.upload(path,blob,{contentType:blob.type.split(';')[0]});if(error)({error}=await st.upload(path,blob,{contentType:cadangan}));
 if(error)return T('Gagal mengunggah');await kirimIsi(id,`⟦${jenis}:${path}⟧`)}
const dariData=async d=>(await fetch(d)).blob();
window.rlCom=async id=>{balas='';
 sheet(`<div class="kmh"><h3>Komentar</h3><span id="kmn"></span><button class="ib" aria-label="Tutup komentar" onclick="sheetX()">✕</button></div><div id="fdcl" data-p="${id}"><p class="mu">Memuat…</p></div><div id="rlre"></div><div id="rlpn"></div><div class="kmi"><i class="kma" aria-hidden="true">${h((who(ME().id)||'?').slice(0,2).toUpperCase())}</i><div class="kmf"><input id="rlci" maxlength="440" placeholder="Tulis komentar…" aria-label="Tulis komentar"><button id="kg" aria-label="Kirim gambar">🖼️</button><button id="ks" aria-label="Stiker">😊</button><button id="kv" aria-label="Rekam suara">🎤</button></div><button id="kk" aria-label="Kirim">➤</button></div>`);
 $r('#rlci').onkeydown=e=>{if(e.key=='Enter')rlSend(id)};$r('#kk').onclick=()=>rlSend(id);
 $r('#kg').onclick=()=>pilihGambar(async f=>{try{await kirimMedia(id,'img',await dariData(await kecil(f,1080,'image/jpeg')),'image/jpeg')}catch(e){T('Gambar tidak bisa dipakai')}});
 $r('#ks').onclick=()=>panelStiker(id);$r('#kv').onclick=()=>rekam(id);
 const{data,error}=await SB().from('post_comments').select('*').eq('post_id',id).order('created_at',{ascending:false}).limit(100);
 if(!error)await getNames(data.map(c=>c.user_id));
 const b=$r(`#fdcl[data-p="${id}"]`);if(!b)return;if(error)return b.innerHTML='<p class="mu">Komentar gagal dimuat.</p>';
 const p=R.find(x=>x.id==id),mine=ME().id;daftarK=data.reverse().map(c=>({...c,...urai(c.body)}));
 const paths=daftarK.filter(c=>c.path).map(c=>c.path),u={};
 if(paths.length){const r=await SB().storage.from('posts').createSignedUrls(paths,3600);(r.data||[]).forEach(x=>u[x.path]=x.signedUrl)}
 const isi=c=>!c.path?h(c.teks):!u[c.path]?'<i>Media tidak tersedia</i>':c.jenis=='vn'?`<audio controls preload="none" src="${h(u[c.path])}" style="max-width:100%"></audio>`:`<img src="${h(u[c.path])}" alt="" style="display:block;border-radius:10px;max-width:${c.jenis=='stk'?110:200}px">`;
 const lalu=t=>{const d=(Date.now()-new Date(t))/1000;return d<60?'baru saja':d<3600?Math.floor(d/60)+' menit':d<86400?Math.floor(d/3600)+' jam':Math.floor(d/86400)+' hari'};
 const bar=(c,i,anak)=>`<div class="kmr${anak?' anak':''}"><i class="kma">${h(who(c.user_id).slice(0,2).toUpperCase())}</i><div class="kmt"><b>${h(who(c.user_id))}</b> <small>· ${lalu(c.created_at)}</small><div>${c.re&&anak?`<small>↪ @${h(c.re)}</small> `:''}${isi(c)}</div><button data-b="${i}">Balas</button>${c.jenis=='stk'?`<button data-s="${i}">Simpan stiker</button>`:''}</div>${c.user_id==mine||(p&&p.owner==mine)?`<button class="kmx" data-h="${i}" aria-label="Hapus komentar">🗑️</button>`:''}</div>`;
 // balasan menempel di bawah komentar utama terakhir milik orang yang dibalas
 const utas=[],akar={};daftarK.forEach((c,i)=>{const u=who(c.user_id).replace(/[⟦⟧]/g,''),t=c.re&&akar[c.re];if(t){t.anak.push([c,i]);akar[u]=t}else{const n={c,i,anak:[]};utas.push(n);akar[u]=n}});
 b.innerHTML=utas.map(n=>bar(n.c,n.i)+(n.anak.length?`<button class="kml" data-l="${n.i}">↳ Lihat ${n.anak.length} balasan</button><div id="kb${n.i}" hidden>${n.anak.map(([c,i])=>bar(c,i,1)).join('')}</div>`:'')).join('')||'<p class="mu">Belum ada komentar.</p>';
 $r('#kmn').textContent=(p?p.nc:daftarK.length)+' komentar';
 b.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.l){const x=$r('#kb'+d.l);x.hidden=!x.hidden;t.textContent=x.hidden?'↳ Lihat '+x.children.length+' balasan':'Sembunyikan balasan'}
  if(d.b){balas=who(daftarK[+d.b].user_id).replace(/[⟦⟧]/g,'');const el=$r('#rlre');el.innerHTML=`<p class="mu">Membalas @${h(balas)} <button class="ib" style="width:auto">✕</button></p>`;el.querySelector('button').onclick=()=>{balas='';el.innerHTML=''};$r('#rlci').focus()}
  if(d.h){const c=daftarK[+d.h];if(c.path&&c.user_id==mine)SB().storage.from('posts').remove([c.path]);rlCDel(c.id,id)}
  if(d.s){try{const bl=await(await fetch(u[daftarK[+d.s].path])).blob();if(simpanStiker([await kecil(bl,256,'image/png'),...stiker()]))T('Stiker disimpan')}catch(x){T('Gagal menyimpan stiker')}}}};
function panelStiker(id){const el=$r('#rlpn');if(!el)return;if(el.dataset.buka){el.innerHTML='';el.dataset.buka='';return}el.dataset.buka=1;
 const L=stiker();el.innerHTML=`<p class="mu">Stiker tersimpan di HP ini · tahan untuk hapus</p><div style="display:flex;flex-wrap:wrap;gap:8px;max-height:170px;overflow:auto"><button class="btn g" id="kt" style="width:64px;height:64px">＋</button>${L.map((d,i)=>`<img data-i="${i}" src="${h(d)}" alt="stiker" style="width:64px;height:64px;object-fit:contain">`).join('')}</div>`;
 $r('#kt').onclick=()=>pilihGambar(async f=>{try{if(simpanStiker([await kecil(f,256,'image/png'),...stiker()])){el.dataset.buka='';panelStiker(id)}}catch(e){T('Gambar tidak bisa dipakai')}});
 el.querySelectorAll('img').forEach(g=>{g.onclick=async()=>kirimMedia(id,'stk',await dariData(g.src),'image/jpeg');
  g.oncontextmenu=e=>{e.preventDefault();const L=stiker();L.splice(+g.dataset.i,1);simpanStiker(L);el.dataset.buka='';panelStiker(id)}})}
async function rekam(id){const tb=$r('#kv');if(perekam)return perekam.stop();
 try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),bits=[],r=perekam=new MediaRecorder(s),mulai=Date.now();
  r.ondataavailable=e=>bits.push(e.data);
  const iv=setInterval(()=>{if(!tb.isConnected||Date.now()-mulai>60000)return r.state=='recording'&&r.stop();tb.textContent='⏹ '+Math.floor((Date.now()-mulai)/1000)},500);
  r.onstop=()=>{clearInterval(iv);perekam=null;s.getTracks().forEach(t=>t.stop());if(!tb.isConnected)return;tb.textContent='🎤';
   const b=new Blob(bits,{type:r.mimeType||'audio/webm'});kirimMedia(id,'vn',b,b.type.split(';')[0].replace('audio','video'))};
  r.start();tb.textContent='⏹ 0'}catch(e){perekam=null;T('Mikrofon tidak bisa dibuka')}}
window.rlSend=async id=>{const i=$r('#rlci'),v=i&&i.value.trim();if(!v||i.disabled)return;i.disabled=true;if(!await kirimIsi(id,v.replace(/[⟦⟧]/g,'')))i.disabled=false};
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

// ---------- tag orang: disimpan sebagai @username di caption (tanpa tabel baru) ----------
let tag=[],cariKe=0;
const gayaTag='color:#7dd3fc;font-weight:700;cursor:pointer';
const tautTag=c=>h(c).replace(/(^|\s)([@#])([a-z0-9_]{2,30})(?![a-z0-9_])/gi,(x,a,j,k)=>j=='@'&&(k.length<3||k.length>20)?x:`${a}<a class="rltag" role="button" style="${gayaTag}" onclick="event.stopPropagation();${j=='@'?'rlTagBuka':'rlTagar_'}('${k.toLowerCase()}')">${j}${k}</a>`);
window.rlTagar_=t=>{window.rlTagar=t;rlOpen()};
// saran otomatis saat mengetik @ atau # di dalam caption
let saranKe=0;
const kataAktif=el=>el.value.slice(0,el.selectionStart).match(/(^|\s)([@#])([a-z0-9_]*)$/i);
window.rlSaran=async el=>{const b=$r('#rlsr'),n=++saranKe;if(!b)return;const m=kataAktif(el);if(!m)return b.innerHTML='';
 const j=m[2],k=m[3].toLowerCase();let L=[];
 try{
  if(j=='@'){if(!k)return b.innerHTML='<small>Ketik username…</small>';
   const{data,error}=await SB().from('profiles').select('id,username').ilike('username',k.replace(/_/g,'\\_')+'%').limit(6);if(error)throw error;
   L=data.filter(x=>x.username&&x.id!=ME().id).map(x=>x.username)}
  else{const{data,error}=await SB().from('posts').select('caption').like('media_path','%.reel').ilike('caption','%#'+k.replace(/_/g,'\\_')+'%').order('created_at',{ascending:false}).limit(100);if(error)throw error;
   const hit={};data.forEach(p=>(p.caption.match(/#[a-z0-9_]{2,30}/gi)||[]).forEach(t=>{t=t.slice(1).toLowerCase();if(t.startsWith(k))hit[t]=(hit[t]||0)+1}));
   L=Object.keys(hit).sort((x,y)=>hit[y]-hit[x]).slice(0,6);if(k.length>1&&!L.includes(k))L.push(k)}
 }catch(e){if(n==saranKe)b.innerHTML='<small>Pencarian gagal</small>';return}
 if(n!=saranKe)return;
 b.innerHTML=L.map(x=>`<button type="button" onclick="rlSaranPilih('${j}','${h(x)}')">${j}${h(x)}</button>`).join('')||`<small>${j=='@'?'Pengguna tidak ditemukan':'Lanjut ketik tagarnya'}</small>`};
window.rlSaranPilih=(j,x)=>{const el=$r('#rlcap');if(!el||!kataAktif(el))return;const pos=el.selectionStart,
 awal=el.value.slice(0,pos).replace(/[@#][a-z0-9_]*$/i,j+x+' '),baru=awal+el.value.slice(pos).replace(/^[a-z0-9_]*\s?/i,'');
 if(baru.length>500)return T('Caption terlalu panjang');
 el.value=baru;el.focus();el.setSelectionRange(awal.length,awal.length);saranKe++;$r('#rlsr').innerHTML=''};
window.rlSisip=j=>{const el=$r('#rlcap'),p=el.selectionStart,a=el.value.slice(0,p),t=(a&&!/\s$/.test(a)?' ':'')+j;
 if(el.value.length+t.length>500)return;el.value=a+t+el.value.slice(p);el.focus();el.setSelectionRange(p+t.length,p+t.length);rlSaran(el)};
const capTag=c=>{const e=tag.length?'👥 '+tag.map(u=>'@'+u).join(' '):'';return e?(c.slice(0,500-e.length-1)+'\n'+e).trim():c};
const chip=()=>{const b=$r('#rltp');if(b)b.innerHTML=tag.map(u=>`<button onclick="rlTagHapus('${u}')" aria-label="Hapus tag ${u}">@${u} ✕</button>`).join('')};
window.rlTagCari=async v=>{const k=v.toLowerCase().replace(/[^a-z0-9_]/g,''),n=++cariKe,b=$r('#rltl');if(!b)return;if(k.length<2)return b.innerHTML='';
 const{data,error}=await SB().from('profiles').select('id,username').ilike('username',k+'%').limit(6);if(n!=cariKe)return;
 const L=(data||[]).filter(x=>x.username&&x.id!=ME().id&&!tag.includes(x.username));
 b.innerHTML=error?'<small>Pencarian gagal</small>':L.map(x=>`<button onclick="rlTagPilih('${h(x.username)}')">＋ @${h(x.username)}</button>`).join('')||'<small>Tidak ditemukan</small>'};
window.rlTagPilih=u=>{if(tag.length>=10)return T('Maksimal 10 orang');tag.push(u);cariKe++;$r('#rltq').value='';$r('#rltl').innerHTML='';chip()};
window.rlTagHapus=u=>{tag=tag.filter(x=>x!=u);chip()};
// tap @username -> profil pengguna
window.rlTagBuka=async u=>{
 const sb=SB(),{data:p,error}=await sb.from('profiles').select('id,username,avatar').eq('username',u).maybeSingle();
 if(error)return T('Gagal memuat profil');if(!p)return T('@'+u+' tidak ditemukan');
 const saya=ME().id,sendiri=p.id==saya;
 const[n,fr,fg,aku]=await Promise.all([
  sb.from('posts').select('id',{count:'exact',head:true}).eq('owner',p.id).like('media_path','%.reel'),
  sb.from('follows').select('follower',{count:'exact',head:true}).eq('following',p.id),
  sb.from('follows').select('following',{count:'exact',head:true}).eq('follower',p.id),
  sb.from('follows').select('following').eq('follower',saya).eq('following',p.id)]);
 let ikut=!!(aku.data&&aku.data.length);ikut?FL.add(p.id):FL.delete(p.id);
 const angka=(r,l)=>`<span><b style="display:block;font-size:18px">${r.error?'–':fmt(r.count||0)}</b><small>${l}</small></span>`;
 sheet(`<div style="text-align:center;padding:4px 16px 16px">
 <div style="width:88px;height:88px;margin:0 auto 8px;border-radius:50%;overflow:hidden;background:#14b8c4;color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px">${p.avatar?`<img alt="" style="width:100%;height:100%;object-fit:cover" src="${h(NX_SERVER.url+'/storage/v1/object/public/avatars/'+p.avatar)}">`:h(p.username.charAt(0).toUpperCase())}</div>
 <h3>@${h(p.username)}</h3>
 <div style="display:flex;justify-content:space-around;margin:12px 0">${angka(n,'Reel')}${angka(fr,'Pengikut')}${angka(fg,'Mengikuti')}</div>
 <div class="fdf">${sendiri?'':`<button class="btn" id="pfi">${ikut?'Mengikuti ✓':'Ikuti'}</button><button class="btn g" id="pfc">Kirim pesan</button>`}<button class="btn g" id="pfr">Lihat Reels</button></div></div>`);
 $r('#pfr').onclick=()=>{sheetX();rlUser(p.id)};
 if(sendiri)return;
 $r('#pfi').onclick=async e=>{const btn=e.currentTarget;btn.disabled=true;await rlFollow(p.id);btn.disabled=false;btn.textContent=FL.has(p.id)?'Mengikuti ✓':'Ikuti'};
 $r('#pfc').onclick=()=>{const c=NXO.contact(p.username,p.id);save();render();sheetX();rlClose();openChat(c)}};

window.rlNew=()=>{
 if(!SB()||!ME())return T('Masuk dengan akun dulu untuk membuat Reel');
 pick=null;tag=[];
 sheet(`<h3>Reel baru</h3><div class="fdf"><input type="file" accept="video/*" onchange="rlPick(this)"><video id="rlpv" playsinline muted controls hidden style="width:100%;max-height:260px;border-radius:12px;background:#000"></video><textarea class="fld" id="rlcap" maxlength="500" rows="3" placeholder="Tulis caption… pakai @ untuk tag orang, # untuk tagar" oninput="rlSaran(this)" onclick="rlSaran(this)"></textarea><div class="rltg"><button type="button" onclick="rlSisip('@')">@ Tag orang</button><button type="button" onclick="rlSisip('#')"># Tagar</button></div><div id="rlsr" class="rltg"></div><input class="fld" id="rltq" placeholder="🏷️ Tandai orang (ketik username)" autocomplete="off" autocapitalize="none" oninput="rlTagCari(this.value)"><div id="rltl" class="rltg"></div><div id="rltp" class="rltg"></div><p class="mu">Maks. ${MAXMB} MB dan ${MAXSEC} detik. Terlihat oleh semua pengguna ChatHub.</p><button class="btn" id="rlgo" onclick="rlPost()">Bagikan</button></div>`)};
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
  ({error}=await sb.from('posts').insert({owner:m.id,media_path:path,caption:capTag($r('#rlcap').value.trim())||null}));
  if(error){await sb.storage.from('posts').remove([path]);throw error}
  sheetX();T('Reel dibagikan');window.rlDrafSelesai?.();
  if($r('#rl'))rlOpen(mineOnly);else rlOpen()}
 catch(e){btn.disabled=false;btn.textContent='Bagikan';T('Gagal mengunggah: '+((e&&e.message)||'tidak diketahui'))}};

document.addEventListener('visibilitychange',()=>{if(!$r('#rl'))return;const e=vids()[cur],v=e&&e.querySelector('video');
 if(!v)return;if(document.hidden)v.pause();else if(!e.classList.contains('paused'))play(v)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&$r('#rl')&&!$r('#sheet.on'))rlClose()});
})();
// gaya tombol saran/tag
document.head.insertAdjacentHTML('beforeend','<style>.rltg{display:flex;flex-wrap:wrap;gap:6px}.rltg:empty{display:none}.rltg button{width:auto;border:1px solid currentColor;background:transparent;color:inherit;border-radius:99px;padding:6px 12px;font-size:13px}</style>');
