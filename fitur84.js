// NEXORA fitur84: Live sederhana (WebRTC), koin berkala, dan gift. Butuh live.sql dijalankan di Supabase.
(()=>{
const q=s=>document.querySelector(s),MAKS=6;
const G=[['mawar','🌹',5],['hati','❤️',10],['cokelat','🍫',20],['pesta','🎉',50],['roket','🚀',100],['mahkota','👑',300],['naga','🐉',500]];
const SB=()=>window.NXO&&NXO.sb&&NXO.sb(),ME=()=>window.NXO&&NXO.mine&&NXO.mine();
const rpc=async(f,a)=>{const{data,error}=await SB().rpc(f,a);if(error)throw error;return data};
const ICE=()=>window.NX_ICE||[{urls:'stun:stun.l.google.com:19302'}];
let koin=0,siapPada=0,L=null,nama='';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const tombol=(x,fn,c)=>{const b=el('button',c,x);b.type='button';b.onclick=fn;return b};
document.head.appendChild(el('style')).textContent=`
#lv84,#ls84{position:fixed;inset:0;z-index:10001;background:#000;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px);box-sizing:border-box}
#lv84 button,#ls84 button,#kn84{border:0;border-radius:99px;padding:10px 14px;background:#ffffff26;color:#fff;font:inherit;font-weight:700}
#lv84 video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#lv84 .at,#lv84 .bw,#lv84 .cm,#lv84 .gf{position:relative;z-index:1}
#lv84 .at{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:10px}
#lv84 .cm{margin-top:auto;max-height:32%;overflow:auto;padding:0 12px;text-shadow:0 1px 3px #000;font-size:14px}#lv84 .cm div{margin:5px 0}
#lv84 .bw{display:flex;gap:8px;padding:10px}#lv84 .bw input{flex:1;min-width:0;border:0;border-radius:99px;padding:10px 14px;background:#ffffff26;color:#fff}
#lv84 .gf{display:flex;gap:8px;overflow-x:auto;padding:4px 10px}#lv84 .gf button{flex:none;font-size:22px;border-radius:16px}#lv84 .gf small{display:block;font-size:11px}
#ls84{padding-left:16px;padding-right:16px;gap:10px;overflow:auto}#ls84 h3{margin:14px 0 0}
#kn84{position:fixed;right:12px;top:45%;z-index:10002;background:#f5b301;color:#231a00;box-shadow:0 0 18px #f5b301}
.fly84{position:fixed;left:0;right:0;bottom:30%;z-index:10003;text-align:center;font-size:64px;pointer-events:none;animation:fly84 2.4s ease-out forwards;color:#fff;text-shadow:0 2px 8px #000}.fly84 small{display:block;font-size:14px;font-weight:700}
@keyframes fly84{0%{transform:translateY(60px) scale(.3);opacity:0}20%{transform:translateY(0) scale(1.3);opacity:1}100%{transform:translateY(-220px);opacity:0}}`;
const tampilKoin=()=>document.querySelectorAll('.koin84').forEach(e=>e.textContent='🪙 '+koin);
function terbang(e,t){const d=el('div','fly84',e);d.appendChild(el('small','',t));document.body.appendChild(d);setTimeout(()=>d.remove(),2500)}

// ---------- koin: muncul berkala saat menonton Reels / Live ----------
async function dompet(){if(!SB()||!ME())return;try{const d=await rpc('wallet_get');koin=d.coins;siapPada=Date.now()+d.wait*1000;tampilKoin()}catch(e){}}
async function klaim(){const b=q('#kn84');if(b)b.remove();try{const d=await rpc('claim_coin');koin=d.coins;siapPada=Date.now()+d.wait*1000;tampilKoin();if(d.got)terbang('🪙','+'+d.got+' koin')}catch(e){T('Koin gagal diambil')}}
setInterval(()=>{const buka=(q('#rl')||q('#lv84'))&&!document.hidden,b=q('#kn84');
 if(!buka)return b&&b.remove();
 if(!b&&siapPada&&Date.now()>=siapPada){const k=tombol('🪙 Ambil koin',klaim);k.id='kn84';document.body.appendChild(k)}},3000);

// ---------- tombol di kepala Reels ----------
const ro=window.rlOpen;if(ro)window.rlOpen=function(){const r=ro.apply(this,arguments);const h=q('#rl .rlh');
 if(h&&!h.querySelector('.lv84b')){const m=h.querySelector('#rlm'),k=el('span','koin84','🪙 '+koin),b=tombol('🔴 Live',daftar,'rlb lv84b');k.style.cssText='font-size:13px;font-weight:700;margin-right:6px';b.style.cssText='width:auto;padding:0 10px;font-size:13px';h.insertBefore(k,m);h.insertBefore(b,m);dompet()}
 return r};

// ---------- daftar live ----------
async function daftar(){if(!SB()||!ME())return T('Masuk dengan akun dulu');q('#ls84')?.remove();
 document.querySelectorAll('#rlf video').forEach(v=>v.pause());
 const o=el('div');o.id='ls84';o.setAttribute('data-noswipe','');o.append(tombol('✕ Tutup',()=>o.remove()),el('h3','','Sedang live'));
 const box=el('div','','Memuat…');o.append(box,tombol('🔴 Mulai live saya',()=>{o.remove();mulai()}));document.body.appendChild(o);
 try{const d=await rpc('live_list');box.textContent=d.length?'':'Belum ada yang live.';
  d.filter(x=>x.host!=ME().id).forEach(x=>{const b=tombol('▶ @'+x.username,()=>{o.remove();tonton(x.host,x.username)});b.style.cssText='display:block;width:100%;margin:8px 0;text-align:left';box.appendChild(b)})}
 catch(e){box.textContent='Gagal memuat. Pastikan live.sql sudah dijalankan di Supabase.'}}

// ---------- layar live ----------
function layar(judul,host){const o=el('div');o.id='lv84';o.setAttribute('data-noswipe','');
 const v=el('video');v.autoplay=v.playsInline=true;v.muted=host;if(host)v.style.transform='scaleX(-1)';
 const at=el('div','at'),st=el('b','',judul);at.append(tombol(host?'■ Akhiri':'✕ Keluar',()=>tutup()),st,el('span','koin84','🪙 '+koin));
 const cm=el('div','cm'),bw=el('div','bw'),i=el('input');i.placeholder='Tulis komentar…';i.maxLength=150;
 const kirim=()=>{const t=i.value.trim();if(!t||!L)return;i.value='';pesan(nama,t);siar('chat',{n:nama,t})};
 i.onkeydown=e=>{if(e.key=='Enter')kirim()};bw.append(i,tombol('➤',kirim));
 o.append(v,at,cm);
 if(!host){const gf=el('div','gf');G.forEach(g=>{const b=tombol(g[1],()=>hadiah(g,b));b.appendChild(el('small','','🪙 '+g[2]));gf.appendChild(b)});o.appendChild(gf);
  v.onclick=()=>{v.muted=false;v.play()}}
 o.appendChild(bw);document.body.appendChild(o);return{o,v,st,cm}}
function pesan(n,t){const c=q('#lv84 .cm');if(!c)return;const d=el('div');d.append(el('b','','@'+String(n).slice(0,30)+' '),String(t).slice(0,150));c.appendChild(d);while(c.children.length>50)c.firstChild.remove();c.scrollTop=c.scrollHeight}
const siar=(event,payload)=>L&&L.ch.send({type:'broadcast',event,payload});
function efek(p){const g=G.find(a=>a[0]==p.g);if(!g)return;terbang(g[1],'@'+String(p.n).slice(0,30)+' mengirim '+g[0]);pesan(p.n,'mengirim '+g[1])}
async function hadiah(g,b){if(!L)return;if(koin<g[2])return T('Koin belum cukup');b.disabled=true;
 try{const d=await rpc('send_gift',{p_host:L.host,p_gift:g[0]});koin=d.coins;tampilKoin();const p={g:g[0],n:nama};efek(p);siar('gift',p)}
 catch(e){T('Gift gagal dikirim')}finally{b.disabled=false}}
async function siapkan(host,sebagaiHost,judul){
 const s=L={host,h:sebagaiHost,id:ME().id,pc:{},antre:{},timer:[]};Object.assign(s,layar(judul,sebagaiHost));
 const{data}=await SB().from('profiles').select('username').eq('id',s.id).maybeSingle();nama=data&&data.username||'pengguna';
 if(L!==s)return;
 s.ch=SB().channel('live:'+host,{config:{broadcast:{self:false}}});
 const on=(e,f)=>s.ch.on('broadcast',{event:e},m=>{if(L===s)f(m.payload)});
 on('chat',p=>pesan(p.n,p.t));
 on('gift',p=>{efek(p);if(s.h)setTimeout(dompet,800)});
 on('ice',p=>{if(p.to!=s.id)return;const c=s.pc[p.from];if(c&&c.remoteDescription)c.addIceCandidate(p.c).catch(()=>{});else(s.antre[p.from]=s.antre[p.from]||[]).push(p.c)});
 return{s,on,sambung:()=>new Promise(ok=>s.ch.subscribe(st=>{if(st=='SUBSCRIBED')ok()}))}}
function buatPC(s,lawan){const c=s.pc[lawan]=new RTCPeerConnection({iceServers:ICE()});c.onicecandidate=e=>e.candidate&&L===s&&siar('ice',{from:s.id,to:lawan,c:e.candidate.toJSON()});return c}
async function isiAntre(s,id){for(const c of s.antre[id]||[])await s.pc[id].addIceCandidate(c).catch(()=>{});delete s.antre[id]}
const jumlah=s=>{const n=Object.keys(s.pc).length;s.st.textContent='🔴 LIVE · '+n+' penonton';siar('count',{n})};
const lepas=(s,id)=>{s.pc[id]?.close();delete s.pc[id];jumlah(s)};

async function mulai(){if(L)return;let media;
 try{media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true})}catch(e){return T('Izinkan kamera dan mikrofon dulu')}
 try{await rpc('live_beat')}catch(e){media.getTracks().forEach(t=>t.stop());return T('Live belum siap. Jalankan live.sql di Supabase.')}
 const x=await siapkan(ME().id,true,'🔴 LIVE · 0 penonton');if(!x){media.getTracks().forEach(t=>t.stop());return}
 const{s,on,sambung}=x;s.media=media;s.v.srcObject=media;
 on('join',async p=>{if(s.pc[p.from])lepas(s,p.from);if(Object.keys(s.pc).length>=MAKS)return siar('penuh',{to:p.from});
  const c=buatPC(s,p.from);media.getTracks().forEach(t=>c.addTrack(t,media));
  c.onconnectionstatechange=()=>{if(s.pc[p.from]===c&&['failed','closed'].includes(c.connectionState))lepas(s,p.from)};
  await c.setLocalDescription(await c.createOffer());siar('offer',{to:p.from,sdp:c.localDescription.toJSON()});jumlah(s)});
 on('answer',async p=>{const c=s.pc[p.from];if(!c)return;await c.setRemoteDescription(p.sdp);isiAntre(s,p.from)});
 on('bye',p=>lepas(s,p.from));
 await sambung();s.timer.push(setInterval(()=>rpc('live_beat').catch(()=>{}),15000))}

