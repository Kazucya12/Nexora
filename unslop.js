// Scroll reveal: hanya item yang masih di bawah layar yang dianimasikan,
// jadi daftar yang digambar ulang tidak berkedip.
(()=>{
if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const seen=new WeakSet(),queue=new Set();let raf=0;
const show=el=>{io.unobserve(el);el.classList.add('sr-in');el.classList.remove('sr');setTimeout(()=>el.classList.remove('sr-in'),600)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)show(e.target)}),{threshold:.01});
function scan(box){
  if(!box.isConnected||box.closest('#chat,[class*="reel"],[id*="reel"],[class*="rl"]'))return;
  if(box.scrollHeight<=box.clientHeight+40||getComputedStyle(box).scrollSnapType!=='none')return;
  let list=box;while(list.children.length===1&&list.firstElementChild.children.length)list=list.firstElementChild;
  const edge=box.getBoundingClientRect().bottom;
  for(const el of list.children){
    if(seen.has(el))continue;seen.add(el);
    const r=el.getBoundingClientRect(),p=getComputedStyle(el).position;
    if(r.height&&r.top>edge&&p!=='fixed'&&p!=='sticky'){el.classList.add('sr');io.observe(el)}
  }
}
const later=box=>{queue.add(box);raf=raf||requestAnimationFrame(()=>{raf=0;queue.forEach(scan);queue.clear()})};
document.addEventListener('scroll',e=>{if(e.target instanceof Element)later(e.target)},{capture:true,passive:true});
// daftarkan daftar begitu layar disentuh, sebelum scroll pertama
document.addEventListener('pointerdown',e=>{for(let n=e.target;n instanceof Element;n=n.parentElement)if(n.scrollHeight>n.clientHeight+40&&/auto|scroll/.test(getComputedStyle(n).overflowY)){later(n);break}},{capture:true,passive:true});
})();
