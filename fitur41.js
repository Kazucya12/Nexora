// fitur41: perangkat tertaut lewat QR.
(()=>{
const sbc=()=>(window.NXO&&NXO.sb&&NXO.sb())||null;
const txt=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const api=async body=>{
 try{const r=await fetch((window.NX_API_BASE||'')+'/api/link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));return r.ok&&d.ok?d:{error:d.error||'Gagal menghubungi server',status:r.status}}
 catch(e){return{error:'Tidak bisa menghubungi server'}}
};
const open=id=>{const e=document.getElementById(id),s=document.getElementById('sheet');return !!(e&&s&&s.classList.contains('on'))};
const devLabel=()=>{const u=navigator.userAgent;return(/Edg/.test(u)?'Edge':/Firefox/.test(u)?'Firefox':/Chrome/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'Browser')+' di '+(/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iOS':/Windows/.test(u)?'Windows':/Mac/.test(u)?'macOS':/Linux/.test(u)?'Linux':'perangkat lain')};

// ---------- perangkat baru: tampilkan QR ----------
let run=0;
async function showQR(){
 const me=++run;
 sheet('<h3>Tautkan perangkat</h3><p class="mu" style="padding:0 16px">Di HP yang sudah masuk: Pengaturan › Keamanan akun › Perangkat tertaut › Pindai QR.</p><div class="center" style="flex:none"><div id="lkqr" class="qrb">Memuat…</div></div>');
 const s=await api({action:'start',name:devLabel()});
 const box=()=>document.getElementById('lkqr');
 if(!open('lkqr'))return;
 if(s.error){box().textContent=s.error;return}
 ldQR(()=>{const q=qrcode(0,'M');q.addData('nxlink:'+s.id);q.make();if(box())box().innerHTML='<img alt="Kode QR tautan" src="'+q.createDataURL(6,4)+'">'});
 const end=Date.now()+s.ttl;
 const tick=async()=>{
  if(me!==run||!open('lkqr'))return;
  if(Date.now()>end){box().innerHTML='<button class="btn" id="lkre">Buat kode baru</button>';document.getElementById('lkre').onclick=showQR;return}
  const r=await api({action:'poll',id:s.id,secret:s.secret});
  if(me!==run)return;
  if(r.access_token){sheetX();return window.nxMasuk(r)}
  if(r.status>=400){if(box())box().textContent=r.error;return}
  setTimeout(tick,2000);
 };
 setTimeout(tick,2000);
}
const login=document.getElementById('login');
const addBtn=()=>{
 const s=document.getElementById('s13');if(!s||!document.getElementById('f13')||document.getElementById('lkbtn')||!window.nxMasuk)return;
 const b=document.createElement('button');b.type='button';b.id='lkbtn';b.className='btn g';b.textContent='🔳 Tautkan dengan QR';b.onclick=showQR;s.after(b);
};
new MutationObserver(addBtn).observe(login,{childList:true,subtree:true});addBtn();

// ---------- HP yang sudah masuk: daftar, pindai, setujui ----------
async function page(){
 if(lock())return;const sb=sbc();if(!sb)return T('Server belum terhubung');
 hal2('Perangkat tertaut','<button class="row" id="lkscan"><span class="ico">📷</span><span class="m"><b>Tautkan perangkat</b><span class="mu">Pindai QR di perangkat baru</span></span>›</button><div class="sec">Sesi aktif</div><div id="lklist"><p class="mu" style="padding:16px">Memuat…</p></div>');
 document.getElementById('lkscan').onclick=scan;
 const{data,error}=await sb.rpc('my_sessions'),l=document.getElementById('lklist');if(!l)return;
 if(error){l.innerHTML='<p class="mu" style="padding:16px">Gagal memuat. Sudah menjalankan perangkat-tertaut.sql?</p>';return}
 l.innerHTML=data.map(x=>`<div class="row" style="cursor:default"><span class="ico">${x.current?'📱':'💻'}</span><span class="m"><b>${txt(x.name||(/Android|iPhone|Windows|Mac|Linux/.test(x.agent||'')?String(x.agent).slice(0,40):'Masuk dengan password'))}</b><span class="mu">${x.current?'Perangkat ini':'Sejak '+new Date(x.created_at).toLocaleString('id-ID')}</span></span>${x.current?'':`<button class="chip" data-id="${txt(x.id)}">Keluarkan</button>`}</div>`).join('');
 l.querySelectorAll('[data-id]').forEach(b=>b.onclick=async()=>{b.disabled=true;const{error}=await sb.rpc('revoke_session',{sid:b.dataset.id});if(error){b.disabled=false;return T('Gagal mengeluarkan perangkat')}T('Perangkat dikeluarkan');page()});
}
const ldJS=()=>new Promise((ok,no)=>{if(window.jsQR)return ok();const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function scan(){
 let st;
 try{await ldJS()}catch(e){return T('Pemindai gagal dimuat, cek internet')}
 try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch(e){return T('Kamera tidak bisa dipakai')}
 sheet('<h3>Pindai QR</h3><video id="lkv" playsinline autoplay muted style="width:100%;border-radius:14px;max-height:50vh"></video>');
 const v=document.getElementById('lkv'),c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});v.srcObject=st;
 const stop=()=>st.getTracks().forEach(t=>t.stop());
 const frame=()=>{
  if(!open('lkv'))return stop();
  if(v.videoWidth){const k=Math.min(1,800/v.videoWidth);c.width=v.videoWidth*k|0;c.height=v.videoHeight*k|0;g.drawImage(v,0,0,c.width,c.height);
   const q=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height),m=q&&/^nxlink:([a-f0-9]{32})$/.exec(q.data);
   if(m){stop();sheetX();return confirmLink(m[1])}}
  setTimeout(frame,200);
 };
 frame();
}
const token=async()=>{const sb=sbc();if(!sb)return'';const{data}=await sb.auth.getSession();return data.session?data.session.access_token:''};
async function confirmLink(id){
 const r=await api({action:'info',id,token:await token()});if(r.error)return T(r.error);
 sheet(`<h3>Tautkan perangkat ini?</h3><p class="mu" style="padding:0 16px"><b>${txt(r.name)}</b><br>Perangkat itu akan bisa masuk ke akunmu. Setujui hanya kalau kamu sendiri yang membuka QR-nya.</p><div class="pad" style="gap:8px"><button class="btn" id="lkok">Tautkan</button><button class="btn g" onclick="sheetX()">Batal</button></div>`);
 document.getElementById('lkok').onclick=async e=>{e.target.disabled=true;const a=await api({action:'approve',id,token:await token()});sheetX();T(a.error||'Perangkat ditautkan');if(!a.error)setTimeout(page,4000)};
}
window.lkPage=page;
const sub0=window.sub;window.sub=k=>k=='dev'?page():sub0(k);

// perangkat yang dikeluarkan otomatis logout
setInterval(async()=>{
 const sb=sbc();if(!sb||guest||!navigator.onLine)return;
 try{const{data,error}=await sb.rpc('session_alive');if(!error&&data===false){T('Perangkat ini sudah dikeluarkan');keluar()}}catch(e){}
},20000);
// keluar biasa hanya menghapus sesi perangkat ini
const out0=window.keluar;
window.keluar=async(...a)=>{const sb=sbc();if(sb&&!guest){try{await Promise.race([sb.auth.signOut({scope:'local'}),new Promise(r=>setTimeout(r,3000))])}catch(e){}}return out0(...a)};
})();
