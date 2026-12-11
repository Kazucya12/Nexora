// NEXORA fitur6 — Terjemahan otomatis, berbagi layar & balik kamera, polling, pesan terjadwal lanjutan (kalender, ulang, kelola), pengingat pesan.
// Dimuat paling akhir. Data tetap lokal. Terjemahan memakai Translator bawaan Chrome (bila ada) atau MyMemory (butuh internet).
(()=>{
'use strict';
const PH='\u2060\u2060\u2060',BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],
 fD=t=>new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),
 plain=s=>String(s||'').replace(/&lt;/g,'<'),
 fnd=id=>{for(const n in M){const m=M[n].find(x=>x.id==id);if(m)return[n,m]}return[]},
 cap=m=>m.cap||m.gm||m.stk||m.poll,
 lab=m=>m.x?m.x.slice(0,80):m.poll?'📊 '+esc(m.poll.q):m.img?'📷 Foto':m.vn?'🎤 Pesan suara':m.vid?'🎬 Video':m.file?'📎 '+m.file.name:'Pesan',
 after=(m,f)=>{save();if(cur==m)keep(draw);list();f&&f()},
 pg=t=>($('#sub h3')||{}).textContent==t,PT='Terjadwal & Pengingat';

// ============ 1. TERJEMAHAN ============
const LG=[['id','Indonesia'],['en','Inggris'],['jv','Jawa'],['ms','Melayu'],['ja','Jepang'],['ko','Korea'],['zh-CN','Mandarin'],['ar','Arab'],['es','Spanyol'],['fr','Prancis'],['de','Jerman'],['ru','Rusia']],
 nmL=c=>(LG.find(l=>l[0]==c)||[0,c])[1],TR=()=>{const t=S().trx||{};return{to:t.to||'id',a:t.a||{}}},setTR=o=>sS({trx:{...TR(),...o}}),TP=new Set();
function det(t){if(/[\u3040-\u30ff]/.test(t))return'ja';if(/[\uac00-\ud7af]/.test(t))return'ko';if(/[\u4e00-\u9fff]/.test(t))return'zh-CN';if(/[\u0600-\u06ff]/.test(t))return'ar';if(/[\u0400-\u04ff]/.test(t))return'ru';
 const w=t.toLowerCase().match(/[a-z]+/g)||[],c=s=>w.filter(x=>s.includes(' '+x+' ')).length,i=c(' yang dan di ini itu aku kamu tidak nggak gak ya dengan untuk apa saya mau bisa sudah lagi aja dong sih nih '),e=c(' the is are you and to of that it this i what have for with was not be ');return i>e?'id':e>i?'en':''}
async function xl(t,to){t=t.slice(0,450);const f=det(t);if(f==to)return null;
 if(window.Translator&&f){try{const o={sourceLanguage:f.slice(0,2),targetLanguage:to.slice(0,2)};if(await Translator.availability(o)=='available'){const r=await Translator.create(o);return{t:await r.translate(t),f}}}catch(e){}}
 const j=await(await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(t)+'&langpair='+(f||'Autodetect')+'|'+to)).json(),x=j&&j.responseData&&j.responseData.translatedText;
 if(!x||(j.responseStatus&&j.responseStatus!=200))throw 0;if(x.trim().toLowerCase()==t.trim().toLowerCase())return null;return{t:x,f:f||'auto'}}
