// NEXORA fitur4 — Kapsul Waktu, Mini Game, Aura Mood, Papan Bersama, Stiker buatan sendiri.
// Dimuat paling akhir (setelah fitur3.js). Semua data tetap lokal.
// Catatan: lawan main game = bot lokal, dan papan/kapsul belum tersinkron antar perangkat (butuh server).
(()=>{
'use strict';
const PH='\u2063\u2063\u2063',IDOK=/^[a-z0-9]{1,16}$/i,IMGR=/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=]+$/,DAY=864e5;
const sx=s=>String(s==null?'':s).replace(/</g,'&lt;'),num=(v,a,b,d)=>{v=+v;return isFinite(v)?Math.min(b,Math.max(a,v)):d},pick=a=>a[Math.floor(Math.random()*a.length)];
const selmode=()=>{const c=$('#chat');return !!(c&&c.classList.contains('selmode'))};
const ov=id=>{let e=document.getElementById(id);if(!e){e=document.createElement('section');e.className='scr';e.id=id;$('#app').appendChild(e)}return e};
const blobData=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=()=>r('');f.readAsDataURL(b)});

// ================= BUBBLE =================
const bub1=window.bub;
window.bub=m=>{if(!m||m.sys||m.del||!(m.cap||m.gm||m.stk))return bub1(m);
 let c='',cls='';
 if(m.cap&&typeof m.cap=='object'&&IDOK.test(String(m.id))){c=capHtml(m);cls='capb'}
 else if(m.gm&&IDOK.test(String(m.id))){const g=gClean(m.gm);if(!g)return bub1({...m,gm:undefined});c=gHtml(m,g);cls='gmb'}
 else if(typeof m.stk=='string'&&IMGR.test(m.stk)){c=`<img class="stk" alt="Stiker" src="${m.stk}">${window.nxSnd?nxSnd.btn(m):''}`;cls='stkb'}
 else return bub1({...m,cap:undefined,gm:undefined,stk:undefined});
 return bub1({...m,x:PH}).replace(PH,()=>c).replace('class="b ','class="b '+cls+' ')};

const mact1=window.mact;
window.mact=(ev,id)=>{const m=fm(id);if(!m||m.sys||m.del||!(m.cap||m.gm||m.stk)||selmode())return mact1(ev,id);
 if(ev.type=='click'&&ev.target.closest(m.stk?'a,button':'audio,video,a,button,img'))return;
 const k=m.stk?'stk':m.gm?'gm':'cap',fin=m.gm&&(m.gm.s>0||m.gm.k=='tod');
 sheet(`<div class="rxr">${['❤️','👍','😂','😮','😢','🙏'].map(r=>`<button class="rx" aria-label="Reaksi ${r}" onclick="sheetX();rx('${id}','${r}')">${r}</button>`).join('')}</div>`+
  sr('↩️','Balas','',`replyTo('${id}')`)+(k=='stk'?sr('➕','Simpan ke paket stikerku','',`stkSaveMsg('${id}')`):'')+
  (k=='gm'&&fin?sr('🔁','Main lagi','',`gmAgain('${id}')`):'')+
  sr('📌',m.pin?'Lepas sematan':'Sematkan','',`pinT('${id}')`)+sr('⭐',m.fav?'Hapus dari favorit':'Tandai favorit','',`fav('${id}')`)+sr('☑️','Pilih','',`selOn('${id}')`)+
  sr('🗑️','Hapus untuk saya','',`mdel('${id}',1)`)+(m.me?sr('🚫','Hapus untuk semua','',`mdel('${id}',0)`):''))};

const mdel1=window.mdel;
window.mdel=(id,f)=>{const m=fm(id);if(m&&!f)['cap','gm','stk','snd'].forEach(k=>delete m[k]);mdel1(id,f)};

// menu lampiran, menu ⋮ dan tombol stiker di kolom ketik
const att1=window.attSheet;
window.attSheet=()=>{att1();const g=$('#sheet .ag2');if(g)g.insertAdjacentHTML('beforeend',[['⏳','Kapsul Waktu','capSheet()'],['🎮','Game','gameSheet()'],['🧩','Papan','boardOpen()'],['🏷️','Stiker','stkSheet()']].map(a=>`<button onclick="sheetX();${a[2]}"><span>${a[0]}</span>${a[1]}</button>`).join(''))};
const cm1=window.cmenu;
window.cmenu=()=>{cm1();const r=$('#sheet .sbox .row');if(r)r.insertAdjacentHTML('afterend',sr('🧩','Papan Bersama','Coret & catatan di chat ini','boardOpen()'))};
const open1=window.openChat;
window.openChat=n=>{open1(n);const v=$('#chat .inp [aria-label="Pesan suara"]');if(v)v.insertAdjacentHTML('beforebegin','<button class="ib" aria-label="Stiker" onclick="stkSheet()">🏷️</button>');capNotify(n);boardBar()};
const draw1=window.draw;window.draw=()=>{draw1();boardBar()};

// ================= 1. KAPSUL WAKTU =================
const fmtCd=d=>{const s=Math.ceil(d/1e3),dd=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),p=n=>String(n).padStart(2,'0');return dd>0?`${dd} hari ${h} jam ${m} mnt`:`${p(h)}:${p(m)}:${p(s%60)}`};
const fmtDt=t=>new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
let CW=7*DAY,CIMG='';
function capSheet(){if(blk(cur))return;CIMG='';CW=7*DAY;
 sheet(`<h3>⏳ Kapsul Waktu</h3><p class="mu">Pesan terkunci sampai waktu yang kamu pilih. Isinya disembunyikan, bahkan darimu.</p><div class="pad" style="gap:8px"><textarea class="fld" id="cpx" maxlength="1000" rows="3" placeholder="Tulis pesan untuk masa depan…"></textarea><div id="cpp"></div><button class="btn g" onclick="capFoto()">📷 Tambah foto (opsional)</button><div class="sec" style="padding:4px 0">Dibuka</div><div class="cchips" id="cpc">${[['Besok',DAY],['1 minggu',7*DAY],['1 bulan',30*DAY],['1 tahun',365*DAY],['Tes: 1 menit',6e4]].map(a=>`<button class="chip${a[1]==7*DAY?' on':''}" data-w="${a[1]}" onclick="capPick(this)">${a[0]}</button>`).join('')}</div><input class="fld" id="cdt" type="datetime-local" aria-label="Atau pilih tanggal sendiri" oninput="capPick(null)"><button class="btn" onclick="capSend()">🔒 Kunci & Kirim</button></div>`)}
function capPick(b){document.querySelectorAll('#cpc .chip').forEach(x=>x.classList.toggle('on',x===b));if(b){CW=+b.dataset.w;const d=$('#cdt');if(d)d.value=''}else CW=0}
function capFoto(){pilihFoto(d=>{CIMG=d;const p=$('#cpp');if(p)p.innerHTML=`<img class="cpv" src="${d}" alt="Foto kapsul">`})}
function capSend(){const v=(($('#cpx')||{}).value||'').trim();if(!v&&!CIMG)return T('Tulis pesan atau tambah foto dulu');
 const o=CW?Date.now()+CW:+new Date(($('#cdt')||{}).value);
 if(!o||o<Date.now()+3e4)return T('Pilih waktu buka di masa depan');if(o>Date.now()+3650*DAY)return T('Maksimal 10 tahun ke depan');
 sheetX();const c={o,k:Date.now(),x:esc(v)};if(CIMG)c.i=CIMG;tambah(cur,{x:'⏳ Kapsul Waktu',cap:c},'⏳ Kapsul Waktu');T('Kapsul terkunci sampai '+fmtDt(o))}
function capHtml(m){const c=m.cap,o=num(c.o,0,9e15,0),t=Date.now();
 if(o>t)return `<div class="ncap lk"><div class="cpi">🔒</div><b>Kapsul Waktu</b><div class="cpt" data-o="${o}" data-id="${m.id}">${fmtCd(o-t)}</div><span class="cpd">Terbuka ${fmtDt(o)}</span></div>`;
 const im=typeof c.i=='string'&&IMGR.test(c.i)?`<img alt="Foto kapsul" src="${c.i}">`:'';
 return `<div class="ncap op${t-o<12e3?' pop':''}"><div class="cpi">🔓</div><b>Kapsul terbuka</b><span class="cpd">Ditulis ${fmtDt(num(c.k,0,9e15,o))}</span>${im}${c.x?`<div class="cpx">${sx(c.x)}</div>`:''}</div>`}
