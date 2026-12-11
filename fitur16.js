// NEXORA: kontak = pengguna online. Login langsung bisa chat, tanpa langkah "tambah teman" / kontak lokal.
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
let tm=0,rt=0;
const su1=window.sub;
window.sub=k=>{su1(k);if(k!='kon')return;const s=$('#sub.on');if(!s)return;
 const h=s.querySelector('h3');h&&(h.textContent='Cari pengguna');
 s.querySelector('.body').innerHTML='<div class="pad"><input class="fld" id="kq" placeholder="🔍 Cari username" autocapitalize="none" maxlength="20"><div id="kl"></div></div>';
 $('#kq').oninput=()=>{clearTimeout(tm);tm=setTimeout(load,300)};load()};
async function load(){const l=$('#kl');if(!l)return;const O=window.NXO,m=O&&O.sb()&&O.mine();
 if(!m){clearTimeout(rt);const e=guest?'TAMU':(O&&O.err&&O.err())||'';
  const msg=e=='TAMU'?'Mode pengunjung tidak terhubung ke server. Keluar lalu masuk dengan akun.':
   e=='SESI'?'Sesi server sudah habis. Keluar lalu masuk lagi.':
   e=='PROFIL'?'Akunmu belum punya profil di server (tabel profiles), jadi belum bisa mencari pengguna.':
   e?esc(e):'Menyambungkan ke server…';
  l.innerHTML='<p class="mu">'+msg+'</p>'+(e?'<button class="btn g" onclick="NXO.retry()">Coba lagi</button>':'');
  rt=setTimeout(load,e?5000:1500);return}
 const q=($('#kq').value||'').trim().toLowerCase().replace(/^@/,'').replace(/[^a-z0-9_]/g,'');
 let r=O.sb().from('profiles').select('id,username').neq('id',m.id).order('username').limit(30);if(q)r=r.ilike('username','%'+q+'%');
 const{data,error}=await r;if(!$('#kl'))return;
 if(error)return l.innerHTML='<p class="mu">Gagal memuat: '+esc(error.message)+'</p>';
 l.innerHTML=data.length?data.filter(p=>/^[a-z0-9_]{3,20}$/.test(p.username)).map(p=>`<button class="row" onclick="kOpen('${p.id}','${p.username}')">${av(p.username,40)}<span class="m"><b>@${p.username}</b></span></button>`).join(''):'<p class="mu">Tidak ada pengguna.</p>'}
window.kOpen=(id,u)=>{if(!/^[0-9a-f-]{36}$/.test(id)||!/^[a-z0-9_]{3,20}$/.test(u))return;const n=NXO.contact(u,id);save();render();$('#sub').classList.remove('on');openChat(n)};
const hm1=window.homeMenu;window.homeMenu=()=>{hm1();const e=document.querySelector('#sheet [onclick*="olPage"]');e&&e.remove()};
})();
