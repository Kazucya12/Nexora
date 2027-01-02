// NEXORA fitur79: Studio Story/Reel/Postingan. Warna mengikuti tema (--ac, --bg, --card).
(()=>{
const q=s=>document.querySelector(s),R=Math.random;
let cv,g,vid,stream,still,rec,raf,face='user',mode='story',timer=0,busy=0,job=0,an,actx,freq,AC='#1a9ad6',tick=0,out,url,items=[],drag;
const S={f:0,fi:70,ar:'',an:'',sp:60,mu:'',mc:'',mi:80};
const F=[['Original',''],['Aesthetic','saturate(.85) brightness(1.06) hue-rotate(12deg)'],['Vintage','sepia(.55) contrast(.9)'],['Moody','brightness(.78) contrast(1.2) saturate(.7)'],['Mono','grayscale(1) contrast(1.1)'],['4K','contrast(1.18) saturate(1.3) brightness(1.04)'],['Hangat','sepia(.3) saturate(1.3)'],['Dingin','hue-rotate(18deg) saturate(.9) brightness(1.05)']];
// kartu filter di layar depan: [nama, filter, AR, animasi, ikon]
const C=[['Asli',0,'','',''],['4K',5,'','',''],['Estetik',1,'','',''],['Vintage',2,'','',''],['Moody',3,'','',''],['Mono',4,'','',''],['Hangat',6,'','',''],['Dingin',7,'','',''],['Kacamata',0,'glass','','🕶️'],['Kucing',1,'cat','','🐱'],['Kelinci',1,'bunny','','🐰'],['Mahkota',4,'crown','','👑'],['Cinta',1,'heart','💗','💗'],['Sakura',0,'','🌸','🌸'],['Kupu-kupu',1,'','🦋','🦋'],['Salju',7,'','❄️','❄️']];
let fd,muat=0,mata=null;
async function wajah(){if(muat)return;muat=1;const b='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
 try{const M=await import(b+'/vision_bundle.mjs');fd=await M.FaceDetector.createFromOptions(await M.FilesetResolver.forVisionTasks(b+'/wasm'),{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'},runningMode:'VIDEO'});T('AR mengikuti wajah aktif')}
 catch(e){muat=0;T('Pelacak wajah gagal dimuat. Geser AR pakai jari.')}}
function lacak(){if(!S.ar)return;if(!fd)return wajah();if(still||!vid||!vid.videoWidth||tick%2)return;
 const d=fd.detectForVideo(vid,performance.now()).detections[0];if(!d)return;
 const W=cv.width,H=cv.height,sw=vid.videoWidth,sh=vid.videoHeight,k=Math.max(W/sw,H/sh);
 const titik=p=>{const x=(W-sw*k)/2+p.x*sw*k;return[face=='user'?W-x:x,(H-sh*k)/2+p.y*sh*k]};
 let[a,b]=[titik(d.keypoints[0]),titik(d.keypoints[1])];if(a[0]>b[0])[a,b]=[b,a];
 const rot=Math.atan2(b[1]-a[1],b[0]-a[0]),lebar=d.boundingBox.width*k,naik=S.ar=='glass'?0:lebar*(S.ar=='crown'?.8:.65);
 const x=(a[0]+b[0])/2+Math.sin(rot)*naik,y=(a[1]+b[1])/2-Math.cos(rot)*naik,it=items.find(i=>i.ar);if(!it)return;
 const h=mata?.5:1;it.x+=(x-it.x)*h;it.y+=(y-it.y)*h;it.s+=(lebar*.55-it.s)*h;it.rot=rot;mata=1}
let pick=0,song=null,sac,src,hasil=[],minta=0;
const P79={x:'M6 6l12 12M18 6L6 18',music:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0',text:'M4 19L10 5l6 14M6 14h8M17 12h4M19 12v7',smile:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 14c2 3 6 3 8 0M9 9v1M15 9v1',filter:'M9 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12',spark:'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',flash:'M13 2L5 14h6l-1 8 9-13h-6z',time:'M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 9v4l3 2M9 2h6',gal:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',flip:'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5',ok:'M5 13l4 4L19 7',save:'M12 4v11M7 11l5 5 5-5M5 20h14',story:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8v8M8 12h8',reel:'M4 5h16v14H4zM10 9l5 3-5 3z'};
const ik=n=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P79[n]}"/></svg>`;
const api=async p=>{const r=await fetch((window.NX_API_BASE||'')+'/api/jiosaavn?'+p);const j=await r.json().catch(()=>null);if(!r.ok||!j)throw (j&&j.error?j.error+(j.detail?' ('+j.detail+')':''):'server /api tidak menjawab, kode '+r.status);return j};
const bersih=s=>String(s||'').replace(/[<>&"]/g,'');
const diam=()=>{try{src&&src.stop()}catch(e){}src=null};
async function ambil(s,file){const my=++minta;diam();T('Mengambil lagu…');
 try{sac=sac||new AudioContext();await sac.resume();let data;
  if(file)data=await file.arrayBuffer();else{const url=!s.j&&s.url?s.url:(await api('action=song&id='+encodeURIComponent(s.id))).url,r=await fetch(url);if(!r.ok)throw 0;data=await r.arrayBuffer()}
  const buf=await sac.decodeAudioData(data);
  if(my!=minta||!q('#s79'))return;song={buf,start:0,name:bersih(file?file.name.replace(/\.\w+$/,''):s.t+' · '+s.a)};panel('lg')}catch(e){T('Lagu ini tidak bisa diambil, coba lagu lain')}}
function putar(out){diam();src=sac.createBufferSource();src.buffer=song.buf;src.loop=true;src.connect(sac.destination);out&&src.connect(out);sac.resume();src.start(0,song.start)}
function thumbs(){const s=still||vid,w=s&&(s.videoWidth||s.naturalWidth),h=s&&(s.videoHeight||s.naturalHeight);
 document.querySelectorAll('#s79 .cd canvas').forEach((c,i)=>{const x=c.getContext('2d'),a=C[i];x.filter='none';x.fillStyle='#333';x.fillRect(0,0,96,120);
  if(w){const k=Math.max(96/w,120/h);x.filter=F[a[1]][1]||'none';x.drawImage(s,(96-w*k)/2,(120-h*k)/2,w*k,h*k);x.filter='none'}
  x.font='30px sans-serif';x.textAlign='center';x.fillText(a[4],48,40)})}
const AR={'':'Tanpa',cat:'Kucing',bunny:'Kelinci',crown:'Mahkota',heart:'Hati',glass:'Kacamata'};
const AN={'':'Tanpa','❄️':'Salju','💧':'Hujan','⭐':'Bintang','🌸':'Sakura','⚡':'Petir','🦋':'Kupu-kupu','✨':'Partikel','💗':'Love'};
const MU={'':'Tanpa',vis:'Visualizer',beat:'Beat Glow',note:'Music Note',wave:'Neon Wave'};
const ST='🐱 🐰 🐶 💜 👑 ⭐ 😭 😍 🔥 🎮 🌙 🎀'.split(' ');
const P=Array.from({length:24},()=>[R(),R(),.5+R()]);

const css=document.createElement('style');
css.textContent=`#s79{position:fixed;inset:0;z-index:10000;background:#000;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);user-select:none}
#s79 button{border:0;background:none;color:inherit;font:inherit;font-size:12px;cursor:pointer}#s79 .st{flex:1;min-height:0;position:relative}#s79 canvas{width:100%;height:100%;object-fit:cover;touch-action:none}
#s79 .cards{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 12px}#s79 .cd{flex:none;width:68px;padding:3px;border-radius:14px;background:var(--card,#181826);border:2px solid transparent;font-size:11px}
#s79 .cd canvas{display:block;width:100%;height:80px;border-radius:10px;margin-bottom:3px;touch-action:auto}#s79 .cd.on{border-color:var(--ac);box-shadow:0 0 10px var(--ac);transform:translateY(-2px)}
#s79 .top{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between}#s79 .top button,#s79 .rail button{width:42px;height:42px;border-radius:50%;background:#0006;font-size:19px}
#s79 .rail{position:absolute;right:10px;top:64px;display:grid;gap:8px}
#s79 .pn,#s79 .dk{background:var(--bg,#08080f);color:var(--tx,#fff);border-radius:20px 20px 0 0;padding:12px}#s79 .pn{max-height:44%;overflow:auto}
#s79 .hd{display:flex;justify-content:space-between;align-items:center;font-weight:700}
#s79 .gr{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}#s79 .gr button{background:var(--card,#181826);border:2px solid transparent;border-radius:14px;padding:12px 2px}#s79 .gr .on{border-color:var(--ac);box-shadow:0 0 12px var(--ac)}
#s79 label{display:flex;gap:10px;align-items:center;margin:8px 0;font-size:13px}#s79 input[type=range]{flex:1;accent-color:var(--ac)}
#s79 .tx{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid var(--bd,#fff2);background:var(--card,#181826);color:inherit}
#s79 .row{display:flex;justify-content:space-between;align-items:center}#s79 .md button{padding:8px 16px;border-radius:20px;color:var(--mu,#999)}#s79 .md .on{background:var(--card,#181826);color:var(--tx,#fff)}#s79 .md{display:flex;justify-content:center}
#s79 .sh{width:74px;height:74px;border-radius:50%;background:#fff;border:4px solid var(--ac);box-shadow:0 0 16px var(--ac)}#s79 .sh.rec{background:#ff3b5c}
#s79 .tutup{position:absolute;top:12px;left:12px}#s79 .rd{width:46px;height:46px;border-radius:50%;background:#0007;color:#fff;display:grid;place-items:center;backdrop-filter:blur(10px)}
#s79 .rl79{position:absolute;right:10px;top:12px;bottom:6px;display:flex;flex-direction:column;flex-wrap:nowrap;gap:6px;overflow-y:auto;scrollbar-width:none;align-items:flex-end}
#s79 .rl79 button{display:flex;flex:none;align-items:center;gap:8px;padding:0;color:#fff}#s79 .rl79 span{font-size:12px;font-weight:600;text-shadow:0 1px 4px #000}
#s79 .rl79 i{width:40px;height:40px;border-radius:14px;background:#0007;border:1px solid #fff2;display:grid;place-items:center;backdrop-filter:blur(10px)}#s79 .rl79 .on i{background:var(--ac);border-color:var(--ac)}
#s79 .pn .ok{width:36px;height:36px;border-radius:50%;background:var(--ac);color:#fff;display:grid;place-items:center}
#s79 .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}#s79 .sg>*{margin:0;padding:11px 2px;border-radius:14px;background:var(--card,#181826);display:flex;justify-content:center;font-size:13px;cursor:pointer}#s79 .sg .on{background:var(--ac);color:#fff}
#s79 .lg79{display:flex;gap:10px;align-items:center;padding:12px;border-radius:14px;border:1px solid var(--ac)}#s79 .sub{margin-top:14px;font-size:13px;font-weight:700}
#s79 .dk .hs{padding:10px;border-radius:16px;min-width:96px;background:var(--card,#181826)}
#s79 .big{display:block;width:100%;padding:15px;margin-top:10px;border-radius:28px;background:var(--ac);color:#fff;font-size:15px;font-weight:700}`;
document.head.appendChild(css);

const emo=(t,x,y,s)=>{g.font=s+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
const neon=(path,c=AC)=>{g.save();g.strokeStyle=c;g.shadowColor=c;g.shadowBlur=24;g.lineWidth=9;g.lineJoin=g.lineCap='round';g.beginPath();path();g.stroke();g.restore()};
const heart=(x,y,s)=>{g.moveTo(x,y+s);g.bezierCurveTo(x-s*2,y-s*.3,x-s*.7,y-s*1.5,x,y-s*.4);g.bezierCurveTo(x+s*.7,y-s*1.5,x+s*2,y-s*.3,x,y+s)};
function ar(it){const{x,y}=it,k=it.s/200;g.save();g.translate(x,y);g.rotate(it.rot||0);g.scale(k,k);
 if(S.ar=='glass'){for(const d of[-1,1])neon(()=>g.ellipse(d*85,0,65,48,0,0,7));neon(()=>{g.moveTo(-20,-8);g.lineTo(20,-8)})}
 if(S.ar=='cat')for(const d of[-1,1])neon(()=>{g.moveTo(d*70,0);g.lineTo(d*190,-130);g.lineTo(d*200,50)});
 if(S.ar=='bunny')for(const d of[-1,1])neon(()=>g.ellipse(d*90,-90,42,140,d*.25,0,7));
 if(S.ar=='crown')neon(()=>{g.moveTo(-110,40);g.lineTo(-130,-80);g.lineTo(-55,-20);g.lineTo(0,-110);g.lineTo(55,-20);g.lineTo(130,-80);g.lineTo(110,40);g.closePath()});
 if(S.ar=='heart')for(const d of[[-180,60,45],[0,-90,30],[180,20,55]])neon(()=>heart(...d));
 g.restore()}
function paint(){
 const s=still||vid,W=cv.width,H=cv.height,t=performance.now()/1000;
 if(!(tick++%30))AC=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||AC;
 g.fillStyle='#000';g.fillRect(0,0,W,H);
 const sw=s&&(s.videoWidth||s.naturalWidth),sh=s&&(s.videoHeight||s.naturalHeight);
 if(sw){const k=Math.max(W/sw,H/sh);g.save();if(!still&&face=='user'){g.translate(W,0);g.scale(-1,1)}g.drawImage(s,(W-sw*k)/2,(H-sh*k)/2,sw*k,sh*k);
  if(S.f){g.globalAlpha=S.fi/100;g.filter=F[S.f][1];g.drawImage(s,(W-sw*k)/2,(H-sh*k)/2,sw*k,sh*k)}g.restore()}
 if(S.an)P.forEach((p,i)=>{const v=S.sp/300,fly=S.an=='🦋',y=((p[1]+(fly?-1:1)*t*v*p[2])%1+1)%1;
  if(S.an=='💧')neon(()=>{g.moveTo(p[0]*W,y*H);g.lineTo(p[0]*W-5,y*H+40)});else if(S.an!='⚡'||(t*S.sp/20+i)%7<1)emo(S.an,p[0]*W+Math.sin(t*2+i)*30,y*H,34*p[2])});
 let lv=0;if(an){an.getByteFrequencyData(freq);lv=freq.reduce((a,b)=>a+b,0)/freq.length/255}
 if(S.mu){const c=S.mc||AC,m=S.mi/80;
  if(S.mu=='vis')for(let i=0;i<40;i++){g.fillStyle=c;const h=12+(an?freq[i]:0)*m;g.fillRect(40+i*16,H-60-h,8,h)}
  if(S.mu=='beat'){g.save();g.lineWidth=14+lv*90*m;g.strokeStyle=c;g.shadowColor=c;g.shadowBlur=50;g.strokeRect(0,0,W,H);g.restore()}
  if(S.mu=='note')P.slice(0,10).forEach((p,i)=>{g.fillStyle=c;emo(i%2?'♪':'♫',(i%2?.08:.92)*W,(1-(p[1]+t*.15*p[2])%1)*H,40+lv*80*m)});
  if(S.mu=='wave')for(const x of[24,W-24])neon(()=>{for(let y=0;y<=H;y+=20)g.lineTo(x+Math.sin(y/60+t*4)*(10+lv*60*m),y)},c)}
 if(song){g.fillStyle='#fff';emo('🎶 '+song.name.slice(0,34),W/2,H-28,28)}
 items.forEach(it=>{if(it.ar)return S.ar&&ar(it);
  if(it.img){const k=it.s*2/it.img.width;g.drawImage(it.img,it.x-it.s,it.y-it.img.height*k/2,it.s*2,it.img.height*k)}
  else if(it.font){g.save();g.font=it.font.replace('#',it.s);g.textAlign='center';g.textBaseline='middle';g.fillStyle=it.glow?'#fff':it.c;if(it.glow){g.shadowColor=it.c;g.shadowBlur=30}g.fillText(it.t,it.x,it.y);if(it.glow)g.fillText(it.t,it.x,it.y);g.restore()}
  else emo(it.t,it.x,it.y,it.s)})}
const loop=()=>{if(!q('#s79'))return;try{lacak()}catch(e){}paint();if(!(tick%20))thumbs();raf=requestAnimationFrame(loop)};
const stop=()=>{stream&&stream.getTracks().forEach(t=>t.stop());stream=null;actx&&actx.close();actx=an=null};
async function cam(){stop();const my=++job;
 try{let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:face,width:{ideal:1280}},audio:true})}catch(e){s=await navigator.mediaDevices.getUserMedia({video:{facingMode:face}})}
  if(my!=job)return s.getTracks().forEach(t=>t.stop());stream=s;vid=document.createElement('video');vid.muted=vid.playsInline=true;vid.srcObject=s;await vid.play();
  if(s.getAudioTracks().length){actx=new AudioContext();an=actx.createAnalyser();an.fftSize=128;freq=new Uint8Array(64);actx.createMediaStreamSource(s).connect(an)}
 }catch(e){T('Kamera tidak bisa dibuka. Izinkan kamera atau pilih foto dari galeri.')}}
function close(){job++;cancelAnimationFrame(raf);if(rec){rec.onstop=null;rec.stop();rec=null}stop();diam();minta++;still=vid=out=null;url&&URL.revokeObjectURL(url);url=null;busy=0;q('#s79')?.remove()}

const dock=()=>{const d=q('#s79 .bt');d.className='bt dk';d.innerHTML=`<div class="cards">${C.map((c,i)=>`<button data-c="${i}" class="cd ${pick==i?'on':''}"><canvas width="96" height="120"></canvas>${c[0]}</button>`).join('')}</div><div class="row" style="padding:0 16px"><button data-a="gal" class="rd" aria-label="Galeri">${ik('gal')}</button><button class="sh ${rec?'rec':''}" data-a="shot" aria-label="Ambil"></button><button data-a="flip" class="rd" aria-label="Balik kamera">${ik('flip')}</button></div><div class="md">${[['post','POSTINGAN'],['story','STORY'],['reel','REEL']].map(m=>`<button data-m="${m[0]}" class="${mode==m[0]?'on':''}">${m[1]}</button>`).join('')}</div>`};
const grid=(k,list)=>`<div class="gr">${list.map(([v,n])=>`<button data-k="${k}" data-v="${v}" class="${S[k]==v?'on':''}">${n}</button>`).join('')}</div>`;
const range=(k,n)=>`<label>${n}<input type="range" data-r="${k}" value="${S[k]}">${''}</label>`;
function panel(p){const d=q('#s79 .bt');d.className='bt pn';
 const B={lg:['Musik',()=>`<div class="sg"><button data-a="buang" class="${song?'':'on'}">Tanpa lagu</button><button data-a="pilih">Cari lagu</button><label>Dari HP<input type="file" id="f79a" accept="audio/*" hidden></label></div>${song?`<div class="lg79">${ik('music')}<b>${bersih(song.name)}</b></div><label>Mulai dari<input type="range" id="m79" min="0" max="${Math.max(0,Math.floor(song.buf.duration-5))}" value="${song.start}"></label><button class="big" data-a="coba">Dengar potongan</button>`:''}<div class="sub">Efek visual musik</div>`+grid('mu',Object.entries(MU))+`<label>Warna <input type="color" data-r="mc" value="${S.mc||(AC.length==7?AC:'#8b5cf6')}"></label>`+range('mi','Intensitas')],
  fx:['Filter & AR',()=>grid('f',F.map((f,i)=>[i,f[0]]))+range('fi','Intensitas')+grid('ar',Object.entries(AR))],
  an:['Efek Animasi',()=>grid('an',Object.entries(AN).map(([k,n])=>[k,k+'<br>'+n]))+range('sp','Kecepatan')],
  st:['Stiker',()=>`<div class="gr">${ST.map(e=>`<button data-s="${e}" style="font-size:28px">${e}</button>`).join('')}</div><button class="big" data-a="add">Tambah stiker dari galeri</button>`],
  tx:['Teks',()=>`<input class="tx" id="t79" maxlength="60" placeholder="Masukkan teks…" style="margin:10px 0"><label>Gaya <select id="f79" class="tx"><option value="700 #px sans-serif">Tebal</option><option value="#px cursive">Tulis tangan</option><option value="italic #px serif">Miring</option><option value="#px monospace">Ketik</option></select></label><label>Warna <input type="color" id="c79" value="${AC.length==7?AC:'#8b5cf6'}"></label><label><input type="checkbox" id="g79" checked> Neon glow</label><button class="big" data-a="addtx">Tambah teks</button>`]}[p];
 d.innerHTML=`<div class="hd">${B[0]}<button data-a="ok" class="ok" aria-label="Selesai">${ik('ok')}</button></div>${B[1]()}`;d.dataset.p=p}
const put=o=>items.push({x:360,y:640,s:110,...o});

function result(blob){out=blob;url=URL.createObjectURL(blob);stop();job++;cancelAnimationFrame(raf);const v=blob.type.startsWith('video'),o=q('#s79');
 o.innerHTML=`<div class="st">${v?`<video src="${url}" autoplay loop playsinline controls style="width:100%;height:100%"></video>`:`<img src="${url}" style="width:100%;height:100%;object-fit:contain">`}</div><div class="dk"><div class="row" style="justify-content:space-around"><button data-a="save" class="hs">${ik('save')}<br>Simpan ke galeri</button><button data-a="story" class="hs">${ik('story')}<br>Bagikan cerita</button><button data-a="${v?'reel':'post'}" class="hs">${ik('reel')}<br>${v?'Bagikan Reels':'Posting'}</button></div><button class="big" data-a="${mode=='reel'&&v?'reel':mode=='post'&&!v?'post':'story'}">Selesai</button><button class="big" style="background:none" data-a="again">Ulangi</button></div>`}
const shoot=()=>{paint();cv.toBlob(b=>b&&result(b),'image/jpeg',.92)};
function record(){if(rec)return rec.stop();if(!window.MediaRecorder)return T('Perangkat ini tidak bisa merekam video');
 const s=cv.captureStream(30);if(song){const dst=sac.createMediaStreamDestination();putar(dst);s.addTrack(dst.stream.getAudioTracks()[0])}else stream?.getAudioTracks().forEach(t=>s.addTrack(t.clone()));
 const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),bits=[],r=rec=new MediaRecorder(s,{mimeType:type,videoBitsPerSecond:2500000});
 r.ondataavailable=e=>bits.push(e.data);r.onstop=()=>{diam();rec=null;s.getTracks().forEach(t=>t.stop());result(new Blob(bits,{type:type.split(';')[0]}))};r.start(500);setTimeout(()=>r.state=='recording'&&r.stop(),30000);q('#s79 .sh')?.classList.add('rec')}
async function share(a){const b=out,v=b.type.startsWith('video'),name='nexora-'+Date.now()+(v?(b.type.includes('mp4')?'.mp4':'.webm'):'.jpg'),file=new File([b],name,{type:b.type});
 if(a=='save'){const l=document.createElement('a');l.href=url;l.download=name;document.body.appendChild(l);l.click();l.remove();return T('Unduhan dimulai')}
 if(a=='story'){let o;if(v)o={type:'video',fid:await bPut(b)};else o={type:'foto',d:await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})};close();SN={bg:BGS[0],priv:'all',pl:[],mus:-1,...o};return scomp()}
 const n=a=='reel'?window.rlNew:window.fdNew,p=a=='reel'?window.rlPick:window.fdPick;if(!n||!p)return T('Fitur unggah belum tersedia');close();await n();p({files:[file]})}
