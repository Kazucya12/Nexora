// ChatHub fitur57 — rapikan tampilan: Profil jadi ringkas (pintasan 4 kolom) dan Beranda mengelompokkan fitur.
// Tidak menghapus fitur apa pun: semua tombol memanggil fungsi yang sama seperti sebelumnya.
(()=>{
const q=s=>document.querySelector(s);
const D={
 fav:'M6 3h12v18l-6-4-6 4z',
 badge:'M12 3a6 6 0 1 0 0 12a6 6 0 0 0 0-12M9 14l-2 7 5-3 5 3-2-7',
 tema:'M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3c5 0 2-12-6-12M7.5 11h.01M10 7.5h.01M15 7.5h.01',
 vault:'M4 7h16v13H4zM9 7V4h6v3M12 12v3',
 ai:'M5 9h14v10H5zM12 9V5M9 14h.01M15 14h.01M2 13v3M22 13v3',
 crown:'M3 7l5 4 4-7 4 7 5-4-2 12H5z',
 help:'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18M9 9c0-4 7-3 5 1l-2 2v2M12 17h.01',
 set:'M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3'
};
const SC=[['fav','Koleksi',"sub('fav')"],['badge','Badge','badge48()'],['tema','Tema','studio48()'],['vault','Vault','vault48()'],
 ['ai','AI','ai48()'],['crown','Premium','prem48()','gold'],['help','Bantuan','help48()'],['set','Pengaturan','nxSet()']];
const chips=()=>`<div class="sc57" data-noswipe>${SC.map(x=>`<button class="${x[3]||''}" onclick="${x[2]}" aria-label="${x[1]}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${D[x[0]]}"/></svg></i><span>${x[1]}</span></button>`).join('')}</div>`;

// Profil: ganti isi blok .x48 (banner Premium + 6 kartu besar) dengan satu baris pintasan.
// Elemen .x48 tetap ada supaya fitur48 tidak memasangnya lagi.
function pasang(){
 const x=q('#pro32 .x48');
 if(x&&!x.dataset.k57){x.dataset.k57='1';x.innerHTML=chips()}
}
let raf=0;
const app=q('#app');
if(app)new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pasang)}).observe(app,{childList:true,subtree:true});
pasang();

// Beranda: gabungkan "Untuk kamu" + "Fitur unggulan" (15 kartu, ada yang dobel) jadi 3 kelompok.
const G=[['Sosial',['Komunitas','Status','Panggilan','Mini Game']],
 ['Konten',['Feed','Reels','Buat Reel','Reels Saya']],
 ['Alat',['ChatHub AI','Smart Search','Vault','Theme Studio','Living Messages','Together']]];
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
   const h=document.createElement('h4');h.textContent=judul;
   const g=document.createElement('div');g.className='g48 k57';it.forEach(b=>g.appendChild(b));
   frag.append(h,g)});
  if(!n)return html;
  body.querySelectorAll('h4').forEach(h=>{if(/^(Untuk kamu|Fitur unggulan)$/.test(h.textContent.trim()))h.remove()});
  first.before(frag);
  body.querySelectorAll('.g48:not(.k57)').forEach(g=>g.remove());
  return d.innerHTML;
 }catch(e){return html}
};
})();
