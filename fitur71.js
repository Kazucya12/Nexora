// NEXORA fitur71 — panel admin (hak akses dicek di server)
(()=>{
const sb=()=>window.NXO&&NXO.sb&&NXO.sb();
const h=s=>String(s??'-').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function panel(){
 const{data,error}=await sb().rpc('admin_data');
 if(error)return T('Gagal memuat: '+error.message);
 const P=data.pengajuan,L=data.laporan;
 sheet(`<h3>Panel admin</h3><div style="max-height:65vh;overflow:auto;padding:0 16px 16px">
 <p class="mu">Pengajuan verifikasi (${P.length})</p>${P.map(p=>`<div style="padding:8px 0"><b>@${h(p.u)}</b> · ${h(p.jenis)} · ${h(p.status)}
 <div style="display:flex;gap:8px;margin-top:6px"><button class="btn" data-id="${h(p.id)}" data-s="disetujui">Setujui</button><button class="btn g" data-id="${h(p.id)}" data-s="ditolak">Tolak</button></div></div>`).join('')||'<p>Belum ada</p>'}
 <p class="mu">Laporan (${L.length})</p>${L.map(l=>`<div style="padding:6px 0"><b>@${h(l.terlapor)}</b> — ${h(l.alasan)}<br><span class="mu">dari @${h(l.dari)}</span></div>`).join('')||'<p>Belum ada</p>'}</div>`);
 document.querySelectorAll('#sheet [data-s]').forEach(b=>b.onclick=async()=>{b.disabled=true;
  const{error}=await sb().rpc('admin_verif',{uid:b.dataset.id,hasil:b.dataset.s});
  if(error){b.disabled=false;return T('Gagal: '+error.message)}panel()});
}
let cek=false;
new MutationObserver(async()=>{
 const t=[...document.querySelectorAll('#sheet.on h3')].find(e=>e.textContent.includes('Verifikasi akun'));
 if(!t||cek||document.getElementById('adm71')||!sb())return;cek=true;
 try{const{data}=await sb().rpc('is_admin');
  if(data===true&&t.isConnected&&!document.getElementById('adm71')){const b=document.createElement('button');b.id='adm71';b.className='btn g';b.textContent='🛡️ Panel admin';b.style.cssText='margin:0 16px 8px';b.onclick=panel;t.after(b)}
 }finally{setTimeout(()=>cek=false,1000)}
}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
