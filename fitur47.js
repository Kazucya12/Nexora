// ChatHub fitur47 — logo N, tombol menu mengambang, tema variasi, warna aksen baru
(()=>{
const r=document.documentElement,q=s=>document.querySelector(s);
const NSVG='<svg viewBox="0 0 100 100" aria-label="ChatHub"><path d="M16 22h68v46H46L28 82V68H16ZM34 45h.1M50 45h.1M66 45h.1"/></svg>';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="nx47" gradientUnits="userSpaceOnUse" x1="20" y1="80" x2="80" y2="20"><stop stop-color="#7ff6f0"/><stop offset=".5" stop-color="#19c6c9"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></svg>');

// aksen biru lama (bawaan) diganti teal; pilihan warna lain milik pengguna tidak disentuh
try{const t=baca('nexora_tema',{});if(t.ac&&['#1fa3dd','#0a6ea8','#27b0e8'].includes(String(t.ac).toLowerCase())){tema({ac:''});r.style.removeProperty('--ac')}}catch(e){}

const TV=[['Aqua Dream','#12b5c2','linear-gradient(180deg,#06384a,#031620)'],['Ocean Minimal','#2f9bd6','linear-gradient(180deg,#0a2a44,#04121f)'],['Forest Night','#2fbf8a','linear-gradient(180deg,#0b3326,#03120e)'],['Galaxy Blue','#6b7cff','radial-gradient(120% 80% at 70% 0,#2b2a7a,#070a24 70%)']];
// pemandangan tiap tema (SVG buatan sendiri)
const bin=Array.from({length:40},(_,i)=>`<circle cx='${i*47%100}' cy='${i*29%85}' r='${i%5?.25:.55}' fill='#dff' opacity='.8'/>`).join('');
const gunung=(a,b)=>`<path d='M0 112 24 82 40 100 68 70 100 108V150H0Z' fill='${a}'/><path d='M0 126 100 124V150H0Z' fill='${b}'/><path d='M20 132h30M55 138h35M10 144h22' stroke='#9ef' stroke-width='.5' opacity='.5'/>`;
const pinus=Array.from({length:14},(_,i)=>{const x=i*8-2,h=24+i*13%20;return`<path d='M${x} 150V${150-h-14}l7 ${h*.6}h-3l6 ${h*.5}H${x-10}l6 -${h*.5}h-3z' fill='#02140f'/>`}).join('');
const adegan=(atas,bawah,isi)=>'url("data:image/svg+xml,'+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 150' preserveAspectRatio='xMidYMax slice'><defs><linearGradient id='l' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${atas}'/><stop offset='1' stop-color='${bawah}'/></linearGradient></defs><rect width='100' height='150' fill='url(#l)'/>${isi}</svg>`)+'") center bottom/cover no-repeat';
[adegan('#03222f','#0b6070',bin+"<path d='M15 70 80 20' stroke='#8ff' stroke-width='.8' opacity='.7'/><circle cx='80' cy='20' r='2' fill='#fff'/>"+gunung('#063445','#042635')),
 adegan('#0b2b47','#3d7294',"<circle cx='74' cy='38' r='7' fill='#dcefff' opacity='.8'/>"+gunung('#1b476a','#0c2b47')),
 adegan('#052019','#1d5c48',bin+pinus),
 adegan('#070a24','#2b2a7a',bin+"<path d='M-10 100C30 60 55 75 110 10' stroke='#9b7bff' stroke-width='16' fill='none' opacity='.28'/><path d='M-10 104C30 64 55 79 110 14' stroke='#6fe0ff' stroke-width='3' fill='none' opacity='.5'/>"+gunung('#10123a','#090b28'))
].forEach((w,i)=>TV[i][2]=w);
function meta(){const m=q('meta[name=theme-color]');if(m)m.content=r.dataset.theme=='light'?'#f3fcfd':'#031620'}
function pasang(){
 document.querySelectorAll('.logo:not([data-n])').forEach(l=>{l.dataset.n=1;l.innerHTML=NSVG});
 const h=q('#p0 .top h3');if(h&&h.textContent.trim()=='ChatHub')h.textContent='ChatHub';
 // tombol menu mengambang (ala WhatsApp) di kanan bawah, di atas tab Profil
 const f=q('#fab');
 if(f&&!f.dataset.n){f.dataset.n=1;f.innerHTML=NSVG;f.setAttribute('aria-label','Buat baru')}
 const c=q('#temaq');
 if(c&&!c.querySelector('.tv47')){
  const d=document.createElement('div');d.className='tv47';
  d.innerHTML=TV.map((x,i)=>`<button data-i="${i}"><i></i>${x[0]}</button>`).join('');
  d.querySelectorAll("i").forEach((e,i)=>e.style.background=TV[i][2]);
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=TV[b.dataset.i];tema({ac:x[1],wp:x[2]});if(window.T)T('Tema '+x[0]+' dipakai')};
  c.appendChild(d)}
}
let raf=0;new MutationObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(pasang)}).observe(q('#app'),{childList:true,subtree:true});
new MutationObserver(meta).observe(r,{attributes:true,attributeFilter:['data-theme']});
pasang();meta();
})();
