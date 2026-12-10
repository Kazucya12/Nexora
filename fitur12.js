// NEXORA 2.0: akun online + chat realtime (Supabase)
(()=>{
let sb=null,mine=null,owner=null,busy=0,again=0;
const cfg=()=>{if(NX_SERVER.url)return NX_SERVER;try{return JSON.parse(localStorage.getItem('nexora_server'))||NX_SERVER}catch(e){return NX_SERVER}};
const O=()=>S().ol||{},put=o=>sS({ol:{...O(),...o}});
const plain=h=>{const t=document.createElement('textarea');t.innerHTML=h;return t.value};
const IMG=/^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/;

async function connect(){const c=cfg();owner=uid;mine=null;if(sb){sb.removeAllChannels();sb=null}if(!c.url||!me||guest)return;
 try{sb=supabase.createClient(c.url,c.key,{auth:{storageKey:'nx-sb-'+uid}})}catch(e){return T('Alamat server tidak valid')}
 const{data}=await sb.auth.getSession();if(data.session)await start(data.session.user.id)}
async function start(id){const{data}=await sb.from('profiles').select('username').eq('id',id).single();if(!data)return;mine={id,u:data.username};
 sb.channel('pesan').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'recipient=eq.'+id},pull).subscribe(s=>{if(s=='SUBSCRIBED')pull()})}

function contact(u,id){const n='@'+u;put({ids:{...(O().ids||{}),[n]:id}});if(!K.includes(n))K.push(n);if(!M[n])M[n]=[];if(!C.some(c=>c.n==n))C.unshift({n,m:'Kontak online',t:now()});return n}

async function pull(){if(!mine)return;if(busy){again=1;return}busy=1;const who=owner;
 try{for(;;){const{data,error}=await sb.from('messages').select('*').gt('id',O().last||0).order('id').limit(50);if(error||!data.length||who!=uid)break;
  const miss=[...new Set(data.map(r=>r.sender==mine.id?r.recipient:r.sender))];const{data:P}=await sb.from('profiles').select('id,username').in('id',miss);if(!P)break;
  for(const r of data){const out=r.sender==mine.id,p=P.find(x=>x.id==(out?r.recipient:r.sender));if(!p||!/^[a-z0-9_]{3,20}$/.test(p.username))continue;const n=contact(p.username,p.id);
   if(M[n].some(m=>m.id==(out?r.client_id:'s'+r.id)))continue;
   const o={id:out?r.client_id:'s'+r.id,t:new Date(r.created_at).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})};if(out){o.me=1;o.net=1}
   if(r.kind!='text'&&IMG.test(r.img||''))o[r.kind]=r.img;else o.x=esc(r.body||'');M[n].push(o);
   const c=C.find(x=>x.n==n);c.m=o.x||'📷 Foto';c.t=o.t;if(!out&&cur!=n)c.u=1;C=[c,...C.filter(x=>x!=c)]}
  put({last:data[data.length-1].id});save();if(cur&&M[cur])draw();list()}}finally{busy=0;if(again){again=0;pull()}}}

let sending=0;
async function flush(){if(!mine||sending||owner!=uid)return;sending=1;
 try{for(const[n,id]of Object.entries(O().ids||{}))for(const m of M[n]||[]){if(m.net!==0||m.sch)continue;const kind=m.img?'img':m.stk?'stk':'text',img=m.img||m.stk||null;
  const{error}=await sb.from('messages').insert({sender:mine.id,recipient:id,client_id:m.id,kind,img,body:img?null:plain(m.x||'')});
  if(!error||error.code=='23505'){m.net=1;save()}else if(error.code=='23514'){m.net=2;save();T('Pesan atau foto terlalu besar')}else return}}finally{sending=0}}

const tb0=window.tambah;window.tambah=(n,m,label)=>{const o=tb0(n,m,label);if(o&&(O().ids||{})[n]){if(o.x||o.img||o.stk){o.net=0;save();flush()}else T('Jenis ini belum terkirim online (baru teks, foto, stiker)')}return o};

