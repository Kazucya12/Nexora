// NEXORA fitur81: Together (nonton bareng) dengan kode otomatis, sandi, daftar penonton, layar penuh
(()=>{
const q=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const YT=u=>(u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/))([\w-]{11})/)||[])[1];
let ch,sb,me,yt='',ytT=0,diam=0,iv,vol=100;
const st=document.createElement('style');
st.textContent=`#tg81{padding:12px}#tg81 .fld,#tg81 .btn,#tg81 select{width:100%;box-sizing:border-box;margin:5px 0}#tg81 label{display:flex;gap:10px;align-items:center;margin:8px 0}#tg81 input[type=range]{flex:1;accent-color:var(--ac)}
#ly81{position:relative;background:#000;aspect-ratio:16/9;border-radius:12px;overflow:hidden}#ly81 video,#ly81 iframe{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:var(--fit,contain)}
#ly81.penuh{position:fixed;inset:0;z-index:99999;aspect-ratio:auto;border-radius:0}#ly81:fullscreen{aspect-ratio:auto;border-radius:0}#ly81 .fs{position:absolute;right:8px;top:8px;z-index:2;border:0;border-radius:10px;background:#0009;color:#fff;padding:8px 11px}`;
document.head.appendChild(st);
const kirim=(event,payload={})=>ch&&ch.send({type:'broadcast',event,payload});
const yc=(func,args=[])=>q('#ly81 iframe')?.contentWindow.postMessage(JSON.stringify({event:'command',func,args}),'https://www.youtube.com');
addEventListener('message',e=>{if(e.origin!='https://www.youtube.com')return;try{const t=JSON.parse(e.data).info?.currentTime;if(t!=null)ytT=t}catch(x){}});
const suara=()=>{const v=q('#ly81 video');if(v)v.volume=vol/100;yc('unMute');yc('setVolume',[vol])};
function keluar(){clearInterval(iv);if(ch){sb.removeChannel(ch);ch=null}yt='';ytT=0}
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].slice(0,12).map(b=>b.toString(16).padStart(2,'0')).join('');

window.tg48=()=>{const O=window.NXO;sb=O&&O.sb&&O.sb();me=sb&&O.mine();if(!me)return T('Masuk dengan akun dulu');keluar();
 hal2('Together',`<div id="tg81"><h4>Buat ruang</h4><input class="fld" id="bp" type="password" placeholder="Sandi (kosongkan kalau tidak dikunci)"><button class="btn" id="bb">Buat ruang dengan kode acak</button>
 <h4>Gabung ruang</h4><input class="fld" id="gk" maxlength="6" placeholder="Kode ruang"><input class="fld" id="gp" type="password" placeholder="Sandi (jika dikunci)"><button class="btn g" id="gb">Gabung</button></div>`);
 q('#bb').onclick=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',k=[...crypto.getRandomValues(new Uint8Array(6))].map(n=>A[n%32]).join('');masuk(k,q('#bp').value,1)};
 q('#gb').onclick=()=>{const k=q('#gk').value.trim().toUpperCase();if(k.length!=6)return T('Kode harus 6 karakter');masuk(k,q('#gp').value,0)}};

async function masuk(kode,sandi,host){const box=q('#tg81');box.innerHTML='<p>Menghubungkan…</p>';
 const nama=(await sb.from('profiles').select('username').eq('id',me.id).maybeSingle()).data?.username||'pengguna';
 // sandi ikut menentukan nama kanal: sandi salah tidak akan bertemu ruangnya
 const c=ch=sb.channel('together-'+await hash(kode+'|'+sandi),{config:{presence:{key:me.id}}});
 const ev=(n,f)=>c.on('broadcast',{event:n},m=>ch==c&&q('#ly81')&&f(m.payload));
 ev('media',p=>{pasang(p);});
 ev('minta',()=>{if(host)kirim('media',keadaan())});
 c.on('presence',{event:'sync'},daftar);
 c.subscribe(async s=>{if(s!='SUBSCRIBED'||ch!=c)return;await c.track({nama,host});
  if(host)return ruang(kode,sandi,host);
  setTimeout(()=>{if(ch!=c)return;if(Object.values(c.presenceState()).some(a=>a[0].host)){ruang(kode,sandi,host);kirim('minta')}else{T('Kode atau sandi salah, atau pembuat ruang sudah keluar');tg48()}},3000)})}

function daftar(){const el=q('#pn81');if(!el||!ch)return;const L=Object.entries(ch.presenceState());
 el.innerHTML=`<h4>👥 Sedang nonton (${L.length})</h4>`+L.map(([id,a])=>`<p>${a[0].host?'👑':'🟢'} @${esc(a[0].nama)}${id==me.id?' (kamu)':''}</p>`).join('')}
