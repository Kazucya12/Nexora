// NEXORA fitur78: kamera efek ala Instagram — foto & video, galeri efek, dan buat efek sendiri.
(()=>{
const q=s=>document.querySelector(s),h=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='nexora_efek';
const DEF={id:'',n:'',b:100,c:100,s:100,hu:0,se:0,t:'#ff7eb3',ta:0,v:0,g:0,p:'',date:0,cat:''};
const E=(id,n,cat,o)=>({...DEF,id,n,cat,...o});
const BASE=[E('none','Tidak ada efek','tren',{}),
 E('4k','4K Ultra','tren',{c:118,s:125,b:104}),E('bw','Black and White','tampilan',{s:0,c:125}),
 E('fairy','- fairy grunge -','tren',{b:92,c:90,s:75,t:'#2f8f6a',ta:30,g:25,v:40}),
 E('heah','heahmund','tampilan',{b:78,c:110,s:80,t:'#1d3557',ta:25,v:55}),
 E('instc','Inst C','tren',{c:112,se:25,v:35,g:15,date:1}),E('white','Colour whitee','tren',{b:118,c:92,s:92,t:'#ffe3ee',ta:30}),
 E('milk','MILK SKY','tampilan',{b:112,c:94,s:118,t:'#8fd3ff',ta:28}),E('vin','🎞️ vintage','tampilan',{b:104,c:86,s:80,se:50,g:35,v:45,date:1}),
 E('love','Hujan Cinta','tren',{b:106,t:'#ff5c8a',ta:18,p:'💗'}),E('spark','Kilau','tren',{b:108,s:112,p:'✨'}),E('salju','Salju','tampilan',{b:105,s:85,t:'#bde0ff',ta:25,p:'❄️'})];
const mine=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){T('Penyimpanan penuh, efek tidak tersimpan')}};
const all=()=>[...BASE,...mine()];
const filt=e=>`brightness(${e.b}%) contrast(${e.c}%) saturate(${e.s}%) hue-rotate(${e.hu}deg) sepia(${e.se}%)`;
let cur=BASE[0],src=null,stream=null,face='user',raf=0,rec=null,hold=0,still=null,draft=null,tab='all',job=0;
let noise,parts=[];
function grain(){if(noise)return noise;noise=document.createElement('canvas');noise.width=noise.height=256;const g=noise.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}g.putImageData(d,0,0);return noise}

// gambar satu bingkai: sumber (dipotong penuh) + efek
function paint(g,W,H,s,e,mirror){
 const sw=s.videoWidth||s.naturalWidth,sh=s.videoHeight||s.naturalHeight;if(!sw)return;
 const k=Math.max(W/sw,H/sh),w=sw*k,H2=sh*k;
 g.save();if(mirror){g.translate(W,0);g.scale(-1,1)}g.filter=filt(e);g.drawImage(s,(W-w)/2,(H-H2)/2,w,H2);g.restore();
 g.save();
 if(e.ta){g.globalCompositeOperation='soft-light';g.globalAlpha=Math.min(1,e.ta/50);g.fillStyle=e.t;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';g.globalAlpha=e.ta/300;g.fillRect(0,0,W,H)}
 if(e.v){g.globalAlpha=1;const r=g.createRadialGradient(W/2,H/2,W*.35,W/2,H/2,H*.65);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,`rgba(0,0,0,${e.v/100})`);g.fillStyle=r;g.fillRect(0,0,W,H)}
 if(e.g){g.globalCompositeOperation='overlay';g.globalAlpha=e.g/100;const n=grain(),ox=Math.random()*256,oy=Math.random()*256;for(let x=-ox;x<W;x+=256)for(let y=-oy;y<H;y+=256)g.drawImage(n,x,y)}
 g.restore();
 if(e.p){if(!parts.length)parts=Array.from({length:22},()=>[Math.random(),Math.random(),.5+Math.random()]);
  const t=performance.now()/9000;g.textAlign='center';parts.forEach(a=>{g.font=`${W*.05*a[2]}px sans-serif`;g.fillText(e.p,a[0]*W+Math.sin(t*20+a[1]*9)*W*.02,((a[1]+t*a[2])%1)*H)})}
 if(e.date){const d=new Date();g.save();g.font=`700 ${W*.04}px monospace`;g.fillStyle='#ff9d2e';g.textAlign='right';g.fillText(`'${String(d.getFullYear()).slice(2)} ${d.getMonth()+1} ${d.getDate()}`,W*.94,H*.94);g.restore()}}