function capNotify(n){let k=0;(M[n]||[]).forEach(m=>{if(m.cap&&!m.cap.n&&num(m.cap.o,0,9e15,0)<=Date.now()){m.cap.n=1;k++}});if(k){save();setTimeout(()=>T(`🔓 ${k} Kapsul Waktu terbuka`),400)}}
setInterval(()=>{const els=document.querySelectorAll('.cpt[data-o]');if(!els.length)return;let ch=0;
 els.forEach(e=>{const d=+e.dataset.o-Date.now();if(d<=0){ch=1;const m=fm(e.dataset.id);if(m&&m.cap)m.cap.n=1}else e.textContent=fmtCd(d)});
 if(ch){save();keep(draw);T('🔓 Kapsul Waktu terbuka!')}},1000);

// ================= 2. MINI GAME =================
const TOD={j:['Apa hal paling memalukan yang pernah kamu alami?','Siapa orang terakhir yang kamu intip akun media sosialnya?','Apa kebiasaan anehmu yang jarang orang tahu?','Kapan terakhir kali kamu menangis, dan karena apa?','Lagu apa yang kamu putar diam-diam tapi malu mengakuinya?','Apa mimpi yang belum pernah kamu ceritakan ke siapa pun?','Kalau bisa mengulang satu hari dalam hidupmu, hari yang mana?','Apa kebohongan kecil yang paling sering kamu ucapkan?','Chat siapa yang paling sering kamu abaikan?','Apa ketakutan terbesarmu yang kelihatannya sepele?','Apa hal terbaik yang pernah orang lakukan untukmu?','Aplikasi apa yang paling menghabiskan waktumu minggu ini?'],
 b:['Kirim selfie dengan ekspresi paling jelek yang bisa kamu buat.','Kirim voice note menyanyikan reff lagu favoritmu (5 detik saja).','Ceritakan lelucon terburuk yang kamu tahu.','Tulis pesan pujian untuk 3 kontak berbeda sekarang juga.','Kirim foto benda ketiga terdekat darimu tanpa diedit.','Pakai bahasa baku yang sangat formal selama 10 menit ke depan.','Tirukan suara hewan lewat voice note.','Kirim satu emoji yang menggambarkan harimu, tanpa kata-kata.','Tulis puisi 2 baris tentang makanan terakhir yang kamu makan.','Kirim pesan "selamat pagi" ke temanmu walau sekarang malam.','Pamerkan gerakan dance terbaikmu lewat video 5 detik.','Sebutkan 5 hal yang kamu syukuri hari ini dalam 30 detik.']};
const LN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],RE=['✊','✋','✌️'],RN=['Batu','Kertas','Gunting'],GS=['Giliranmu','Kamu menang! 🎉','Lawan menang 😅','Seri 🤝'];
const tw=b=>{for(const l of LN){const c=b[l[0]];if(c!=' '&&c==b[l[1]]&&c==b[l[2]])return l}return null};
function tBot(b){const e=[];b.forEach((c,i)=>c==' '&&e.push(i));if(Math.random()<.2)return pick(e);
 const f=p=>{for(const i of e){const t=b.slice();t[i]=p;if(tw(t))return i}return -1};
 let m=f('O');if(m<0)m=f('X');if(m<0&&b[4]==' ')m=4;if(m<0){const k=[0,2,6,8].filter(i=>b[i]==' ');if(k.length)m=pick(k)}return m<0?pick(e):m}
const rpsSc=r=>{let a=0,b=0;r.forEach(x=>{if(x[0]==x[1])return;(x[0]-x[1]+3)%3==1?a++:b++});return[a,b]};
const gOn=()=>!!((window.NXO&&NXO.ids&&NXO.ids())||{})[cur];
const tTurn=g=>([...g.b].filter(c=>c!=' ').length%2?'O':'X')==g.p;
function ttApply(g,mk,i,theirs){const b=[...g.b];b[i]=mk;g.l=i;g.at=theirs?Date.now():0;const w=tw(b);g.s=w?(mk==g.p?1:2):b.includes(' ')?0:3;g.b=b.join('')}
function rpsRes(g){if(g.pm<0||g.po<0)return;g.r.push([g.pm,g.po]);g.pm=g.po=-1;const sc=rpsSc(g.r);if(sc[0]>=2)g.s=1;else if(sc[1]>=2)g.s=2;else if(g.r.length>=7)g.s=sc[0]>sc[1]?1:sc[1]>sc[0]?2:3;g.at=Date.now()}
// dipanggil fitur12.js: game baru dari lawan, dan langkah lawan (atau pemutaran ulang langkah sendiri)
window.gmIn=(g,out)=>{const k=g&&g.k;if(k=='ttt')return{k:'ttt',b:'         ',s:0,l:-1,at:0,on:1,p:out?'X':'O'};if(k=='rps')return{k:'rps',r:[],s:0,at:0,on:1,pm:-1,po:-1};if(k=='tod')return gClean({k:'tod',t:g.t,q:g.q});return null};
window.gmRecv=(m,pm,out)=>{const g=gClean(m.gm);
 if(g&&g.k=='tod'){if(pm.o||g.a||g.lw)return;const a=String(pm.a||'').trim().slice(0,500);if(a)g.a=a;else if(pm.lw)g.lw=1;else return;m.gm=g;return}
 if(!g||!g.on||g.s)return;const n=pm.n|0,i=+pm.i;
 if(g.k=='ttt'){const cnt=[...g.b].filter(c=>c!=' ').length,mk=cnt%2?'O':'X';if(n!==cnt||!(i>=0&&i<9)||g.b[i]!=' '||(pm.o?'X':'O')!=mk)return;ttApply(g,mk,i,!out)}
 else if(g.k=='rps'){if(n!==g.r.length||!(i>=0&&i<3))return;if(out){if(g.pm>=0)return;g.pm=i}else{if(g.po>=0)return;g.po=i}rpsRes(g)}
 else return;m.gm=g};
function gClean(g){if(!g||typeof g!='object')return null;const s=num(g.s,0,3,0)|0,at=num(g.at,0,9e15,0);
 if(g.k=='ttt'){const b=String(g.b||'').slice(0,9).padEnd(9,' ').replace(/[^XO ]/g,' ');return{k:'ttt',b,s,l:num(g.l,-1,8,-1)|0,at,on:g.on?1:0,p:g.p=='O'?'O':'X'}}
 if(g.k=='rps'){const r=(Array.isArray(g.r)?g.r:[]).slice(0,7).map(x=>Array.isArray(x)?[num(x[0],0,2,0)|0,num(x[1],0,2,0)|0]:[0,0]);return{k:'rps',r,s,at,on:g.on?1:0,pm:num(g.pm,-1,2,-1)|0,po:num(g.po,-1,2,-1)|0}}
 if(g.k=='tod'&&(g.t=='j'||g.t=='b'))return{k:'tod',t:g.t,q:String(g.q||'').slice(0,200),a:String(g.a||'').slice(0,500),lw:g.lw?1:0};return null}
