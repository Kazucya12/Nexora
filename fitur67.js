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
 if(en){en.insertAdjacentHTML('beforebegin',(u?`<span class="mu">Username (tidak bisa diubah)</span><div class="fld" id="un67" style="opacity:.7">@${safe(u)}</div>`:'')+'<label class="mu" for="en">Nama</label>');
  i.insertAdjacentHTML('beforebegin','<label class="mu" for="eb">Bio</label>')}
 i.insertAdjacentHTML('afterend',`<label class="mu" for="bd67">Ulang tahun</label><input class="fld" type="date" id="bd67" value="${safe(my.birthday)}">`);
 $('#bd67').onchange=e=>simpan({birthday:e.target.value||null})};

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
 box.insertAdjacentHTML('afterbegin',row('Jam','Terakhir dilihat','ls67')+row('Kue','Ulang tahun','ul67')+row('Pikir','Sedang dipikirkan','th67'));
 const ls=box.querySelector('#ls67'),ul=box.querySelector('#ul67'),th=box.querySelector('#th67'),to=(O67()&&O67().ids()||{})[n];
 if(!to||!sbc()){ls.textContent=ul.textContent=th.textContent='Tidak tersedia';return}
 const[a,b]=await Promise.all([sbc().from('status').select('seen').eq('id',to).maybeSingle(),
  sbc().from('profiles').select('birthday,thought').eq('id',to).maybeSingle()]);
 ls.textContent=a.data&&a.data.seen?new Date(a.data.seen).toLocaleString('id-ID',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Tidak tersedia';
 ul.textContent=b.error?'Tidak tersedia':tgl(b.data&&b.data.birthday);
 th.textContent=b.error?'Tidak tersedia':(b.data&&b.data.thought)||'Belum ada'};
document.head.insertAdjacentHTML('beforeend','<style>#app #p3 .p32ava{padding-top:54px}</style>');
if(me)render();
})();
