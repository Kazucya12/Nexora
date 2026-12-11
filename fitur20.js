// NEXORA fitur20: KOMUNITAS, SALURAN & VERIFIKASI ONLINE (Supabase, butuh komunitas-online.sql).
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine();
const IMG=/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/,OK='<span title="Terverifikasi" style="color:#4f9dff">✔</span>';
const q=s=>String(s).replace(/[^a-z0-9-]/gi,'');
let SP=[],MY=new Set(),cur2=null;

window.NXCOMP=()=>{if(!SB()||!ME()||guest)return false;load();return true};
async function load(){const sb=SB(),me=ME(),p=$('#p2');if(!p)return;
 const[a,b]=await Promise.all([sb.from('spaces').select('id,kind,name,descr,owner,verified').order('created_at',{ascending:false}).limit(100),
  sb.from('space_members').select('space_id').eq('user_id',me.id)]);
 if(a.error)return p.innerHTML=`<div class="top"><h3>Komunitas</h3></div><p class="mu" style="padding:16px">Gagal memuat: ${esc(a.error.message)}</p>`;
 SP=a.data;MY=new Set((b.data||[]).map(x=>x.space_id));
 const row=s=>`<button class="row" onclick="spOpen('${q(s.id)}')">${av(s.name,44)}<span class="m"><b>${esc(s.name)} ${s.verified?OK:''}</b><span class="mu">${esc(s.descr||(s.kind=='kom'?'Komunitas':'Saluran'))}</span></span><span class="mu">${MY.has(s.id)?(s.kind=='kom'?'Tergabung':'Diikuti'):''}</span></button>`;
 p.innerHTML=`<div class="top"><h3>Komunitas</h3><button class="ib" aria-label="Buat" onclick="spNew()">＋</button></div><div class="body">
<div class="sec">Komunitas</div>${SP.filter(s=>s.kind=='kom').map(row).join('')||'<p class="mu" style="padding:0 16px">Belum ada komunitas.</p>'}
<div class="sec">Saluran</div>${SP.filter(s=>s.kind=='sal').map(row).join('')||'<p class="mu" style="padding:0 16px">Belum ada saluran.</p>'}</div>`}

window.spNew=()=>sheet('<h3>Buat</h3>'+sr('🌐','Komunitas baru','Semua anggota bisa posting',"spForm('kom')")+sr('📢','Saluran baru','Hanya kamu yang posting',"spForm('sal')"));
window.spForm=k=>{sheet(`<h3>${k=='kom'?'🌐 Komunitas':'📢 Saluran'} baru</h3><div class="pad" style="gap:8px;flex:none"><input class="fld" id="spn" maxlength="30" placeholder="Nama"><input class="fld" id="spd" maxlength="80" placeholder="Deskripsi"><button class="btn" onclick="spMk('${k}')">Buat</button></div>`)};
window.spMk=async k=>{const n=bersih($('#spn').value),d=bersih($('#spd').value);if(!n)return T('Isi nama dulu');
 const{data,error}=await SB().from('spaces').insert({kind:k,name:n,descr:d,owner:ME().id}).select('id').single();if(error)return T('Gagal: '+error.message);
 await SB().from('space_members').insert({space_id:data.id,user_id:ME().id});sheetX();T('Berhasil dibuat');await load();spOpen(data.id)};

window.spOpen=async id=>{const s=SP.find(x=>x.id==id);if(!s)return;cur2=id;const me=ME(),j=MY.has(id),own=s.owner==me.id,can=own||(s.kind=='kom'&&j);
 const{data,error}=await SB().from('space_posts').select('id,sender,body,img,created_at').eq('space_id',id).order('id',{ascending:false}).limit(50);
 const P=data||[],{data:U}=P.length?await SB().from('profiles').select('id,username').in('id',[...new Set(P.map(x=>x.sender))]):{data:[]};
 const nm=x=>((U||[]).find(u=>u.id==x)||{}).username||'anggota';
 hal2(esc(s.name)+(s.verified?' '+OK:''),`<div style="padding:12px 16px"><p class="mu">${esc(s.descr||'')}</p>${own?'<p class="mu">Kamu pemilik</p>':`<button class="btn${j?' g':''}" onclick="spJoin('${q(id)}')">${j?(s.kind=='kom'?'Keluar komunitas':'Berhenti mengikuti'):(s.kind=='kom'?'Gabung':'Ikuti')}</button>`}</div>
${can?`<div class="pad" style="gap:8px;flex:none"><textarea class="fld" id="spx" maxlength="2000" placeholder="Tulis kiriman…"></textarea><div style="display:flex;gap:8px"><button class="btn g" onclick="spPic()">📷 Foto</button><button class="btn" onclick="spPost()">Kirim</button></div><span class="mu" id="spim"></span></div>`:''}
${error?`<p class="mu" style="padding:16px">${esc(error.message)}</p>`:P.map(p=>`<div class="row" style="cursor:default;display:block"><b>@${esc(nm(p.sender))}</b> <span class="mu">${new Date(p.created_at).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span>${p.body?`<div>${esc(p.body)}</div>`:''}${IMG.test(p.img||'')?`<img src="${p.img}" alt="Foto" style="max-width:100%;border-radius:12px;margin-top:6px">`:''}</div>`).join('')||'<p class="mu" style="padding:16px">Belum ada kiriman.</p>'}`)};
let PIC='';window.spPic=()=>pilihFoto(d=>{PIC=d;const e=$('#spim');e&&(e.textContent='📷 Foto siap dikirim')});
window.spPost=async()=>{const x=$('#spx').value.trim();if(!x&&!PIC)return T('Tulis sesuatu dulu');
 const{error}=await SB().from('space_posts').insert({space_id:cur2,sender:ME().id,body:x||null,img:PIC||null});if(error)return T('Gagal: '+error.message);PIC='';spOpen(cur2)};
window.spJoin=async id=>{const me=ME();const r=MY.has(id)?await SB().from('space_members').delete().eq('space_id',id).eq('user_id',me.id):await SB().from('space_members').insert({space_id:id,user_id:me.id});
 if(r.error)return T('Gagal: '+r.error.message);MY.has(id)?MY.delete(id):MY.add(id);spOpen(id);load()};

// Verifikasi: pengajuan ke server, admin menyetujui di Supabase (tabel verify_requests, kolom status)
window.vSheet=async()=>{if(!SB()||!ME())return T('Masuk dulu dengan akun online');
 const{data}=await SB().from('verify_requests').select('kind,status').eq('user_id',ME().id).maybeSingle();
 sheet('<h3>✔ Verifikasi akun</h3><p class="mu" style="padding:0 16px">'+(data?`Pengajuan "${esc(data.kind)}": <b>${esc(data.status)}</b>.`:'Ajukan badge untuk akun resmi, kreator, atau organisasi. Ditinjau admin NEXORA.')+'</p>'+
 (data&&data.status!='ditolak'?sr('✖','Batalkan pengajuan','',"vReq('')"):['Akun resmi','Kreator','Organisasi'].map(t=>sr('✔',t,'',`vReq('${t}')`)).join('')))};
window.vReq=async t=>{const sb=SB(),id=ME().id;const r=t?await sb.from('verify_requests').upsert({user_id:id,kind:t,status:'menunggu'}):await sb.from('verify_requests').delete().eq('user_id',id);
 if(r.error)return T('Gagal: '+r.error.message);T(t?'Pengajuan dikirim, menunggu admin':'Pengajuan dibatalkan')};
})();