function loop(){const c=q('#nxc-v');if(!c)return;const s=still||src;if(s)paint(c.getContext('2d'),c.width,c.height,s,draft||cur,!still&&face=='user');raf=requestAnimationFrame(loop)}
const stopCam=()=>{stream&&stream.getTracks().forEach(t=>t.stop());stream=null;src=null};
async function cam(){
 stopCam();const my=++job;
 try{let s;const v={facingMode:face,width:{ideal:1280},height:{ideal:720}};
  try{s=await navigator.mediaDevices.getUserMedia({video:v,audio:true})}catch(e){s=await navigator.mediaDevices.getUserMedia({video:v})}
  if(my!==job||!q('#nxc'))return s.getTracks().forEach(t=>t.stop());
  stream=s;src=document.createElement('video');src.muted=true;src.playsInline=true;src.srcObject=s;await src.play()}
 catch(e){T('Kamera tidak bisa dibuka. Izinkan akses kamera, atau pilih foto dari galeri.')}}
function close(){job++;cancelAnimationFrame(raf);clearTimeout(hold);if(rec){rec.onstop=null;rec.stop();rec=null}stopCam();still=draft=null;const o=q('#nxc');o&&o.remove()}

function done(o){close();SN={bg:BGS[0],priv:'all',pl:[],mus:-1,...o};scomp()}
function shoot(){const c=q('#nxc-v');if(!still&&!src)return;done({type:'foto',d:c.toDataURL('image/jpeg',.9)})}
function startRec(){
 hold=0;if(still||!src||!window.MediaRecorder)return T('Video hanya bisa direkam dari kamera');
 const out=q('#nxc-v').captureStream(30);stream.getAudioTracks().forEach(t=>out.addTrack(t.clone()));
 const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),bits=[];
 rec=new MediaRecorder(out,{mimeType:type,videoBitsPerSecond:2500000});rec.ondataavailable=e=>e.data.size&&bits.push(e.data);
 rec.onstop=async()=>{rec=null;out.getTracks().forEach(t=>t.stop());const b=new Blob(bits,{type:type.split(';')[0]});if(!b.size)return T('Rekaman gagal, coba lagi');const fid=await bPut(b);done({type:'video',fid})};
 rec.start(500);q('#nxc').classList.add('rec');hold=setTimeout(stopRec,30000)}
function stopRec(){clearTimeout(hold);hold=0;if(rec&&rec.state!='inactive')rec.stop()}

// ---------- tampilan ----------
const css=document.createElement('style');
css.textContent=`#nxc{position:fixed;inset:0;z-index:9999;background:#000;color:#fff;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none;padding-top:env(safe-area-inset-top,0px)}
#nxc button{border:0;background:none;color:inherit;font:inherit}
.nxc-st{flex:1;min-height:0;position:relative;display:flex;justify-content:center;border-radius:0 0 22px 22px;overflow:hidden}#nxc-v{width:100%;height:100%;object-fit:cover}
.nxc-top{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between}#nxc .nxc-top button{width:44px;height:44px;border-radius:50%;background:#0007;font-size:19px}
.nxc-nm{position:absolute;bottom:10px;left:0;right:0;text-align:center;font-weight:700;text-shadow:0 1px 6px #000}
.nxc-dock{position:relative;height:128px;flex:none;padding-bottom:env(safe-area-inset-bottom,0px)}
.nxc-row{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:22px calc(50% - 32px);align-items:center}
.nxc-row button{flex:none;scroll-snap-align:center;width:64px;height:64px;padding:0;border-radius:50%;overflow:hidden}.nxc-row canvas{width:100%;height:100%}
#nxc .nxc-row .more{background:#f4f4f4;font-size:28px}
#nxc .nxc-sh{position:absolute;left:50%;top:12px;translate:-50% 0;width:84px;height:84px;border-radius:50%;border:5px solid #fff;touch-action:none}
#nxc.rec .nxc-sh{border-color:#ff3b5c;background:#ff3b5c66;scale:1.15}
.nxc-gal{position:absolute;left:0;right:0;bottom:0;max-height:70%;background:#0c0f14;border-radius:22px 22px 0 0;display:flex;flex-direction:column;z-index:2}
.nxc-tabs{display:flex;background:#25282e;border-radius:22px 22px 0 0;overflow-x:auto;flex:none}
#nxc .nxc-tabs button{flex:none;padding:16px 20px;color:#a8adb8;border-bottom:2px solid transparent}#nxc .nxc-tabs button.on{color:#fff;border-color:#fff}
.nxc-find{margin:10px 12px 0;padding:10px 14px;border-radius:12px;border:0;background:#25282e;color:#fff;flex:none}
.nxc-grid{overflow-y:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:12px}
.nxc-tile{position:relative}#nxc .nxc-tile>button{width:100%;background:#25282e;border-radius:14px;border:2px solid transparent;padding:10px 4px;font-size:13px}#nxc .nxc-tile>button.on{border-color:#0a95f6}
.nxc-tile canvas,.nxc-tile i{display:block;width:74px;height:74px;border-radius:50%;border:3px solid #fff;margin:0 auto 8px;font:normal 30px/68px sans-serif}
.nxc-tile span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#nxc .nxc-tile>.del{position:absolute;top:4px;right:4px;width:28px;height:28px;border-radius:50%;background:#000a}
.nxc-mk{overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;font-size:13px}.nxc-mk label{display:flex;gap:10px;align-items:center}.nxc-mk label span{width:90px}.nxc-mk input,.nxc-mk select{flex:1;min-width:0}
#nxc .nxc-mk .btn{background:#0a95f6;border-radius:12px;padding:12px;font-weight:700}`;
document.head.appendChild(css);

