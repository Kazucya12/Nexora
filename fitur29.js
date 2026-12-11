// NEXORA fitur29: balasan story ikut membawa gambar story (thumbnail kecil) ke pesan,
// jadi pemilik story melihat story apa yang dibalas.
(()=>{
const OK=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
let pend=null;
const st=document.createElement('style');
st.textContent='.qt .qst{display:block;max-width:120px;max-height:150px;border-radius:8px;margin-bottom:4px;object-fit:cover}';
document.head.appendChild(st);

function thumb(src){return new Promise(res=>{
 if(!src)return res(null);
 const im=new Image(),to=setTimeout(()=>res(null),2500);
 im.crossOrigin='anonymous';
 im.onload=()=>{clearTimeout(to);try{
  const r=Math.min(1,150/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*r)),h=Math.max(1,Math.round(im.naturalHeight*r)),
  c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);
  const d=c.toDataURL('image/jpeg',.55);res(OK.test(d)&&d.length<30000?d:null)}catch(e){res(null)}};
 im.onerror=()=>{clearTimeout(to);res(null)};
 im.src=src})}

const tb=window.tambah;
window.tambah=(n,m,l)=>{
 if(pend&&m&&typeof m.q=='string'&&m.q.indexOf('↩ Story')==0){m={...m,sth:pend};pend=null}
 return tb(n,m,l)};

const rp=window.srp;
window.srp=async()=>{
 const s=typeof SV!='undefined'&&SV&&SV.L&&SV.L[SV.i];
 if(s&&s.type=='foto'&&s.d){
  const t=await thumb(s.d);
  pend=(t&&typeof SV!='undefined'&&SV&&SV.L&&SV.L[SV.i]===s)?t:null}
 try{return rp()}finally{pend=null}};
})();
