// NEXORA fitur23: riwayat panggilan berupa timeline + layar panggilan layar penuh.
(()=>{
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PH=sv('<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"/>');
const VD=sv('<rect x="3" y="6" width="12" height="12" rx="3"/><path d="m15 10.5 6-3.5v10l-6-3.5"/>');
const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nama=c=>c.ps.length>1?c.ps.slice(0,2).join(', ')+(c.ps.length>2?' +'+(c.ps.length-2):''):(c.title||c.n);
const hari=t=>{const d=new Date(t),n=new Date(),k=new Date(n);k.setDate(n.getDate()-1);
 return d.toDateString()==n.toDateString()?'Hari ini':d.toDateString()==k.toDateString()?'Kemarin':d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'})};

window.tlCall=(id,type)=>{const c=callsL().find(x=>x.id==id);if(!c)return;
 if(c.ps.length>1)startCall({title:c.title||c.n,ps:c.ps,type,dir:'out'});else call(c.ps[0],type)};

window.p1=()=>{
 const L=callsL().filter(c=>cfl==0||(cfl==1&&c.dir=='miss')||(cfl==2&&c.dir=='in')||(cfl==3&&c.dir=='out'));
 let last='';
 const items=L.map(c=>{const h=hari(c.t),head=h!=last?`<div class="tl-day">${last=h}</div>`:'',miss=c.dir=='miss';
  return head+`<div class="tl-item ${miss?'miss':''}"><i class="tl-dot"></i><div class="tl-card">${av(c.ps[0],54)}
  <div class="tl-info"><b>${E(nama(c))}</b><span>${c.dir=='out'?'↗ Keluar':miss?'↙ Tak terjawab':'↙ Masuk'} · ${c.type=='video'?'Video':'Suara'}</span><small>${hm(c.t)}${c.dur?' · '+fmtD(c.dur):''}</small></div>
  <button class="tl-btn" aria-label="Panggilan suara" onclick="tlCall('${c.id}','audio')">${PH}</button><button class="tl-btn" aria-label="Panggilan video" onclick="tlCall('${c.id}','video')">${VD}</button></div></div>`}).join('');
 $('#p1').innerHTML=`<div class="top"><h3>Panggilan</h3><button class="ib" aria-label="Panggilan baru" onclick="sub('cpick')">${PH}</button><button class="ib" aria-label="Simulasi panggilan masuk" onclick="simIn()">🧪</button></div>
 <div class="chips tl-chips">${['Semua','Tak terjawab','Masuk','Keluar'].map((c,i)=>`<button class="chip ${i==cfl?'on':''}" onclick="cf(this,${i})">${c}</button>`).join('')}</div>
 <div class="body">${items?`<div class="tl">${items}</div>`:`<div class="empty" style="display:flex;padding:60px 24px;text-align:center">${PH.replace('<svg','<svg class="tl-empty"')}<b>Belum ada riwayat panggilan</b><span>Ketuk ikon telepon di atas untuk memulai panggilan.</span></div>`}</div>`};
if(typeof tab!='undefined'&&tab==1)p1();

// layar panggilan: tandai jumlah peserta & keadaan untuk tata letak
const ui9=window.ui;
window.ui=()=>{ui9();const o=$('#call');if(!o||!CL)return;
 o.classList.toggle('solo',CL.ps.length<2);o.classList.toggle('video',CL.type=='video');o.classList.toggle('ringing',CL.st!='live')};
})();
