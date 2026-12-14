// NEXORA fitur5 — Tombol back Android, geser antar tab, getar, pemutar pesan suara (gelombang + kecepatan),
// pratinjau tautan, skeleton loading, tema otomatis ikut sistem.
(()=>{
const wide=()=>matchMedia('(min-width:900px)').matches,vb=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};

// 1. Getar ringan
document.addEventListener('click',e=>{if(e.target.closest('.nav button,.send,.tg,.chip'))vb(8)},true);

// 2. Tombol back Android/browser menutup layar teratas dulu (sheet > story > sub > chat)
let depth=0,skip=0;
const layers=()=>['#sheet','#story','#sub','#chat'].map(s=>document.querySelector(s)).filter(e=>e&&e.classList.contains('on')&&!(e.id=='chat'&&wide()));
const sync=()=>{const n=layers().length;while(depth<n){history.pushState({nx:1},'');depth++}if(depth>n){const k=depth-n;depth=n;skip=1;history.go(-k)}};
new MutationObserver(sync).observe($('#app'),{subtree:true,attributes:true,attributeFilter:['class']});
addEventListener('popstate',()=>{if(skip){skip=0;return}if(depth<=0)return;depth--;const t=layers()[0];if(!t)return;
 if(t.id=='sheet')sheetX();else if(t.id=='chat')closeChat();else t.classList.remove('on')});

// 3. Geser kiri/kanan untuk pindah tab
let sx=0,sy=0,ok=0;const mn=$('#main');
mn.addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;ok=e.target.closest('input,textarea,.chip,[data-noswipe]')?0:1},{passive:true});
mn.addEventListener('touchend',e=>{if(!ok||layers().length)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
 if(Math.abs(dx)<70||Math.abs(dy)>45)return;const n=tab+(dx<0?1:-1);if(n>=0&&n<NAV.length){vb(10);sw(n)}},{passive:true});

// 4. Pemutar pesan suara: gelombang suara asli (didekode dari rekaman), seek, kecepatan 1x/1.5x/2x
const PK=new Map(),SP=[1,1.5,2];let spd=1;
const fake=s=>{let h=0;for(const c of s.slice(0,60))h=(Math.imul(h,31)+c.charCodeAt(0))|0;return[...Array(30)].map(()=>{h=(Math.imul(h,1103515245)+12345)|0;return .25+((h>>>16)&255)/255*.75})};
async function peaks(src){if(PK.has(src))return PK.get(src);let r=null;
 try{const buf=await(await fetch(src)).arrayBuffer(),X=new(window.AudioContext||window.webkitAudioContext)(),d=await X.decodeAudioData(buf);X.close&&X.close();
  const ch=d.getChannelData(0),n=30,sz=Math.floor(ch.length/n)||1;let p=[...Array(n)].map((_,i)=>{let m=0;for(let j=i*sz;j<(i+1)*sz&&j<ch.length;j+=Math.max(1,sz>>6))m=Math.max(m,Math.abs(ch[j]));return m});
  const mx=Math.max(...p)||1;r={p:p.map(v=>.2+v/mx*.8),d:d.duration}}catch(e){}
 PK.set(src,r);return r}
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function vnUp(){document.querySelectorAll('#ms audio:not([data-v])').forEach(a=>{a.dataset.v=1;a.hidden=true;const src=a.getAttribute('src')||'x',w=document.createElement('div');w.className='vnp';
 w.innerHTML='<button class="ib pp" aria-label="Putar">▶</button><div class="wv">'+fake(src).map(v=>`<i style="height:${v*100}%"></i>`).join('')+`</div><span class="tm">0:00</span><button class="sp" aria-label="Kecepatan">${spd}×</button>`;
 a.after(w);w.onclick=e=>e.stopPropagation();
 const pp=w.querySelector('.pp'),wv=w.querySelector('.wv'),bars=[...wv.children],tm=w.querySelector('.tm');let dur=0;
 const D=()=>isFinite(a.duration)&&a.duration>0?a.duration:dur,show=()=>{const d=D(),r=d?a.currentTime/d:0;bars.forEach((b,i)=>b.classList.toggle('f',i/bars.length<r));tm.textContent=fmt(a.paused&&!a.currentTime?d:a.currentTime)};
 peaks(src).then(r=>{if(r){bars.forEach((b,i)=>b.style.height=r.p[i]*100+'%');dur=r.d;show()}});
 pp.onclick=()=>{if(a.paused){document.querySelectorAll('#ms audio').forEach(x=>x!=a&&x.pause());a.playbackRate=spd;a.play()}else a.pause()};
 a.onplay=()=>pp.textContent='⏸';a.onpause=()=>pp.textContent='▶';a.ontimeupdate=show;a.onended=()=>{a.currentTime=0;pp.textContent='▶';show()};
 wv.onclick=e=>{const b=wv.getBoundingClientRect(),d=D();if(d){a.currentTime=Math.max(0,Math.min(1,(e.clientX-b.left)/b.width))*d;show()}};
 w.querySelector('.sp').onclick=()=>{spd=SP[(SP.indexOf(spd)+1)%SP.length];a.playbackRate=spd;document.querySelectorAll('.vnp .sp').forEach(x=>x.textContent=spd+'×');vb(8)};
 show()})}

// 5. Pratinjau tautan (domain + alamat; judul halaman tidak bisa diambil tanpa server karena CORS)
function lpUp(){document.querySelectorAll('#ms .b').forEach(b=>{if(b.querySelector('.lp'))return;const a=b.querySelector('a[href^=http]:not(.fc)'),sm=b.querySelector('small');if(!a||!sm)return;
 let u;try{u=new URL(a.href)}catch(e){return}
 const l=document.createElement('a');l.className='lp';l.href=u.href;l.target='_blank';l.rel='noopener noreferrer';l.onclick=e=>e.stopPropagation();
 l.innerHTML='<span class="ico">🔗</span><span class="m"><b></b><span></span></span>';
 l.querySelector('b').textContent=u.hostname.replace(/^www\./,'');l.querySelector('.m span').textContent=(u.pathname+u.search).replace(/^\/$/,'').slice(0,48)||'Buka tautan';sm.before(l)})}

const d5=window.draw;window.draw=()=>{d5();vnUp();lpUp()};

// 6. Skeleton loading di daftar chat saat masuk
const e5=window.enter;window.enter=function(){e5.apply(this,arguments);const cl=$('#cl');
 if(cl&&C.length){cl.innerHTML=Array(5).fill('<div class="row sk"><i class="av"></i><span class="m"><i class="l1"></i><i class="l2"></i></span></div>').join('');setTimeout(()=>{try{list()}catch(e){}},450)}};

// 7. Tema "ikuti sistem" ikut berubah otomatis
const mq=matchMedia('(prefers-color-scheme: light)');
mq.addEventListener&&mq.addEventListener('change',()=>{if((baca('nexora_tema',{}).t||'system')=='system')tema()});
})();