function trDo(n,m,to,auto){TP.add(m.id);xl(plain(m.x),to).then(r=>{m.tl=r?{to,t:r.t,f:r.f}:{to,same:1};if(!auto&&!r)T('Pesan sudah dalam bahasa '+nmL(to))}).catch(()=>{m.tl={to,err:1};if(!auto)T('Gagal menerjemahkan (cek internet)')}).finally(()=>{TP.delete(m.id);after(n)})}
function trT(id){const m=fm(id);if(!m||!m.x)return;const to=TR().to;if(m.tl&&m.tl.t&&m.tl.to==to){m.tl.h=!m.tl.h;return after(cur)}T('Menerjemahkan…');trDo(cur,m,to)}
function trRun(){const s=TR();if(!cur||!s.a[cur]||!M[cur])return;M[cur].forEach(m=>{if(!m.me&&m.x&&!m.del&&!m.sys&&!m.sch&&!cap(m)&&!(m.tl&&m.tl.to==s.to)&&!TP.has(m.id))trDo(cur,m,s.to,1)})}
function trSheet(){const s=TR();sheet(`<h3>🌐 Terjemahan otomatis</h3><p class="mu" style="padding:0 16px">Pesan masuk yang bukan ${nmL(s.to)} diterjemahkan otomatis di chat ini.</p><div class="row" style="cursor:default"><span class="m"><b>Aktif di chat ini</b></span><button class="tg ${s.a[cur]?'on':''}" role="switch" aria-checked="${!!s.a[cur]}" aria-label="Terjemahan otomatis" onclick="trAuto(this)"></button></div><div class="sec">Terjemahkan ke</div><div class="tlc">${LG.map(l=>`<button class="chip${l[0]==s.to?' on':''}" onclick="trTo('${l[0]}')">${l[1]}</button>`).join('')}</div>`)}
function trAuto(b){b.classList.toggle('on');b.setAttribute('aria-checked',b.classList.contains('on'));const s=TR();s.a={...s.a,[cur]:b.classList.contains('on')?1:0};setTR(s);draw()}
function trTo(c){setTR({to:c});trSheet();draw()}

// ============ 2. BAGIKAN LAYAR & BALIK KAMERA ============
async function csh(){if(!CL)return;if(CL.sh)return csx();if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia)return T('Berbagi layar tidak didukung di perangkat/browser ini');
 try{CL.sh=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});CL.sh.getVideoTracks()[0].onended=csx;ui();T('Layar dibagikan')}catch(e){T('Berbagi layar dibatalkan')}}
function csx(){if(!CL||!CL.sh)return;CL.sh.getTracks().forEach(t=>t.stop());CL.sh=null;ui();T('Berbagi layar dihentikan')}
async function cflip(){if(!CL||!CL.s)return T('Kamera belum aktif');try{CL.fm=CL.fm=='environment'?'user':'environment';const n=(await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:CL.fm}}})).getVideoTracks()[0];CL.s.getVideoTracks().forEach(t=>{t.stop();CL.s.removeTrack(t)});n.enabled=CL.cam;CL.s.addTrack(n);const v=$('#cv');if(v)v.srcObject=CL.s}catch(e){T('Tidak bisa membalik kamera')}}
const ui0=window.ui;window.ui=()=>{ui0();const cc=document.querySelector('#call .cc');if(!cc||CL.st=='in')return;
 cc.lastElementChild.insertAdjacentHTML('beforebegin',`<button class="cb${CL.sh?' off':''}" aria-label="Bagikan layar" onclick="csh()">🖥️</button>${CL.type=='video'?'<button class="cb" aria-label="Balik kamera" onclick="cflip()">🔄</button>':''}`);
 if(CL.sh){const g=$('#call .cg');g.insertAdjacentHTML('beforebegin','<div class="cshare"><video id="csv" muted playsinline autoplay></video><span>🖥️ Kamu membagikan layar · <button onclick="csx()">Berhenti</button></span></div>');$('#csv').srcObject=CL.sh}};
const ec0=window.endCall;window.endCall=()=>{CL&&CL.sh&&CL.sh.getTracks().forEach(t=>t.stop());ec0()};

