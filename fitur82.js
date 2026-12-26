// NEXORA fitur82: halaman detail Saluran. Data asli (spaces, space_members, space_posts), warna ikut tema.
(()=>{
const q=s=>document.querySelector(s),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const sb=()=>window.NXO&&NXO.sb&&NXO.mine&&NXO.mine()&&NXO.sb();
let foto="",buka=0;
const st=document.createElement('style');
st.textContent=`.k8{padding:12px 14px 90px}.k8 button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.k8 .ban{padding:18px;border-radius:20px;background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 65%,#000),var(--card));color:#fff;border:1px solid var(--ac)}
.k8 .row8{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:11px;margin:8px 0;border-radius:16px;background:var(--card);text-align:left}.k8 .row8 span.m{flex:1;min-width:0}.k8 small{display:block;opacity:.65}
.k8 .av8{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:19px;color:#fff;border:2px solid var(--ac);background:color-mix(in srgb,var(--ac) 45%,#000)}
.k8 .pri,#km82 .pri{background:var(--ac);color:#fff;border-radius:22px;padding:10px 18px;font-weight:700}
#km82{position:fixed;inset:0;z-index:9980;overflow:auto;background:var(--bg,#08080f);color:var(--tx,#fff);padding-bottom:env(safe-area-inset-bottom,0px)}
#km82 .top8{height:130px;background:radial-gradient(circle at 70% 30%,var(--ac),color-mix(in srgb,var(--ac) 25%,#000));padding:calc(10px + env(safe-area-inset-top,0px)) 12px}
#km82 .top8 button{width:40px;height:40px;border-radius:50%;background:#0007;color:#fff}
#km82 .grid8{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#km82 .grid8 button,#km82 .tab8 button{padding:12px 2px;border-radius:14px;background:var(--card)}#km82 .tab8{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:12px 0}#km82 .tab8 .on{background:var(--ac);color:#fff}
#km82 .fld{width:100%;box-sizing:border-box;margin:6px 0}#km82 img.pf{display:block;width:100%;border-radius:12px;margin-top:8px}`;
document.head.appendChild(st);
const av=n=>`<span class="av8">${h(String(n)[0]||'#').toUpperCase()}</span>`;
function layar(html){let d=q('#km82');if(!d){d=document.createElement('div');d.id='km82';d.className='k8';d.style.padding=0;d.setAttribute('data-noswipe','');document.body.appendChild(d)}d.innerHTML=html;return d}
const tutup=()=>{buka++;q('#km82')?.remove();window.render&&render()};
const lamaBuka=window.spOpen;
window.spOpen=async(id,tab='feed')=>{const s=sb();if(!s)return lamaBuka&&lamaBuka(id);const me=NXO.mine().id;foto='';const no=++buka;
 const tunggu=t=>{layar(`<div style="padding:calc(14px + env(safe-area-inset-top,0px)) 16px;text-align:center"><button id="x8" style="float:left;font-size:22px" aria-label="Kembali">←</button><p style="margin-top:40vh;clear:both">${t}</p></div>`);q('#x8').onclick=tutup};
 if(!q('#km82'))tunggu('Memuat saluran…');
 const[a,b,c]=await Promise.all([s.from('spaces').select('id,kind,name,descr,owner,verified').eq('id',id).single(),s.from('space_members').select('user_id').eq('space_id',id).limit(1000),s.from('space_posts').select('id,sender,body,img,created_at').eq('space_id',id).order('id',{ascending:false}).limit(50)]);
 if(no!==buka)return;if(a.error)return tunggu('Saluran gagal dimuat: '+h(a.error.message));const x=a.data,M=b.data||[],P=c.data||[],own=x.owner==me,join=M.some(m=>m.user_id==me),bisa=own||(x.kind=='kom'&&join);
 const ids=[...new Set([...P.map(p=>p.sender),...M.map(m=>m.user_id)])],u=ids.length?(await s.from('profiles').select('id,username').in('id',ids.slice(0,200))).data||[]:[],nm=Object.fromEntries(u.map(r=>[r.id,r.username]));
 if(no!==buka)return;
 const kat=(x.descr||'').match(/^#(\S+)\s*/),ket=(x.descr||'').slice(kat?kat[0].length:0);
 const kirim=p=>`<div class="row8" style="display:block"><b>@${h(nm[p.sender]||'pengguna')}</b>${p.sender==x.owner?' 👑':''}<small>${new Date(p.created_at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</small>${p.body?`<p>${h(p.body)}</p>`:''}${/^data:image\/|^https:/.test(p.img||'')?`<img class="pf" loading="lazy" src="${h(p.img)}" alt="">`:''}</div>`;
 const badan={feed:(bisa?`<textarea class="fld" id="px8" maxlength="500" placeholder="Tulis sesuatu…"></textarea><button id="pf8">📷 Foto</button> <button class="pri" id="pk8">Kirim</button>`:`<small>${x.kind=='sal'?'Hanya admin yang bisa memposting.':'Gabung dulu untuk ikut posting.'}</small>`)+(P.map(kirim).join('')||'<p><small>Belum ada kiriman.</small></p>'),
  anggota:M.map(m=>`<div class="row8">${av(nm[m.user_id]||'?')}<span class="m"><b>@${h(nm[m.user_id]||'pengguna')}</b><small>${m.user_id==x.owner?'Admin 👑':'Anggota'}</small></span></div>`).join(''),
  info:`<div class="row8" style="display:block"><b>Tentang</b><p>${h(ket||'Belum ada deskripsi.')}</p><small>Kategori: ${h(kat?kat[1]:'Lainnya')} · Publik</small></div>`+(P.filter(p=>p.img).map(kirim).join(''))+(own?'<button class="row8" id="hp8" style="color:#ff5d6c">🗑️ Hapus saluran</button>':'')};
 layar(`<div class="top8"><button id="x8" aria-label="Kembali">←</button></div><div style="padding:0 14px 30px;text-align:center"><div style="display:flex;justify-content:center;margin-top:-38px">${av(x.name).replace('av8"','av8" style="width:76px;height:76px;font-size:32px"')}</div><h2>${h(x.name)}${x.verified?' ✔️':''}</h2><small>${'Saluran'} · ${M.length} pengikut</small><p>${h(ket)}</p>
 <div class="grid8"><button data-t="feed">💬<br>Kiriman</button><button data-t="anggota">👥<br>Anggota</button><button id="bg8">↗️<br>Bagikan</button><button id="jn8">${own?'👑<br>Admin':join?'🚪<br>Berhenti':'➕<br>Ikuti'}</button></div>
 <div class="tab8">${[['feed','Feed'],['anggota','Anggota'],['info','Info']].map(t=>`<button data-t="${t[0]}" class="${tab==t[0]?'on':''}">${t[1]}</button>`).join('')}</div><div style="text-align:left">${badan[tab]}</div></div>`);
 const d=q('#km82');d.querySelectorAll('[data-t]').forEach(e=>e.onclick=()=>spOpen(id,e.dataset.t));q('#x8').onclick=tutup;
 q('#bg8').onclick=async()=>{const text=`Ikuti saluran "${x.name}" di ChatHub! ${location.origin}`;try{await navigator.share({text})}catch(e){try{await navigator.clipboard.writeText(text);T('Ajakan disalin')}catch(z){}}};
 q('#jn8').onclick=async()=>{if(own)return spOpen(id,'info');const r=join?await s.from('space_members').delete().eq('space_id',id).eq('user_id',me):await s.from('space_members').insert({space_id:id,user_id:me});if(r.error)return T('Gagal: '+r.error.message);spOpen(id,tab)};
 if(q('#pf8'))q('#pf8').onclick=()=>pilihFoto(v=>{foto=v;q('#pf8').textContent='📷 Foto siap'});
 if(q('#pk8'))q('#pk8').onclick=async e=>{const body=q('#px8').value.trim();if(!body&&!foto)return T('Tulis sesuatu dulu');e.target.disabled=true;const r=await s.from('space_posts').insert({space_id:id,sender:me,body:body||null,img:foto||null});if(r.error){e.target.disabled=false;return T('Gagal: '+r.error.message)}spOpen(id)};
 if(q('#hp8'))q('#hp8').onclick=async e=>{const b=e.target;if(!b.dataset.ya){b.dataset.ya=1;b.textContent='Ketuk sekali lagi untuk menghapus permanen';return}const r=await s.from('spaces').delete().eq('id',id).select('id');if(r.error||!r.data.length)return T(r.error?'Gagal: '+r.error.message:'Server menolak. Jalankan komunitas-hapus.sql di Supabase.');tutup()}};
})();
