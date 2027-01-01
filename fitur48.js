// ChatHub fitur48 — isi menu + (dulu Beranda/Explore), profil premium, Vault, Living Messages, Together, Theme Studio, AI
(()=>{
const q=s=>document.querySelector(s),X=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P={
'🤖':'M5 9h14v10H5zM12 9V5M9 14h.01M15 14h.01M2 13v3M22 13v3',
'🗄️':'M4 7h16v13H4zM9 7V4h6v3M12 12v3',
'✨':'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 17v4M17 19h4',
'🎬':'M4 5h16v14H4zM10 9l5 3-5 3z',
'🔎':'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l5 5',
'🎨':'M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3c5 0 2-12-6-12M7.5 11h.01M10 7.5h.01M15 7.5h.01',
'👥':'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7M3 20c0-8 12-8 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2 1 3 3 3 6',
'📢':'M4 10v4h3l9 5V5l-9 5zM19 9v6M8 14l1 6h3',
'🎮':'M7 7h10c5 0 6 12 2 11l-3-3H8l-3 3C1 19 2 7 7 7M8 9v4M6 11h4M16 11h.01',
'⭕':'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8',
'📞':'M5 4h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-10 2-18-6-16-16',
'🖼️':'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15 8h.01',
'📚':'M6 3h12v18l-6-4-6 4z',
'🏅':'M12 3a6 6 0 1 0 0 12a6 6 0 0 0 0-12M9 14l-2 7 5-3 5 3-2-7',
'❓':'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M9 9c0-4 7-3 5 1l-2 2v2M12 17h.01',
'⚙️':'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3'};
const ico=(d,c='')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const card=(i,t,d,f)=>`<button class="c48" onclick="${f}"><i>${P[i]?ico(P[i]):i}</i><b>${t}</b><small>${d}</small></button>`;
const grid=a=>`<div class="g48">${a.map(x=>card(...x)).join('')}</div>`;
const F=[['🤖','ChatHub AI','Asisten pintar','ai48()'],['🗄️','Vault','Catatan terenkripsi','vault48()'],['✨','Living Messages','Pesan beranimasi','live48()'],['🎬','Together','Nonton bareng','tg48()'],['🔎','Smart Search','Cari semua chat','gsOpen()'],['🎨','Theme Studio','Tema buatanmu','studio48()']];

// Trending: urut dari data komunitas yang benar-benar ada
let KM=[];
const tren=()=>{const L=KM.slice().sort((a,b)=>(b.baru||0)-(a.baru||0)||((b.mem||[]).length-(a.mem||[]).length)).slice(0,3);
 return L.length?L.map((c,i)=>`<button class="tr48" onclick="${c.open}">${av(c.n,46)}<span><b>${X(c.n)}</b><small>${c.mem?c.mem.length+(c.sal?' pengikut':' anggota'):X(c.info||'Komunitas')}</small></span><em>${c.join?'Buka':'Lihat'}</em></button>`).join(''):'<p class="mu" style="padding:0 16px">Belum ada komunitas.</p>'};
const kom0=window.NXKOM;if(kom0)window.NXKOM=(items,buat)=>{KM=items;kom0(items,buat);const t=q('#tr48');if(t)t.innerHTML=tren()};
// Explore
window.exp48=()=>`<div class="top"><h3 style="flex:1">Eksplore</h3><button class="ib" aria-label="Cari" onclick="gsOpen()">🔎</button></div><div class="body">
<div class="ban48"><div><b>ChatHub AI</b><small>Asisten cerdas, siap membantu</small><button onclick="ai48()">Mulai</button></div><svg class="bot48" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 20V8" stroke="#8ff" stroke-width="4"/><circle cx="50" cy="8" r="5" fill="#5ff"/><rect x="18" y="20" width="64" height="48" rx="22" fill="#e8fbff"/><rect x="27" y="31" width="46" height="26" rx="13" fill="#052b3a"/><circle cx="40" cy="44" r="5" fill="#4ff5e8"/><circle cx="60" cy="44" r="5" fill="#4ff5e8"/><path d="M30 72h40l-6 24H36z" fill="#bfeaf5"/><circle cx="50" cy="82" r="6" fill="#19c6d1"/></svg></div>
<h4>Untuk kamu</h4>${grid([['📢','Channel','Info terkini','sw(4)'],['🎮','Mini Game','Di dalam chat','game48()'],['⭕','Status','Cerita 24 jam','sw(4)'],['📞','Panggilan','Riwayat telepon','sw(1)'],['🖼️','Feed','Foto teman','fdOpen()'],['🎞️','Reels','Video pendek','rlOpen()'],['➕','Buat Reel','Unggah video','rlNew()'],['📹','Reels Saya','Video unggahanmu','rlMine()']])}
<h4>Fitur unggulan</h4>${grid(F)}</div>`;
let GL=[];
window.game48=()=>{GL=Object.keys((window.NXO&&NXO.ids&&NXO.ids())||{});if(!GL.length)return T('Tambah teman dengan akun dulu untuk main bareng');
 sheet('<h3>🎮 Main dengan siapa?</h3>'+GL.map((n,i)=>sr('🎮',X(n),'Tic-Tac-Toe, Suit, Jujur atau Berani',`gp48(${i})`)).join(''))};
window.gp48=i=>{sheetX();sw(0);openChat(GL[i]);setTimeout(gameSheet,350)};

// Vault: AES-GCM, kunci dari sandi (PBKDF2), hanya di perangkat ini
let vk=null,vn=[];
const b64=a=>{let s='';new Uint8Array(a).forEach(c=>s+=String.fromCharCode(c));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const VK=()=>'nexora_vault_'+(uid||'tamu');
const vsave=async salt=>{const iv=crypto.getRandomValues(new Uint8Array(12)),d=await crypto.subtle.encrypt({name:'AES-GCM',iv},vk,new TextEncoder().encode(JSON.stringify(vn)));localStorage.setItem(VK(),JSON.stringify({s:salt,i:b64(iv),d:b64(d)}))};
let vs='';
window.vault48=()=>{vk=null;const ada=localStorage.getItem(VK());hal2('Vault',`<div class="p48"><p class="mu">${ada?'Masukkan sandi Vault.':'Buat sandi Vault (min. 6 karakter). Jika lupa, isi tidak bisa dipulihkan.'}</p><input class="fld" type="password" id="vp"><button class="btn" onclick="vopen48()">Buka Vault</button></div>`)};
window.vopen48=async()=>{const p=q('#vp').value;if(p.length<6)return T('Minimal 6 karakter');
 const o=JSON.parse(localStorage.getItem(VK())||'null');vs=o?o.s:b64(crypto.getRandomValues(new Uint8Array(16)));
 const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey']);
 vk=await crypto.subtle.deriveKey({name:'PBKDF2',salt:un(vs),iterations:210000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 try{vn=o?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(o.i)},vk,un(o.d)))):[];if(!o)await vsave(vs);vdraw()}catch(e){vk=null;T('Sandi salah')}};
const vdraw=()=>hal2('Vault',`<div class="p48"><textarea class="fld" id="vt" rows="3" placeholder="Catatan rahasia…"></textarea><button class="btn" onclick="vadd48()">Simpan</button><label class="btn g">Tambah foto / file (maks 1 MB)<input type="file" hidden onchange="vfile48(this)"></label>${vn.map((t,i)=>`<div class="note48">${t.d?`<a href="${X(t.d)}" download="${X(t.n)}">${/^data:image\//.test(t.d)?`<img class="vi48" src="${X(t.d)}" alt="">`:'📄 '}${X(t.n)}</a>`:`<span>${X(t)}</span>`}<button aria-label="Hapus" onclick="vdel48(${i})">✕</button></div>`).join('')}</div>`);
window.vadd48=async()=>{const t=q('#vt').value.trim();if(!t||!vk)return;vn.unshift(t);await vsave(vs);vdraw()};
window.vdel48=async i=>{vn.splice(i,1);await vsave(vs);vdraw()};

window.vfile48=el=>{const f=el.files[0];if(!f||!vk)return;if(f.size>1e6)return T('Maksimal 1 MB');const r=new FileReader();r.onload=async()=>{vn.unshift({n:f.name,d:r.result});try{await vsave(vs)}catch(e){vn.shift();T('Penyimpanan perangkat penuh')}vdraw()};r.readAsDataURL(f)};

// Living Messages
const on=()=>localStorage.getItem('nexora_live')!='0';
window.live48=()=>{localStorage.setItem('nexora_live',on()?'0':'1');T('Living Messages '+(on()?'aktif: coba kirim ❤️ 🎉 🔥':'mati'))};
let last='';
function hidup(){const a=document.querySelectorAll('#chat.on #ms .b'),b=a[a.length-1];if(!b||!on())return;const k=cur+'|'+b.textContent;if(k==last)return;last=k;
 const e=(b.textContent.match(/❤️|🎉|🔥|😂|👍/)||[])[0];b.classList.add('in48');if(!e||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(let i=0;i<14;i++){const s=document.createElement('span');s.className='fx48';s.textContent=e;s.style.cssText=`left:${Math.random()*92}vw;animation-delay:${Math.random()*.5}s`;document.body.appendChild(s);setTimeout(()=>s.remove(),2600)}}

// Together: putar video bersama lewat Supabase Realtime
let ch=null,diam=0;
window.tg48=()=>{if(!(window.NXO&&NXO.sb&&NXO.sb()&&NXO.mine()))return T('Masuk dengan akun dulu');
 hal2('Together',`<div class="p48"><p class="mu">Pakai kode ruang yang sama dengan temanmu.</p><input class="fld" id="tc" placeholder="Kode ruang"><button class="btn" onclick="tgj48()">Gabung ruang</button><input class="fld" id="tu" placeholder="Tautan YouTube, .mp4 atau .mp3"><button class="btn g" onclick="tgl48()">Putar untuk semua</button><video id="tv" controls playsinline></video><div id="yt"></div></div>`)};
const load=u=>{const v=q('#tv');if(v&&/^https:\/\//.test(u)&&v.src!=u)v.src=u};
const kirim=(t,d)=>ch&&ch.send({type:'broadcast',event:t,payload:d});
window.tgj48=()=>{const c=q('#tc').value.trim();if(c.length<4)return T('Kode minimal 4 karakter');const sb=NXO.sb();if(ch)sb.removeChannel(ch);
 ch=sb.channel('together-'+c).on('broadcast',{event:'v'},({payload:p})=>{const v=q('#tv');if(!v)return;load(p.u);diam=Date.now()+800;if(Math.abs(v.currentTime-p.t)>1)v.currentTime=p.t;p.p?v.pause():v.play().catch(()=>T('Ketuk putar pada video'))}).on('broadcast',{event:'y'},({payload:p})=>{if(!/^[\w-]{11}$/.test(p.id))return;ytLoad(p.id);if(p.f=='playVideo'||p.f=='pauseVideo')cmd(p.f)}).subscribe(s=>s=='SUBSCRIBED'&&T('Terhubung ke ruang'));
 const v=q('#tv');['play','pause','seeked'].forEach(e=>v.addEventListener(e,()=>{if(Date.now()>diam)kirim('v',{u:v.src,t:v.currentTime,p:v.paused})}))};
const YT=u=>(u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/))([\w-]{11})/)||[])[1];
const cmd=f=>{const w=q('#yt iframe');w&&w.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:[]}),'https://www.youtube.com')};
const ytLoad=id=>{const b=q('#yt');if(!b||b.dataset.id==id)return;b.dataset.id=id;q('#tv').style.display='none';b.innerHTML=`<iframe src="https://www.youtube.com/embed/${id}?enablejsapi=1&playsinline=1" allow="autoplay;encrypted-media;fullscreen" title="YouTube"></iframe><div class="yc48"><button class="btn" onclick="yc48('playVideo')">▶ Putar bareng</button><button class="btn g" onclick="yc48('pauseVideo')">❚❚ Jeda bareng</button></div>`};
window.yc48=f=>{cmd(f);kirim('y',{id:q('#yt').dataset.id,f})};
window.tgl48=()=>{const u=q('#tu').value.trim();if(!ch)return T('Gabung ruang dulu');const y=YT(u);if(y){ytLoad(y);return kirim('y',{id:y})}if(!/^https:\/\//.test(u))return T('Tautan harus https');load(u);kirim('v',{u,t:0,p:true})};

// Theme Studio
window.studio48=()=>hal2('Theme Studio',`<div class="p48"><label>Warna aksen <input type="color" value="#12b5c2" onchange="tema({ac:this.value})"></label><label>Latar chat dari foto <input type="file" accept="image/*" onchange="wp48(this)"></label><button class="btn g" onclick="tema({ac:'',wp:''});document.documentElement.style.removeProperty('--ac')">Kembalikan bawaan</button></div>`);
window.wp48=async el=>{try{const b=await createImageBitmap(el.files[0]),k=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);tema({wp:`url(${c.toDataURL('image/jpeg',.7)}) center/cover`});T('Latar dipakai')}catch(e){T('Foto tidak bisa dipakai')}};

// ChatHub AI — tampilan awal sederhana: sapaan sesuai waktu, kolom tulis, saran singkat
const AC=[['Tulis pesan','Tolong tuliskan pesan untuk '],['Terjemahkan','Terjemahkan ke bahasa Inggris: '],['Ringkas teks','Ringkas teks berikut: '],['Ide konten','Beri aku 5 ide konten kreatif untuk dibagikan']];
// width/height ditulis di SVG supaya ikon tidak membesar kalau CSS gagal dimuat
const sv58=(d,n)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const MATAHARI='M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5';
function waktu58(j=new Date().getHours()){
 if(j>=4&&j<11)return['Selamat pagi','Mau mulai dari mana hari ini?','M7 17a5 5 0 0 1 10 0M3 17h2M19 17h2M5.5 10.5 7 12M18.5 10.5 17 12M12 4v5M9.5 6.5 12 4l2.5 2.5M3 21h18'];
 if(j>=11&&j<15)return['Selamat siang','Ada yang bisa dibantu siang ini?',MATAHARI];
 if(j>=15&&j<18)return['Selamat sore','Apa yang mau diselesaikan sore ini?','M7 17a5 5 0 0 1 10 0M3 17h2M19 17h2M5.5 10.5 7 12M18.5 10.5 17 12M12 4v5M9.5 6.5 12 9l2.5-2.5M3 21h18'];
 return['Selamat malam','Ada yang ingin dibahas malam ini?','M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z']}
const md=t=>X(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`\n]+)`/g,'<code>$1</code>').replace(/\n/g,'<br>');
let busy=0;
// gaya halaman AI disisipkan dari JS, jadi cukup mengganti file ini
const CSS58=`#sub .body:has(.ai58){display:flex;flex-direction:column;overflow:hidden;padding:0}
.ai58{flex:1;min-height:0;display:flex;flex-direction:column;width:100%}
.al58{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:14px;padding:18px}
.hero58{margin:auto;text-align:center;padding:0 8px}
.hero58 svg{color:var(--ac);display:block;margin:0 auto 12px}
.hero58 h4{margin:0 0 8px;font-size:27px;font-weight:600;line-height:1.25;word-break:break-word}
.hero58 p{margin:0;color:var(--mu);font-size:14px}
.chips58{flex:none;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:0 14px 10px}
.chips58 button{flex:none;margin:0;padding:8px 14px;border-radius:20px;background:transparent;border:1px solid var(--bd);color:var(--tx);font:inherit;font-size:13px}

.m58{line-height:1.55;word-break:break-word;font-size:15px}
.m58 code{background:#0004;padding:1px 5px;border-radius:6px}
.m58.me{align-self:flex-end;max-width:84%;padding:10px 14px;border-radius:18px;background:var(--gl);border:1px solid var(--bd)}
.m58.bot{align-self:stretch}
.dots58{display:inline-flex;gap:5px}
.dots58 i{width:7px;height:7px;border-radius:50%;background:var(--mu);animation:dot58 1s infinite}
.dots58 i:nth-child(2){animation-delay:.15s}.dots58 i:nth-child(3){animation-delay:.3s}
@keyframes dot58{0%,60%,100%{opacity:.3}30%{opacity:1}}
.bar58{flex:none;display:flex;align-items:center;gap:8px;margin:0 14px calc(12px + env(safe-area-inset-bottom,0px));padding:7px 7px 7px 18px;border-radius:28px;background:var(--gl);border:1px solid var(--bd)}
.bar58 input{flex:1;min-width:0;margin:0;background:none;border:0;outline:0;color:var(--tx);font:inherit;font-size:15px;padding:8px 0}
.snd58{flex:none;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:50%;display:grid;place-items:center;background:var(--ac);color:#fff}
@media(prefers-reduced-motion:reduce){.dots58 i{animation:none}}`;
const gaya58=()=>{let e=document.getElementById('css58');if(!e){e=document.createElement('style');e.id='css58';document.head.appendChild(e)}e.textContent=CSS58};
window.ai48=()=>{busy=0;gaya58();const[s,p,d]=waktu58(),n=me?', '+X(me.charAt(0).toUpperCase()+me.slice(1)):'';
 hal2('ChatHub AI',`<div class="ai58"><div class="al58" id="al"><div class="hero58">${sv58(d,40)}<h4>${s}${n}</h4><p>${p}</p></div></div><div class="chips58" data-noswipe="1">${AC.map((c,i)=>`<button onclick="ai58c(${i})">${c[0]}</button>`).join('')}</div><div class="bar58"><input id="ai" maxlength="1500" placeholder="Tulis pertanyaan…" autocomplete="off" onkeydown="if(event.key=='Enter')ask48()"><button class="snd58" aria-label="Kirim" onclick="ask48()">${sv58('M12 19V5M6 11l6-6 6 6',20)}</button></div></div>`)};
window.ai58c=i=>{const c=AC[i];if(/ $/.test(c[1])){const e=q('#ai');if(e){e.value=c[1];e.focus()}}else ask48(c[1])};
window.ask48=async t=>{const i=q('#ai'),l=q('#al');if(!i||!l||busy)return;t=String(typeof t=='string'?t:i.value).trim();if(!t)return;i.value='';busy=1;
 l.querySelector('.hero58')?.remove();document.querySelector('.chips58')?.remove();
 l.insertAdjacentHTML('beforeend',`<div class="m58 me">${md(t)}</div><div class="m58 bot"><span class="dots58"><i></i><i></i><i></i></span></div>`);
 const o=l.lastElementChild;l.scrollTop=l.scrollHeight;
 let r;try{r=await NXOTP.post('/api/ai',{q:t})}catch(e){r={ok:false,d:{}}}
 busy=0;if(!o.isConnected)return;
 o.innerHTML=md(r.ok?r.d.a:((r.d&&r.d.error)||'AI belum bisa dihubungi'));l.scrollTop=l.scrollHeight};

// Premium, bantuan
window.prem48=()=>hal2('ChatHub Premium',`<div class="p48"><p class="mu">Semua fitur unggulan saat ini gratis.</p></div>${grid(F)}`);
window.help48=()=>hal2('Bantuan & Tentang','<div class="p48">'+[['Bagaimana menambah teman?','Buka tombol menu, lalu Cari pengguna dan ketik username.'],['Apakah chat terenkripsi?','Chat 1-lawan-1 online terenkripsi. Grup, lokasi, dan reaksi belum.'],['Lupa sandi Vault?','Isi Vault tidak bisa dipulihkan.'],['Tentang ChatHub','Chat. Connect. Together..']].map(x=>`<details><summary>${x[0]}</summary><p class="mu">${x[1]}</p></details>`).join('')+'</div>');
const sub0=window.sub;window.sub=k=>k=='bnt'?help48():sub0(k);

let FW={in:0,out:new Set(),t:0};
const sbf=()=>window.NXO&&NXO.sb&&NXO.mine&&NXO.mine()&&NXO.sb();
async function muat(paksa){const sb=sbf();if(!sb||(!paksa&&Date.now()-FW.t<30000))return;FW.t=Date.now();const id=NXO.mine().id;
 const[a,b]=await Promise.all([sb.from('follows').select('follower',{count:'exact',head:true}).eq('following',id),sb.from('follows').select('following').eq('follower',id)]);
 if(a.error||b.error){FW.no=1;return}FW.no=0;FW.in=a.count||0;FW.out=new Set(b.data.map(x=>x.following));angka()}
function angka(){const s=q('#pro32 .p32stat');if(!s||!sbf())return;let a=s.querySelector('.fw48');if(!a){s.insertAdjacentHTML('beforeend','<button class="fw48" onclick="fw48()"><b></b>pengikut</button><button class="fw48" onclick="fw48()"><b></b>mengikuti</button>');const t=s.querySelector('[data-x=teman]'),r=s.querySelector('[data-x=sorot]');t&&(t.style.display='none');r&&(r.style.display='none')}
 const b=s.querySelectorAll('.fw48 b');[FW.in,FW.out.size].forEach((v,i)=>{if(b[i].textContent!=String(v))b[i].textContent=v})}
window.fw48=async()=>{if(!sbf())return;await muat(true);if(FW.no)return T('Jalankan supabase-follows.sql dulu');const ids=NXO.ids()||{};GL=Object.keys(ids);
 sheet('<h3>Ikuti teman</h3>'+(GL.map((n,i)=>sr(FW.out.has(ids[n])?'✓':'+',X(n),FW.out.has(ids[n])?'Mengikuti · ketuk untuk berhenti':'Ketuk untuk mengikuti',`ft48(${i})`)).join('')||'<p class="mu">Belum ada teman.</p>'))};
window.ft48=async i=>{const sb=sbf(),id=(NXO.ids()||{})[GL[i]];if(!sb||!id)return;const r=FW.out.has(id)?await sb.from('follows').delete().eq('follower',NXO.mine().id).eq('following',id):await sb.from('follows').insert({following:id});if(r.error)return T('Gagal, coba lagi');sheetX();fw48()};
// sisipkan ke daftar chat, profil, pengaturan (aman dipanggil berulang)
function pasang(){
 const top=q('#p0 .top');
 if(top&&!top.querySelector('.me48')){const h=top.querySelector('h3');if(h){h.className='me48';h.innerHTML=`${av(me,42)}<span>${X(me)}<small>Online</small></span>`}}
 const src=q('#p4 .stories'),cl=q('#p0 .chip');
 if(src&&cl){let r=q('#st48');if(!r){r=document.createElement('div');r.id='st48';r.dataset.noswipe=1;const w=cl.parentElement;w.before(r)}
  if(r.dataset.h!=src.innerHTML){r.dataset.h=src.innerHTML;const c=src.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[onclick]').forEach(e=>e.removeAttribute('onclick'));c.onclick=e=>{let n=e.target;while(n.parentElement!==c&&n!==c)n=n.parentElement;const o=src.children[[...c.children].indexOf(n)];o&&(o.querySelector('button')||o).click()};r.replaceChildren(c)}}
 const pro=q('#pro32');
 if(pro&&!pro.querySelector('.x48'))(pro.querySelector('.p32act')||pro.lastElementChild).insertAdjacentHTML('afterend',`<div class="x48"><button class="pr48" onclick="prem48()">${ico('M3 7l5 4 4-7 4 7 5-4-2 12H5z','crown48')}<span><b>ChatHub Premium</b><small>Gratis · semua fitur terbuka</small></span><em>›</em></button>${grid([['📚','Koleksi','Berbintang',"sub('fav')"],['🏅','Badge','Pencapaian','badge48()'],['🎨','Tema','Tampilan','studio48()'],['🗄️','Vault','Rahasia','vault48()'],['❓','Bantuan','FAQ','help48()'],['⚙️','Pengaturan','Akun','nxSet()']])}</div>`);
 const b=q('#p3 .body');
 if(b&&!pro?.offsetParent&&q('#p3 .card')&&!b.querySelector('.f48'))b.insertAdjacentHTML('beforeend',`<button class="row f48" onclick="prem48()"><span class="ico">👑</span><span class="m"><b>Fitur Premium</b></span></button><button class="row f48" onclick="help48()"><span class="ico">ℹ️</span><span class="m"><b>Bantuan & Tentang ChatHub</b></span></button>`);
 hidup();angka();if(tab==3)muat();
}
window.badge48=()=>{const n=Object.values(M).flat().filter(m=>m&&m.me).length;hal2('Badge','<div class="p48">'+[['🌱 Sapaan pertama',1],['💬 Aktif mengobrol',50],['🏆 Legenda chat',500]].map(x=>`<div class="note48"><span>${x[0]}</span><b>${Math.min(n,x[1])}/${x[1]}</b></div>`).join('')+'</div>')};

// tab Beranda dihapus: isi exp48() sekarang dibuka dari tombol + (lihat fitur56.js)
const rd=window.render;window.render=()=>{rd();pasang()};
let raf=0;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pasang)}).observe(q('#app'),{childList:true,subtree:true});

