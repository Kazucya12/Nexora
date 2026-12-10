// NEXORA: satu login (email + kode) untuk akun lokal sekaligus online
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
let cl=null,mail='';
const css=document.createElement('style');
css.textContent='#login .pad>*:not(#l13):not(.logo){display:none!important}#l13{width:100%;display:flex;flex-direction:column;gap:12px}';
document.head.appendChild(css);
const box=document.createElement('div');box.id='l13';$('#login .pad').appendChild(box);
const val=i=>$('#'+i).value.trim();
const client=()=>supabase.createClient(NX_SERVER.url,NX_SERVER.key,{auth:{storageKey:'nx-sb-'+mail}});
function form(){box.innerHTML=`<h2>Masuk ke NEXORA</h2><p class="mu">Kode masuk dikirim ke emailmu.</p>
<input class="fld" id="m13" type="email" placeholder="Email" autocomplete="email">
<input class="fld" id="u13" placeholder="Username (hanya untuk akun baru)" autocapitalize="none" maxlength="20">
<button class="btn" id="s13">Kirim kode</button><button class="btn g" id="t13">👀 Masuk sebagai Pengunjung</button>`;
 $('#m13').value=mail;$('#s13').onclick=send;$('#t13').onclick=()=>tamu()}
async function send(){const email=val('m13').toLowerCase(),username=val('u13').toLowerCase(),b=$('#s13');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return T('Email tidak valid');
 if(username&&!/^[a-z0-9_]{3,20}$/.test(username))return T('Username 3–20: huruf kecil, angka, _');
 mail=email;b.disabled=true;
 try{cl=client();const{error}=await cl.auth.signInWithOtp({email,options:{shouldCreateUser:!!username,data:{username}}});
  if(error)return T(!username&&/signups not allowed/i.test(error.message)?'Akun baru? Isi username dulu':'Gagal kirim kode: '+error.message);
  box.innerHTML=`<h2>Cek emailmu</h2><p class="mu">Masukkan kode yang dikirim. Cek juga folder spam.</p>
<input class="fld" id="c13" inputmode="numeric" autocomplete="one-time-code" maxlength="10" placeholder="Kode">
<button class="btn" id="v13">Verifikasi</button><button class="btn g" id="b13">Kembali</button>`;
  $('#v13').onclick=verify;$('#b13').onclick=form
 }catch(e){T('Tidak bisa menghubungi server')}finally{b.disabled=false}}
async function verify(){const token=val('c13').replace(/\D/g,''),b=$('#v13');if(token.length<6)return T('Kode belum lengkap');b.disabled=true;
 try{const{data,error}=await cl.auth.verifyOtp({email:mail,token,type:'email'});
  if(error||!data.session)return T('Kode salah atau kedaluwarsa');
  const{data:p}=await cl.from('profiles').select('username').eq('id',data.session.user.id).single();
  if(!p)return T('Profil tidak ditemukan di server');
  const A=baca(AK,{});if(!Object.hasOwn(A,mail)){A[mail]={name:p.username,bio:'',salt:'',hash:''};if(!tulis(AK,A))return T('Penyimpanan browser tidak tersedia')}
  guest=false;muat(mail);sesi(mail,true);form();enter()
 }catch(e){T('Tidak bisa menghubungi server')}finally{b.disabled=false}}
const k0=window.keluar;window.keluar=()=>{const was=guest,id=uid;k0();if(!was&&id){try{localStorage.removeItem('nx-sb-'+id)}catch(e){}location.reload()}else form()};
form();
})();
