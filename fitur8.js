// NEXORA fitur8 — Chat Lock, Story Teman Dekat, Sekali lihat, Folder, Arsip & bisukan, Balas cepat, Mode fokus, Stiker favorit, Catatan pribadi, Statistik.
// Dimuat setelah fitur7.js. Semua data lokal.
(()=>{
'use strict';
const NOTE='Catatan Saya',IMG=/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/,
 D=()=>S().f8||{},sv=o=>sS({f8:{...D(),...o}}),UL=new Set(),FOL=()=>D().fo||[],
 rm=(a,x)=>(a||[]).filter(y=>y!=x),tgl=(a,x)=>(a||[]).includes(x)?rm(a,x):[...(a||[]),x];
let FO='all',CFN=0;

// ---------- 1. Chat Lock per chat ----------
const op0=window.openChat;
window.openChat=n=>{if((D().cl||[]).includes(n)&&!UL.has(n)){if(!S().lk){T('Atur kunci aplikasi dulu (PIN)');return lkSheet()}return lockUI(()=>{UL.add(n);op0(n);post(n)},1)}op0(n);post(n)};
function post(n){const ch=$('#chat');if(!ch)return;if(n==NOTE){const st=$('#st');st&&(st.textContent='Hanya kamu yang melihat');const b=ch.querySelectorAll('.top .ib:not(.bk)');b[0]&&(b[0].hidden=1);b[1]&&(b[1].hidden=1)}
 const i=$('#mi');i&&i.addEventListener('input',e=>{const v=e.target.value,m=v.match(/^(\/[a-z0-9_-]{1,15}) $/i),q=D().qr||{};if(m&&q[m[1].toLowerCase()])e.target.value=q[m[1].toLowerCase()]})}
const cc0=window.closeChat;window.closeChat=()=>{UL.delete(cur);cc0()};
document.addEventListener('visibilitychange',()=>document.hidden&&UL.clear());
function lkT(){const n=cur;if(!S().lk){T('Atur kunci aplikasi dulu (PIN)');return lkSheet()}sv({cl:tgl(D().cl,n)});T((D().cl||[]).includes(n)?'Chat dikunci 🔒':'Kunci chat dibuka');list()}

// ---------- 2. Story Teman Dekat ----------
function cfSheet(){sheet('<h3>⭐ Teman Dekat</h3>'+(K.length?K.map(k=>`<label class="chk"><input type="checkbox" class="cfc" value="${k}" ${(D().cf||[]).includes(k)?'checked':''}> ${k}</label>`).join('')+'<div class="pad" style="flex:none"><button class="btn" onclick="cfSave()">Simpan</button></div>':'<p class="mu" style="padding:16px">Belum ada kontak.</p>'))}
function cfSave(){sv({cf:[...document.querySelectorAll('.cfc:checked')].map(e=>e.value)});sheetX();T('Teman Dekat disimpan')}
function cfGo(){if(!(D().cf||[]).length)return cfSheet();sheet('<h3>⭐ Story Teman Dekat</h3>'+[['📷','Foto','foto'],['🎬','Video','video'],['✍️','Teks','teks']].map(a=>sr(a[0],a[1],'',`cfPick('${a[2]}')`)).join(''))}
function cfPick(t){CFN=1;spick(t)}
const sn0=window.snew;window.snew=()=>{sn0();const b=$('#sheet .sbox');b&&b.insertAdjacentHTML('beforeend',sr('⭐','Story Teman Dekat','Hanya terlihat oleh daftar pilihan','cfGo()')+sr('👥','Kelola Teman Dekat','','cfSheet()'))};
const sp0=window.spost;window.spost=()=>{if(CFN){SN.priv='only';SN.pl=[...(D().cf||[])]}sp0();CFN=0};
const sc0=window.sclose;window.sclose=()=>{CFN=0;sc0()};

// ---------- 3. Sekali lihat ----------
function vSend(){pilihFoto(d=>tambah(cur,{id:rid(),img:d,once:1},'👁️ Foto sekali lihat'))}
function vOnce(id){const m=fm(id);if(!m||!m.img)return T('Foto sudah dibuka');const d=document.createElement('div');d.id='lbx';d.innerHTML=`<img src="${m.img}" alt="Foto sekali lihat"><button class="ib" aria-label="Tutup" onclick="vClose('${id}')">✕</button>`;$('#app').appendChild(d)}
function vClose(id){const d=$('#lbx'),m=fm(id);d&&d.remove();if(m){delete m.img;m.vu=1;save();keep(draw)}}
const at0=window.attSheet;window.attSheet=()=>{at0();const g=$('#sheet .ag2');g&&g.insertAdjacentHTML('beforeend','<button onclick="sheetX();vSend()"><span>👁️</span>Sekali lihat</button>')};

// ---------- 4/5. Folder, arsip, bisukan ----------
function foBar(){const e=$('#fch'),d=D(),ar=(d.ar||[]).length;if(!e)return;e.innerHTML=[['all','Semua'],['p','Pribadi'],['g','Grup'],...FOL().map(f=>[f.id,f.n]),...(ar?[['ar','📦 Arsip']]:[])].map(c=>`<button class="chip${FO==c[0]?' on':''}" onclick="foS('${c[0]}')">${esc(c[1])}</button>`).join('')+'<button class="chip" aria-label="Folder baru" onclick="foNew()">＋</button>'}
function foS(id){FO=id;foBar();list()}
function foNew(){sheet('<h3>📁 Folder baru</h3><div class="pad" style="gap:8px;flex:none"><input class="fld" id="fn" maxlength="16" placeholder="Nama folder (mis. Kerja)"><button class="btn" onclick="foOk()">Buat</button></div>')}
function foOk(){const n=bersih($('#fn').value);if(!n)return T('Isi nama dulu');sv({fo:[...FOL(),{id:'f'+rid(),n,c:[]}]});sheetX();foBar()}
function foChat(){const n=cur;sheet('<h3>📁 Folder untuk chat ini</h3>'+(FOL().map(f=>`<div class="row" style="cursor:default"><button class="m" style="text-align:left;flex:1" onclick="foTog('${f.id}')"><b>${f.c.includes(n)?'✔':'○'} ${esc(f.n)}</b></button><button class="ib" aria-label="Hapus folder" onclick="foDel('${f.id}')">🗑️</button></div>`).join('')||'<p class="mu" style="padding:0 16px">Belum ada folder.</p>')+sr('＋','Folder baru','','foNew()'))}
function foTog(id){sv({fo:FOL().map(f=>f.id==id?{...f,c:tgl(f.c,cur)}:f)});foChat();list()}
function foDel(id){sv({fo:FOL().filter(f=>f.id!=id)});if(FO==id)FO='all';foChat();foBar();list()}
function arT(){const n=cur;sv({ar:tgl(D().ar,n)});T((D().ar||[]).includes(n)?'Chat diarsipkan':'Chat dikembalikan');closeChat();foBar()}
function muSheet(){sheet('<h3>🔕 Bisukan chat</h3>'+[['8 jam',288e5],['1 minggu',6048e5],['Selamanya',9e15]].map(a=>sr('🔕',a[0],'',`muSet(${a[1]})`)).join('')+sr('🔔','Aktifkan suara','','muSet(0)'))}
function muSet(t){const m={...(D().mu||{})};t?m[cur]=Date.now()+t:delete m[cur];sv({mu:m});T(t?'Chat dibisukan':'Suara diaktifkan');list()}
const li0=window.list;window.list=()=>{li0();const d=D(),t=Date.now();document.querySelectorAll('#cl .row').forEach(r=>{const b=r.querySelector('b');if(!b)return;const n=b.textContent,c=C.find(x=>x.n==n)||{},a=(d.ar||[]).includes(n);
 const ok=FO=='ar'?a:a?0:FO=='all'?1:FO=='p'?!c.g:FO=='g'?!!c.g:((FOL().find(f=>f.id==FO)||{c:[]}).c.includes(n));r.hidden=!ok;
 if((d.mu||{})[n]>t)b.textContent=n+' 🔕';if((d.cl||[]).includes(n)){const s=r.querySelector('.mu');s&&(s.textContent='🔒 Chat terkunci')}})};

// ---------- 6. Balas cepat ----------
function qrSheet(){const q=D().qr||{};sheet('<h3>⚡ Balas cepat</h3><p class="mu" style="padding:0 16px">Di kolom pesan ketik /pintasan lalu spasi.</p>'+Object.keys(q).map(k=>`<div class="row" style="cursor:default"><span class="m"><b>${esc(k)}</b><span class="mu">${esc(q[k].slice(0,50))}</span></span><button class="ib" aria-label="Hapus" onclick="qrDel('${k}')">🗑️</button></div>`).join('')+'<div class="pad" style="gap:8px;flex:none"><input class="fld" id="qk" maxlength="16" placeholder="/alamat"><textarea class="fld" id="qv" maxlength="500" placeholder="Isi pesan"></textarea><button class="btn" onclick="qrAdd()">Tambah</button></div>')}
function qrAdd(){let k=$('#qk').value.trim().toLowerCase();const v=$('#qv').value.trim();if(k[0]!='/')k='/'+k;if(!/^\/[a-z0-9_-]{1,15}$/.test(k)||!v)return T('Isi pintasan dan pesan');sv({qr:{...(D().qr||{}),[k]:v}});qrSheet()}
function qrDel(k){const q={...(D().qr||{})};delete q[k];sv({qr:q});qrSheet()}

// ---------- 7. Mode fokus ----------
const dn=()=>D().dn||{},hmN=()=>new Date().toTimeString().slice(0,5),
 isDnd=()=>{const d=dn();if(d.m)return 1;if(!d.s)return 0;const a=d.a||'22:00',b=d.b||'07:00',t=hmN();return a<b?t>=a&&t<b:t>=a||t<b};
function dndSheet(){const d=dn(),tg=(l,s,on,k)=>`<div class="row" style="cursor:default"><span class="m"><b>${l}</b><span class="mu">${s}</span></span><button class="tg ${on?'on':''}" role="switch" aria-checked="${!!on}" aria-label="${l}" onclick="dndT('${k}',this)"></button></div>`;
 sheet('<h3>🌙 Mode fokus</h3><p class="mu" style="padding:0 16px">Menahan notifikasi browser, getar, dan kartu pengingat.</p>'+tg('Aktifkan sekarang','',d.m,'m')+tg('Jadwal jam tenang','',d.s,'s')+`<div class="pad" style="flex-direction:row;gap:8px;flex:none"><input class="fld" type="time" aria-label="Mulai" value="${d.a||'22:00'}" onchange="dndTm('a',this.value)"><input class="fld" type="time" aria-label="Selesai" value="${d.b||'07:00'}" onchange="dndTm('b',this.value)"></div>`)}
function dndT(k,b){b.classList.toggle('on');b.setAttribute('aria-checked',b.classList.contains('on'));sv({dn:{...dn(),[k]:b.classList.contains('on')?1:0}});dnA()}
function dndTm(k,v){sv({dn:{...dn(),[k]:v}});dnA()}
const dnA=()=>{const a=$('#app');a&&a.classList.toggle('dnd',!!isDnd())};setInterval(dnA,5e3);
try{const N0=window.Notification,v0=navigator.vibrate&&navigator.vibrate.bind(navigator);
 if(N0){window.Notification=Object.assign(function(t,o){return isDnd()?{close(){}}:new N0(t,o)},{requestPermission:(...a)=>N0.requestPermission(...a)});Object.defineProperty(window.Notification,'permission',{get:()=>N0.permission})}
 if(v0)navigator.vibrate=p=>isDnd()?false:v0(p)}catch(e){}

// ---------- 8. Stiker favorit & terakhir dipakai ----------
const tb0=window.tambah;window.tambah=(n,m,l)=>{if(m&&typeof m.stk=='string'&&m.stk.length<5e4&&IMG.test(m.stk))sv({rs:[m.stk,...rm(D().rs,m.stk)].slice(0,6)});return tb0(n,m,l)};
const sk0=window.stkSheet;
if(sk0)window.stkSheet=()=>{sk0();const b=$('#sheet .sbox'),f=D().sf||[],r=D().rs||[];if(!b)return;const g=(a,k)=>a.length?`<div class="skr">${a.map((s,i)=>IMG.test(s)?`<button aria-label="Kirim stiker" onclick="skSend('${k}',${i})"><img alt="Stiker" src="${s}"></button>`:'').join('')}</div>`:'<p class="mu" style="padding:0 16px 8px">Belum ada.</p>';
 b.insertAdjacentHTML('afterbegin',`<div class="sec">⭐ Favorit</div>${g(f,'f')}<div class="sec">🕘 Terakhir dipakai</div>${g(r,'r')}`)};
function skSend(k,i){const s=(D()[k=='f'?'sf':'rs']||[])[i];if(s&&IMG.test(s)){sheetX();tambah(cur,{stk:s},'🏷️ Stiker')}}
function skFav(id){const m=fm(id);if(!m||!m.stk)return;if(m.stk.length>=5e4)return T('Stiker terlalu besar untuk favorit');const f=D().sf||[];sv({sf:f.includes(m.stk)?rm(f,m.stk):[m.stk,...f].slice(0,10)});T(f.includes(m.stk)?'Dihapus dari favorit':'Stiker difavoritkan ⭐')}

// ---------- 9. Catatan pribadi ----------
const sn1=window.snd;window.snd=()=>{const i=$('#mi'),v=i?i.value:'',td=cur==NOTE&&/^\[\] /.test(v);if(td)i.value=v.slice(3);const L=(M[cur]||[]).length;sn1();if(td&&M[NOTE].length>L){M[NOTE][M[NOTE].length-1].td=1;save();keep(draw)}};
function tdT(id){const m=fm(id);if(!m)return;m.dn=!m.dn;save();keep(draw)}
const b0=window.bub;window.bub=m=>{if(!m||m.sys||m.del)return b0(m);
 if(m.once)return b0({...m,img:0,vid:0,x:m.vu?'🔥 Foto sekali lihat · sudah dibuka':'👁️ Foto sekali lihat · ketuk untuk membuka'}).replace(/onclick="mact\(event,'[^']*'\)"/,`onclick="vOnce('${m.id}')"`);
 let h=b0(m);if(m.td)h=h.replace(/^(<div class="b )([^>]*>)/,(a,x,y)=>`${x}${m.dn?'tdd ':''}${y}<button class="tdc" aria-label="Selesai" onclick="tdT('${m.id}')">${m.dn?'☑':'☐'}</button> `);return h};

// ---------- 10. Statistik chat ----------
function stPage(){let tot=0,mine=0;const per=[],hr=Array(24).fill(0);for(const n in M){const L=M[n].filter(m=>!m.sys&&!m.sch);L.forEach(m=>{tot++;m.me&&mine++;const h=parseInt((m.t||'').slice(0,2));h>=0&&h<24&&hr[h]++});per.push([n,L.length])}
 per.sort((a,b)=>b[1]-a[1]);const mx=Math.max(1,...hr),top=hr.indexOf(Math.max(...hr)),pm=Math.max(1,per[0]?per[0][1]:1);
 hal2('Statistik chat',`<div class="stg"><div><b>${tot}</b><span class="mu">Total pesan</span></div><div><b>${mine}</b><span class="mu">Dikirim kamu</span></div><div><b>${tot-mine}</b><span class="mu">Diterima</span></div><div><b>${tot?String(top).padStart(2,'0')+':00':'-'}</b><span class="mu">Jam tersibuk</span></div></div><div class="sec">Per jam</div><div class="sth">${hr.map((v,i)=>`<i title="${i}:00 · ${v}" style="height:${v/mx*100}%"></i>`).join('')}</div><div class="sec">Chat teraktif</div>`+(per.slice(0,6).map(p=>`<div class="row" style="cursor:default"><span class="m"><b>${esc(p[0])}</b><span class="stb"><i style="width:${p[1]/pm*100}%"></i></span></span><span class="mu">${p[1]}</span></div>`).join('')||'<p class="mu" style="padding:0 16px">Belum ada data.</p>'))}

// ---------- kait menu ----------
const cm0=window.cmenu;window.cmenu=()=>{cm0();const r=$('#sheet .sbox .row'),n=cur,d=D();if(!r||n==NOTE)return;r.insertAdjacentHTML('afterend',sr('📁','Folder',(FOL().filter(f=>f.c.includes(n)).map(f=>f.n).join(', '))||'Belum ada','foChat()')+sr('🔕','Bisukan',(d.mu||{})[n]>Date.now()?'Aktif':'','muSheet()')+sr('📦',(d.ar||[]).includes(n)?'Keluarkan dari arsip':'Arsipkan','','arT()')+sr('🔒',(d.cl||[]).includes(n)?'Buka kunci chat':'Kunci chat','PIN aplikasi','lkT()')+sr('⚡','Balas cepat','Pintasan /teks','qrSheet()'))};
const ma0=window.mact;window.mact=(ev,id)=>{ma0(ev,id);const m=fm(id),b=$('#sheet.on .sbox');if(!b||!m||!m.stk||m.del)return;const x=b.querySelector('.rxr'),h=sr('⭐',(D().sf||[]).includes(m.stk)?'Hapus dari stiker favorit':'Favoritkan stiker','',`skFav('${id}')`);x?x.insertAdjacentHTML('afterend',h):b.insertAdjacentHTML('afterbegin',h)};
const rd0=window.render;window.render=()=>{if(C&&!C.some(c=>c.n==NOTE)){C.unshift({n:NOTE,m:'Simpan link, foto & to-do',t:''});M[NOTE]=M[NOTE]||[];save()}
 rd0();const s=$('#p0 .srch');s&&s.insertAdjacentHTML('afterend','<div class="fchw" id="fch"></div>');foBar();list();
 const c=$('#p3 .card');c&&c.insertAdjacentHTML('afterend',rw('📊','Statistik chat','Pesan, jam tersibuk, chat teraktif',"stPage()")+rw('🌙','Mode fokus',isDnd()?'Aktif':'Jam tenang & notifikasi','dndSheet()')+rw('⚡','Balas cepat','Pintasan teks /alamat dll','qrSheet()'));dnA()};
Object.assign(window,{lkT,cfSheet,cfSave,cfGo,cfPick,vSend,vOnce,vClose,foS,foNew,foOk,foChat,foTog,foDel,arT,muSheet,muSet,qrSheet,qrAdd,qrDel,dndSheet,dndT,dndTm,skSend,skFav,tdT,stPage});
})();
