// NEXORA fitur18: HAPUS CHAT & KOSONGKAN CHAT (tekan lama baris chat di beranda).
// Hanya menghapus di perangkat ini; lawan bicara tetap menyimpan pesannya.
(()=>{
const q=s=>String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'&quot;').replace(/</g,'&lt;');
const rm1=window.rowMenu;
window.rowMenu=n=>{
 rm1(n);
 const b=document.querySelector('#sheet.on .sbox'),h=b&&b.querySelector('h3');
 if(!b||!h||h.textContent!==n)return;
 b.insertAdjacentHTML('beforeend',
  sr('🧹','Kosongkan chat','Hapus semua pesan, chat tetap ada',`chAsk('${q(n)}',0)`)+
  sr('🗑️','Hapus chat','Hapus chat ini dari daftar',`chAsk('${q(n)}',1)`))};
// menu titik tiga di dalam chat
const cm1=window.cmenu;
window.cmenu=()=>{cm1();const b=document.querySelector('#sheet.on .sbox');if(!b||!cur||!C.some(x=>x.n==cur))return;
 b.insertAdjacentHTML('beforeend',sr('🗑️','Hapus chat','Hapus chat ini dari daftar',`chAsk('${q(cur)}',1)`))};
window.chAsk=(n,del)=>{
 const c=(M[n]||[]).length;
 sheet(`<h3>${del?'Hapus chat?':'Kosongkan chat?'}</h3><p class="mu" style="padding:0 16px">${c} pesan dengan <b>${esc(n)}</b> akan dihapus dari perangkat ini. Lawan bicaramu tetap menyimpan pesannya. Tindakan ini tidak bisa dibatalkan.</p><div class="pad" style="gap:8px;flex:none"><button class="btn" style="background:#e5384f" onclick="chGo('${q(n)}',${del?1:0})">${del?'Hapus chat':'Kosongkan chat'}</button><button class="btn g" onclick="sheetX()">Batal</button></div>`)};
window.chGo=(n,del)=>{
 sheetX();
 (M[n]||[]).forEach(m=>{try{payFid(m).forEach(bDel)}catch(e){}});
 M[n]=[];
 try{typeof fixP=='function'&&fixP(n)}catch(e){}
 const c=C.find(x=>x.n==n);
 if(del){
  C=C.filter(x=>x.n!=n);
  sS({hid:[...new Set([...(S().hid||[]),n])]});
  const d=S().f11||{},f=S().f8||{},o={};
  ['pin','fav'].forEach(k=>{if((d[k]||[]).includes(n))o[k]=d[k].filter(x=>x!=n)});
  if(Object.keys(o).length)sS({f11:{...d,...o}});
  if((f.ar||[]).includes(n))sS({f8:{...f,ar:f.ar.filter(x=>x!=n)}})}
 else if(c){c.m='';c.u=0}
 if(cur==n){if(del)closeChat();else draw()}
 save();list();
 if(typeof sbar=='function')sbar();
 T(del?'Chat dihapus':'Chat dikosongkan')};
})();