// ============ KALENDER (dipakai jadwal & pengingat) ============
let CAL=null;
function calOpen(o){const d=new Date(o.at||Date.now()+6e5);CAL={o,y:d.getFullYear(),mo:d.getMonth(),d:d.getDate(),tm:hm(+d),rep:o.rep||''};calR()}
function calR(){const c=CAL,f=new Date(c.y,c.mo,1),dim=new Date(c.y,c.mo+1,0).getDate(),td=new Date();td.setHours(0,0,0,0);let g='<i></i>'.repeat(f.getDay());
 for(let d=1;d<=dim;d++){const dt=+new Date(c.y,c.mo,d);g+=`<button class="cd${d==c.d?' on':''}${dt==+td?' td':''}"${dt<+td?' disabled':''} onclick="calD(${d})">${d}</button>`}
 sheet(`<h3>${c.o.title}</h3>${c.o.x?`<p class="mu" style="padding:0 16px">${c.o.x}</p>`:''}<div class="cal"><div class="ch"><button class="ib" aria-label="Bulan lalu" onclick="calM(-1)">‹</button><b>${BLN[c.mo]} ${c.y}</b><button class="ib" aria-label="Bulan depan" onclick="calM(1)">›</button></div><div class="cw">${['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cgd">${g}</div></div><div class="pad" style="gap:8px;flex:none"><input class="fld" type="time" id="ctm" aria-label="Jam" value="${c.tm}">${c.o.noRep?'':`<div class="tlc" style="padding:0">${[['','Sekali'],['d','Harian'],['w','Mingguan'],['m','Bulanan']].map(r=>`<button class="chip${c.rep==r[0]?' on':''}" onclick="calRep('${r[0]}')">${r[1]}</button>`).join('')}</div>`}<button class="btn" onclick="calOk()">${c.o.btn||'Simpan'}</button></div>`)}
const rdT=()=>{const t=$('#ctm');if(t&&t.value)CAL.tm=t.value};
function calM(k){rdT();const d=new Date(CAL.y,CAL.mo+k,1);CAL.y=d.getFullYear();CAL.mo=d.getMonth();CAL.d=Math.min(CAL.d,new Date(CAL.y,CAL.mo+1,0).getDate());calR()}
function calD(d){rdT();CAL.d=d;calR()}function calRep(r){rdT();CAL.rep=r;calR()}
function calOk(){rdT();const[h,mi]=CAL.tm.split(':'),at=+new Date(CAL.y,CAL.mo,CAL.d,+h,+mi);if(at<=Date.now()+5e3)return T('Pilih waktu di masa depan');const c=CAL;sheetX();c.o.ok(at,c.rep)}

// ============ 3. POLLING ============
const ph=m=>{const p=m.poll,tot=p.o.reduce((a,o)=>a+o.v.length,0),vt=new Set(p.o.flatMap(o=>o.v)).size,den=p.mc?vt:tot;
 return`<div class="poll"><b>📊 ${esc(p.q)}</b><span class="mu">${p.cl?'🔒 Ditutup':p.mc?'Pilih lebih dari satu':'Pilih satu'}</span>${p.o.map((o,i)=>{const on=o.v.includes('me');return`<button class="po${on?' on':''}" onclick="pv('${m.id}',${i})"><i style="width:${den?Math.round(o.v.length/den*100):0}%"></i><span>${on?'✔ ':''}${esc(o.t)}</span><em>${o.v.length}</em></button>`}).join('')}<button class="pl" onclick="pwho('${m.id}')">${vt} pemilih · Lihat suara</button>${p.sim?'<span class="mu">Suara kontak: simulasi demo</span>':''}</div>`};
function pollNew(){sheet(`<h3>📊 Buat polling</h3><div class="pad" style="gap:8px;flex:none"><input class="fld" id="pq" maxlength="120" placeholder="Pertanyaan"><textarea class="fld" id="po" placeholder="Satu pilihan per baris (2–6)"></textarea><div class="row" style="cursor:default;padding:4px 0"><span class="m"><b>Boleh pilih lebih dari satu</b></span><button class="tg" id="pmc" role="switch" aria-checked="false" aria-label="Pilihan ganda" onclick="this.classList.toggle('on');this.setAttribute('aria-checked',this.classList.contains('on'))"></button></div><button class="btn" onclick="pollOk()">Kirim polling</button></div>`)}
function pollOk(){const q=bersih($('#pq').value).slice(0,120),o=[...new Set($('#po').value.split('\n').map(s=>bersih(s).slice(0,60)).filter(Boolean))].slice(0,6);if(!q)return T('Isi pertanyaan dulu');if(o.length<2)return T('Isi minimal 2 pilihan');
 const n=cur,id=rid();sheetX();const gOn=C.some(c=>c.gid&&c.n==n),onl=gOn||!!((window.NXO&&NXO.ids())||{})[n];if(!onl)return T('Polling hanya untuk chat online');tambah(n,{id,poll:{q,o:o.map(t=>({t,v:[]})),mc:$('#pmc').classList.contains('on')?1:0,sim:0}},'📊 '+esc(q));
 if(!onl)((C.find(c=>c.n==n)||{}).g||[n]).forEach(u=>setTimeout(()=>{const m=(M[n]||[]).find(x=>x.id==id);if(!m||!m.poll||m.poll.cl||m.del)return;m.poll.o.forEach(x=>x.v=x.v.filter(y=>y!=u));m.poll.o[Math.floor(Math.random()*m.poll.o.length)].v.push(u);save();if(cur==n)pUp(id)},3e3+Math.random()*7e3))}