function keadaan(){const v=q('#ly81 video');return yt?{id:yt,t:ytT}:v&&v.src?{u:v.src,t:v.currentTime,p:v.paused}:{}}
function pasang(p){const L=q('#ly81');if(!L)return;const v=L.querySelector('video');
 if(p.id){if(!/^[\w-]{11}$/.test(p.id))return;if(yt!=p.id){yt=p.id;ytT=0;v.pause();v.removeAttribute('src');v.style.display='none';L.querySelector('iframe')?.remove();
   const f=document.createElement('iframe');f.allow='autoplay;encrypted-media;fullscreen';f.title='YouTube';f.src=`https://www.youtube.com/embed/${p.id}?enablejsapi=1&playsinline=1&fs=0&start=${p.t|0}`;
   f.onload=()=>{f.contentWindow.postMessage('{"event":"listening"}','https://www.youtube.com');setTimeout(suara,800)};L.prepend(f)}
  else if(p.f){if(Math.abs(ytT-p.t)>2)yc('seekTo',[p.t,true]);yc(p.f)}}
 else if(p.u&&/^https:\/\//.test(p.u)){yt='';L.querySelector('iframe')?.remove();v.style.display='';diam=Date.now()+900;if(v.src!=p.u)v.src=p.u;if(Math.abs(v.currentTime-p.t)>1)v.currentTime=p.t;p.p?v.pause():v.play().catch(()=>T('Ketuk putar pada video'))}}

function ruang(kode,sandi,host){const box=q('#tg81');if(!box)return keluar();
 box.innerHTML=`<p>Kode ruang <b style="font-size:24px;letter-spacing:3px">${kode}</b> ${sandi?'🔒':'🔓'}</p><button class="btn g" id="bg">Bagikan kode</button>
 <div id="ly81"><video controls playsinline controlslist="nofullscreen"></video><button class="fs" aria-label="Layar penuh">⛶</button></div>
 <label>🔊 <input type="range" id="vl" max="100" value="${vol}"><b id="vn">${vol}%</b></label>
 <select id="ft" class="fld"><option value="contain">Tampilan: pas layar</option><option value="cover">Tampilan: penuh (dipotong)</option><option value="fill">Tampilan: regang</option></select><p class="mu" id="rs"></p>
 <input class="fld" id="tu" placeholder="Tautan YouTube, .mp4 atau .mp3"><button class="btn" id="pt">Putar untuk semua</button>
 <div style="display:flex;gap:8px"><button class="btn g" data-f="playVideo">▶ Putar bareng</button><button class="btn g" data-f="pauseVideo">❚❚ Jeda bareng</button></div>
 <div id="pn81"></div><button class="btn g" id="kl">Keluar ruang</button>`;
 const L=q('#ly81'),v=L.querySelector('video');daftar();v.volume=vol/100;
 v.onloadedmetadata=()=>q('#rs').textContent=v.videoWidth?`Resolusi video: ${v.videoWidth}×${v.videoHeight}`:'';
 ['play','pause','seeked'].forEach(e=>v.addEventListener(e,()=>{if(Date.now()>diam&&!yt)kirim('media',keadaan())}));
 q('#bg').onclick=async()=>{const text=`Nonton bareng di ChatHub! Buka Together, kode: ${kode}${sandi?' (tanya sandinya ke saya)':''}`;try{await navigator.share({text})}catch(e){try{await navigator.clipboard.writeText(text);T('Kode disalin')}catch(x){}}};
 L.querySelector('.fs').onclick=async()=>{if(document.fullscreenElement)return document.exitFullscreen();if(L.classList.contains('penuh'))return L.classList.remove('penuh');
  try{await L.requestFullscreen();screen.orientation?.lock?.('landscape').catch(()=>{})}catch(e){L.classList.add('penuh')}};
 q('#vl').oninput=e=>{vol=+e.target.value;q('#vn').textContent=vol+'%';suara()};
 q('#ft').onchange=e=>L.style.setProperty('--fit',e.target.value);
 q('#pt').onclick=()=>{const u=q('#tu').value.trim(),id=YT(u);if(!id&&!/^https:\/\//.test(u))return T('Tautan harus https');const p=id?{id,t:0}:{u,t:0,p:true};pasang(p);kirim('media',p)};
 box.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const f=b.dataset.f;if(yt){yc(f);kirim('media',{id:yt,t:ytT,f})}else if(v.src)f=='playVideo'?v.play():v.pause()});
 q('#kl').onclick=()=>tg48();
 clearInterval(iv);iv=setInterval(()=>{if(!q('#ly81'))keluar()},2000)}
})();
