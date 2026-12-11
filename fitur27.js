// ChatHub fitur27: animasi perpindahan tab, daftar, navigasi, dan pergantian tema.
(()=>{
const URUT=[0,4,2,1,3],diam=matchMedia('(prefers-reduced-motion: reduce)');
const sw0=window.sw;window.sw=i=>{const dari=tab;sw0(i);if(i===dari||diam.matches)return;
 const p=$('#p'+i);if(p){const c=URUT.indexOf(i)>URUT.indexOf(dari)?'tin-r':'tin-l';p.classList.remove('tin','tin-r','tin-l');void p.offsetWidth;p.classList.add('tin',c);
  clearTimeout(p._t);p._t=setTimeout(()=>p.classList.remove('tin','tin-r','tin-l'),700)}
 const n=$(`#nav [data-t="${i}"]`);n&&n.classList.add('pop27')};
// pergantian tema & warna yang halus
const tm=window.tema;window.tema=o=>{if(!document.startViewTransition||diam.matches)return tm(o);document.startViewTransition(()=>tm(o))};
})();