function pUp(id){const m=fm(id),e=document.querySelector('#m'+id+' .poll');if(m&&e)e.outerHTML=ph(m)}
function pv(id,i){const m=fm(id);if(!m||!m.poll)return;const p=m.poll;if(p.cl)return T('Polling sudah ditutup');const o=p.o[i],k=o.v.indexOf('me');if(k>=0)o.v.splice(k,1);else{if(!p.mc)p.o.forEach(x=>x.v=x.v.filter(y=>y!='me'));o.v.push('me')}save();pUp(id)}
function pwho(id){const m=fm(id);if(!m||!m.poll)return;sheet(`<h3>${esc(m.poll.q)}</h3>`+m.poll.o.map(o=>`<div class="row" style="cursor:default"><span class="m"><b>${esc(o.t)} · ${o.v.length}</b><span class="mu">${o.v.map(x=>x=='me'?'Kamu':esc(x)).join(', ')||'Belum ada suara'}</span></span></div>`).join('')+(m.me&&!m.poll.cl?`<div class="pad" style="flex:none"><button class="btn g" onclick="pClose('${id}')">🔒 Tutup polling</button></div>`:''))}
function pClose(id){const m=fm(id);if(m&&m.poll)m.poll.cl=1;sheetX();save();pUp(id)}

// ============ 4. PESAN TERJADWAL LANJUTAN ============
const nextAt=(at,r)=>{const d=new Date(at);do{r=='d'?d.setDate(d.getDate()+1):r=='w'?d.setDate(d.getDate()+7):d.setMonth(d.getMonth()+1)}while(+d<=Date.now());return+d},
 RL={d:'Harian',w:'Mingguan',m:'Bulanan'};
window.schSheet=()=>{const v=$('#mi').value.trim();if(!v)return T('Ketik pesan dulu, lalu jadwalkan');const n=cur;
 calOpen({title:'⏰ Jadwalkan pesan',x:esc(v).slice(0,60),btn:'Jadwalkan',ok:(at,rep)=>{$('#mi').value='';tambah(n,{x:esc(v),sch:at,at,...(rep?{rep}:{})},esc(v));T('Dijadwalkan '+fD(at)+(rep?' · '+RL[rep]:''))}})};
function schPage(){const L=[];for(const n in M)for(const m of M[n]){if(m.sch)L.push({n,m,k:'s',at:m.sch});if(m.rm)L.push({n,m,k:'r',at:m.rm})}L.sort((a,b)=>a.at-b.at);
 const sec=(t,k)=>{const l=L.filter(x=>x.k==k);return`<div class="sec">${t} (${l.length})</div>`+(l.map(x=>`<button class="row" onclick="${k=='s'?'schAct':'rmAct'}('${x.m.id}')"><span class="ico">${k=='s'?'⏰':'🔔'}</span><span class="m"><b>${esc(x.n)} · ${fD(x.at)}${x.m.rep?' · 🔁 '+RL[x.m.rep]:''}</b><span class="mu">${lab(x.m)}</span></span>›</button>`).join('')||'<p class="mu" style="padding:4px 16px 12px">Belum ada.</p>')};
 hal2(PT,sec('Pesan terjadwal','s')+sec('Pengingat pesan','r'))}