function gHtml(m,g){const id=m.id,again=g.s?`<button class="tcb" onclick="gmAgain('${id}')">🔁 Main lagi</button>`:'';
 if(g.k=='ttt'){const b=[...g.b],w=g.s==1||g.s==2?tw(b):null;return `<div class="gm"><b>❌⭕ Tic-Tac-Toe</b><div class="tt">${b.map((c,i)=>`<button class="tc${w&&w.includes(i)?' w':''}${g.l===i&&Date.now()-g.at<1500?' lm':''}" ${g.s||c!=' '?'disabled':''} aria-label="Kotak ${i+1}${c!=' '?' '+c:''}" onclick="gmTap('${id}',${i})">${c=='X'?'❌':c=='O'?'⭕':''}</button>`).join('')}</div><span class="mu">${g.s?GS[g.s]:g.on?(tTurn(g)?'Giliranmu ('+(g.p=='O'?'⭕':'❌')+')':'Giliran lawan'):'Giliranmu (❌)'} · lawan: ${g.on?'online':'bot lokal'}</span>${again}</div>`}
 if(g.k=='rps'){const sc=rpsSc(g.r);return `<div class="gm"><b>✊✋✌️ Suit · duluan 2 poin</b><div class="rps">${[0,1,2].map(i=>`<button ${g.s||(g.on&&g.pm>=0)?'disabled':''} aria-label="${RN[i]}" onclick="gmTap('${id}',${i})">${RE[i]}</button>`).join('')}</div><div class="rr">${g.r.map(r=>`<span>${RE[r[0]]} vs ${RE[r[1]]} · ${r[0]==r[1]?'seri':(r[0]-r[1]+3)%3==1?'menang':'kalah'}</span>`).join('')}</div><span class="mu">Kamu ${sc[0]} : ${sc[1]} ${g.on?'lawan':'bot'}${g.s?' · '+GS[g.s]:g.on&&g.pm>=0?' · menunggu lawan…':''}</span>${again}</div>`}
 const b=(t,f)=>`<button class="tcb" onclick="${f}">${t}</button>`,done=g.a||g.lw;
 const isi=g.a?`<p>💬 ${sx(g.a)}</p>`:g.lw?'<span class="mu">⏭️ Pertanyaan dilewati</span>':m.me?'<span class="mu">⏳ Menunggu jawaban…</span>':'';
 const aksi=done?(m.me?'':b('🔄 Giliranku bertanya',`gmNew('${g.t}')`)):m.me?'':`<div onclick="event.stopPropagation()" oncontextmenu="event.stopPropagation()" style="display:flex;flex-direction:column;gap:8px"><input class="fld tja" id="tj${id}" maxlength="500" placeholder="Tulis jawaban…" aria-label="Jawaban" autocomplete="off" enterkeyhint="send" value="${sx(TJ[id]||'').replace(/"/g,'&quot;')}" oninput="TJ['${id}']=this.value" onkeydown="if(event.key=='Enter')gmJawab('${id}')" style="width:100%;min-width:220px;box-sizing:border-box"><div style="display:flex;gap:8px">${b('📨 Kirim',`gmJawab('${id}')`)}${b('⏭️ Lewati',`gmLewat('${id}')`)}</div></div>`;
 return `<div class="gm tod t${g.t}"><b>${g.t=='j'?'🫣 JUJUR':'🔥 BERANI'}</b><p>${sx(g.q)}</p>${isi}${aksi}</div>`}
const TJ={};
Object.assign(window,{TJ,gmJawab,gmLewat});
function todKirim(id,x){const m=fm(id);if(!m||m.me||m.del||blk(cur))return;const g=gClean(m.gm);if(!g||g.k!='tod'||g.a||g.lw)return;if(!gOn())return T('Kontak belum online');
 if(x.a)g.a=x.a;else g.lw=1;m.gm=g;save();keep(draw);if(window.gmSend)gmSend(m,x)}
function gmJawab(id){if(selmode())return;const v=(TJ[id]||'').trim();if(!v)return T('Tulis jawaban dulu');todKirim(id,{a:v})}
function gmLewat(id){if(selmode())return;todKirim(id,{lw:1})}
function gameSheet(){if(blk(cur))return;if(!gOn())return T('Game hanya bisa dimainkan dengan kontak online');sheet('<h3>🎮 Main bareng</h3><p class="mu">'+(gOn()?'Main langsung melawan kontak chat ini (online).':'Lawan mainnya bot lokal sampai server tersambung.')+'</p>'+sr('❌','Tic-Tac-Toe','Kamu ❌ jalan duluan',"gmNew('ttt')")+sr('✊','Suit (batu-gunting-kertas)','Duluan 2 poin',"gmNew('rps')")+sr('🫣','Jujur','Pertanyaan untuk dijawab jujur',"gmNew('j')")+sr('🔥','Berani','Tantangan untuk dilakukan',"gmNew('b')")+sr('🎲','Acak jujur atau berani','',"gmNew(Math.random()<.5?'j':'b')"))}
function gmNew(k){if(blk(cur))return;const L={ttt:'🎮 Tic-Tac-Toe',rps:'✊ Suit',j:'🫣 Jujur',b:'🔥 Berani'};
 const on=gOn()?1:0,g=k=='ttt'?{k:'ttt',b:'         ',s:0,l:-1,at:0,on,p:'X'}:k=='rps'?{k:'rps',r:[],s:0,at:0,on,pm:-1,po:-1}:{k:'tod',t:k,q:pick(TOD[k])};tambah(cur,{x:L[k],gm:g},L[k])}
function gmAgain(id){const m=fm(id);if(!m||!m.gm)return;gmNew(m.gm.k=='tod'?m.gm.t:m.gm.k)}
function gmTap(id,i){if(selmode()||blk(cur))return;const m=fm(id);if(!m||m.del)return;const g=gClean(m.gm);if(!g||g.s)return;i=+i;if(!g.on)return T('Game lama melawan bot tidak bisa dilanjutkan');
 if(g.on){let n;
  if(g.k=='ttt'){if(!(i>=0&&i<9)||g.b[i]!=' ')return;if(!tTurn(g))return T('Bukan giliranmu');n=[...g.b].filter(c=>c!=' ').length;ttApply(g,g.p,i,0)}
  else if(g.k=='rps'){if(!(i>=0&&i<3))return;if(g.pm>=0)return T('Menunggu lawan…');n=g.r.length;g.pm=i;rpsRes(g)}
  else return;
  m.gm=g;save();keep(draw);if(window.gmSend)gmSend(m,{n,i});return}
 if(g.k=='ttt'){if(!(i>=0&&i<9)||g.b[i]!=' ')return;const b=[...g.b];b[i]='X';g.l=-1;
  if(tw(b))g.s=1;else if(!b.includes(' '))g.s=3;else{const j=tBot(b);b[j]='O';g.l=j;g.at=Date.now();if(tw(b))g.s=2;else if(!b.includes(' '))g.s=3}g.b=b.join('')}
 else if(g.k=='rps'){if(!(i>=0&&i<3))return;g.r.push([i,Math.floor(Math.random()*3)]);const sc=rpsSc(g.r);if(sc[0]>=2)g.s=1;else if(sc[1]>=2)g.s=2;else if(g.r.length>=7)g.s=sc[0]>sc[1]?1:sc[1]>sc[0]?2:3;g.at=Date.now()}
 else return;
 m.gm=g;save();keep(draw)}

// Fitur mood sudah dihapus
const fmtLeft=d=>d>=DAY?Math.round(d/DAY)+' hari':d>=36e5?Math.floor(d/36e5)+' jam':Math.max(1,Math.ceil(d/6e4))+' mnt';

// ================= 4. PAPAN BERSAMA =================
const BCOL=['i','#ff5c7a','#ffb02e','#37d67a','#27b0e8','#a06bff'],BWD=[5,10,22],NCOL=['#ffe27a','#ffb3c7','#b5f0c2','#b3d9ff'],GW=1000,GH=1250,HEX=/^#[0-9a-f]{6}$/i;
let BD=null,BP=null,BT='p',BCI=0,BSI=1,BDR=null,NEDC=0;
const dark=()=>document.documentElement.dataset.theme!='light',ink=()=>dark()?'#eef1ff':'#111936',bgc=()=>dark()?'#04090e':'#f6f8ff';
function bdClean(b){b=b&&typeof b=='object'?b:{};const s=(Array.isArray(b.s)?b.s:[]).slice(0,500).map(t=>{if(!t||!Array.isArray(t.p))return null;const c=t.c=='i'||t.c=='e'||HEX.test(t.c)?t.c:'i',p=t.p.slice(0,4000).map(v=>Math.round(num(v,0,GH,0)));if(p.length<2)return null;if(p.length%2)p.pop();return{i:IDOK.test(String(t.i))?String(t.i):rid(),c,w:num(t.w,2,60,10),p}}).filter(Boolean);
 const n=(Array.isArray(b.n)?b.n:[]).slice(0,30).map(t=>t&&typeof t=='object'?{id:IDOK.test(String(t.id))?String(t.id):rid(),x:Math.round(num(t.x,0,720,100)),y:Math.round(num(t.y,0,1100,100)),c:NCOL.includes(t.c)?t.c:NCOL[0],t:String(t.t||'').slice(0,140)}:null).filter(Boolean);return{s,n}}
