// ChatHub fitur28: pop up pesan ala liquid glass + notifikasi sistem dengan tombol Balas / Tandai Sudah Dibaca.
(()=>{
const O=()=>({pop:1,isi:1,...(S().nf28||{})}),set=o=>sS({nf28:{...O(),...o}});
const teks=h=>{const t=document.createElement('template');t.innerHTML=String(h||'');return t.content.textContent};
const label=m=>m.once?'👁️ Foto sekali lihat':teks(m.x)||(m.vn?'🎤 Pesan suara':m.img?'📷 Foto':m.vid?'🎬 Video':m.file?'📎 File':m.loc?'📍 Lokasi':m.stk?'Stiker':'Pesan baru');
const terkunci=()=>!!document.querySelector('#lk.on');
// APK (Capacitor WebView) tidak punya Notification API / service worker: pakai jembatan native NxBridge.
const NB=()=>{try{return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.NxBridge||null}catch(e){return null}};
let nOk=null,nNo=0;
const nat=()=>!nNo&&!!NB();
let mutes={};
const cekN=async()=>{const b=NB();if(!b||nNo)return;try{nOk=!!(await b.notifState()).enabled}catch(e){nNo=1;return}try{mutes=(await b.getMutes()).mutes||{}}catch(e){}};
cekN();setInterval(cekN,4000);
const bolehNotif=()=>nat()?nOk===true:'Notification'in window&&Notification.permission=='granted';

// ---------- aksi ----------
function balas(n,v){v=v.trim();if(!v||!M[n])return;const lama=cur;let i=$('#mi'),temp=!i;
 if(temp){i=document.createElement('input');i.id='mi';i.hidden=true;document.body.appendChild(i)}
 const draf=i.value;cur=n;i.value=v;
 try{window.snd()}catch(e){T('Balasan gagal dikirim')}finally{cur=lama;temp?i.remove():i.value=draf;if(lama&&M[lama])draw()}
 dibaca(n)}
async function dibaca(n){const c=C.find(x=>x.n==n);if(c)c.u=0;save();list();tutup(n);
 try{const sb=window.NXO&&NXO.sb&&NXO.sb(),to=((window.NXO&&NXO.ids())||{})[n];if(!sb||!to||(S().tg||{})['Tanda baca']===false)return;
  const{data}=await sb.auth.getUser();if(data.user)await sb.from('messages').update({read_at:new Date().toISOString()}).eq('recipient',data.user.id).eq('sender',to).is('read_at',null)}catch(e){}}
function buka(n){tutup(n);document.querySelectorAll('#sub.on,#story.on').forEach(e=>e.classList.remove('on'));sheetX();if(tab!=0)sw(0);openChat(n)}

// ---------- pop up di dalam aplikasi ----------
let wadah;
const hitung={};
function tutup(n){hitung[n]=0;try{nat()&&NB().clear({tag:n}).catch(()=>{})}catch(e){}navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>r.getNotifications({tag:'chat:'+n})).then(l=>l.forEach(x=>x.close())).catch(()=>{});
 wadah&&[...wadah.children].filter(e=>e.dataset.n==n).forEach(hilang)}
function hilang(e){if(e.classList.contains('out'))return;clearTimeout(e._t);e.classList.add('out');setTimeout(()=>e.remove(),320)}
function popup(n,isi){if(!wadah){wadah=document.createElement('div');wadah.id='pop28';wadah.setAttribute('aria-live','polite');$('#app').appendChild(wadah)}
 [...wadah.children].filter(e=>e.dataset.n==n).forEach(e=>{clearTimeout(e._t);e.remove()});
 while(wadah.children.length>1)wadah.lastChild.remove();
 const e=document.createElement('div');e.className='pc28';e.dataset.n=n;
 e.innerHTML=`<div class="ph28" role="button" tabindex="0"><span class="pi28"><img src="icon-192.png" alt=""><sup></sup></span><span class="pm28"><span class="pa28"><b>ChatHub</b><i aria-label="Terverifikasi">✔</i><small>sekarang</small></span><strong></strong><span class="pt28"></span></span><span class="pg28">›</span></div>
 <div class="pb28"><button class="br28">💬 Balas</button><button class="rd28">🔕 Tandai Sudah Dibaca</button></div>
 <div class="pr28" hidden><input placeholder="Ketik balasan…" maxlength="1000" aria-label="Balasan"><button aria-label="Kirim">➤</button></div>`;
 const q=s=>e.querySelector(s);q('strong').textContent=n;q('.pt28').textContent=isi;q('sup').textContent=hitung[n]||1;
 const jadwal=()=>{clearTimeout(e._t);e._t=setTimeout(()=>hilang(e),7000)};
 q('.ph28').onclick=()=>buka(n);q('.ph28').onkeydown=v=>{if(v.key=='Enter')buka(n)};
 q('.rd28').onclick=()=>dibaca(n);
 q('.br28').onclick=()=>{clearTimeout(e._t);q('.pb28').hidden=true;q('.pr28').hidden=false;q('input').focus()};
 const kirim=()=>{const v=q('input').value;if(!v.trim())return;balas(n,v);T('Balasan terkirim')};
 q('.pr28 button').onclick=kirim;q('input').onkeydown=v=>{if(v.key=='Enter')kirim()};
 let y=null;e.addEventListener('touchstart',v=>{y=v.touches[0].clientY;v.stopPropagation()},{passive:true});
 e.addEventListener('touchend',v=>{if(y!=null&&y-v.changedTouches[0].clientY>40)hilang(e);y=null},{passive:true});
 wadah.prepend(e);jadwal();navigator.vibrate&&navigator.vibrate(60)}

// ---------- notifikasi sistem (layar kunci / bilah notifikasi) ----------
// token balasan dari server (untuk tombol Balas / Tandai Sudah Dibaca di notifikasi); kosong = tombol itu tidak dipasang
const rtC={};
async function rtUntuk(n){const X=window.NXO,id=X&&X.ids&&(X.ids()||{})[n],sb=X&&X.sb&&X.sb();
 if(!id||!sb||!window.NXOTP||!window.NX_API_BASE)return'';
 const c=rtC[n];if(c&&c.e>Date.now())return c.t;
 try{const r0=await sb.auth.getSession(),jwt=r0.data&&r0.data.session&&r0.data.session.access_token;if(!jwt)return'';
  const r=await Promise.race([NXOTP.post('/api/rt',{jwt,peer:String(id)}),new Promise(k=>setTimeout(()=>k(null),2500))]);
  const t=(r&&r.ok&&r.d&&r.d.rt)||'';if(t)rtC[n]={t,e:Date.now()+36e5};return t}catch(e){return''}}
async function sistem(n,isi){if(nat()){if(!bolehNotif())return false;if((mutes[n]||0)>Date.now())return false;
  try{const rt=await rtUntuk(n);await NB().notify({title:n,body:isi,tag:n,rt,api:rt?String(window.NX_API_BASE):'',group:false});return true}catch(e){return false}}
 if(!bolehNotif()||!navigator.serviceWorker)return false;
 try{const r=await navigator.serviceWorker.ready;await r.showNotification(n,{body:isi,icon:'icon-192.png',badge:'badge-96.png',tag:'chat:'+n,renotify:true,vibrate:[120,60,120],data:{n},
  actions:[{action:'reply',type:'text',title:'Balas',placeholder:'Ketik balasan…'},{action:'read',title:'Tandai Sudah Dibaca'}]});return true}catch(e){return false}}
navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.nx!='notif'||!M[d.n])return;
 if(terkunci())return;if(d.act=='reply'&&d.text)balas(d.n,d.text);else if(d.act=='read')dibaca(d.n);else buka(d.n)});