async function act(a){
 if(a=='x')return close();if(a=='pilih'){if(!window.nxPilihLagu)return T('Pemilih lagu belum tersedia');diam();return nxPilihLagu(s=>ambil(s))}if(a=='coba')return putar();if(a=='buang'){song=null;diam();return panel('lg')}if(a=='ok'){diam();return dock()}if(busy)return;
 if(['save','story','reel','post'].includes(a))return share(a);
 if(a=='again'){close();return open()}
 if(a=='shot'){if(rec||mode=='reel'&&(!still||song)&&!timer)return record();busy=1;for(let i=timer;i>0;i--){T(String(i));await new Promise(r=>setTimeout(r,1000))}busy=0;if(q('#s79'))mode=='reel'&&(!still||song)?record():shoot();return}
 if(rec)return;
 if(a=='flip'){still=null;face=face=='user'?'environment':'user';return cam()}
 if(a=='flash'){const t=stream?.getVideoTracks()[0];if(!t?.getCapabilities?.().torch)return T('Flash tidak didukung kamera ini');const on=!t.getSettings().torch;q('#s79 [data-a=flash]').classList.toggle('on',on);return t.applyConstraints({advanced:[{torch:on}]})}
 if(a=='time'){timer=timer==0?3:timer==3?10:0;const tb=q('#s79 [data-a=time]');tb.classList.toggle('on',!!timer);tb.querySelector('span').textContent=timer?timer+' dtk':'Timer';return T(timer?'Timer '+timer+' detik':'Timer mati')}
 if(a=='gal')return pilihFoto(d=>{const i=new Image();i.onload=()=>still=i;i.src=d});
 if(a=='add')return pilihFoto(d=>{const i=new Image();i.onload=()=>put({img:i});i.src=d});
 if(a=='addtx'){const t=q('#t79').value.trim();if(!t)return T('Tulis teksnya dulu');put({t,y:220,s:70,font:q('#f79').value,c:q('#c79').value,glow:q('#g79').checked});return dock()}
 panel(a)}
