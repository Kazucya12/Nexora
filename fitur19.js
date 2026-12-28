// NEXORA fitur19: GRUP CHAT ONLINE (Supabase, butuh grup-online.sql). Anggota = kontak online (@username).
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine(),IDS=()=>(NX().ids&&NX().ids())||{};
const IMG=/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/,LK=()=>'nx-glast-'+uid;
let busy=0,sending=0,ch=null,chFor='';
const last=()=>+(localStorage.getItem(LK())||0);
const toData=b=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)});
const plain=h=>{const t=document.createElement('textarea');t.innerHTML=h;return t.value};
let wt=0;const warn=m=>{if(Date.now()-wt<60000)return;wt=Date.now();T('Grup: '+m)};

// buat grup: kalau ada anggota online, grup dibuat juga di server
const bg0=window.buatGrup;window.buatGrup=async()=>{
 const sel=[...document.querySelectorAll('.ag:checked')].map(e=>e.value),n=bersih($('#gn').value),ids=IDS(),on=sel.filter(k=>ids[k]);
 if(!on.length)return T('Pilih minimal 1 kontak online untuk membuat grup');bg0();const c=C.find(x=>x.n==n);if(!c||!on.length||!SB()||!ME())return;
 if(on.length<sel.length)T('Hanya kontak online yang ikut grup online');
 const{data,error}=await SB().from('groups').insert({name:n,owner:ME().id}).select('id').single();
 if(error)return T('Grup online gagal dibuat: '+error.message);
 const rows=[ME().id,...on.map(k=>ids[k])].map(user_id=>({group_id:data.id,user_id}));
 const r=await SB().from('group_members').insert(rows);if(r.error)return T('Anggota gagal ditambah: '+r.error.message);
 c.gid=data.id;c.g=on;save();T('Grup online dibuat')};

// grup yang sudah ditinggalkan: jangan ditambahkan lagi oleh pull() meski server masih mengembalikannya
const LFK=()=>'nx-gleft-'+uid,lfl=()=>{try{return JSON.parse(localStorage.getItem(LFK()))||[]}catch(e){return[]}};
window.nxLeft={has:id=>lfl().includes(id),add:id=>{try{localStorage.setItem(LFK(),JSON.stringify([...new Set([...lfl(),id])].slice(-300)))}catch(e){}},del:id=>{try{localStorage.setItem(LFK(),JSON.stringify(lfl().filter(x=>x!=id)))}catch(e){}}};
// antrean suara/tutup polling grup (dikirim sebagai pesan 'text' bermeta)
const EK=()=>'nx-gev-'+uid,evq=()=>{try{return JSON.parse(localStorage.getItem(EK()))||[]}catch(e){return[]}},evs=a=>{try{localStorage.setItem(EK(),JSON.stringify(a.slice(-200)))}catch(e){}};
async function flush(){const sb=SB(),me=ME();if(!sb||!me||sending)return;sending=1;
 try{for(const c of C){if(!c.gid)continue;for(const m of M[c.n]||[]){
  if(!m.me||m.sys||m.del||m.sch||(m.net!==undefined&&m.net!==0))continue;
  const row={group_id:c.gid,sender:me.id,client_id:String(m.id||'')};if(!/^[a-z0-9]{1,40}$/i.test(row.client_id))continue;
  const gk=window.NXG?await NXG.prep(c.gid):null;
  if(!gk){const g=window.NXG?NXG.gate(c.gid,true):'wait';if(g=='no'){m.net=2;save();if(cur==c.n)draw()}if(g!='send')continue}
  if(m.img||m.stk){if(!IMG.test(m.img||m.stk||''))continue;row.kind=m.img?'img':'stk';row.img=m.img||m.stk;if(m.stk&&m.snd)row.meta={snd:m.snd};if(m.once)row.meta={once:1}}
  else if(m.loc){row.kind='loc';row.meta=m.loc}
  else if(m.vn||m.vid||m.file){let blob=null;try{blob=m.vn?await(await fetch(m.vn)).blob():await bGet(m.vid||m.file.fid)}catch(e){}if(!blob){m.net=2;save();continue}
   const gb=gk?await NXG.encBlob(gk,row.client_id,m.vn?'vn':m.vid?'video':'file',blob):null;
   const up=await sb.storage.from('media').upload(`g/${c.gid}/${me.id}/${row.client_id}`,gb||blob,{contentType:gb?'application/octet-stream':(blob.type||'application/octet-stream')});
   if(up.error&&!/exist|duplicate/i.test(up.error.message)){m.net=2;save();T('Upload gagal: '+up.error.message);continue}
   row.kind=m.vn?'vn':m.vid?'video':'file';row.meta={name:plain((m.file||m.fm||{}).name||'file').slice(0,80),...(m.once&&m.vid?{once:1}:{})}}else if(m.cap){const c=m.cap;row.kind='text';row.body='⏳ Kapsul Waktu';row.meta={cap:{o:+c.o||0,k:+c.k||0,x:plain(c.x||''),...(IMG.test(c.i||'')?{i:c.i}:{})}}}else if(m.poll){row.kind='text';row.body='📊 '+String(m.poll.q).slice(0,120);row.meta={poll:{q:m.poll.q,o:m.poll.o.map(x=>x.t),mc:m.poll.mc?1:0,end:+m.poll.end||0}}}else if(m.x&&!m.cap&&!m.gm){row.kind='text';row.body=plain(m.x)}else continue;
  if(gk){try{if(!await NXG.seal(gk,row,!!(m.vn||m.vid||m.file)))continue}catch(e){m.net=2;save();continue}}
  const{error}=await sb.from('group_messages').insert(row);
  m.net=error&&!/duplicate/i.test(error.message)?2:1;if(error&&m.net==2)T('Pesan grup gagal: '+error.message);save();if(cur==c.n)draw()}}
  for(const e of evq()){if(window.NXG&&!(e.meta&&e.meta.e2g)){const gk=await NXG.prep(e.group_id);if(gk)try{await NXG.seal(gk,e,false)}catch(x){continue}}
   if(!(e.meta&&e.meta.e2g)&&(!window.NXG||NXG.gate(e.group_id,false)!='send'))continue;
   const{error}=await sb.from('group_messages').insert(e);if(error&&!/duplicate/i.test(error.message)&&(!navigator.onLine||/fetch|network|load failed|timeout|jwt/i.test(error.message)))break;evs(evq().filter(x=>x.client_id!=e.client_id))}}
 finally{sending=0}}

