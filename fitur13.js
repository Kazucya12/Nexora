// ChatHub: Masuk (username/email/No. HP + password), Daftar & Lupa password (kode verifikasi lewat email atau WhatsApp)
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
.tb13 button.on{background:linear-gradient(135deg,#1fa3dd,#0e7fb8);color:#fff;opacity:1;box-shadow:0 4px 14px rgba(31,163,221,.35)}
.pw13{position:relative}
.pw13 .fld{width:100%;box-sizing:border-box;padding-right:48px}
.eye13{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;font-size:18px;padding:8px;line-height:1;cursor:pointer}
.us13{margin:-4px 2px 0;font-size:13px;font-weight:600}.us13:empty{display:none}.us13.ok{color:#34d399}.us13.no{color:#ff6b6b}.us13.wait{opacity:.6}
.sg13{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.sg13 span{font-size:13px;opacity:.7;width:100%}
.sg13 button{border:1px solid rgba(255,255,255,.18);background:rgba(91,91,255,.18);color:inherit;padding:8px 14px;border-radius:999px;font:inherit;font-size:14px;font-weight:600}
.cd13{text-align:center;font-weight:600;font-variant-numeric:tabular-nums;margin:0;font-size:15px}
.cd13.bad{color:#ff6b6b}
html #app .btn.g,html[data-gaya] #app .btn.g{color:var(--tx)!important}`;
document.head.appendChild(css);
const box=document.createElement('div');box.id='l13';$('#login .pad').appendChild(box);
const val=i=>$('#'+i).value.trim();
const EM=/^[^\s@]+@[^\s@]+\.[^\s@]+$/,TL=s=>NXOTP.isPhone(s),US=/^[a-z0-9_]{3,20}$/;
const client=()=>supabase.createClient(NX_SERVER.url,NX_SERVER.key,{auth:{storageKey:'nx-sb-'+mail}});
const stop=()=>{if(tm){clearInterval(tm);tm=null}};
const mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const tabs=a=>`<div class="tb13"><button id="tl13" class="${a=='login'?'on':''}">Masuk</button><button id="tr13" class="${a=='register'?'on':''}">Daftar</button></div>`;
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC={user:sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),mail:sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>'),lock:sv('<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),eye:sv('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),del:sv('<path d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-7-7Z"/><path d="m12 9 6 6m0-6-6 6"/>')};
const fld=(id,label,icon,attr,eye)=>`<div class="f13"><label for="${id}">${label}</label><div class="in13">${IC[icon]}<input class="fld" id="${id}" ${attr}>${eye?`<button type="button" class="eye13" data-f="${id}" aria-label="Lihat password">${IC.eye}</button>`:''}</div></div>`;
const pw=(id,label,ph,ac)=>fld(id,label,'lock',`type="password" placeholder="${ph}" autocomplete="${ac}"`,1);
const guestBtn=`<button type="button" class="guest13" id="t13">Lihat-lihat dulu sebagai pengunjung</button>`;
// arah animasi: 1 = maju (dari kanan), -1 = mundur (dari kiri)
const slide=d=>{box.classList.remove('nx13','bk13');void box.offsetWidth;box.classList.add(d>0?'nx13':'bk13');$('#login .pad').classList.remove('otp13')};
const wire=()=>{box.querySelectorAll('.eye13').forEach(e=>e.onclick=()=>{const i=$('#'+e.dataset.f);i.type=i.type=='password'?'text':'password'});
 const a=$('#tl13'),r=$('#tr13');if(a){a.onclick=login;r.onclick=register}};

// ---------- Masuk ----------
function login(){stop();pend=null;slide(-1);
 box.innerHTML=tabs('login')+`<h2>Masuk ke ChatHub</h2><p class="mu">Masuk dengan username, email, atau nomor HP.</p>
${fld('i13','Username, email, atau No. HP','user','placeholder="nama_kamu / email / 08xxxxxxxxxx" autocapitalize="none" autocomplete="username"')}
${pw('p13','Password','Masukkan password','current-password')}
<button type="button" class="link13" id="f13">Lupa password?</button>
<button class="btn" id="s13">Masuk</button>${guestBtn}`;
 wire();$('#i13').value=lastId;
 $('#s13').onclick=doLogin;$('#f13').onclick=reset;$('#t13').onclick=()=>tamu();
 $('#p13').onkeydown=e=>{if(e.key=='Enter')doLogin()}}
async function doLogin(){const id=val('i13').toLowerCase(),pass=$('#p13').value,b=$('#s13');
 if(!id)return T('Isi username, email, atau nomor HP');
 if(!pass)return T('Isi password');
 lastId=id;b.disabled=true;
 try{const r=await NXOTP.login(id,pass);
  if(r.error)return T(r.error);
  window.nxPass=pass;await done(r)
 }catch(e){T('Tidak bisa menghubungi server')}finally{b.disabled=false}}

// ---------- Daftar ----------
function register(){stop();pend=null;slide(1);
 box.innerHTML=tabs('register')+`<h2>Buat akun ChatHub</h2><p class="mu">Kode verifikasi dikirim ke email, atau lewat WhatsApp bila memakai nomor HP.</p>
${fld('m13','Email atau No. HP','mail','type="text" placeholder="kamu@email.com atau 08xxxxxxxxxx" autocomplete="username" autocapitalize="none"')}
${fld('u13','Username','user','placeholder="huruf kecil, angka, _" autocapitalize="none" maxlength="20" autocomplete="off"')}
<p class="us13" id="us13"></p>
${pw('p13','Password','Minimal 6 karakter','new-password')}
<button class="btn" id="s13">Kirim kode</button>${guestBtn}`;
 wire();$('#u13').oninput=cekUser;$('#s13').onclick=()=>ask('register');$('#t13').onclick=()=>tamu();$('#p13').onkeydown=e=>{if(e.key=='Enter')ask('register')}}

// ---------- Lupa password (juga untuk akun lama yang belum punya password) ----------
function reset(){stop();pend=null;slide(1);
 box.innerHTML=`<h2>Atur ulang password</h2><p class="mu">Kode dikirim ke email atau WhatsApp (nomor HP). Akun lama yang belum punya password juga bisa memakai ini.</p>
${fld('m13','Email atau No. HP','mail','type="text" placeholder="kamu@email.com atau 08xxxxxxxxxx" autocomplete="username" autocapitalize="none"')}
<button class="btn" id="s13">Kirim kode</button><button class="btn g" id="b13">Kembali</button>`;
 wire();if(lastId.includes('@'))$('#m13').value=lastId;
 $('#s13').onclick=()=>ask('reset');$('#b13').onclick=login;$('#m13').onkeydown=e=>{if(e.key=='Enter')ask('reset')}}

async function ask(mode){const email=val('m13').toLowerCase(),username=mode=='register'?val('u13').toLowerCase():'',password=mode=='register'?$('#p13').value:'',b=$('#s13');
 if(!EM.test(email)&&!TL(email))return T('Isi email atau nomor HP yang benar');
 if(mode=='register'&&!US.test(username))return T('Username 3–20: huruf kecil, angka, _');
 if(mode=='register'&&password.length<6)return T('Password minimal 6 karakter');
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
function code(){stop();slide(1);$('#login .pad').classList.add('otp13');
 box.innerHTML=`<h2>Verifikasi</h2><p class="mu">Masukkan kode 6 digit yang dikirim ke<br><b id="e13"></b><br><span id="h13"></span></p>
<div class="ob13">${'<i></i>'.repeat(6)}<input id="c13" inputmode="none" autocomplete="one-time-code" aria-label="Kode 6 digit"></div>
<p class="cd13" id="cd13"></p>
<button class="btn" id="v13" disabled>Verifikasi</button>
<div class="row13"><button type="button" class="link13" id="b13">Kembali</button><button type="button" class="link13" id="r13">Kirim ulang kode</button></div>
<div class="kp13">${[1,2,3,4,5,6,7,8,9,'',0,'x'].map(k=>k===''?'<span></span>':`<button type="button" data-k="${k}" aria-label="${k=='x'?'Hapus':k}">${k=='x'?IC.del:k}</button>`).join('')}</div>`;
 const c=$('#c13'),paint=()=>{c.value=c.value.replace(/\D/g,'').slice(0,6);const v=c.value;
  box.querySelectorAll('.ob13 i').forEach((e,i)=>{e.textContent=v[i]||'';e.className=v[i]?'on':i==v.length?'cur':''});
  $('#v13').disabled=v.length<6;if(v.length==6)verify()};
 c.oninput=paint;
 box.querySelectorAll('.kp13 button').forEach(k=>k.onclick=()=>{const d=k.dataset.k;if(d=='x')c.value=c.value.slice(0,-1);else if(c.value.length<6)c.value+=d;else return;paint()});
 paint();
 $('#e13').textContent=pend.email;$('#h13').textContent=TL(pend.email)?'Cek WhatsApp-mu.':'Cek juga folder spam.';
 const tick=()=>{const c=$('#cd13');if(!c){stop();return}
  const left=Math.max(0,Math.ceil((NXOTP.endAt-Date.now())/1000));
  c.textContent=left?'Kode berlaku '+mm(left)+' menit':'Kode kedaluwarsa, kirim ulang kode';
  c.classList.toggle('bad',!left);
  const w=Math.ceil((NXOTP.resendAt-Date.now())/1000),r=$('#r13');
  r.disabled=w>0;r.textContent=w>0?'Kirim ulang kode ('+w+' d)':'Kirim ulang kode'};
 tick();tm=setInterval(tick,1000);
 $('#v13').onclick=verify;$('#c13').onkeydown=e=>{if(e.key=='Enter')verify()};
 $('#r13').onclick=async()=>{const r=$('#r13');r.disabled=true;
  try{await NXOTP.request(pend.email,pend.mode,pend.username);$('#c13').value='';$('#c13').dispatchEvent(new Event('input'));T('Kode baru dikirim')}
  catch(e){T(e.message)}
  tick()};
 $('#b13').onclick=()=>{const m=pend&&pend.mode;stop();m=='reset'?reset():register()}}

let vb=false;
async function verify(){if(vb)return;const token=val('c13').replace(/\D/g,''),b=$('#v13');if(token.length<6)return T('Kode belum lengkap');vb=true;b.disabled=true;
 try{const cek=pend.mode=='reset';const r=await NXOTP.finish(pend.email,token,cek?{...pend,check:true}:pend);
  if(r.error)return T(r.error);
  if(cek)return baru(token);
  window.nxPass=pend.password;await done(r)
 }catch(e){T('Tidak bisa menghubungi server')}finally{vb=false;b.disabled=false}}

// ---------- Password baru (setelah kode benar) ----------
function baru(token){stop();slide(1);
 box.innerHTML=`<h2>Password baru</h2><p class="mu">Kode benar. Buat password barumu.</p>
${pw('p13','Password baru','Minimal 6 karakter','new-password')}
${pw('q13','Ulangi password','Ketik sekali lagi','new-password')}
<button class="btn" id="s13">Simpan password</button><button class="btn g" id="b13">Kembali</button>`;
 wire();$('#b13').onclick=reset;
 const simpan=async()=>{const p=$('#p13').value,b=$('#s13');
  if(p.length<6||p.length>72)return T('Password 6–72 karakter');
  if(p!==$('#q13').value)return T('Password tidak sama');
  b.disabled=true;
  try{const r=await NXOTP.finish(pend.email,token,{...pend,password:p});
   if(r.error)return T(r.error);
   window.nxPass=p;await done(r)
  }catch(e){T('Tidak bisa menghubungi server')}finally{b.disabled=false}};
 $('#s13').onclick=simpan;$('#q13').onkeydown=e=>{if(e.key=='Enter')simpan()}}

// ---------- Sesi berhasil -> masuk ke aplikasi ----------
async function done(r){mail=r.email;cl=client();
 const{data,error}=await cl.auth.setSession({access_token:r.access_token,refresh_token:r.refresh_token});
 if(error||!data||!data.session)return T('Sesi gagal dibuat: '+((error&&error.message)||'coba lagi'));
 let name=r.username;
 if(!name){const{data:p}=await cl.from('profiles').select('username').eq('id',data.session.user.id).single();name=p&&p.username}
 if(!name)return T('Profil tidak ditemukan di server');
 const A=baca(AK,{});if(!Object.hasOwn(A,mail)){A[mail]={name,bio:'',salt:'',hash:''};if(!tulis(AK,A))return T('Penyimpanan browser tidak tersedia')}
 stop();pend=null;guest=false;muat(mail);sesi(mail,true);login();enter()}

window.nxMasuk=done;
const k0=window.keluar;window.keluar=()=>{const was=guest,id=uid;k0();if(!was&&id){try{localStorage.removeItem('nx-sb-'+id)}catch(e){}location.reload()}else login()};
login();
})();