const bdGet=n=>bdClean((S().bd||{})['c:'+n]);
function bdSave(){sS({bd:{...(S().bd||{}),['c:'+cur]:BD}});bdDiff();boardBar()}
// ---- sinkron online: selisih papan dikirim sebagai event kecil, event lawan diterapkan ke papan
const cl=o=>JSON.parse(JSON.stringify(o));
function bdDiff(){const A=BP;if(A&&BD&&gOn()&&window.bdSend){const B=BD;
  if((A.s.length||A.n.length)&&!B.s.length&&!B.n.length)bdSend({bd:'c'});
  else{const ids=new Set(B.s.map(t=>t.i)),pid=new Set(A.s.map(t=>t.i)),nid=new Set(B.n.map(t=>t.id));
   A.s.forEach(t=>{if(!ids.has(t.i))bdSend({bd:'u',i:t.i})});
   B.s.forEach(t=>{if(!pid.has(t.i))bdSend({bd:'s',s:t})});
   A.n.forEach(t=>{if(!nid.has(t.id))bdSend({bd:'d',i:t.id})});
   B.n.forEach(t=>{const o=A.n.find(q=>q.id==t.id);if(!o||JSON.stringify(o)!=JSON.stringify(t))bdSend({bd:'n',n:t})})}}
 if(BD)BP=cl(BD)}
function bdApply(b,m,x){
 if(m=='s'){if(b.s.length>=500||b.s.some(t=>t.i==x.i))return;b.s.push(x)}
 else if(m=='u')b.s=b.s.filter(t=>t.i!=x)
 else if(m=='c'){b.s=[];b.n=[]}
 else if(m=='n'){const k=b.n.findIndex(t=>t.id==x.id);if(k>=0)b.n[k]=x;else if(b.n.length<30)b.n.push(x)}
 else if(m=='d')b.n=b.n.filter(t=>t.id!=x)}
window.bdRecv=(n,pm,out)=>{const m=pm.bd,live=!!(BD&&BP&&cur==n&&$('#bd.on'));if(out&&live)return;let x=null;
 if(m=='s'){if(!pm.s||!IDOK.test(String(pm.s.i)))return;x=bdClean({s:[pm.s]}).s[0];if(!x)return}
 else if(m=='n'){if(!pm.n||!IDOK.test(String(pm.n.id)))return;x=bdClean({n:[pm.n]}).n[0];if(!x)return}
 else if(m=='u'||m=='d'){if(!IDOK.test(String(pm.i)))return;x=String(pm.i)}
 else if(m!='c')return;
 if(live){bdApply(BD,m,x);bdApply(BP,m,x&&typeof x=='object'?cl(x):x);bdPaint();bdNotes()}
 else{const b=bdGet(n);bdApply(b,m,x);sS({bd:{...(S().bd||{}),['c:'+n]:b}})}
 if(cur==n)boardBar()};
function boardOpen(){if(!cur||blk(cur))return;BD=bdGet(cur);BP=cl(BD);BT='p';const e=ov('bd');e.classList.add('on');
 e.innerHTML=`<div class="top"><button class="ib" aria-label="Tutup papan" onclick="boardClose()">←</button><h3 style="min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">🧩 Papan · ${esc(cur)}</h3><button class="ib" aria-label="Kirim papan ke chat" onclick="boardSend()">📤</button></div>
 <div class="bdw" id="bdw"><div id="bds"><canvas id="bdc" aria-label="Kanvas gambar"></canvas></div></div>
 <div class="mu" style="text-align:center;font-size:11px;padding:4px 10px;background:var(--bg2)">${gOn()?'Papan tersinkron langsung dengan lawan chat ini':'Tersimpan di perangkat ini · kolaborasi langsung butuh server'}</div>
 <div class="bdt" id="bdt"></div>`;
 const c=$('#bdc');c.onpointerdown=bdDown;c.onpointermove=bdMove;c.onpointerup=c.onpointercancel=bdUp;
 bdTools();bdFit();bdNotes()}
function boardClose(){const e=$('#bd');if(e){e.classList.remove('on');e.innerHTML=''}BD=null;BP=null;BDR=null;boardBar()}
function bdTools(){const t=$('#bdt');if(!t)return;
 t.innerHTML=`<button class="ib${BT=='p'?' on':''}" aria-label="Pensil" onclick="bdTool('p')">✏️</button><button class="ib${BT=='e'?' on':''}" aria-label="Penghapus" onclick="bdTool('e')">🧽</button><span class="sep"></span>`+
 BCOL.map((c,i)=>`<button class="cl${i==BCI&&BT=='p'?' on':''}" aria-label="Warna ${i+1}" style="background:${c=='i'?ink():c}" onclick="bdCol(${i})"></button>`).join('')+'<span class="sep"></span>'+
 BWD.map((w,i)=>`<button class="bsz${i==BSI?' on':''}" aria-label="Ukuran ${i+1}" onclick="bdSize(${i})"><i style="width:${5+i*5}px;height:${5+i*5}px"></i></button>`).join('')+'<span class="sep"></span>'+
 `<button class="ib" aria-label="Urungkan" onclick="bdUndo()">↩️</button><button class="ib" aria-label="Tambah catatan" onclick="ntEdit(null)">📝</button><button class="ib" aria-label="Bersihkan papan" onclick="bdClear(this)">🗑️</button>`}
function bdTool(t){BT=t;bdTools()}function bdCol(i){BCI=i;BT='p';bdTools()}function bdSize(i){BSI=i;bdTools()}
function bdFit(){const w=$('#bdw'),s=$('#bds'),c=$('#bdc');if(!w||!s||!c)return;const cw=w.clientWidth-16,ch=w.clientHeight-16,W=Math.max(120,Math.min(cw,ch*GW/GH)),H=W*GH/GW,d=window.devicePixelRatio||1;
 s.style.width=W+'px';s.style.height=H+'px';s.style.setProperty('--bw',W+'px');s.style.setProperty('--bdbg',bgc());c.width=Math.round(W*d);c.height=Math.round(H*d);bdPaint()}
window.addEventListener('resize',()=>{if($('#bd.on'))bdFit()});
function bdStroke(x,s,k,from){const p=s.p;if(!p||p.length<2)return;x.save();x.lineCap=x.lineJoin='round';x.lineWidth=s.w*k;
 if(s.c=='e'){x.globalCompositeOperation='destination-out';x.strokeStyle='#000'}else x.strokeStyle=s.c=='i'?ink():s.c;
 x.beginPath();const a=from||0;x.moveTo(p[a]*k,p[a+1]*k);if(p.length<=a+2)x.lineTo(p[a]*k+.01,p[a+1]*k);for(let i=a+2;i<p.length;i+=2)x.lineTo(p[i]*k,p[i+1]*k);x.stroke();x.restore()}
function bdPaint(){const c=$('#bdc');if(!c||!BD)return;const x=c.getContext('2d'),k=c.width/GW;x.clearRect(0,0,c.width,c.height);BD.s.forEach(s=>bdStroke(x,s,k))}
function bdPt(e){const r=e.currentTarget.getBoundingClientRect();return[Math.round(num((e.clientX-r.left)/r.width*GW,0,GW,0)),Math.round(num((e.clientY-r.top)/r.height*GH,0,GH,0))]}
function bdDown(e){if(!BD||e.button>0)return;e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}
 const p=bdPt(e);BDR={c:BT=='e'?'e':BCOL[BCI],w:BWD[BSI]*(BT=='e'?2.4:1),p:[p[0],p[1]]};const c=e.currentTarget;bdStroke(c.getContext('2d'),BDR,c.width/GW)}
function bdMove(e){if(!BDR)return;e.preventDefault();const p=bdPt(e),a=BDR.p,n=a.length;if(Math.hypot(p[0]-a[n-2],p[1]-a[n-1])<3||n>=4000)return;a.push(p[0],p[1]);const c=e.currentTarget;bdStroke(c.getContext('2d'),BDR,c.width/GW,n-2)}
function bdUp(){if(!BDR)return;const s=BDR;BDR=null;if(!BD)return;const pts=BD.s.reduce((t,x)=>t+x.p.length,0)+s.p.length;
 if(BD.s.length>=500||pts>40000){T('Papan penuh, hapus sebagian coretan dulu');bdPaint();return}s.i=rid();BD.s.push(s);bdSave()}