function thumb(cv,e){const g=cv.getContext('2d'),s=still||src;cv.width=cv.height=96;
 if(s&&(s.videoWidth||s.naturalWidth))return paint(g,96,96,s,e,!still&&face=='user');
 const r=g.createLinearGradient(0,0,96,96);r.addColorStop(0,'#f7b267');r.addColorStop(.5,'#7aa874');r.addColorStop(1,'#457b9d');const t=document.createElement('canvas');t.width=t.height=96;const x=t.getContext('2d');x.fillStyle=r;x.fillRect(0,0,96,96);g.filter=filt(e);g.drawImage(t,0,0);g.filter='none';if(e.p){g.font='40px sans-serif';g.textAlign='center';g.fillText(e.p,48,62)}}
function pickE(e,scroll){cur=e;parts=[];const n=q('.nxc-nm');n.textContent=e.id=='none'?'':e.n;
 if(scroll){const b=q(`.nxc-row [data-id="${e.id}"]`);b&&b.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}}
function row(){const r=q('.nxc-row');r.innerHTML=all().map(e=>`<button data-id="${h(e.id)}" aria-label="${h(e.n)}"><canvas></canvas></button>`).join('')+'<button class="more" aria-label="Cari efek">🔍</button>';
 const L=all();r.querySelectorAll('canvas').forEach((c,i)=>thumb(c,L[i]));
 r.querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.id?pickE(all().find(e=>e.id==b.dataset.id),1):gallery())}
const shut=()=>{const g=q('.nxc-gal');g&&g.remove();draft=null};
function gallery(term=''){
 shut();const d=document.createElement('div');d.className='nxc-gal';
 d.innerHTML=`<div class="nxc-tabs">${[['cari','🔍'],['simpan','🔖'],['all','✨'],['tren','SEDANG TREN'],['tampilan','TAMPILAN'],['x','✕']].map(t=>`<button data-t="${t[0]}" class="${tab==t[0]?'on':''}">${t[1]}</button>`).join('')}</div>${tab=='cari'?'<input class="nxc-find" placeholder="Cari efek" aria-label="Cari efek">':''}<div class="nxc-grid"></div>`;
 q('#nxc').appendChild(d);
 const grid=d.querySelector('.nxc-grid'),fill=t=>{
  const L=all().filter(e=>tab=='simpan'?mine().some(m=>m.id==e.id):tab=='tren'||tab=='tampilan'?e.cat==tab:e.n.toLowerCase().includes(t));
  grid.innerHTML=(tab=='all'||tab=='simpan'?'<div class="nxc-tile"><button data-new="1"><i>＋</i><span>Buat efek</span></button></div>':'')+L.map(e=>`<div class="nxc-tile"><button data-id="${h(e.id)}" class="${cur.id==e.id?'on':''}"><canvas></canvas><span>${h(e.n)}</span></button>${e.cat?'':`<button class="del" data-del="${h(e.id)}" aria-label="Hapus efek">✕</button>`}</div>`).join('');
  grid.querySelectorAll('canvas').forEach((c,i)=>thumb(c,L[i]));
  grid.querySelectorAll('button').forEach(b=>b.onclick=()=>{const x=b.dataset;
   if(x.new)return maker();
   if(x.del){save(mine().filter(e=>e.id!=x.del));if(cur.id==x.del)pickE(BASE[0]);row();return fill(t)}
   shut();pickE(all().find(e=>e.id==x.id),1)})};
 fill(term);const f=d.querySelector('.nxc-find');if(f)f.oninput=()=>fill(f.value.trim().toLowerCase());
 d.querySelectorAll('.nxc-tabs button').forEach(b=>b.onclick=()=>{if(b.dataset.t=='x')return shut();tab=b.dataset.t;gallery()})}
