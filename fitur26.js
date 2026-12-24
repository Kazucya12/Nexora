// NEXORA fitur26: beranda khusus chat, ruang obrolan ala iOS, keamanan akun, tema mudah ditemukan.
(()=>{
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

// ---------- beranda: chip Arsip & tombol chat baru ----------
let FL='all';
const fs=window.foS;window.foS=id=>{FL=id;fs(id);arsip()};
function arsip(){const e=$('#fch');if(!e)return;let b=e.querySelector('.carsip');
 if(!b){b=document.createElement('button');b.className='chip carsip';b.textContent='Arsip';b.onclick=()=>foS('ar');
  const grup=[...e.children].find(x=>/^Grup/.test(x.textContent));grup?grup.after(b):e.prepend(b)}
 b.classList.toggle('on',FL=='ar')}
const fch=$('#fch');if(fch)new MutationObserver(arsip).observe(fch,{childList:true});
const fab=$('#fab');if(fab){fab.innerHTML=sv('<path d="M12 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6"/><path d="M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z"/>');fab.setAttribute('aria-label','Chat baru')}

// ---------- animasi pesan & indikator mengetik ----------
let chatKu=null,dikenal=new Set();
function titik(){const ms=$('#ms'),st=$('#st')||$('#chat .who')?.lastElementChild;if(!ms)return;
 const on=!!st&&/mengetik|merekam/.test(st.textContent);let t=ms.querySelector('.typing');
 if(on&&!t){const bawah=ms.scrollHeight-ms.scrollTop-ms.clientHeight<90;ms.insertAdjacentHTML('beforeend','<div class="typing" aria-label="Sedang mengetik"><i></i><i></i><i></i></div>');if(bawah)ms.scrollTop=ms.scrollHeight}
 else if(!on&&t)t.remove()}
const dr=window.draw;window.draw=()=>{dr();const ms=$('#ms');if(!ms)return;const baru=chatKu!==cur;if(baru){chatKu=cur;dikenal=new Set()}
 ms.querySelectorAll('.b[id]').forEach(b=>{if(!baru&&!dikenal.has(b.id))b.classList.add('baru');dikenal.add(b.id)});titik()};
const cc=window.closeChat;window.closeChat=()=>{chatKu=null;cc()};
const chat=$('#chat');new MutationObserver(l=>{if(l.some(m=>m.target.closest?m.target.closest('.top'):m.target.parentElement?.closest('.top')))titik()}).observe(chat,{childList:true,subtree:true,characterData:true});

// ---------- menu pesan ala iOS ----------
const sh=window.sheet;window.sheet=h=>{const s0=$('#sheet');s0&&s0.classList.remove('ctx');sh(h);
 const m=String(h).match(/(?:mdel|rx)\('([^']+)'/);if(m)queueMicrotask(()=>konteks(m[1]))};
// dijalankan setelah semua baris menu selesai ditambahkan
function konteks(id){const s=$('#sheet.on'),box=s&&s.querySelector('.sbox'),b=document.getElementById('m'+id);
 if(!box||!b||s.classList.contains('dock')||!box.querySelector(':scope>.row'))return;
 const salin=b.cloneNode(true);['id','onclick','oncontextmenu'].forEach(a=>salin.removeAttribute(a));salin.classList.remove('baru');salin.classList.add('cprev');salin.setAttribute('inert','');
 const menu=document.createElement('div');menu.className='cmenu26';box.querySelectorAll(':scope>.row').forEach(r=>menu.appendChild(r));
 const rxr=box.querySelector(':scope>.rxr');box.append(...[rxr,salin,menu].filter(Boolean));s.classList.add('ctx');navigator.vibrate&&navigator.vibrate(8)}

// ---------- keyboard tidak menutupi kolom pesan ----------
const vv=window.visualViewport;
if(vv)vv.addEventListener('resize',()=>{const a=document.activeElement,ketik=a&&a.matches('input,textarea'),kb=ketik&&innerHeight-vv.height>120;
 document.documentElement.style.setProperty('--vvh',vv.height+'px');document.documentElement.classList.toggle('kb',!!kb);
 if(ketik&&a.id=='mi'){const ms=$('#ms');ms&&(ms.scrollTop=ms.scrollHeight);kb&&scrollTo(0,0)}});

// ---------- keamanan akun ----------
const klien=async()=>{const sb=window.NXO&&NXO.sb&&NXO.sb();if(!sb)return null;try{return(await sb.auth.getSession()).data.session?sb:null}catch(e){return null}};
window.secPage=async()=>{if(lock())return;const sb=await klien(),L=S().lk;
 const sec=t=>`<div class="sec">${t}</div>`;
 hal2('Keamanan akun',sec('Masuk & sandi')+(sb?rw('🔑','Ganti password','Password akun online','pwOnline()')+rw('💻','Perangkat tertaut','Tautkan lewat QR','lkPage()')+rw('📤','Keluar dari semua perangkat','Akhiri sesi di HP lain','outAll()'):rw('🔑','Ganti kata sandi','','pwSheet()')+rw('🛟','Kode pemulihan','Untuk lupa kata sandi','recSheet()'))
  +sec('Perlindungan perangkat')+rw('🔐','Kunci aplikasi',L?'Aktif':'Mati','lkSheet()')+rw('⛔','Pengguna diblokir',(S().blk||[]).length+' pengguna',"sub('blk')")
  +(sb?sec('Zona berbahaya')+rw('🗑️','Hapus akun','Hapus permanen dari server','delOnline()'):sec('Aktivitas')+rw('📱','Perangkat tepercaya',(S().dev||[]).length+' perangkat',"sub('dev')")+rw('🕘','Riwayat login','',"sub('log')")+sec('Zona berbahaya')+rw('🗑️','Hapus akun','Menghapus semua data lokal','delSheet()')))};
window.pwOnline=()=>sheet('<h3>Ganti password</h3><div class="pad" style="gap:10px"><input class="fld" id="np1" type="password" placeholder="Password baru (min. 8)" autocomplete="new-password"><input class="fld" id="np2" type="password" placeholder="Ulangi password baru" autocomplete="new-password"><button class="btn" onclick="pwOnlineOk()">Simpan</button></div>');
window.pwOnlineOk=async()=>{const a=$('#np1').value;if(a.length<8)return T('Password minimal 8 karakter');if(a!=$('#np2').value)return T('Password tidak sama');const sb=await klien();if(!sb)return T('Server belum terhubung');
 try{const s=await NXOTP.secret(a),{error}=await sb.auth.updateUser({password:s.password,data:{nxpv:2,nxps:s.salt}});if(error)return T('Gagal: '+error.message);window.nxPass=a;window.NXE&&NXE.resave&&NXE.resave();sheetX();T('Password diganti')}catch(e){T('Tidak bisa menghubungi server')}};
window.outAll=()=>sheet('<h3>Keluar dari semua perangkat?</h3><p class="mu" style="padding:0 16px">Kamu perlu masuk lagi di setiap perangkat.</p>'+sr('📤','Ya, keluar semua','','outAllOk()'));
window.outAllOk=async()=>{const sb=await klien();if(!sb)return T('Server belum terhubung');try{const{error}=await sb.auth.signOut({scope:'global'});if(error)return T('Gagal: '+error.message);keluar()}catch(e){T('Tidak bisa menghubungi server')}};

// ---------- pengaturan: tema langsung terlihat, tombol keluar ----------
const WARNA=['#12b5c2','#2f7bff','#1fc8a5','#f5a524','#f0457a','#9b5cff'];
function tampil(){const c=$('#temaq');if(!c)return;const t=(baca('nexora_tema',{}).t)||'system',ac=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim().toLowerCase();
 c.innerHTML=`<div class="seg26">${[['light','Terang'],['dark','Gelap'],['system','Sistem']].map(x=>`<button class="${t==x[0]?'on':''}" data-t="${x[0]}">${x[1]}</button>`).join('')}</div><div class="ac26">${WARNA.map(w=>`<button class="${ac==w?'on':''}" style="background:${w}" data-a="${w}" aria-label="Warna aksen ${w}"></button>`).join('')}</div>`;
 c.querySelectorAll('button').forEach(b=>b.onclick=()=>{tema(b.dataset.t?{t:b.dataset.t}:{ac:b.dataset.a});tampil()})}
function susun(){const s=$('#p3 .srch');if(s&&!s.dataset.k26){s.dataset.k26=1;
  const cari=s.oninput;s.oninput=e=>{cari&&cari(e);const o=$('#out26');o&&(o.hidden=!!e.target.value)}}
 const body=$('#p3 .body');if(body&&!$('#out26'))body.insertAdjacentHTML('beforeend','<button id="out26" class="out26" onclick="keluar()">Keluar dari akun</button>')}
const rd=window.render;window.render=()=>{rd();susun();arsip()};
if($('#main').classList.contains('on'))render();
})();
