// fitur42: foto profil online — pilih, potong, ganti, hapus.
(()=>{
const sbc=()=>(window.NXO&&NXO.sb&&NXO.sb())||null,mine=()=>(window.NXO&&NXO.mine&&NXO.mine())||null;
const url=p=>NX_SERVER.url+'/storage/v1/object/public/avatars/'+p;
const PATH=/^[0-9a-f-]{36}\/\d+\.jpg$/;
const st=document.createElement('style'),cs=document.createElement('style');document.head.append(cs,st);
cs.textContent=`#av-box{position:relative;width:260px;height:260px;margin:4px auto;border-radius:50%;overflow:hidden;background:#000;touch-action:none;cursor:grab;box-shadow:0 0 0 3px #6b4bff,0 10px 30px #0008}
#av-box img{position:absolute;left:0;top:0;max-width:none;user-select:none;pointer-events:none;transform-origin:0 0}
#av-zoom{width:260px;display:block;margin:14px auto 4px;accent-color:#6b4bff}`;

// ---------- tampilkan foto di semua avatar ----------
const cache=new Map(); // nama avatar -> path
function paint(){
 const rules=[];
 for(const[n,p]of cache)if(p&&PATH.test(p))rules.push(`.av[data-n="${CSS.escape(n)}"]{background:url("${url(p)}") center/cover!important;color:transparent!important}`);
 st.textContent=rules.join('\n');
}
let last=0,busy=false;
async function sync(force){
 const sb=sbc(),me_=mine();if(busy||!sb||!me_||guest||!navigator.onLine)return;
 const all=Date.now()-last>60000||force;
 const names=[...new Set([...document.querySelectorAll('.av[data-n^="@"]')].map(e=>e.dataset.n))].filter(n=>all||!cache.has(n));
 if(!names.length&&!all)return;
 busy=true;
 try{
  const users=names.map(n=>n.slice(1)).filter(u=>/^[a-z0-9_]{3,20}$/.test(u));
  if(users.length){const{data,error}=await sb.from('profiles').select('username,avatar').in('username',users.slice(0,200));
   if(error)throw error;names.forEach(n=>cache.set(n,null));data.forEach(p=>cache.set('@'+p.username,p.avatar))}
  if(all){
   const{data,error}=await sb.from('profiles').select('avatar').eq('id',me_.id).maybeSingle();if(error)throw error;
   await own(data&&data.avatar,me_.id);last=Date.now();
  }
  paint();
 }catch(e){console.warn('avatar:',e.message);last=Date.now()}
 busy=false;
}
// foto sendiri: samakan antar perangkat tertaut
const toData=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
function setLocal(d){setX({foto:d});sS({foto:d})}
async function own(path,id){
 const key='nx-av-'+id,had=localStorage.getItem(key)||'';
 cache.set(me,path||null);
 if(path&&path!==had&&PATH.test(path)){const r=await fetch(url(path));if(!r.ok)return;setLocal(await toData(await r.blob()));localStorage.setItem(key,path);render()}
 else if(!path&&had){setLocal('');localStorage.removeItem(key);render()}
}
setInterval(sync,4000);

// ---------- simpan & hapus ----------
const current=()=>X().foto||S().foto||'';
async function removeOld(sb,id,keep){
 const{data}=await sb.storage.from('avatars').list(id);
 const old=(data||[]).map(f=>id+'/'+f.name).filter(p=>p!==keep);
 if(old.length)await sb.storage.from('avatars').remove(old);
}
async function save(blob){
 const sb=sbc(),m=mine();if(!sb||!m)return T('Server belum terhubung');
 const path=m.id+'/'+Date.now()+'.jpg';
 const up=await sb.storage.from('avatars').upload(path,blob,{contentType:'image/jpeg'});
 if(up.error)return T('Gagal mengunggah. Sudah menjalankan foto-profil.sql?');
 const{error}=await sb.from('profiles').update({avatar:path}).eq('id',m.id);
 if(error){await sb.storage.from('avatars').remove([path]);return T('Gagal menyimpan foto')}
 setLocal(await toData(blob));localStorage.setItem('nx-av-'+m.id,path);cache.set(me,path);paint();
 sheetX();render();T('Foto profil diperbarui');
 removeOld(sb,m.id,path);
}
async function remove(){
 const sb=sbc(),m=mine();if(!sb||!m)return T('Server belum terhubung');
 const{error}=await sb.from('profiles').update({avatar:null}).eq('id',m.id);if(error)return T('Gagal menghapus foto');
 setLocal('');localStorage.removeItem('nx-av-'+m.id);cache.set(me,null);paint();
 sheetX();render();T('Foto profil dihapus');
 removeOld(sb,m.id,'');
}

// ---------- potong foto ----------
function crop(file){
 const img=new Image(),src=URL.createObjectURL(file),V=260;
 img.onerror=()=>{URL.revokeObjectURL(src);T('Gambar tidak bisa dibuka')};
 img.onload=()=>{
  sheet('<h3>Atur foto</h3><div id="av-box"></div><input id="av-zoom" type="range" min="1" max="4" step="0.01" value="1" aria-label="Perbesar"><div class="pad" style="gap:8px"><button class="btn" id="av-ok">Simpan</button><button class="btn g" onclick="sheetX()">Batal</button></div>');
  const box=$('#av-box');box.appendChild(img);
  const base=V/Math.min(img.naturalWidth,img.naturalHeight);
  let z=1,x=(V-img.naturalWidth*base)/2,y=(V-img.naturalHeight*base)/2,p=null;
  const draw=()=>{const s=base*z;x=Math.min(0,Math.max(V-img.naturalWidth*s,x));y=Math.min(0,Math.max(V-img.naturalHeight*s,y));img.style.transform=`translate(${x}px,${y}px) scale(${s})`};
  draw();
  $('#av-zoom').oninput=e=>{const n=+e.target.value,k=n/z;x=V/2-(V/2-x)*k;y=V/2-(V/2-y)*k;z=n;draw()};
  box.onpointerdown=e=>{p=[e.clientX,e.clientY];box.setPointerCapture(e.pointerId)};
  box.onpointermove=e=>{if(!p)return;x+=e.clientX-p[0];y+=e.clientY-p[1];p=[e.clientX,e.clientY];draw()};
  box.onpointerup=box.onpointercancel=()=>{p=null};
  $('#av-ok').onclick=e=>{e.target.disabled=true;e.target.textContent='Menyimpan…';
   const c=document.createElement('canvas'),s=base*z;c.width=c.height=480;
   c.getContext('2d').drawImage(img,-x/s,-y/s,V/s,V/s,0,0,480,480);
   c.toBlob(async b=>{URL.revokeObjectURL(src);try{await save(b)}catch(err){T('Tidak bisa menghubungi server')}const k=$('#av-ok');if(k){k.disabled=false;k.textContent='Simpan'}},'image/jpeg',.85)};
 };
 img.src=src;
}
function pick(){
 const i=document.createElement('input');i.type='file';i.accept='image/*';
 i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>15e6)return T('Gambar terlalu besar (maks. 15 MB)');crop(f)};
 i.click();
}
function menu(){
 if(lock())return;
 sheet('<h3>Foto profil</h3><button class="row" id="av-pick"><span class="ico">🖼️</span><span class="m"><b>'+(current()?'Ganti foto':'Tambah foto')+'</b></span></button>'+(current()?'<button class="row" id="av-del"><span class="ico">🗑️</span><span class="m"><b>Hapus foto</b></span></button>':''));
 $('#av-pick').onclick=pick;
 const d=$('#av-del');if(d)d.onclick=()=>{sheet('<h3>Hapus foto profil?</h3><div class="pad" style="gap:8px"><button class="btn" id="av-yes" style="background:#e5384f">Hapus</button><button class="btn g" onclick="sheetX()">Batal</button></div>');$('#av-yes').onclick=()=>remove().catch(()=>T('Tidak bisa menghubungi server'))};
}
// ambil alih tombol foto lama
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-x="foto"],[onclick*="setX({foto"]');
 if(!b||guest)return;e.preventDefault();e.stopImmediatePropagation();menu();
},true);
})();
