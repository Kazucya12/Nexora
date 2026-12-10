// NEXORA: penanda username (tersedia / ditemukan)
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
let t;
document.addEventListener('input',e=>{const i=e.target;if(!['u13','on','of'].includes(i.id))return;
 clearTimeout(t);let h=i.nextElementSibling;
 if(!h||!h.classList.contains('uh')){h=document.createElement('small');h.className='uh';h.setAttribute('aria-live','polite');i.after(h)}
 const u=i.value.trim().toLowerCase().replace(/^@/,''),cari=i.id=='of';
 const show=(s,c)=>{h.textContent=s;h.style.color=c||''};
 if(!u)return show('');
 if(!/^[a-z0-9_]{3,20}$/.test(u))return show('3–20 karakter: huruf, angka, _');
 show('Memeriksa…');
 t=setTimeout(async()=>{try{
   const r=await fetch(NX_SERVER.url+'/rest/v1/rpc/username_ada',{method:'POST',headers:{apikey:NX_SERVER.key,'Content-Type':'application/json'},body:JSON.stringify({u})});
   if(!r.ok)throw 0;const ada=await r.json();
   if(i.value.trim().toLowerCase().replace(/^@/,'')!==u)return;
   const ok=cari?ada:!ada;
   show(cari?(ada?'✅ @'+u+' ditemukan':'❌ @'+u+' tidak ditemukan'):(ada?'❌ Username sudah dipakai':'✅ Username tersedia'),ok?'#4ade80':'#ff6b81')
  }catch(x){show('Tidak bisa memeriksa sekarang')}},500)});
})();
