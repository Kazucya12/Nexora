const X=()=>guest?{}:baca(dkey()+':x',{});
const setX=o=>{if(!guest&&uid&&!tulis(dkey()+':x',{...X(),...o}))T('Penyimpanan penuh')};
save=()=>{if(!guest&&uid&&!tulis(dkey(),{C,M,K}))T('Penyimpanan penuh, data tidak tersimpan')};
function pilihFoto(cb){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const g=new Image(),u=URL.createObjectURL(i.files[0]);g.onload=()=>{const s=Math.min(1,800/Math.max(g.width,g.height)),c=document.createElement('canvas');c.width=g.width*s;c.height=g.height*s;c.getContext('2d').drawImage(g,0,0,c.width,c.height);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',.7))};g.onerror=()=>T('Foto tidak bisa dibuka');g.src=u};i.click()}
function tambah(n,m,label){if(!M[n])return;M[n].push({me:1,t:now(),...m});const c=C.find(x=>x.n==n);if(c){c.m=label;c.t=now()}save();if(cur==n)draw();list()}

// Chat: foto, voice note, reaksi
draw=()=>{const e=$('#ms');if(!e)return;e.innerHTML=M[cur].map((m,i)=>`<div class="b ${m.me?'me':''}" onclick="reaksi(event,${i})">${m.img?`<img src="${m.img}" alt="Foto" style="display:block;max-width:220px;width:100%;border-radius:12px">`:''}${m.vn?`<audio controls src="${m.vn}" style="max-width:220px"></audio>`:''}${m.x||''}<small>${m.re||''} ${m.t}${m.me?' ✓':''}</small></div>`).join('')||'<p class="mu" style="margin:auto">Belum ada pesan 👋</p>';e.scrollTop=e.scrollHeight};
function reaksi(ev,i){if(ev.target.tagName=='AUDIO')return;const R=['','❤️','👍','😂','😮'],m=M[cur][i];m.re=R[(R.indexOf(m.re||'')+1)%R.length];const e=$('#ms'),y=e.scrollTop;save();draw();e.scrollTop=y}
let rec=null;
async function rekam(b){if(rec){rec.stop();return}const n=cur,u=uid;try{const s=await navigator.mediaDevices.getUserMedia({audio:true}),r=new MediaRecorder(s),d=[];rec=r;r.ondataavailable=e=>d.push(e.data);r.onstop=()=>{rec=null;b.textContent='🎤';s.getTracks().forEach(t=>t.stop());const f=new FileReader();f.onload=()=>{if(uid===u)tambah(n,{vn:f.result},'🎤 Pesan suara')};f.readAsDataURL(new Blob(d,{type:r.mimeType}))};r.start();b.textContent='⏹️';T('Merekam… ketuk ⏹️ untuk kirim')}catch(e){T('Mikrofon tidak bisa dipakai')}}
const buka0=openChat;openChat=n=>{buka0(n);const a=$('#chat [aria-label=Lampiran]');a.onclick=()=>{const c=cur;pilihFoto(d=>tambah(c,{img:d},'📷 Foto'))};const v=document.createElement('button');v.className='ib';v.textContent=rec?'⏹️':'🎤';v.setAttribute('aria-label','Pesan suara');v.onclick=()=>rekam(v);$('#chat .inp .send').before(v)};
const keluar0=keluar;keluar=()=>{if(rec)rec.stop();keluar0()};

// Story 24 jam
story=()=>{if(lock())return;const st=X().st,ada=st&&Date.now()-st.w<864e5,s=$('#story');s.classList.add('on');s.innerHTML=`<div class="top" style="color:#fff"><b style="flex:1">Story Kamu</b><button class="ib" aria-label="Tutup" onclick="$('#story').classList.remove('on')">✕</button></div><div class="center" style="color:#fff;min-height:0">${ada?`<img src="${st.d}" alt="Story" style="max-width:100%;max-height:65%">`:'<p>Belum ada story</p>'}<button class="btn" onclick="pilihFoto(d=>{setX({st:{d,w:Date.now()}});story()})">Unggah Foto</button></div>`};

// Profil, grup, pengaturan chat, tema
function pasangFoto(){const f=X().foto;if(f)document.querySelectorAll('.stories .av,#p3 .card .av').forEach(a=>{a.style.background=`url(${f}) center/cover`;a.textContent=''})}
const render0=render;render=()=>{render0();const b=$('#p3 .card .btn');b.onclick=()=>{if(!lock())sub('edit')};$('#p3 .body').insertAdjacentHTML('beforeend',`<button class="row" onclick="sub('obr')"><span class="ico">🗂️</span><span class="m"><b>Chat</b><span class="mu">Cadangan · Riwayat</span></span>›</button>`);pasangFoto()};
function simpanProfil(){const n=bersih($('#en').value);if(!n)return T('Nama wajib diisi');const A=baca(AK,{});A[uid].name=me=n;A[uid].bio=bio=bersih($('#eb').value);tulis(AK,A);render();$('#sub').classList.remove('on')}
function buatGrup(){const n=bersih($('#gn').value),g=[...document.querySelectorAll('.ag:checked')].map(e=>e.value);if(!n||!g.length)return T('Isi nama dan pilih anggota');if(C.some(c=>c.n==n))return T('Nama sudah dipakai');C.unshift({n,g,m:'Grup dibuat',t:now()});M[n]=[];save();list();$('#sub').classList.remove('on');openChat(n)}
function cadang(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({C,M,K})],{type:'application/json'}));a.download='nexora-cadangan.json';a.click()}
function hapusRiwayat(b){if(!b.dataset.c){b.dataset.c=1;b.textContent='Ketuk lagi untuk menghapus';return}for(const n in M)M[n]=[];C.forEach(c=>{c.m='Belum ada pesan';c.t=''});save();closeChat();T('Riwayat dihapus')}
function tema(o){const t={...baca('nexora_tema',{}),...o};tulis('nexora_tema',t);const r=document.documentElement;r.dataset.theme=t.t=='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t.t||'dark';if(t.ac)r.style.setProperty('--ac',t.ac);if(t.wp)r.style.setProperty('--wp',t.wp)}
tema();
const sub0=sub;sub=k=>{const s=$('#sub'),hal=(t,b)=>{s.classList.add('on');s.innerHTML=`<div class="top"><button class="ib" aria-label="Kembali" onclick="$('#sub').classList.remove('on')">←</button><h3>${t}</h3></div><div class="body"><div class="pad">${b}</div></div>`};
 if(k=='edit')return hal('Edit Profil',`<button class="btn g" onclick="pilihFoto(d=>{setX({foto:d});render()})">📷 Ganti Foto</button><input class="fld" id="en" maxlength="30" value="${me}"><input class="fld" id="eb" maxlength="80" placeholder="Bio" value="${bio}"><button class="btn" onclick="simpanProfil()">Simpan</button>`);
 if(k=='grup')return hal('Grup Baru',`<input class="fld" id="gn" maxlength="30" placeholder="Nama grup">${K.map(x=>`<label><input type="checkbox" class="ag" value="${x}"> ${x}</label>`).join('')||'<p class="mu">Tambah kontak dulu</p>'}<button class="btn" onclick="buatGrup()">Buat Grup</button>`);
 if(k=='obr')return hal('Chat',`<button class="btn g" onclick="lock()||cadang()">Unduh Cadangan</button><button class="btn g" onclick="hapusRiwayat(this)">Hapus Riwayat Chat</button>`);
 sub0(k);if(!s.classList.contains('on'))return;
 if(k=='kon')$('#sub .body').insertAdjacentHTML('afterbegin',`<div style="padding:8px 16px"><button class="btn g" onclick="sub('grup')">👥 Grup Baru</button></div>`);
 if(k=='tema'){$('#sub .body').insertAdjacentHTML('afterbegin',`<button class="row" onclick="tema({t:'system'});sub('tema')">Ikuti Sistem ${baca('nexora_tema',{}).t=='system'?'●':'○'}</button>`);s.querySelectorAll('.row,.sw i').forEach(el=>el.addEventListener('click',()=>{const a=el.getAttribute('onclick'),v=a.match(/'(#\w+|dark|light)'/);if(v)tema(a.includes('--wp')?{wp:v[1]}:a.includes('--ac')?{ac:v[1]}:{t:v[1]})}))}
 s.querySelectorAll('.tg').forEach(b=>{const l=b.getAttribute('aria-label'),v=(X().tg||{})[l];if(v!==undefined){b.classList.toggle('on',v);b.setAttribute('aria-checked',v)}b.addEventListener('click',()=>setX({tg:{...X().tg,[l]:b.classList.contains('on')}}))})};
const wipe0=wipe;wipe=b=>{if(b.dataset.c&&uid)localStorage.removeItem(dkey()+':x');wipe0(b)};
