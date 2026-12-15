// NEXORA fitur47 — logo N, tombol menu mengambang, tema variasi, warna aksen baru
(()=>{
const r=document.documentElement,q=s=>document.querySelector(s);
const NSVG='<svg viewBox="0 0 100 100" aria-label="NEXORA"><path d="M24 80V24L76 76V20"/></svg>';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="nx47" gradientUnits="userSpaceOnUse" x1="20" y1="80" x2="80" y2="20"><stop stop-color="#7ff6f0"/><stop offset=".5" stop-color="#19c6c9"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></svg>');

// aksen biru lama (bawaan) diganti teal; pilihan warna lain milik pengguna tidak disentuh
try{const t=baca('nexora_tema',{});if(t.ac&&['#1fa3dd','#0a6ea8','#27b0e8'].includes(String(t.ac).toLowerCase())){tema({ac:''});r.style.removeProperty('--ac')}}catch(e){}

const TV=[['Aqua Dream','#12b5c2','linear-gradient(180deg,#06384a,#031620)'],['Ocean Minimal','#2f9bd6','linear-gradient(180deg,#0a2a44,#04121f)'],['Forest Night','#2fbf8a','linear-gradient(180deg,#0b3326,#03120e)'],['Galaxy Blue','#6b7cff','radial-gradient(120% 80% at 70% 0,#2b2a7a,#070a24 70%)']];
const GN='url("data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 130' preserveAspectRatio='xMidYMax slice'><path d='M0 90 22 62 40 80 66 50 100 86V130H0Z' fill='#000' opacity='.3'/><path d='M0 108 30 88 55 104 80 90 100 102V130H0Z' fill='#000' opacity='.45'/></svg>")+'") center bottom/cover no-repeat,';
TV.forEach(x=>x[2]=GN+x[2]);
function meta(){const m=q('meta[name=theme-color]');if(m)m.content=r.dataset.theme=='light'?'#f3fcfd':'#031620'}
function pasang(){
 document.querySelectorAll('.logo:not([data-n])').forEach(l=>{l.dataset.n=1;l.innerHTML=NSVG});
 const h=q('#p0 .top h3');if(h&&h.textContent.trim()=='NEXORA')h.textContent='NEXORA';
 // tombol menu mengambang (ala WhatsApp) di kanan bawah, di atas tab Profil
 const f=q('#fab');
 if(f&&!f.dataset.n){f.dataset.n=1;f.innerHTML=NSVG;f.setAttribute('aria-label','Buat baru')}
 const c=q('#temaq');
 if(c&&!c.querySelector('.tv47')){
  const d=document.createElement('div');d.className='tv47';
  d.innerHTML=TV.map((x,i)=>`<button data-i="${i}"><i style="background:${x[2]}"></i>${x[0]}</button>`).join('');
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=TV[b.dataset.i];tema({ac:x[1],wp:x[2]});if(window.T)T('Tema '+x[0]+' dipakai')};
  c.appendChild(d)}
}
let raf=0;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pasang)}).observe(q('#app'),{childList:true,subtree:true});
new MutationObserver(meta).observe(r,{attributes:true,attributeFilter:['data-theme']});
pasang();meta();
})();