function open(){
 if(window.lock&&lock())return;close();q('#nxp')?.classList.remove('on');q('#sheet')?.classList.remove('on');
 mata=null;song=null;pick=0;S.f=0;S.ar=S.an='';items=[{ar:1,x:360,y:330,s:200}];const o=document.createElement('div');o.id='s79';o.setAttribute('data-noswipe','');
 const b=(a,i,n)=>`<button data-a="${a}" aria-label="${n}"><span>${n}</span><i>${ik(i)}</i></button>`;
 o.innerHTML=`<div class="st"><canvas width="720" height="1280"></canvas><button class="tutup rd" data-a="x" aria-label="Tutup">${ik('x')}</button><div class="rl79">${b('lg','music','Musik')}${b('tx','text','Teks')}${b('st','smile','Stiker')}${b('fx','filter','Filter')}${b('an','spark','Efek')}${b('flash','flash','Flash')}${b('time','time','Timer')}</div></div><div class="bt"></div>`;
 document.body.appendChild(o);cv=o.querySelector('canvas');g=cv.getContext('2d');dock();
 o.onclick=e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.a)return act(d.a);if(d.m){if(!rec){mode=d.m;dock()}return}
  
  if(d.c){pick=+d.c;const a=C[pick];S.f=a[1];S.fi=100;S.ar=a[2];S.an=a[3];o.querySelectorAll('.cd').forEach(b=>b.classList.toggle('on',b==t));return}
  if(d.s){put({t:d.s});return}
  if(d.k){S[d.k]=d.k=='f'?+d.v:d.v;panel(q('#s79 .bt').dataset.p)}};
 o.onchange=e=>{const f=e.target.id=='f79a'&&e.target.files[0];if(f)f.size>15e6?T('Audio maksimal 15 MB'):ambil(null,f)};
 o.oninput=e=>{if(e.target.id=='m79'){song.start=+e.target.value;return}const k=e.target.dataset.r;if(k)S[k]=k=='mc'?e.target.value:+e.target.value};
 const pt=e=>{const r=cv.getBoundingClientRect(),k=Math.max(r.width/720,r.height/1280);return[(e.clientX-r.left-(r.width-720*k)/2)/k,(e.clientY-r.top-(r.height-1280*k)/2)/k]};
 cv.onpointerdown=e=>{const[x,y]=pt(e);drag=[...items].reverse().find(i=>Math.hypot(i.x-x,i.y-y)<i.s*1.2&&(!i.ar||S.ar));drag&&cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(drag)[drag.x,drag.y]=pt(e)};cv.onpointerup=cv.onpointercancel=()=>drag=null;
 cv.onwheel=e=>{if(drag)drag.s*=e.deltaY<0?1.1:.9};
 // ketuk dua kali pada stiker/teks/AR: perbesar, lalu kembali kecil
 cv.ondblclick=e=>{const[x,y]=pt(e),i=items.find(i=>Math.hypot(i.x-x,i.y-y)<i.s*1.2);if(i)i.s=i.s>240?50:i.s*1.3};
 loop();cam()}
