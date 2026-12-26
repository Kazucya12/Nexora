// NEXORA fitur80: Arena Mini Game + papan peringkat
(()=>{
const q=s=>document.querySelector(s),acak=a=>a[Math.random()*a.length|0],kocok=a=>[...a].sort(()=>Math.random()-.5);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const J=['Siapa orang terakhir yang kamu stalking?','Apa kebiasaan anehmu?','Hal paling memalukan minggu ini?','Siapa di sini yang paling kamu percaya?','Apa bohong kecil yang sering kamu ucapkan?','Lagu apa yang malu kamu akui suka?'];
const B=['Tirukan suara hewan 10 detik','Nyanyikan satu baris lagu bebas','Puji pemain di sebelahmu 3 hal','Bicara pakai logat lain sampai giliran berikut','Joget 15 detik','Sebut 5 buah dalam 5 detik'];
// [soal, jawaban benar, salah, salah, salah]
const K=[['Ibu kota Australia?','Canberra','Sydney','Melbourne','Perth'],['7 × 8 =','56','54','48','64'],['Planet terdekat dari Matahari?','Merkurius','Venus','Mars','Bumi'],['Lambang kimia emas?','Au','Ag','Fe','Em'],['Tahun Indonesia merdeka?','1945','1928','1949','1942'],['Candi Borobudur ada di provinsi?','Jawa Tengah','Jawa Timur','DIY','Jawa Barat'],['Hewan darat tercepat?','Cheetah','Singa','Kuda','Rusa'],['Jumlah sisi segi enam?','6','5','7','8'],['Gas yang dihirup untuk bernapas?','Oksigen','Helium','Nitrogen','Metana'],['Benua terbesar?','Asia','Afrika','Eropa','Amerika'],['Mata uang Jepang?','Yen','Won','Yuan','Baht'],['15% dari 200?','30','15','35','20']];
const G=[['🌧️🏹','Hujan panah','Pelangi petir','Payung','Badai'],['🐛📖','Kutu buku','Ulat sutra','Perpustakaan','Cacing tanah'],['📦⬛','Kotak hitam','Kardus','Peti harta','Gudang'],['🔥🚒','Pemadam kebakaran','Kompor','Api unggun','Truk sampah'],['🌕🍯','Bulan madu','Madu hutan','Purnama','Kue bulan'],['🦶🔟','Kaki seribu','Langkah kaki','Sepatu roda','Sepuluh jari'],['🐊💧','Air mata buaya','Kolam buaya','Banjir','Rawa'],['🐑⚫','Kambing hitam','Domba hilang','Malam gelap','Sapi perah'],['🌻☀️','Bunga matahari','Taman bunga','Musim panas','Kuaci'],['🐴💪','Tenaga kuda','Kuda liar','Atlet','Pacuan'],['👑🏠','Istana','Mahkota','Rumah sakit','Kerajinan']];
const TANGGA={4:25,13:46,33:49,42:63,50:69,62:81,74:92,27:5,40:3,54:31,89:68,95:75,99:41};

const st=document.createElement('style');
st.textContent=`#g80{position:fixed;inset:0;z-index:9990;background:var(--bg,#04171f);color:var(--tx,#fff);overflow:auto;padding:calc(14px + env(safe-area-inset-top,0px)) 14px calc(24px + env(safe-area-inset-bottom,0px))}
#g80 button,#g80 select{background:var(--card,#0d2c38);color:inherit;border:1px solid var(--bd,#fff2);border-radius:14px;padding:13px;font:inherit;width:100%;margin:5px 0;cursor:pointer}
#g80 .u{background:var(--ac,#2fc08b);color:#fff;font-weight:700}#g80 .hd{display:flex;gap:12px;align-items:center}#g80 .hd button{width:48px}
#g80 .papan{display:grid;grid-template-columns:repeat(10,1fr);gap:2px}#g80 .papan i{aspect-ratio:1;background:var(--card,#0d2c38);border-radius:4px;font:normal 9px sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center}
#g80 .besar{text-align:center;font-size:54px;margin:20px 0}`;
document.head.appendChild(st);

function hal(judul,html,balik=menu){let d=q('#g80');if(!d){d=document.createElement('div');d.id='g80';d.setAttribute('data-noswipe','');document.body.appendChild(d)}
 d.innerHTML=`<div class="hd"><button id="bk" aria-label="Kembali">←</button><h3>${judul}</h3></div>${html}`;d.scrollTop=0;q('#bk').onclick=balik;return d}
const tutup=()=>q('#g80')?.remove();
const on=(s,f)=>document.querySelectorAll('#g80 '+s).forEach(b=>b.onclick=()=>f(b));
const akun=()=>{const O=window.NXO,sb=O&&O.sb&&O.sb(),me=sb&&O.mine&&O.mine();return me?{sb,me}:null};
const lokal=()=>{try{return JSON.parse(localStorage.getItem('nx_game'))||{}}catch(e){return{}}};
// simpan skor terbaik (ular: jumlah kemenangan)
async function simpan(game,n){const l=lokal();l[game]=game=='ular'?(l[game]||0)+n:Math.max(l[game]||0,n);try{localStorage.setItem('nx_game',JSON.stringify(l))}catch(e){}
 const a=akun();if(!a)return;try{const{data,error}=await a.sb.from('game_scores').select('score').eq('user_id',a.me.id).eq('game',game).maybeSingle();if(error)return;
 const lama=data?data.score:0,baru=game=='ular'?lama+n:Math.max(lama,n);await a.sb.from('game_scores').upsert({user_id:a.me.id,game,score:baru})}catch(e){}}

function menu(){hal('🎮 Mini Game',`<button id="online" class="u">🌐 Tanding online sama teman</button><button id="tod">🎭 Truth or Dare</button><button id="ular">🐍 Ular Tangga</button><button id="kuis">⚡ Kuis Cepat</button><button id="gbr">🖼️ Tebak Gambar</button><button id="rank" class="u">🏆 Papan Peringkat</button>${lama?'<button id="tm">👥 Main bareng teman di chat</button>':''}`,tutup);
 const m={online:lobi,tod,ular:aturUlar,kuis:()=>soal('kuis','⚡ Kuis Cepat',K),gbr:()=>soal('gambar','🖼️ Tebak Gambar',G),rank:()=>peringkat('semua'),tm:()=>{tutup();lama()}};on('button[id]:not(#bk)',b=>m[b.id]())}
function tod(teks='Oper HP bergiliran, lalu pilih.'){hal('🎭 Truth or Dare',`<p class="besar" style="font-size:20px">${teks}</p><button id="t">Truth (jujur)</button><button id="d">Dare (tantangan)</button>`);q('#t').onclick=()=>tod(acak(J));q('#d').onclick=()=>tod(acak(B))}
function soal(game,judul,bank){const set=kocok(bank).slice(0,10);let i=0,skor=0,iv;
 const selesai=()=>{simpan(game,skor);hal(judul,`<p class="besar">${skor}</p><button class="u" id="lagi">Main lagi</button><button id="pr">Papan peringkat</button>`);q('#lagi').onclick=()=>soal(game,judul,bank);q('#pr').onclick=()=>peringkat(game)};
 const maju=()=>{if(i>=set.length)return selesai();const[s,benar,...salah]=set[i];let t=10;
  hal(judul,`<p>Soal ${i+1}/${set.length} · Skor ${skor} · ⏱️ <b id="tm80">10</b></p><p class="besar" style="${game=='kuis'?'font-size:22px':''}">${s}</p>${kocok([benar,...salah]).map(o=>`<button class="op">${o}</button>`).join('')}`,()=>{clearInterval(iv);menu()});
  const jawab=v=>{clearInterval(iv);if(v==benar)skor+=10+t;document.querySelectorAll('#g80 .op').forEach(b=>{b.disabled=true;if(b.textContent==benar)b.className='op u'});setTimeout(()=>{if(q('#tm80')){i++;maju()}},900)};
  on('.op',b=>jawab(b.textContent));iv=setInterval(()=>{const el=q('#tm80');if(!el)return clearInterval(iv);el.textContent=--t;if(t<=0)jawab(null)},1000)};maju()}
function aturUlar(){hal('🐍 Ular Tangga',`<p>Jumlah pemain</p><select id="n"><option value="1">Lawan bot</option><option value="2">2 pemain</option><option value="3">3 pemain</option><option value="4">4 pemain</option></select><button class="u" id="go">Mulai</button>`);
 q('#go').onclick=()=>{const n=+q('#n').value,warna=['🔴','🔵','🟢','🟡'].slice(0,Math.max(2,n));ular(warna,n==1,warna.map(()=>0),0,'Giliran 🔴',0)}}
function ular(w,bot,pos,g,pesan,dadu){const menang=pos.findIndex(p=>p>=100);let sel='';
 for(let r=9;r>=0;r--)for(let c=0;c<10;c++){const n=r*10+(r%2?9-c:c)+1,x=TANGGA[n],isi=w.filter((_,i)=>pos[i]==n).join('');sel+=`<i>${isi||(x?(x>n?'🪜':'🐍'):n)}${x&&!isi?`<small>${x}</small>`:''}</i>`}
 hal('🐍 Ular Tangga',`<div class="papan">${sel}</div><p>${pesan}</p><p class="besar">${dadu?'⚀⚁⚂⚃⚄⚅'.match(/./gu)[dadu-1]:'🎲'}</p><button class="u" id="lp">${menang<0?'Lempar dadu':'Main lagi'}</button>`);
 q('#lp').onclick=()=>{if(menang>=0)return aturUlar();if(bot&&g==1)return;main()};
 const main=()=>{const d=1+(Math.random()*6|0),p=[...pos];let n=p[g]+d;if(n>100)n=p[g];p[g]=TANGGA[n]||n;
  const akhir=p[g]>=100,lanjut=akhir||d==6?g:(g+1)%w.length;if(akhir&&bot&&g==0)simpan('ular',1);
  ular(w,bot,p,lanjut,akhir?`🏆 ${w[g]} menang!`:`${w[g]} dapat ${d}. Giliran ${w[lanjut]}`,d)};
 if(bot&&g==1&&menang<0){q('#lp').disabled=true;const tombol=q('#lp');setTimeout(()=>{if(tombol.isConnected)main()},900)}}
async function peringkat(tab){const tabs=[['semua','Semua'],['ular','Ular (menang)'],['kuis','Kuis'],['gambar','Tebak Gambar']];
 const d=hal('🏆 Papan Peringkat',`<div style="display:flex;gap:6px">${tabs.map(([k,n])=>`<button class="tb ${k==tab?'u':''}" data-k="${k}">${n}</button>`).join('')}</div><div id="isi">Memuat…</div>`);on('.tb',b=>peringkat(b.dataset.k));
 const isi=d.querySelector('#isi'),a=akun();
 try{if(!a)throw 0;let s=a.sb.from('game_scores').select('user_id,game,score').order('score',{ascending:false}).limit(1000);if(tab!='semua')s=s.eq('game',tab);const{data,error}=await s;if(error)throw error;
  const tot={};data.forEach(r=>tot[r.user_id]=(tot[r.user_id]||0)+(r.game=='ular'&&tab=='semua'?r.score*50:r.score));
  const top=Object.entries(tot).sort((x,y)=>y[1]-x[1]).slice(0,20),p=await a.sb.from('profiles').select('id,username').in('id',top.map(x=>x[0])),nama=Object.fromEntries((p.data||[]).map(x=>[x.id,x.username]));
  isi.innerHTML=top.map(([id,n],i)=>`<p>${['🥇','🥈','🥉'][i]||i+1+'.'} <b>@${esc(nama[id]||'pengguna')}</b>${id==a.me.id?' (kamu)':''} — ${n}</p>`).join('')||'<p>Belum ada skor.</p>'}
 catch(e){const l=lokal();isi.innerHTML='<p>Peringkat online belum tersedia. Skor di HP ini:</p>'+tabs.slice(1).map(([k,n])=>`<p>${n}: <b>${l[k]||0}</b></p>`).join('')}}
// ---------- tanding online lewat Supabase Realtime ----------
let ch,iv;
const keluar=()=>{clearInterval(iv);if(ch){ch.send({type:'broadcast',event:'bye',payload:{}});const c=ch,a=akun();ch=null;setTimeout(()=>a&&a.sb.removeChannel(c),300)}};
const kembali=()=>{keluar();menu()};
function lobi(){if(!akun()){T('Masuk dengan akun dulu');return}hal('🌐 Tanding online',`<p>Buat ruang, lalu kirim kodenya ke teman.</p><select id="jenis"><option value="ular">🐍 Ular Tangga</option><option value="kuis">⚡ Duel Kuis</option></select><button class="u" id="buat">Buat ruang</button><p>Atau gabung</p><input id="kode" maxlength="6" placeholder="Kode ruang" style="width:100%;box-sizing:border-box;padding:13px;border-radius:14px;font:inherit"><button id="gabung">Gabung</button>`);
 q('#buat').onclick=()=>ruang(Math.random().toString(36).slice(2,8).toUpperCase(),0,q('#jenis').value);
 q('#gabung').onclick=()=>{const k=q('#kode').value.trim().toUpperCase();if(k.length!=6)return T('Kode harus 6 karakter');ruang(k,1)}}
function ruang(kode,saya,jenis){keluar();const a=akun(),id=a.me.id;let mulai=0,lawan=null,s;
 const c=ch=a.sb.channel('mg-'+kode);const kirim=(event,payload={})=>c.send({type:'broadcast',event,payload});
 const ev=(n,f)=>c.on('broadcast',{event:n},m=>ch==c&&f(m.payload));
 const main=()=>{mulai=1;clearInterval(iv);if(s.jenis=='ular')papanOnline();else duel()};
 ev('join',p=>{if(saya||(lawan&&lawan!=p.id))return;lawan=p.id;if(!s)s={jenis,pos:[0,0],g:0,set:kocok(K.map((_,i)=>i)).slice(0,8),skor:[0,0],no:[0,0],info:'Mulai!'};kirim('start',{untuk:p.id,s});if(!mulai)main()});
 ev('start',p=>{if(saya&&!mulai&&p.untuk==id){s=p.s;main()}});
 ev('ular',p=>{if(!mulai)return;Object.assign(s,p);papanOnline()});
 ev('kuis',p=>{if(!mulai)return;s.skor[1-saya]=p.skor;s.no[1-saya]=p.no;papanSkor()});
 ev('bye',()=>{if(mulai){clearInterval(iv);hal('Selesai','<p>Lawan keluar dari ruang.</p>',kembali)}});
 c.subscribe(st=>{if(st!='SUBSCRIBED'||ch!=c||!saya||mulai)return;kirim('join',{id});iv=setInterval(()=>kirim('join',{id}),2000)});
 hal('Ruang '+kode,`<p class="besar">${kode}</p><p>${saya?'Menghubungi pembuat ruang…':'Menunggu teman gabung…'}</p>${saya?'':'<button id="bagi">Bagikan kode</button>'}`,kembali);
 if(!saya)q('#bagi').onclick=async()=>{const text='Ayo main di ChatHub! Kode ruang: '+kode;try{await navigator.share({text})}catch(e){try{await navigator.clipboard.writeText(text);T('Kode disalin')}catch(x){}}};
 function papanOnline(){const w=['🔴','🔵'],menang=s.pos.findIndex(p=>p>=100);let sel='';
  for(let r=9;r>=0;r--)for(let k=0;k<10;k++){const n=r*10+(r%2?9-k:k)+1,x=TANGGA[n],isi=w.filter((_,i)=>s.pos[i]==n).join('');sel+=`<i>${isi||(x?(x>n?'🪜':'🐍'):n)}${x&&!isi?`<small>${x}</small>`:''}</i>`}
  hal('🐍 Kamu '+w[saya],`<div class="papan">${sel}</div><p>${s.info}</p><button class="u" id="lp" ${menang>=0||s.g!=saya?'disabled':''}>${menang>=0?(menang==saya?'🏆 Kamu menang!':'Lawan menang'):s.g==saya?'Lempar dadu':'Giliran lawan…'}</button>`,kembali);
  q('#lp').onclick=()=>{const d=1+(Math.random()*6|0);let n=s.pos[saya]+d;if(n>100)n=s.pos[saya];s.pos[saya]=TANGGA[n]||n;const akhir=s.pos[saya]>=100;if(!akhir&&d!=6)s.g=1-saya;s.info=`${w[saya]} dapat ${d}`;if(akhir)simpan('ular',1);kirim('ular',{pos:s.pos,g:s.g,info:s.info});papanOnline()}}
 function papanSkor(){const el=q('#vs');if(el)el.textContent=`Kamu ${s.skor[saya]} · Lawan ${s.skor[1-saya]}`;
  const h=q('#hasil');if(h&&s.no[1-saya]>=s.set.length){const d=s.skor[saya]-s.skor[1-saya];h.textContent=d>0?'🏆 Kamu menang!':d<0?'Lawan menang':'Seri'}}
 function duel(){const i=s.no[saya];
  if(i>=s.set.length){hal('⚡ Duel Kuis','<p class="besar" id="hasil">Menunggu lawan…</p><p id="vs"></p>',kembali);simpan('kuis',s.skor[saya]);return papanSkor()}
  const[tanya,benar,...salah]=K[s.set[i]];let t=10;
  hal('⚡ Duel Kuis',`<p id="vs"></p><p>Soal ${i+1}/${s.set.length} · ⏱️ <b id="wk">10</b></p><p class="besar" style="font-size:22px">${tanya}</p>${kocok([benar,...salah]).map(o=>`<button class="op">${o}</button>`).join('')}`,kembali);papanSkor();
  const jawab=v=>{clearInterval(iv);if(v==benar)s.skor[saya]+=10+t;s.no[saya]++;kirim('kuis',{skor:s.skor[saya],no:s.no[saya]});document.querySelectorAll('#g80 .op').forEach(b=>{b.disabled=true;if(b.textContent==benar)b.className='op u'});setTimeout(()=>{if(ch==c&&q('#wk'))duel()},900)};
  on('.op',b=>jawab(b.textContent));iv=setInterval(()=>{const el=q('#wk');if(!el)return clearInterval(iv);el.textContent=--t;if(t<=0)jawab(null)},1000)}
}
const lama=window.game48;window.game48=menu;
})();

