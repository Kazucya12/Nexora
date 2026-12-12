// NEXORA fitur35: AUDIO ala WhatsApp
// 1. Pesan suara: TAHAN tombol 🎤 untuk merekam, lepas = kirim, geser ke kiri = batal, geser ke atas = kunci (bebas tangan).
// 2. Story foto/video/teks: tombol "🎙️ Rekam suara" (maks. 30 dtk) selain "Dari perangkat".
// 3. Status suara: Buat story > Suara (maks. 30 dtk), tampil dengan animasi gelombang.
// Tidak butuh perubahan server: status suara = story teks bertanda "🎙️ m:dd" + audio_path yang sudah ada di fitur17.
// Lama story mengikuti lama audio (foto + audio: min. 5 dtk, maks. 30 dtk; status suara: sepanjang rekaman).
(()=>{
const MAXV=180,MAXS=30;
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const BARS=n=>Array.from({length:n},(_,i)=>`<u style="animation-delay:${((i*37)%90)/100}s"></u>`).join('');
const q=s=>document.querySelector(s);

// ================= 1. PESAN SUARA TAHAN-UNTUK-REKAM =================
let st=null,CANCEL=0;
const tb=window.tambah;
if(tb)window.tambah=function(n,m,l){if(CANCEL&&m&&m.vn){CANCEL=0;return}return tb.apply(this,arguments)};

function ui(b){
 const inp=b.closest('.inp')||b.parentElement;if(!inp)return;
 inp.classList.add('nxr-host');
 const o=document.createElement('div');o.className='nxrec';
 o.innerHTML='<i class="dot"></i><b class="tm">0:00</b><span class="hint">‹ Geser untuk batal</span><span class="wv">'+BARS(5)+'</span><span class="act"><button class="x" aria-label="Batal">🗑️</button><button class="s" aria-label="Kirim">➤</button></span><span class="nxlk">🔒<br>▲</span>';
 inp.appendChild(o);st.o=o;
 o.querySelector('.x').onclick=()=>finish(0);
 o.querySelector('.s').onclick=()=>finish(1);
 const s=st;s.iv=setInterval(()=>{const t=(Date.now()-s.t0)/1000,e=s.o&&s.o.querySelector('.tm');if(e)e.textContent=fmt(t);if(t>=MAXV&&!s.done)finish(1)},200)}

function setLock(){
 const s=st;if(!s||s.lock||s.done)return;
 s.lock=1;if(s.o)s.o.classList.add('lk');s.b.classList.remove('rc');s.b.classList.add('lkd');vib(20)}

const end=()=>{st=null;document.body.classList.remove('nxrecing')};

async function finish(send){
 const s=st;if(!s||s.done)return;s.done=1;
 await s.p;
 clearInterval(s.iv);if(s.o)s.o.remove();
 s.b.classList.remove('rc','lkd');
 const inp=s.b.closest('.inp');if(inp)inp.classList.remove('nxr-host');
 const dur=Date.now()-s.t0;
 if(!rec){end();return}
 const short=dur<700;
 if(!send||short){CANCEL=1;setTimeout(()=>{CANCEL=0},4000)}
 rekam(s.b);
 setTimeout(end,150);
 if(send&&short)setTimeout(()=>T('Tahan tombol mic untuk merekam'),300)}

function down(e){
 const b=e.currentTarget;
 if(st||(e.button&&e.button>0))return;
 if(rec){rekam(b);return}
 e.preventDefault();
 try{b.setPointerCapture(e.pointerId)}catch(x){}
 const s=st={b,x0:e.clientX,y0:e.clientY,t0:Date.now(),lock:0,cn:0,done:0};
 document.body.classList.add('nxrecing');b.classList.add('rc');vib(15);ui(b);
 s.p=Promise.resolve(rekam(b)).catch(()=>{}).then(()=>{if(st===s){s.t0=Date.now();if(!rec)finish(0)}})}

function move(e){
 const s=st;if(!s||s.done||s.lock)return;
 const dx=e.clientX-s.x0,dy=e.clientY-s.y0,cn=dx<-90;
 if(cn!==!!s.cn){s.cn=cn?1:0;if(s.o)s.o.classList.toggle('cn',cn);if(cn)vib(10)}
 if(s.o){const h=s.o.querySelector('.hint');if(h)h.style.transform='translateX('+Math.max(-60,Math.min(0,dx/2))+'px)'}
 if(!cn&&dy<-70)setLock()}

function up(e,c){
 const s=st;if(!s||s.done||s.lock)return;
 // pointercancel (mis. dialog izin mikrofon muncul): masuk mode kunci supaya tetap bisa kirim/batal
 if(c){s.p.then(()=>{if(st===s&&!s.done)setLock()});return}
 finish(s.cn?0:1)}

function att(b){
 if(b.dataset.nx)return;b.dataset.nx=1;
 b.classList.add('nxmic');b.onclick=null;
 b.addEventListener('contextmenu',e=>e.preventDefault());
 b.addEventListener('pointerdown',down);
 b.addEventListener('pointermove',move);
 b.addEventListener('pointerup',e=>up(e,0));
 b.addEventListener('pointercancel',e=>up(e,1))}

const oc0=window.openChat;
if(oc0)window.openChat=n=>{const r=oc0(n);document.querySelectorAll('#chat [aria-label="Pesan suara"]').forEach(att);return r};

// ================= 2. REKAM AUDIO UNTUK STORY / STATUS =================
let CR=null;
function clip(max,onTick){
 return navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{
  const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  const r=mt?new MediaRecorder(s,{mimeType:mt}):new MediaRecorder(s),d=[],t0=Date.now();
  const iv=setInterval(()=>{const t=(Date.now()-t0)/1000;if(onTick)onTick(t);if(t>=max&&r.state!='inactive')r.stop()},200);
  const done=new Promise(ok=>{r.onstop=()=>{clearInterval(iv);s.getTracks().forEach(x=>x.stop());
   const type=(r.mimeType||mt||'audio/webm').split(';')[0];
   ok({blob:new Blob(d,{type}),sec:Math.round((Date.now()-t0)/1000)})}});
  r.ondataavailable=e=>{if(e.data&&e.data.size)d.push(e.data)};
  r.start();
  return{stop:()=>{if(r.state!='inactive')r.stop()},done}})}

async function recToggle(btn,vs){
 if(CR){CR.stop();return}
 try{
  const c=await clip(MAXS,t=>{
   if(vs){const e=document.getElementById('nxvst');if(e)e.textContent='Merekam… '+fmt(t)+' / '+fmt(MAXS)+' · ketuk untuk selesai'}
   else btn.textContent='⏹️ '+fmt(t)+' / '+fmt(MAXS)});
  CR=c;btn.classList.add(vs?'rc':'on');
  if(!vs)btn.textContent='⏹️ 0:00 / '+fmt(MAXS);
  stopMus();
  const{blob,sec}=await c.done;CR=null;
  if(!q('#story.on'))return;
  if(blob.size<800||sec<1){T('Rekaman terlalu pendek');return vs?vsUI():scomp()}
  if(SN.mf)bDel(SN.mf);
  SN.mf=await bPut(blob);SN.mus=-1;SN.mfd=sec;SN.mfr=SN.mf;
  vs?vsUI():scomp()}
 catch(e){CR=null;T('Mikrofon tidak bisa dipakai');if(q('#story.on'))SN&&SN.vs?vsUI():scomp()}}

// tombol rekam di layar "Buat story" (foto/video/teks)
const sc0=window.scomp;
window.scomp=()=>{
 if(SN&&SN.vs)return vsUI();
 sc0();
 const ch=q('#story .scp .chips');if(!ch)return;
 const rcd=SN.mf&&SN.mfd&&SN.mfr===SN.mf;
 const b=document.createElement('button');b.className='chip'+(rcd?' on':'');b.id='nxrc';
 b.textContent=rcd?'🎙️ Suara '+fmt(SN.mfd)+' · ulangi':'🎙️ Rekam suara';
 b.onclick=()=>recToggle(b,0);ch.appendChild(b);
 if(SN.mf){const a=document.createElement('audio');a.controls=true;a.dataset.fid=SN.mf;a.style.cssText='width:100%;height:36px';ch.parentNode.insertBefore(a,ch);hyd()}};

const scl0=window.sclose;
window.sclose=()=>{if(CR)CR.stop();return scl0()};

// ================= 3. STATUS SUARA =================
function vsUI(){
 const o=q('#story'),has=!!SN.mf;o.classList.add('on');
 const P=[['all','Semua kontak'],['except','Kecuali…'],['only','Hanya…'],['me','Hanya saya']];
 o.innerHTML=`<div class="sv" style="background:${SN.bg}"><div class="svt"><button class="ib" aria-label="Tutup" onclick="sclose()" style="color:#fff">✕</button><b style="flex:1">Status suara</b></div>
<div class="svb"><div class="nxvs"><button class="nxvs-m" id="nxvsm" aria-label="Rekam">🎙️</button><div class="nxvs-t" id="nxvst">${has?'Suara '+fmt(SN.mfd)+' siap · ketuk mic untuk ulangi':'Ketuk mic untuk merekam (maks. '+MAXS+' dtk)'}</div>${has?`<audio controls data-fid="${SN.mf}" style="width:80%"></audio>`:''}</div></div>
<div class="scp"><input class="fld" placeholder="Tambahkan keterangan" maxlength="100" value="${(SN.vcap||'').replace(/"/g,'')}" oninput="SN.vcap=this.value" aria-label="Keterangan">
<div class="sw">${BGS.map(b=>`<i style="background:${b}" class="${b==SN.bg?'on':''}" onclick="SN.bg='${b}';scomp()"></i>`).join('')}</div>
<div class="chips">${P.map(a=>`<button class="chip ${SN.priv==a[0]?'on':''}" onclick="spriv('${a[0]}')">${a[0]=='me'?'🔒':'👁'} ${a[1]}</button>`).join('')}</div>
<button class="btn" onclick="nxVSpost()">Bagikan status suara</button></div></div>`;
 const m=document.getElementById('nxvsm');m.onclick=()=>recToggle(m,1);hyd()}

window.nxVS=()=>{SN={type:'teks',bg:BGS[0],priv:'all',pl:[],mus:-1,vs:1};vsUI()};
window.nxVSpost=()=>{
 if(CR)return T('Selesaikan rekaman dulu');
 if(!SN.mf)return T('Rekam suara dulu');
 const cap=(SN.vcap||'').trim().slice(0,100);
 SN.text='🎙️ '+fmt(SN.mfd||0)+(cap?' · '+cap:'');SN.cap='';
 spost()};

const sn0=window.snew;
window.snew=()=>{
 sn0();
 const h=q('#sheet h3');if(!h||!/Buat story/.test(h.textContent))return;
 const html=sr('🎙️','Suara','Status suara, maks. '+MAXS+' dtk','nxVS()'),rs=document.querySelectorAll('#sheet .row');
 if(rs.length)rs[rs.length-1].insertAdjacentHTML('afterend',html);else h.insertAdjacentHTML('afterend',html)};

// ================= 4. TAMPILAN & DURASI STORY BERAUDIO =================
const VR=/^🎙️ (\d+:\d\d)(?: · ([\s\S]*))?$/;
const ss0=window.sshow;
window.sshow=()=>{
 ss0();
 try{
  if(!SV)return;
  clearInterval(SV.vi);
  const s=SV.L[SV.i];if(!s)return;
  const a=q('#story audio'),v=q('#story video'),m=s.type=='teks'?VR.exec(String(s.text||'').trim()):null;
  if(m){const el=q('#story .stx');
   if(el)el.innerHTML=`<div class="nxvv"><div class="nxvv-c">🎙️</div><div class="nxvv-w">${BARS(23)}</div><div class="nxvv-t" id="nxvt">0:00 / ${m[1]}</div>${m[2]?`<div class="nxvv-p">${m[2]}</div>`:''}</div>`}
  if(!a)return;
  a.loop=false;
  if(v)return; // video + audio: biarkan durasi mengikuti video
  clearInterval(SV.iv);SV.e=0;SV.x=0;
  const voice=!!m,me=SV;
  SV.iv=setInterval(()=>{
   if(SV!==me){clearInterval(me.iv);return}
   if(SV.hold||q('#sheet.on'))return;
   const bar=q('#story .sp2 i:nth-child('+(SV.i+1)+') b'),du=a.duration;let p;
   if(!isFinite(du)||du<=0){SV.e+=60;p=SV.e>8000?1:0}
   else{
    const D=voice?Math.max(du,1):Math.min(Math.max(du,5),30);
    if(a.ended||a.currentTime>=du-.08){SV.x+=.06;p=(du+SV.x)/D}else p=a.currentTime/D;
    if(voice&&a.ended)p=1}
   if(bar)bar.style.width=Math.min(100,p*100)+'%';
   const t=document.getElementById('nxvt');if(t&&isFinite(du))t.textContent=fmt(a.currentTime)+' / '+fmt(du);
   const w=q('#story .nxvv');if(w)w.classList.toggle('ps',a.paused);
   if(p>=1)sgo(1)},60)}
 catch(e){}};

// tahan layar story = jeda audio juga
const svp0=window.svp;
if(svp0)window.svp=h=>{svp0(h);const a=q('#story audio');if(a){if(h)a.pause();else a.play().catch(()=>{})}};
})();