const re=()=>{if(pg(PT))schPage()};
function schAct(id){const[n,m]=fnd(id);if(!m)return;sheet(`<h3>⏰ ${esc(n)} · ${fD(m.sch)}</h3><p class="mu" style="padding:0 16px">${lab(m)}</p>`+sr('✏️','Edit teks','',`schEd('${id}')`)+sr('🕒','Ubah waktu & pengulangan','',`schRe('${id}')`)+sr('📤','Kirim sekarang','',`schGo('${id}')`)+sr('✖','Batalkan jadwal','',`schX('${id}')`))}
function schEd(id){const[,m]=fnd(id);if(!m)return;sheet(`<h3>Edit pesan terjadwal</h3><div class="pad" style="gap:8px;flex:none"><textarea class="fld" id="edt" maxlength="2000"></textarea><button class="btn" onclick="schEdOk('${id}')">Simpan</button></div>`);$('#edt').value=plain(m.x)}
function schEdOk(id){const v=$('#edt').value.trim(),[n,m]=fnd(id);if(!v)return T('Pesan tidak boleh kosong');m.x=esc(v);sheetX();after(n,re)}
function schRe(id){const[n,m]=fnd(id);if(!m)return;calOpen({title:'🕒 Ubah jadwal',at:m.sch,rep:m.rep,x:lab(m),ok:(at,rep)=>{m.sch=m.at=at;rep?m.rep=rep:delete m.rep;after(n,re);T('Jadwal diubah · '+fD(at))}})}
function schGo(id){const[n,m]=fnd(id);if(!m)return;m.sch=Date.now()-1;sheetX();save();T('Terkirim sebentar lagi');setTimeout(re,1500)}
function schX(id){const[n,m]=fnd(id);if(!m)return;M[n]=M[n].filter(x=>x!==m);fixP(n);sheetX();after(n,re)}

// ============ 5. PENGINGAT PESAN ============
function rmSheet(id){sheet('<h3>🔔 Ingatkan saya</h3>'+[['10 menit lagi',6e5],['1 jam lagi',36e5],['3 jam lagi',108e5]].map(a=>sr('⏱️',a[0],'',`rmSet('${id}',Date.now()+${a[1]})`)).join('')+sr('🌅','Besok pagi 08:00','',`rmSet('${id}',-1)`)+sr('📅','Pilih tanggal & waktu','',`rmCal('${id}')`))}
function rmCal(id){calOpen({title:'🔔 Pengingat',noRep:1,btn:'Atur pengingat',ok:at=>rmSet(id,at)})}
function rmSet(id,at){const m=fm(id)||fnd(id)[1];if(!m)return;if(at<0){const d=new Date();d.setDate(d.getDate()+1);d.setHours(8,0,0,0);at=+d}m.rm=at;try{window.Notification&&Notification.permission=='default'&&Notification.requestPermission()}catch(e){}after(cur,re);T('Pengingat diatur · '+fD(at))}
function rmOff(id){const[n,m]=fnd(id);if(!m)return;delete m.rm;after(n,re);T('Pengingat dibatalkan')}
function rmAct(id){const[n,m]=fnd(id);if(!m)return;sheet(`<h3>🔔 ${esc(n)} · ${fD(m.rm)}</h3><p class="mu" style="padding:0 16px">${lab(m)}</p>`+sr('💬','Buka pesan','',`rmGo('${id}')`)+sr('🕒','Ubah waktu','',`rmCal('${id}')`)+sr('🔕','Hapus pengingat','',`rmOff('${id}')`))}
function rmGo(id){const[n]=fnd(id);if(!n)return;$('#sub').classList.remove('on');openChat(n);setTimeout(()=>window.jumpMsg&&jumpMsg(id),350)}
function rmSnz(id,b){const[n,m]=fnd(id);if(m){m.rm=Date.now()+6e5;save();T('Ditunda 10 menit')}b.closest('.rmc').remove()}
function fire(n,m){delete m.rm;let w=$('#rmw');if(!w){w=document.createElement('div');w.id='rmw';$('#app').appendChild(w)}
 w.insertAdjacentHTML('beforeend',`<div class="rmc"><b>🔔 Pengingat · ${esc(n)}</b><p>${lab(m)}</p><div><button onclick="this.closest('.rmc').remove();rmGo('${m.id}')">Buka</button><button onclick="rmSnz('${m.id}',this)">Tunda 10 mnt</button><button onclick="this.closest('.rmc').remove()">Selesai</button></div></div>`);
 try{navigator.vibrate&&navigator.vibrate([200,100,200]);window.Notification&&Notification.permission=='granted'&&new Notification('NEXORA · '+n,{body:plain(lab(m)).replace(/<[^>]*>/g,'')})}catch(e){}}

