// NEXORA fitur30: penyempurnaan APK — tombol kembali, banner offline, sembunyikan fitur yang belum online, mode ringan.
(()=>{
const NATIVE=!!window.Capacitor&&location.hostname==='localhost';
// Fitur yang BELUM online (masih lokal/simulasi). Kosongkan array ini kalau sudah dibuat online.
const HIDE=['pollNew','boardOpen','gameSheet'];
// Mode ringan di APK: matikan blur (backdrop-filter) yang berat di HP kelas menengah.
const LIGHT=true;

const css=[];
if(HIDE.length){css.push(HIDE.map(f=>`[onclick*="${f}("]`).join(',')+(HIDE.includes('boardOpen')?',.bdbar':'')+'{display:none!important}')}
if(NATIVE&&LIGHT)css.push('*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}');
css.push('#nxoff{position:fixed;top:0;left:0;right:0;z-index:99999;padding:calc(env(safe-area-inset-top,0px) + 6px) 12px 6px;background:#b3261e;color:#fff;font:600 12px/1.3 system-ui,sans-serif;text-align:center;transform:translateY(-110%);transition:transform .25s;pointer-events:none}#nxoff.on{transform:none}');
const st=document.createElement('style');st.textContent=css.join('\n');document.head.appendChild(st);

// banner offline
const bn=document.createElement('div');bn.id='nxoff';bn.textContent='📡 Tidak ada internet · pesan terkirim saat online';
document.body.appendChild(bn);
const upd=()=>bn.classList.toggle('on',!navigator.onLine);
addEventListener('online',upd);addEventListener('offline',upd);upd();

// tombol kembali Android: tutup layar dulu, di beranda tekan 2x untuk keluar
const A=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;
if(NATIVE&&A&&A.addListener){let t=0;
 A.addListener('backButton',e=>{
  if(e&&e.canGoBack){history.back();return}
  const n=Date.now();
  if(n-t<2000){A.exitApp&&A.exitApp()}
  else{t=n;if(typeof T=='function')T('Tekan sekali lagi untuk keluar')}})}
})();
