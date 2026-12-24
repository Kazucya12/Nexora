// NEXORA fitur16: TEMAN ONLINE — cari pengguna, kirim/terima permintaan teman. Chat hanya dengan teman (butuh teman.sql).
// Teman yang sudah diterima otomatis masuk daftar kontak & daftar teman di profil.
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine();
const UN=/^[a-z0-9_]{3,20}$/,UUID=/^[0-9a-f-]{36}$/;
let tm=0,rt=0,FOFF=0,loadedFor='',U={},F={ok:new Set(),out:new Set(),inn:[]},seenIn=new Set(),first=1,busy=0,lastSig='';
const noTbl=e=>/friends|relation|schema cache|does not exist/i.test((e&&e.message)||'');

// ---------- data teman ----------
async function frLoad(){const sb=SB(),m=ME();if(!sb||!m||FOFF||busy)return;busy=1;
 try{const{data,error}=await sb.from('friends').select('id,requester,addressee,status').or(`requester.eq.${m.id},addressee.eq.${m.id}`);
  if(error){if(noTbl(error))FOFF=1;return}
  const other=r=>r.requester==m.id?r.addressee:r.requester,need=[...new Set(data.map(other))].filter(i=>!U[i]);
  if(need.length){const{data:P}=await sb.from('profiles').select('id,username').in('id',need);(P||[]).forEach(p=>{if(UN.test(p.username))U[p.id]=p.username})}
  const ok=new Set(),out=new Set(),inn=[];
  for(const r of data){const o=other(r),u=U[o];if(!u)continue;
   if(r.status=='accepted'){ok.add(o);if(!(S().hid||[]).includes('@'+u))NX().contact(u,o)}
   else if(r.requester==m.id)out.add(o);else inn.push({rid:r.id,id:o,u})}
  F={ok,out,inn};
  const fresh=inn.filter(x=>!seenIn.has(x.id));fresh.forEach(x=>seenIn.add(x.id));
  if(!first&&fresh.length)T('👋 @'+fresh[0].u+(fresh.length>1?' dan '+(fresh.length-1)+' lainnya':'')+' ingin berteman');
  first=0;
  const sig=JSON.stringify([[...ok].sort(),[...out].sort(),inn.map(x=>x.id).sort()]);
  if(sig!=lastSig){lastSig=sig;save();render();if($('#kl'))load();if($('#sheet.on #frl'))frSheet()}
 }finally{busy=0}}

window.NXFR={on:()=>!FOFF&&!!ME(),n:()=>FOFF?0:F.inn.length,
 // kontak lokal / tabel belum ada = dianggap teman; kontak online harus teman yang diterima
 isF:n=>{const id=(NX().ids&&NX().ids()||{})[n];return !id||FOFF||F.ok.has(id)}};

async function frAdd(id,u){const sb=SB(),m=ME();if(!sb||!m)return T('Server belum tersambung');
 const go=()=>{const n=NX().contact(u,id);save();render();const s=$('#sub');s&&s.classList.remove('on');openChat(n)};
 if(FOFF||F.ok.has(id))return go();
 if(F.out.has(id))return T('Permintaan ke @'+u+' masih menunggu');
 const inc=F.inn.find(x=>x.id==id);if(inc)return frAccept(inc.rid,id,u);
 const{error}=await sb.from('friends').insert({requester:m.id,addressee:id});
 if(error){if(noTbl(error)){FOFF=1;return go()}
  if(error.code=='23505'){await frLoad();const i2=F.inn.find(x=>x.id==id);return i2?frAccept(i2.rid,id,u):T('Permintaan sudah ada')}
  return T('Gagal mengirim permintaan: '+error.message)}
 F.out.add(id);U[id]=u;T('Permintaan teman dikirim ke @'+u);if($('#kl'))load();frLoad()}

async function frAccept(rid,id,u){const sb=SB();
 const{error}=await sb.from('friends').update({status:'accepted',responded_at:new Date().toISOString()}).eq('id',rid);
 if(error)return T('Gagal menerima: '+error.message);
 F.inn=F.inn.filter(x=>x.rid!=rid);F.ok.add(id);NX().contact(u,id);save();render();T('@'+u+' sekarang temanmu 🎉');
 if($('#frl'))frSheet();if($('#kl'))load();lastSig=''}
async function frDecline(rid){const sb=SB();
 const{error}=await sb.from('friends').delete().eq('id',rid);if(error)return T('Gagal menolak: '+error.message);
 F.inn=F.inn.filter(x=>x.rid!=rid);save();render();if($('#frl'))frSheet();if($('#kl'))load();lastSig=''}

// ---------- UI ----------
const reqRows=()=>F.inn.map(x=>`<div class="row" style="cursor:default">${av(x.u,40).replace('data-n="','data-n="@')}<span class="m"><b>@${x.u}</b><span class="mu">ingin berteman</span></span><button class="chip on" onclick="frYes(${+x.rid})">Terima</button><button class="chip" onclick="frNo(${+x.rid})">Tolak</button></div>`).join('');
window.frSheet=()=>sheet('<h3>👋 Permintaan teman</h3><div id="frl">'+(F.inn.length?reqRows():'<p class="mu" style="padding:12px 16px">Tidak ada permintaan baru.</p>')+'</div>');
window.frYes=rid=>{const x=F.inn.find(q=>q.rid==rid);x&&frAccept(x.rid,x.id,x.u)};
window.frNo=rid=>{const x=F.inn.find(q=>q.rid==rid);x&&frDecline(x.rid)};

