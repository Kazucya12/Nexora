// NEXORA fitur33: DIAGNOSTIK REALTIME — menu beranda ⋮ > "Diagnostik realtime".
// Mengetes langganan realtime tiap tabel, hak baca (RLS), dan bucket storage, lalu menunjukkan penyebabnya.
(()=>{
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine();
const TB=[['messages','Chat pribadi'],['signals','Panggilan (WebRTC)'],['stories','Story'],['group_messages','Grup'],['friends','Teman'],['status','Online & mengetik']];
const q=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));

function probe(sb,t){return new Promise(ok=>{let d=0,ch;
 const end=(s,m)=>{if(d)return;d=1;try{sb.removeChannel(ch)}catch(e){}ok({s,m:m||''})};
 setTimeout(()=>end('TIMEOUT','Tidak ada balasan dari server Realtime (6 dtk)'),6000);
 try{ch=sb.channel('diag-'+t+'-'+Date.now().toString(36)).on('postgres_changes',{event:'*',schema:'public',table:t},()=>{})
  .subscribe((s,e)=>{if(s=='SUBSCRIBED')end(s);else if(['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(s))end(s,e&&e.message)})}
 catch(e){end('CHANNEL_ERROR',e.message)}})}

async function readTest(sb,t){try{const{error}=await sb.from(t).select('*',{head:true}).limit(1);return error?{ok:0,m:(error.code?error.code+' · ':'')+error.message}:{ok:1}}catch(e){return{ok:0,m:e.message}}}

async function bucket(sb,b,id){try{const{error}=await sb.storage.from(b).list(id,{limit:1});return error?{ok:0,m:error.message}:{ok:1}}catch(e){return{ok:0,m:e.message}}}

function tip(t,p,r){
 if(p.s=='SUBSCRIBED'&&r.ok)return '';
 if(!r.ok&&/42501|permission|policy|row-level/i.test(r.m))return 'RLS memblokir baca tabel ini → buat policy SELECT untuk pengguna login.';
 if(!r.ok&&/relation|schema cache|does not exist|42P01|PGRST205/i.test(r.m))return 'Tabel belum dibuat → jalankan file SQL tabel ini di Supabase.';
 if(p.s!='SUBSCRIBED')return 'Tabel belum masuk publikasi Realtime → jalankan realtime-fix.sql di Supabase SQL Editor.';
 return ''}

window.nxDiag=async()=>{
 const sb=SB(),me=ME();
 if(!sb||!me){const e=NX().err&&NX().err();return sheet(`<h3>Diagnostik realtime</h3><p class="mu" style="padding:0 16px">❌ Belum tersambung ke server online${e?': <b>'+q(e)+'</b>':''}. Masuk dengan akun email dulu.</p><div class="pad" style="flex:none"><button class="btn g" onclick="sheetX()">Tutup</button></div>`)}
 sheet(`<h3>Diagnostik realtime</h3><p class="mu" style="padding:0 16px" id="dgb">⏳ Mengecek ${TB.length} layanan…</p><div id="dgl" style="padding:8px 16px"></div><div class="pad" style="flex:none"><button class="btn g" onclick="sheetX()">Tutup</button></div>`);
 const res=await Promise.all(TB.map(async([t,n])=>{const[p,r]=await Promise.all([probe(sb,t),readTest(sb,t)]);return{t,n,p,r}}));
 const[bm,bs]=await Promise.all([bucket(sb,'media',me.id),bucket(sb,'stories',me.id)]);
 const live=NX().rt?NX().rt():{s:'',e:''};
 const row=(ok,n,m)=>`<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:13px;line-height:1.35"><span>${ok?'✅':'❌'}</span><span style="flex:1"><b>${q(n)}</b>${m?`<br><span class="mu">${m}</span>`:''}</span></div>`;
 let h=row(1,'Akun @'+me.u,'Sesi & profil valid');
 h+=row(live.s=='SUBSCRIBED','Kanal chat utama',live.s=='SUBSCRIBED'?'Terhubung realtime':q(live.e||live.s||'belum terhubung')+' · memakai cadangan polling 15 dtk');
 let bad=0;
 for(const x of res){const ok=x.p.s=='SUBSCRIBED'&&x.r.ok;if(!ok)bad++;
  const t=tip(x.t,x.p,x.r),det=ok?'Realtime & baca OK':[x.p.s!='SUBSCRIBED'?'Realtime: '+q(x.p.m||x.p.s):'',!x.r.ok?'Baca: '+q(x.r.m):''].filter(Boolean).join('<br>');
  h+=row(ok,x.n+' ('+x.t+')',det+(t?'<br>💡 '+t:''))}
 for(const[n,b]of[['Bucket media (file/video/suara)',bm],['Bucket stories',bs]]){if(!b.ok)bad++;h+=row(b.ok,n,b.ok?'Akses OK':q(b.m)+'<br>💡 Buat bucket & policy storage di Supabase.')}
 const turn=Array.isArray(window.NX_ICE)&&window.NX_ICE.some(i=>/^turns?:/.test(String(i.urls)));
 h+=row(turn,'TURN server (panggilan)',turn?'Terpasang':'Belum ada → panggilan di jaringan seluler sering gagal. Isi NX_ICE di config.js.');
 const l=document.getElementById('dgl'),b=document.getElementById('dgb');
 if(l)l.innerHTML=h;if(b)b.innerHTML=bad?`⚠️ ${bad} masalah ditemukan`:'✅ Semua layanan realtime siap'};

const hm=window.homeMenu;
window.homeMenu=()=>{hm();const h=document.querySelector('#sheet h3');if(h&&typeof sr=='function')h.insertAdjacentHTML('afterend',sr('🛰️','Diagnostik realtime','Cek chat, panggilan, story, grup','nxDiag()'))};
})();