window.nxEfek=open;
// ---------- lagu di form "Reel baru": potong lagu sesuai durasi video/foto ----------
let asli=null,sibuk=0,isFoto=0,vdur=0,fdur=15,lagu=null,dari=0,sampai=0,dirty=0,coba=null,gbr='';
const rp=window.rlPick,MAKS=90;
const jam=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const batas=()=>{const m=/(\d+) detik/.exec(q('#rlcap')?.parentNode.querySelector('p.mu')?.textContent||'');return m?+m[1]:MAKS};
const henti=()=>{try{coba&&coba.stop()}catch(e){}coba=null;const b=q('#rlcoba');if(b)b.textContent='▶ Dengar potongan'};
const info=t=>{const i=q('#rls');if(i)i.textContent=t};
const panjang=()=>Math.max(1,Math.min(vdur||1,lagu?lagu.buf.duration:vdur));
function tampil(){const box=q('#rltrim');if(!box)return;
 q('#rlfd').hidden=!isFoto;q('#rlfdt').textContent='Durasi foto: '+fdur+' dtk';
 box.hidden=!lagu||!asli;if(box.hidden)return;
 const d=lagu.buf.duration,a=q('#rla'),b=q('#rlb2');a.max=Math.max(0,d-1);b.max=d;a.value=dari;b.value=sampai;
 q('#rlinfo').textContent='🎶 '+lagu.title+' · '+jam(dari)+' – '+jam(sampai)+' ('+Math.round(sampai-dari)+' dtk) · '+(isFoto?'foto ':'video ')+Math.round(vdur)+' dtk'+(sampai-dari<vdur-.5?' · potongan diulang sampai habis':'')}
