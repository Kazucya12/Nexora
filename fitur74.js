// NEXORA fitur74: durasi story yang santai & sesuai pilihan (menggantikan timer fitur2/35/36).
// Lagu dipilih (10/15/30 dtk) -> persis segitu, untuk foto, teks, maupun video (video diulang).
// Tanpa lagu: foto 7 dtk, teks 7-14 dtk sesuai panjang, video sepanjang videonya, audio sendiri maks. 30 dtk.
(()=>{
const q=s=>document.querySelector(s);
const VOICE=/^🎙️ \d+:\d\d/,MARK=/\u2063([\u200b\u200c\u200d\u2060]+)\u2063/,Z='\u200b\u200c\u200d\u2060';
// detik pilihan tersimpan sebagai penanda tak terlihat "id:detik" (lihat fitur36)
function picked(s){
 const m=MARK.exec(String(s.cap||''))||MARK.exec(String(s.text||''));if(!m||m[1].length%4)return 0;
 let o='';for(let i=0;i<m[1].length;i+=4){let n=0;for(let j=0;j<4;j++)n=n*4+Z.indexOf(m[1][i+j]);o+=String.fromCharCode(n)}
 const d=/:(\d{1,2})$/.exec(o);return d?Math.min(Math.max(+d[1]||15,5),30):0}
const css=document.createElement('style');
css.textContent='@keyframes nx74{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:none}}#story .sv:not(.ed) .svb{animation:nx74 .35s ease-out}';
document.head.appendChild(css);
const show0=window.sshow;
window.sshow=()=>{
 show0();
 if(!SV)return;
 const s=SV.L[SV.i];if(!s||VOICE.test(String(s.text||'')))return; // status suara tetap diatur fitur35
 clearInterval(SV.iv);
 const me=SV,i=SV.i,D=picked(s),plain=String(s.text||'').replace(MARK,'').length;
 let t=0,wait=0,last=Date.now();
 const id=setInterval(()=>{
  const now=Date.now(),dt=Math.min(now-last,200);last=now;
  if(SV!==me||SV.i!==i||SV.L[i]!==s){clearInterval(id);return}
  if(SV.hold||q('#sheet.on')||document.hidden)return;
  const v=q('#story video'),a=q('#story audio'),img=q('#story .svb img.sm'),bar=q('#story .sp2 i:nth-child('+(i+1)+') b');
  // tunggu media siap supaya waktunya tidak habis saat masih memuat (maks. 8 dtk)
  const gagal=[...document.querySelectorAll('#story b')].some(b=>b.textContent=='Lagu tidak tersedia');
  const siap=(!v||v.readyState>=2)&&(!img||img.complete)&&(!D||gagal||(a&&a.currentTime>0));
  if(!siap&&wait<8000){wait+=dt;return}
  if(a&&D)a.loop=true;
  let p;
  if(D){if(v){v.loop=true;v.muted=true}t+=dt;p=t/(D*1e3)}
  else if(v){
   if(isFinite(v.duration)&&v.duration>0)p=v.ended?1:v.currentTime/v.duration;
   else{t+=dt;p=v.ended?1:v.readyState<2?t/7e3:Math.min(t/3e4,1)}}
  else{
   let ms=s.type=='teks'?Math.min(14e3,7e3+Math.max(0,plain-40)*60):7e3;
   if(a&&isFinite(a.duration)&&a.duration>0){a.loop=true;ms=Math.min(Math.max(a.duration*1e3,7e3),3e4)}
   else if(s.mus>=0)ms=Math.max(ms,1e4);
   t+=dt;p=t/ms}
  if(bar)bar.style.width=Math.min(100,p*100)+'%';
  if(p>=1){clearInterval(id);sgo(1)}},50);
 SV.iv=id};
})();