function bdUndo(){if(!BD||!BD.s.length)return T('Tidak ada coretan');BD.s.pop();bdPaint();bdSave()}
function bdClear(b){if(!BD)return;if(!b.dataset.c){b.dataset.c=1;b.textContent='❓';T('Ketuk lagi untuk membersihkan papan');setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='🗑️'}},3000);return}BD.s=[];BD.n=[];bdPaint();bdNotes();bdSave();bdTools()}
function bdNotes(){const s=$('#bds');if(!s||!BD)return;s.querySelectorAll('.nt').forEach(e=>e.remove());BD.n.forEach(n=>{const el=document.createElement('div');el.className='nt';el.textContent=n.t||'…';el.style.cssText=`left:${n.x/10}%;top:${n.y/12.5}%;background:${n.c}`;el.setAttribute('role','button');el.setAttribute('aria-label','Catatan');el.onpointerdown=e=>ntDown(e,n,el);s.appendChild(el)})}
function ntDown(e,n,el){if(e.button>0)return;e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}const r=$('#bds').getBoundingClientRect(),st={x:e.clientX,y:e.clientY,ox:n.x,oy:n.y,m:0},end=()=>{el.onpointermove=el.onpointerup=el.onpointercancel=null};
 el.onpointermove=ev=>{const dx=ev.clientX-st.x,dy=ev.clientY-st.y;if(!st.m&&Math.hypot(dx,dy)<6)return;st.m=1;n.x=Math.round(num(st.ox+dx/r.width*GW,0,720,0));n.y=Math.round(num(st.oy+dy/r.height*GH,0,1100,0));el.style.left=n.x/10+'%';el.style.top=n.y/12.5+'%'};
 el.onpointerup=()=>{end();st.m?bdSave():ntEdit(n.id)};el.onpointercancel=()=>{end();if(st.m)bdSave()}}
function ntEdit(id){if(!BD)return;const n=id?BD.n.find(x=>x.id==id):null;if(!n&&BD.n.length>=30)return T('Maksimal 30 catatan');NEDC=n?NCOL.indexOf(n.c):0;
 sheet(`<h3>📝 ${n?'Edit catatan':'Catatan baru'}</h3><div class="pad" style="gap:8px"><textarea class="fld" id="ntx" maxlength="140" rows="3" placeholder="Tulis catatan…"></textarea><div class="cchips" id="ntc">${NCOL.map((c,i)=>`<button class="cl${i==NEDC?' on':''}" aria-label="Warna catatan ${i+1}" style="background:${c};width:34px;height:34px;border-radius:50%;border:3px solid ${i==NEDC?'var(--tx)':'transparent'}" onclick="ntCol(${i})"></button>`).join('')}</div><button class="btn" onclick="ntOk('${n?n.id:''}')">Simpan</button>${n?`<button class="btn g" onclick="ntDel('${n.id}')">Hapus catatan</button>`:''}</div>`);
 $('#ntx').value=n?n.t:''}
function ntCol(i){NEDC=i;document.querySelectorAll('#ntc button').forEach((b,j)=>b.style.borderColor=j==i?'var(--tx)':'transparent')}
function ntOk(id){const v=($('#ntx').value||'').trim();if(!v)return T('Catatan masih kosong');sheetX();if(id){const n=BD.n.find(x=>x.id==id);if(n){n.t=v;n.c=NCOL[NEDC]}}else BD.n.push({id:rid(),x:Math.round(200+Math.random()*300),y:Math.round(150+Math.random()*400),c:NCOL[NEDC],t:v});bdNotes();bdSave()}
function ntDel(id){sheetX();BD.n=BD.n.filter(x=>x.id!=id);bdNotes();bdSave()}
function bdExport(){const W=900,H=1125,k=W/GW,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=bgc();x.fillRect(0,0,W,H);
 const L=document.createElement('canvas');L.width=W;L.height=H;const lx=L.getContext('2d');BD.s.forEach(s=>bdStroke(lx,s,k));x.drawImage(L,0,0);
 BD.n.forEach(n=>{const fs=36*k,pad=.5*fs,bw=280*k,words=(n.t||'').split(/(\s+)/),lines=[];let cur_='';x.font=`${fs}px system-ui,sans-serif`;
  words.forEach(w=>{if(/\n/.test(w)){lines.push(cur_);cur_='';return}const t=cur_+w;if(x.measureText(t).width>bw-2*pad&&cur_.trim()){lines.push(cur_);cur_=w.trimStart()}else cur_=t});lines.push(cur_);
  const bh=Math.max(.12*GH*k,lines.length*fs*1.25+2*pad),px=n.x*k,py=n.y*k;x.save();x.shadowColor='#0006';x.shadowBlur=10;x.shadowOffsetY=3;x.fillStyle=n.c;x.beginPath();if(x.roundRect)x.roundRect(px,py,bw,bh,6);else x.rect(px,py,bw,bh);x.fill();x.restore();
  x.fillStyle='#1a1a2e';x.textBaseline='top';lines.forEach((l,i)=>x.fillText(l.trimEnd(),px+pad,py+pad+i*fs*1.25))});
 return c.toDataURL('image/jpeg',.82)}
function boardSend(){if(!BD)return;if(!BD.s.length&&!BD.n.length)return T('Papan masih kosong');const n=cur,d=bdExport();boardClose();tambah(n,{img:d},'📷 Foto');T('Papan dikirim sebagai foto')}
function boardBar(){const ch=$('#chat');if(!ch||!cur||!M[cur])return;const o=ch.querySelector('.bdbar');o&&o.remove();const b=bdGet(cur),tp=ch.querySelector('.top');if(!tp||(!b.s.length&&!b.n.length))return;
 tp.insertAdjacentHTML('afterend',`<button class="bdbar" onclick="boardOpen()"><span>🧩</span><b>Papan Bersama</b><span class="mu">${b.s.length} coretan · ${b.n.length} catatan</span><span>›</span></button>`)}

// ================= 5. STIKER =================
let SKM=0;
const packList=()=>Array.isArray(S().stk)?S().stk.filter(s=>s&&IDOK.test(String(s.id))&&typeof s.fid=='string'):[];
async function stkSheet(){if(blk(cur))return;SKM=0;stkDraw()}
function stkDraw(){const P=packList();sheet(`<h3>🏷️ Stikerku</h3><div class="cchips" style="padding:0 16px 4px"><button class="chip on" onclick="stkMake()">✂️ Dari foto</button>${window.nxSnd?nxSnd.chip():''}<button class="chip on" onclick="stkVideo()">🎞️ Dari video</button>${P.length?`<button class="chip${SKM?' on':''}" onclick="stkMg()">🗑️ Kelola</button>`:''}</div>`+(P.length?`<div class="stkg${SKM?' mg':''}">${P.map(s=>`<button class="stki" data-f="${s.fid}" aria-label="Stiker${s.snd?' bersuara':''}" onclick="stkTap('${s.id}')"><img alt="">${s.snd?'<i class="nx76b">🔊</i>':''}</button>`).join('')}</div>`:'<p class="mu" style="text-align:center;padding:18px">Belum ada stiker.<br>Buat dari fotomu (latar bisa dihapus) atau dari video pendek jadi stiker gerak.</p>'));
 document.querySelectorAll('#sheet .stki').forEach(async b=>{const u=await bUrl(b.dataset.f);const i=b.querySelector('img');if(u&&i&&b.isConnected)i.src=u})}
function stkMg(){SKM=!SKM;stkDraw()}
async function stkTap(id){const s=packList().find(x=>x.id==id);if(!s)return;
 if(SKM){await bDel(s.fid);sS({stk:packList().filter(x=>x.id!=id)});return stkDraw()}
 const b=await bGet(s.fid);if(!b)return T('Stiker tidak ditemukan di perangkat');const d=await blobData(b);if(!IMGR.test(d))return T('Stiker rusak');if(d.length>700e3)return T('Stiker terlalu besar');sheetX();const o={x:'🏷️ Stiker',stk:d};if(window.nxSnd&&nxSnd.on()&&nxSnd.ok(s.snd))o.snd=s.snd;tambah(cur,o,'🏷️ Stiker')}
async function stkAdd(blob,k,snd){const P=packList();if(P.length>=24){T('Paket penuh (maks. 24 stiker)');return false}const fid=await bPut(blob);const it={id:rid(),fid,k};if(window.nxSnd&&nxSnd.ok(snd))it.snd=snd;sS({stk:[...P,it]});return true}
async function stkSaveMsg(id){const m=fm(id);if(!m||!IMGR.test(m.stk||''))return;try{const b=await (await fetch(m.stk)).blob();if(await stkAdd(b,b.type=='image/gif'?'gif':'png',m.snd))T('Stiker disimpan ke paketmu')}catch(e){T('Gagal menyimpan stiker')}}

