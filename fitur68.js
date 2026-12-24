// NEXORA fitur68 — centang biru untuk akun yang disetujui
(()=>{
const css=document.createElement('style');
css.textContent='.vf68[data-b68="Kreator"]::after{content:"★";background:#9b5cff}.vf68[data-b68="Organisasi"]::after{content:"◆";background:#d99a00;border-radius:30%}.vf68::after{content:"✔";display:inline-grid;place-items:center;width:1.1em;height:1.1em;margin-left:.3em;border-radius:50%;background:#1d9bf0;color:#fff;font-size:.7em;vertical-align:middle}';
document.head.appendChild(css);
let V=new Map(),t=0;
// header "akbar / Online": bungkus namanya saja supaya badge menempel di nama
const bungkus=()=>document.querySelectorAll('.me48>span:last-child').forEach(p=>{const t=p.firstChild;
 if(t&&t.nodeType==3){const x=document.createElement('nx-n');p.insertBefore(x,t);x.appendChild(t)}});
const tandai=()=>(bungkus(),document.querySelectorAll('b,h3,h4,strong,nx-n')).forEach(e=>{
 const s=e.textContent.trim(),m=window.NXO&&NXO.mine&&NXO.mine(),u=m&&m.u,
  k=s[0]=='@'?V.get(s.slice(1).toLowerCase()):u&&s===u&&V.get(u.toLowerCase()); // tanpa @ hanya untuk nama sendiri
 e.classList.toggle('vf68',!!k);if(k)e.dataset.b68=k});
async function muat(){
 const sb=window.NXO&&NXO.sb&&NXO.sb();if(!sb||!(NXO.mine&&NXO.mine()))return setTimeout(muat,3000);
 const{data,error}=await sb.from('profiles').select('username,badge').eq('verified',true).limit(1000);
 if(error)console.warn('centang',error.message);
 else{V=new Map(data.map(x=>[x.username.toLowerCase(),x.badge||'Akun resmi']));tandai()}
}
new MutationObserver(()=>{clearTimeout(t);t=setTimeout(tandai,150)}).observe(document.body,{childList:true,subtree:true,characterData:true});
setTimeout(muat,3000);setInterval(()=>{if(window.NXO&&NXO.mine&&NXO.mine())muat()},60000);
})();