// ---------- halaman akun ----------
const page=h=>{const s=$('#sub');s.classList.add('on');s.innerHTML=`<div class="top"><button class="ib" aria-label="Kembali" onclick="$('#sub').classList.remove('on')">←</button><h3>Akun online</h3></div><div class="body"><div class="pad">${h}</div></div>`};
const val=i=>$('#'+i).value.trim();
window.olPage=()=>{if(guest)return T('Daftar dulu untuk memakai akun online');const c=cfg();
 if(!c.url)return page('<p class="mu">Hubungkan ke proyek Supabase milikmu.</p><input class="fld" id="ou" placeholder="https://xxxx.supabase.co"><input class="fld" id="ok2" placeholder="anon / publishable key"><button class="btn" onclick="olServer()">Simpan</button>');
 if(mine)return page(`<h2>@${mine.u}</h2><p class="mu">Terhubung. Bagikan username ini ke temanmu.</p><input class="fld" id="of" placeholder="username teman" autocapitalize="none"><button class="btn" onclick="olAdd()">Mulai chat</button><button class="btn g" onclick="olOut()">Keluar akun online</button>`);
 page('<input class="fld" id="oe" type="email" placeholder="Email"><input class="fld" id="op" type="password" placeholder="Kata sandi (min. 6)"><input class="fld" id="on" placeholder="Username (hanya saat daftar)" autocapitalize="none"><button class="btn" onclick="olAuth(0)">Masuk</button><button class="btn g" onclick="olAuth(1)">Daftar</button>'+(NX_SERVER.url?'':'<button class="mu" onclick="olReset()">Ganti server</button>'))};
window.olServer=async()=>{const url=val('ou').replace(/\/+$/,''),key=val('ok2');if(!/^https:\/\/\S+$/.test(url)||!key)return T('Isi alamat https dan key');if(key.startsWith('sb_secret_')||atobSafe(key).includes('service_role'))return T('Jangan pakai service_role/secret key!');try{localStorage.setItem('nexora_server',JSON.stringify({url,key}))}catch(e){}await connect();olPage()};
function atobSafe(k){try{return atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))}catch(e){return''}}
window.olReset=()=>{try{localStorage.removeItem('nexora_server')}catch(e){}connect();olPage()};
window.olAuth=async up=>{if(!sb)return T('Server belum terhubung');const email=val('oe'),password=$('#op').value,username=val('on').toLowerCase();
 if(up&&!/^[a-z0-9_]{3,20}$/.test(username))return T('Username 3–20: huruf kecil, angka, _');
 const{data,error}=up?await sb.auth.signUp({email,password,options:{data:{username}}}):await sb.auth.signInWithPassword({email,password});
 if(error)return T(up?'Gagal daftar (username/email mungkin sudah dipakai): '+error.message:error.message);
 if(!data.session)return T('Cek email untuk konfirmasi, lalu Masuk');await start(data.session.user.id);olPage()};
window.olAdd=async()=>{const u=val('of').toLowerCase().replace(/^@/,'');const{data}=await sb.from('profiles').select('id,username').eq('username',u).maybeSingle();
 if(!data||data.id==mine.id)return T('Username tidak ditemukan');const n=contact(data.username,data.id);save();render();$('#sub').classList.remove('on');openChat(n)};
window.olOut=async()=>{await sb.auth.signOut();sb.removeAllChannels();mine=null;put({ids:{},last:0});olPage()};

const hm=window.homeMenu;window.homeMenu=()=>{hm();$('#sheet h3').insertAdjacentHTML('afterend',sr('🌐','Akun online',mine?'@'+mine.u:'Chat antar HP','olPage()'))};
setInterval(()=>{if((me&&!guest?uid:null)!==(owner&&sb?owner:null)&&cfg().url&&me&&!guest)connect();else{flush()}},3000);
setInterval(()=>{if(!document.hidden)pull()},15000);
})();
