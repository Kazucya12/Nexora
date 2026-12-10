// NEXORA: Masuk (username/email + password), Daftar & Lupa password (kode verifikasi lewat email)
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
let cl=null,mail='',tm=null,pend=null,lastId='';
const css=document.createElement('style');
css.textContent=`#login .pad>*:not(#l13):not(.logo){display:none!important}
#l13{width:100%;display:flex;flex-direction:column;gap:12px}
#l13>*{animation:in13 .3s ease both}
@keyframes in13{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#l13 .btn:disabled{opacity:.5}
.tb13{display:flex;gap:6px;background:rgba(255,255,255,.07);border-radius:14px;padding:4px}
.tb13 button{flex:1;border:0;background:transparent;color:inherit;padding:11px 8px;border-radius:11px;font:inherit;font-weight:600;opacity:.65;transition:.2s}
.tb13 button.on{background:linear-gradient(135deg,#4f5bff,#6b4bff);color:#fff;opacity:1;box-shadow:0 4px 14px rgba(91,91,255,.35)}
.pw13{position:relative}
.pw13 .fld{width:100%;box-sizing:border-box;padding-right:48px}
.eye13{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;font-size:18px;padding:8px;line-height:1;cursor:pointer}
.us13{margin:-4px 2px 0;font-size:13px;font-weight:600}.us13:empty{display:none}.us13.ok{color:#34d399}.us13.no{color:#ff6b6b}.us13.wait{opacity:.6}
.sg13{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.sg13 span{font-size:13px;opacity:.7;width:100%}
.sg13 button{border:1px solid rgba(255,255,255,.18);background:rgba(91,91,255,.18);color:inherit;padding:8px 14px;border-radius:999px;font:inherit;font-size:14px;font-weight:600}
.cd13{text-align:center;font-weight:600;font-variant-numeric:tabular-nums;margin:0;font-size:15px}
.cd13.bad{color:#ff6b6b}`;
document.head.appendChild(css);
const box=document.createElement('div');box.id='l13';$('#login .pad').appendChild(box);
const val=i=>$('#'+i).value.trim();
const EM=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,US=/^[a-z0-9_]{3,20}$/;
const client=()=>supabase.createClient(NX_SERVER.url,NX_SERVER.key,{auth:{storageKey:'nx-sb-'+mail}});
const stop=()=>{if(tm){clearInterval(tm);tm=null}};
const mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const tabs=a=>`<div class="tb13"><button id="tl13" class="${a=='login'?'on':''}">Masuk</button><button id="tr13" class="${a=='register'?'on':''}">Daftar</button></div>`;
const pw=(id,ph,ac)=>`<div class="pw13"><input class="fld" id="${id}" type="password" placeholder="${ph}" autocomplete="${ac}"><button type="button" class="eye13" data-f="${id}" aria-label="Lihat password">👁</button></div>`;
const wire=()=>{box.querySelectorAll('.eye13').forEach(e=>e.onclick=()=>{const i=$('#'+e.dataset.f);i.type=i.type=='password'?'text':'password'});
 const a=$('#tl13'),r=$('#tr13');if(a){a.onclick=login;r.onclick=register}};

// ---------- Masuk ----------
function login(){stop();pend=null;
 box.innerHTML=tabs('login')+`<h2>Masuk ke NEXORA</h2><p class="mu">Masuk dengan username atau email.</p>
<input class="fld" id="i13" placeholder="Username atau email" autocapitalize="none" autocomplete="username">
${pw('p13','Password','current-password')}
<button class="btn" id="s13">Masuk</button><button class="btn g" id="f13">Lupa password?</button><button class="btn g" id="t13">👀 Masuk sebagai Pengunjung</button>`;
 wire();$('#i13').value=lastId;
 $('#s13').onclick=doLogin;$('#f13').onclick=reset;$('#t13').onclick=()=>tamu();
 $('#p13').onkeydown=e=>{if(e.key=='Enter')doLogin()}}
async function doLogin(){const id=val('i13').toLowerCase(),pass=$('#p13').value,b=$('#s13');
 if(!id)return T('Isi username atau email');
 if(!pass)return T('Isi password');
 lastId=id;b.disabled=true;
 try{const r=await NXOTP.login(id,pass);
  if(r.error)return T(r.error);
  await done(r)
 }catch(e){T('Tidak bisa menghubungi server')}finally{b.disabled=false}}

// ---------- Daftar ----------
function register(){stop();pend=null;
 box.innerHTML=tabs('register')+`<h2>Buat akun NEXORA</h2><p class="mu">Kode verifikasi akan dikirim ke emailmu.</p>
<input class="fld" id="m13" type="email" placeholder="Email" autocomplete="email" autocapitalize="none">
<input class="fld" id="u13" placeholder="Username (huruf kecil, angka, _)" autocapitalize="none" maxlength="20" autocomplete="off">
<p class="us13" id="us13"></p>
${pw('p13','Password (min. 6 karakter)','new-password')}
<button class="btn" id="s13">Kirim kode</button>`;
 wire();$('#u13').oninput=cekUser;$('#s13').onclick=()=>ask('register');$('#p13').onkeydown=e=>{if(e.key=='Enter')ask('register')}}

// ---------- Lupa password (juga untuk akun lama yang belum punya password) ----------
function reset(){stop();pend=null;
 box.innerHTML=`<h2>Atur ulang password</h2><p class="mu">Kode dikirim ke emailmu. Akun lama yang belum punya password juga bisa memakai ini.</p>
<input class="fld" id="m13" type="email" placeholder="Email" autocomplete="email" autocapitalize="none">
${pw('p13','Password baru (min. 6 karakter)','new-password')}
<button class="btn" id="s13">Kirim kode</button><button class="btn g" id="b13">Kembali</button>`;
 wire();if(lastId.includes('@'))$('#m13').value=lastId;
 $('#s13').onclick=()=>ask('reset');$('#b13').onclick=login;$('#p13').onkeydown=e=>{if(e.key=='Enter')ask('reset')}}

