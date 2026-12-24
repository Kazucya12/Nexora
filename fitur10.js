// ChatHub fitur10 — Emoji & GIF, dikte & baca pesan, daftar siaran, ekspor chat, kelola penyimpanan, QR & username, bahasa Indonesia/Inggris, lokasi langsung.
// Dimuat setelah fitur9.js. Data lokal.
(()=>{
'use strict';
const D=()=>S().f10||{},sv=o=>sS({f10:{...D(),...o}}),pl=s=>String(s||'').replace(/&lt;/g,'<'),LANG=()=>D().lg||'id';

// ---------- 9. Emoji & GIF ----------
const EM={'😀':'😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😎 🤩 🥳 😏 😢 😭 😡 🤯 😱 🤔 🙄 😴 🤗 😬 🥺 😤 😌 🤤 😈 😐 😑 😒 😓 😔 😕 😖 😗 😙 😚 😛 😜 😝 😞 😟 😠 😣 😥 😦 😧 😨 😩 😪 😫 😮 😯 😰 😲 😳 😵 😶 😷 😸 😹 😺 😻 😼 😽 😾 😿 🙀 🙁 🙃 🤐 🤑 🤒 🤓 🤕 🤖 🤠 🤡 🤢 🤥 🤦 🤧 🤨 🤪 🤫 🤬 🤭 🤮 🥱 🥲 🥴 🥵 🥶 💀 💩 🤡 🤢 🤥 👻 👼 👽','👍':'👍 👎 👌 ✌️ 🤞 🤝 🙏 👏 🙌 💪 👋 🤙 ☝️ 👈 👉 🫶 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 💕 💯 🔥 ✨ ⭐ 💥 👆 👇 👊 👐 🤌 🤍 🤎 🤏 🤘 🤚 🤛 🤜 🤟 💓 💖 💗 💘 💝 💞 💟 🙅 🙆 🙇 🙈 🙉 🙊 🙋 🙍 🙎 👦 👧 👨 👩 👪 👫 👬 👭 👮 👯 👰 👱 👲 👳 👴 👵 👶 👷 👸 💢 💣 💤 💦 💧 💨','🐶':'🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦋 🐢 🐙 🐬 🌸 🌹 🌻 🌴 🍀 🌈 ☀️ 🌙 🐀 🐁 🐂 🐃 🐄 🐅 🐆 🐇 🐈 🐉 🐊 🐋 🐌 🐍 🐎 🐏 🐐 🐑 🐒 🐓 🐕 🐖 🐗 🐘 🐚 🐛 🐜 🐝 🐞 🐟 🐠 🐡 🐣 🐤 🐥 🐩 🐪 🐫 🐲 🐳 🐴 🐺 🐽 🐾 🦀 🦂 🦃 🦄 🦅 🦆 🦇 🦈 🦉 🦌 🦍 🦎 🦏 🦐 🦑 🦒 🦓 🦔 🦕 🦖 🦗 🦘 🦙 🦚 🦛 🦜 🦝 🦞 🦟 🦠 🦡 🦢 🦣 🦤 🦥 🦦 🦧 🦨 🦩 🦪 🦫 🦬 🦭 🦮 🌰 🌱 🌲 🌳 🌵 🌶 🌷 🌺 🌼 🌽 🌾 🌿 🍁 🍂 🍃 🌍 🌎 🌏 🌐 🌑 🌒 🌓 🌔 🌕 🌖 🌗 🌘 🌚 🌛 🌜 🌝 🌞 🌟','🍔':'🍔 🍕 🍟 🌭 🍗 🍜 🍣 🍩 🍪 🎂 🍫 🍿 🍎 🍌 🍉 🍇 🍓 🥑 🥤 ☕ 🍺 🍷 🍚 🥟 🍢 🥭 🍄 🍅 🍆 🍈 🍊 🍋 🍍 🍏 🍐 🍑 🍒 🍖 🍘 🍙 🍛 🍝 🍞 🍠 🍡 🍤 🍥 🍦 🍧 🍨 🍬 🍭 🍮 🍯 🍰 🍱 🍲 🍳 🍴 🍵 🍶 🍸 🍹 🍻 🍼 🍽 🍾 🥐 🥒 🥓 🥔 🥕 🥖 🥗 🥘 🥙 🥚 🥛 🥜 🥝 🥞 🥠 🥡 🥢 🥣 🥥 🥦 🥧 🥨 🥩 🥪 🥫 🥬 🥮 🥯 🧀 🧁 🧂 🧃 🧄 🧅 🧆 🧇 🧈 🧉 🧊 🧋','⚽':'⚽ 🏀 🏈 🎾 🏐 🎮 🎲 🎯 🎸 🎧 🎬 📷 🚗 ✈️ 🚀 🏠 💡 📱 💻 🎁 🎉 🎈 💰 ⏰ 📚 ✏️ 🎀 🎂 🎃 🎄 🎅 🎆 🎇 🎊 🎋 🎌 🎍 🎎 🎏 🎐 🎑 🎒 🎓 🎔 🎕 🎖 🎗 🎘 🎙 🎚 🎛 🎜 🎝 🎞 🎟 🎠 🎡 🎢 🎣 🎤 🎥 🎦 🎨 🎩 🎪 🎫 🎭 🎰 🎱 🎳 🎴 🎵 🎶 🎷 🎹 🎺 🎻 🎼 🎽 🎿 🏁 🏂 🏃 🏄 🏅 🏆 🏇 🏉 🏏 🏑 🏒 🏓 🏔 🏕 🏖 🏗 🏘 🏙 🏚 🏛 🏜 🏝 🏞 🏟 🏡 🏢 🏣 🏤 🏥 🏦 🏧 🏨 🏩 🏪 🏫 🏬 🏭 🏮 🏯 🏰 🚁 🚂 🚃 🚄 🚅 🚆 🚇 🚈 🚉 🚊 🚋 🚌 🚍 🚎 🚏 🚐 🚑 🚒 🚓 🚔 🚕 🚖 🚘 🚙 🚚 🚛 🚜 🚝 🚞 🚟 🚠 🚡 🚢 🚣 🚤 💼 💽 💾 💿 📀 📁 📂 📃 📄 📅 📆 📇 📈 📉 📊 📋 📌 📍 📎 📏 📐 📑 📒 📓 📔 📕 📖 📗 📘 📙 📛 📜 📝 📞 📟 📠 📡 📢 📣 📤 📥 📦 📧 📨 📩 📪 📫 📬 📭 📮 📯 📰 📲 📳 📴 📵 📶 📸 📹 📺 📻 📼 🔊 🔋 🔌 🔍 🔎 🔏 🔐 🔑 🔒 🔓 🔔 🔕 🔖 🔗 🔘 🔙 🔚 🔛 🔜 🔝 🔞 🔟 🔠 🔡 🔢 🔣 🔤 🔥 🔦 🔧 🔨 🔩 🔪 🔫 🔬 🔭 🔮 🛴 🛵 🛶 🛷 🛸 🛹 🛺 🥇 🥈 🥉 🥊 🥋 🥌 🥍 🥎 🥏 🧩 🧪 🧫 🧬 🧭 🧮 🧯 🧰 🧱 🧲 🧳 🧴 🧵 🧶 🧷 🧸 🧹 🧺 🧻 🧼 🧽 🧾 🧿',
 '🏁':'🏁 🚩 🎌 🏴 🏳️ 🇮🇩 🇲🇾 🇸🇬 🇧🇳 🇹🇭 🇵🇭 🇻🇳 🇯🇵 🇰🇷 🇨🇳 🇮🇳 🇸🇦 🇦🇪 🇶🇦 🇹🇷 🇵🇸 🇪🇬 🇬🇧 🇺🇸 🇨🇦 🇧🇷 🇦🇷 🇫🇷 🇩🇪 🇮🇹 🇪🇸 🇵🇹 🇳🇱 🇧🇪 🇨🇭 🇸🇪 🇳🇴 🇷🇺 🇺🇦 🇦🇺 🇳🇿 🇿🇦 🇳🇬 🇲🇦 🇲🇽'},
 ER=()=>D().er||[],emKeys=Object.keys(EM);
function emSheet(t=emKeys[0]){const g=t=='🕘'?ER():t=='GIF'?[]:EM[t].split(' ');
 sheet(`<h3>😊 Emoji & GIF</h3><div class="tlc">${['🕘',...emKeys,'GIF'].map(k=>`<button class="chip${k==t?' on':''}" onclick="emSheet('${k}')">${k}</button>`).join('')}</div>`+(t=='GIF'?`<div class="pad" style="gap:8px;flex:none"><button class="btn g" onclick="gifPick()">🎞️ Pilih GIF dari perangkat</button><input class="fld" id="gu" placeholder="Atau tempel tautan GIF"><button class="btn" onclick="gifLink()">Kirim tautan</button><p class="mu">Pencarian GIF (Tenor/Giphy) butuh kunci API.</p></div>`:`<div class="emg">${g.map(e=>`<button onclick="emAdd('${e}')">${e}</button>`).join('')||'<p class="mu">Belum ada.</p>'}</div>`))}
function emAdd(e){const i=$('#mi');if(!i)return;const p=i.selectionStart==null?i.value.length:i.selectionStart;i.value=i.value.slice(0,p)+e+i.value.slice(i.selectionEnd==null?p:i.selectionEnd);i.dispatchEvent(new Event('input'));sv({er:[e,...ER().filter(x=>x!=e)].slice(0,24)})}
function gifPick(){const f=document.createElement('input');f.type='file';f.accept='image/gif';f.onchange=()=>{const x=f.files[0];if(!x)return;if(x.size>3e6)return T('GIF maksimal 3 MB');const r=new FileReader();r.onload=()=>{sheetX();tambah(cur,{id:rid(),img:r.result},'🎞️ GIF')};r.readAsDataURL(x)};f.click()}
function gifLink(){const u=$('#gu').value.trim();if(!/^https?:\/\/[^\s<>"']+$/.test(u))return T('Tautan tidak valid');sheetX();tambah(cur,{id:rid(),x:esc(u)},esc(u))}

// ---------- 10. Dikte & baca pesan ----------
let SR=null;
function dikte(){const R=window.SpeechRecognition||window.webkitSpeechRecognition,i=$('#mi');if(!R||!i)return T('Dikte tidak didukung di browser ini');if(SR){SR.stop();return}
 SR=new R();SR.lang=LANG()=='en'?'en-US':'id-ID';SR.interimResults=true;SR.continuous=true;const b=i.value;
 SR.onresult=e=>{let t='';for(let k=0;k<e.results.length;k++)t+=e.results[k][0].transcript;i.value=(b?b+' ':'')+t;i.dispatchEvent(new Event('input'))};
 SR.onend=()=>{SR=null;T('Dikte selesai')};SR.onerror=()=>T('Mikrofon tidak bisa dipakai');try{SR.start();T('Silakan bicara… buka Dikte lagi untuk berhenti')}catch(e){SR=null}}
function baca(id){const m=fm(id);if(!m||!m.x||!window.speechSynthesis)return T('Baca pesan tidak didukung');if(speechSynthesis.speaking){speechSynthesis.cancel();return}const u=new SpeechSynthesisUtterance(pl(m.x).replace(/<[^>]*>/g,''));u.lang=LANG()=='en'?'en-US':'id-ID';speechSynthesis.speak(u)}

// ---------- 11. Daftar siaran ----------
const BL=()=>D().bl||[];
function blPage(){hal2('Daftar siaran',BL().map(b=>`<button class="row" onclick="blOpen('${b.id}')"><span class="ico">📣</span><span class="m"><b>${esc(b.n)}</b><span class="mu">${b.m.length} penerima</span></span>›</button>`).join('')+rw('＋','Daftar siaran baru','','blNew()'))}
function blNew(id){const b=BL().find(x=>x.id==id)||{n:'',m:[]};sheet(`<h3>📣 ${id?'Ubah':'Baru'} daftar siaran</h3><div class="pad" style="gap:8px;flex:none"><input class="fld" id="bn" maxlength="24" placeholder="Nama daftar" value="${esc(b.n)}">${K.map(k=>`<label class="chk"><input type="checkbox" class="bk" value="${k}" ${b.m.includes(k)?'checked':''}> ${k}</label>`).join('')||'<p class="mu">Tambah kontak dulu.</p>'}<button class="btn" onclick="blSave('${id||''}')">Simpan</button></div>`)}
function blSave(id){const n=bersih($('#bn').value),m=[...document.querySelectorAll('.bk:checked')].map(e=>e.value);if(!n||!m.length)return T('Isi nama dan pilih penerima');sv({bl:id?BL().map(b=>b.id==id?{...b,n,m}:b):[...BL(),{id:rid(),n,m}]});sheetX();blPage()}
function blOpen(id){const b=BL().find(x=>x.id==id);if(!b)return;sheet(`<h3>📣 ${esc(b.n)}</h3><p class="mu" style="padding:0 16px">${b.m.map(esc).join(', ')}</p><div class="pad" style="gap:8px;flex:none"><textarea class="fld" id="bt" maxlength="2000" placeholder="Tulis pesan siaran"></textarea><button class="btn" onclick="blSend('${id}')">Kirim ke ${b.m.length} penerima</button><button class="btn g" onclick="blNew('${id}')">Ubah penerima</button><button class="btn g" onclick="blDel('${id}')">Hapus daftar</button></div>`)}
function blSend(id){const b=BL().find(x=>x.id==id),v=$('#bt').value.trim();if(!b||!v)return T('Tulis pesan dulu');let n=0;b.m.forEach(k=>{if(blk(k))return;if(!((window.NXO&&NXO.ids())||{})[k])return;if(!C.some(c=>c.n==k)){C.unshift({n:k,m:'',t:now()});M[k]=M[k]||[]}tambah(k,{id:rid(),x:esc(v),bc:1},esc(v));n++});sheetX();T('Siaran terkirim ke '+n+' kontak')}
function blDel(id){sv({bl:BL().filter(b=>b.id!=id)});sheetX();blPage()}

// ---------- 12. Ekspor chat ----------
function expChat(){const n=cur,L=(M[n]||[]).filter(m=>!m.sch).map(m=>{const w=m.sys?'':m.me?'Kamu':n,c=m.del?'(pesan dihapus)':m.sys?pl(m.x):m.x?pl(m.x):m.img?'[Foto]':m.vid?'[Video]':m.vn?'[Pesan suara]':m.file?'[Dokumen: '+m.file.name+']':m.loc?'[Lokasi]':m.poll?'[Polling: '+pl(m.poll.q)+']':m.stk?'[Stiker]':'[Lampiran]';return`[${m.t}] ${w?w+': ':''}${c.replace(/<[^>]*>/g,'')}`});
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([`Chat ChatHub dengan ${n}\n\n`+L.join('\n')],{type:'text/plain'}));a.download='chat-'+n.replace(/\s+/g,'-')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);T('Chat diekspor')}

// ---------- 13. Kelola penyimpanan ----------
const med=m=>m.img||m.vid||m.vn||m.file;
async function stoPage(){let q='';try{const e=await navigator.storage.estimate();q=`${(e.usage/1048576).toFixed(1)} MB dari ${(e.quota/1048576).toFixed(0)} MB`}catch(e){}
 const L=Object.keys(M).map(n=>{const a=M[n],b=a.filter(med).length,s=(JSON.stringify(a).length+a.reduce((t,m)=>t+(m.file?m.file.size:0),0))/1024;return[n,b,s]}).sort((x,y)=>y[2]-x[2]);
 hal2('Kelola penyimpanan',`<p class="mu" style="padding:12px 16px">${q?'Terpakai: '+q+'<br>':''}Ukuran video tidak dihitung.</p>`+(L.map(x=>`<button class="row" onclick="stoAsk('${x[0]}')"><span class="m"><b>${esc(x[0])}</b><span class="mu">${x[1]} media · ${x[2]>1024?(x[2]/1024).toFixed(1)+' MB':Math.round(x[2])+' KB'}</span></span><span>🧹</span></button>`).join('')||'<p class="mu" style="padding:16px">Belum ada data.</p>'))}
function stoAsk(n){sheet(`<h3>Hapus media ${esc(n)}?</h3><p class="mu" style="padding:0 16px">Foto, video, suara, dan dokumen dihapus dari perangkat. Teks tetap ada.</p>`+sr('🧹','Ya, hapus media','',`stoClr('${n}')`))}
function stoClr(n){(M[n]||[]).forEach(m=>{if(!med(m))return;payFid(m).forEach(bDel);['img','vid','vn','file'].forEach(k=>delete m[k]);m.gone=1});save();if(cur==n)draw();list();stoPage();T('Media dihapus')}

// ---------- 14. QR & username ----------
const un=()=>me.toLowerCase().replace(/[^a-z0-9]/g,'')||'pengguna';
function ldQR(cb){if(window.qrcode)return cb();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';s.onload=cb;s.onerror=()=>{const b=$('#qrb');b&&(b.textContent='QR butuh internet untuk dimuat')};document.head.appendChild(s)}
function qrOpen(){hal2('Kode QR & username',`<div class="center" style="flex:none"><div id="qrb" class="qrb">Memuat…</div><b>@${un()}</b><span class="mu">Minta temanmu memindai kode ini</span></div>`+rw('📷','Pindai QR','','qrScan()')+`<div class="pad" style="gap:8px;flex:none"><input class="fld" id="qa" maxlength="30" placeholder="Tambah kontak lewat username"><button class="btn" onclick="qrAdd()">Tambah</button></div>`);
 ldQR(()=>{const q=qrcode(0,'M');q.addData(location.origin+location.pathname+'#add='+un());q.make();const b=$('#qrb');b&&(b.innerHTML='<img alt="Kode QR" src="'+q.createDataURL(6,4)+'">')})}
function qrAdd(v){const n=bersih(String(v||$('#qa').value).replace(/^@/,''));if(!n)return T('Isi username dulu');return T('Server belum tersambung, coba lagi sebentar untuk menambahkan @'+n)}
async function qrScan(){
 try{if(!window.jsQR)await new Promise((ok,no)=>{const j=document.createElement('script');j.src='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';j.onload=ok;j.onerror=()=>{j.remove();no()};document.head.appendChild(j)})}catch(e){return T('Pemindai gagal dimuat, cek internet')}
 let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){return T('Kamera tidak bisa dipakai, cek izin kamera')}
 sheet('<h3>Pindai QR</h3><video id="qsv" playsinline autoplay muted style="width:100%;border-radius:14px;max-height:50vh"></video>');
 const v=$('#qsv'),c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});v.srcObject=s;
 const stop=()=>s.getTracks().forEach(t=>t.stop());
 const frame=()=>{
  if(!v.isConnected||!$('#sheet.on'))return stop();
  if(v.videoWidth){const k=Math.min(1,800/v.videoWidth);c.width=v.videoWidth*k|0;c.height=v.videoHeight*k|0;g.drawImage(v,0,0,c.width,c.height);
   const q=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height),m=q&&/#add=([a-z0-9_]+)/i.exec(q.data);
   if(m){stop();sheetX();return window.qrAdd(m[1])}}
  setTimeout(frame,200);
 };
 frame()}

