// NEXORA fitur72 — Foto Live untuk story (rekaman 3 detik dari kamera)
(()=>{
const DUR=3000;
let buka=false;
async function live(){
 if(buka)return;
 if(!window.MediaRecorder)return T('Foto Live tidak didukung di HP ini');
 let arah='environment',s,rec,batal=false,sibuk=false,timer=0;
 const ambil=()=>navigator.mediaDevices.getUserMedia({video:{facingMode:arah},audio:true});
 buka=true;
 try{s=await ambil()}catch(e){buka=false;return T('Izinkan kamera dan mikrofon')}
 const o=document.createElement('div');o.id='lv72';
 o.innerHTML=`<header><button data-x aria-label="Tutup">✕</button><b>◉ Foto Live</b><button data-f aria-label="Ganti kamera">⟲</button></header>
<main><video autoplay muted playsinline></video></main>
<footer><p>Ketuk untuk merekam 3 detik</p><button data-s aria-label="Ambil foto live"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36"/><circle class="p" cx="40" cy="40" r="36" pathLength="100"/></svg><i></i></button></footer>`;
 document.body.appendChild(o);
 const $o=x=>o.querySelector(x),v=$o('video');v.srcObject=s;
 const mati=()=>s&&s.getTracks().forEach(t=>t.stop());
 const tutup=()=>{clearTimeout(timer);mati();o.remove();buka=false};
 $o('[data-x]').onclick=()=>{batal=true;tutup()};
 $o('[data-f]').onclick=async()=>{if(rec||sibuk)return;sibuk=true;const lama=arah;arah=arah=='user'?'environment':'user';mati();
  try{s=await ambil()}catch(e){arah=lama;try{s=await ambil()}catch(x){}T('Kamera itu tidak tersedia')}
  if(batal)return mati();v.srcObject=s;v.style.transform=arah=='user'?'scaleX(-1)':'';sibuk=false};
 $o('[data-s]').onclick=()=>{if(rec||sibuk)return;o.classList.add('rec');$o('p').textContent='Merekam… tahan HP tetap stabil';
  const d=[];rec=new MediaRecorder(s);rec.ondataavailable=ev=>d.push(ev.data);
  rec.onstop=async()=>{if(batal)return;tutup();
   const fid=await bPut(new Blob(d,{type:(rec.mimeType||'video/webm').split(';')[0]}));
   const p=document.querySelector('#nxp');p&&p.classList.remove('on');
   SN={type:'video',fid,bg:BGS[0],priv:'all',pl:[],mus:-1,cap:'◉ LIVE'};scomp()};
  rec.start();timer=setTimeout(()=>rec.state=='recording'&&rec.stop(),DUR)};
}
const css=document.createElement('style');
css.textContent=`#lv72{position:fixed;inset:0;z-index:999;background:#000;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)}
#lv72 header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px}#lv72 header b{color:#ffd60a}
#lv72 header button{width:42px;height:42px;border-radius:50%;border:0;background:#fff2;color:#fff;font-size:20px}
#lv72 main{flex:1;min-height:0}#lv72 video{width:100%;height:100%;object-fit:contain}
#lv72 footer{display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 0 22px}#lv72 footer p{margin:0;font-size:13px;opacity:.75}
#lv72 [data-s]{position:relative;width:80px;height:80px;border:0;background:none;padding:0}
#lv72 svg{width:100%;height:100%;transform:rotate(-90deg)}#lv72 circle{fill:none;stroke:#fff;stroke-width:5}
#lv72 .p{stroke:#ffd60a;stroke-dasharray:100;stroke-dashoffset:100}#lv72.rec .p{animation:lv72 ${DUR}ms linear forwards}
@keyframes lv72{to{stroke-dashoffset:0}}
#lv72 i{position:absolute;inset:11px;border-radius:50%;background:#fff;transition:.2s}#lv72.rec i{background:#ff3b30;inset:22px;border-radius:10px}`;
document.head.appendChild(css);
// kartu di layar "Status baru", sejajar dengan pilihan lain
new MutationObserver(()=>{const g=document.querySelector('#nxp.on .nxp-g');if(!g||document.getElementById('live72'))return;
 const b=document.createElement('button');b.id='live72';b.className='nxp-r';
 b.innerHTML='<span class="nxp-ri" style="color:#ffd60a;font-size:24px">◉</span><span class="nxp-rt"><b>Foto Live</b><small>Foto bergerak 3 detik dengan suara</small></span>';
 b.onclick=live;g.after(b)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
