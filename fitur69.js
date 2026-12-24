// NEXORA fitur69 — hapus kontak (sekaligus pertemanan di server)
(()=>{
let target='';
window.hapusKontak=n=>{target=n;
 sheet('<h3>Hapus kontak?</h3><p class="mu" style="padding:0 16px">Kontak, pertemanan, dan chat di HP ini akan dihapus.</p><div class="pad" style="gap:8px;flex:none"><button class="btn" style="background:#e5384f;color:#fff" id="hk69">Hapus kontak</button><button class="btn g" onclick="sheetX()">Batal</button></div>');
 $('#hk69').onclick=hapus};
async function hapus(){
 const n=target,b=$('#hk69');b.disabled=true;
 const O=window.NXO,sb=O&&O.sb&&O.sb(),me=O&&O.mine&&O.mine(),id=((S().ol||{}).ids||{})[n];
 if(sb&&me&&id){
  try{
   const pas=`and(requester.eq.${me.id},addressee.eq.${id}),and(requester.eq.${id},addressee.eq.${me.id})`;
   const d=await sb.from('friends').delete().or(pas);if(d.error)throw d.error;
   const s=await sb.from('friends').select('id').or(pas);
   if(s.data&&s.data.length)throw new Error('ditolak server, jalankan hapus-teman.sql');
  }catch(e){b.disabled=false;return T('Gagal menghapus: '+e.message)}
 }
 sheetX();
 K.splice(0,K.length,...K.filter(k=>k!==n));
 C=C.filter(c=>c.n!==n);delete M[n];
 if(cur===n)closeChat();
 save();list();T('Kontak '+n+' dihapus');
 if(document.querySelector('#sub.on')&&document.querySelector('#kn'))sub('kon');
}
function pasang(){
 // halaman Kontak
 if(document.querySelector('#sub.on #kn'))document.querySelectorAll('#sub button.row').forEach(r=>{
  const b=r.querySelector('.m b');if(!b||r.dataset.hk)return;r.dataset.hk=1;
  const x=document.createElement('button');x.className='btn g';x.textContent='Hapus kontak';
  x.style.cssText='width:auto;margin:0 16px 8px auto;display:block;min-height:36px;padding:0 14px';
  x.onclick=()=>hapusKontak(b.textContent.trim());r.after(x)});
 // menu titik tiga di chat
 const h=[...document.querySelectorAll('#sheet.on button')].find(e=>/Hapus chat/.test(e.textContent)&&e.classList.contains('row'));
 if(h&&cur&&cur[0]=='@'&&!document.getElementById('hkm69')){
  const x=document.createElement('button');x.id='hkm69';x.className='row';x.innerHTML='<span class="m"><b>🗑️ Hapus kontak</b></span>';
  const n=cur;x.onclick=()=>hapusKontak(n);h.after(x)}
}
new MutationObserver(pasang).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