// ---- editor stiker dari foto ----
const SZ=320;let SK=null;
function stkMake(){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>25e6)return T('Foto terlalu besar');const u=URL.createObjectURL(f),g=new Image();g.onload=()=>{URL.revokeObjectURL(u);skOpen(g)};g.onerror=()=>{URL.revokeObjectURL(u);T('Foto tidak bisa dibuka')};g.src=u};i.click()}
function skOpen(img){sheetX();window.nxSnd&&nxSnd.reset();SK={img,z:1,ox:0,oy:0,step:1,mode:'e',br:18,tol:45,line:true,txt:'',rot:0,flip:false,flt:0,shp:0,emo:'',mask:null,src:null,hist:[],drag:null};
 const e=ov('sk');e.classList.add('on');e.innerHTML=`<div class="top"><button class="ib" aria-label="Tutup" onclick="skClose()">✕</button><h3>Stiker dari foto</h3></div><div class="skw"><canvas class="skc" id="skc" width="${SZ}" height="${SZ}"></canvas></div><div class="skp" id="skp"></div>`;
 const c=$('#skc');c.onpointerdown=skDown;c.onpointermove=skMove;c.onpointerup=c.onpointercancel=skUp;skPanel();skDraw()}
function skClose(){const e=$('#sk');if(e){e.classList.remove('on');e.innerHTML=''}SK=null}
function skBase(){const c=document.createElement('canvas');c.width=c.height=SZ;const x=c.getContext('2d'),im=SK.img,s=Math.max(SZ/im.width,SZ/im.height)*SK.z,w=im.width*s,h=im.height*s,odd=SK.rot%180,mx=((odd?h:w)-SZ)/2,my=((odd?w:h)-SZ)/2;SK.ox=num(SK.ox,-mx,mx,0);SK.oy=num(SK.oy,-my,my,0);x.fillStyle='#fff';x.fillRect(0,0,SZ,SZ);x.translate(SZ/2+SK.ox,SZ/2+SK.oy);x.rotate(SK.rot*Math.PI/180);if(SK.flip)x.scale(-1,1);x.drawImage(im,-w/2,-h/2,w,h);return c}
const FLT=[['Asli','none'],['Cerah','brightness(1.15) saturate(1.35)'],['Hitam putih','grayscale(1) contrast(1.1)'],['Sepia','sepia(.85)'],['Tajam','contrast(1.35) saturate(1.2)'],['Dingin','hue-rotate(18deg) saturate(1.1)']],SHP=['Asli','Bulat','Kotak membulat'],EMO=['','😂','😍','😎','🔥','❤️','😭','👑','✨'];
function skSet(k,v){if(!SK)return;if(k=='rot')SK.rot=(SK.rot+90)%360;else if(k=='flip')SK.flip=!SK.flip;else SK[k]=v;skPanel();skDraw()}
function skStyle(src){const c=document.createElement('canvas');c.width=c.height=SZ;const x=c.getContext('2d');if(SK.shp){x.beginPath();if(SK.shp==1)x.arc(SZ/2,SZ/2,SZ/2-4,0,7);else{const r=56,m=SZ-4;x.moveTo(4+r,4);x.arcTo(m,4,m,m,r);x.arcTo(m,m,4,m,r);x.arcTo(4,m,4,4,r);x.arcTo(4,4,m,4,r)}x.clip()}x.filter=FLT[SK.flt][1];x.drawImage(src,0,0);return c}
function skPanel(){const p=$('#skp');if(!p||!SK)return;setTimeout(()=>window.nxSnd&&nxSnd.mount());
 if(SK.step==1){p.innerHTML=`<div class="mu">Langkah 1/2 · Geser foto dan atur zoom sampai objeknya pas di kotak.</div><div class="rowx"><label for="skz">Zoom</label><input type="range" id="skz" min="1" max="3" step="0.02" value="${SK.z}" oninput="skZoom(this.value)"></div><div class="rowx"><button class="chip" onclick="skSet('rot')">↻ Putar</button><button class="chip ${SK.flip?'on':''}" onclick="skSet('flip')">⇋ Cermin</button></div><button class="btn" onclick="skNext()">Lanjut →</button>`;return}
 p.innerHTML=`<div class="mu">Langkah 2/2 · Hapus latar, lalu rapikan dengan kuas.</div><div class="rowx"><button class="btn g" style="flex:1" onclick="skAuto()">✨ Hapus latar otomatis</button></div><div class="rowx"><label for="skt">Toleransi</label><input type="range" id="skt" min="10" max="120" value="${SK.tol}" oninput="skTol(this.value)"></div><div class="mu" style="margin-top:-4px">Paling bagus untuk latar polos. Latar ramai? Rapikan pakai kuas.</div>
 <div class="rowx"><button class="chip ${SK.mode=='e'?'on':''}" onclick="skMode('e')">🧽 Hapus</button><button class="chip ${SK.mode=='r'?'on':''}" onclick="skMode('r')">🖌️ Pulihkan</button><button class="chip" aria-label="Urungkan" onclick="skUndo()">↩️ Urungkan</button></div><div class="rowx"><label for="skb">Kuas</label><input type="range" id="skb" min="6" max="46" value="${SK.br}" oninput="skBr(this.value)"></div>
 <div class="rowx"><label><input type="checkbox" ${SK.line?'checked':''} onchange="skLine(this.checked)"> Garis tepi putih</label><input class="fld" style="flex:1;min-width:120px" id="skx" maxlength="20" placeholder="Teks (opsional)" value="${esc(SK.txt).replace(/"/g,'&quot;')}" oninput="skTxt(this.value)"></div><div class="mu">Filter</div><div class="rowx">${FLT.map((a,i)=>`<button class="chip ${SK.flt==i?'on':''}" onclick="skSet('flt',${i})">${a[0]}</button>`).join('')}</div><div class="mu">Bentuk</div><div class="rowx">${SHP.map((a,i)=>`<button class="chip ${SK.shp==i?'on':''}" onclick="skSet('shp',${i})">${a}</button>`).join('')}</div><div class="mu">Tempel emoji</div><div class="rowx">${EMO.map(a=>`<button class="chip ${SK.emo==a?'on':''}" onclick="skSet('emo','${a}')">${a||'Tanpa'}</button>`).join('')}</div><div class="nx76"></div><button class="btn" onclick="skSave()">💾 Simpan ke paket</button>`}
