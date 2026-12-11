// ChatHub fitur9 — Info grup, mention @, cari global, centang baca & info pesan, format teks, draf, PWA, pratinjau pesan suara.
// Dimuat setelah fitur8.js. Data lokal.
(()=>{
'use strict';
const D=()=>S().f9||{},sv=o=>sS({f9:{...D(),...o}}),plainT=s=>String(s||'').replace(/&lt;/g,'<'),
 cap=m=>m.cap||m.gm||m.stk||m.poll,hid=n=>(S().hid||[]).includes(n),lk=n=>((S().f8||{}).cl||[]).includes(n),
 rdOn=()=>((S().tg||{})['Tanda baca'])!==false,tm=t=>new Date(t).toTimeString().slice(0,8),
 sys=(n,x)=>{M[n].push({sys:1,id:rid(),x:esc(x),t:now()})},grp=()=>C.find(x=>x.n==cur&&x.g);

// ---------- 1. Info grup ----------
function shrink(d,cb){const i=new Image();i.onload=()=>{const s=160/Math.max(i.width,i.height,160),c=document.createElement('canvas');c.width=i.width*Math.min(1,s);c.height=i.height*Math.min(1,s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.7))};i.src=d}
function ginfo(){const c=grp();if(!c)return;const ad=c.adm||['me'],A=ad.includes('me'),mem=['me',...c.g];
 hal2('Info grup',`<div class="center" style="flex:none;padding:16px">${c.ph?`<img class="gph" alt="Foto grup" src="${c.ph}">`:av(c.n,84)}<h3>${esc(c.n)}</h3><p class="mu">${esc(c.ds||'Belum ada deskripsi')}</p></div>`+(A?rw('✏️','Ubah nama','','gRen()')+rw('📝','Ubah deskripsi','','gDesc()')+rw('📷','Ganti foto','','gPh()')+rw('➕','Tambah anggota','','gAdd()'):'')+rw('🔗','Tautan undangan','Salin / atur ulang','gLink()')+`<div class="sec">${mem.length} anggota</div>`+mem.map(k=>`<button class="row" onclick="gMem('${k}')">${k=='me'?av(me,40):av(k,40)}<span class="m"><b>${k=='me'?'Kamu':esc(k)}</b></span>${ad.includes(k)?'<span class="mu">Admin</span>':''}</button>`).join('')+rw('🚪','Keluar grup','','gLeave()'))}
function gSave(){save();list();ginfo()}
function gRen(){sheet('<h3>Ubah nama grup</h3><div class="pad" style="gap:8px;flex:none"><input class="fld" id="gn2" maxlength="30"><button class="btn" onclick="gRenOk()">Simpan</button></div>');$('#gn2').value=cur}
function gRenOk(){const c=grp(),v=bersih($('#gn2').value);if(!v)return T('Isi nama dulu');if(v!=c.n&&C.some(x=>x.n==v))return T('Nama sudah dipakai');const o=c.n;if(v==o)return sheetX();sys(o,'Nama grup diubah menjadi '+v);c.n=v;M[v]=M[o];delete M[o];sheetX();save();$('#sub').classList.remove('on');openChat(v);list()}
function gDesc(){const c=grp();sheet('<h3>Deskripsi grup</h3><div class="pad" style="gap:8px;flex:none"><textarea class="fld" id="gd2" maxlength="200"></textarea><button class="btn" onclick="gDescOk()">Simpan</button></div>');$('#gd2').value=c.ds||''}
function gDescOk(){const c=grp();c.ds=bersih($('#gd2').value);sheetX();gSave()}
function gPh(){pilihFoto(d=>shrink(d,s=>{const c=grp();c.ph=s;gSave();pasFoto()}))}
function gAdd(){const c=grp(),f=K.filter(k=>!c.g.includes(k)&&!blk(k));sheet('<h3>Tambah anggota</h3>'+(f.map(k=>sr('👤',k,'',`gAddOk('${k}')`)).join('')||'<p class="mu" style="padding:0 16px">Semua kontak sudah masuk.</p>'))}
function gAddOk(k){const c=grp();c.g.push(k);sys(cur,k+' ditambahkan');gSave()}
function gMem(k){const c=grp(),ad=c.adm||['me'];if(!ad.includes('me')||k=='me')return;sheet(`<h3>${esc(k)}</h3>`+sr('👑',ad.includes(k)?'Cabut admin':'Jadikan admin','',`gAdm('${k}')`)+sr('🚫','Keluarkan dari grup','',`gKick('${k}')`))}
function gAdm(k){const c=grp(),ad=c.adm||['me'];c.adm=ad.includes(k)?ad.filter(x=>x!=k):[...ad,k];sys(cur,k+(ad.includes(k)?' bukan admin lagi':' menjadi admin'));sheetX();gSave()}
function gKick(k){const c=grp();c.g=c.g.filter(x=>x!=k);c.adm=(c.adm||['me']).filter(x=>x!=k);sys(cur,k+' dikeluarkan');sheetX();gSave()}
function gLink(){const c=grp();c.inv=c.inv||rid()+rid();save();const u=location.origin+location.pathname+'#join='+c.inv;sheet(`<h3>🔗 Tautan undangan</h3><p class="mu" style="padding:0 16px;word-break:break-all">${esc(u)}</p>`+sr('📋','Salin tautan','',`gCopy('${c.inv}')`)+sr('♻️','Atur ulang tautan','','gReset()')+'<p class="mu" style="padding:8px 16px">Bergabung lewat tautan butuh server; saat ini hanya tersimpan lokal.</p>')}
function gCopy(i){navigator.clipboard&&navigator.clipboard.writeText(location.origin+location.pathname+'#join='+i).then(()=>T('Tautan disalin'),()=>T('Gagal menyalin'))}
function gReset(){const c=grp();c.inv=rid()+rid();save();T('Tautan diatur ulang');gLink()}
function gLeave(){sheet('<h3>Keluar dari grup?</h3><p class="mu" style="padding:0 16px">Riwayat grup di perangkat ini ikut dihapus.</p>'+sr('🚪','Ya, keluar','','gLeaveOk()'))}
function gLeaveOk(){const n=cur;C.splice(C.findIndex(x=>x.n==n),1);delete M[n];save();$('#sub').classList.remove('on');closeChat();list();T('Kamu keluar dari grup')}
function pasFoto(){document.querySelectorAll('#cl .row,#chat .top').forEach(r=>{const b=r.querySelector('b'),a=r.querySelector('.av');const c=b&&C.find(x=>x.n==b.textContent);if(c&&c.ph&&a){a.style.background=`url(${c.ph}) center/cover`;a.textContent=''}})}

// ---------- 2. Mention @ ----------
const nsp=s=>s.replace(/\s+/g,''),myTag=()=>'@'+nsp(me).toLowerCase();
function mnSug(e){const c=grp(),b=$('#mnl');if(!b)return;const m=c&&e.target.value.match(/@(\w*)$/);if(!m){b.innerHTML='';return}
 const q=m[1].toLowerCase(),L=c.g.filter(k=>nsp(k).toLowerCase().startsWith(q)).slice(0,6);b.innerHTML=L.map(k=>`<button class="chip" onclick="mnPick('${nsp(k)}')">@${esc(k)}</button>`).join('')}
function mnPick(n){const i=$('#mi');i.value=i.value.replace(/@\w*$/,'@'+n+' ');i.focus();$('#mnl').innerHTML=''}

// ---------- 3. Cari global ----------
let GF='all';
function gsOpen(){hal2('Cari pesan','<div style="padding:8px 16px"><input class="fld" id="gsq" placeholder="Cari di semua chat…" oninput="gsRun()" aria-label="Cari pesan"></div><div class="tlc" id="gsf"></div><div id="gsr"></div>');gsBar();gsRun()}
function gsBar(){$('#gsf').innerHTML=[['all','Semua'],['img','Foto & video'],['link','Tautan'],['doc','Dokumen'],['vn','Suara']].map(c=>`<button class="chip${GF==c[0]?' on':''}" onclick="gsF('${c[0]}')">${c[1]}</button>`).join('')}
function gsF(f){GF=f;gsBar();gsRun()}
function gsRun(){const q=($('#gsq').value||'').trim().toLowerCase(),o=[];
 if(!q&&GF=='all'){$('#gsr').innerHTML='<p class="mu" style="padding:24px;text-align:center">Ketik kata kunci atau pilih jenis.</p>';return}
 for(const n in M){if(hid(n)||lk(n))continue;for(const m of M[n]){if(m.sys||m.del||m.sch||cap(m))continue;const x=plainT(m.x).toLowerCase(),f=m.file?m.file.name.toLowerCase():'';
  const ty=GF=='img'?m.img||m.vid:GF=='link'?/https?:\/\//.test(x):GF=='doc'?m.file:GF=='vn'?m.vn:1;if(!ty)continue;if(q&&!x.includes(q)&&!f.includes(q))continue;o.push([n,m])}}
 $('#gsr').innerHTML=o.slice(-60).reverse().map(([n,m])=>`<button class="row" onclick="gsGo('${n}','${m.id}')">${av(n,40)}<span class="m"><b>${esc(n)} · ${m.t}</b><span class="mu">${m.x?m.x.slice(0,70):m.file?'📎 '+m.file.name:m.img?'📷 Foto':m.vid?'🎬 Video':m.vn?'🎤 Pesan suara':'Pesan'}</span></span></button>`).join('')||'<p class="mu" style="padding:24px;text-align:center">Tidak ditemukan.</p>'}
function gsGo(n,id){$('#sub').classList.remove('on');openChat(n);setTimeout(()=>window.jumpMsg&&jumpMsg(id),350)}

// ---------- 4. Centang baca & info pesan ----------
const tb0=window.tambah;
window.tambah=(n,m,l)=>{if(m&&m.vn&&!PV&&/^data:audio\/[\w.+-]+(;[\w=.-]+)*;base64,[A-Za-z0-9+\/=]+$/.test(m.vn)){PVD={n,m,l};return pvSheet()}return tb0(n,m&&m.me!==0&&!m.sch?{ts:Date.now(),...m}:m,l)};
function tick(m){const a=Date.now()-(m.ts||0);return m.ts?a<1200?0:a<4000?1:2:2}
function minfo(id){const m=fm(id);if(!m)return;const t=m.ts;sheet(`<h3>ℹ️ Info pesan</h3><div class="row" style="cursor:default"><span class="m"><b>Terkirim</b><span class="mu">${t?tm(t):m.t}</span></span></div><div class="row" style="cursor:default"><span class="m"><b>Diterima</b><span class="mu">${t?tm(t+1200):m.t}</span></span></div><div class="row" style="cursor:default"><span class="m"><b>Dibaca</b><span class="mu">${rdOn()?(t?tm(t+4000):m.t):'Tanda baca dimatikan'}</span></span></div><p class="mu" style="padding:8px 16px">Status penerima masih simulasi sampai server tersambung.</p>`)}
setInterval(()=>{if(!cur||!M[cur])return;const t=Date.now();if(M[cur].slice(-6).some(m=>m.me&&m.ts&&[1200,4000].some(d=>t-m.ts>=d&&t-m.ts<d+1100)))keep(draw)},1000);

// ---------- 5. Format teks ----------
const fmt=t=>t.split(/(https?:\/\/[^\s<>"']+)/).map((p,i)=>i%2?p:p.replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\*([^*\n]+)\*/g,'<b>$1</b>').replace(/(^|[\s>])_([^_\n]+)_(?=$|[\s<.,!?])/g,'$1<i>$2</i>').replace(/~([^~\n]+)~/g,'<s>$1</s>').replace(/^&gt; ?(.+)$|^> (.+)$/gm,(a,b,c)=>`<span class="bq">${b||c}</span>`).replace(/(^|\s)(@\w+)/g,'$1<span class="mn">$2</span>')).join('');

// ---------- 6. Draf ----------
let DT=0;const dr=()=>D().dr||{};
function drSave(n,v){const d={...dr()};v?d[n]=v.slice(0,500):delete d[n];sv({dr:d})}
// ---------- 8. Pratinjau pesan suara ----------
let PV=0,PVD=null;
function pvSheet(){sheet('<h3>🎤 Pesan suara</h3><div class="pad" style="gap:8px;flex:none"><audio controls src="'+PVD.m.vn+'" style="width:100%"></audio><button class="btn" onclick="pvOk()">Kirim</button><button class="btn g" onclick="pvNo()">Buang</button></div>')}
function pvOk(){const d=PVD;PVD=null;sheetX();PV=1;try{tambah(d.n,d.m,d.l)}finally{PV=0}}
function pvNo(){PVD=null;sheetX();T('Rekaman dibuang')}

// ---------- 7. PWA ----------
let IP=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();IP=e;try{render()}catch(x){}});
function pwaGo(){IP&&IP.prompt().then(()=>{IP=null})}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

// ---------- kait ----------
const bub0=window.bub;
window.bub=m=>{if(!m||m.sys||m.del)return bub0(m);let n=m;if(m.x&&!cap(m)&&!m.once&&!qs)n={...m,x:fmt(m.x)};let h=bub0(n);
 if(m.x&&!cap(m)&&!m.me&&grp()&&m.x.toLowerCase().includes(myTag()))h=h.replace('class="b ','class="b mnme ');
 if(m.me&&!m.sch&&m.ts){const k=tick(m);h=h.replace(/ ✓<\/small><\/div>$/,` <span class="tk${k==2&&rdOn()?' rd':''}">${k?'✓✓':'✓'}</span></small></div>`)}return h};
const op0=window.openChat;window.openChat=n=>{op0(n);const ch=$('#chat'),i=$('#mi');if(!ch||!i||cur!=n)return;const c=C.find(x=>x.n==n);
 if(c&&c.g){const h=ch.querySelector('.top>div');h&&(h.style.cursor='pointer',h.onclick=ginfo);const p=ch.querySelector('.inp');p&&p.insertAdjacentHTML('beforebegin','<div class="mnl" id="mnl"></div>')}
 i.value=dr()[n]||'';i.addEventListener('input',e=>{mnSug(e);clearTimeout(DT);DT=setTimeout(()=>drSave(n,e.target.value.trim()?e.target.value:''),600)});pasFoto()};
const cc0=window.closeChat;window.closeChat=()=>{const i=$('#mi');if(cur&&i){clearTimeout(DT);drSave(cur,i.value.trim()?i.value:'')}cc0()};
const sn0=window.snd;window.snd=()=>{const n=cur,i=$('#mi'),had=i&&i.value.trim();sn0();if(had&&i&&!i.value.trim()){clearTimeout(DT);drSave(n,'');const b=$('#mnl');b&&(b.innerHTML='')}};
const li0=window.list;window.list=()=>{li0();document.querySelectorAll('#cl .row').forEach(r=>{const b=r.querySelector('b'),d=b&&dr()[b.textContent],s=r.querySelector('.mu');if(d&&s&&cur!=b.textContent&&!lk(b.textContent))s.innerHTML='<span class="dft">Draf:</span> '+esc(d.slice(0,40))});pasFoto()};
const ma0=window.mact;window.mact=(ev,id)=>{ma0(ev,id);const m=fm(id),b=$('#sheet.on .sbox');if(!b||!m||!m.me||m.del||m.sch||m.sys)return;const r=sr('ℹ️','Info pesan','',`minfo('${id}')`),x=b.querySelector('.rxr');x?x.insertAdjacentHTML('afterend',r):b.insertAdjacentHTML('afterbegin',r)};
const cm0=window.cmenu;window.cmenu=()=>{cm0();const r=$('#sheet .sbox .row');r&&grp()&&r.insertAdjacentHTML('afterend',sr('👥','Info grup','Anggota, admin, tautan','ginfo()'))};
const rd0=window.render;window.render=()=>{rd0();const t=$('#p0 .top .ib');t&&!$('#p0 [aria-label="Cari pesan"]')&&t.insertAdjacentHTML('beforebegin','<button class="ib" aria-label="Cari pesan" onclick="gsOpen()">🔎</button>');const c=$('#p3 .card');IP&&c&&c.insertAdjacentHTML('afterend',rw('📲','Pasang aplikasi','Tambahkan ChatHub ke layar utama','pwaGo()'))};
Object.assign(window,{ginfo,gRen,gRenOk,gDesc,gDescOk,gPh,gAdd,gAddOk,gMem,gAdm,gKick,gLink,gCopy,gReset,gLeave,gLeaveOk,mnPick,gsOpen,gsF,gsRun,gsGo,minfo,pvOk,pvNo,pwaGo});
})();
