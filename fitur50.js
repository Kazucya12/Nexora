/* fitur50 — transkrip pesan suara (Groq Whisper, /api/transcribe) & mode hemat data */
(()=>{
 const hemat=()=>{try{return !!S().hemat}catch(_){return false}};

 // ---------- Ubah pesan suara jadi teks (untuk pesan suara apa saja, masuk maupun keluar) ----------
 const OK='nexora_tr_ok';
 const dataURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
 const jalan=async id=>{
  const m=fm(id);if(!m||!m.vn||m.trBusy)return;
  m.trBusy=1;T('Mengubah ke teks…');
  try{
   const b=await(await fetch(m.vn)).blob();
   if(b.size>3*1024*1024){T('Pesan suara terlalu panjang untuk diubah ke teks');return}
   const r=await NXOTP.post('/api/transcribe',{audio:await dataURL(b)});
   if(r.ok&&r.d&&typeof r.d.t=='string'){m.tr=esc(r.d.t||'(tidak ada ucapan terdeteksi)');m.tro=true;save();keep(draw)}
   else T((r.d&&r.d.error)||'Transkrip gagal, coba lagi');
  }catch(e){T('Transkrip gagal, coba lagi')}finally{m.trBusy=0}
 };
 const trk0=window.trk;
 window.trk=id=>{
  const m=fm(id);
  if(!m||!m.vn||m.tr!==undefined)return trk0(id);          // sudah ada transkrip -> tampil/sembunyikan
  if(lock())return;
  let ok=false;try{ok=localStorage.getItem(OK)=='1'}catch(_){}
  if(ok)return jalan(id);
  sheet('<h3>Ubah ke teks?</h3><p class="mu">Audio pesan suara ini akan dikirim ke server transkripsi (Groq) supaya bisa dibaca sebagai teks. Untuk proses ini, audionya keluar dari enkripsi ujung-ke-ujung. Pesan aslinya di chat tidak berubah.</p><div class="pad" style="gap:8px"><button class="btn" id="tr50">Lanjutkan</button><button class="btn g" onclick="sheetX()">Batal</button></div>');
  const b=$('#tr50');if(b)b.onclick=()=>{sheetX();try{localStorage.setItem(OK,'1')}catch(_){}jalan(id)};
 };

 // ---------- Hemat data ----------
 // 1) tombol di Pengaturan > Penyimpanan
 const sub0=window.sub;
 window.sub=k=>{sub0(k);if(k!='sto')return;const b=$('#sub.on .body');
  if(b&&!b.querySelector('[aria-label="Hemat data"]'))b.insertAdjacentHTML('afterbegin',tgp('Hemat data','Foto dikecilkan lebih kuat & panggilan video diringankan','hemat'))};
 // 2) foto lebih kecil saat hemat data (480px / 50%) — selain itu sama seperti bawaan (800px / 70%)
 window.pilihFoto=cb=>{const i=document.createElement('input');i.type='file';i.accept='image/*';
  i.onchange=()=>{const f=i.files[0];if(!f)return;const g=new Image(),u=URL.createObjectURL(f);
   g.onload=()=>{const h=hemat(),s=Math.min(1,(h?480:800)/Math.max(g.width,g.height)),c=document.createElement('canvas');
    c.width=Math.round(g.width*s);c.height=Math.round(g.height*s);c.getContext('2d').drawImage(g,0,0,c.width,c.height);
    URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',h?.5:.7))};
   g.onerror=()=>{URL.revokeObjectURL(u);T('Foto tidak bisa dibuka')};g.src=u};i.click()};
 // 3) kamera panggilan: resolusi & fps rendah saat hemat data (kamera belakang/pemindai QR tidak disentuh)
 const md=navigator.mediaDevices;
 if(md&&md.getUserMedia){const g=md.getUserMedia.bind(md);
  md.getUserMedia=c=>{try{
   if(hemat()&&typeof CL!='undefined'&&CL&&c&&c.video){
    const v=c.video===true?{}:{...c.video},fm_=v.facingMode,env=fm_=='environment'||(fm_&&fm_.ideal=='environment');
    if(!env){v.width={ideal:320,max:480};v.height={ideal:240,max:360};v.frameRate={ideal:15,max:15};c={...c,video:v}}}
  }catch(_){}return g(c)}}
})();