// Profil: ajakan melengkapi supaya tidak kosong
(()=>{const q=s=>document.querySelector(s);
setInterval(()=>{const act=q('.p32act');if(!act||!act.offsetParent||q('#lp81'))return;
 const nol=n=>[...document.querySelectorAll('.p32act ~ * b, [data-x] b')].some(b=>b.parentElement.textContent.includes(n)&&b.textContent.trim()=='0');
 const L=[['✍️ Tulis bio',!!q('.p32bio'),()=>q('.p32act [data-x="edit"]').click()],['🖼️ Unggah postingan pertama',!nol('postingan'),()=>window.fdNew&&fdNew()],['👥 Tambah teman',!!q('.p32friends [data-f]'),()=>q('.p32act [data-x="teman"]').click()],['✨ Buat Sorotan',!!q('#hlbox .hlc:not(.new)'),()=>window.hlPick&&hlPick()]];
 const sisa=L.filter(x=>!x[1]);if(!sisa.length)return;const n=L.length-sisa.length,d=document.createElement('div');d.id='lp81';
 d.style.cssText='margin:12px 16px;padding:14px;border-radius:18px;background:var(--card);border:1px solid var(--bd,#fff2)';
 d.innerHTML=`<b>Lengkapi profilmu · ${n}/${L.length}</b><div style="height:7px;border-radius:9px;background:#fff1;margin:9px 0"><div style="height:100%;width:${n/L.length*100}%;border-radius:9px;background:var(--ac)"></div></div>`;
 sisa.forEach(([t,,f])=>{const b=document.createElement('button');b.textContent=t+'  ›';b.style.cssText='display:block;width:100%;text-align:left;padding:10px 0;border:0;background:none;color:inherit;font:inherit';b.onclick=f;d.appendChild(b)});
 act.after(d)},1500);
})();
