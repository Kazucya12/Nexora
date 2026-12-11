// NEXORA fitur19: GRUP CHAT ONLINE (Supabase, butuh grup-online.sql). Anggota = kontak online (@username).
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine(),IDS=()=>(NX().ids&&NX().ids())||{};
const IMG=/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/,LK=()=>'nx-glast-'+uid;
let busy=0,sending=0,ch=null,chFor='';
const last=()=>+(localStorage.getItem(LK())||0);
const plain=h=>{const t=document.createElement('textarea');t.innerHTML=h;return t.value};

// buat grup: kalau ada anggota online, grup dibuat juga di server
const bg0=window.buatGrup;window.buatGrup=async()=>{
 const sel=[...document.querySelectorAll('.ag:checked')].map(e=>e.value),n=bersih($('#gn').value),ids=IDS(),on=sel.filter(k=>ids[k]);
 bg0();const c=C.find(x=>x.n==n);if(!c||!on.length||!SB()||!ME())return;
 if(on.length<sel.length)T('Hanya kontak online yang ikut grup online');
 const{data,error}=await SB().from('groups').insert({name:n,owner:ME().id}).select('id').single();
 if(error)return T('Grup online gagal dibuat: '+error.message);
 const rows=[ME().id,...on.map(k=>ids[k])].map(user_id=>({group_id:data.id,user_id}));
 const r=await SB().from('group_members').insert(rows);if(r.error)return T('Anggota gagal ditambah: '+r.error.message);
 c.gid=data.id;c.g=on;save();T('Grup online dibuat')};

async function flush(){const sb=SB(),me=ME();if(!sb||!me||sending)return;sending=1;
 try{for(const c of C){if(!c.gid)continue;for(const m of M[c.n]||[]){
  if(!m.me||m.sys||m.del||m.sch||(m.net!==undefined&&m.net!==0))continue;
  const row={group_id:c.gid,sender:me.id,client_id:String(m.id||'')};if(!/^[a-z0-9]{1,40}$/i.test(row.client_id))continue;
  if(m.img||m.stk){if(!IMG.test(m.img||m.stk||''))continue;row.kind=m.img?'img':'stk';row.img=m.img||m.stk}
  else if(m.loc){row.kind='loc';row.meta=m.loc}else if(m.x&&!m.cap&&!m.gm&&!m.poll){row.kind='text';row.body=plain(m.x)}else continue;
  const{error}=await sb.from('group_messages').insert(row);
  m.net=error&&!/duplicate/i.test(error.message)?2:1;if(error&&m.net==2)T('Pesan grup gagal: '+error.message);save();if(cur==c.n)draw()}}}
 finally{sending=0}}

async function pull(){const sb=SB(),me=ME();if(!sb||!me||busy)return;busy=1;const who=uid;
 try{const{data:G}=await sb.from('groups').select('id,name');if(!G||who!=uid)return;
  for(const g of G)if(!C.some(c=>c.gid==g.id)){let n=bersih(g.name)||'Grup';if(C.some(c=>c.n==n))n+=' '+g.id.slice(0,4);C.unshift({n,gid:g.id,g:[],m:'Kamu ditambahkan ke grup',t:now()});M[n]=M[n]||[]}
  const gids=G.map(g=>g.id);if(!gids.length){save();list();return}
  const{data:R}=await sb.from('group_messages').select('*').in('group_id',gids).gt('id',last()).order('id').limit(100);if(!R||!R.length||who!=uid)return;
  const{data:P}=await sb.from('profiles').select('id,username').in('id',[...new Set(R.map(r=>r.sender))]);
  for(const r of R){if(r.sender==me.id)continue;const c=C.find(x=>x.gid==r.group_id);if(!c)continue;const id='g'+r.client_id;if(M[c.n].some(m=>m.id==id))continue;
   const u=((P||[]).find(p=>p.id==r.sender)||{}).username||'anggota',o={id,t:new Date(r.created_at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})};
   const nm=`<b>@${esc(u)}</b><br>`;
   if(r.kind=='text')o.x=nm+esc(r.body||'');else if((r.kind=='img'||r.kind=='stk')&&IMG.test(r.img||'')){o[r.kind]=r.img;o.x=nm}
   else if(r.kind=='loc'&&r.meta&&isFinite(+r.meta.lat)){o.loc={lat:+r.meta.lat,lng:+r.meta.lng};o.x=nm}else continue;
   if(!c.g.includes('@'+u))c.g.push('@'+u);
   M[c.n].push(o);c.m='@'+u+': '+(r.kind=='text'?esc(r.body||'').slice(0,60):'📷 Media');c.t=o.t;if(cur!=c.n)c.u=1;C=[c,...C.filter(x=>x!=c)]}
  localStorage.setItem(LK(),R[R.length-1].id);save();list();if(cur&&M[cur])draw()}
 catch(e){}finally{busy=0}}

function live(){const sb=SB(),me=ME();if(!sb||!me||chFor==me.id)return;chFor=me.id;
 ch=sb.channel('grup').on('postgres_changes',{event:'INSERT',schema:'public',table:'group_messages'},()=>pull()).subscribe()}
setInterval(()=>{live();flush()},3000);setInterval(()=>{if(!document.hidden)pull()},6000);
})();
