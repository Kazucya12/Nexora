// NEXORA fitur53: viewer story — ukuran teks menyesuaikan panjang, media mengisi layar bila rasio mirip layar.
(()=>{
const s0=window.sshow;
window.sshow=function(){
 const r=s0.apply(this,arguments),o=document.getElementById('story');if(!o)return r;
 const t=o.querySelector('.stx');
 if(t){const n=(t.textContent||'').trim().length;t.style.setProperty('--fs53',(n<=30?40:n<=70?34:n<=140?28:n<=260?23:18)+'px')}
 const m=o.querySelector('.svb .sm');
 if(m){const f=()=>{const w=m.naturalWidth||m.videoWidth,h=m.naturalHeight||m.videoHeight;if(!w||!h)return;
   m.classList.toggle('fill52',Math.abs(Math.log((w/h)/(innerWidth/innerHeight)))<.3)};
  m.addEventListener('load',f);m.addEventListener('loadedmetadata',f);f()}
 return r};
})();
