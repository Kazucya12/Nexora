// ChatHub fitur3 — Chat: balas (swipe), teruskan, sematkan, pilih beberapa pesan.
// Akun: sinkronisasi antar tab, perangkat aktif, cadangan terenkripsi + pulihkan, kode pemulihan akun.
// Dimuat paling akhir (setelah fitur2.js). Semua data tetap lokal; antar-perangkat sungguhan butuh server.
(()=>{
'use strict';
let RP=null,SELM=0,SEL=new Set(),PI={},SW=null,swEat=0,FW=[],BKB=null,BKT='',LSY=0,syncT=0,RCA=null;
const LIM=40e6,nm=s=>bersih(String(s==null?'':s)).slice(0,30),fnm=s=>String(s||'berkas').replace(/['"<>\\`$&]/g,'_').slice(0,120);
const hexOk=v=>/^#[0-9a-f]{3,8}$/i.test(v);

// ================= BUBBLE: label diteruskan, sematan, pilihan, quote bisa diketuk =================
const bub0=window.bub;
window.bub=m=>{let h=bub0(m);if(m.sys)return h;
 if(m.rid)h=h.replace('<div class="qt">',`<div class="qt rl" onclick="event.stopPropagation();jumpMsg('${m.rid}')">`);
 if(m.fw&&!m.del)h=h.replace(/^(<div class="b[^>]*>)/,'$1<div class="fwl">↪ Diteruskan</div>');
 if(m.pin&&!m.del)h=h.replace('<small>','<small>📌 ');
 if(SELM&&SEL.has(m.id))h=h.replace('class="b ','class="b selx ');
 return h};
const draw0=window.draw;window.draw=()=>{draw0();pinBar()};
const open0=window.openChat;window.openChat=n=>{quiet();RP=null;open0(n)};
const close0=window.closeChat;window.closeChat=()=>{quiet();RP=null;close0()};
function quiet(){SELM=0;SEL=new Set();const c=$('#chat');if(c){c.classList.remove('selmode');const b=c.querySelector('.selbar');b&&b.remove()}}

// ================= MENU PESAN =================
window.mact=(ev,id)=>{if(SELM)return;if(ev.type=='click'&&ev.target.closest('audio,video,a,button,img'))return;
 const m=fm(id);if(!m||m.sys)return;const ok=!m.del&&!m.sch;
 sheet((m.del?'':`<div class="rxr">${['❤️','👍','😂','😮','😢','🙏'].map(r=>`<button class="rx" aria-label="Reaksi ${r}" onclick="sheetX();rx('${id}','${r}')">${r}</button>`).join('')}</div>`)+
 (m.sch?sr('⏰','Kirim sekarang','',`schNow('${id}')`)+sr('✖','Batalkan jadwal','',`mdel('${id}',1)`):
  (ok?sr('↩️','Balas','',`replyTo('${id}')`)+(m.x?sr('📋','Salin','',`cp('${id}')`):'')+sr('📌',m.pin?'Lepas sematan':'Sematkan','',`pinT('${id}')`)+sr('↪️','Teruskan','',`fwdSheet(['${id}'])`)+sr('⭐',m.fav?'Hapus dari favorit':'Tandai favorit','',`fav('${id}')`)+(m.me&&m.x?sr('✏️','Edit pesan','',`ed('${id}')`):'')+((payFid(m).length||m.img)?sr('📁','Kelola file','',`fopt('${id}')`):'')+sr('☑️','Pilih','',`selOn('${id}')`):'')+
  sr('🗑️','Hapus untuk saya','',`mdel('${id}',1)`)+(m.me&&!m.del?sr('🚫','Hapus untuk semua','',`mdel('${id}',0)`):'')))};

// ================= BALAS =================
function replyTo(id){const m=fm(id);if(!m||m.del||m.sys||m.sch||blk(cur))return;RP={chat:cur,id,q:`<b>${m.me?'Kamu':esc(cur)}</b><br>${lbl(m)}`};rpBar();const i=$('#mi');i&&i.focus()}
function rpBar(){const ch=$('#chat');if(!ch)return;const o=ch.querySelector('.rpb');o&&o.remove();if(!RP||RP.chat!=cur)return;const inp=ch.querySelector('.inp');if(!inp)return;inp.insertAdjacentHTML('beforebegin',`<div class="rpb"><div class="rq">${RP.q}</div><button class="ib" aria-label="Batal membalas" onclick="rpX()">✕</button></div>`)}
function rpX(){RP=null;rpBar()}
function jumpMsg(id){const e=$('#m'+id);if(!e)return T('Pesan asli tidak ditemukan');e.scrollIntoView({block:'center',behavior:'smooth'});e.classList.remove('flash');void e.offsetWidth;e.classList.add('flash')}
const tambah0=window.tambah;
window.tambah=(n,m,label)=>{if(RP&&RP.chat==n&&!m.fw&&!m.q&&!m.sys){m={...m,q:RP.q,rid:RP.id};RP=null;rpBar()}return tambah0(n,m,label)};

// geser ke kanan untuk membalas (sentuh / pena; di desktop pakai menu)
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#ms .b');if(!b||SELM||e.pointerType=='mouse'||e.target.closest('audio,video,input,textarea'))return;SW={b,x:e.clientX,y:e.clientY,dx:0,on:0}},{passive:true});
document.addEventListener('pointermove',e=>{if(!SW)return;const dx=e.clientX-SW.x,dy=e.clientY-SW.y;
 if(!SW.on){if(Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){SW=null;return}if(dx>14&&dx>Math.abs(dy)*1.5)SW.on=1;else return}
 SW.dx=Math.max(0,Math.min(dx,90));SW.b.style.transition='none';SW.b.style.transform=`translateX(${SW.dx}px)`;SW.b.classList.toggle('swr',SW.dx>=60)},{passive:true});
function swEnd(){if(!SW)return;const{b,dx,on}=SW;SW=null;if(!on)return;swEat=Date.now();b.style.transition='transform .18s';b.style.transform='';if(dx>=60){navigator.vibrate&&navigator.vibrate(12);replyTo(b.id.slice(1))}setTimeout(()=>{b.style.transition='';b.classList.remove('swr')},220)}
document.addEventListener('pointerup',swEnd);document.addEventListener('pointercancel',swEnd);
// tangkap klik: abaikan klik setelah geser, dan ubah klik jadi pilih saat mode pilih
document.addEventListener('click',e=>{if(swEat&&Date.now()-swEat<350){swEat=0;e.stopPropagation();e.preventDefault();return}
 if(!SELM)return;const b=e.target.closest&&e.target.closest('#ms .b');if(!b)return;e.stopPropagation();e.preventDefault();toggleSel(b.id.slice(1))},true);
document.addEventListener('keydown',e=>{if(e.key!='Escape')return;if(SELM)selOff();else if(RP)rpX()});

// ================= SEMATKAN =================
const pinned=n=>(M[n]||[]).filter(m=>m.pin&&!m.del&&!m.sch&&!m.sys).sort((a,b)=>b.pin-a.pin);
function pinT(id){const m=fm(id);if(!m)return;let lep=0;if(m.pin){delete m.pin;T('Sematan dilepas')}else{const P=pinned(cur).reverse();while(P.length>=3){delete P.shift().pin;lep=1}m.pin=Date.now();T(lep?'Disematkan · sematan terlama dilepas (maks. 3)':'Pesan disematkan 📌')}save();keep(draw)}
function pinBar(){const ch=$('#chat');if(!ch||!cur||!M[cur])return;const o=ch.querySelector('.pnb');o&&o.remove();const P=pinned(cur),tp=ch.querySelector('.top');if(!P.length||!tp)return;const i=(PI[cur]||0)%P.length;
 tp.insertAdjacentHTML('afterend',`<div class="pnb"><button class="pt" onclick="pinGo()" aria-label="Lihat pesan tersemat"><span>📌</span>${P.length>1?`<span class="pc">${i+1}/${P.length}</span>`:''}<span class="px"><b>Pesan tersemat</b><span>${lbl(P[i])}</span></span></button><button class="ib" aria-label="Daftar pesan tersemat" onclick="pinList()">☰</button></div>`)}
function pinGo(){const P=pinned(cur);if(!P.length)return;const i=(PI[cur]||0)%P.length;jumpMsg(P[i].id);PI[cur]=i+1;pinBar()}
function pinList(){const P=pinned(cur);if(!P.length)return sheetX();sheet('<h3>Pesan tersemat</h3>'+P.map(m=>`<div class="row" style="cursor:default"><button class="m" style="text-align:left" onclick="sheetX();jumpMsg('${m.id}')"><b>${m.me?'Kamu':esc(cur)}</b><span class="mu">${lbl(m)}</span></button><button class="chip on" onclick="pinOff('${m.id}')">Lepas</button></div>`).join(''))}
function pinOff(id){const m=fm(id);if(m)delete m.pin;save();keep(draw);pinList()}

// ================= PILIH BANYAK PESAN =================
function selUI(){const ch=$('#chat');if(!ch)return;let b=ch.querySelector('.selbar');if(!SELM){ch.classList.remove('selmode');b&&b.remove();return}
 ch.classList.add('selmode');if(!b){b=document.createElement('div');b.className='selbar';ch.insertBefore(b,ch.querySelector('.top')||ch.firstChild)}
 b.innerHTML=`<button class="ib" aria-label="Batal pilih" onclick="selOff()">✕</button><b>${SEL.size} dipilih</b><button class="ib" aria-label="Teruskan" onclick="selFwd()">↪️</button><button class="ib" aria-label="Salin" onclick="selCopy()">📋</button><button class="ib" aria-label="Favorit" onclick="selFav()">⭐</button><button class="ib" aria-label="Hapus" onclick="selDel()">🗑️</button>`}
function selOn(id){SELM=1;SEL=new Set([id]);selUI();keep(draw)}
function selOff(){SELM=0;SEL=new Set();selUI();keep(draw)}
function toggleSel(id){SEL.has(id)?SEL.delete(id):SEL.add(id);SEL.size?(selUI(),keep(draw)):selOff()}
const selL=()=>(M[cur]||[]).filter(m=>SEL.has(m.id));
function selFwd(){const ids=selL().filter(m=>!m.del&&!m.sch&&!m.sys).map(m=>m.id);if(!ids.length)return T('Tidak ada pesan yang bisa diteruskan');fwdSheet(ids)}
function selCopy(){const t=selL().filter(m=>m.x&&!m.del).map(m=>m.x.replace(/&lt;/g,'<')).join('\n');if(!t)return T('Tidak ada teks untuk disalin');navigator.clipboard&&navigator.clipboard.writeText(t).then(()=>{T('Disalin');selOff()},()=>T('Gagal menyalin'))}
function selFav(){const L=selL().filter(m=>!m.del),on=!L.every(m=>m.fav);L.forEach(m=>m.fav=on);save();T(on?'Ditandai favorit ⭐':'Dihapus dari favorit');selOff()}
function selDel(){const L=selL(),all=L.length&&L.every(m=>m.me&&!m.del&&!m.sch);sheet(`<h3>Hapus ${L.length} pesan</h3>`+sr('🗑️','Hapus untuk saya','','selDo(1)')+(all?sr('🚫','Hapus untuk semua','','selDo(0)'):''))}
function selDo(forMe){[...SEL].forEach(id=>mdel(id,forMe));selOff()}

// ================= TERUSKAN =================
function fwdSheet(ids){const L=C.filter(c=>!blk(c.n)&&!(S().hid||[]).includes(c.n));if(!L.length)return T('Belum ada obrolan tujuan');FW=ids;
 sheet('<h3>Teruskan ke…</h3>'+L.map(c=>`<label class="row"><input type="checkbox" class="fwc" value="${c.n}">${av(c.n,40)}<span class="m"><b>${c.n}</b></span></label>`).join('')+'<div class="pad"><button class="btn" onclick="fwdGo()">Teruskan</button></div>')}
async function cloneMsg(m){if(!m||m.del||m.sch||m.sys||m.gone)return null;const o={fw:1};
 if(m.x)o.x=m.x;if(m.img)o.img=m.img;if(m.vn)o.vn=m.vn;if(m.loc)o.loc={...m.loc};if(m.ct)o.ct={...m.ct};
 if(m.vid){const b=await bGet(m.vid);if(!b)return null;o.vid=await bPut(b);o.fm={...m.fm}}
 if(m.file){const b=await bGet(m.file.fid);if(!b)return null;o.file={...m.file,fid:await bPut(b)}}
 return(o.x||o.img||o.vn||o.vid||o.file||o.loc||o.ct)?o:null}
async function fwdGo(){const t=[...document.querySelectorAll('.fwc:checked')].map(e=>e.value);if(!t.length)return T('Pilih tujuan dulu');sheetX();
 const src=FW.map(id=>fm(id)).filter(Boolean);T('Meneruskan…');let n=0,gagal=0;
 for(const c of t){if(blk(c))continue;for(const m of src){const o=await cloneMsg(m);if(!o){gagal++;continue}tambah(c,o,lbl(o));n++}}
 if(SELM)selOff();T(n?`Diteruskan ke ${t.length} obrolan`+(gagal?` · ${gagal} gagal`:''):'Pesan tidak bisa diteruskan')}

// ================= SINKRONISASI ANTAR TAB =================
addEventListener('storage',e=>{if(guest||!uid)return;const k=dkey();if(e.key==k||e.key==k+':x'||e.key=='nexora_pers'||e.key=='nexora_tema'){clearTimeout(syncT);syncT=setTimeout(()=>syncNow(1),250)}});
function syncNow(auto){if(guest||!uid)return lock();const d=baca(dkey(),null);if(!d)return auto?0:T('Belum ada data untuk disinkronkan');
 C=d.C||[];M=d.M||{};K=d.K||[];LSY=Date.now();pers();tema();if(cur&&!M[cur])closeChat();
 list();sbar();if(tab==1)p1();if(cur&&$('#ms'))keep(draw);const y=$('#syl');if(y)y.textContent='Terakhir '+hm(LSY);if(!auto)T('Chat disinkronkan')}

// ================= PERANGKAT AKTIF =================
function devPage(){const d=S().dev||[],id=devId();let cu=d.find(x=>x.id==id);if(!cu){cu={id,name:devName(),w:Date.now(),trust:0};d.push(cu);sS({dev:d})}
 const ot=d.filter(x=>x.id!=id);
 hal2('Perangkat aktif',`<div class="sec">Perangkat ini</div><div class="row" style="cursor:default"><span class="ico">📱</span><span class="m"><b>${esc(cu.name)}<span class="bdg">Ini</span></b><span class="mu">Aktif sekarang${cu.trust?' · Tepercaya':''}</span></span><button class="chip ${cu.trust?'on':''}" onclick="trust('${id}')">${cu.trust?'Tepercaya':'Percayai'}</button></div>`+
 (ot.length?'<div class="sec">Perangkat lain</div>'+ot.map(x=>`<div class="row" style="cursor:default"><span class="ico">💻</span><span class="m"><b>${esc(x.name)}</b><span class="mu">Terakhir aktif ${new Date(x.w).toLocaleString('id-ID')}</span></span><button class="chip" onclick="devDel('${x.id}')">Keluarkan</button></div>`).join('')+'<div style="padding:12px 16px"><button class="btn g" onclick="devOut()">Keluarkan semua perangkat lain</button></div>':'<p class="mu" style="padding:8px 16px">Tidak ada perangkat lain yang tercatat.</p>')+
 `<div class="sec">Sinkronisasi chat</div><div class="row" style="cursor:default"><span class="ico">🔄</span><span class="m"><b>Antar tab & jendela</b><span class="mu" id="syl">${LSY?'Terakhir '+hm(LSY):'Aktif otomatis'}</span></span><button class="chip on" onclick="syncNow()">Sinkronkan</button></div>`+
 rw('☁️','Cadangan & pemulihan','Pindahkan chat ke perangkat lain',"sub('bak')")+
 `<div class="dif">Masuk di perangkat baru: buat cadangan di sini, buka ChatHub di perangkat baru, daftar/masuk, lalu pilih Pulihkan dari file. Sinkronisasi otomatis antar perangkat & keluar jarak jauh butuh server.</div>`,'acc')}
function devDel(id){sS({dev:(S().dev||[]).filter(x=>x.id!=id)});sub('dev');T('Perangkat dikeluarkan dari daftar')}

// ================= CADANGAN TERENKRIPSI =================
const b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const kdf=async(pw,salt,it)=>{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
async function bkEnc(o,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),key=await kdf(pw,salt,2e5),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(o)));return JSON.stringify({nexora:2,kdf:'PBKDF2-SHA256',it:2e5,salt:b64(salt),iv:b64(iv),ct:b64(ct)})}
async function bkDec(txt,pw){let j;try{j=JSON.parse(txt)}catch(e){throw new Error('format')}if(j&&j.app=='nexora'&&j.data)return j;if(!j||j.nexora!==2||!j.ct||!j.salt||!j.iv)throw new Error('format');
 try{const key=await kdf(pw,unb64(j.salt),Math.min(+j.it||2e5,1e6)),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(j.iv)},key,unb64(j.ct));return JSON.parse(new TextDecoder().decode(pt))}catch(e){throw new Error('pw')}}
async function bkBuild(withFiles){for(const n in M)M[n].forEach(m=>m.id||(m.id=rid()));const x={...S()};delete x.lk;delete x.dev;delete x.log;delete x.rep;
 const fids=new Set();for(const n in M)M[n].forEach(m=>payFid(m).forEach(f=>fids.add(f)));(x.stories||[]).forEach(s=>{s.fid&&fids.add(s.fid);s.mf&&fids.add(s.mf)});
 const files={};let tot=0,skip=0,cnt=0;if(withFiles)for(const f of fids){const b=await bGet(f);if(!b)continue;if(tot+b.size>LIM){skip++;continue}tot+=b.size;files[f]={t:b.type,d:b64(await b.arrayBuffer())};cnt++}
 return{o:{app:'nexora',v:2,at:Date.now(),data:{C,M,K},x,pers:PR(),tema:baca('nexora_tema',{}),files},skip,n:cnt}}
function bakPage(){const last=S().bkLast;hal2('Cadangan & pemulihan',`<div class="dif">🔒 Isi kata sandi agar file cadangan terenkripsi (AES-256). Tidak ada data yang dikirim ke server.</div>`+
 rw('☁️','Cadangkan sekarang','Chat, kontak, story, file & pengaturan','bkStart()')+rw('♻️','Pulihkan dari file','Pilih file cadangan ChatHub','bkPick()')+tgp('Ingatkan tiap 7 hari','Pengingat muncul saat ChatHub dibuka','bkRem')+
 `<p class="mu" style="padding:8px 16px">${last?'Cadangan terakhir: '+new Date(last).toLocaleString('id-ID'):'Belum pernah dicadangkan.'}</p><p class="mu" style="padding:0 16px 16px">Cadangan cloud otomatis butuh server (Firebase/Supabase). Sementara itu, simpan file cadangan ke Google Drive/iCloud lewat tombol Bagikan.</p>`,'obr')}
const needCrypto=()=>!(window.crypto&&crypto.subtle)&&(T('Enkripsi butuh HTTPS. Buka lewat alamat https://'),1);
function bkStart(){if(lock()||needCrypto())return;sheet(`<h3>Buat cadangan</h3><p class="mu">Kata sandi boleh dikosongkan. Tanpa sandi, siapa pun yang memegang file ini bisa membaca chatmu. Kalau diisi lalu lupa, cadangan tidak bisa dibuka.</p><div class="pad" style="gap:8px"><input class="fld" id="bk1" type="password" placeholder="Kata sandi (opsional, min. 6)" autocomplete="new-password"><input class="fld" id="bk2" type="password" placeholder="Ulangi kata sandi" autocomplete="new-password"><label class="chk" style="padding:4px 0"><input type="checkbox" id="bkf" checked> Sertakan file, foto & video (maks. 40 MB)</label><button class="btn" id="bkg" onclick="bkRun()">Buat cadangan</button></div>`)}
async function bkRun(){const p=$('#bk1').value;if(p&&p.length<6)return T('Kata sandi minimal 6 karakter');if(p!=$('#bk2').value)return T('Ulangan kata sandi tidak sama');const g=$('#bkg');g.disabled=true;g.textContent='Membuat cadangan…';
 try{const{o,skip,n}=await bkBuild($('#bkf').checked),txt=p?await bkEnc(o,p):JSON.stringify(o),name='nexora-cadangan-'+new Date().toISOString().slice(0,10)+'.json';BKB={blob:new Blob([txt],{type:'application/json'}),name};
  sheet(`<h3>Cadangan siap ✅</h3><div class="dif">${fmtS(BKB.blob.size)} · ${n} file${skip?` · ${skip} file dilewati (melebihi 40 MB)`:''}<br>${esc(name)}</div><div class="pad" style="gap:8px"><button class="btn" onclick="bkShare()">☁️ Bagikan / simpan ke Drive</button><button class="btn g" onclick="bkDl()">⬇️ Unduh ke perangkat</button></div>`)}
 catch(e){sheetX();T('Gagal membuat cadangan'+(e&&e.name=='QuotaExceededError'?': memori penuh':''))}}
const bkDone=()=>{sS({bkLast:Date.now()});T('Cadangan disimpan')};
function bkDl(){if(!BKB)return;const a=document.createElement('a');a.href=URL.createObjectURL(BKB.blob);a.download=BKB.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);bkDone()}
function bkShare(){if(!BKB)return;const f=new File([BKB.blob],BKB.name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'Cadangan ChatHub'}).then(bkDone).catch(()=>{});else{T('Berbagi tidak didukung, file diunduh');bkDl()}}
function bkPick(){if(lock()||needCrypto())return;const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>150e6)return T('File terlalu besar');BKT=await f.text();
 sheet(`<h3>Pulihkan cadangan</h3><p class="mu">${esc(f.name.replace(/[&"']/g,''))}</p><div class="pad" style="gap:8px"><input class="fld" id="bkp" type="password" placeholder="Kata sandi (kosongkan jika tanpa sandi)" autocomplete="off"><select class="fld" id="bkm" aria-label="Mode pemulihan"><option value="gabung">Gabungkan (tambah yang belum ada)</option><option value="ganti">Ganti semua data di akun ini</option></select><button class="btn" id="bkg" onclick="bkRestore()">Pulihkan</button></div>`)};i.click()}