// ---------- 15. Bahasa ----------
const EN={'Chat':'Chats','Panggilan':'Calls','Komunitas':'Communities','Profil':'Profile','Pengaturan':'Settings','Kirim':'Send','Batal':'Cancel','Simpan':'Save','Tutup':'Close','Kembali':'Back','Foto':'Photo','Video':'Video','Dokumen':'Document','Lokasi':'Location','Kontak':'Contact','Jadwalkan':'Schedule','Akun':'Account','Privasi & Keamanan':'Privacy & Security','Tema & Personalisasi':'Theme & Personalization','Notifikasi':'Notifications','Penyimpanan':'Storage','Bantuan':'Help','Edit Profil':'Edit Profile','Bagikan':'Share','Keluar dari akun':'Log out','Semua':'All','Tak terjawab':'Missed','Masuk':'Sign in','Keluar':'Outgoing','Pribadi':'Personal','Grup':'Groups','Saluran':'Channels','Balas':'Reply','Salin':'Copy','Teruskan':'Forward','Sematkan':'Pin','Pilih':'Select','Hapus untuk saya':'Delete for me','Hapus untuk semua':'Delete for everyone','Edit pesan':'Edit message','Tandai favorit':'Star message','Terjemahkan':'Translate','Ingatkan saya':'Remind me','Info pesan':'Message info','Cari di percakapan':'Search in chat','Pesan berbintang':'Starred messages','Media, tautan & dokumen':'Media, links & docs','Pesan menghilang':'Disappearing messages','Kode keamanan':'Security code','Wallpaper chat ini':'Chat wallpaper','Ringkas obrolan':'Summarize chat','Sembunyikan chat':'Hide chat','Blokir':'Block','Laporkan':'Report','Hapus isi chat ini':'Clear this chat','Info grup':'Group info','Folder':'Folder','Bisukan':'Mute','Arsipkan':'Archive','Kunci chat':'Lock chat','Balas cepat':'Quick replies','Statistik chat':'Chat statistics','Mode fokus':'Focus mode','Selamat Datang 👋':'Welcome 👋','Masuk untuk melanjutkan':'Sign in to continue','Daftar':'Sign up','Lupa kata sandi?':'Forgot password?','Belum punya akun? Daftar':"No account? Sign up",'Sudah punya akun? Masuk':'Have an account? Sign in','Terhubung dengan Semua Orang':'Connect with Everyone','Mulai':'Start','Lewati':'Skip','Lanjutkan':'Continue','Verifikasi':'Verify','Verifikasi Akun':'Verify Account','Lengkapi Profilmu':'Complete Your Profile','Story Kamu':'Your Story','Tambah':'Add','Belum ada obrolan.':'No chats yet.','Belum ada riwayat panggilan':'No call history','Belum ada komunitas':'No communities','Buat Komunitas':'Create Community','Jadwalkan pesan':'Schedule message','Polling':'Poll','Buat polling':'Create poll','Kirim polling':'Send poll','Terjemahan otomatis':'Auto translate','Terjadwal & Pengingat':'Scheduled & Reminders','Pesan terjadwal':'Scheduled messages','Pengingat pesan':'Message reminders','Sekali lihat':'View once','Dikte':'Dictate','Lokasi langsung':'Live location','Daftar siaran':'Broadcast lists','Kode QR & username':'QR code & username','Kelola penyimpanan':'Manage storage','Bersihkan penyimpanan':'Clean up storage','Ekspor chat':'Export chat','Pindai QR':'Scan QR','Bahasa':'Language','Kunci aplikasi':'App lock','Tema':'Theme','Gelap':'Dark','Terang':'Light','Warna Aksen':'Accent color','Wallpaper Chat':'Chat wallpaper','Hapus Data Lokal':'Delete local data','Undang Teman':'Invite friends','Grup Baru':'New group','Chat tersembunyi':'Hidden chats','Pesan suara':'Voice message','Kamera':'Camera','Lampiran':'Attachment','Keluar grup':'Leave group','Tambah anggota':'Add members','Tautan undangan':'Invite link','Ubah nama':'Rename','Ubah deskripsi':'Edit description','Ganti foto':'Change photo','Cari pesan':'Search messages','Semua obrolan':'All chats','Kapsul Waktu':'Time Capsule','Game':'Games','Papan':'Board','Stiker':'Stickers','Kirim ke semua':'Send to all','Selesai':'Done','Tunda 10 mnt':'Snooze 10 min','Buka':'Open','Hapus':'Delete','Aktif':'On','Mati':'Off'},
 ATT=['placeholder','aria-label','title'],OR=new WeakMap();let busy=0,qd=0;