// potongan tidak boleh lebih panjang dari video/foto
function atur(ubah){if(!lagu)return;const d=lagu.buf.duration,max=panjang();
 if(ubah=='a'){const len=Math.min(max,Math.max(1,sampai-dari));dari=Math.min(Math.max(0,+q('#rla').value),d-1);sampai=Math.min(d,dari+len)}
 else if(ubah=='b'){sampai=Math.max(1,Math.min(d,+q('#rlb2').value));if(sampai-dari<1)dari=sampai-1;if(sampai-dari>max)dari=sampai-max}
 else{dari=Math.min(dari,Math.max(0,d-max));sampai=dari+max}
 henti();dirty=1;tampil()}
async function rakit(){
 if(sibuk||!asli)return false;const go=q('#rlgo'),box=q('#rls');if(!go||!box)return false;
 henti();sibuk=1;go.disabled=true;let au,r,u=URL.createObjectURL(asli),ok=false;
 try{let media;
  if(isFoto){media=new Image();media.src=u;await media.decode()}
  else{media=document.createElement('video');media.muted=media.playsInline=true;media.src=u;await new Promise((y,n)=>{media.onloadeddata=y;media.onerror=n})}
  const w=media.videoWidth||media.naturalWidth,h=media.videoHeight||media.naturalHeight,k=Math.min(1,720/w,1280/h);
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.max(2,w*k&~1);c.height=Math.max(2,h*k&~1);
  const gambar=()=>x.drawImage(media,0,0,c.width,c.height);gambar();
  const out=c.captureStream(30);
  if(lagu){sac=sac||new AudioContext();await sac.resume();const dst=sac.createMediaStreamDestination();out.addTrack(dst.stream.getAudioTracks()[0]);
   au=sac.createBufferSource();au.buffer=lagu.buf;au.loop=true;au.loopStart=dari;au.loopEnd=sampai;au.connect(dst)}
  const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),bits=[];
  r=new MediaRecorder(out,{mimeType:type,videoBitsPerSecond:2500000});r.ondataavailable=e=>bits.push(e.data);
  const selesai=new Promise(y=>r.onstop=y);
  if(!isFoto)await media.play();r.start(500);au&&au.start(0,dari);const t0=performance.now();
  await new Promise(y=>{const f=()=>{const t=isFoto?(performance.now()-t0)/1000:media.currentTime;
    if(!box.isConnected||(isFoto?t>=fdur:media.ended||t>=vdur))return y();gambar();info('Menggabungkan… '+Math.floor(t)+'/'+Math.round(vdur)+' dtk. Jangan tutup layar.');requestAnimationFrame(f)};f()});
  r.stop();await selesai;out.getTracks().forEach(t=>t.stop());media.pause&&media.pause();
  if(box.isConnected){const b=new Blob(bits,{type:type.split(';')[0]}),pv=q('#rlpv');
   rp({files:[new File([b],type.includes('mp4')?'reel.mp4':'reel.webm',{type:b.type})]});
   await new Promise(y=>{pv.addEventListener('loadedmetadata',y,{once:true});setTimeout(y,5000)});
   q('#rlfoto').hidden=true;dirty=0;ok=true;info(lagu?'🎶 Potongan lagu terpasang. Putar pratinjau untuk cek.':'Foto siap dibagikan.')}
 }catch(e){info('Gagal menggabungkan. Coba file atau lagu lain.')}
 finally{try{au&&au.stop()}catch(e){}if(r&&r.state!='inactive')r.stop();URL.revokeObjectURL(u);sibuk=0;go.disabled=false}
 return ok}