// --- pembersih data cadangan: file cadangan dianggap tidak tepercaya (isi dirender sebagai HTML) ---
const IMG=/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/,AUD=/^data:audio\/[\w.+-]+(;codecs=[\w.,-]+)?;base64,[A-Za-z0-9+\/=]+$/;
const tmOk=t=>/^\d\d:\d\d$/.test(t)?t:'',sidOk=s=>/^[a-z0-9]{1,41}$/i.test(s)?s:rid(),tx=s=>esc(String(s||'').replace(/&lt;/g,'<')).slice(0,4000),ns=a=>Array.isArray(a)?[...new Set(a.map(nm).filter(Boolean))]:[];
function cleanMsg(m,map){if(!m||typeof m!='object')return null;const o={id:sidOk(String(m.id||'')),t:tmOk(m.t)};if(m.me){o.me=1;o.net=[1,2,3,4].includes(m.net)?m.net:1}if(/^[0-9a-f-]{36}$/i.test(m.gs||''))o.gs=m.gs;if(m.sys){o.sys=1;o.x=tx(m.x);return o}
 if(typeof m.x=='string'){const g=/^<b>(@[a-z0-9_]{3,20}|@anggota)<\/b><br>/.exec(m.x);o.x=g?g[0]+tx(m.x.slice(g[0].length)):tx(m.x)}if(typeof m.q=='string')o.q=m.q.slice(0,300).replace(/<(?!\/?b>|br>)/g,'&lt;');if(typeof m.rid=='string'&&/^[a-z0-9]{1,16}$/i.test(m.rid))o.rid=m.rid;
 if(typeof m.re=='string')o.re=m.re.replace(/[<>&"'`\\$]/g,'').slice(0,4);['fav','ed','del','gone','fw'].forEach(k=>{if(m[k])o[k]=1});if(+m.pin)o.pin=+m.pin;if(+m.sch)o.sch=+m.sch;if(+m.ex)o.ex=+m.ex;
 if(typeof m.img=='string'&&IMG.test(m.img))o.img=m.img;if(typeof m.vn=='string'&&AUD.test(m.vn))o.vn=m.vn;if(typeof m.tr=='string')o.tr=tx(m.tr);
 if(m.vid&&map[m.vid]){o.vid=map[m.vid];o.fm={name:fnm(m.fm&&m.fm.name),size:+(m.fm&&m.fm.size)||0}}
 if(m.file&&typeof m.file=='object'&&map[m.file.fid])o.file={name:fnm(m.file.name),size:+m.file.size||0,type:String(m.file.type||'').replace(/[^\w.+\/-]/g,'').slice(0,80),fid:map[m.file.fid]};
 if(m.loc&&isFinite(+m.loc.lat)&&isFinite(+m.loc.lng))o.loc={lat:+m.loc.lat,lng:+m.loc.lng};if(m.ct&&typeof m.ct=='object'&&nm(m.ct.name))o.ct={name:nm(m.ct.name),phone:String(m.ct.phone||'').replace(/[^\d+]/g,'').slice(0,16)};
 if(window.nxClean)window.nxClean(m,o);
 return(o.x||o.img||o.vn||o.vid||o.file||o.loc||o.ct||o.del||o.sys)?o:null}
function cleanStory(s,map,have){if(!s||!['foto','video','teks'].includes(s.type))return null;const o={id:sidOk(String(s.id||'')),type:s.type,w:+s.w||Date.now(),priv:['all','except','only','me'].includes(s.priv)?s.priv:'all',pl:ns(s.pl),mus:Number.isInteger(s.mus)&&s.mus>=-1&&s.mus<MUS.length?s.mus:-1,hl:s.hl?1:0,bg:BGS.includes(s.bg)?s.bg:BGS[0],text:tx(s.text),cap:tx(s.cap)};
 if(s.type=='foto'){if(!IMG.test(s.d))return null;o.d=s.d}if(s.type=='video'){if(!have.has(map[s.fid]))return null;o.fid=map[s.fid]}if(s.mf&&have.has(map[s.mf]))o.mf=map[s.mf];return o}
function cleanX(x,map,have){x=x&&typeof x=='object'?x:{};const o={};
 o.tg={};if(x.tg&&typeof x.tg=='object')for(const k in x.tg)if(typeof x.tg[k]=='boolean'&&k!='Verifikasi 2 langkah')o.tg[fnm(k)]=x.tg[k];
 o.hid=ns(x.hid);o.blk=ns(x.blk);o.dis={};if(x.dis&&typeof x.dis=='object')for(const k in x.dis)if(nm(k)&&DUR.some(a=>a[1]===+x.dis[k]))o.dis[nm(k)]=+x.dis[k];
 o.cw={};if(x.cw&&typeof x.cw=='object')for(const k in x.cw){const v=x.cw[k];if(nm(k)&&typeof v=='string'&&(hexOk(v)||/^url\(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+\) center\/cover$/.test(v)))o.cw[nm(k)]=v}
 o.ctl={call:['all','contacts','none'].includes((x.ctl||{}).call)?x.ctl.call:'all'};if(typeof x.foto=='string'&&IMG.test(x.foto))o.foto=x.foto;o.trOn=!!x.trOn;o.bkRem=!!x.bkRem;
 if(window.nxCleanX)window.nxCleanX(x,o);
 o.stories=(Array.isArray(x.stories)?x.stories:[]).map(s=>cleanStory(s,map,have)).filter(Boolean);return o}
async function putRaw(id,b){BC.set(id,b);const d=await idb();await new Promise((ok,no)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(b,id);t.oncomplete=ok;t.onerror=no})}
async function bkRestore(){const pw=$('#bkp').value,mode=$('#bkm').value;const g=$('#bkg');g.disabled=true;g.textContent='Memulihkan…';
 try{let d;try{d=await bkDec(BKT,pw)}catch(e){return T(e.message=='pw'?'Kata sandi salah atau file rusak':'Itu bukan file cadangan ChatHub')}
  if(!d||d.app!='nexora'||!d.data||!Array.isArray(d.data.C)||!d.data.M||typeof d.data.M!='object'||!Array.isArray(d.data.K))return T('Isi cadangan tidak valid');
  // peta id file lama -> id file baru milik akun ini
  const map={},addF=f=>{if(typeof f!='string')return;const s=f.slice(f.lastIndexOf(':')+1);if(/^[a-z0-9]{1,24}$/i.test(s))map[f]=uid+':'+s};
  for(const n in d.data.M)(Array.isArray(d.data.M[n])?d.data.M[n]:[]).forEach(m=>{if(m){addF(m.vid);m.file&&addF(m.file.fid)}});((d.x||{}).stories||[]).forEach(s=>{s&&addF(s.fid);s&&addF(s.mf)});
  const have=new Set();for(const old in (d.files||{})){const nid=map[old],f=d.files[old];if(!nid||!f||typeof f.d!='string')continue;await putRaw(nid,new Blob([unb64(f.d)],{type:/^[\w.+-]+\/[\w.+-]+$/.test(f.t||'')?f.t:''}));have.add(nid)}
  // pesan yang filenya tidak ada di cadangan ditandai "dihapus dari perangkat"
  const nC=[],nM={},nK=ns(d.data.K),seen=new Set();
  d.data.C.forEach(c=>{if(!c||typeof c!='object')return;const n=nm(c.n);if(!n||seen.has(n))return;seen.add(n);const o={n,m:tx(c.m).slice(0,120),t:tmOk(c.t),u:Math.max(0,Math.min(999,+c.u||0)),on:c.on?1:0};if(Array.isArray(c.g))o.g=ns(c.g);if(/^[0-9a-f-]{36}$/i.test(c.gid||''))o.gid=c.gid;nC.push(o)});
  for(const k in d.data.M){const n=nm(k);if(!n)continue;if(!seen.has(n)){seen.add(n);nC.push({n,m:'Belum ada pesan',t:'',u:0,on:0})}nM[n]=(Array.isArray(d.data.M[k])?d.data.M[k]:[]).map(m=>{const o=cleanMsg(m,map);if(!o)return null;if(o.vid&&!have.has(o.vid))o.gone=1;if(o.file&&!have.has(o.file.fid))o.gone=1;return o}).filter(Boolean)}
  nC.forEach(c=>{nM[c.n]=nM[c.n]||[]});const nX=cleanX(d.x,map,have);
  if(mode=='ganti'){const lama=new Set();for(const n in M)M[n].forEach(m=>payFid(m).forEach(f=>lama.add(f)));(S().stories||[]).forEach(s=>{s.fid&&lama.add(s.fid);s.mf&&lama.add(s.mf)});
   C=nC;M=nM;K=nK;const pakai=new Set();for(const n in M)M[n].forEach(m=>payFid(m).forEach(f=>pakai.add(f)));nX.stories.forEach(s=>{s.fid&&pakai.add(s.fid);s.mf&&pakai.add(s.mf)});lama.forEach(f=>{if(!pakai.has(f))bDel(f)});
   sS(nX);const p=d.pers||{};pers({bs:['bulat','kotak','kapsul','lancip'].includes(p.bs)?p.bs:'bulat',fs:Math.max(13,Math.min(20,+p.fs||15)),bme:BMC.includes(p.bme)?p.bme:'',bot:BOC.includes(p.bot)?p.bot:'',wpi:typeof p.wpi=='string'&&IMG.test(p.wpi)?p.wpi:''});
   const t=d.tema||{};tema({t:['dark','light','system'].includes(t.t)?t.t:'dark',...(hexOk(t.ac)?{ac:t.ac}:{}),...(hexOk(t.wp)?{wp:t.wp}:{})})}
  else{nK.forEach(k=>{if(!K.includes(k))K.push(k)});nC.forEach(c=>{if(!C.some(x=>x.n==c.n))C.push(c)});
   for(const n in nM){M[n]=M[n]||[];const ada=new Set(M[n].map(m=>m.id));nM[n].forEach(m=>{if(!ada.has(m.id))M[n].push(m)})}
   const st=S().stories||[];nX.stories.forEach(s=>{if(!st.some(x=>x.id==s.id))st.push(s)});sS({stories:st})}
  save();BKT='';sheetX();quiet();if(cur&&!M[cur])closeChat();render();T('Cadangan dipulihkan ✅');return d}
 catch(e){T('Gagal memulihkan: '+(e&&e.name=='QuotaExceededError'?'memori penuh':'file tidak bisa dibaca'))}
 finally{const g2=$('#bkg');if(g2){g2.disabled=false;g2.textContent='Pulihkan'}}}
window.bkIsi=t=>{BKT=t};
const enter0=window.enter;window.enter=()=>{enter0();setTimeout(bkCheck,2500)};
function bkCheck(){if(guest||!uid)return;const s=S();if(s.bkRem&&Date.now()-(s.bkLast||0)>6048e5)T('Sudah 7 hari belum dicadangkan · Pengaturan › Chat › Cadangan')}

// ================= KODE PEMULIHAN AKUN =================
const RA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',recMake=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>RA[b%32]).join(''),recFmt=c=>c.match(/.{4}/g).join('-'),recNorm=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');
const recInfo=()=>{const a=baca(AK,{})[uid];return a&&a.rec?'Dibuat '+new Date(a.rec.at).toLocaleDateString('id-ID'):'Belum dibuat · disarankan'};
function recSheet(){if(lock()||needCrypto())return;sheet('<h3>Kode pemulihan</h3><p class="mu">Kode 16 karakter untuk mengatur ulang kata sandi jika lupa. Simpan di tempat aman (jangan dikirim lewat chat). Tiap kode hanya bisa dipakai sekali; membuat kode baru membatalkan yang lama.</p><div class="pad" style="gap:8px"><input class="fld" id="rcp" type="password" placeholder="Kata sandi akun" autocomplete="current-password"><button class="btn" onclick="recGen()">Buat kode baru</button></div>')}
async function recGen(){const A=baca(AK,{}),a=A[uid];if(!a||await acak($('#rcp').value,a.salt)!=a.hash)return T('Kata sandi salah');const c=recMake(),salt=String(Math.random()).slice(2);a.rec={salt,hash:await acak(c,salt),at:Date.now()};tulis(AK,A);RCA=null;recShow(c,'Simpan kode ini sekarang. Kode tidak akan ditampilkan lagi.')}
function recShow(c,note){sheet(`<h3>Kode pemulihanmu</h3><div class="rcode" id="rcc">${recFmt(c)}</div><p class="mu">${note}</p><div class="pad" style="gap:8px"><button class="btn g" onclick="navigator.clipboard&&navigator.clipboard.writeText('${c}').then(()=>T('Kode disalin'),()=>T('Gagal menyalin'))">📋 Salin kode</button><button class="btn" onclick="recDone()">Saya sudah menyimpannya</button></div>`)}
function recDone(){sheetX();const f=RCA;RCA=null;f&&f()}
function recLogin(){sheet(`<h3>Pulihkan akun</h3><p class="mu">Masukkan email/No. HP, kode pemulihan, dan kata sandi baru.</p><div class="pad" style="gap:8px"><input class="fld" id="rq1" placeholder="Email atau No. HP" autocomplete="username"><input class="fld" id="rq2" placeholder="Kode pemulihan (XXXX-XXXX-XXXX-XXXX)" autocapitalize="characters" autocomplete="off"><input class="fld" id="rq3" type="password" placeholder="Kata sandi baru (min. 8)" autocomplete="new-password"><input class="fld" id="rq4" type="password" placeholder="Ulangi kata sandi baru" autocomplete="new-password"><button class="btn" onclick="recGo()">Atur ulang sandi</button></div>`);$('#rq1').value=($('#em').value||'').trim()}
async function recGo(){if(needCrypto())return;let id=$('#rq1').value.trim().toLowerCase();if(/^[\d\s+-]+$/.test(id))id=id.replace(/[\s-]/g,'').replace(/^(\+62|62)/,'0');const code=recNorm($('#rq2').value),p=$('#rq3').value,Z=baca('nexora_rec',{});
 if(Z.until&&Date.now()<Z.until)return T('Terlalu banyak percobaan. Coba lagi '+Math.ceil((Z.until-Date.now())/6e4)+' menit lagi');
 if(p.length<8)return T('Kata sandi baru minimal 8 karakter');if(p!=$('#rq4').value)return T('Ulangan kata sandi tidak sama');
 const A=baca(AK,{}),a=Object.hasOwn(A,id)?A[id]:null;
 if(!a||!a.rec||await acak(code,a.rec.salt)!=a.rec.hash){const n=(Z.n||0)+1;tulis('nexora_rec',n>=5?{n:0,until:Date.now()+3e5}:{n,until:0});return T('Akun atau kode pemulihan salah')}
 const c=recMake(),rs=String(Math.random()).slice(2);a.salt=String(Math.random()).slice(2);a.hash=await acak(p,a.salt);a.rec={salt:rs,hash:await acak(c,rs),at:Date.now()};
 if(!tulis(AK,A))return T('Penyimpanan browser tidak tersedia');tulis('nexora_rec',{n:0,until:0});
 RCA=()=>{mode('in');$('#em').value=id;T('Sandi diganti, silakan masuk')};recShow(c,'Sandi berhasil diganti. Kode lama sudah tidak berlaku, simpan kode baru ini.')}