function trN(n,en){if(n.nodeType==3){const t=n.nodeValue,k=t.trim();if(!k)return;if(en){const o=OR.get(n);if(o&&o.tr==t)return;if(EN[k]){OR.set(n,{o:t,tr:t.replace(k,EN[k])});n.nodeValue=t.replace(k,EN[k])}}else{const o=OR.get(n);if(o&&n.nodeValue==o.tr){n.nodeValue=o.o}OR.delete(n)}return}
 if(n.nodeType!=1||n.closest&&n.closest('.msgs,#cl,script,style,textarea'))return;
 ATT.forEach(a=>{const v=n.getAttribute(a);if(!v)return;const k=v.replace(/^🔍\s*/,''),m=n.__a||(n.__a={});if(en){if(EN[k]&&m[a]===undefined){m[a]=v;n.setAttribute(a,v.replace(k,EN[k]))}}else if(m[a]!==undefined){n.setAttribute(a,m[a]);delete m[a]}});
 n.childNodes.forEach(c=>trN(c,en))}
function trAll(){if(busy)return;busy=1;try{const en=LANG()=='en';document.documentElement.lang=en?'en':'id';trN($('#app'),en)}finally{busy=0}}
new MutationObserver(()=>{if(qd)return;qd=1;requestAnimationFrame(()=>{qd=0;LANG()=='en'&&trAll()})}).observe(document.body,{childList:true,subtree:true});
function lgSheet(){sheet('<h3>🌐 Bahasa / Language</h3>'+[['id','Bahasa Indonesia'],['en','English']].map(l=>sr(LANG()==l[0]?'●':'○',l[1],'',`lgSet('${l[0]}')`)).join('')+'<p class="mu" style="padding:8px 16px">Teks buatan pengguna tidak diterjemahkan. Sebagian layar mungkin tetap berbahasa Indonesia.</p>')}
function lgSet(l){sv({lg:l});sheetX();trAll();try{render()}catch(e){}}

