// NEXORA fitur84: Live lewat LiveKit, koin berkala, dan gift. Butuh live.sql + live2.sql di Supabase dan env LIVEKIT_* di Vercel.
(()=>{
const q=s=>document.querySelector(s);
const G=[['mawar','🌹',5],['hati','❤️',10],['cokelat','🍫',20],['pesta','🎉',50],['roket','🚀',100],['mahkota','👑',300],['naga','🐉',500]];
const SB=()=>window.NXO&&NXO.sb&&NXO.sb(),ME=()=>window.NXO&&NXO.mine&&NXO.mine();
const rpc=async(f,a)=>{const{data,error}=await SB().rpc(f,a);if(error)throw error;return data};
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
#kn84{position:fixed;left:10px;top:calc(env(safe-area-inset-top,0px) + 104px);z-index:10002;background:#f5b301;color:#231a00;box-shadow:0 0 18px #f5b301}
.bar84{position:absolute;left:10px;top:100%;display:flex;align-items:center;gap:8px}
.bar84>*{height:32px;box-sizing:border-box;display:flex;align-items:center;padding:0 12px;border-radius:99px;background:#0007;color:#fff;font-size:13px;font-weight:700;white-space:nowrap}
#rl .rlh .lv84b{width:auto;height:40px;padding:0 4px;border:0;border-radius:0;background:none;font:inherit;font-size:16px;font-weight:800;color:#fff;text-shadow:0 1px 3px #000a}
#rl .tab56{left:96px;right:52px;gap:12px}#rl .tab56 button{font-size:15px}
.bar84>button{border:0}
#mk84{position:fixed;inset:0;z-index:10003;background:#0008;display:flex;align-items:flex-end;justify-content:center}
#mk84 .pn{width:100%;max-width:480px;max-height:75%;overflow:auto;background:#161b22;color:#fff;border-radius:24px 24px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
#mk84 button{border:0;border-radius:99px;padding:9px 14px;background:#ffffff1f;color:#fff;font:inherit;font-weight:700}
#mk84 button.on{background:#f5b301;color:#231a00}#mk84 button:disabled{opacity:.45}
#mk84 .hd,#mk84 .tb,#mk84 .ms{display:flex;align-items:center;gap:8px}#mk84 .hd b{flex:1;font-size:22px}
#mk84 .tb{margin:12px 0;overflow-x:auto}#mk84 .tb button{flex:none}
#mk84 .ms{justify-content:space-between;background:#ffffff12;border-radius:16px;padding:12px;margin-bottom:8px}#mk84 small{display:block;opacity:.7;font-weight:400;font-size:12px}
#mk84 .gr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#mk84 .gr button{border-radius:16px;font-size:30px}#mk84 p{font-size:13px;opacity:.75}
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

// ---------- menu koin: misi + gift ----------
const KAT=[['Semua',0,1e9],['Murah',0,20],['Seru',21,100],['Mewah',101,1e9]];
function menu(){q('#mk84')?.remove();const o=el('div');o.id='mk84';o.setAttribute('data-noswipe','');
 const pn=el('div','pn'),hd=el('div','hd'),tb=el('div','tb'),isi=el('div');let tab='misi',kat=0,jam=0;
 const tutupMenu=()=>{clearInterval(jam);o.remove()};o.onclick=e=>{if(e.target===o)tutupMenu()};
 hd.append(el('b','koin84','🪙 '+koin),tombol('✕',tutupMenu));
 const bt=[['misi','🎯 Misi'],['gift','🎁 Gift']].map(x=>{const b=tombol(x[1],()=>{tab=x[0];gambar()});b.dataset.k=x[0];return b});tb.append(...bt);
 function misi(){const sisa=Math.ceil((siapPada-Date.now())/1000),siap=siapPada&&sisa<=0;
  const r=el('div','ms'),t=el('div','','Koin berkala');t.appendChild(el('small','',!siapPada?'Memuat…':siap?'Siap diambil':'Tersedia lagi dalam '+Math.floor(sisa/60)+':'+String(sisa%60).padStart(2,'0')));
  const b=tombol('Ambil',async()=>{b.disabled=true;await klaim();gambar()},siap?'on':'');b.disabled=!siap;r.append(t,b);isi.replaceChildren(r)}
 function gift(){const k=el('div','tb'),gr=el('div','gr'),nonton=L&&!L.h;
  KAT.forEach((c,n)=>k.appendChild(tombol(c[0],()=>{kat=n;gambar()},n==kat?'on':'')));
  G.filter(g=>g[2]>=KAT[kat][1]&&g[2]<=KAT[kat][2]).forEach(g=>{const b=tombol(g[1],async()=>{if(!nonton)return T('Gift dikirim saat menonton Live');await hadiah(g,b)});b.append(el('small','',g[0]),el('small','','🪙 '+g[2]));gr.appendChild(b)});
  isi.replaceChildren(k,gr);
  if(!nonton){isi.appendChild(el('p','','Gift dikirim saat kamu menonton Live orang lain.'));if(!L)isi.appendChild(tombol('Lihat yang sedang live',()=>{tutupMenu();daftar()}))}}
 function gambar(){bt.forEach(b=>b.className=b.dataset.k==tab?'on':'');tab=='misi'?misi():gift()}
 pn.append(hd,tb,isi);o.appendChild(pn);document.body.appendChild(o);gambar();
 jam=setInterval(()=>{if(!o.isConnected)return clearInterval(jam);if(tab=='misi')misi()},1000);dompet().then(gambar)}

// ---------- tombol di kepala Reels ----------
const ro=window.rlOpen;if(ro)window.rlOpen=function(){const r=ro.apply(this,arguments);const h=q('#rl .rlh');
 if(h&&!h.querySelector('.bar84')){const w=el('div','bar84'),k=tombol('🪙 '+koin,menu,'koin84'),b=tombol('Live',daftar,'lv84b');w.append(k);h.firstElementChild.after(b);h.appendChild(w);dompet()}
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
 const v=el('video');v.autoplay=v.playsInline=true;v.muted=true;if(host)v.style.transform='scaleX(-1)';
 const at=el('div','at'),st=el('b','',judul);at.append(tombol(host?'■ Akhiri':'✕ Keluar',()=>tutup()),st,tombol('🪙 '+koin,menu,'koin84'));
 const cm=el('div','cm'),bw=el('div','bw'),i=el('input');i.placeholder='Tulis komentar…';i.maxLength=150;
 const kirim=()=>{const t=i.value.trim();if(!t||!L)return;i.value='';pesan(nama,t);siar('chat',{n:nama,t})};
 i.onkeydown=e=>{if(e.key=='Enter')kirim()};bw.append(i,tombol('➤',kirim));
 o.append(v,at,cm);
 if(!host){const gf=el('div','gf');G.forEach(g=>{const b=tombol(g[1],()=>hadiah(g,b));b.appendChild(el('small','','🪙 '+g[2]));gf.appendChild(b)});o.appendChild(gf);}
 o.appendChild(bw);document.body.appendChild(o);return{o,v,st,cm}}
function pesan(n,t){const c=q('#lv84 .cm');if(!c)return;const d=el('div');d.append(el('b','','@'+String(n).slice(0,30)+' '),String(t).slice(0,150));c.appendChild(d);while(c.children.length>50)c.firstChild.remove();c.scrollTop=c.scrollHeight}
const siar=(event,payload)=>L&&L.ch.send({type:'broadcast',event,payload});
function efek(p){const g=G.find(a=>a[0]==p.g);if(!g)return;terbang(g[1],'@'+String(p.n).slice(0,30)+' mengirim '+g[0]);pesan(p.n,'mengirim '+g[1])}
async function hadiah(g,b){if(!L)return;if(koin<g[2])return T('Koin belum cukup');b.disabled=true;
 try{const d=await rpc('send_gift',{p_host:L.host,p_gift:g[0]});koin=d.coins;tampilKoin();const p={g:g[0],n:nama};efek(p);siar('gift',p)}
 catch(e){T('Gift gagal dikirim')}finally{b.disabled=false}}
// library LiveKit baru dimuat saat Live dipakai, supaya aplikasi tetap ringan dibuka
let lkJanji;
const muatLK=()=>window.LivekitClient?Promise.resolve():lkJanji||(lkJanji=new Promise((ok,no)=>{const x=el('script');x.src='livekit.js';x.onload=ok;x.onerror=()=>{lkJanji=0;x.remove();no(Error('Gagal memuat Live, cek koneksi'))};document.head.appendChild(x)}));
async function tiket(host){const{data}=await SB().auth.getSession();
 const r=await fetch((window.NX_API_BASE||'')+'/api/turn',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({live:'join',host,token:data&&data.session&&data.session.access_token})});
 const d=await r.json().catch(()=>({}));if(!d.ok)throw Error(d.error||'Server Live tidak menjawab');return d}
async function siapkan(host,sebagaiHost,judul){
 const s=L={host,h:sebagaiHost,id:ME().id,timer:[]};Object.assign(s,layar(judul,sebagaiHost));
 const{data}=await SB().from('profiles').select('username').eq('id',s.id).maybeSingle();nama=data&&data.username||'pengguna';
 if(L!==s)return;
 // komentar dan gift tetap lewat Supabase; LiveKit hanya membawa video dan suara
 s.ch=SB().channel('live:'+host,{config:{broadcast:{self:false}}});
 const on=(e,f)=>s.ch.on('broadcast',{event:e},m=>{if(L===s)f(m.payload)});
 on('chat',p=>pesan(p.n,p.t));
 on('gift',p=>{efek(p);if(s.h)setTimeout(dompet,800)});
 return{s,on,sambung:()=>new Promise(ok=>s.ch.subscribe(st=>{if(st=='SUBSCRIBED')ok()}))}}
// buat ruang LiveKit; mengembalikan null kalau pengguna sudah keluar selagi menunggu
async function ruang(s,opsi){await muatLK();const t=await tiket(s.host);if(L!==s)return null;
 const K=window.LivekitClient,r=s.room=new K.Room({adaptiveStream:true,dynacast:true,...opsi});
 r.on(K.RoomEvent.Disconnected,()=>{if(L===s){T('Live terputus');tutup()}});
 return{K,r,sambung:async()=>{await r.connect(t.url,t.token);if(L===s)return true;r.disconnect();return false}}}
const gagalLive=(s,e)=>{if(L!==s)return;T(e&&e.message||'Live gagal');tutup()};

async function mulai(){if(L)return;
 try{await muatLK()}catch(e){return T(e.message)}
 let trek;
 try{trek=await window.LivekitClient.createLocalTracks({audio:true,video:{facingMode:'user',resolution:window.LivekitClient.VideoPresets.h540.resolution}})}catch(e){return T('Izinkan kamera dan mikrofon dulu')}
 const stop=()=>trek.forEach(t=>t.stop());
 if(L)return stop();
 try{await rpc('live_beat')}catch(e){stop();return T('Live belum siap. Jalankan live.sql di Supabase.')}
 const x=await siapkan(ME().id,true,'🔴 LIVE · menyambung…');if(!x)return stop();
 const{s,sambung}=x;s.trek=trek;trek.find(t=>t.kind=='video')?.attach(s.v);s.v.muted=true;
 try{const R=await ruang(s);if(!R)return;const{K,r}=R;
  const hitung=()=>{if(L!==s)return;const n=r.remoteParticipants.size;s.st.textContent='🔴 LIVE · '+n+' penonton';siar('count',{n})};
  r.on(K.RoomEvent.ParticipantConnected,hitung).on(K.RoomEvent.ParticipantDisconnected,hitung);
  await sambung();if(!await R.sambung())return;
  for(const t of trek){await r.localParticipant.publishTrack(t);if(L!==s)return}
  hitung();s.timer.push(setInterval(()=>{rpc('live_beat').catch(()=>{});hitung()},15000))
 }catch(e){gagalLive(s,e)}}

async function tonton(host,user){if(L)return;const x=await siapkan(host,false,'@'+user);if(!x)return;const{s,on,sambung}=x;
 on('count',p=>s.st.textContent='@'+user+' · '+p.n+' penonton');
 on('end',()=>{T('Live sudah berakhir');tutup()});
 try{const R=await ruang(s);if(!R)return;const{K,r}=R;let ada=false;
  r.on(K.RoomEvent.TrackSubscribed,t=>{if(L!==s)return;ada=true;
   if(t.kind=='video'){t.attach(s.v);s.v.play().catch(()=>{})}else s.o.appendChild(t.attach())});
  r.on(K.RoomEvent.AudioPlaybackStatusChanged,()=>{if(L===s&&!r.canPlaybackAudio)T('Ketuk video untuk menyalakan suara')});
  r.on(K.RoomEvent.ParticipantDisconnected,p=>{if(L===s&&p.identity==host){T('Live sudah berakhir');tutup()}});
  s.v.onclick=()=>{r.startAudio().catch(()=>{});s.v.play().catch(()=>{})};
  await sambung();if(!await R.sambung())return;
  s.timer.push(setTimeout(()=>{if(L===s&&!ada){T('Host tidak menjawab');tutup()}},15000))
 }catch(e){gagalLive(s,e)}}

async function tutup(){const s=L;if(!s)return;L=null;
 if(s.ch){try{await s.ch.send({type:'broadcast',event:s.h?'end':'bye',payload:{from:s.id}})}catch(e){}SB().removeChannel(s.ch)}
 s.timer.forEach(t=>{clearInterval(t);clearTimeout(t)});s.trek?.forEach(t=>t.stop());s.room?.disconnect();s.o.remove();q('#kn84')?.remove();
 if(s.h)rpc('live_stop').catch(()=>{})}
addEventListener('pagehide',tutup);
})();
