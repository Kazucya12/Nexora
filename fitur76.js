// NEXORA fitur76: STIKER BERSUARA. Suara maks. 5 detik disimpan bersama stiker; penerima memutar/menghentikan sendiri.
(()=>{
const MAX=5000,LIMIT=24000,RE=/^data:audio\/[\w.+-]+(;\s?codecs=[\w.,"-]+)?;base64,[A-Za-z0-9+\/=]+$/;
const ok=s=>typeof s=='string'&&s.length<=LIMIT&&RE.test(s);
let au=null,auBtn=null,rec=null,gen=0;
const stop=()=>{if(au){au.pause();au=null}if(auBtn){auBtn.textContent=auBtn.dataset.t;auBtn=null}};
function play(src,btn){
 if(au&&auBtn===btn){stop();return}
 stop();au=new Audio(src);auBtn=btn;btn.dataset.t=btn.textContent;btn.textContent='⏹ Matikan';
 au.onended=stop;au.play().catch(()=>{stop();T('Suara tidak bisa diputar')})}
const on=()=>{try{return localStorage.getItem('nx-stk-snd')!='0'}catch(e){return true}};
const N=window.nxSnd={data:'',ok,on,
 btn:m=>ok(m.snd)?`<button class="nx76p" data-id="${String(m.id).replace(/[^\w-]/g,'')}">🔊 Putar</button>`:'',
 chip:()=>`<button class="chip${on()?' on':''}" id="nx76t">${on()?'🔊 Kirim dengan suara':'🔇 Kirim tanpa suara'}</button>`,
 reset(){gen++;N.data='';stop();if(rec&&rec.state=='recording')rec.stop();rec=null},
 mount(){const h=document.querySelector('.nx76');if(!h)return;const sibuk=rec&&rec.state=='recording';
  h.innerHTML=`<div class="mu">Suara stiker (maks. 5 detik)</div><div class="rowx"><button class="chip${sibuk?' on':''}" data-a="rec">${sibuk?'⏹ Berhenti':'🎙️ Rekam'}</button><button class="chip" data-a="file">📂 Dari file</button>${N.data?'<button class="chip on" data-a="play">▶ Dengar</button><button class="chip" data-a="del">✕ Hapus</button>':''}</div>`}};
// rekam dari stream (mikrofon atau audio file) dengan bitrate kecil agar muat dikirim
function capture(stream,after){
 const mine=gen,t='audio/webm;codecs=opus',o={audioBitsPerSecond:16000};
 if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))o.mimeType=t;
 const d=[],r=rec=new MediaRecorder(stream,o);
 r.ondataavailable=e=>d.push(e.data);
 r.onstop=()=>{stream.getTracks().forEach(x=>x.stop());after&&after();
  if(mine!==gen)return;
  const f=new FileReader();f.onload=()=>{if(mine!==gen)return;if(ok(f.result)){N.data=f.result;T('Suara ditambahkan 🔊')}else T('Suara gagal atau terlalu besar, coba lebih pendek');N.mount()};
  f.readAsDataURL(new Blob(d,{type:r.mimeType||'audio/webm'}))};
 r.start();setTimeout(()=>r.state=='recording'&&r.stop(),MAX);N.mount()}
async function mic(){
 if(rec&&rec.state=='recording'){rec.stop();setTimeout(N.mount,100);return}
 const mine=gen;
 try{const s=await navigator.mediaDevices.getUserMedia({audio:true});if(mine!==gen)return s.getTracks().forEach(x=>x.stop());capture(s)}
 catch(e){T('Izinkan mikrofon untuk merekam')}}
function file(){
 if(rec&&rec.state=='recording')return;
 const i=document.createElement('input');i.type='file';i.accept='audio/*';
 i.onchange=async()=>{const f=i.files[0];if(!f)return;if(f.size>15e6)return T('Audio maksimal 15 MB');
  const mine=gen,C=new(window.AudioContext||window.webkitAudioContext)();
  try{await C.resume();const buf=await C.decodeAudioData(await f.arrayBuffer());if(mine!==gen)return C.close();
   const src=C.createBufferSource(),dst=C.createMediaStreamDestination();src.buffer=buf;src.connect(dst);
   T('Memotong 5 detik pertama…');capture(dst.stream,()=>C.close());src.start();
   src.onended=()=>rec&&rec.state=='recording'&&rec.stop()}
  catch(e){C.close();T('File audio tidak bisa dibaca')}};
 i.click()}
document.addEventListener('click',e=>{
 const p=e.target.closest('.nx76p');
 if(p){e.stopPropagation();e.preventDefault();const m=typeof fm=='function'&&fm(p.dataset.id);if(m&&ok(m.snd))play(m.snd,p);return}
 if(e.target.id=='nx76t'){try{localStorage.setItem('nx-stk-snd',on()?'0':'1')}catch(x){}e.target.outerHTML=N.chip();return}
 const a=e.target.closest('.nx76 [data-a]');if(!a)return;
 const k=a.dataset.a;
 if(k=='rec')mic();else if(k=='file')file();else if(k=='play')play(N.data,a);else{stop();N.data='';N.mount()}},true);
// mikrofon & suara berhenti saat editor ditutup
for(const k of['skClose','svClose']){const f=window[k];if(f)window[k]=(...a)=>{N.reset();return f(...a)}}
const css=document.createElement('style');
css.textContent=`.nx76p{display:block;margin:4px 0 2px;border:0;border-radius:99px;padding:6px 14px;font:inherit;font-size:12px;font-weight:700;background:rgba(127,127,127,.28);color:inherit;cursor:pointer}
.stki{position:relative}.nx76b{position:absolute;right:2px;bottom:2px;font-size:12px;font-style:normal;background:#0008;border-radius:99px;padding:1px 4px}
.nx76{display:flex;flex-direction:column;gap:8px}.skp>*{flex-shrink:0}`;
document.head.appendChild(css);
})();
