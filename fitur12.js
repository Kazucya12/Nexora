// ChatHub 2.0: akun online + chat realtime (Supabase)
(()=>{
let sb=null,mine=null,owner=null,busy=0,again=0,msgCh=null,rt='',rtErr='',rtTry=0;
const cfg=()=>{if(NX_SERVER.url)return NX_SERVER;try{return JSON.parse(localStorage.getItem('nexora_server'))||NX_SERVER}catch(e){return NX_SERVER}};
const O=()=>S().ol||{},put=o=>sS({ol:{...O(),...o}});
const plain=h=>{const t=document.createElement('textarea');t.innerHTML=h;return t.value};
const IMG=/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/;

let err='';
async function connect(){const c=cfg();owner=uid;mine=null;err='';if(sb){sb.removeAllChannels();sb=null}msgCh=null;if(!c.url||!me||guest)return;
 try{sb=supabase.createClient(c.url,c.key,{auth:{storageKey:'nx-sb-'+uid}})}catch(e){err='Alamat server tidak valid';return T(err)}
 const{data,error}=await sb.auth.getSession();if(data&&data.session)await start(data.session.user.id);else err=error?'Sesi gagal: '+error.message:'SESI'}
async function start(id){const{data,error}=await sb.from('profiles').select('username').eq('id',id).maybeSingle();
 if(error){err='Server menolak membaca profil: '+error.message;return}
 if(!data){err='PROFIL';return}
 err='';mine={id,u:data.username};
 if(msgCh){try{sb.removeChannel(msgCh)}catch(e){}}
 msgCh=sb.channel('pesan').on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages',filter:'sender=eq.'+id},()=>reads()).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'recipient=eq.'+id},()=>{pull();deliv()}).subscribe((s,e)=>{rt=s;if(s=='SUBSCRIBED'){rtErr='';pull();deliv();beat();blkSync()}else if(s=='CHANNEL_ERROR'||s=='TIMED_OUT'){rtErr=(e&&e.message)||s;if(!rtTry)rtTry=setTimeout(()=>{rtTry=0;if(sb&&mine&&owner==uid)start(mine.id)},5000)}})}

window.NXO={rt:()=>({s:rt,e:rtErr}),sb:()=>sb,mine:()=>mine,err:()=>err,retry:()=>connect(),ids:()=>O().ids||{},contact:(u,id)=>contact(u,id)};
function contact(u,id){const n='@'+u;if((S().hid||[]).includes(n))sS({hid:S().hid.filter(x=>x!=n)});put({ids:{...(O().ids||{}),[n]:id}});if(!K.includes(n))K.push(n);if(!M[n])M[n]=[];if(!C.some(c=>c.n==n))C.unshift({n,m:'Kontak online',t:now()});return n}

const ID=/^[a-z0-9]{1,40}$/i, safe=v=>String(v||'file').replace(/[<>"'`&\\]/g,'').slice(0,80)||'file';
const toData=b=>new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)});

async function media(r,o){const x=r.meta||{};
 if(r.kind=='loc'){const lat=+x.lat,lng=+x.lng;if(isFinite(lat)&&isFinite(lng)){o.loc={lat,lng};const e=+x.ll;if(e>Date.now()&&e<Date.now()+9*36e5)o.lv=e}return}
 let d=await sb.storage.from('media').download(`${r.sender}/${r.recipient}/${r.client_id}`);
 if(d.error)d=await sb.storage.from('media').download(`${r.sender}/${r.recipient}/${r.client_id}`);
 let b=d.data;if(!b){o.x='📎 Media tidak tersedia';return}
 if(x.e2b){if(!window.NXE){o.x='🔒 Media terenkripsi';return}
  try{b=await NXE.openBlob(b,r,mine.id)}catch(e){o.x='🔒 Media terenkripsi — tidak bisa dibuka di perangkat ini';return}
  if(x.k=='img'||x.k=='stk'||x.k=='once'){const u=await toData(b);if(IMG.test(u)){o[x.k=='once'?'img':x.k]=u;if(x.k=='stk'&&window.nxSnd&&nxSnd.ok(x.snd))o.snd=x.snd;if(x.k=='once')o.once=1}else o.x='📎 Media tidak tersedia';return}}
 if(r.kind=='vn'){const u=await toData(b);if(/^data:audio\/[\w.+-]+(;codecs=[\w.,]+)?;base64,[A-Za-z0-9+\/=]*$/.test(u))o.vn=u;return}
 const name=safe(x.name),fid=await bPut(b);
 if(r.kind=='video'){o.vid=fid;o.fm={name,size:b.size};if(x.once)o.once=1}else o.file={name,size:b.size,type:/^[\w.+\/-]{0,100}$/.test(b.type)?b.type:'',fid}}

window.nx12={media,toData};
async function pull(){if(!mine)return;if(window.nxSiap&&!nxSiap())return;if(busy){again=1;return}busy=1;const who=owner;
 try{for(;;){const{data,error}=await sb.from('messages').select('*').gt('id',O().last||0).order('id').limit(50);if(error||!data.length||who!=uid)break;
  if(window.NXE)await NXE.open(data,mine.id);
  const miss=[...new Set(data.map(r=>r.sender==mine.id?r.recipient:r.sender))];const{data:P}=await sb.from('profiles').select('id,username').in('id',miss);if(!P)break;
  for(const r of data){const out=r.sender==mine.id,p=P.find(x=>x.id==(out?r.recipient:r.sender));if(!p||!/^[a-z0-9_]{3,20}$/.test(p.username)||!ID.test(r.client_id))continue;const n=contact(p.username,p.id);if(!out&&blk(n))continue;
   const pm=r.meta||{};
   // pembaruan lokasi langsung dari lawan bicara (kind 'loc' + meta.ref = id pesan lokasi awal); bukan pesan baru
   if(r.kind=='loc'&&pm.ref){if(out)continue;const ref=String(pm.ref);if(!ID.test(ref))continue;const lm=M[n].find(x=>x.id=='r'+ref);
    if(lm&&lm.loc&&lm.lv){if(pm.end)lm.lv=Date.now();else if(lm.lv>Date.now()){const la=+pm.lat,ln=+pm.lng;if(isFinite(la)&&isFinite(ln)&&Math.abs(la)<=90&&Math.abs(ln)<=180){lm.loc={lat:la,lng:ln};lm.lu=Date.now()}}}
    continue}
   if(r.kind=='text'&&pm.bd&&window.bdRecv){bdRecv(n,pm,out);continue}
   if(r.kind=='text'&&(pm.pv||pm.pc||pm.gv)){const ref=String(pm.pv||pm.pc||pm.gv);if(!ID.test(ref))continue;const cm=pm.o?out:!out,m=M[n].find(m=>m.id==(cm?ref:'r'+ref));
    if(m&&m.poll){if(pm.pc){if(pm.o)m.poll.cl=1}
     else if(!m.poll.cl&&Array.isArray(pm.i)){const who=out?'me':n,ix=[...new Set(pm.i.map(Number).filter(i=>Number.isInteger(i)&&i>=0&&i<m.poll.o.length))].slice(0,m.poll.mc?6:1);m.poll.o.forEach((o,j)=>{o.v=o.v.filter(y=>y!=who);if(ix.includes(j))o.v.push(who)})}}
    if(m&&m.gm&&pm.gv&&window.gmRecv)gmRecv(m,pm,out);
    continue}
   if(r.kind=='re'||r.kind=='del'||r.kind=='edit'){const ref=(r.meta||{}).ref;if(!ID.test(ref))continue;
    if(r.kind=='re'){const m=M[n].find(m=>m.id==ref||m.id=='r'+ref);if(m)m.re=[...(r.body||'')].slice(0,2).join('').replace(/[<>&"']/g,'')}
    else if(r.kind=='edit'){const m=M[n].find(m=>m.id==(out?ref:'r'+ref));if(m&&!!m.me==out&&!m.del&&r.body){m.x=esc(r.body);m.ed=1;delete m.tl;if(M[n][M[n].length-1]===m){const c=C.find(x=>x.n==n);if(c)c.m=m.x}}}
    else{const m=M[n].find(m=>m.id==(out?ref:'r'+ref));if(m&&!!m.me==out){for(const k of['x','img','vn','vid','file','loc','stk','snd','q','re'])delete m[k];m.del=1}}
    continue}
   const id=out?r.client_id:'r'+r.client_id;if(M[n].some(m=>m.id==id))continue;
   const o={id,t:new Date(r.created_at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})};if(out){o.me=1;o.net=r.read_at?3:(r.delivered_at?4:1);if(r.read_at)o.ra=Date.parse(r.read_at)||0}
   const k0=r.meta||{};
   if(r.kind=='cap'){o.x='⏳ Kapsul Waktu';o.cap={o:+k0.o||0,k:+k0.k||0,x:esc(String(k0.x||'').slice(0,2000))};if(IMG.test(k0.i||''))o.cap.i=k0.i}
   else if(r.kind=='ct')o.ct={name:String(k0.name||'').replace(/[<>"'`&\\]/g,'').slice(0,60),phone:String(k0.phone||'').replace(/[^\d+]/g,'').slice(0,20)};
   else if(r.kind=='once'){if(IMG.test(r.img||'')){o.img=r.img;o.once=1}}
   else if(r.kind=='img'||r.kind=='stk'){if(IMG.test(r.img||''))o[r.kind]=r.img;if(r.kind=='stk'&&window.nxSnd&&nxSnd.ok(k0.snd))o.snd=k0.snd}else if(r.kind=='text'&&pm.gm&&window.gmIn){const G=gmIn(pm.gm,out);if(!G)continue;o.gm=G;o.x=esc(String(r.body||'🎮').slice(0,40))}else if(r.kind=='text'&&pm.poll&&typeof pm.poll.q=='string'&&Array.isArray(pm.poll.o)){const P=pm.poll,t=P.o.filter(s=>typeof s=='string').map(s=>s.slice(0,60)).filter(Boolean).slice(0,6);if(t.length<2||!P.q)continue;o.poll={q:P.q.slice(0,120),o:t.map(x=>({t:x,v:[]})),mc:P.mc?1:0,end:+P.end||0}}else if(r.kind=='text')o.x=esc(r.body||'');else await media(r,o);
   const k=r.meta||{};if(typeof k.qt=='string'){const qt=esc(k.qt.slice(0,150));
    if(ID.test(k.rid||'')){const theirs=!!k.qm!=out;o.q=`<b>${theirs?esc(n):'Kamu'}</b><br>${qt}`;o.rid=(theirs?'r':'')+k.rid}else o.q=qt;if(typeof k.st=='string'&&k.st.length<30000&&IMG.test(k.st))o.q=`<img class="qst" src="${k.st}" alt="Story"><br>`+o.q}
   if(who!=uid)return;M[n].push(o);
   const c=C.find(x=>x.n==n);c.m=o.ct?'👤 '+o.ct.name:o.once?'👁️ Foto sekali lihat':o.x||(o.poll?'📊 '+o.poll.q:o.vn?'🎤 Pesan suara':o.vid?'🎬 Video':o.file?'📎 '+o.file.name:o.loc?'📍 Lokasi':'📷 Foto');c.t=o.t;if(!out&&cur!=n)c.u=1;C=[c,...C.filter(x=>x!=c)]}
  put({last:data[data.length-1].id});save();if(cur&&M[cur])draw();list();seen()}}finally{busy=0;if(again){again=0;pull()}}}

let sending=0;
// error sementara (jaringan/sesi) dicoba lagi; error lain menandai pesan gagal tanpa memacetkan antrean
const temp=e=>!navigator.onLine||/fetch|network|load failed|timeout|jwt/i.test(e.message||'');
const fail=(m,e,n)=>{m.tries=(m.tries||0)+1;if(m.tries>=3||['23514','42501'].includes(e.code)){m.net=2;T('Pesan gagal terkirim: '+e.message)}save();if(cur==n)draw()};
async function flush(){if(!mine||sending||owner!=uid)return;sending=1;
 try{for(const[n,id]of Object.entries(O().ids||{}))for(const m of M[n]||[]){if(!m.me||m.sch||m.sys||m.del||(m.net!==0&&m.net!==undefined))continue;
  if(!(m.x||m.img||m.stk||m.vn||m.vid||m.file||m.loc||m.cap||m.ct||m.poll||m.gm)||m.gm&&!m.gm.on&&m.gm.k!='tod')continue;
  const row={sender:mine.id,recipient:id,client_id:m.id};let blob=null;
  if(m.gm){row.kind='text';row.body=String(m.x||'🎮').slice(0,40);row.meta={gm:{k:m.gm.k,t:m.gm.t,q:m.gm.q}}}
  else if(m.poll){row.kind='text';row.body='📊 '+String(m.poll.q).slice(0,120);row.meta={poll:{q:m.poll.q,o:m.poll.o.map(x=>x.t),mc:m.poll.mc?1:0,end:+m.poll.end||0}}}
  else if(m.cap){const c=m.cap;row.kind='cap';row.meta={o:+c.o||0,k:+c.k||0,x:plain(c.x||'')};if(IMG.test(c.i||''))row.meta.i=c.i}
  else if(m.ct){row.kind='ct';row.meta={name:String(m.ct.name||''),phone:String(m.ct.phone||'')}}
  else if(m.once){if(!IMG.test(m.img||'')){m.net=2;continue}row.kind='once';row.img=m.img}
  else if(m.img||m.stk){row.kind=m.img?'img':'stk';row.img=m.img||m.stk;if(m.stk&&m.snd)row.meta={snd:m.snd}}
  else if(m.loc){row.kind='loc';row.meta=m.ll?{...m.loc,ll:m.ll}:m.loc}
  else if(m.vn){row.kind='vn';blob=await(await fetch(m.vn)).blob()}
  else if(m.vid||m.file){row.kind=m.vid?'video':'file';row.meta={name:plain((m.file||m.fm||{}).name||'video'),...(m.once&&m.vid?{once:1}:{})};blob=await bGet(m.vid||m.file.fid);if(!blob){m.net=2;continue}}
  else{row.kind='text';row.body=plain(m.x||'')}
  if(m.q){const p=m.q.split('<br>'),h={qt:plain((p[1]!==undefined?p.slice(1).join(' '):p[0]).replace(/<[^>]*>/g,'')).slice(0,150)};
   if(m.rid){h.rid=m.rid.replace(/^r/,'');h.qm=!m.rid.startsWith('r')}if(m.sth&&IMG.test(m.sth)&&m.sth.length<30000)h.st=m.sth;row.meta={...row.meta,...h}}
  if(!window.NXE)continue;
  const sl=await NXE.seal(row,id,blob);
  if(sl)blob=sl.blob||null;
  else{const g=await NXE.gate(id,true);if(g=='no'){m.net=2;save();if(cur==n)draw()}if(g!='send')continue}
  if(blob){if(blob.size>20971520){m.net=2;save();T('Maksimal 20 MB per file');continue}
   const{error}=await sb.storage.from('media').upload(`${mine.id}/${id}/${m.id}`,blob,{contentType:blob.type||'application/octet-stream'});
   if(error&&!/exist|Duplicate/i.test(error.message)){if(temp(error))return;fail(m,error,n);continue}}
  const{error}=await sb.from('messages').insert(row);
  if(!error||error.code=='23505'){m.net=1;save();if(cur==n)draw()}else if(m.sth&&error.code=='23514'){delete m.sth;save();setTimeout(flush,60)}else if(temp(error))return;else fail(m,error,n)}
  for(const e of [...(O().ev||[])]){if(window.NXE&&(e.kind=='edit'||e.kind=='re'||e.kind=='text'||e.kind=='loc')&&!(e.meta&&e.meta.e2)){const sl=await NXE.seal(e,e.recipient,null);if(sl)put({ev:(O().ev||[]).map(x=>x.client_id==e.client_id?e:x)})}
  if((e.kind=='edit'||e.kind=='re'||e.kind=='text'||e.kind=='loc')&&!(e.meta&&e.meta.e2)&&(!window.NXE||await NXE.gate(e.recipient,false)!='send'))continue;
  const{error}=await sb.from('messages').insert(e);if(error&&temp(error))return;put({ev:(O().ev||[]).filter(x=>x.client_id!=e.client_id)})}
 }finally{sending=0}}

const tb0=window.tambah;window.tambah=(n,m,label)=>{if(!(n==='Catatan Saya'||(O().ids||{})[n]||(C.find(c=>c.n==n)||{}).gid)){T(guest?'Daftar atau masuk dulu untuk mengirim pesan':'Kontak ini belum terhubung online. Cari dan tambahkan lewat username (✏️ › Cari teman).');return null}const o=tb0(n,m,label);if(o&&(O().ids||{})[n]){if(o.once||o.x||o.img||o.stk||o.vn||o.vid||o.file||o.loc||o.poll||o.gm){o.net=0;save();flush()}else T(o.once?'Sekali lihat belum didukung online, tidak dikirim':'Jenis ini belum terkirim online')}return o};

// polling online: suara & tutup dikirim sebagai pesan 'text' bermeta (tanpa ubah schema)
const pev=(m,k,x)=>{const to=(O().ids||{})[cur];if(!to||!mine||!m||!(m.poll||m.gm))return;put({ev:[...(O().ev||[]),{sender:mine.id,recipient:to,client_id:rid(),kind:'text',body:'🗳️',meta:{...x,[k]:m.id.replace(/^r/,''),o:m.me?1:0}}]});flush()};
const pv0=window.pv;window.pv=(id,i)=>{pv0(id,i);const m=fm(id);if(m&&m.poll&&!m.poll.cl)pev(m,'pv',{i:m.poll.o.map((o,j)=>o.v.includes('me')?j:-1).filter(j=>j>=0)})};
window.gmSend=(m,x)=>pev(m,'gv',x);
window.bdSend=op=>{const to=(O().ids||{})[cur];if(!to||!mine)return;put({ev:[...(O().ev||[]),{sender:mine.id,recipient:to,client_id:rid(),kind:'text',body:'🧩',meta:op}]});flush()};
window.llSend=(n,ref,p,end)=>{const to=(O().ids||{})[n];if(!to||!mine||!ID.test(String(ref)))return;const meta=end?{ref,end:1}:{ref,lat:+(+p.lat).toFixed(6),lng:+(+p.lng).toFixed(6)};
 put({ev:[...(O().ev||[]).filter(e=>!(e.kind=='loc'&&e.meta&&e.meta.ref==ref)),{sender:mine.id,recipient:to,client_id:rid(),kind:'loc',meta}]});flush()};
const pc0=window.pClose;window.pClose=id=>{const m=fm(id);pc0(id);if(m&&m.poll&&m.me)pev(m,'pc',{})};

// ---------- blokir & laporan online (butuh blokir-laporan.sql) ----------
let blkOk=1,blkWarn=0;
const idName=id=>{const m=O().ids||{};return Object.keys(m).find(n=>m[n]==id)};
const noTbl=e=>/relation|schema cache|does not exist|blocks|reports/i.test((e&&e.message)||'');
const bq=()=>O().bq||[];
async function blkFlush(){if(!sb||!mine||!blkOk)return false;
 for(const q of [...bq()]){const id=(O().ids||{})[q.n];
  if(id){const{error}=q.on?await sb.from('blocks').upsert({blocker:mine.id,blocked:id}):await sb.from('blocks').delete().eq('blocker',mine.id).eq('blocked',id);
   if(error){if(noTbl(error)){blkOk=0;if(!blkWarn){blkWarn=1;T('Blokir hanya di perangkat: jalankan blokir-laporan.sql di Supabase')}}return false}}
  put({bq:bq().filter(x=>x.w!==q.w)})}
 return true}
async function blkSync(){if(await blkFlush()===false)return;
 const{data,error}=await sb.from('blocks').select('blocked').eq('blocker',mine.id);if(error){if(noTbl(error))blkOk=0;return}
 const rows=(data||[]).map(r=>r.blocked),miss=rows.filter(i=>!idName(i));
 if(miss.length){const{data:P}=await sb.from('profiles').select('id,username').in('id',miss);(P||[]).forEach(p=>/^[a-z0-9_]{3,20}$/.test(p.username)&&contact(p.username,p.id))}
 const ids=O().ids||{},srv=rows.map(idName).filter(Boolean),loc=S().blk||[];
 if(!O().bs){const up=loc.filter(n=>ids[n]&&!srv.includes(n));if(up.length){const{error:e2}=await sb.from('blocks').upsert(up.map(n=>({blocker:mine.id,blocked:ids[n]})));if(e2)return}put({bs:1});sS({blk:[...new Set([...loc,...srv])]})}
 else sS({blk:[...new Set([...loc.filter(n=>!ids[n]),...srv])]});
 save();list();if(cur&&M[cur]&&JSON.stringify(loc)!=JSON.stringify(S().blk||[]))openChat(cur)}
const bt0=window.blockT;window.blockT=n=>{const was=blk(n);bt0(n);if(blk(n)!=was&&(O().ids||{})[n]){put({bq:[...bq().filter(x=>x.n!=n),{n,on:blk(n),w:Date.now()}]});blkFlush()}};
const dr1=window.doRep;window.doRep=async r=>{const n=cur,id=(O().ids||{})[n];if(!id||!sb||!mine)return dr1(r);
 const rb=$('#rb'),ctx=(M[n]||[]).filter(m=>!m.me&&m.x&&!m.del).slice(-5).map(m=>plain(m.x)).join('\n').slice(0,2000);
 sS({rep:[{n,r,w:Date.now()},...(S().rep||[])].slice(0,50)});if((rb?rb.checked:true)&&!blk(n))blockT(n);
 const{error}=await sb.from('reports').insert({reporter:mine.id,reported:id,reason:String(r).slice(0,40),ctx});
 T(error?'Laporan tersimpan di perangkat, gagal dikirim: '+(noTbl(error)?'jalankan blokir-laporan.sql':error.message):'Laporan terkirim ke tim ChatHub. Terima kasih 🙏')};

// reaksi & hapus untuk semua
const ev=(kind,mid,body)=>{const to=(O().ids||{})[cur];if(!to||!mine)return;put({ev:[...(O().ev||[]),{sender:mine.id,recipient:to,client_id:rid(),kind,body,meta:{ref:mid.replace(/^r/,'')}}]});flush()};
const rx0=window.rx;window.rx=(id,r)=>{rx0(id,r);const m=fm(id);m&&ev('re',id,m.re||'')};
const md0=window.mdel;window.mdel=(id,me_)=>{const m=fm(id),mineMsg=m&&m.me;md0(id,me_);if(!me_&&mineMsg)ev('del',id,'')};

const ed0=window.edOk;window.edOk=id=>{const m=fm(id),old=m&&m.x;ed0(id);
 if(m&&m.me&&m.x!==old&&!(m.img||m.stk||m.vn||m.vid||m.file||m.loc))ev('edit',id,plain(m.x))};

window.olRetry=id=>{const m=fm(id);sheetX();if(!m)return;m.net=0;m.tries=0;save();draw();flush()};
const ma0=window.mact;window.mact=(e,id)=>{ma0(e,id);const m=fm(id),b=$('#sheet.on .sbox');if(b&&m&&m.me&&m.net===2&&!m.del)b.insertAdjacentHTML('beforeend',sr('🔁','Kirim ulang','',`olRetry('${id}')`))};
addEventListener('online',()=>{flush();pull()});

// dibaca, online, sedang mengetik
let off=0,lastType=0;
const TG=k=>((S().tg||{})[k])!==false; // sakelar privasi
async function seen(){if(!TG('Tanda baca'))return;const to=(O().ids||{})[cur];if(!mine||!to||document.hidden)return;await sb.from('messages').update({read_at:new Date().toISOString()}).eq('recipient',mine.id).eq('sender',to).is('read_at',null)}
async function reads(){const to=(O().ids||{})[cur],n=cur;if(!mine||!to)return;
 let q=await sb.from('messages').select('client_id,read_at,delivered_at').eq('sender',mine.id).eq('recipient',to).or('read_at.not.is.null,delivered_at.not.is.null').order('id',{ascending:false}).limit(60);
 if(q.error)q=await sb.from('messages').select('client_id,read_at').eq('sender',mine.id).eq('recipient',to).not('read_at','is',null).order('id',{ascending:false}).limit(60);
 const data=q.data;let ch=0;
 for(const r of data||[]){const m=(M[n]||[]).find(m=>m.id==r.client_id);if(!m)continue;
  if(r.read_at){if(m.net!=3){m.net=3;m.ra=Date.parse(r.read_at)||0;ch=1}}
  else if(r.delivered_at&&m.net!=3&&m.net!=4){m.net=4;ch=1}}
 if(ch){save();if(cur==n)draw()}}
// tandai pesan masuk sebagai "terkirim" begitu aplikasi penerima menerimanya (terpisah dari "dibaca")
let delivBusy=0;async function deliv(){if(!mine||!sb||delivBusy)return;delivBusy=1;try{await sb.from('messages').update({delivered_at:new Date().toISOString()}).eq('recipient',mine.id).is('delivered_at',null)}catch(e){}delivBusy=0}
async function beat(to){if(!TG('Status online & terakhir dilihat'))return;if(!TG('Indikator mengetik'))to=null;if(!mine||document.hidden)return;const{data}=await sb.from('status').upsert({id:mine.id,typing_to:to||null}).select('seen').single();if(data)off=Date.parse(data.seen)-Date.now()}
async function peer(){const to=(O().ids||{})[cur],n=cur;if(!mine||!to||document.hidden)return;const{data}=await sb.from('status').select('seen,typing_to').eq('id',to).maybeSingle();
 const e=$('#chat .top .who small')||$('#chat .top .who')?.lastElementChild;if(!e||cur!=n)return;const age=data?Date.now()+off-Date.parse(data.seen):1e12;
 e.textContent=!data?'Kontak ChatHub':data.typing_to==mine.id&&age<6000?'sedang mengetik…':age<45000?'online':'terakhir dilihat '+new Date(data.seen).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
document.addEventListener('input',e=>{const to=(O().ids||{})[cur];if(e.target.id=='mi'&&to&&Date.now()-lastType>3000){lastType=Date.now();beat(to)}});
const sd0=window.snd;window.snd=(...a)=>{const to=(O().ids||{})[cur];const r=sd0(...a);if(to&&lastType){lastType=0;beat()}return r};
setInterval(()=>{peer();seen();reads()},3000);setInterval(()=>{if(!document.hidden)deliv()},10000);setInterval(()=>{if(Date.now()-lastType>6000)beat()},20000);

// ---------- halaman akun ----------
const page=h=>{const s=$('#sub');s.classList.add('on');s.innerHTML=`<div class="top"><button class="ib" aria-label="Kembali" onclick="$('#sub').classList.remove('on')">←</button><h3>Akun online</h3></div><div class="body"><div class="pad">${h}</div></div>`};
const val=i=>$('#'+i).value.trim();
window.olPage=()=>{if(guest)return T('Daftar dulu untuk memakai akun online');const c=cfg();
 if(!c.url)return page('<p class="mu">Hubungkan ke proyek Supabase milikmu.</p><input class="fld" id="ou" placeholder="https://xxxx.supabase.co"><input class="fld" id="ok2" placeholder="anon / publishable key"><button class="btn" onclick="olServer()">Simpan</button>');
 if(mine)return page(`<h2>@${mine.u}</h2><p class="mu">Terhubung. Bagikan username ini ke temanmu.</p><input class="fld" id="of" placeholder="username teman" autocapitalize="none"><button class="btn" onclick="olAdd()">Mulai chat</button><button class="btn g" onclick="olOut()">Keluar akun online</button>`);
 page('<p class="mu">Kode masuk dikirim ke emailmu.</p><input class="fld" id="oe" type="email" placeholder="Email" autocomplete="email"><input class="fld" id="on" placeholder="Username (hanya untuk akun baru)" autocapitalize="none"><button class="btn" onclick="olSend()">Kirim kode</button>'+(NX_SERVER.url?'':'<button class="mu" onclick="olReset()">Ganti server</button>'))};
window.olServer=async()=>{const url=val('ou').replace(/\/+$/,''),key=val('ok2');if(!/^https:\/\/\S+$/.test(url)||!key)return T('Isi alamat https dan key');if(key.startsWith('sb_secret_')||atobSafe(key).includes('service_role'))return T('Jangan pakai service_role/secret key!');try{localStorage.setItem('nexora_server',JSON.stringify({url,key}))}catch(e){}await connect();olPage()};
function atobSafe(k){try{return atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))}catch(e){return''}}
window.olReset=()=>{try{localStorage.removeItem('nexora_server')}catch(e){}connect();olPage()};
let otpMail='';
window.olSend=async()=>{if(!sb)return T('Server belum terhubung');const email=val('oe'),username=val('on').toLowerCase();
 if(!/^\S+@\S+\.\S+$/.test(email))return T('Email tidak valid');
 if(username&&!/^[a-z0-9_]{3,20}$/.test(username))return T('Username 3–20: huruf kecil, angka, _');
 let error=null;try{await NXOTP.send(email,username)}catch(e){error=e}
 if(error)return T(error.message=='new_account'?'Akun baru? Isi username dulu':'Gagal kirim kode: '+error.message);
 otpMail=email;page('<p class="mu">Masukkan kode dari email. Cek juga folder spam.</p><input class="fld" id="oc" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Kode"><button class="btn" onclick="olVerify()">Verifikasi</button><button class="btn g" onclick="olPage()">Ganti email / kirim ulang</button>')};
window.olVerify=async()=>{const token=val('oc').replace(/\D/g,'');if(token.length<6)return T('Kode belum lengkap');
 const{data,error}=await NXOTP.verify(sb,otpMail,token);
 if(error||!data||!data.session)return T((error&&error.message)||'Kode salah atau kedaluwarsa');await start(data.session.user.id);if(!mine)return T('Masuk berhasil, tapi profil tidak ditemukan');olPage()};
window.olAdd=async()=>{const u=val('of').toLowerCase().replace(/^@/,'');const{data}=await sb.from('profiles').select('id,username').eq('username',u).maybeSingle();
 if(!data||data.id==mine.id)return T('Username tidak ditemukan');const n=contact(data.username,data.id);save();render();$('#sub').classList.remove('on');openChat(n)};
window.olOut=async()=>{await sb.auth.signOut();sb.removeAllChannels();msgCh=null;mine=null;put({ids:{},last:0});olPage()};

const hm=window.homeMenu;window.homeMenu=()=>{hm();$('#sheet h3').insertAdjacentHTML('afterend',sr('🌐','Akun online',mine?'@'+mine.u:'Chat antar HP','olPage()'))};
setInterval(()=>{if((me&&!guest?uid:null)!==(owner&&sb?owner:null)&&cfg().url&&me&&!guest)connect();else{flush()}},3000);
setInterval(()=>{if(!document.hidden)pull()},15000);

// tambah teman lewat username, dari semua pintu "Kontak"
const su0=window.sub;window.sub=k=>{su0(k);const b=$('#sub.on .body');if(k!='kon'||!b||!cfg().url||guest)return;
 b.insertAdjacentHTML('afterbegin',`<div class="pad olbox"><b>Tambah teman online</b>${mine?`<span class="mu">Username kamu: @${mine.u}</span><input class="fld" id="of" placeholder="username teman" autocapitalize="none"><button class="btn" onclick="olAdd()">Tambah & chat</button>`:'<span class="mu">Masuk dulu supaya bisa menambah teman.</span><button class="btn" onclick="olPage()">Masuk / Daftar akun online</button>'}</div><div class="sec">Kontak lokal (hanya di perangkat ini)</div>`)};

// centang jujur untuk chat online: 🕓 menunggu, ✓ sudah sampai server
const dr0=window.draw;window.draw=()=>{const on=(O().ids||{})[cur];if(on)for(const m of M[cur]||[])delete m.ts;dr0();if(!on)return;
 const s=$('#ms .sysm');if(s)s.textContent='Pesan dikirim lewat server. Belum terenkripsi ujung-ke-ujung.';
 for(const m of M[cur])if(m.me&&(m.net===0||m.net===2||m.net===3||m.net===4)){const e=$(`#ms [onclick*="'${m.id}'"] small`);if(e)e.innerHTML=e.innerHTML.replace('✓',m.net==2?'⚠️ gagal':m.net==4?'<span class="tk">✓✓</span>':m.net?'<span class="tk rd">✓✓</span>':'🕓')}};
const op0=window.openChat;window.openChat=n=>{op0(n);if((O().ids||{})[n])draw()};
let starting=0;setInterval(async()=>{if(!sb||mine||starting||owner!=uid)return;starting=1;try{const{data}=await sb.auth.getSession();if(data.session)await start(data.session.user.id);else err='SESI'}catch(e){err='Jaringan: '+e.message}starting=0},8000);
})();