function maker(){
 shut();draft={...cur,id:'u'+Date.now(),n:'',cat:''};const d=document.createElement('div');d.className='nxc-gal';d.style.maxHeight='55%';
 const R=[['b','Kecerahan',50,150],['c','Kontras',50,150],['s','Saturasi',0,200],['hu','Rona warna',-180,180],['se','Sepia',0,100],['ta','Kuat warna',0,60],['v','Vinyet',0,90],['g','Butiran film',0,80]];
 d.innerHTML=`<div class="nxc-mk"><label><span>Nama efek</span><input id="nxc-n" maxlength="24" placeholder="Efekku"></label>${R.map(a=>`<label><span>${a[1]}</span><input type="range" data-k="${a[0]}" min="${a[2]}" max="${a[3]}" value="${draft[a[0]]}"></label>`).join('')}<label><span>Warna</span><input type="color" data-k="t" value="${draft.t}"></label><label><span>Hiasan jatuh</span><select data-k="p">${['','✨','💗','❄️','🌸','🍂','⭐','🎉','🦋'].map(p=>`<option value="${p}"${draft.p==p?' selected':''}>${p||'Tanpa'}</option>`).join('')}</select></label><label><span>Cap tanggal</span><input type="checkbox" data-k="date"${draft.date?' checked':''}></label><button class="btn" data-a="ok">Simpan efek</button><button data-a="no">Batal</button></div>`;
 q('#nxc').appendChild(d);
 d.querySelectorAll('[data-k]').forEach(i=>i.oninput=()=>{const k=i.dataset.k;draft[k]=i.type=='range'?+i.value:i.type=='checkbox'?+i.checked:i.value;if(k=='p')parts=[]});
 d.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(b.dataset.a=='no')return shut();const e={...draft,n:q('#nxc-n').value.trim()||'Efekku '+(mine().length+1)};save([...mine(),e]);shut();row();pickE(e,1)})}

function open(){
 if(window.lock&&lock())return;close();const p=q('#nxp');p&&p.classList.remove('on');const s=q('#sheet');s&&s.classList.remove('on');
 const o=document.createElement('div');o.id='nxc';
 o.innerHTML=`<div class="nxc-st"><canvas id="nxc-v" width="720" height="1280"></canvas><div class="nxc-top"><button data-a="x" aria-label="Tutup">✕</button><button data-a="g" aria-label="Pilih foto dari galeri">🖼️</button><button data-a="f" aria-label="Balik kamera">🔄</button></div><div class="nxc-nm"></div></div><div class="nxc-dock"><div class="nxc-row" data-noswipe></div><button class="nxc-sh" aria-label="Ketuk untuk foto, tahan untuk video"></button></div>`;
 document.body.appendChild(o);
 o.querySelector('[data-a=x]').onclick=close;
 o.querySelector('[data-a=f]').onclick=async()=>{if(rec)return;still=null;face=face=='user'?'environment':'user';await cam();q('#nxc')&&row()};
 o.querySelector('[data-a=g]').onclick=()=>pilihFoto(d=>{const i=new Image();i.onload=()=>{still=i;q('#nxc')&&row()};i.src=d});
 const sh=o.querySelector('.nxc-sh');let down=false;
 sh.onpointerdown=e=>{e.preventDefault();if(rec)return;down=true;sh.setPointerCapture(e.pointerId);hold=setTimeout(startRec,350)};
 sh.onpointerup=sh.onpointercancel=e=>{if(!down)return;down=false;if(rec)return stopRec();if(hold){clearTimeout(hold);hold=0;if(e.type=='pointerup')shoot()}};
 const r=o.querySelector('.nxc-row');let t;r.onscroll=()=>{clearTimeout(t);t=setTimeout(()=>{if(!q('#nxc'))return;const m=innerWidth/2,b=[...r.querySelectorAll('[data-id]')].find(x=>{const a=x.getBoundingClientRect();return Math.abs(a.left+a.width/2-m)<36});if(b&&b.dataset.id!=cur.id)pickE(all().find(x=>x.id==b.dataset.id))},120)};
 row();pickE(cur,1);loop();cam().then(()=>q('#nxc')&&row())}
window.nxEfek=open;
const sn=window.snew;window.snew=()=>{sn();const p=q('#nxp.on');if(!p||p.querySelector('#nxc-go'))return;
 const b=document.createElement('button');b.id='nxc-go';b.textContent='✨ Kamera efek';b.onclick=open;
 b.style.cssText='position:absolute;left:16px;right:16px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:5;padding:15px;border:0;border-radius:16px;font-weight:700;font-size:16px;color:#fff;background:linear-gradient(90deg,#e6a72e,#d6249f)';p.appendChild(b)};
})();
