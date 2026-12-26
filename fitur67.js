// ChatHub fitur67: "Apa yang sedang kamu pikirkan", terakhir dilihat + ulang tahun di Info (butuh profil-info.sql), ikon menu polos.
(()=>{
const TANYA='Apa yang sedang kamu pikirkan?';
const O67=()=>window.NXO,sbc=()=>O67()&&O67().sb(),aku=()=>O67()&&O67().mine();
const safe=s=>String(s||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const tgl=d=>d?new Date(d+'T00:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'Belum diisi';
let my={},loaded='';
async function muat(){const m=aku();if(!m||loaded==m.id)return;loaded=m.id;
 const{data,error}=await sbc().from('profiles').select('birthday,thought').eq('id',m.id).maybeSingle();
 if(error){loaded='';return}my=data||{};render()}
async function simpan(v){const m=aku();if(!m)return T('Masuk ke akun online dulu');
 const{error}=await sbc().from('profiles').update(v).eq('id',m.id);
 if(error)return T('Gagal menyimpan. Jalankan profil-info.sql di Supabase');
 Object.assign(my,v);T('Tersimpan');render()}

// ---------- catatan di atas foto profil ----------
window.pikir67=()=>{if(lock())return;sheet(`<h3>${TANYA}</h3><div class="pad" style="gap:10px"><input class="fld" id="pk67" maxlength="60" placeholder="Tulis di sini…" value="${safe(my.thought)}"><button class="btn" id="ok67">Bagikan</button><button class="btn g" id="del67">Hapus</button></div>`);
 $('#ok67').onclick=()=>{const v=$('#pk67').value.trim();sheetX();simpan({thought:v||null})};
 $('#del67').onclick=()=>{sheetX();simpan({thought:null})}};
const rd=window.render;window.render=()=>{rd();muat();const b=$('#pro32 .p32note');if(b){b.textContent=my.thought||TANYA;b.onclick=pikir67}};

// ---------- ulang tahun diatur pemiliknya di Edit profil ----------
const su=window.sub;window.sub=k=>{su(k);const i=$('#sub.on #eb');if(k!='edit'||!i||$('#bd67'))return;
 const m=aku(),u=(m&&m.u)||'',en=$('#en');
 if(en){en.insertAdjacentHTML('beforebegin',(u?`<label class="mu" for="un67">Username</label><input class="fld" id="un67" maxlength="20" autocapitalize="none" autocomplete="off" value="${safe(u)}">`:'')+'<label class="mu" for="en">Nama</label>');
  i.insertAdjacentHTML('beforebegin','<label class="mu" for="eb">Bio</label>')}
 i.insertAdjacentHTML('afterend',`<label class="mu" for="bd67">Ulang tahun</label><input class="fld" type="date" id="bd67" value="${safe(my.birthday)}">`);
 $('#bd67').onchange=e=>simpan({birthday:e.target.value||null})};

// ---------- ganti username (butuh username.sql) ----------
let sibuk=0;const sp=window.simpanProfil;
window.simpanProfil=async()=>{const el=$('#un67'),m=aku();if(!el||!m)return sp();if(sibuk)return;
 if(!$('#en').value.trim())return sp();
 const u=el.value.trim().toLowerCase().replace(/^@/,'');if(u==m.u)return sp();
 if(!/^[a-z0-9_]{3,20}$/.test(u))return T('Username 3–20: huruf kecil, angka, _');
 sibuk=1;let error;try{({error}=await sbc().rpc('ganti_username',{baru:u}))}catch(e){error=e}sibuk=0;
 if(error)return T(/dipakai/.test(error.message)?'Username sudah dipakai':'Gagal mengganti username. Jalankan username.sql di Supabase');
 m.u=u;sp();T('Username diganti jadi @'+u)};

// teman yang ganti username: pindahkan chat lama ke nama baru (dikenali lewat id akun)
function ganti(lama,baru){
 const k=x=>x===lama?baru:x==='c:'+lama?'c:'+baru:x;
 const gabung=(a,b)=>Array.isArray(a)&&Array.isArray(b)?[...a,...b.filter(y=>!a.some(z=>z===y||(y&&y.id&&z&&z.id==y.id)))]:a;
 const deep=v=>{if(Array.isArray(v))return v.map(deep);if(v&&typeof v=='object'){const o={};for(const[a,b]of Object.entries(v)){const n=k(a);o[n]=n in o?gabung(o[n],deep(b)):deep(b)}return o}return k(v)};
 if(M[lama]){M[baru]=gabung(M[lama],M[baru]||[]);delete M[lama]}
 const lm=C.find(c=>c.n==lama);if(lm){const i=C.findIndex(c=>c.n==baru);if(i>=0)C.splice(i,1);lm.n=baru}
 K.splice(0,K.length,...new Set(K.map(k)));
 setX(deep(X()));save();
 if(cur==lama){cur=baru;openChat(baru)}list();render()}
async function cekNama(){const m=aku(),n=O67();if(!m||document.hidden)return;
 const ids=n.ids(),semua=[...new Set(Object.values(ids))];if(!semua.length)return;
 const{data}=await sbc().from('profiles').select('id,username').in('id',semua);
 for(const p of data||[]){if(!/^[a-z0-9_]{3,20}$/.test(p.username))continue;const baru='@'+p.username;
  for(const[lama,id]of Object.entries(n.ids()))if(id==p.id&&lama!=baru&&lama[0]=='@')ganti(lama,baru)}}
window.cekNama67=cekNama;setTimeout(cekNama,4000);setInterval(cekNama,15000);

// ---------- ikon garis polos ----------
const P={Cari:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5',Bisukan:'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM4 4l16 16',
 Arsip:'M4 8h16v12H4zM3 4h18v4H3zM9 12h6',Terjemah:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
 Info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7v.1',Jam:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2',
 Kue:'M4 21h16M5 21v-8h14v8M5 16h14M12 13V9M12 5v1',Pikir:'M4 5h16v11H9l-5 4z'};
const svg=k=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg>`;
function polos(){document.querySelectorAll('#sheet .sbox .row').forEach(r=>{const t=r.querySelector('b'),i=r.querySelector('.ico')||r.firstElementChild;
 const k=t&&Object.keys(P).find(k=>t.textContent.includes(k));if(k&&i&&!i.contains(t))i.innerHTML=svg(k)})}
const cm=window.cmenu;window.cmenu=()=>{cm();polos()};

// ---------- halaman Info lawan bicara: hanya bisa dilihat ----------
const row=(ic,judul,id)=>`<div class="row"><span class="ico">${svg(ic)}</span><span class="m"><b>${judul}</b><span class="mu" id="${id}">Memuat…</span></span></div>`;
const inf=window.info11;window.info11=async()=>{inf();const n=cur,s=$('#sub');
 const u=s.querySelector('#ultah');u&&u.closest('label').remove();
 const chips=s.querySelector('.chips'),box=chips&&chips.nextElementSibling;if(!box)return;
 if(C.some(x=>x.n==n&&x.g))return; // grup tidak punya data pribadi
 box.insertAdjacentHTML('afterbegin',row('Jam','Terakhir dilihat','ls67')+row('Kue','Ulang tahun','ul67')+row('Pikir','Sedang dipikirkan','th67'));
 const ls=box.querySelector('#ls67'),ul=box.querySelector('#ul67'),th=box.querySelector('#th67'),to=(O67()&&O67().ids()||{})[n];
 if(!to||!sbc()){[ls,ul,th].forEach(e=>e.closest('.row').style.display='none');return}
 const[a,b]=await Promise.all([sbc().from('status').select('seen').eq('id',to).maybeSingle(),
  sbc().from('profiles').select('birthday,thought').eq('id',to).maybeSingle()]);
 ls.textContent=a.data&&a.data.seen?new Date(a.data.seen).toLocaleString('id-ID',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Tidak tersedia';
 ul.textContent=b.error?'Tidak tersedia':tgl(b.data&&b.data.birthday);
 th.textContent=b.error?'Tidak tersedia':(b.data&&b.data.thought)||'Belum ada';
 [ls,ul,th].forEach(e=>{if(/^(Tidak tersedia|Belum ada)$/.test(e.textContent))e.closest('.row').style.display='none'})};
document.head.insertAdjacentHTML('beforeend','<style>#app #p3 .p32ava{padding-top:54px}</style>');
if(me)render();
})();
