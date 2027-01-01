// NEXORA fitur24: tampilan Komunitas baru + Story imersif, editor layar penuh, penonton rapi, Sorotan di profil.
// ---------- kategori ----------
const KATS=window.KATS=['Teknologi','Game','Hobi','Belajar','Bisnis','Lainnya'];
const KAT=d=>{const m=String(d||'').match(/^#(\S+)\s*([\s\S]*)$/);return m&&KATS.includes(m[1])?{k:m[1],d:m[2]}:{k:'Lainnya',d:String(d||'')}};
(()=>{
const sv_=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I={cari:sv_('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),plus:sv_('<path d="M12 5v14M5 12h14"/>'),
 teks:sv_('<path d="M5 7V5h14v2M12 5v14M9 19h6"/>'),musik:sv_('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
 stiker:sv_('<path d="M12 3a9 9 0 1 0 9 9l-9-9Z"/><path d="M12 3v6a3 3 0 0 0 3 3h6M8.5 14.5s1.2 1.5 3.5 1.5"/>'),warna:sv_('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>')};

// ================= KOMUNITAS =================
let ITEMS=[],NEW='',F='Semua',Q='';
const lalu=t=>{const m=Math.floor((Date.now()-t)/6e4);return m<1?'baru saja':m<60?m+' mnt lalu':m<1440?Math.floor(m/60)+' jam lalu':Math.floor(m/1440)+' hari lalu'};
const card=c=>{const info=c.mem?`<span class="kmem">${c.mem.slice(0,3).map((u,i)=>`<i style="background:${['#1fa3dd','#ff7eb3','#2fd58a'][i]}"></i>`).join('')}</span>${c.mem.length} ${c.sal?'pengikut':'anggota'}`:c.info||(c.sal?'Saluran':'Komunitas');
 const akt=c.baru?`<span class="kon">● ${c.baru} kiriman hari ini</span>`:c.last?`Aktif ${lalu(c.last)}`:'';
 return`<button class="kcard" onclick="${c.open}">${av(c.n,48)}<span class="kmid"><b>${esc(c.n)}${c.v?' <em>✔</em>':''}</b><span class="kds">${esc(c.d||(c.sal?'Saluran':'Komunitas'))}</span><span class="kfoot"><span>${info}</span>${akt?`<span>${akt}</span>`:''}</span></span><span class="ktag${c.join?' on':''}">${c.join?(c.sal?'Diikuti':'Tergabung'):c.kat}</span></button>`};
function isi(){const e=$('#klist');if(!e)return;const q=Q.toLowerCase();
 const L=ITEMS.filter(c=>(F=='Semua'||(F=='Diikuti'?c.join:c.kat==F))&&(c.n+' '+c.d).toLowerCase().includes(q));
 const sec=(t,l)=>l.length?`<div class="sec">${t}</div>${l.map(card).join('')}`:'';
 e.innerHTML=sec('Komunitas',L.filter(c=>!c.sal))+sec('Saluran',L.filter(c=>c.sal))||'<p class="mu" style="text-align:center;padding:48px 24px">Tidak ada komunitas yang cocok.</p>'}
window.NXKOM=(items,buat)=>{ITEMS=items;NEW=buat;const p=$('#p2');if(!p)return;
 const fokus=document.activeElement&&document.activeElement.id=='kq';
 p.innerHTML=`<div class="top"><h3>Komunitas</h3></div><label class="kcari">${I.cari}<input id="kq" type="search" placeholder="Cari komunitas…" aria-label="Cari komunitas" autocomplete="off"></label>
 <div class="kkat" data-noswipe>${['Semua','Diikuti',...KATS].map(c=>`<button class="chip${c==F?' on':''}" data-k="${c}">${c}</button>`).join('')}</div><div class="body" id="klist"></div>
 <button class="kfab" onclick="${NEW}">${I.plus}<span>Buat komunitas</span></button>`;
 const i=$('#kq');i.value=Q;i.oninput=()=>{Q=i.value;isi()};if(fokus)i.focus();
 p.querySelectorAll('.kkat button').forEach(b=>b.onclick=()=>{F=b.dataset.k;p.querySelectorAll('.kkat button').forEach(x=>x.classList.toggle('on',x==b));isi()});isi()};
// ================= EDITOR STORY LAYAR PENUH =================
const WARNA=['#ffffff','#111111','#ff3b5c','#ffb020','#ffe84d','#2fd58a','#27b0e8','#9b5cff'],STK=['😀','😂','🥰','😎','🥳','😭','🔥','❤️','✨','🎉','👍','🙏','🌈','☕','🌙','📍'];
let tool='',sel=-1,last=null,pak='Emoji';
const PAK={Emoji:STK,Ekspresi:['🤣','😘','🤩','🥺','😴','🤯','😡','🤔','🙄','🤗','😇','👀'],Pesta:['🎂','🎈','🎁','🏆','👑','💎','🚀','💯','⚡','🌟','🦋','🌸'],Label:['WKWK','OTW','MANTAP','GASS!','SANTUY','HBD 🎉','I ❤️ YOU','GOOD VIBES']},GAYA=['Polos','Garis putih','Label'],FONT=[['Klasik','Inter,sans-serif'],['Serif','Georgia,serif'],['Mesin tik','monospace'],['Tulisan','cursive'],['Tebal','Impact,sans-serif-condensed,sans-serif']];
const css=document.createElement('style');
css.textContent='#story .estk.lbl{font:800 13px sans-serif;background:#fff;color:#111;border-radius:99px;padding:8px 12px;width:auto;white-space:nowrap}#story .rg{flex:1;font-size:12px;color:#fff}#story .rg input{width:100%}#story .eit.g1{-webkit-text-stroke:4px #fff;paint-order:stroke fill}#story .eit.g2{background:#fff;border-radius:99px;padding:.15em .5em;white-space:nowrap}';
document.head.appendChild(css);
window.scomp=()=>{const o=$('#story'),t=SN.type;if(last!==SN){last=SN;tool='';sel=-1;SN.ov=[];SN.col=WARNA[0]}o.classList.add('on');
 const tools=[['teks','Teks'],['musik','Musik'],['stiker','Stiker'],['warna','Warna']].filter(x=>t!='video'||x[0]=='musik');
 o.innerHTML=`<div class="sv ed" style="background:${t=='teks'?SN.bg:'#000'}">
 ${t=='foto'?`<div class="ebg" style="background-image:url('${SN.d}')"></div>`:''}
 <div class="estage${t=='teks'?' tx':''}">${t=='foto'?`<div class="ebox"><img id="eimg" src="${SN.d}" alt="Pratinjau"><div id="eov"></div></div>`:t=='video'?`<video class="sm" data-fid="${SN.fid}" autoplay loop playsinline muted></video>`:`<textarea id="stt" class="stx" rows="1" maxlength="140" placeholder="Ketik sesuatu…" aria-label="Teks story">${esc(SN.text||'')}</textarea>`}</div>
 <div class="etop"><button class="eb" aria-label="Tutup" onclick="sclose()">✕</button></div>
 <div class="erail">${tools.map(x=>`<button class="eb${tool==x[0]?' on':''}" data-t="${x[0]}" aria-label="${x[1]}">${I[x[0]]}<small>${x[1]}</small></button>`).join('')}</div>
 <div class="ebot"><div class="epanel"></div>
 ${t!='teks'?`<input class="fld" id="ecap" placeholder="Tambahkan keterangan…" maxlength="100" aria-label="Keterangan">`:''}
 <div class="esend"><select id="epriv" aria-label="Privasi">${[['all','Semua kontak'],['except','Kecuali…'],['only','Hanya…'],['me','Hanya saya']].map(a=>`<option value="${a[0]}"${SN.priv==a[0]?' selected':''}>${a[1]}</option>`).join('')}</select><button class="btn" onclick="spost()">Bagikan story</button></div></div></div>`;
 hyd();
 const st=$('#stt');if(st){const pas=()=>{st.style.height='0';st.style.height=st.scrollHeight+'px'};st.oninput=()=>{SN.text=st.value;pas()};pas();requestAnimationFrame(pas)}
 const cap=$('#ecap');if(cap){cap.value=SN.cap||'';cap.oninput=()=>SN.cap=cap.value}
 $('#epriv').onchange=e=>spriv(e.target.value);
 {const S=$('#epriv'),ik={all:'👥',except:'🚫',only:'✅',me:'🔒'},b=document.createElement('button');b.type='button';
 b.style.cssText='display:flex;align-items:center;gap:8px;padding:12px 16px;border-radius:999px;border:1px solid #ffffff33;background:#00000059;backdrop-filter:blur(10px);color:#fff;font:600 14px system-ui;white-space:nowrap;cursor:pointer';
 b.textContent=ik[S.value]+' '+S.options[S.selectedIndex].text+' ▾';b.setAttribute('aria-haspopup','true');S.style.display='none';S.before(b);
 b.onclick=()=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:9999;background:#0008;display:flex;align-items:flex-end;justify-content:center';
  const p=document.createElement('div');p.style.cssText='width:100%;max-width:440px;background:#0f2433;border-radius:24px 24px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom));display:grid;gap:8px;color:#fff';
  p.innerHTML='<b style="padding:4px 6px">Siapa yang bisa melihat?</b>'+[...S.options].map(x=>`<button type="button" data-v="${x.value}" style="display:flex;gap:12px;padding:14px 16px;border-radius:16px;border:1px solid ${x.selected?'#14b8c4':'#ffffff1a'};background:${x.selected?'#14b8c433':'#ffffff0d'};color:#fff;font:600 15px system-ui;cursor:pointer;text-align:left"><span>${ik[x.value]}</span><span style="flex:1">${x.text}</span>${x.selected?'✓':''}</button>`).join('');
  o.append(p);document.body.append(o);
  o.onclick=e=>{const t=e.target.closest('[data-v]');if(t){S.value=t.dataset.v;b.textContent=ik[S.value]+' '+S.options[S.selectedIndex].text+' ▾';o.remove();S.onchange({target:S})}else if(e.target==o)o.remove()}}}
 o.querySelectorAll('.erail button').forEach(b=>b.onclick=()=>{tool=tool==b.dataset.t?'':b.dataset.t;o.querySelectorAll('.erail button').forEach(x=>x.classList.toggle('on',x.dataset.t==tool));panel()});
 const im=$('#eimg');if(im){im.onload=ovDraw;if(im.complete)ovDraw()}
 panel()};
function panel(){const p=$('#story .epanel');if(!p)return;const t=SN.type;let h='';
 if(tool=='musik')h=`<div class="erow"><button class="chip${SN.mus<0&&!SN.mf?' on':''}" onclick="smus(-1)">Tanpa lagu</button></div>`;
  if(tool=='stiker')h=`<div class="erow">${Object.keys(PAK).map(k=>`<button class="chip${k==pak?' on':''}" data-pak="${k}">${k}</button>`).join('')}</div><div class="erow">${PAK[pak].map(e=>`<button class="estk${e.length>3?' lbl':''}" data-e="${e}">${e}</button>`).join('')}</div>`;
 if(tool=='warna')h=`<div class="erow">${(t=='teks'?BGS:WARNA).map((c,i)=>`<button class="esw${(t=='teks'?SN.bg:SN.col)==c?' on':''}" style="background:${c}" data-c="${i}" aria-label="Warna ${i+1}"></button>`).join('')}</div>`;
 if(tool=='teks')h=t=='foto'?`<div class="erow"><input class="fld" id="etx" maxlength="80" placeholder="Tulis teks di foto"><button class="chip on" id="eadd">Tambah</button></div>`:'';
  if(sel>=0&&SN.ov[sel]){const v=SN.ov[sel];if(!v.stk)h+=`<div class="erow">${FONT.map((f,i)=>`<button class="chip${(v.f||0)==i?' on':''}" style="font-family:${f[1]}" data-ff="${i}">${f[0]}</button>`).join('')}</div>`;h+=`<div class="erow"><label class="rg">Ukuran<input type="range" min="4" max="40" value="${v.s*100}" data-r="s"></label><label class="rg">Putar<input type="range" min="-180" max="180" value="${v.r||0}" data-r="r"></label></div><div class="erow">${GAYA.map((g,i)=>`<button class="chip${(v.g||0)==i?' on':''}" data-g="${i}">${g}</button>`).join('')}<button class="chip" data-a="dup">Gandakan</button><button class="chip" data-a="top">Ke depan</button><button class="chip" data-a="del">Hapus</button></div>`}
 p.innerHTML=h;
 if(tool=='teks'&&t=='teks')$('#stt').focus();
 const add=(v,stk)=>{SN.ov.push({t:v,x:.5,y:stk?.35:.5,c:SN.col,s:stk?.18:.08,stk});sel=SN.ov.length-1;ovDraw();panel()};
 const a=$('#eadd');if(a){const go=()=>{const v=$('#etx').value.trim();if(v)add(v)};a.onclick=go;$('#etx').onkeydown=e=>{if(e.key=='Enter')go()}}
 p.querySelectorAll('.estk').forEach(b=>b.onclick=()=>{if(t=='foto')return add(b.dataset.e,1);const s=$('#stt');if((s.value+b.dataset.e).length<=140)SN.text=s.value+=b.dataset.e});
 p.querySelectorAll('.esw').forEach(b=>b.onclick=()=>{if(t=='teks'){SN.bg=BGS[b.dataset.c];$('#story .sv').style.background=SN.bg}else{SN.col=WARNA[b.dataset.c];if(SN.ov[sel])SN.ov[sel].c=SN.col;ovDraw()}panel()});
  p.querySelectorAll('[data-pak]').forEach(b=>b.onclick=()=>{pak=b.dataset.pak;panel()});
  p.querySelectorAll('[data-r]').forEach(x=>x.oninput=()=>{const v=SN.ov[sel];if(x.dataset.r=='s')v.s=x.value/100;else v.r=+x.value;ovDraw()});
  p.querySelectorAll('[data-ff]').forEach(b=>b.onclick=()=>{SN.ov[sel].f=+b.dataset.ff;ovDraw();panel()});
  p.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{SN.ov[sel].g=+b.dataset.g;ovDraw();panel()});
  p.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const v=SN.ov[sel],a=b.dataset.a;if(a=='dup'){SN.ov.push({...v,x:Math.min(1,v.x+.06),y:Math.min(1,v.y+.06)});sel=SN.ov.length-1}else{SN.ov.splice(sel,1);if(a=='top'){SN.ov.push(v);sel=SN.ov.length-1}else sel=-1}ovDraw();panel()})}
function ovDraw(){const l=$('#eov'),im=$('#eimg');if(!l||!im)return;const W=im.clientWidth;l.innerHTML='';
 SN.ov.forEach((v,i)=>{const e=document.createElement('div');e.className='eit'+(i==sel?' on':'')+(v.stk?' stk':'')+(v.g?' g'+v.g:'');e.textContent=v.t;
  e.style.cssText=`left:${v.x*100}%;top:${v.y*100}%;color:${v.c};font-size:${v.s*W*(v.t.length>3&&v.stk?.5:1)}px;transform:translate(-50%,-50%) rotate(${v.r||0}deg)`;if(!v.stk)e.style.fontFamily=FONT[v.f||0][1];
  e.onpointerdown=ev=>nxGest(ev,e,v,i);
  l.appendChild(e)})}
// satu jari: geser · dua jari: perbesar & putar · lepas di 🗑: hapus
let G=null;
function nxGest(ev,e,v,i){ev.preventDefault();ev.stopPropagation();if(G)return;
 const l=$('#eov'),R=l.getBoundingClientRect(),W=$('#eimg').clientWidth,P=new Map([[ev.pointerId,[ev.clientX,ev.clientY]]]);
 const bin=document.createElement('div');bin.textContent='🗑';bin.style.cssText='position:absolute;left:50%;bottom:150px;translate:-50% 0;width:56px;height:56px;border-radius:50%;background:#000a;display:flex;align-items:center;justify-content:center;font-size:26px;z-index:9;pointer-events:none';
 $('#story .sv').appendChild(bin);let base,over=false,moved=false;
 const snap=()=>{const a=[...P.values()];base={a,x:v.x,y:v.y,s:v.s,r:v.r||0}};snap();
 const mid=a=>a.length>1?[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2]:a[0];
 const vec=a=>[a[1][0]-a[0][0],a[1][1]-a[0][1]];
 const down=m=>{if(P.size<2){P.set(m.pointerId,[m.clientX,m.clientY]);snap()}};
 const move=m=>{if(!P.has(m.pointerId))return;P.set(m.pointerId,[m.clientX,m.clientY]);const a=[...P.values()],c=mid(a),c0=mid(base.a);
  if(Math.hypot(c[0]-c0[0],c[1]-c0[1])>4)moved=true;
  v.x=Math.min(1,Math.max(0,base.x+(c[0]-c0[0])/R.width));v.y=Math.min(1,Math.max(0,base.y+(c[1]-c0[1])/R.height));
  if(a.length>1){const p=vec(base.a),n=vec(a);v.s=Math.min(.6,Math.max(.03,base.s*Math.hypot(...n)/Math.hypot(...p)));v.r=base.r+(Math.atan2(n[1],n[0])-Math.atan2(p[1],p[0]))*180/Math.PI;moved=true}
  const b=bin.getBoundingClientRect();over=a.length==1&&Math.hypot(m.clientX-b.x-28,m.clientY-b.y-28)<48;bin.style.background=over?'#ff3b5c':'#000a';
  e.style.left=v.x*100+'%';e.style.top=v.y*100+'%';e.style.fontSize=v.s*W*(v.t.length>3&&v.stk?.5:1)+'px';e.style.transform=`translate(-50%,-50%) rotate(${v.r||0}deg)`};
 const up=m=>{if(!P.delete(m.pointerId))return;if(P.size)return snap();
  for(const k in H)window.removeEventListener(k,H[k],true);bin.remove();G=null;
  if(over){SN.ov.splice(i,1);sel=-1}else sel=i;ovDraw();panel()};
 const H={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up};G=H;
 for(const k in H)window.addEventListener(k,H[k],true)}
// tempelkan teks & stiker ke foto sebelum dibagikan
function bake(){const im=$('#eimg');if(!im||!im.naturalWidth)return;const base=window.nxBase&&nxBase(im),ov=SN.ov||[];if(!base&&!ov.length)return;
 const W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(base||im,0,0);
 g.textAlign='center';g.textBaseline='middle';
 ov.forEach(v=>{const f=v.s*W*(v.t.length>3&&v.stk?.5:1);g.save();g.translate(v.x*W,v.y*H);g.rotate((v.r||0)*Math.PI/180);g.font=`800 ${f}px ${v.stk?'sans-serif':FONT[v.f||0][1]}`;g.fillStyle=v.c;g.shadowColor='#0008';g.shadowBlur=f*.15;
  const L=[''];for(const k of v.t.split(' ')){const n=L[L.length-1],t=n?n+' '+k:k;if(n&&g.measureText(t).width>W*.9)L.push(k);else L[L.length-1]=t}
  if(v.g==2){const w=Math.min(W*.95,Math.max(...L.map(x=>g.measureText(x).width)))+f,h=L.length*f*1.2+f*.3;g.save();g.fillStyle='#fff';g.beginPath();g.roundRect?g.roundRect(-w/2,-h/2,w,h,h/2):g.rect(-w/2,-h/2,w,h);g.fill();g.restore();g.shadowBlur=0}
   L.forEach((s,i)=>{const y=(i-(L.length-1)/2)*f*1.2;if(v.g==1){g.lineWidth=f*.16;g.lineJoin='round';g.strokeStyle='#fff';g.strokeText(s,0,y,W*.95)}g.fillText(s,0,y,W*.95)});g.restore()});
 SN.d=c.toDataURL('image/jpeg',.88);SN.ov=[];SN.fx=null}
const post0=window.spost;window.spost=()=>{if(SN.type=='foto')bake();post0()};

// ================= PENONTON STORY =================
const view0=window.sviews;
window.sviews=async()=>{const s=SV&&SV.L[SV.i];if(!s)return;await view0();const box=$('#sheet .sbox');if(!box||!SV)return;
 const v=svs(s),rx=v.filter(x=>x.rx).length,rp=v.filter(x=>x.rp).length;
 const P={all:'Semua kontak',except:'Semua kecuali '+(s.pl||[]).length+' kontak',only:(s.pl||[]).length+' kontak pilihan',me:'Hanya saya'}[s.priv||'all'];
 box.innerHTML=`<h3>Penonton</h3><div class="vstat">${[[v.length,'Dilihat'],[rx,'Reaksi'],[rp,'Balasan']].map(a=>`<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('')}</div>
 <div class="vlist">${v.map(x=>`<div class="vrow">${av(x.n,42)}<span class="m"><b>${x.n}</b><span class="mu">${hm(x.w)}</span>${x.rp?`<q>${x.rp}</q>`:''}</span>${x.rx?`<span class="vrx">${x.rx}</span>`:''}</div>`).join('')||'<p class="mu" style="text-align:center;padding:24px">Belum ada yang melihat.</p>'}</div>
 <p class="mu vnote">Privasi: ${P}${s.srv?'':' · Story lokal, belum diunggah ke server'}</p>`};

// ================= VIEWER IMERSIF =================
const show0=window.sshow;
window.sshow=()=>{show0();const s=SV&&SV.L[SV.i],e=$('#story .sv');if(!s||!e||s.type!='foto'||!s.d)return;
 const b=document.createElement('div');b.className='ebg';b.style.backgroundImage=`url("${s.d}")`;e.prepend(b)};

// ================= SOROTAN DI PROFIL =================
window.hlOpen=id=>{const L=myS().filter(s=>s.hl),i=L.findIndex(s=>s.id==id);if(i<0)return;SV={who:'me',L,i};sshow()};
window.hlPick=()=>{const L=myS().filter(s=>!s.hl);if(!L.length){T('Buat story dulu, lalu jadikan Sorotan');return snew()}
 sheet('<h3>Tambah ke Sorotan</h3>'+L.map(s=>sr(s.type=='foto'?'📷':s.type=='video'?'🎬':'✍️',s.text||s.cap||'Story '+hm(s.w),'',`hlAdd('${s.id}')`)).join(''))};
window.hlAdd=id=>{const st=S().stories||[],a=st.find(x=>x.id==id);if(!a)return;a.hl=1;sS({stories:st});sheetX();render();
 const sb=window.NXO&&NXO.sb&&NXO.sb();if(a.srv&&sb)sb.from('stories').update({hl:true}).eq('id',a.srv).then(()=>{},()=>{});T('Ditambahkan ke Sorotan')};
function sorotan(){document.querySelectorAll('#p3 .hl-t,#p4 .hl-t').forEach(t=>{const box=t.closest('.stories');if(!box)return;const h=box.previousElementSibling;h&&h.classList.contains('sec')&&h.remove();box.remove()});
 const card=$('#p3 .card');if(!card)return;const old=$('#hlbox');old&&old.remove();
 const L=myS().filter(s=>s.hl);
 card.insertAdjacentHTML('afterend',`<div id="hlbox"><div class="sec">Sorotan</div><div class="hlrow" data-noswipe><button onclick="hlPick()"><span class="hlc new">${I.plus}</span>Baru</button>${L.map(s=>`<button onclick="hlOpen('${s.id}')"><span class="hlc" style="background:${s.type=='foto'&&s.d?`url('${s.d}') center/cover`:s.type=='teks'?s.bg:'var(--card)'}">${s.type=='video'?'▶':''}</span>${String(s.text||s.cap||new Date(s.w).toLocaleDateString('id-ID',{day:'numeric',month:'short'})).slice(0,10)}</button>`).join('')}</div></div>`)}
const rd=window.render;window.render=()=>{rd();sorotan()};
if($('#main').classList.contains('on'))render();
})();