// ---------- deteksi pesan masuk ----------
function masuk(n,m){if(typeof isDnd=='function'&&isDnd())return;if((mutes[n]||0)>Date.now())return;if(((S().f8||{}).mu||{})[n]>Date.now()||(S().hid||[]).includes(n))return;
 const rahasia=((S().f8||{}).cl||[]).includes(n),isi=!O().isi||rahasia||terkunci()?'Pesan baru':label(m);
 hitung[n]=(hitung[n]||0)+1;
 if(document.hidden)return sistem(n,isi);
 const dibukaSekarang=cur==n&&$('#chat').classList.contains('on');
 if(O().pop&&!dibukaSekarang&&!terkunci()&&$('#main').classList.contains('on'))popup(n,isi)}
let akun=null,sejak=0,kenal=new Set();
setInterval(()=>{const a=guest?'tamu':uid;if(!a){akun=null;wadah&&(wadah.innerHTML='');return}
 if(a!==akun){akun=a;sejak=Date.now();kenal=new Set()}
 const tenang=Date.now()-sejak<5000; // riwayat yang baru dimuat tidak dianggap pesan baru
 for(const n in M){const baru=[];for(const m of M[n]){if(!m.id)m.id=rid();if(kenal.has(m.id))continue;kenal.add(m.id);if(!m.me&&!m.sys&&!m.del&&!m.sch)baru.push(m)}
  if(!tenang&&baru.length&&baru.length<6){if(baru.length>1)hitung[n]=(hitung[n]||0)+baru.length-1;masuk(n,baru[baru.length-1])}}},700);