async function pull(){if(window.nxSiap&&!nxSiap())return;const sb=SB(),me=ME();if(!sb||!me||busy)return;busy=1;const who=uid;
 try{const{data:G,error:ge}=await sb.from('groups').select('id,name');if(ge){warn('gagal baca daftar grup — '+ge.message);return}if(!G||who!=uid)return;
  // hanya grup yang keanggotaanku masih ada di server
  const{data:K0,error:ke}=await sb.from('group_members').select('group_id').eq('user_id',ME().id);if(ke||who!=uid)return;
  const ikut=new Set(K0.map(x=>x.group_id));for(let i=G.length-1;i>=0;i--)if(!ikut.has(G[i].id))G.splice(i,1);
  for(const g of G)if(!C.some(c=>c.gid==g.id)&&!nxLeft.has(g.id)){let n=bersih(g.name)||'Grup';if(C.some(c=>c.n==n))n+=' '+g.id.slice(0,4);C.unshift({n,gid:g.id,g:[],m:'Kamu ditambahkan ke grup',t:now()});M[n]=M[n]||[]}
  const gids=G.filter(g=>!nxLeft.has(g.id)).map(g=>g.id);if(!gids.length){save();list();return}
  const{data:R,error:re}=await sb.from('group_messages').select('*').in('group_id',gids).gt('id',last()).order('id').limit(100);if(re){warn('gagal baca pesan grup — '+re.message);return}if(!R||!R.length||who!=uid)return;
  if(window.NXG)await NXG.open(R,me.id);
  const{data:P}=await sb.from('profiles').select('id,username').in('id',[...new Set(R.map(r=>r.sender))]);
  for(const r of R){try{if(r.sender==me.id||r.nxgskip)continue;const c=C.find(x=>x.gid==r.group_id);if(!c)continue;
   if(r.kind=='text'&&(r.meta||{}).gx){const q=r.meta,ref=String(q.ref||'');
    if(/^[a-z0-9]{1,40}$/i.test(ref)){const mine=q.gx=='re'&&q.au==me.id,m=M[c.n].find(x=>x.id==(mine?ref:'g'+ref));
     if(m&&q.gx=='re'&&(mine||m.gs==q.au))m.re=[...String(q.v||'')].slice(0,2).join('').replace(/[<>&"']/g,'');
     else if(m&&q.gx=='ed'&&m.gs==r.sender&&!m.del&&typeof q.v=='string'&&q.v&&typeof m.x=='string'){const i=m.x.indexOf('<br>');m.x=m.x.slice(0,i+4)+esc(q.v.slice(0,4000));m.ed=1;if(M[c.n][M[c.n].length-1]===m)c.m=m.x.slice(i+4).slice(0,60)}
     else if(m&&q.gx=='del'&&m.gs==r.sender){for(const k of['x','img','vn','vid','file','loc','stk','snd','q','re','poll','cap'])delete m[k];m.del=1}}
    continue}
   if(r.kind=='text'&&(((r.meta||{}).pv)||((r.meta||{}).pc))){const q=r.meta,ref=String(q.pv||q.pc);if(/^[a-z0-9]{1,40}$/i.test(ref)){const m=M[c.n].find(m=>m.id==ref||m.id=='g'+ref),vu='@'+(((P||[]).find(p=>p.id==r.sender)||{}).username||'anggota');
    if(m&&m.poll){if(q.pc){if(!m.me&&m.gs==r.sender)m.poll.cl=1}
     else if(!m.poll.cl&&Array.isArray(q.i)){const ix=[...new Set(q.i.map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<m.poll.o.length))].slice(0,m.poll.mc?6:1);m.poll.o.forEach((o,j)=>{o.v=o.v.filter(y=>y!=vu);if(ix.includes(j))o.v.push(vu)})}}}
    continue}
   const id='g'+r.client_id;if(M[c.n].some(m=>m.id==id))continue;
   const u=((P||[]).find(p=>p.id==r.sender)||{}).username||'anggota',pm=r.meta||{},o={id,gs:r.sender,t:new Date(r.created_at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})};
   const nm=`<b>@${esc(u)}</b><br>`;
   if(r.nxgimg){o.x=nm;try{const d=await sb.storage.from('media').download(`g/${r.group_id}/${r.sender}/${r.client_id}`),u=await toData(await NXG.decBlob(r,d.data));if(IMG.test(u)){o[r.nxgimg]=u;if(window.nxSnd&&nxSnd.ok(pm.snd))o.snd=pm.snd}else o.x=nm+'📎 Media tidak tersedia'}catch(e){o.x=nm+'🔒 Media terenkripsi — tidak bisa dibuka di perangkat ini'}}
   else if(r.kind=='text'&&pm.cap&&typeof pm.cap=='object'){const cp=pm.cap;o.x='⏳ Kapsul Waktu';o.cap={o:+cp.o||0,k:+cp.k||0,x:esc(String(cp.x||'').slice(0,2000))};if(IMG.test(cp.i||''))o.cap.i=cp.i;o.gn=nm}
   else if(r.kind=='text'&&pm.poll&&typeof pm.poll.q=='string'&&Array.isArray(pm.poll.o)){const t=pm.poll.o.filter(x=>typeof x=='string').map(x=>x.slice(0,60)).filter(Boolean).slice(0,6);if(t.length<2||!pm.poll.q)continue;o.poll={q:pm.poll.q.slice(0,120),o:t.map(x=>({t:x,v:[]})),mc:pm.poll.mc?1:0,end:+pm.poll.end||0};o.gn=nm;o.gs=r.sender}
   else if(r.kind=='text')o.x=nm+esc(r.body||'');else if((r.kind=='img'||r.kind=='stk')&&IMG.test(r.img||'')){o[r.kind]=r.img;o.x=nm;if((r.meta||{}).once)o.once=1;if(r.kind=='stk'&&window.nxSnd&&nxSnd.ok(pm.snd))o.snd=pm.snd}
   else if(r.kind=='vn'||r.kind=='video'||r.kind=='file'){o.x=nm;const d=await sb.storage.from('media').download(`g/${r.group_id}/${r.sender}/${r.client_id}`);let b=d.data,enc=0;
    if(b&&r.nxgb){try{b=await NXG.decBlob(r,b)}catch(e){b=null;enc=1}}
    if(!b)o.x=nm+(enc?'🔒 Media terenkripsi — tidak bisa dibuka di perangkat ini':'📎 Media tidak tersedia');else if(r.kind=='vn'){const u=await toData(b);if(/^data:audio\/[\w.+-]+(;codecs=[\w.,]+)?;base64,[A-Za-z0-9+\/=]*$/.test(u))o.vn=u}
    else{const name=String((r.meta||{}).name||'file').replace(/[<>"'`&\\]/g,'').slice(0,80)||'file',fid=await bPut(b);if(r.kind=='video'){o.vid=fid;o.fm={name,size:b.size};if((r.meta||{}).once)o.once=1}else o.file={name,size:b.size,type:/^[\w.+\/-]{0,100}$/.test(b.type)?b.type:'',fid}}}
   else if(r.kind=='loc'&&r.meta&&isFinite(+r.meta.lat)){o.loc={lat:+r.meta.lat,lng:+r.meta.lng};o.x=nm}else continue;
   if(!c.g.includes('@'+u))c.g.push('@'+u);
   M[c.n].push(o);c.m='@'+u+': '+(r.kind=='text'?esc(r.body||'').slice(0,60):{vn:'🎤 Pesan suara',video:'🎬 Video',file:'📎 File',loc:'📍 Lokasi'}[r.kind]||'📷 Foto');c.t=o.t;if(cur!=c.n)c.u=1;C=[c,...C.filter(x=>x!=c)]}catch(e){}}
  localStorage.setItem(LK(),R[R.length-1].id);save();list();if(cur&&M[cur])draw()}
 catch(e){warn(e&&e.message||'error')}finally{busy=0}}

const gev=(m,k,x)=>{const c=C.find(c=>c.n==cur),me=ME();if(!c||!c.gid||!me||!m||!m.poll)return;evs([...evq(),{group_id:c.gid,sender:me.id,client_id:rid(),kind:'text',body:'🗳️',meta:{...x,[k]:m.me?m.id:m.id.slice(1)}}]);flush()};
const pv0=window.pv;window.pv=(id,i)=>{const m=fm(id),was=m&&m.poll&&m.poll.cl;pv0(id,i);if(m&&m.poll&&!was)gev(m,'pv',{i:m.poll.o.map((o,j)=>o.v.includes('me')?j:-1).filter(j=>j>=0)})};
const pc0=window.pClose;window.pClose=id=>{const m=fm(id);pc0(id);if(m&&m.poll&&m.me)gev(m,'pc',{})};
// reaksi, edit, dan hapus-untuk-semua di grup online (dikirim sebagai pesan 'text' bermeta gx)
const gx=(m,k,x)=>{const c=C.find(c=>c.n==cur),me=ME();if(!c||!c.gid||!me||!m||(!m.me&&!m.gs))return;
 evs([...evq(),{group_id:c.gid,sender:me.id,client_id:rid(),kind:'text',body:'🧩',meta:{gx:k,ref:m.me?m.id:m.id.slice(1),au:m.me?me.id:m.gs,...x}}]);flush()};
const rx1=window.rx;window.rx=(id,r)=>{rx1(id,r);const m=fm(id);if(m)gx(m,'re',{v:m.re||''})};
const md1=window.mdel;window.mdel=(id,me_)=>{const m=fm(id),own=m&&m.me;md1(id,me_);if(!me_&&own)gx(m,'del',{})};
const ed1=window.edOk;window.edOk=id=>{const m=fm(id),old=m&&m.x;ed1(id);if(m&&m.me&&m.x!==old&&!(m.img||m.stk||m.vn||m.vid||m.file||m.loc))gx(m,'ed',{v:plain(m.x)})};
function live(){const sb=SB(),me=ME();if(!sb||!me||chFor==me.id)return;chFor=me.id;
 ch=sb.channel('grup').on('postgres_changes',{event:'INSERT',schema:'public',table:'group_messages'},()=>pull()).subscribe()}
setInterval(()=>{live();flush()},3000);setInterval(()=>{if(!document.hidden)pull()},6000);
})();
