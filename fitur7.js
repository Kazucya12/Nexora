// ChatHub fitur7 — Komunitas, Saluran, Verifikasi akun, Status aktivitas, Anti-spam, Layar privasi.
// Dimuat setelah fitur6.js. Data lokal; komunitas/saluran bersama antar pengguna butuh server.
(()=>{
'use strict';
const OK='<span class="vb" title="Terverifikasi">✔</span>',ID=/^[a-z0-9]{1,16}$/i,RE=['👍','❤️','🔥'],
 D=()=>{const d=S().cm||{};return{c:d.c||[],f:d.f||{},p:d.p||{},r:d.r||{},v:d.v||'',a:d.a!==0,s:d.s?1:0}},sv=o=>sS({cm:{...D(),...o}}),
 // data bawaan (demo)
 SEED_C=[{id:'nexora',n:'Komunitas ChatHub',cat:[['Info',['pengumuman']],['Obrolan',['umum','tanya-jawab']]]},{id:'kreator',n:'Kreator Indonesia',cat:[['Ruang',['berbagi-karya','kolaborasi']]]}],
 SEED_S=[{id:'official',n:'ChatHub Official',v:1,d:'Kabar & pembaruan resmi ChatHub',own:0,p:['Selamat datang di ChatHub! 🎉','Fitur baru: polling, terjemahan otomatis & pengingat pesan.']},{id:'tips',n:'Tips ChatHub',v:1,d:'Trik memakai ChatHub',own:0,p:['Ketuk lama pesan untuk menerjemahkan atau memasang pengingat.']}],
 allC=()=>[...SEED_C,...D().c.filter(c=>c.own)],allS=()=>[...SEED_S,...D().c.filter(c=>c.sal)],
 hal=(t,b)=>hal2(t,b);
// ---------- umpan pesan (dipakai channel komunitas & saluran) ----------
let FD=null;
const fl=k=>D().p[k]||[];
function feed(k,t,can,seed){FD={k,t,can,seed};const L=fl(k),all=[...(seed||[]).map((x,i)=>({id:'s'+i,x,t:'',s:1})),...L];
 hal2(t,`<div class="fdl" id="fdl">${all.map(p=>`<div class="fdp"><div>${esc(p.x)}</div><small class="mu">${p.t}</small><div class="fdr">${RE.map(e=>`<button class="${(D().r[k+p.id]||{})[e]&1?'on':''}" onclick="fRx('${p.id}','${e}')">${e} ${((D().r[k+p.id]||{})[e]||0)>>1}</button>`).join('')}</div></div>`).join('')||'<p class="mu" style="padding:24px;text-align:center">Belum ada kiriman.</p>'}</div>`+(can?`<div class="inp"><input id="fdi" maxlength="500" placeholder="Tulis kiriman…" onkeydown="if(event.key=='Enter')fPost()"><button class="send" aria-label="Kirim" onclick="fPost()">➤</button></div>`:'<p class="mu" style="padding:12px;text-align:center">Hanya admin yang bisa memposting.</p>'));
 const e=$('#fdl');e&&(e.scrollTop=e.scrollHeight)}
function fPost(){const v=$('#fdi').value.trim();if(!v)return;const k=FD.k,p=D().p;sv({p:{...p,[k]:[...fl(k),{id:rid(),x:v,t:now()}].slice(-200)}});feed(FD.k,FD.t,FD.can,FD.seed)}
function fRx(id,e){const k=FD.k+id,r=D().r,o=r[k]||{},v=o[e]||0,n=(v&1)?v-3:v+1;sv({r:{...r,[k]:{...o,[e]:Math.max(0,n)}}});feed(FD.k,FD.t,FD.can,FD.seed)}
// ---------- komunitas & saluran ----------
function comp(){if(window.NXCOMP&&NXCOMP())return;if(!window.NXKOM)return;const d=D(),SK={nexora:'Teknologi',kreator:'Hobi',official:'Teknologi',tips:'Belajar'},kat=id=>SK[id]||(S().kat||{})[id]||'Lainnya',baru=keys=>keys.reduce((a,k)=>a+(d.p[k]||[]).length,0);
 NXKOM([...allC().map(c=>{const ch=c.cat.flatMap(x=>x[1]),n=baru(ch.map(h=>'c'+c.id+h));return{id:c.id,n:c.n,d:ch.map(h=>'#'+h).join(' '),kat:kat(c.id),join:!!d.f['c'+c.id],info:ch.length+' channel'+(n?' · '+n+' kiriman':''),open:`cmOpen('${c.id}')`}}),
  ...allS().map(x=>({id:x.id,n:x.n,v:x.v,sal:1,d:x.d||'',kat:kat(x.id),join:!!d.f['s'+x.id],info:((x.p||[]).length+baru(['s'+x.id]))+' kiriman',open:`sOpen('${x.id}')`}))],'cmNew()')}
function cmOpen(id){const c=allC().find(x=>x.id==id);if(!c)return;const j=D().f['c'+id];hal2(c.n,`<div style="padding:12px 16px"><button class="btn${j?' g':''}" onclick="cmJoin('${id}')">${j?'Keluar komunitas':'Gabung'}</button></div>`+c.cat.map(x=>`<div class="sec">${esc(x[0])}</div>`+x[1].map(h=>`<button class="row" onclick="cmCh('${id}','${h}')"><span class="ico">#</span><span class="m"><b>${esc(h)}</b></span>›</button>`).join('')).join(''))}
function cmJoin(id){const f=D().f,k='c'+id;sv({f:{...f,[k]:f[k]?0:1}});cmOpen(id);comp()}
function cmCh(id,h){if(!D().f['c'+id])return T('Gabung dulu ke komunitas');feed('c'+id+h,'# '+h,1,h=='pengumuman'?['Aturan: saling menghormati 🙏']:[])}
function cmNew(){sheet('<h3>Buat</h3>'+sr('🌐','Komunitas baru','','cmMk()')+sr('📢','Saluran baru','','sNew()'))}
function cmMk(){sheet(`<h3>🌐 Komunitas baru</h3><div class="pad" style="gap:8px;flex:none"><input class="fld" id="cn" maxlength="30" placeholder="Nama komunitas"><input class="fld" id="cc" maxlength="60" placeholder="Channel, pisahkan koma (mis. umum, info)"><select class="fld" id="ck" aria-label="Kategori">${(window.KATS||[]).map(c=>`<option>${c}</option>`).join('')}</select><button class="btn" onclick="cmOk()">Buat</button></div>`)}
function cmOk(){const n=bersih($('#cn').value),h=$('#cc').value.split(',').map(x=>bersih(x).toLowerCase().replace(/\s+/g,'-').slice(0,20)).filter(Boolean).slice(0,6);if(!n)return T('Isi nama dulu');const id=rid();sS({kat:{...(S().kat||{}),[id]:($('#ck')||{}).value}});sv({c:[...D().c,{id,n,own:1,cat:[['Channel',h.length?h:['umum']]]}],f:{...D().f,['c'+id]:1}});sheetX();comp();T('Komunitas dibuat')}
function sNew(){sheet(`<h3>📢 Saluran baru</h3><div class="pad" style="gap:8px;flex:none"><input class="fld" id="sn" maxlength="30" placeholder="Nama saluran"><input class="fld" id="sd" maxlength="60" placeholder="Deskripsi"><button class="btn" onclick="sOk()">Buat</button></div>`)}
function sOk(){const n=bersih($('#sn').value);if(!n)return T('Isi nama dulu');const id=rid();sS({kat:{...(S().kat||{}),[id]:($('#ck')||{}).value}});sv({c:[...D().c,{id,n,d:bersih($('#sd').value),sal:1,own:0,mine:1}],f:{...D().f,['s'+id]:1}});sheetX();comp();T('Saluran dibuat')}
function sOpen(id){const s=allS().find(x=>x.id==id);if(!s)return;const f=D().f['s'+id];hal2(s.n+(s.v?' ✔':''),`<div style="padding:12px 16px"><p class="mu">${esc(s.d||'')}</p>${s.mine?'':`<button class="btn${f?' g':''}" onclick="sFol('${id}')">${f?'Berhenti mengikuti':'Ikuti'}</button>`}<button class="btn g" style="margin-top:8px" onclick="sView('${id}')">Buka kiriman</button></div>`)}
function sFol(id){const f=D().f,k='s'+id;sv({f:{...f,[k]:f[k]?0:1}});sOpen(id);comp()}
function sView(id){const s=allS().find(x=>x.id==id);feed('s'+id,s.n+(s.v?' ✔':''),!!s.mine,s.p||[])}
// ---------- verifikasi akun ----------
function vSheet(){const v=D().v;sheet('<h3>✔ Verifikasi akun</h3><p class="mu" style="padding:0 16px">'+(v?'Pengajuan "'+esc(v)+'" tersimpan. Status: menunggu tinjauan (butuh admin/server, belum ada di mode lokal).':'Ajukan badge untuk akun resmi, kreator, atau organisasi.')+'</p>'+['Akun resmi','Kreator','Organisasi'].map(t=>sr('✔',t,'',`vSet('${t}')`)).join('')+(v?sr('✖','Batalkan pengajuan','',"vSet('')"):''))}
function vSet(t){sv({v:t});T(t?'Pengajuan dikirim (menunggu tinjauan)':'Pengajuan dibatalkan')}
// ---------- status aktivitas, anti-spam, layar privasi ----------
let TS=[];
const sn0=window.snd;window.snd=()=>{const t=Date.now();TS=TS.filter(x=>t-x<8e3);if(TS.length>=6)return T('Terlalu cepat, tunggu sebentar ⏳');const i=$('#mi'),n=cur,had=i&&i.value.trim();sn0();if(had)TS.push(t);
 if(had&&D().a&&n&&!blk(n)&&n!='Catatan Saya'&&!((window.NXO&&NXO.ids())||{})[n]){const st=$('#st'),old=st&&st.textContent;if(st){setTimeout(()=>{if(cur==n&&$('#st'))$('#st').textContent=Math.random()<.3?'sedang merekam suara…':'sedang mengetik…'},700);setTimeout(()=>{if(cur==n&&$('#st'))$('#st').textContent=old||'online'},2800)}}};
function actSheet(){const d=D();sheet('<h3>Status & keamanan</h3>'+tg2('Status aktivitas','Tampilkan "sedang mengetik/merekam"',d.a,"actT('a',this)")+tg2('Layar privasi','Kabur saat aplikasi ditinggal/dicapture',d.s,"actT('s',this)")+sr('✔','Verifikasi akun',D().v||'Belum diajukan','vSheet()'))}
const tg2=(l,s,on,f)=>`<div class="row" style="cursor:default"><span class="m"><b>${l}</b><span class="mu">${s}</span></span><button class="tg ${on?'on':''}" role="switch" aria-checked="${!!on}" aria-label="${l}" onclick="${f}"></button></div>`;
function actT(k,b){b.classList.toggle('on');b.setAttribute('aria-checked',b.classList.contains('on'));sv({[k]:k=='a'?(b.classList.contains('on')?1:0):(b.classList.contains('on')?1:0)});if(k=='s')ps()}
const ps=()=>{$('#app').classList.toggle('ps',D().s&&document.hidden)};
document.addEventListener('visibilitychange',ps);addEventListener('blur',()=>{D().s&&$('#app').classList.add('ps')});addEventListener('focus',()=>$('#app').classList.remove('ps'));
// ---------- kait ----------
const rd0=window.render;window.render=()=>{rd0();comp();const c=$('#p3 .card');c&&c.insertAdjacentHTML('afterend',rw('✔','Status, verifikasi & keamanan','Aktivitas · badge · layar privasi','actSheet()'))};
Object.assign(window,{fPost,fRx,cmOpen,cmJoin,cmCh,cmNew,cmMk,cmOk,sNew,sOk,sOpen,sFol,sView,vSheet,vSet,actSheet,actT});
})();