const mode0=window.mode;window.mode=m=>{mode0(m);const b=$('#rcb');if(b)b.hidden=m!='in'};
$('#rm').insertAdjacentHTML('afterend','<button type="button" class="mu" id="rcb" hidden onclick="recLogin()">🔑 Pakai kode pemulihan</button>');
// tawarkan kode pemulihan sekali setelah daftar akun baru
const sel0=window.selesai;window.selesai=()=>{const baru=md=='up';sel0();if(baru)setTimeout(()=>{if(uid&&!guest&&!(baca(AK,{})[uid]||{}).rec)T('Buat kode pemulihan di Pengaturan › Akun')},1500)};

// ================= HALAMAN =================
const sub0=window.sub;
window.sub=k=>{if(k=='dev'){if(lock())return;return devPage()}if(k=='bak'){if(lock())return;return bakPage()}
 sub0(k);const s=$('#sub');if(!s.classList.contains('on'))return;const bd=s.querySelector('.body');if(!bd)return;
 if(k=='acc')bd.insertAdjacentHTML('afterbegin','<div class="sec">Pemulihan</div>'+rw('🛟','Kode pemulihan',recInfo(),'recSheet()')+rw('☁️','Cadangan & pemulihan chat','Terenkripsi · simpan ke Drive',"sub('bak')"));
 if(k=='obr')bd.insertAdjacentHTML('afterbegin',rw('☁️','Cadangan & pemulihan','Cadangan terenkripsi + pulihkan',"sub('bak')"))};

