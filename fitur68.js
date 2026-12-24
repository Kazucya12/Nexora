// NEXORA fitur68 — centang biru untuk akun yang disetujui
(()=>{
const css=document.createElement('style');
css.textContent='.vf68[data-b68="Kreator"]::after{content:"★";background:#9b5cff}.vf68[data-b68="Organisasi"]::after{content:"◆";background:#d99a00;border-radius:30%}.vf68::after{content:"✔";display:inline-grid;place-items:center;width:1.1em;height:1.1em;margin-left:.3em;border-radius:50%;background:#1d9bf0;color:#fff;font-size:.7em;vertical-align:middle}';
document.head.appendChild(css);
let V=new Map(),t=0;
const tandai=()=>document.querySelectorAll('#app b,#app h3,#app h4').forEach(e=>{
 const s=e.textContent.trim(),k=s[0]=='@'&&V.get(s.slice(1).toLowerCase());
 e.classList.toggle('vf68',!!k);if(k)e.dataset.b68=k});
async function muat(){
 const sb=window.NXO&&NXO.sb&&NXO.sb();if(!sb)return;
 const{data,error}=await sb.from('profiles').select('username,badge').eq('verified',true).limit(1000);
 if(!error){V=new Map(data.map(x=>[x.username.toLowerCase(),x.badge||'Akun resmi']));tandai()}
}
new MutationObserver(()=>{clearTimeout(t);t=setTimeout(tandai,150)}).observe(document.body,{childList:true,subtree:true,characterData:true});
setTimeout(muat,3000);setInterval(muat,60000);
})();
