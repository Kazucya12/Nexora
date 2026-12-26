// ChatHub fitur57 — rapikan tampilan: Profil ringkas, fitur pindah ke Pengaturan, Beranda mengelompokkan fitur.
// Tidak menghapus fitur apa pun: semua tombol memanggil fungsi yang sama seperti sebelumnya.
(()=>{
const q=s=>document.querySelector(s);
// Pengaturan: semua fitur yang dulu jadi kartu di Profil dikumpulkan di satu bagian "Fitur & alat".
// (Bantuan sudah ada sebagai baris sendiri di Pengaturan; blok lama di Profil disembunyikan lewat CSS.)
const FA=[['📚','Koleksi','Pesan berbintang',"sub('fav')"],['🏅','Badge','Pencapaian chat','badge48()'],
 ['🎨','Theme Studio','Warna aksen & latar chat','studio48()'],['🗄️','Vault','Catatan rahasia terenkripsi','vault48()'],
 ['🤖','ChatHub AI','Asisten pintar','ai48()'],['👑','Premium','Semua fitur gratis','prem48()']];
const row=x=>`<button class="row k57set" onclick="${x[3]}"><span class="ico">${x[0]}</span><span class="m"><b>${x[1]}</b><span class="mu">${x[2]}</span></span>›</button>`;
function pasang(){
 const p=q('#p3.vset'),body=p&&p.querySelector('.body');
 if(!body||body.querySelector('.k57set')||!body.querySelector('.card'))return;
 const html=`<div class="sec k57set">Fitur & alat</div>${FA.map(row).join('')}`;
 const sec=body.querySelector(':scope>.sec');
 if(sec)sec.insertAdjacentHTML('beforebegin',html);else body.insertAdjacentHTML('beforeend',html);
}
let raf=0;
const app=q('#app');
if(app)new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pasang)}).observe(app,{childList:true,subtree:true});
pasang();

// Beranda: gabungkan "Untuk kamu" + "Fitur unggulan" (15 kartu, ada yang dobel) jadi 3 kelompok.
const G=[['Sosial',['Komunitas','Status','Panggilan','Mini Game']],
 ['Konten',['Feed','Reels','Buat Reel','Reels Saya']],
 ['Alat',['ChatHub AI','Smart Search']],
 ['Lainnya',['Theme Studio','Together','Living Messages','Vault']]];
const old=window.exp48;
if(typeof old=='function')window.exp48=()=>{
 const html=old();
 try{
  const d=document.createElement('div');d.innerHTML=html;
  const body=d.querySelector('.body'),first=body&&body.querySelector('.g48');
  if(!first)return html;
  const T={};body.querySelectorAll('.c48').forEach(b=>{const n=b.querySelector('b');if(n)T[n.textContent.trim()]=b});
  const frag=document.createDocumentFragment();let n=0;
  G.forEach(([judul,L])=>{
   const it=L.map(x=>T[x]).filter(Boolean);if(!it.length)return;n+=it.length;
   const lipat=judul=='Lainnya',h=document.createElement(lipat?'summary':'h4');h.textContent=lipat?'Lainnya ▾':judul;
   const g=document.createElement('div');g.className='g48 k57';it.forEach(b=>g.appendChild(b));
   if(lipat){h.style.cssText='padding:14px 4px;font-weight:700;cursor:pointer';const w=document.createElement('details');w.append(h,g);frag.append(w)}else frag.append(h,g)});
  if(!n)return html;
  body.querySelectorAll('h4').forEach(h=>{if(/^(Untuk kamu|Fitur unggulan)$/.test(h.textContent.trim()))h.remove()});
  first.before(frag);
  body.querySelectorAll('.g48:not(.k57)').forEach(g=>g.remove());
  return d.innerHTML;
 }catch(e){return html}
};
})();

// Story Kamu + Tambah jadi satu lingkaran: tanda + kecil = buat story baru
(()=>{
const pasang=()=>{const a=document.querySelector('#st48 .stories>div:first-child');
 if(!a||a.querySelector('.plus57'))return;
 const b=document.createElement('button');b.className='plus57';b.textContent='+';b.setAttribute('aria-label','Tambah story');
 b.onclick=e=>{e.stopPropagation();snew()};a.appendChild(b)};
const app=document.querySelector('#app');
if(app)new MutationObserver(pasang).observe(app,{childList:true,subtree:true});
pasang();
})();
