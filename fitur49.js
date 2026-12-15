/* fitur49 — desktop: Ctrl/Cmd+K cari di semua chat; paste (Ctrl+V) & drag-drop gambar ke chat */
(()=>{
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()=='k'){
   e.preventDefault();try{if(typeof gsOpen=='function')gsOpen()}catch(_){}}
 });

 // chat terbuka & tidak ada sheet/story di atasnya
 const siap=()=>{const c=$('#chat');return !!(c&&c.classList.contains('on')&&c.classList.contains('has')&&c.offsetParent&&cur&&!$('#sheet.on')&&!$('#story.on'))};
 const gambar=l=>[...(l||[])].find(f=>f&&/^image\//.test(f.type));

 // kecilkan seperti pilihFoto (maks 800px, JPEG 70%)
 const kecil=(f,cb)=>{const g=new Image(),u=URL.createObjectURL(f);
  g.onload=()=>{const hm=(typeof S=='function'&&S().hemat),s=Math.min(1,(hm?480:800)/Math.max(g.width,g.height)),c=document.createElement('canvas');
   c.width=Math.round(g.width*s);c.height=Math.round(g.height*s);c.getContext('2d').drawImage(g,0,0,c.width,c.height);
   URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',hm?.5:.7))};
  g.onerror=()=>{URL.revokeObjectURL(u);T('Foto tidak bisa dibuka')};g.src=u};

 // pratinjau dulu, kirim hanya jika dikonfirmasi
 const tanya=f=>{
  if(lock())return;
  try{if(typeof blk=='function'&&blk(cur))return}catch(_){}
  const n=cur;
  kecil(f,d=>{
   sheet(`<h3>Kirim foto ini?</h3><div class="pad" style="gap:10px"><img src="${d}" alt="Pratinjau" style="max-width:100%;max-height:50vh;object-fit:contain;border-radius:12px;align-self:center"><button class="btn" id="kf49">Kirim</button><button class="btn g" onclick="sheetX()">Batal</button></div>`);
   const b=$('#kf49');if(b)b.onclick=()=>{sheetX();tambah(n,{img:d},'📷 Foto')}})};

 window.nxFotoKirim=tanya; // dipakai fitur51 (terima share)
 document.addEventListener('paste',e=>{
  if(!siap())return;const f=gambar(e.clipboardData&&e.clipboardData.files);
  if(!f)return;e.preventDefault();tanya(f)});

 // drag & drop ke area chat
 let dn=0;const adaFile=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files');
 const tgt=e=>e.target&&e.target.closest&&e.target.closest('#chat');
 const off=()=>{dn=0;const c=$('#chat');c&&c.classList.remove('drop49')};
 document.addEventListener('dragenter',e=>{if(!adaFile(e)||!tgt(e)||!siap())return;e.preventDefault();dn++;$('#chat').classList.add('drop49')});
 document.addEventListener('dragover',e=>{if(!adaFile(e)||!tgt(e)||!siap())return;e.preventDefault()});
 document.addEventListener('dragleave',e=>{if(!adaFile(e)||!tgt(e))return;if(--dn<=0)off()});
 document.addEventListener('drop',e=>{
  if(!adaFile(e)||!tgt(e)||!siap())return;
  e.preventDefault();off();
  const f=gambar(e.dataTransfer.files);
  if(!f)return T('Saat ini hanya gambar yang bisa di-drop ke chat');
  tanya(f)});

 // pintasan chat: Ctrl+F cari di chat, Alt+↑/↓ pindah chat, ↑ (kolom kosong) edit pesan terakhir
 document.addEventListener('keydown',e=>{
  if(!siap())return;
  const k=e.key;
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&k.toLowerCase()=='f'){
   e.preventDefault();try{qOpen()}catch(_){}return}
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(k=='ArrowUp'||k=='ArrowDown')){
   const r=[...document.querySelectorAll('#cl .row')];if(r.length<2)return;
   const i=r.findIndex(x=>x.classList.contains('sel'));
   e.preventDefault();r[(i+(k=='ArrowDown'?1:-1)+r.length)%r.length].click();return}
  if(k=='ArrowUp'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   const mi=$('#mi');if(!mi||document.activeElement!==mi||mi.value)return;
   const l=(M[cur]||[]).filter(m=>m.me&&m.x&&!m.del&&!m.sys&&!m.sch).pop();
   if(l){e.preventDefault();try{ed(l.id)}catch(_){}}}
 });
})();
