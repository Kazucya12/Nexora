// ChatHub fitur65: tampilan seragam, kerangka loading, Kirim ulang, tanpa tombol kosong, Apa yang baru
(()=>{
const st=document.createElement('style');
st.textContent=`
#app{--r65:16px;font-family:system-ui,-apple-system,Roboto,sans-serif}
#app button,#app input,#app textarea{font-family:inherit}
#app .ib{min-width:44px;min-height:44px;display:inline-grid;place-items:center;border-radius:50%}
#app .btn,#app .fld{min-height:48px;border-radius:var(--r65)}
#app .row{min-height:60px;column-gap:12px}
#app .sec{font-size:13px;font-weight:700;letter-spacing:.3px}
#app [onclick*="Lampiran segera hadir"]{display:none}
.sk65{color:transparent!important;height:220px;margin:12px 16px;border-radius:16px;
 background:repeating-linear-gradient(180deg,transparent 0 56px,var(--bg,#06202c) 56px 72px),linear-gradient(100deg,#8881 30%,#8884 50%,#8881 70%) 0 0/200% 100%;animation:sk65 1.2s linear infinite}
@keyframes sk65{to{background-position:0 0,-200% 0}}
.ulang65{display:block;margin-top:6px;padding:8px 14px;min-height:36px;border-radius:99px;background:#b3261e;color:#fff;font-weight:700;font-size:13px}
@media(prefers-reduced-motion:reduce){.sk65{animation:none}}`;
document.head.appendChild(st);

function rapikan(){
  document.querySelectorAll('#app p.mu').forEach(p=>p.classList.toggle('sk65',/^(Memuat|Menyambungkan)[^:]*(…|\.\.\.)$/.test(p.textContent.trim())));
  document.querySelectorAll('#app img:not([loading])').forEach(i=>{i.loading='lazy';i.decoding='async'});
  document.querySelectorAll('#chat .b.me[id^="m"]').forEach(b=>{
    const id=b.id.slice(1),m=typeof fm=='function'&&fm(id),ada=b.querySelector('.ulang65');
    if(m&&m.net===2&&!m.del){
      if(ada)return;
      const t=document.createElement('button');t.className='ulang65';t.textContent='↻ Gagal terkirim · Kirim ulang';
      t.onclick=e=>{e.stopPropagation();window.olRetry&&window.olRetry(id)};b.appendChild(t)}
    else ada&&ada.remove()});
  const body=document.querySelector('#p3 .body');
  if(body&&!document.getElementById('baru65'))body.insertAdjacentHTML('beforeend','<button class="row" id="baru65" onclick="apaBaru65()"><span class="ico">✨</span><span class="m"><b>Apa yang baru</b><span class="mu">Lihat isi update terakhir</span></span>›</button>')}

// tombol Edit Profil lama hanya menampilkan "segera hadir": arahkan ke halaman yang berfungsi
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[onclick*="Edit profil segera hadir"]');
  if(!b)return;e.stopPropagation();e.preventDefault();window.sub&&window.sub('edit')},true);

const BARU=[['💬','Geser pesan untuk membalas'],['🎉','Animasi reaksi dan Kapsul Waktu baru'],['🔎','Cari teman lewat nama atau username'],['📞','Panggilan tetap kecil saat diperkecil'],['↻','Tombol Kirim ulang untuk pesan gagal'],['💎','Semua fitur gratis, tanpa iklan']];
window.apaBaru65=()=>window.sheet&&sheet('<h3>✨ Apa yang baru</h3>'+BARU.map(x=>'<div class="row" style="cursor:default"><span class="ico">'+x[0]+'</span><span class="m">'+x[1]+'</span></div>').join(''));

let tunda=0;
new MutationObserver(()=>{if(!tunda)tunda=setTimeout(()=>{tunda=0;rapikan()},80)}).observe(document.getElementById('app'),{childList:true,subtree:true});
rapikan();
// tampilkan sekali setelah update, saat beranda sudah terbuka
const cek=setInterval(()=>{
  const m=document.getElementById('main');if(!m||!m.classList.contains('on')||document.querySelector('#sheet.on,#call.on'))return;
  clearInterval(cek);
  try{if(localStorage.nxBaru!='65'){localStorage.nxBaru='65';apaBaru65()}}catch(e){}},2000);
})();