window.rlPick=el=>{if(sibuk)return;const f=el.files[0];if(!f)return;
 asli=null;vdur=0;henti();const pv=q('#rlpv'),ft=q('#rlfoto');if(!pv||!ft)return rp(el);
 pv.pause();isFoto=/^image\//.test(f.type)?1:0;
 if(isFoto){if(f.size>15e6)return T('Foto maksimal 15 MB');asli=f;vdur=fdur;gbr&&URL.revokeObjectURL(gbr);ft.src=gbr=URL.createObjectURL(f);ft.hidden=false;pv.hidden=true;pv.removeAttribute('src');dirty=1;
  info(lagu?'':'Atur durasi foto, lalu pilih lagu (opsional).');lagu?atur():tampil();return}
 ft.hidden=true;asli=f;dirty=0;info('');
 pv.addEventListener('loadedmetadata',()=>{if(asli!==f)return;vdur=isFinite(pv.duration)?pv.duration:batas();if(vdur>batas()+.5){asli=null;tampil();return}lagu?atur():tampil()},{once:true});
 rp(el)};
async function unduhLagu(s){if(sibuk)return;if(!asli)return T('Pilih video atau foto dulu');const go=q('#rlgo');sibuk=1;go.disabled=true;henti();info('Mengambil lagu…');
 try{sac=sac||new AudioContext();await sac.resume();
  let data;if(s.file)data=await s.file.arrayBuffer();else{const d=s.url?{url:s.url}:await api('action=song&id='+encodeURIComponent(s.id)),res=await fetch(d.url);if(!res.ok)throw 0;data=await res.arrayBuffer()}
  const buf=await sac.decodeAudioData(data);if(!q('#rltrim'))return;
  lagu={buf,title:s.title};dari=0;info('Geser untuk memilih bagian lagu.');atur()}
 catch(e){info('Lagu gagal diambil. Coba lagu lain.')}
 finally{sibuk=0;go.disabled=false}}