// ekspor fungsi untuk onclick="..." di HTML
Object.assign(window,{replyTo,rpX,jumpMsg,pinT,pinGo,pinList,pinOff,selOn,selOff,selFwd,selCopy,selFav,selDel,selDo,fwdSheet,fwdGo,syncNow,devDel,bkStart,bkRun,bkDl,bkShare,bkPick,bkRestore,recSheet,recGen,recLogin,recGo,recDone});
})();

// ================= PERANGKAT BARU: pulihkan dari file cadangan, atau mulai kosong =================
(()=>{
let cek=false,box=null;
const O=()=>S().ol||{},tandai=o=>sS({ol:{...O(),...o,siap:1}});
const GL=()=>'nx-glast-'+uid;
// dipanggil sebelum menarik pesan dari server; false = tahan dulu
window.nxSiap=()=>{
 if(O().siap){tutup();ikut();return true}
 // perangkat lama (sudah punya riwayat) tidak ditanya
 if(O().last||+localStorage.getItem(GL())||Object.keys(M).some(n=>(n[0]=='@'||(C.find(c=>c.n==n)||{}).gid)&&M[n].length)){tandai();return true}
 periksa();return false};
// kontak yang diikuti otomatis masuk daftar chat (sekali per kontak, jadi chat yang dihapus tidak muncul lagi)
let ikutT=0;
async function ikut(){
 if(Date.now()-ikutT<60000||!window.NXO||!NXO.sb()||!NXO.mine())return;ikutT=Date.now();
 const sb=NXO.sb(),siapa=uid,a=await sb.from('follows').select('following').eq('follower',NXO.mine().id);
 const sudah=O().ikut||[],baru=(a.data||[]).map(x=>x.following).filter(i=>!sudah.includes(i));
 if(!baru.length)return;
 const p=await sb.from('profiles').select('id,username').in('id',baru);
 if(siapa!=uid||!p.data)return;
 const hid=S().hid||[];
 p.data.forEach(x=>{if(x.username&&!hid.includes('@'+x.username))NXO.contact(x.username,x.id)});
 sS({ol:{...O(),ikut:[...sudah,...p.data.map(x=>x.id)]}});save();render()}
// id pesan server terbaru (opsional: sampai waktu tertentu)
async function batas(tabel,sampai){const sb=NXO.sb();let q=sb.from(tabel).select('id');if(sampai)q=q.lte('created_at',new Date(sampai).toISOString());
 const{data,error}=await q.order('id',{ascending:false}).limit(1);return{id:data&&data[0]?data[0].id:0,error}}
const tutup=()=>{if(box){box.remove();box=null}};
async function periksa(){
 if(cek||box||!window.NXO||!NXO.sb()||!NXO.mine())return;cek=true;const siapa=uid;
 try{const a=await batas('messages'),b=await batas('group_messages');
  if(siapa!=uid||a.error)return;
  if(!a.id&&!b.id){tandai();return}
  tanya()}finally{cek=false}}
function tanya(){
 box=document.createElement('div');box.id='nxbaru';
 box.innerHTML=`<div><h3>Kembalikan chat lama?</h3><p class="mu">Pilih file cadangan ChatHub. Isi kata sandi hanya jika file-nya diberi sandi. Kalau tidak punya, mulai dengan chat kosong.</p>
  <input class="fld" id="nxf" type="file" accept=".json,application/json" aria-label="File cadangan">
  <input class="fld" id="bkp" type="password" placeholder="Kata sandi (kosongkan jika tanpa sandi)" autocomplete="off">
  <input id="bkm" type="hidden" value="gabung">
  <button class="btn" id="bkg">Pulihkan chat</button><button class="btn g" id="nxk">Mulai kosong</button></div>`;
 document.body.appendChild(box);
 box.querySelector('#bkg').onclick=pulih;box.querySelector('#nxk').onclick=kosong}
async function kosong(){
 const a=await batas('messages'),b=await batas('group_messages');
 if(a.error)return T('Server belum bisa dihubungi, coba lagi');
 localStorage.setItem(GL(),b.id);tandai({last:a.id});tutup();save();T('Mulai dengan chat kosong')}
async function pulih(){
 const f=box.querySelector('#nxf').files[0];if(!f)return T('Pilih file cadangan dulu');
 if(f.size>150e6)return T('File terlalu besar');
 bkIsi(await f.text());const d=await bkRestore();if(!d)return;
 // pesan yang masuk setelah cadangan dibuat tetap diambil dari server
 const a=await batas('messages',+d.at||Date.now()),b=await batas('group_messages',+d.at||Date.now());
 if(a.error)return T('Server belum bisa dihubungi, ketuk Pulihkan lagi');
 // sambungkan lagi kontak online supaya bisa langsung dibalas
 const u=Object.keys(M).filter(n=>/^@[a-z0-9_]{3,20}$/.test(n)).map(n=>n.slice(1));
 if(u.length){const{data}=await NXO.sb().from('profiles').select('id,username').in('username',u);(data||[]).forEach(p=>NXO.contact(p.username,p.id))}
 localStorage.setItem(GL(),b.id);tandai({last:a.id});tutup();save();render();NXO.retry()}
const css=document.createElement('style');
css.textContent='#nxbaru{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--bg);color:var(--tx)}#nxbaru>div{width:100%;max-width:340px;display:flex;flex-direction:column;gap:10px}#toast{z-index:100!important}';
document.head.appendChild(css);
})();
