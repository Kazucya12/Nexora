// fitur83: polling baru (chat, grup, saluran) + editor foto/video sebelum kirim + sekali lihat
(()=>{
const q=s=>document.querySelector(s),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const css=document.createElement('style');css.textContent=`.p3{min-width:230px;text-align:left}.p3 b{display:block;margin:4px 0}.p3 small{display:block;opacity:.7}
.p3 button,.pf3 button,#ed button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.p3 .o{display:block;width:100%;padding:7px 0;text-align:left}.p3 .o span{display:flex;justify-content:space-between;gap:8px}
.p3 .br,.pf3 .br{display:block;height:7px;border-radius:9px;background:#8884;overflow:hidden;margin-top:4px}.br i{display:block;height:100%;background:var(--ac)}
.p3 .dt{border:1px solid var(--ac);border-radius:20px;padding:5px 12px;margin-top:6px}
.pf3{display:grid;gap:9px;padding:0 16px 16px}.pf3 .fld{width:100%;box-sizing:border-box}.pf3 .btn{background:var(--ac);color:#fff}
#ed{position:fixed;inset:0;z-index:9999;background:#000;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}
#ed .bar{display:flex;gap:8px;padding:10px;align-items:center;justify-content:center}#ed .bar button,#ed .bar input[type=color]{min-width:42px;height:42px;border-radius:30px;background:#1b2028;border:0}
#ed .bar .on{background:var(--ac)}#ed .mid{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}#ed canvas,#ed video{max-width:100%;max-height:100%;touch-action:none}
#ed input.cp{flex:1;min-width:0;background:#1b2028;color:#fff;border:0;border-radius:24px;padding:13px 16px;font:inherit}`;document.head.appendChild(css);

// ===== polling =====
const tamat=p=>p.cl||(p.end&&Date.now()>p.end);
const sisa=p=>{if(tamat(p))return'Selesai';if(!p.end)return'Tanpa batas waktu';const m=Math.ceil((p.end-Date.now())/6e4);return'Berakhir dalam '+(m>=1440?Math.ceil(m/1440)+' hari':m>=60?Math.ceil(m/60)+' jam':m+' menit')};
// opsi: [{t,n,on}], total = jumlah pemilih
const bars=(o,tot,done,act)=>{const max=Math.max(...o.map(x=>x.n));return o.map((x,i)=>{const pc=tot?Math.round(x.n/tot*100):0;return`<button class="o" ${act(i)}><span><span>${done&&max&&x.n==max?'👑':x.on?'✅':done?'':'◯'} ${h(x.t)}</span><span>${x.n} suara <b style="display:inline">${pc}%</b></span></span><span class="br"><i style="width:${pc}%"></i></span></button>`}).join('')};
const win=o=>{const max=Math.max(...o.map(x=>x.n));return max?'<b>🏆 Pemenang: '+o.filter(x=>x.n==max).map(x=>h(x.t)).join(' & ')+' 🎉</b>':''};
const data=p=>({o:p.o.map(o=>({t:o.t,n:o.v.length,on:o.v.includes('me')})),tot:new Set(p.o.flatMap(o=>o.v)).size});
const card=m=>{const p=m.poll,d=data(p),e=tamat(p);return`<div class="poll p3"><small>📊 Polling${e?' · Selesai':''}</small><b>${h(p.q)}</b><small>${p.mc?'Boleh pilih lebih dari satu':'Pilih salah satu'}</small>${bars(d.o,d.tot,e,i=>`onclick="event.stopPropagation();pv('${m.id}',${i})"`)}${e?win(d.o):''}<small>🕒 ${sisa(p)}</small><button class="dt" onclick="event.stopPropagation();pwho('${m.id}')">Lihat detail ›</button></div>`};
const b0=window.bub,PH='§P3§';window.bub=m=>m&&m.poll&&!m.del&&!m.sys?b0({...m,poll:0,x:PH}).replace(PH,()=>card(m)):b0(m);
const up=id=>{const m=fm(id),e=q('#m'+id+' .poll');if(m&&e)e.outerHTML=card(m)};
const pv0=window.pv;window.pv=(id,i)=>{const m=fm(id);if(!m||!m.poll)return;if(tamat(m.poll))return T('Polling sudah selesai');pv0(id,i);up(id);if(m.poll.o[i].v.includes('me'))T('✅ Pilihanmu berhasil dicatat!')};
const pc0=window.pClose;window.pClose=id=>{pc0(id);up(id)};
window.pwho=id=>{const m=fm(id);if(!m||!m.poll)return;const p=m.poll,d=data(p);sheet(`<h3>Detail polling</h3><div class="pf3 p3"><b>${h(p.q)}</b><small>Dibuat oleh ${m.me?'Kamu':h(m.gn||cur)} · ${h(m.t)}</small>${p.o.map((o,i)=>bars([d.o[i]],d.tot,0,()=>'')+`<small>${o.v.map(x=>x=='me'?'Kamu':h(x)).join(', ')||'Belum ada suara'}</small>`).join('')}<small>🕒 ${sisa(p)}${p.end?' · '+new Date(p.end).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):''}</small>${tamat(p)?win(d.o):m.me?`<button class="btn" onclick="pClose('${id}')">Akhiri polling</button>`:''}</div>`)};
let kirimPoll;
const form=(multi,done)=>{kirimPoll=done;sheet(`<h3>Buat polling</h3><div class="pf3"><textarea class="fld" id="pq" maxlength="120" placeholder="Contoh: Game apa yang kamu suka?"></textarea><div id="po3" class="pf3" style="padding:0">${[1,2].map(n=>`<input class="fld" maxlength="60" placeholder="Opsi ${n}">`).join('')}</div><button onclick="nxOpsi()">＋ Tambah pilihan</button><label>Durasi <select class="fld" id="pd"><option value="1">1 jam</option><option value="24" selected>1 hari</option><option value="72">3 hari</option><option value="168">7 hari</option><option value="0">Tanpa batas</option></select></label>${multi?'<label><input type="checkbox" id="pmc"> Izinkan memilih lebih dari satu</label>':''}<button class="btn" onclick="pollOk()">➤ Kirim polling</button></div>`)};
window.nxOpsi=()=>{const b=q('#po3');if(b.children.length<6)b.insertAdjacentHTML('beforeend',`<input class="fld" maxlength="60" placeholder="Opsi ${b.children.length+1}">`);else T('Maksimal 6 pilihan')};
window.pollOk=()=>{const t=q('#pq').value.trim(),o=[...new Set([...q('#po3').children].map(i=>i.value.trim()).filter(Boolean))];if(!t||o.length<2)return T('Isi pertanyaan dan minimal 2 pilihan');const j=+q('#pd').value,mc=q('#pmc')?.checked?1:0;sheetX();kirimPoll({q:t,o,mc,end:j?Date.now()+j*36e5:0})};
window.pollNew=()=>{const n=cur;form(1,p=>tambah(n,{id:rid(),poll:{...p,o:p.o.map(t=>({t,v:[]})),sim:(window.NXO&&NXO.ids()||{})[n]?0:1}},'📊 '+h(p.q)))};

// ===== polling saluran (suara di tabel space_votes) =====
let sp;const so=window.spOpen;window.spOpen=(id,t)=>{sp=id;return so(id,t)};
const sb=()=>NXO.sb(),me=()=>NXO.mine().id;
async function gambar(el,P){const{data:V,error}=await sb().from('space_votes').select('user_id,picks').eq('poll',P.k);
 if(error){el.innerHTML='Polling belum aktif: jalankan saluran-polling.sql di Supabase.';return}
 const mine=V.find(v=>v.user_id==me())?.picks||[],o=P.o.map((t,i)=>({t:String(t),n:V.filter(v=>v.picks.includes(i)).length,on:mine.includes(i)})),e=tamat(P);
 el.innerHTML=`<small>📊 Polling</small><b>${h(P.q)}</b>${bars(o,V.length,e,i=>`data-i="${i}"`)}${e?win(o):''}<small>🕒 ${sisa(P)} · ${V.length} pemilih</small>`;
 el.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{if(e)return T('Polling sudah selesai');const{error}=await sb().from('space_votes').upsert({poll:P.k,user_id:me(),picks:[+b.dataset.i]});if(error)return T('Suara gagal dikirim');T('✅ Pilihanmu berhasil dicatat!');gambar(el,P)})}
new MutationObserver(()=>{const k=q('#km82');if(!k)return;const tx=k.querySelector('#px');
 if(tx&&!k.querySelector('#pb3')){const b=document.createElement('button');b.id='pb3';b.className='pri';b.textContent='📊 Buat polling';tx.before(b);const id=sp;b.onclick=()=>{form(0,async p=>{const{error}=await sb().from('space_posts').insert({space_id:id,sender:me(),body:'⟦poll:'+JSON.stringify({...p,k:crypto.randomUUID()})+'⟧'});if(error)return T('Polling gagal dikirim');spOpen(id)});q('#sheet').style.zIndex=9990}}
 k.querySelectorAll('.row8 p').forEach(el=>{const x=el.textContent.match(/^⟦poll:(.*)⟧$/s);if(!x)return;try{const P=JSON.parse(x[1]);const d=document.createElement('div');d.className='p3';d.textContent='Memuat polling…';el.replaceWith(d);gambar(d,P)}catch(e){}})
}).observe(document.body,{childList:true,subtree:true});

// ===== editor sebelum kirim =====
const pilih=(acc,f)=>{const i=document.createElement('input');i.type='file';i.accept=acc;i.onchange=()=>i.files[0]&&f(i.files[0]);i.click()};
function editor(file,vid){const n=cur,url=URL.createObjectURL(file),d=document.createElement('div');let once=0,hd=0,mode='',teks='',fil=0;
 const F=['none','grayscale(1)','sepia(.7)','saturate(1.7)','brightness(1.25)','contrast(1.35)'];
 d.id='ed';d.setAttribute('data-noswipe','');d.innerHTML=`<div class="bar"><button data-a="x" aria-label="Tutup">✕</button><button data-a="dl" aria-label="Unduh">⬇</button>${vid?'':'<button data-a="hd">HD</button><button data-a="rot" aria-label="Putar">⟳</button><button data-a="stk" aria-label="Stiker">😊</button><button data-a="txt">Aa</button><button data-a="pen" aria-label="Gambar">✏️</button><button data-a="fil" aria-label="Filter">✨</button><input type="color" value="#ff3355" aria-label="Warna">'}</div><div class="mid">${vid?`<video src="${url}" controls playsinline></video>`:'<canvas></canvas>'}</div><div class="bar"><input class="cp" placeholder="Tambah keterangan…"></div><div class="bar"><span style="flex:1">${h(n)}</span><button data-a="one" aria-label="Sekali lihat" aria-pressed="false" style="border-radius:50%">①</button><button data-a="go" class="on" aria-label="Kirim">➤</button></div>`;
 document.body.appendChild(d);
 const c=d.querySelector('canvas'),g=c&&c.getContext('2d'),tutup=()=>{d.remove();URL.revokeObjectURL(url)},warna=()=>d.querySelector('[type=color]').value;
 if(c){const im=new Image();im.onload=()=>{const s=Math.min(1,1600/Math.max(im.width,im.height));c.width=im.width*s;c.height=im.height*s;g.drawImage(im,0,0,c.width,c.height)};im.onerror=()=>{tutup();T('Foto tidak bisa dibuka')};im.src=url;
  const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};let turun=0;
  c.onpointerdown=e=>{const[x,y]=pos(e);if(mode=='put'){g.font=`bold ${c.width/12}px sans-serif`;g.textAlign='center';g.fillStyle=warna();g.fillText(teks,x,y);mode=''}else if(mode=='pen'){turun=1;c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(x,y)}};
  c.onpointermove=e=>{if(!turun)return;g.strokeStyle=warna();g.lineWidth=c.width/90;g.lineCap='round';g.lineTo(...pos(e));g.stroke()};c.onpointerup=c.onpointercancel=()=>turun=0}
 d.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a=='x')tutup();
  if(a=='one'){once^=1;b.classList.toggle('on',!!once);b.setAttribute('aria-pressed',!!once);T(once?'Sekali lihat aktif':'Sekali lihat tidak aktif')}
  if(a=='hd'){hd^=1;b.classList.toggle('on',!!hd)}
  if(a=='pen'){mode=mode=='pen'?'':'pen';b.classList.toggle('on',mode=='pen')}
  if(a=='rot'){const t=document.createElement('canvas');t.width=c.height;t.height=c.width;const x=t.getContext('2d');x.translate(t.width,0);x.rotate(Math.PI/2);x.drawImage(c,0,0);c.width=t.width;c.height=t.height;g.drawImage(t,0,0)}
  if(a=='fil'){fil=(fil+1)%F.length;c.style.filter=F[fil]}
  if(a=='txt'||a=='stk'){const i=d.querySelector('.cp');if(a=='stk'){const E=['😂','😍','🔥','🎉','👍','😎'];teks=E[(E.indexOf(teks)+1)%E.length]}else{teks=i.value.trim();if(!teks){i.focus();return T('Tulis teks di kolom bawah, lalu tekan Aa lagi')}i.value=''}mode='put';T('Ketuk foto untuk menaruh '+teks)}
  if(a=='dl'){const l=document.createElement('a');l.download=vid?file.name:'foto.jpg';l.href=vid?url:c.toDataURL('image/jpeg',.9);l.click()}
  if(a=='go'){const cap=d.querySelector('.cp').value.trim(),o=once?{once:1}:{};b.disabled=true;
   if(vid){const fid=await bPut(file);tambah(n,{id:rid(),vid:fid,fm:{name:file.name.replace(/[^\w. -]/g,'_'),size:file.size},...o},once?'👁️ Video sekali lihat':'🎬 Video')}
   else{const s=Math.min(1,(hd?1600:800)/Math.max(c.width,c.height)),t=document.createElement('canvas');t.width=c.width*s;t.height=c.height*s;const x=t.getContext('2d');x.filter=F[fil];x.drawImage(c,0,0,t.width,t.height);tambah(n,{id:rid(),img:t.toDataURL('image/jpeg',hd?.82:.7),...o},once?'👁️ Foto sekali lihat':'📷 Foto')}
   if(cap)tambah(n,{id:rid(),x:h(cap)},h(cap));tutup()}}}