// ---------- 16. Lokasi langsung ----------
let LW=null,LT=0;
function llSheet(){sheet('<h3>📡 Lokasi langsung</h3>'+[['15 menit',9e5],['1 jam',36e5],['8 jam',288e5]].map(a=>sr('📡',a[0],'',`llStart(${a[1]})`)).join('')+'<p class="mu" style="padding:8px 16px">Lokasi diperbarui di perangkat ini; penerima sungguhan butuh server.</p>')}
function llStart(ms){if(!navigator.geolocation)return T('Lokasi tidak didukung');const n=cur;navigator.geolocation.getCurrentPosition(p=>{tambah(n,{id:rid(),loc:{lat:p.coords.latitude,lng:p.coords.longitude},ll:Date.now()+ms},'📡 Lokasi langsung');llWatch()},()=>T('Izin lokasi ditolak'),{enableHighAccuracy:true,timeout:10000})}
// kirim posisi terbaru ke lawan bicara (maks 1x/20 dtk, dan hanya bila bergeser >=20 m atau sudah 2 menit)
function llPush(n,m){if(!m.me||!window.llSend)return;const t=Date.now(),L=m.loc;if(!m.ls){m.ls={t,la:L.lat,lo:L.lng};return}
 const q=m.ls,dy=(L.lat-q.la)*111320,dx=(L.lng-q.lo)*111320*Math.cos(L.lat*Math.PI/180),far=Math.hypot(dx,dy)>=20;
 if(t-q.t<2e4||(!far&&t-q.t<12e4))return;m.ls={t,la:L.lat,lo:L.lng};llSend(n,m.id,L)}