async function ask(mode){const email=val('m13').toLowerCase(),username=mode=='register'?val('u13').toLowerCase():'',password=$('#p13').value,b=$('#s13');
 if(!EM.test(email))return T('Email tidak valid');
 if(mode=='register'&&!US.test(username))return T('Username 3–20: huruf kecil, angka, _');
 if(password.length<6)return T('Password minimal 6 karakter');
 if(password.length>72)return T('Password maksimal 72 karakter');
 b.disabled=true;
 try{await NXOTP.request(email,mode,username);pend={mode,email,username,password};code()}
 catch(e){T(e.message);if(mode=='register'&&e.suggestions&&e.suggestions.length)saran(e.suggestions)}finally{b.disabled=false}}
let ut=null,uq=0;
function cekUser(){const u=$('#u13'),st=$('#us13'),old=$('#sg13');clearTimeout(ut);if(old)old.remove();
 u.value=u.value.toLowerCase();const n=u.value.trim();
 if(!n){st.textContent='';st.className='us13';return}
 if(!US.test(n)){st.textContent='3–20 karakter: huruf kecil, angka, _';st.className='us13 no';return}
 st.textContent='Memeriksa…';st.className='us13 wait';const q=++uq;
 ut=setTimeout(async()=>{const r=await NXOTP.checkUser(n);
  if(q!=uq||!$('#us13'))return;
  if(r.error){st.textContent='';st.className='us13';return}
  if(r.available){st.textContent='✓ Username tersedia';st.className='us13 ok'}
  else{st.textContent='✗ Username sudah dipakai';st.className='us13 no';if(r.suggestions&&r.suggestions.length)saran(r.suggestions)}},450)}
function saran(a){const old=$('#sg13');if(old)old.remove();
 const d=document.createElement('div');d.className='sg13';d.id='sg13';d.innerHTML='<span>Username dipakai. Coba salah satu ini:</span>';
 a.forEach(n=>{const x=document.createElement('button');x.type='button';x.textContent=n;x.onclick=()=>{$('#u13').value=n;d.remove();cekUser()};d.appendChild(x)});
 ($('#us13')||$('#u13')).after(d)}

// ---------- Masukkan kode (countdown + kirim ulang) ----------
function code(){stop();
 box.innerHTML=`<h2>Cek emailmu</h2><p class="mu">Kode dikirim ke <b id="e13"></b>. Cek juga folder spam.</p>
<input class="fld" id="c13" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Kode 6 digit">
<p class="cd13" id="cd13"></p>
<button class="btn" id="v13">Verifikasi</button><button class="btn g" id="r13">Kirim ulang kode</button><button class="btn g" id="b13">Kembali</button>`;
 $('#e13').textContent=pend.email;
 const tick=()=>{const c=$('#cd13');if(!c){stop();return}
  const left=Math.max(0,Math.ceil((NXOTP.endAt-Date.now())/1000));
  c.textContent=left?'Kode berlaku '+mm(left)+' menit':'Kode kedaluwarsa, kirim ulang kode';
  c.classList.toggle('bad',!left);
  const w=Math.ceil((NXOTP.resendAt-Date.now())/1000),r=$('#r13');
  r.disabled=w>0;r.textContent=w>0?'Kirim ulang kode ('+w+' d)':'Kirim ulang kode'};
 tick();tm=setInterval(tick,1000);
 $('#v13').onclick=verify;$('#c13').onkeydown=e=>{if(e.key=='Enter')verify()};
 $('#r13').onclick=async()=>{const r=$('#r13');r.disabled=true;
  try{await NXOTP.request(pend.email,pend.mode,pend.username);$('#c13').value='';T('Kode baru dikirim')}
  catch(e){T(e.message)}
  tick()};
 $('#b13').onclick=()=>{const m=pend&&pend.mode;stop();m=='reset'?reset():register()}}

async function verify(){const token=val('c13').replace(/\D/g,''),b=$('#v13');if(token.length<6)return T('Kode belum lengkap');b.disabled=true;
 try{const r=await NXOTP.finish(pend.email,token,pend);
  if(r.error)return T(r.error);
  await done(r)
 }catch(e){T('Tidak bisa menghubungi server')}finally{b.disabled=false}}

// ---------- Sesi berhasil -> masuk ke aplikasi ----------
async function done(r){mail=r.email;cl=client();
 const{data,error}=await cl.auth.setSession({access_token:r.access_token,refresh_token:r.refresh_token});
 if(error||!data||!data.session)return T('Sesi gagal dibuat: '+((error&&error.message)||'coba lagi'));
 let name=r.username;
 if(!name){const{data:p}=await cl.from('profiles').select('username').eq('id',data.session.user.id).single();name=p&&p.username}
 if(!name)return T('Profil tidak ditemukan di server');
 const A=baca(AK,{});if(!Object.hasOwn(A,mail)){A[mail]={name,bio:'',salt:'',hash:''};if(!tulis(AK,A))return T('Penyimpanan browser tidak tersedia')}
 stop();pend=null;guest=false;muat(mail);sesi(mail,true);login();enter()}

const k0=window.keluar;window.keluar=()=>{const was=guest,id=uid;k0();if(!was&&id){try{localStorage.removeItem('nx-sb-'+id)}catch(e){}location.reload()}else login()};
login();
})();