function skZoom(v){SK.z=+v;skDraw()}
function skTol(v){if(SK)SK.tol=+v}function skBr(v){if(SK)SK.br=+v}function skLine(c){if(SK){SK.line=!!c;skDraw()}}function skTxt(v){if(SK){SK.txt=String(v).slice(0,20);skDraw()}}
function svLen(v){if(!SV)return;SV.len=+v;const e=$('#svlv');if(e)e.textContent=SV.len+' dtk'}
function skNext(){SK.src=skBase();SK.srcData=SK.src.getContext('2d').getImageData(0,0,SZ,SZ);SK.mask=new Uint8ClampedArray(SZ*SZ).fill(255);SK.hist=[];SK.step=2;skPanel();skDraw()}
function skMode(m){SK.mode=m;skPanel()}
function skPush(){SK.hist.push(SK.mask.slice());if(SK.hist.length>10)SK.hist.shift()}
function skUndo(){if(!SK||!SK.hist.length)return T('Tidak ada yang diurungkan');SK.mask=SK.hist.pop();skDraw()}
function skComp(){const c=document.createElement('canvas');c.width=c.height=SZ;const x=c.getContext('2d'),id=x.createImageData(SZ,SZ),s=SK.srcData.data,d=id.data,m=SK.mask;for(let i=0;i<SZ*SZ;i++){d[i*4]=s[i*4];d[i*4+1]=s[i*4+1];d[i*4+2]=s[i*4+2];d[i*4+3]=m[i]}x.putImageData(id,0,0);return c}
function skFinal(){const o=document.createElement('canvas');o.width=o.height=SZ;const x=o.getContext('2d'),comp=skStyle(skComp());
 if(SK.line){const sc=.88,w=SZ*sc,off=(SZ-w)/2,t=document.createElement('canvas');t.width=t.height=SZ;t.getContext('2d').drawImage(comp,off,off,w,w);const s=document.createElement('canvas');s.width=s.height=SZ;const sc2=s.getContext('2d');sc2.drawImage(t,0,0);sc2.globalCompositeOperation='source-in';sc2.fillStyle='#fff';sc2.fillRect(0,0,SZ,SZ);for(let a=0;a<28;a++){const r=a/28*Math.PI*2;x.drawImage(s,Math.cos(r)*6,Math.sin(r)*6)}x.drawImage(t,0,0)}else x.drawImage(comp,0,0);
 const tx=(SK.txt||'').trim();if(tx){let fs=36;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';do{x.font=`800 ${fs}px system-ui,sans-serif`;fs-=2}while(x.measureText(tx).width>SZ-24&&fs>12);x.lineWidth=7;x.strokeStyle='#111';x.strokeText(tx,SZ/2,SZ-14);x.fillStyle='#fff';x.fillText(tx,SZ/2,SZ-14)}if(SK.emo){x.font='58px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#000';x.fillText(SK.emo,SZ-42,44)}return o}
function skDraw(){const c=$('#skc');if(!c||!SK)return;const x=c.getContext('2d');x.clearRect(0,0,SZ,SZ);x.drawImage(SK.step==1?skBase():skFinal(),0,0)}
function skPt(e){const r=e.currentTarget.getBoundingClientRect();return[(e.clientX-r.left)/r.width*SZ,(e.clientY-r.top)/r.height*SZ]}
function skDown(e){if(!SK||e.button>0)return;e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}const p=skPt(e);
 if(SK.step==1)SK.drag={x:e.clientX,y:e.clientY,ox:SK.ox,oy:SK.oy,r:e.currentTarget.getBoundingClientRect().width/SZ};else{skPush();SK.drag={l:p};skBrush(p,p)}}
function skMove(e){if(!SK||!SK.drag)return;e.preventDefault();if(SK.step==1){SK.ox=SK.drag.ox+(e.clientX-SK.drag.x)/SK.drag.r;SK.oy=SK.drag.oy+(e.clientY-SK.drag.y)/SK.drag.r;skDraw()}else{const p=skPt(e);skBrush(SK.drag.l,p);SK.drag.l=p}}
function skUp(){if(SK)SK.drag=null}
function skBrush(a,b){const m=SK.mask,v=SK.mode=='e'?0:255,r=SK.br,st=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(r/2)));
 for(let s=0;s<=st;s++){const cx=a[0]+(b[0]-a[0])*s/st,cy=a[1]+(b[1]-a[1])*s/st;for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(SZ-1,Math.ceil(cy+r));y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(SZ-1,Math.ceil(cx+r));x++)if((x-cx)**2+(y-cy)**2<=r*r)m[y*SZ+x]=v}skDraw()}
function skAuto(){if(!SK||SK.step!=2)return;skPush();const W=SZ,d=SK.srcData.data,B=new Map(),add=i=>{const k=(d[i*4]>>3<<10)|(d[i*4+1]>>3<<5)|(d[i*4+2]>>3),e=B.get(k)||[0,0,0,0];e[0]+=d[i*4];e[1]+=d[i*4+1];e[2]+=d[i*4+2];e[3]++;B.set(k,e)};
 for(let i=0;i<W;i++){add(i);add((W-1)*W+i);add(i*W);add(i*W+W-1)}
 const refs=[...B.values()].sort((a,b)=>b[3]-a[3]).slice(0,4).map(e=>[e[0]/e[3],e[1]/e[3],e[2]/e[3]]),t2=SK.tol*SK.tol,near=i=>{for(const r of refs){const a=d[i*4]-r[0],b=d[i*4+1]-r[1],c=d[i*4+2]-r[2];if(a*a+b*b+c*c<=t2)return true}return false};
 const bg=new Uint8Array(W*W),q=new Int32Array(W*W);let h=0,t=0;const push=i=>{if(!bg[i]&&near(i)){bg[i]=1;q[t++]=i}};
 for(let i=0;i<W;i++){push(i);push((W-1)*W+i);push(i*W);push(i*W+W-1)}
 while(h<t){const i=q[h++],x=i%W,y=(i/W)|0;if(x>0)push(i-1);if(x<W-1)push(i+1);if(y>0)push(i-W);if(y<W-1)push(i+W)}
 const f=new Uint8ClampedArray(W*W);for(let y=0;y<W;y++)for(let x=0;x<W;x++){let s=0,n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=W)continue;s+=bg[yy*W+xx]?0:255;n++}f[y*W+x]=s/n}
 let gone=0;for(let i=0;i<W*W;i++){if(f[i]<SK.mask[i])SK.mask[i]=f[i];if(bg[i])gone++}
 skDraw();T(gone<W*W*.02?'Latar tidak terdeteksi, naikkan toleransi atau pakai kuas':gone>W*W*.9?'Hampir semua terhapus, turunkan toleransi':'Latar dihapus ✨')}
function skSave(){if(!SK||SK.step!=2)return;const f=skFinal(),o=document.createElement('canvas');o.width=o.height=256;o.getContext('2d').drawImage(f,0,0,256,256);
 o.toBlob(async b=>{if(!b)return T('Gagal membuat stiker');if(await stkAdd(b,'png',window.nxSnd&&nxSnd.data)){skClose();T('Stiker disimpan 🎉');stkSheet()}},'image/webp',.9)}

// ---- stiker gerak dari video (GIF) ----
function lzw(px,out){const mcs=8,clear=256,eoi=257;let cs=9,next=258,dict=new Map(),buf=0,bits=0,blkb=[];
 const emit=c=>{if(next>(1<<cs)&&cs<12)cs++;buf|=c<<bits;bits+=cs;while(bits>=8){blkb.push(buf&255);buf>>=8;bits-=8;if(blkb.length==255){out.push(255,...blkb);blkb=[]}}};
 out.push(mcs);const emitRaw=c=>{buf|=c<<bits;bits+=cs;while(bits>=8){blkb.push(buf&255);buf>>=8;bits-=8;if(blkb.length==255){out.push(255,...blkb);blkb=[]}}};
 emitRaw(clear);let pre=px[0];
 for(let i=1;i<px.length;i++){const k=px[i],key=pre<<8|k,v=dict.get(key);
  if(v!==undefined){pre=v;continue}
  emit(pre);
  if(next<4096){dict.set(key,next++)}else{emitRaw(clear);dict=new Map();cs=9;next=258}
  pre=k}
 emit(pre);emitRaw(eoi);if(bits>0){blkb.push(buf&255)}if(blkb.length){out.push(blkb.length,...blkb)}out.push(0)}
function gifEnc(frames,W,H,delay){const out=[],w16=v=>out.push(v&255,v>>8&255);'GIF89a'.split('').forEach(c=>out.push(c.charCodeAt(0)));w16(W);w16(H);out.push(0xF7,0,0);
 for(let i=0;i<256;i++){if(i<252)out.push(((i/42)|0)*51,Math.round((((i/6)|0)%7)*255/6),(i%6)*51);else out.push(0,0,0)}
 out.push(0x21,0xFF,0x0B);'NETSCAPE2.0'.split('').forEach(c=>out.push(c.charCodeAt(0)));out.push(3,1,0,0,0);
 const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 for(const f of frames){out.push(0x21,0xF9,4,4);w16(delay);out.push(0,0);out.push(0x2C);w16(0);w16(0);w16(W);w16(H);out.push(0);
  const ix=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x,t=BY[(y&3)*4+(x&3)]/16-.5;let r=Math.round((f[p*4]+t*51)/51),g=Math.round((f[p*4+1]+t*42.5)/42.5),b=Math.round((f[p*4+2]+t*51)/51);r=r<0?0:r>5?5:r;g=g<0?0:g>6?6:g;b=b<0?0:b>5?5:b;ix[p]=(r*7+g)*6+b}
  lzw(ix,out)}
 out.push(0x3B);return new Blob([new Uint8Array(out)],{type:'image/gif'})}
