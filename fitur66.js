// ChatHub fitur66: ikon chat polos, bisa diganti gambar dari galeri (tersimpan di HP ini)
(()=>{
const K='nxIkon';
const baca66=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}};
const orang="data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><circle cx='24' cy='19' r='8' fill='#cfe3ea'/><path d='M9 41c2-10 8-13 15-13s13 3 15 13z' fill='#cfe3ea'/></svg>");
const dasar=document.createElement('style'),pilihan=document.createElement('style');
// spesifisitas rendah supaya foto profil online tetap menang
dasar.textContent=`.av{color:transparent!important;text-shadow:none!important;background:url("${orang}") center/cover,#355866!important}`;
document.head.append(dasar,pilihan);
function lukis(){
  pilihan.textContent=Object.entries(baca66()).filter(([,d])=>/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(d))
    .map(([n,d])=>`#app .av[data-n="${CSS.escape(n)}"]{background:url("${d}") center/cover!important}`).join('')}
function simpan(n,d){
  const s=baca66();if(d)s[n]=d;else delete s[n];
  try{localStorage.setItem(K,JSON.stringify(s));lukis();return true}catch(e){T('Penyimpanan penuh, gambar tidak disimpan');return false}}
let nama='';
const input=document.createElement('input');input.type='file';input.accept='image/*';input.hidden=true;document.body.appendChild(input);
input.onchange=()=>{
  const f=input.files[0],n=nama;input.value='';if(!f)return;
  const img=new Image(),u=URL.createObjectURL(f);
  img.onload=()=>{
    const c=document.createElement('canvas'),s=Math.min(img.width,img.height);c.width=c.height=192;
    c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,192,192);
    URL.revokeObjectURL(u);if(simpan(n,c.toDataURL('image/jpeg',.85)))T('Ikon chat diganti')};
  img.onerror=()=>{URL.revokeObjectURL(u);T('Gambar tidak bisa dibuka')};
  img.src=u};
window.pilih66=()=>{sheetX();input.click()};
window.hapus66=()=>{sheetX();simpan(nama,'')};
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('#chat .av[data-n]');
  if(!a||a.closest('#ms'))return;
  e.stopPropagation();e.preventDefault();nama=a.dataset.n;
  sheet('<h3>Ikon chat</h3>'+sr('🖼️','Pilih dari galeri','Hanya terlihat di HP ini','pilih66()')+(baca66()[nama]?sr('🗑️','Hapus gambar','','hapus66()'):''))},true);
lukis();
})();