// layar pembuka Masuk / Daftar
const lg=q('#login');
lg.insertAdjacentHTML('beforeend',`<div id="gate48"><div class="logo"><b>C</b></div><h1>ChatHub</h1><p class="mu">Chat. Connect. Together.</p><button class="btn" data-m="in">Masuk</button><button class="btn g" data-m="up">Daftar</button><a href="https://chathub-app01.vercel.app/privasi.html" target="_blank" rel="noopener" style="color:inherit;font-size:13px">Kebijakan Privasi</a> · <a href="https://chathub-app01.vercel.app/syarat.html" target="_blank" rel="noopener" style="color:inherit;font-size:13px">Syarat &amp; Ketentuan</a></div>`);
q('#gate48').onclick=e=>{const m=e.target.dataset.m;if(m){mode(m);q('#gate48').hidden=true}};
// layar sambutan sekali saja
if(!localStorage.getItem('nexora_hero')){lg.insertAdjacentHTML('beforeend',`<div id="hero48"><h1>ChatHub</h1><h2>Chat. Connect.<br>Together.</h2><div class="logo"><b>C</b></div><svg class="pl48" viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="pl48" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#19b8cc"/><stop offset=".25" stop-color="#075069"/><stop offset="1" stop-color="#02121c"/></radialGradient></defs><circle cx="200" cy="360" r="300" fill="url(#pl48)" stroke="#6ff6ff" stroke-width="2"/></svg><button class="btn">Gabung Sekarang →</button></div>`);
 q('#hero48 button').onclick=()=>{localStorage.setItem('nexora_hero','1');q('#hero48').remove()}}
if(q('#main').classList.contains('on'))render();
})();
