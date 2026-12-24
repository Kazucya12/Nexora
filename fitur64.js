// ChatHub fitur64: geser pesan untuk balas, animasi reaksi, tampilan Kapsul Waktu
(()=>{
const st=document.createElement('style');
st.textContent=`
#chat .b{touch-action:pan-y}
#chat .b.geser64{transition:none!important}
#chat .b.balik64{transition:translate .28s cubic-bezier(.3,1.5,.5,1)}
#chat .b.siap64{box-shadow:-4px 0 0 var(--ac)}
#chat .b.pop64{animation:pop64 .45s cubic-bezier(.3,1.6,.5,1)}
@keyframes pop64{45%{scale:1.07}}
.fly64{position:fixed;z-index:10000;font-size:34px;pointer-events:none;animation:fly64 .8s ease-out forwards}
@keyframes fly64{from{opacity:1;scale:.5}to{opacity:0;scale:1.7;translate:0 -80px}}
#chat .b.capb{background:linear-gradient(135deg,#3b2a7a,#0f6f7d);color:#fff;border:1px solid #ffd97a;box-shadow:0 0 18px #ffd97a40}
@media(prefers-reduced-motion:reduce){.fly64{display:none}}`;
document.head.appendChild(st);

let el=null,x=0,y=0,dx=0,arah='';
document.addEventListener('touchstart',e=>{
  el=null;
  if(e.touches.length>1||e.target.closest('audio,video,input,textarea'))return;
  const b=e.target.closest('#chat .b[id^="m"]');if(!b)return;
  el=b;x=e.touches[0].clientX;y=e.touches[0].clientY;dx=0;arah='';
  b.classList.remove('balik64')},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!el)return;
  const ax=e.touches[0].clientX-x,ay=e.touches[0].clientY-y;
  if(!arah&&Math.hypot(ax,ay)>10)arah=ax>Math.abs(ay)*1.5?'x':'y';
  if(arah!='x')return;
  dx=Math.max(0,Math.min(ax,80));
  el.classList.add('geser64');el.style.translate=dx+'px';el.classList.toggle('siap64',dx>55)},{passive:true});
function lepas(e){
  if(!el)return;const b=el;el=null;
  b.classList.remove('geser64','siap64');b.classList.add('balik64');b.style.translate='';
  if(e.type=='touchend'&&dx>55){navigator.vibrate&&navigator.vibrate(25);window.replyTo&&window.replyTo(b.id.slice(1))}}
document.addEventListener('touchend',lepas);
document.addEventListener('touchcancel',lepas);

const rx0=window.rx;
if(rx0)window.rx=(id,r)=>{
  rx0(id,r);
  requestAnimationFrame(()=>{
    const b=document.getElementById('m'+id);if(!b)return;
    b.classList.add('pop64');setTimeout(()=>b.classList.remove('pop64'),500);
    const k=b.getBoundingClientRect(),f=document.createElement('span');
    f.className='fly64';f.textContent=r;f.style.left=(k.left+k.width/2-17)+'px';f.style.top=k.top+'px';
    document.body.appendChild(f);setTimeout(()=>f.remove(),850)})};
})();