const post=window.rlPost;window.rlPost=async()=>{if(sibuk)return;
 if(asli&&dirty&&(lagu||isFoto)&&!await rakit())return;return post()};
const rn=window.rlNew;window.rlNew=async()=>{asli=lagu=null;dirty=isFoto=vdur=0;fdur=15;henti();await rn();const cap=q('#rlcap');if(!cap||q('#rlpilih'))return;
 const inp=cap.parentNode.querySelector('input[type=file]');if(inp)inp.accept='video/*,image/*';
 const geser='type="range" step="1" style="width:100%;accent-color:var(--ac)"';
 cap.insertAdjacentHTML('beforebegin',`<img id="rlfoto" alt="Pratinjau foto" hidden style="width:100%;max-height:260px;object-fit:contain;border-radius:12px;background:#000"><label id="rlfd" hidden><span id="rlfdt"></span><input id="rlfdr" ${geser} min="3" max="${batas()}" value="15"></label><button type="button" class="btn g" id="rlpilih">🎶 Cari lagu</button><label class="btn g" style="display:block;text-align:center;cursor:pointer">📁 Lagu dari HP<input type="file" id="rlfile" accept="audio/*" hidden></label><div id="rltrim" hidden><div id="rlinfo" style="margin:6px 0"></div><label>Mulai<input id="rla" ${geser} min="0"></label><label>Selesai<input id="rlb2" ${geser} min="1"></label><button type="button" class="btn g" id="rlcoba">▶ Dengar potongan</button><button type="button" class="btn g" id="rlpasang">✔ Pasang potongan</button><button type="button" class="btn g" id="rlbuang">✕ Hapus lagu</button></div><div id="rls"></div>`);
 q('#rlfdr').oninput=e=>{fdur=+e.target.value;if(isFoto){vdur=fdur;dirty=1;lagu?atur():tampil()}};
 q('#rla').oninput=()=>atur('a');q('#rlb2').oninput=()=>atur('b');
 q('#rlpasang').onclick=rakit;
 q('#rlcoba').onclick=()=>{if(coba)return henti();if(!lagu)return;sac.resume();coba=sac.createBufferSource();coba.buffer=lagu.buf;coba.connect(sac.destination);
  const ini=coba;coba.onended=()=>{if(coba===ini)henti()};coba.start(0,dari,sampai-dari);q('#rlcoba').textContent='■ Berhenti';
  const cek=setInterval(()=>{if(coba!==ini)return clearInterval(cek);if(!q('#rlcoba')||!q('#sheet.on'))henti()},400)};
 q('#rlbuang').onclick=()=>{if(sibuk)return;henti();lagu=null;info('');if(isFoto){dirty=1;tampil()}else{dirty=0;tampil();rp({files:[asli]})}};
 q('#rlpilih').onclick=()=>{if(sibuk)return;if(!asli)return T('Pilih video atau foto dulu');if(!window.nxPilihLagu)return T('Pemilih lagu belum tersedia');henti();
  nxPilihLagu(s=>{if(q('#rls'))unduhLagu({id:s.id,title:bersih(s.t),url:s.j?'':s.url})})};
 q('#rlfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>15e6)return T('Audio maksimal 15 MB');unduhLagu({file:f,title:f.name.replace(/\.\w+$/,'').replace(/[<>&"]/g,'')})}};
const sn=window.snew;window.snew=()=>{sn();const b=q('#nxc-go');if(b){b.onclick=open;b.textContent='✨ Studio Story & Reel';b.style.cssText+=';position:static;display:block;width:100%;margin:14px 0;background:var(--ac)';q('#nxp .nxp-b')?.appendChild(b)}};
})();

