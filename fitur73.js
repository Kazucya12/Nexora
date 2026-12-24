// NEXORA fitur73 — info enkripsi di atas chat
(()=>{
const css=document.createElement('style');
css.textContent=`.e73{align-self:center;flex:none;max-width:82%;margin:6px auto 12px;padding:10px 14px;border:1px solid var(--bd);border-radius:14px;background:var(--card);color:var(--mu);font:inherit;font-size:12.5px;line-height:1.45;text-align:center}
.e73 b{color:var(--ac)}.p73{padding:4px 22px 16px;text-align:center;max-height:70vh;overflow:auto}.p73 .ic{width:84px;height:84px;margin:6px auto 12px;border-radius:26px;display:grid;place-items:center;background:var(--ac);font-size:40px}.p73 ul{list-style:none;padding:0;margin:16px 0;text-align:left}.p73 li{padding:9px 0;display:flex;gap:14px}`;
document.head.appendChild(css);
const li=(i,t)=>`<li><span>${i}</span><span>${t}</span></li>`;
function panel(){
 sheet(`<div class="p73"><div class="ic">🔐</div><h3>Chat kamu dienkripsi ujung-ke-ujung</h3>
 <p class="mu">Pesan dikunci di HP kamu sebelum dikirim dan dibuka di HP penerima. Ini mencakup chat pribadi dan grup:</p>
 <ul>${li('💬','Pesan teks dan suara')}${li('📎','Foto, video, dan dokumen')}${li('📍','Berbagi lokasi')}</ul>
 <p class="mu" style="font-size:12px;text-align:left">Panggilan dienkripsi saat dikirim (WebRTC). Story juga dikunci untuk kontak yang boleh melihat. Reels dan saluran tidak termasuk. Info pengirim dan waktu kirim tetap tercatat di server. Cadangan kunci dilindungi password loginmu. Jika lawan bicara belum punya kunci, kamu bisa diminta mengirim tanpa enkripsi.</p>
 <button class="btn" onclick="sheetX()">Mengerti</button></div>`);
}
function pasang(){
 const e=document.getElementById('ms');
 if(!e||typeof cur!='string'||e.querySelector('.e73'))return;
 const grup=!!(C.find(x=>x.n==cur)||{}).gid;
 if(cur[0]!='@'&&!grup)return; // hanya chat online & grup
 const b=document.createElement('button');b.className='e73';
 b.innerHTML='🔒 Pesan di chat ini dienkripsi ujung-ke-ujung. <b>Pelajari selengkapnya</b>';
 b.onclick=panel;e.prepend(b);
}
new MutationObserver(pasang).observe(document.body,{childList:true,subtree:true});
})();
