// NEXORA fitur72 — Foto Live untuk story (rekaman 3 detik dari kamera)
(()=>{
async function live(){
 let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:true})}catch(e){return T('Izinkan kamera dan mikrofon')}
 if(!window.MediaRecorder){s.getTracks().forEach(t=>t.stop());return T('Foto Live tidak didukung di HP ini')}
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:999;background:#000;display:flex;flex-direction:column;align-items:center';
 o.innerHTML='<video autoplay muted playsinline style="flex:1;width:100%;min-height:0;object-fit:contain"></video><div style="display:flex;gap:28px;align-items:center;padding:20px"><button data-x style="color:#fff;font-size:16px">Batal</button><button data-s aria-label="Ambil" style="width:72px;height:72px;border-radius:50%;background:#fff;border:5px solid #888"></button><b style="color:#ffd60a">◉ LIVE</b></div>';
 document.body.appendChild(o);o.querySelector('video').srcObject=s;
 let batal=false,rec;const tutup=()=>{s.getTracks().forEach(t=>t.stop());o.remove()};
 o.querySelector('[data-x]').onclick=()=>{batal=true;tutup()};
 o.querySelector('[data-s]').onclick=e=>{if(rec)return;e.target.style.background='#ff3b30';
  const d=[];rec=new MediaRecorder(s);rec.ondataavailable=ev=>d.push(ev.data);
  rec.onstop=async()=>{if(batal)return;tutup();
   const fid=await bPut(new Blob(d,{type:(rec.mimeType||'video/webm').split(';')[0]}));
   const p=document.querySelector('#nxp');p&&p.classList.remove('on');
   SN={type:'video',fid,bg:BGS[0],priv:'all',pl:[],mus:-1,cap:'◉ LIVE'};scomp()};
  rec.start();setTimeout(()=>rec.state=='recording'&&rec.stop(),3000)};
}
new MutationObserver(()=>{const p=document.querySelector('#nxp.on');if(!p||p.querySelector('#live72'))return;
 const b=document.createElement('button');b.id='live72';b.textContent='◉ Foto Live';
 b.style.cssText='position:absolute;top:14px;left:50%;transform:translateX(-50%);z-index:5;padding:10px 18px;border-radius:99px;background:#ffd60a;color:#111;font-weight:800';
 b.onclick=live;p.appendChild(b)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