const fp0=window.fpick;window.fpick=k=>{if(k!='foto'&&k!='vid')return fp0(k);pilih(k=='vid'?'video/*':'image/*',f=>{if(f.size>100e6)return T('Ukuran file maksimal 100 MB');editor(f,k=='vid')})};

// video sekali lihat
const vo=window.vOnce,vc=window.vClose;
window.vOnce=async id=>{const m=fm(id);if(!m||!m.vid)return vo(id);if(m.me)return T('Video sekali lihat terkirim');const b=await bGet(m.vid);if(!b)return T('Video tidak tersedia');const d=document.createElement('div');d.id='ed';d.innerHTML=`<div class="bar"><button>✕ Tutup</button></div><div class="mid"><video src="${URL.createObjectURL(b)}" autoplay controls playsinline controlslist="nodownload"></video></div>`;document.body.appendChild(d);d.querySelector('button').onclick=()=>{URL.revokeObjectURL(d.querySelector('video').src);d.remove();bDel(m.vid);delete m.vid;m.vu=1;save();draw()}};
// cadangan: di 1:1 isi pesan (body) sampai utuh tetapi data tambahannya hilang, jadi data itu ikut dititipkan di body
const X=window.NXE,SEP='\u2063';
if(X){const seal=X.seal,open=X.open;
 X.seal=async(row,peer,blob)=>{const k=row.kind,m=row.meta||{},media=['img','stk','once','video','file'].includes(k);
  if(!media&&!(k=='text'&&(m.poll||m.pv||m.pc||m.gv||m.gm)))return seal(row,peer,blob);
  const b0=row.body,d={...m};delete d.e2;if(['img','stk','once'].includes(k))d.k=k;
  row.body=(b0||'')+SEP+JSON.stringify(d);const r=await seal(row,peer,blob);
  if(!r)row.body=b0;else if(k!='text')row.body=null;return r};
 X.open=async(rows,id)=>{await open(rows,id);for(const r of rows||[]){if(!r||r.kind=='text')continue;const i=r&&typeof r.body=='string'?r.body.indexOf(SEP+'{'):-1;if(i<0||!r.meta||!r.meta.e2)continue;
  try{r.meta={...r.meta,...JSON.parse(r.body.slice(i+1))};r.body=r.body.slice(0,i)}catch(e){}}}}