const su1=window.sub;
window.sub=k=>{su1(k);if(k!='kon')return;const s=$('#sub.on');if(!s)return;
 const h=s.querySelector('h3');h&&(h.textContent='Cari teman');
 s.querySelector('.body').innerHTML='<div class="pad"><input class="fld" id="kq" placeholder="🔍 Cari username" autocapitalize="none" maxlength="20"><div id="frq"></div><div id="kl"></div></div>';
 $('#kq').oninput=()=>{clearTimeout(tm);tm=setTimeout(load,300)};frLoad();load()};
async function load(){const l=$('#kl');if(!l)return;const O=window.NXO,m=O&&O.sb()&&O.mine();
 if(!m){clearTimeout(rt);const e=guest?'TAMU':(O&&O.err&&O.err())||'';
  const msg=e=='TAMU'?'Mode pengunjung tidak terhubung ke server. Keluar lalu masuk dengan akun.':
   e=='SESI'?'Sesi server sudah habis. Keluar lalu masuk lagi.':
   e=='PROFIL'?'Akunmu belum punya profil di server (tabel profiles), jadi belum bisa mencari pengguna.':
   e?esc(e):'Menyambungkan ke server…';
  l.innerHTML='<p class="mu">'+msg+'</p>'+(e?'<button class="btn g" onclick="NXO.retry()">Coba lagi</button>':'');
  rt=setTimeout(load,e?5000:1500);return}
 const fq=$('#frq');if(fq)fq.innerHTML=F.inn.length&&!FOFF?'<div class="sec">Permintaan teman</div>'+reqRows()+'<div class="sec">Cari pengguna</div>':'';
 const q=($('#kq').value||'').trim().toLowerCase().replace(/^@/,'').replace(/[^\p{L}\p{N}_ \-]/gu,'').trim();
 const cari=nm=>{let r=O.sb().from('profiles').select(nm?'id,username,display_name':'id,username').neq('id',m.id).order('username').limit(30);
  if(q)r=nm?r.or(`username.ilike.%${q}%,display_name.ilike.%${q}%`):r.ilike('username','%'+q+'%');return r};
 let r=await cari(1);if(r.error)r=await cari(0); // nama.sql belum dijalankan: cari username saja
 const{data,error}=r;if(!$('#kl'))return;
 if(error)return l.innerHTML='<p class="mu">Gagal memuat: '+esc(error.message)+'</p>';
 const st=id=>FOFF||F.ok.has(id)?['Chat','on']:F.out.has(id)?['Menunggu','']:F.inn.some(x=>x.id==id)?['Terima','on']:['Tambah teman','on'];
 const L=data.filter(p=>UUID.test(p.id)&&UN.test(p.username));
 l.innerHTML=L.length?L.map(p=>{const s=st(p.id);return`<div class="row" style="cursor:default">${av(p.username,40).replace('data-n="','data-n="@')}<span class="m">${p.display_name?`<b>${esc(p.display_name)}</b><small class="mu" data-u62 style="display:block">@${p.username}</small>`:`<b>@${p.username}</b>`}</span><button class="chip ${s[1]}" onclick="kOpen('${p.id}','${p.username}')">${s[0]}</button></div>`}).join(''):'<p class="mu">Tidak ada pengguna.</p>'}
window.kOpen=(id,u)=>{if(!UUID.test(id)||!UN.test(u))return;frAdd(id,u)};

// tambah lewat QR / username: kirim permintaan teman, bukan kontak lokal
const qa0=window.qrAdd;window.qrAdd=async v=>{const u=String(v||(($('#qa')||{}).value)||'').replace(/^@/,'').toLowerCase().trim();
 if(FOFF||!SB()||!ME()||!UN.test(u))return qa0&&qa0(v);
 const{data}=await SB().from('profiles').select('id,username').eq('username',u).maybeSingle();
 if(!data||!UUID.test(data.id))return T('Username @'+u+' tidak ditemukan');
 if(data.id==ME().id)return T('Itu username-mu sendiri');return frAdd(data.id,data.username)};

// banner permintaan di daftar chat
const li1=window.list;window.list=()=>{li1();const box=$('#cl');if(!box||FOFF||!F.inn.length)return;
 box.insertAdjacentHTML('afterbegin',`<button class="row" onclick="frSheet()"><span class="ico">👋</span><span class="m"><b>${F.inn.length} permintaan teman</b><span class="mu">Ketuk untuk menerima atau menolak</span></span><span>›</span></button>`)};

const hm1=window.homeMenu;window.homeMenu=()=>{hm1();const e=document.querySelector('#sheet [onclick*="olPage"]');e&&e.remove()};

// mulai saat akun online siap; segarkan berkala + realtime
setInterval(()=>{const m=ME();if(!m||FOFF||loadedFor==m.id)return;loadedFor=m.id;F={ok:new Set(),out:new Set(),inn:[]};seenIn=new Set();first=1;lastSig='';frLoad();
 try{SB().channel('teman').on('postgres_changes',{event:'*',schema:'public',table:'friends'},()=>frLoad()).subscribe()}catch(e){}},3000);
setInterval(()=>{if(!document.hidden)frLoad()},45000);
})();
