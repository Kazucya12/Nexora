/* fitur62: "Nama" (tampilan, boleh sama) dipisah dari "@username" (unik, untuk dicari). Perlu nama.sql di Supabase. */
(()=>{
const RE=/^@([a-z0-9_]{3,20})$/, K='nx-nama-baru', N={}, minta=new Set();
let siap=false, saya=null;
const rapi=v=>String(v||'').replace(/[<>@]/g,'').trim().slice(0,30);
const klien=()=>window.NXO&&NXO.sb&&NXO.sb(), aku=()=>window.NXO&&NXO.mine&&NXO.mine();

async function ambil(){
  const sb=klien(); if(!sb||!aku()||!minta.size)return;
  const u=[...minta]; minta.clear();
  const {data,error}=await sb.from('profiles').select('username,display_name').in('username',u);
  if(error)return;
  u.forEach(x=>N[x]=N[x]||''); (data||[]).forEach(p=>N[p.username]=rapi(p.display_name));
  pasang();
}
async function simpan(nama){
  const sb=klien(), m=aku(); if(!sb||!m)return false;
  const {error}=await sb.rpc('set_display_name',{nama});
  if(error)return false;
  N[m.u]=nama; pasang(); return true;
}
/* sekali setelah login: kirim nama yang diisi saat daftar bila belum ada di server */
async function awal(){
  const sb=klien(), m=aku(); if(!sb||!m||saya===m.id)return;
  const {data,error}=await sb.from('profiles').select('display_name').eq('id',m.id).maybeSingle();
  if(error||!data)return;
  saya=m.id; siap=true; N[m.u]=rapi(data.display_name);
  let baru=''; try{baru=rapi(localStorage.getItem(K));localStorage.removeItem(K)}catch(e){}
  if(!N[m.u]&&baru)await simpan(baru);
  pasang();
}
function teks(el,v){ if(el&&v&&el.textContent!==v)el.textContent=v }
function pasang(){
  if(!siap)return;
  const root=document.getElementById('app'), m=aku(); if(!root||!m)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), ada=[];
  while(w.nextNode()){
    const t=w.currentNode, x=RE.exec(t.nodeValue.trim()), p=t.parentElement;
    if(x&&p&&!p.closest('[data-u62],input,textarea')&&/^(B|H3|SPAN|STRONG)$/.test(p.tagName))ada.push([t,x[1],p]);
  }
  for(const [t,u,p] of ada){
    if(!(u in N)){minta.add(u);continue}
    if(!N[u])continue;
    t.nodeValue=N[u]; p.title='@'+u;
    if(p.closest('#kl')){const s=document.createElement('small');s.className='mu';s.dataset.u62='';s.style.display='block';s.textContent='@'+u;p.after(s)}
  }
  /* profil & header sendiri */
  if(N[m.u]){
    teks(root.querySelector('.p32name'),N[m.u]);
    const h=root.querySelector('.me48 span'); if(h&&h.firstChild&&h.firstChild.nodeType===3&&h.firstChild.nodeValue!==N[m.u])h.firstChild.nodeValue=N[m.u];
  }
  if(minta.size)setTimeout(ambil,150);
}
document.addEventListener('input',e=>{if(e.target.id==='rn')try{localStorage.setItem(K,e.target.value)}catch(x){}});
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('button'), i=document.getElementById('en');
  if(b&&i&&/simpan/i.test(b.textContent)){const v=rapi(i.value); if(v)simpan(v)}
},true);
let t=0; new MutationObserver(()=>{if(!t)t=setTimeout(()=>{t=0;pasang()},60)}).observe(document.getElementById('app'),{childList:true,subtree:true,characterData:true});
setInterval(awal,2000);
})();