// Privasi status (menu titik tiga) dan izin bagikan
(()=>{
const q=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=()=>{try{return{m:'all',pl:[],sh:0,...JSON.parse(localStorage.getItem('nx_sp'))}}catch(e){return{m:'all',pl:[],sh:0}}};
const set=o=>{try{localStorage.setItem('nx_sp',JSON.stringify({...get(),...o}))}catch(e){}};
const cf=()=>{try{return D().cf||[]}catch(e){return[]}};
const M=[['all','Kontak saya'],['except','Kontak saya, kecuali…'],['only','Hanya bagikan ke…'],['dekat','Teman dekat']];
function box(html){q('#sp79')?.remove();const d=document.createElement('div');d.id='sp79';
 d.style.cssText='position:absolute;inset:0;z-index:20;background:#0008;display:flex;align-items:flex-end';
 d.innerHTML=`<div style="width:100%;max-height:80%;overflow:auto;box-sizing:border-box;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));border-radius:22px 22px 0 0;background:var(--card,#181826);color:var(--tx,#fff)">${html}</div>`;
 d.onclick=e=>{if(e.target==d)d.remove()};q('#nxp').appendChild(d);return d}
const row=(a,n,on,t='radio')=>`<label style="display:flex;justify-content:space-between;gap:10px;padding:13px 0"><span>${n}</span><input type="${t}" name="p79" ${a} ${on?'checked':''} style="accent-color:var(--ac);width:20px;height:20px"></label>`;
function menu(){const p=get(),d=box('<b>Privasi status</b>'+M.map(([k,n])=>row(`data-m="${k}"`,n+(p.m==k&&k!='all'?` (${(k=='dekat'?cf():p.pl).length})`:''),p.m==k)).join('')+row('data-sh','Izinkan bagikan',p.sh,'checkbox'));
 d.onchange=e=>{const x=e.target;if(x.dataset.sh!=null)return set({sh:+x.checked});const m=x.dataset.m;if(m=='all'){set({m});return menu()}pilih(m)}}
function pilih(m){const sel=m=='dekat'?cf():get().m==m?get().pl:[];
 const d=box(`<b>${M.find(a=>a[0]==m)[1]}</b>`+(K.length?K.map(k=>row(`value="${esc(k)}"`,esc(k),sel.includes(k),'checkbox')).join(''):'<p>Belum ada kontak.</p>')+'<button style="width:100%;padding:14px;border:0;border-radius:14px;background:var(--ac);color:#fff;font-weight:700">Simpan</button>');
 d.querySelector('button').onclick=()=>{const pl=[...d.querySelectorAll('input:checked')].map(i=>i.value);if(m!='except'&&!pl.length)return T('Pilih minimal satu kontak');
  if(m=='dekat'){sv({cf:pl});set({m})}else set({m,pl});T('Privasi disimpan');menu()}}
const sn=window.snew;window.snew=()=>{sn();const h=q('#nxp.on .nxp-h');if(!h||q('#tt79'))return;const b=document.createElement('button');b.id='tt79';b.className='nxp-x';b.textContent='⋮';b.setAttribute('aria-label','Privasi status');b.style.marginLeft='auto';b.onclick=menu;h.appendChild(b)};
// terapkan privasi bawaan sekali per status; chip di layar kirim tetap bisa mengubahnya
const sc=window.scomp;window.scomp=()=>{if(SN&&!SN.p79){const p=get();SN.p79=1;SN.priv=p.m=='dekat'?'only':p.m;SN.pl=p.m=='dekat'?[...cf()]:p.m=='all'?[]:[...p.pl]}return sc()};
// tombol bagikan di status orang lain, hanya bila pemiliknya mengizinkan
const ss=window.sshow;window.sshow=()=>{ss();const s=SV&&SV.L[SV.i];if(!s||SV.who=='me'||!s.sh)return;
 const b=document.createElement('button');b.textContent='↗ Bagikan';b.style.cssText='position:absolute;right:14px;top:74px;z-index:9;border:0;border-radius:20px;padding:9px 14px;background:var(--ac);color:#fff';
 b.onclick=async()=>{try{const el=q('#story .sm');if(!el)return await navigator.share({text:q('#story .stx').textContent});
   const bl=await(await fetch(el.currentSrc||el.src)).blob(),f=new File([bl],'status.'+(bl.type.split('/')[1]||'jpg'),{type:bl.type});await navigator.share({files:[f]})}catch(e){if(e.name!='AbortError')T('Perangkat ini tidak mendukung berbagi')}};
 q('#story .sv')?.appendChild(b)};
})();

// Teman yang sudah diterima otomatis saling mengikuti
(()=>{let jalan=0;
async function sinkron(){const O=window.NXO,sb=O&&O.sb&&O.sb(),me=sb&&O.mine&&O.mine();if(!me||jalan)return;jalan=1;
 try{const{data,error}=await sb.from('friends').select('requester,addressee').eq('status','accepted').or(`requester.eq.${me.id},addressee.eq.${me.id}`);if(error)return;
  const kunci='nx_af_'+me.id;let done={};try{done=JSON.parse(localStorage.getItem(kunci))||{}}catch(e){}
  const teman=data.map(r=>r.requester==me.id?r.addressee:r.requester);
  for(const id of teman){if(done[id])continue;const r=await sb.from('follows').insert({following:id});
   if(!r.error){done[id]=1}else if(r.error.code=='23505')done[id]=2}
  // pertemanan dihapus: lepas ikuti yang dulu dibuat otomatis
  for(const id in done){if(teman.includes(id))continue;if(done[id]==1){const r=await sb.from('follows').delete().eq('follower',me.id).eq('following',id);if(r.error)continue}delete done[id]}
  try{localStorage.setItem(kunci,JSON.stringify(done))}catch(e){}
 }catch(e){}finally{jalan=0}}
setTimeout(sinkron,4000);setInterval(sinkron,45000);
})();

// Sembunyikan fitur yang hanya tersimpan di HP ini (Papan Bersama); datanya tidak dihapus
document.head.appendChild(document.createElement('style')).textContent='.bdbar,#mb,#sheet [onclick*="boardOpen"]{display:none!important}';
