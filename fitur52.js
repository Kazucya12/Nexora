// NEXORA fitur52: panggilan masuk model geser (kanan = terima, kiri = tolak) + animasi tombol panggilan
// (muncul berurutan, ripple, pop saat toggle, kontrol video call hilang otomatis). Dimuat paling akhir; membungkus window.ui.
(()=>{
const PH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>';
const C=()=>typeof CL!='undefined'?CL:null,$c=()=>document.getElementById('call');
let lastSt='',ht=0;

function geser(sw){
 const kn=sw.querySelector('.kn52');let x0=0,dx=0,max=0,on=0,done=0;
 const set=p=>{dx=Math.max(-max,Math.min(max,p));const q=max?dx/max:0;
  sw.style.setProperty('--x',dx+'px');sw.style.setProperty('--g',Math.max(0,q).toFixed(3));sw.style.setProperty('--r',Math.max(0,-q).toFixed(3));
  sw.style.setProperty('--rot',(q<0?-q*135:0).toFixed(1)+'deg');sw.dataset.s=q>.05?'r':q<-.05?'l':''};
 const fin=k=>{if(done)return;done=1;sw.classList.add('done');sw.classList.remove('drag');set(k*max);
  try{navigator.vibrate&&navigator.vibrate(k>0?[30]:[20,40,20])}catch(e){}
  setTimeout(()=>{try{k>0?window.acc():window.endCall()}catch(e){}},140)};
 kn.addEventListener('pointerdown',e=>{if(done)return;on=1;max=Math.max(0,(sw.getBoundingClientRect().width-kn.offsetWidth)/2-6);x0=e.clientX-dx;
  sw.classList.add('drag');try{kn.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
 kn.addEventListener('pointermove',e=>{if(on&&!done)set(e.clientX-x0)});
 const up=()=>{if(!on||done)return;on=0;sw.classList.remove('drag');
  if(max&&Math.abs(dx)>=max*.7)fin(dx>0?1:-1);else set(0)};
 kn.addEventListener('pointerup',up);kn.addEventListener('pointercancel',up);
 kn.addEventListener('keydown',e=>{max=Math.max(0,(sw.getBoundingClientRect().width-kn.offsetWidth)/2-6);
  if(e.key=='ArrowRight'){e.preventDefault();fin(1)}else if(e.key=='ArrowLeft'){e.preventDefault();fin(-1)}});
}

function arm(){clearTimeout(ht);const o=$c(),c=C();if(!o)return;o.classList.remove('hide52');
 if(c&&c.type=='video'&&c.st=='live')ht=setTimeout(()=>{const z=$c();z&&z.classList.add('hide52')},4000)}

const ui0=window.ui;
window.ui=function(){
 const r=ui0.apply(this,arguments),o=$c(),c=C();
 if(!o||!c){lastSt='';return r}
 const cc=o.querySelector('.cc');if(!cc)return r;
 if(c.st=='in'){
  cc.classList.add('in52');
  cc.innerHTML=`<div class="sw52" style="--x:0px;--g:0;--r:0;--rot:0deg">
   <div class="end52 l">${PH}</div><div class="end52 r">${PH}</div>
   <div class="hint52"><span class="ch l"><i>‹</i><i>‹</i><i>‹</i></span><span class="ch r"><i>›</i><i>›</i><i>›</i></span></div>
   <div class="kn52" role="slider" tabindex="0" aria-label="Geser ke kanan untuk menerima, ke kiri untuk menolak">${PH}</div></div>
   <div class="cap52"><span>Tolak</span><span>Terima</span></div>`;
  geser(cc.querySelector('.sw52'));
 }else{
  cc.classList.remove('in52');
  if(lastSt!=c.st){cc.classList.add('rise52');[...cc.querySelectorAll('.cb')].forEach((b,i)=>b.style.setProperty('--i',i))}
 }
 // tombol layar penuh (PC): seluruh aplikasi masuk mode fullscreen, jadi sheet/toast tetap terlihat
 const hd=o.querySelector('.cht');
 if(hd&&FS&&!hd.querySelector('.fs52')){const b=document.createElement('button');b.className='ib fs52';b.setAttribute('aria-label','Layar penuh');b.onclick=togFS;hd.appendChild(b);fsIcon()}
 lastSt=c.st;arm();return r;
};

const FS=document.fullscreenEnabled&&matchMedia('(hover:hover) and (pointer:fine)').matches;
const IN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',OUT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
function fsIcon(){const b=document.querySelector('#call .fs52');if(!b)return;const f=!!document.fullscreenElement;b.innerHTML=f?OUT:IN;b.setAttribute('aria-label',f?'Keluar layar penuh':'Layar penuh')}
function togFS(){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}catch(e){}}
document.addEventListener('fullscreenchange',fsIcon);
document.addEventListener('dblclick',e=>{if(FS&&e.target.closest&&e.target.closest('#call')&&!e.target.closest('.cc,.cht'))togFS()});

// ripple + pop pada tombol kontrol panggilan
document.addEventListener('pointerdown',e=>{
 const t=e.target;if(!t.closest)return;
 if(t.closest('#call'))arm();
 const b=t.closest('#call .cc .cb');if(!b)return;
 const r=b.getBoundingClientRect(),s=document.createElement('span');
 s.className='rp52';s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';b.appendChild(s);setTimeout(()=>s.remove(),600);
},true);
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('#call .cc .cb');if(!b||b.classList.contains('red')||b.classList.contains('grn'))return;
 b.classList.remove('pop52');void b.offsetWidth;b.classList.add('pop52');setTimeout(()=>b.classList.remove('pop52'),400);
},true);
})();