let SV=null;
function stkVideo(){const i=document.createElement('input');i.type='file';i.accept='video/*';i.onchange=()=>{const f=i.files[0];if(!f)return;if(f.size>80e6)return T('Video terlalu besar (maks. 80 MB)');svOpen(URL.createObjectURL(f))};i.click()}
function svOpen(url){sheetX();window.nxSnd&&nxSnd.reset();SV={url,dur:0,st:0,len:2,busy:0,blob:null,prev:''};const e=ov('sv');e.classList.add('on');
 e.innerHTML=`<div class="top"><button class="ib" aria-label="Tutup" onclick="svClose()">✕</button><h3>Stiker gerak dari video</h3></div><div class="skw"><div class="svv" id="svv"><video id="svid" src="${url}" muted playsinline loop preload="auto"></video></div></div><div class="skp" id="svp"></div>`;
 const v=$('#svid');v.onloadedmetadata=()=>{SV.dur=v.duration||0;svPanel();v.currentTime=0};v.onerror=()=>{T('Video tidak bisa dibuka di browser ini');svClose()}}
function svClose(){if(SV&&SV.url)URL.revokeObjectURL(SV.url);if(SV&&SV.prev)URL.revokeObjectURL(SV.prev);const e=$('#sv');if(e){e.classList.remove('on');e.innerHTML=''}SV=null}
function svPanel(){const p=$('#svp');if(!p||!SV)return;const mx=Math.max(0,SV.dur-.5);
 p.innerHTML=`<div class="mu">Pilih potongan 1–3 detik. Hasilnya GIF kecil yang berputar terus.</div><div class="rowx"><label for="svs">Mulai</label><input type="range" id="svs" min="0" max="${mx.toFixed(2)}" step="0.1" value="${SV.st}" oninput="svSt(this.value)"><span class="mu" id="svsv">${SV.st.toFixed(1)} dtk</span></div><div class="rowx"><label for="svl">Durasi</label><input type="range" id="svl" min="1" max="3" step="0.5" value="${SV.len}" oninput="svLen(this.value)"><span class="mu" id="svlv">${SV.len} dtk</span></div><div class="sbar" id="svb" hidden><i></i></div><div class="rowx"><button class="btn g" style="flex:1" onclick="svPlay()">▶ Pratinjau</button><button class="btn" style="flex:1" id="svgo" onclick="svMake()">🎞️ Buat stiker</button></div>`}
function svSt(v){SV.st=+v;$('#svsv').textContent=SV.st.toFixed(1)+' dtk';const x=$('#svid');if(x){x.pause();x.currentTime=SV.st}}
function svPlay(){const v=$('#svid');if(!v)return;v.currentTime=SV.st;v.play().catch(()=>{});setTimeout(()=>{if(v.isConnected)v.pause()},SV.len*1000)}
const seekTo=(v,t)=>new Promise(r=>{let d=0;const f=()=>{if(d)return;d=1;v.removeEventListener('seeked',f);r()};v.addEventListener('seeked',f);setTimeout(f,2500);v.currentTime=t});
async function svMake(){if(!SV||SV.busy)return;SV.busy=1;const v=$('#svid'),b=$('#svb'),g=$('#svgo');v.pause();b.hidden=false;g.disabled=true;g.textContent='Memproses…';
 try{const FPS=10,N=Math.max(4,Math.round(SV.len*FPS)),S0=180,cv=document.createElement('canvas');cv.width=cv.height=S0;const cx=cv.getContext('2d',{willReadFrequently:true}),side=Math.min(v.videoWidth,v.videoHeight),sx_=(v.videoWidth-side)/2,sy=(v.videoHeight-side)/2,fr=[];
  for(let i=0;i<N;i++){await seekTo(v,Math.min(SV.dur-.05,SV.st+i/FPS));cx.drawImage(v,sx_,sy,side,side,0,0,S0,S0);fr.push(cx.getImageData(0,0,S0,S0).data.slice());b.firstElementChild.style.width=Math.round((i+1)/N*70)+'%';await new Promise(r=>setTimeout(r,0))}
  const tries=[[S0,1],[144,1],[120,2]];let blob=null;
  for(const [s,skip] of tries){let use=fr,sz=S0;if(s!=S0){const c2=document.createElement('canvas');c2.width=c2.height=s;const x2=c2.getContext('2d',{willReadFrequently:true}),tmp=document.createElement('canvas');tmp.width=tmp.height=S0;const tx=tmp.getContext('2d');use=fr.map(d=>{tx.putImageData(new ImageData(d,S0,S0),0,0);x2.drawImage(tmp,0,0,s,s);return x2.getImageData(0,0,s,s).data});sz=s}
   if(skip>1)use=use.filter((_,i)=>i%skip==0);blob=gifEnc(use,sz,sz,Math.round(100/FPS*skip));b.firstElementChild.style.width='90%';await new Promise(r=>setTimeout(r,0));if(blob.size<=450e3)break}
  b.firstElementChild.style.width='100%';if(!blob||blob.size>700e3){T('Hasil terlalu besar, pilih durasi lebih pendek');SV.busy=0;g.disabled=false;g.textContent='🎞️ Buat stiker';return}
  SV.blob=blob;if(SV.prev)URL.revokeObjectURL(SV.prev);SV.prev=URL.createObjectURL(blob);
  $('#svv').innerHTML=`<img alt="Hasil stiker gerak" src="${SV.prev}">`;$('#svp').innerHTML=`<div class="mu">Hasil: ${Math.round(blob.size/1024)} KB · berputar terus</div><div class="nx76"></div><div class="rowx"><button class="btn g" style="flex:1" onclick="svRedo()">↺ Ulangi</button><button class="btn" style="flex:1" onclick="svSave()">💾 Simpan ke paket</button></div>`;window.nxSnd&&nxSnd.mount()}
 catch(e){T('Gagal membuat stiker gerak');SV&&(SV.busy=0);g&&(g.disabled=false,g.textContent='🎞️ Buat stiker')}
 if(SV)SV.busy=0}
function svRedo(){if(!SV)return;const u=SV.url;$('#svv').innerHTML=`<video id="svid" src="${u}" muted playsinline loop preload="auto"></video>`;SV.blob=null;const v=$('#svid');v.onloadedmetadata=()=>{svPanel();v.currentTime=SV.st}}
async function svSave(){if(!SV||!SV.blob)return;if(await stkAdd(SV.blob,'gif',window.nxSnd&&nxSnd.data)){svClose();T('Stiker gerak disimpan 🎉');stkSheet()}}

// ================= HOOK PEMULIHAN CADANGAN (dipanggil dari fitur3.js) =================
window.nxClean=(m,o)=>{
 if(m.cap&&typeof m.cap=='object'&&+m.cap.o){const c={o:num(m.cap.o,0,9e15,0),k:num(m.cap.k,0,9e15,0)||num(m.cap.o,0,9e15,0),x:esc(String(m.cap.x||'').replace(/&lt;/g,'<').slice(0,1000))};if(typeof m.cap.i=='string'&&IMGR.test(m.cap.i))c.i=m.cap.i;if(m.cap.n)c.n=1;o.cap=c;o.x='⏳ Kapsul Waktu'}
 const g=gClean(m.gm);if(g){o.gm=g;o.x=g.k=='ttt'?'🎮 Tic-Tac-Toe':g.k=='rps'?'✊ Suit':g.t=='j'?'🫣 Jujur':'🔥 Berani';if(g.k=='tod')g.q=esc(g.q.replace(/&lt;/g,'<'))}
 if(typeof m.stk=='string'&&IMGR.test(m.stk)){o.stk=m.stk;o.x='🏷️ Stiker';if(window.nxSnd&&nxSnd.ok(m.snd))o.snd=m.snd}};
window.nxCleanX=(x,o)=>{
 if(x.bd&&typeof x.bd=='object'){o.bd={};for(const k in x.bd)if(/^c:/.test(k)){const b=bdClean(x.bd[k]);if(b.s.length||b.n.length)o.bd[k]=b}}};

window.nxGifEnc=gifEnc;
Object.assign(window,{capSheet,capPick,capFoto,capSend,gameSheet,gmNew,gmTap,gmAgain,boardOpen,boardClose,boardSend,bdTool,bdCol,bdSize,bdUndo,bdClear,ntEdit,ntCol,ntOk,ntDel,stkSheet,stkMg,stkTap,stkSaveMsg,stkMake,stkVideo,skClose,skSet,skZoom,skTol,skBr,skLine,skTxt,svLen,skNext,skMode,skUndo,skAuto,skSave,skDraw,svClose,svSt,svPlay,svMake,svRedo,svSave});
})();