async function tonton(host,user){if(L)return;const x=await siapkan(host,false,'@'+user);if(!x)return;const{s,on,sambung}=x;let dapat=0,coba=0;
 on('offer',async p=>{if(p.to!=s.id||dapat)return;dapat=1;const c=buatPC(s,host);c.ontrack=e=>{s.v.srcObject=e.streams[0];s.v.play().catch(()=>{s.v.muted=true;s.v.play();T('Ketuk video untuk menyalakan suara')})};
  c.onconnectionstatechange=()=>{if(c.connectionState=='failed'){T('Koneksi ke live gagal');tutup()}};
  await c.setRemoteDescription(p.sdp);await c.setLocalDescription(await c.createAnswer());siar('answer',{from:s.id,sdp:c.localDescription.toJSON()});isiAntre(s,host)});
 on('count',p=>s.st.textContent='@'+user+' · '+p.n+' penonton');
 on('penuh',p=>{if(p.to==s.id){T('Live sudah penuh');tutup()}});
 on('end',()=>{T('Live sudah berakhir');tutup()});
 await sambung();
 const gabung=()=>{if(L!==s||dapat)return;if(++coba>5){T('Host tidak menjawab');return tutup()}siar('join',{from:s.id});s.timer.push(setTimeout(gabung,3000))};gabung()}

async function tutup(){const s=L;if(!s)return;
 if(s.ch){try{await siar(s.h?'end':'bye',{from:s.id})}catch(e){}SB().removeChannel(s.ch)}
 L=null;s.timer.forEach(t=>{clearInterval(t);clearTimeout(t)});Object.values(s.pc).forEach(c=>c.close());s.media?.getTracks().forEach(t=>t.stop());s.o.remove();q('#kn84')?.remove();
 if(s.h)rpc('live_stop').catch(()=>{})}
addEventListener('pagehide',tutup);
})();