// pengaman kedua: bongkar data titipan yang masih tampil sebagai teks, lewat jalur mana pun pesan itu masuk
const un=t=>String(t).replace(/&quot;|&#34;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
function bongkar(){let ubah=0;for(const n in M){for(const m of [...M[n]]){if(!m||typeof m.x!='string')continue;
 const x=m.x.match(/^(📊|🗳️?)[\s\S]*?(\{(?:&quot;|&#34;|")(?:poll|pv|pc|i|o|qt|rid|qm)(?:&quot;|&#34;|")[\s\S]*\})$/);if(!x)continue;let d;try{d=JSON.parse(un(x[2]))}catch(e){continue}
 const P=d.poll;
 if(P&&Array.isArray(P.o)){m.poll={q:String(P.q),o:P.o.map(t=>({t:String(t),v:[]})),mc:P.mc?1:0,end:+P.end||0,sim:0};delete m.x;ubah=1}
 else if(d.pv||d.pc){const ref=String(d.pv||d.pc),saya=!!m.me,id=(d.o?saya:!saya)?ref:'r'+ref,t=M[n].find(y=>y.id==id&&y.poll);if(!t)continue;
  if(d.pc)t.poll.cl=1;else{const siapa=saya?'me':n,pilih=[].concat(d.i??[]).map(Number);t.poll.o.forEach((o,i)=>{o.v=o.v.filter(v=>v!=siapa);if(pilih.includes(i))o.v.push(siapa)})}
  M[n].splice(M[n].indexOf(m),1);ubah=1}}}
 if(ubah)save();return ubah}
const dr=window.draw;window.draw=(...a)=>{try{bongkar()}catch(e){console.warn(e)}return dr(...a)};
setTimeout(()=>{try{if(bongkar()&&cur)draw()}catch(e){}},1500);
// layar Info ala WhatsApp: terakhir dilihat di bawah nama, tombol Video & Cari, lalu Media
const gaya=document.createElement('style');gaya.textContent=`#sub .row.ls83{justify-content:center;padding:0;min-height:0;background:none;border:0}.ls83 .ico,.ls83 b{display:none}.ls83 .m{flex:none;text-align:center}
.ak83{display:flex;gap:12px;width:100%;box-sizing:border-box;padding:14px 16px 4px}.ak83 button{flex:1;padding:12px;border-radius:16px;border:1px solid #8884;background:none;color:inherit;font:inherit;cursor:pointer}`;document.head.appendChild(gaya);
const i0=window.info11;window.info11=(...a)=>{const hasil=i0(...a),n=cur,b=q('#sub .body');if(!b)return hasil;const head=b.firstElementChild;
 const baris=j=>[...b.querySelectorAll('.row')].find(r=>r.querySelector('b')?.textContent.trim()==j);
 ['Folder','Balas cepat','Ringkas obrolan'].forEach(j=>baris(j)?.remove());
 const ls=q('#ls67')?.closest('.row');if(ls){ls.classList.add('ls83');head.after(ls)}
 const ak=document.createElement('div');ak.className='ak83';ak.innerHTML='<button>📞<br>Panggilan</button><button>📹<br>Video</button><button>🔍<br>Cari</button>';(ls||head).after(ak);
 const[su,v,c]=ak.children;su.onclick=()=>call(n,'audio');v.onclick=()=>call(n,'video');c.onclick=()=>{q('#sub button')?.click();setTimeout(qOpen,350)};
 const media=baris('Media, tautan & dokumen');if(media)ak.after(media);
 return hasil};
// tampilan polos: tanpa cahaya neon dan gradasi
const polos=document.createElement('style');polos.textContent=`*,*::before,*::after{box-shadow:none!important;text-shadow:none!important}svg,.ico{filter:none!important}.ls83 .mu::before{content:'Terakhir dilihat '}`;document.head.appendChild(polos);
function datar(rules){for(const r of rules){if(r.cssRules&&!r.style){datar(r.cssRules);continue}if(!r.style)continue;
 const g=r.style.getPropertyValue('background')||r.style.getPropertyValue('background-image');if(!/gradient\(/.test(g))continue;
 if(/radial-gradient/.test(g)){r.style.setProperty('background-image','none',r.style.getPropertyPriority('background-image'));continue}
 const w=g.match(/var\(--[\w-]+\)|#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/i);if(!w||/transparent|url\(/.test(g))continue;
 const klip=r.style.getPropertyValue('-webkit-background-clip');r.style.setProperty('background',w[0],r.style.getPropertyPriority('background')||r.style.getPropertyPriority('background-image'));
 if(klip)r.style.setProperty('-webkit-background-clip',klip)}}
const rata=()=>{for(const s of document.styleSheets){try{datar(s.cssRules)}catch(e){}}};rata();addEventListener('load',rata);setTimeout(rata,2000);
})();