// pengecek per detik: spawn ulang pesan berulang + pengingat jatuh tempo
setInterval(()=>{if(!guest&&!uid)return;const t=Date.now();let ch=0;
 for(const n in M)for(const m of [...M[n]]){
  if(m.rep&&!m.sch){const nx=nextAt(m.at||t,m.rep);M[n].push({me:1,x:m.x,t:now(),id:rid(),sch:nx,at:nx,rep:m.rep});delete m.rep;delete m.at;m.rp=1;ch=1}
  if(m.rm&&m.rm<=t){fire(n,m);ch=1}}
 if(ch){save();if(cur&&M[cur])keep(draw);list();re()}},1000);

// ============ KAIT KE UI YANG ADA ============
const bub0=window.bub;
window.bub=m=>{if(!m||m.sys||m.del)return bub0(m);let h=m.poll?bub0({...m,poll:0,x:(m.gn||'')+PH}).replace(PH,()=>ph(m)):bub0(m);
 if(m.tl&&m.tl.t&&!m.tl.h&&!cap(m))h=h.replace('<small>',()=>`<div class="tlb">🌐 ${m.tl.f&&m.tl.f!='auto'?nmL(m.tl.f)+' → ':''}${nmL(m.tl.to)}<br>${esc(m.tl.t)}</div><small>`);
 if(m.rm)h=h.replace('<small>','<small>🔔 ');if(m.sch&&m.rep)h=h.replace('<small>','<small>🔁 ');return h};
const dr0=window.draw;window.draw=()=>{dr0();trRun()};
const mact0=window.mact;
window.mact=(ev,id)=>{mact0(ev,id);const b=$('#sheet.on .sbox'),m=fm(id);if(!b||!m||m.sys||m.del)return;let r='';
 if(m.sch)r=sr('🛠️','Edit / ubah jadwal','',`schAct('${id}')`);
 else{if(m.x&&!cap(m))r+=sr('🌐',m.tl&&m.tl.t&&!m.tl.h?'Sembunyikan terjemahan':'Terjemahkan','',`trT('${id}')`);r+=m.rm?sr('🔕','Batalkan pengingat · '+fD(m.rm),'',`rmOff('${id}')`):sr('🔔','Ingatkan saya','',`rmSheet('${id}')`)}
 const x=b.querySelector('.rxr');x?x.insertAdjacentHTML('afterend',r):b.insertAdjacentHTML('afterbegin',r)};
const att0=window.attSheet;window.attSheet=()=>{att0();const g=$('#sheet .ag2'),onl=!!((window.NXO&&NXO.ids())||{})[cur]||C.some(c=>c.gid&&c.n==cur);onl&&g&&g.insertAdjacentHTML('beforeend','<button onclick="sheetX();pollNew()"><span>📊</span>Polling</button>')};
const cm0=window.cmenu;window.cmenu=()=>{cm0();const r=$('#sheet .sbox .row');r&&r.insertAdjacentHTML('afterend',sr('🌐','Terjemahan otomatis',TR().a[cur]?'Aktif → '+nmL(TR().to):'Mati','trSheet()')+sr('⏰',PT,'Pesan terjadwal & pengingat',"sub('schp')"))};
const sub0=window.sub;window.sub=k=>k=='schp'?schPage():sub0(k);
const rd0=window.render;window.render=()=>{rd0();const c=$('#p3 .card');c&&c.insertAdjacentHTML('afterend',rw('⏰',PT,'Jadwal, pengulangan, pengingat',"sub('schp')"))};
const fp0=window.fixP;window.fixP=n=>{fp0(n);const c=C.find(x=>x.n==n),l=[...(M[n]||[])].reverse().find(m=>!m.sch&&!m.sys);if(c&&l&&l.poll)c.m=(l.me?'Kamu: ':'')+'📊 '+esc(l.poll.q)};

Object.assign(window,{trSheet,trAuto,trTo,trT,csh,csx,cflip,calM,calD,calRep,calOk,pollNew,pollOk,pv,pwho,pClose,schAct,schEd,schEdOk,schRe,schGo,schX,rmSheet,rmCal,rmSet,rmOff,rmAct,rmGo,rmSnz});
})();