// ---------- pengaturan ----------
const NP=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.PushNotifications;
const izin=async()=>{const P=NP();
 if(P){try{const c=await P.checkPermissions(),r=c.receive==='granted'?c:await P.requestPermissions();
  if(r.receive==='granted'){await P.register();try{localStorage.nxPushOk=1}catch(e){}T('Notifikasi diizinkan')}
  else T('Izin ditolak. Buka Pengaturan HP > Aplikasi > ChatHub > Notifikasi')}catch(e){T('Gagal meminta izin notifikasi')}return sub('not')}
 if(!('Notification'in window))return T(window.Capacitor?'APK ini dibuild tanpa Firebase (google-services.json), notifikasi belum tersedia':'Perangkat ini tidak mendukung notifikasi');const p=await Notification.requestPermission();T(p=='granted'?'Notifikasi diizinkan':'Izin ditolak. Ubah di pengaturan browser.');sub('not')};
window.nfIzin=izin;
window.nfTog=k=>{set({[k]:O()[k]?0:1});sub('not')};
window.nfCoba=async()=>{const n=Object.keys(M).find(x=>x!='Catatan Saya')||'ChatHub';hitung[n]=1;popup(n,'Kita ketemu nanti ya? 😊');
 await cekN();
 if(bolehNotif()){T('Notifikasi sistem muncul 5 detik lagi. Kunci layar untuk mencobanya.');setTimeout(()=>sistem(n,'Kita ketemu nanti ya? 😊'),5000)}else T('Izinkan notifikasi dulu untuk mencoba di layar kunci')};
const nfTulis=t=>{const e=document.getElementById('nfst');if(e)e.textContent=t};
function nfStatus(){const s=window.nxPushState?window.nxPushState():null;if(!s)return nfTulis('');
 nfTulis('Status HP ini: izin '+(nOk===false?'✖':'✔')+' · token FCM '+(s.tok?'✔':'✖')+' · tersimpan di server '+(s.saved?'✔':'✖')+(s.err?'\nMasalah: '+s.err:''))}
window.nfServer=async()=>{const X=window.NXO,sb=X&&X.sb&&X.sb();if(!sb||!window.NXOTP)return T('Belum tersambung ke server');
 let jwt='';try{const{data}=await sb.auth.getSession();jwt=data.session?data.session.access_token:''}catch(e){}
 if(!jwt)return T('Masuk dulu untuk mencoba');
 nfStatus();T('Mengirim… tutup aplikasi sekarang');nfTulis('Mengirim tes ke server… Tutup aplikasi (kembali ke layar utama) dan tunggu beberapa detik.');
 const r=await NXOTP.post('/api/push-test',{jwt,delay:6});
 nfTulis((r.d&&r.d.msg)||(r.ok?'Terkirim.':'Gagal menghubungi server'));T(r.ok?'Tes terkirim':'Tes gagal, lihat keterangan')};
const su=window.sub;window.sub=k=>{su(k);const b=$('#sub.on .body');if(k!='not'||!b)return;const o=O();
 const sak=(t,d,k)=>`<div class="row" style="cursor:default"><span class="m"><b>${t}</b><span class="mu">${d}</span></span><button class="tg ${o[k]?'on':''}" role="switch" aria-checked="${!!o[k]}" aria-label="${t}" onclick="nfTog('${k}')"></button></div>`;
 b.innerHTML='<div class="sec">Pesan masuk</div>'+sak('Pop up di aplikasi','Kartu di atas layar dengan tombol balas','pop')+sak('Tampilkan isi pesan','Matikan agar hanya tertulis “Pesan baru”','isi')
  +'<div class="sec">Notifikasi HP</div>'+rw('🔔','Izin notifikasi',(nat()?bolehNotif():(bolehNotif()||(()=>{try{return NP()&&localStorage.nxPushOk}catch(e){}})()))?'Sudah diizinkan':'Ketuk untuk mengizinkan','nfIzin()')+rw('🧪','Coba pop up & notifikasi','Lihat contohnya','nfCoba()')
  +(NP()?rw('📡','Tes notifikasi saat aplikasi tertutup','Dikirim lewat server (FCM)','nfServer()')+'<div class="mu" id="nfst" style="padding:6px 20px 16px;font-size:13px;line-height:1.5"></div>':'');
 if(NP())nfStatus()};
})();

// warna aksen notifikasi Android mengikuti tema
(()=>{const r=document.documentElement;
const kirim=()=>{const b=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.NxBridge,c=getComputedStyle(r).getPropertyValue('--ac').trim();
 if(b&&b.setAccent&&/^#[0-9a-f]{6}$/i.test(c))b.setAccent({color:c}).catch(()=>{})};
new MutationObserver(kirim).observe(r,{attributes:true,attributeFilter:['data-theme','data-gaya']});setTimeout(kirim,1500)})();