function llWatch(){if(LW!==null||!navigator.geolocation)return;LW=navigator.geolocation.watchPosition(p=>{const t=Date.now();if(t-LT<8e3)return;LT=t;let a=0;for(const n in M)for(const m of M[n])if(m.ll>t){m.loc={lat:p.coords.latitude,lng:p.coords.longitude};a=1;llPush(n,m)}if(a){save();cur&&keep(draw)}else llStop()},()=>{},{enableHighAccuracy:true,maximumAge:5e3})}
function llStop(){if(LW!==null){navigator.geolocation.clearWatch(LW);LW=null}}
function llOff(id){const m=fm(id);if(!m)return;m.ll=Date.now();if(window.llSend&&m.me)for(const n in M)if(M[n].includes(m)){llSend(n,m.id,null,1);break}save();keep(draw);T('Berbagi lokasi dihentikan')}
setTimeout(()=>{if(!guest&&!uid)return;for(const n in M)if(M[n].some(m=>m.ll>Date.now()))return llWatch()},2500);

// ---------- kait ----------
const bub0=window.bub;
window.bub=m=>{let h=bub0(m);if(!m||m.sys||m.del)return h;{const e=m.ll||m.lv;if(e)h=h.replace('<small>',()=>`<small>📡 ${e>Date.now()?'Langsung hingga '+new Date(e).toTimeString().slice(0,5)+(!m.me&&m.lu?' (diperbarui '+new Date(m.lu).toTimeString().slice(0,5)+')':''):'Berakhir'} · `)}if(m.bc)h=h.replace('<small>','<small>📣 ');return h};
const op0=window.openChat;window.openChat=n=>{op0(n);const v=$('#chat .inp [aria-label="Pesan suara"]');v&&!$('#chat [aria-label="Emoji"]')&&v.insertAdjacentHTML('beforebegin','<button class="ib" aria-label="Emoji" onclick="emSheet()">😊</button>')};
const at0=window.attSheet;window.attSheet=()=>{at0();const g=$('#sheet .ag2');g&&g.insertAdjacentHTML('beforeend','<button onclick="sheetX();dikte()"><span>🎙️</span>Dikte</button><button onclick="sheetX();llSheet()"><span>📡</span>Lokasi langsung</button>')};
const ma0=window.mact;window.mact=(ev,id)=>{ma0(ev,id);const m=fm(id),b=$('#sheet.on .sbox');if(!b||!m||m.del||m.sys)return;let r='';if(m.x&&!m.sch)r+=sr('🔊','Bacakan','',`baca('${id}')`);if(m.ll>Date.now())r+=sr('🛑','Hentikan lokasi langsung','',`llOff('${id}')`);if(!r)return;const x=b.querySelector('.rxr');x?x.insertAdjacentHTML('afterend',r):b.insertAdjacentHTML('afterbegin',r)};
const cm0=window.cmenu;window.cmenu=()=>{cm0();const r=$('#sheet .sbox .row');r&&r.insertAdjacentHTML('afterend',sr('📤','Ekspor chat','Simpan sebagai .txt','expChat()'))};
const rd0=window.render;window.render=()=>{rd0();const c=$('#p3 .card');c&&c.insertAdjacentHTML('afterend',rw('📣','Daftar siaran','Satu pesan ke banyak kontak','blPage()')+rw('🔳','Kode QR & username','Tambah kontak lebih cepat','qrOpen()')+rw('🧹','Bersihkan penyimpanan','Ukuran & hapus media per chat','stoPage()')+rw('🌐','Bahasa / Language',LANG()=='en'?'English':'Bahasa Indonesia','lgSheet()'));trAll()};
Object.assign(window,{emSheet,emAdd,gifPick,gifLink,dikte,baca,blPage,blNew,blSave,blOpen,blSend,blDel,expChat,stoPage,stoAsk,stoClr,qrOpen,qrAdd,qrScan,lgSheet,lgSet,llSheet,llStart,llOff});
})();
