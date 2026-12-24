// NEXORA fitur63: 9 gaya tampilan, masing-masing dengan ikon sendiri.
(()=>{
const G=[["Galaksi Biru", 0, "#030716"], ["Ungu Royal", 0, "#12062b"], ["Emas Mewah", 0, "#0b0906"], ["Pink Manis", 1, "#fff5f9"], ["Teal Kosmik", 0, "#021412"], ["Langit Biru", 1, "#f3f9ff"], ["Api Jingga", 0, "#140703"], ["Kristal Indigo", 0, "#080a24"], ["Daun Hijau", 0, "#03130a"]],r=document.documentElement,K='nexora_gaya';
const ambil=()=>+localStorage.getItem(K)||0,plugin=()=>window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&Capacitor.Plugins.NxBridge;
function terap(){const n=ambil(),g=G[n-1];if(!g)return;const u='ikon-tema'+n+'.png';
 r.dataset.gaya=n;r.dataset.theme=g[1]?'light':'dark';r.style.removeProperty('--ac');r.style.setProperty('--ik63','url("'+new URL(u,location.href).href+'")');
 const m=document.querySelector('meta[name=theme-color]');m&&(m.content=g[2]);
 document.querySelectorAll('link[rel=apple-touch-icon],link[rel=icon]').forEach(l=>l.href=u);
 let s=document.getElementById('sp63');const c=document.querySelector('#splash .c49');
 if(!s&&c){c.insertAdjacentHTML('afterbegin','<img id="sp63" alt="">');s=document.getElementById('sp63')}s&&(s.src=u)}
function lepas(){localStorage.removeItem(K);delete r.dataset.gaya}
// memilih Terang/Gelap/warna aksen lama = kembali ke tampilan bawaan
const tm=window.tema;window.tema=o=>{if(o&&(o.t||o.ac))lepas();tm(o);terap()};
matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>setTimeout(terap));
window.pilih63=n=>{if(n){localStorage.setItem(K,n);terap()}else{lepas();tema({})}halaman()};
window.ikon63=()=>plugin().setIcon({id:ambil()}).then(()=>T('Ikon aplikasi diganti')).catch(()=>T('Gagal mengganti ikon. Pasang APK versi terbaru.'));
function halaman(){const s=$('#sub'),n=ambil();s.classList.add('on');
 s.innerHTML='<div class="top"><button class="ib" aria-label="Kembali" onclick="$(\'#sub\').classList.remove(\'on\')">←</button><h3>Tampilan & ikon</h3></div><div class="body"><div class="pad"><div class="g63">'
 +G.map((g,i)=>'<button aria-pressed="'+(n==i+1)+'" onclick="pilih63('+(i+1)+')"><img src="ikon-tema'+(i+1)+'.png" alt="">'+g[0]+'</button>').join('')+'</div>'
 +(plugin()?'<button class="btn" onclick="ikon63()">Pakai sebagai ikon aplikasi</button><p class="mu">Di sebagian HP, aplikasi tertutup sebentar dan pintasan di layar utama perlu dipasang ulang.</p>':'')
 +'<button class="btn g" onclick="pilih63(0)">Kembali ke tampilan bawaan</button></div></div>'}
const su=window.sub,baris='<button class="row" id="%ID" onclick="sub(\'gaya\')"><span class="ico">🎨</span><span class="m"><b>Tampilan & ikon</b><span class="mu">9 pilihan gaya</span></span>›</button>';
window.sub=k=>{if(k=='gaya')return halaman();su(k);const b=$('#sub.on .body');if(k=='tema'&&b)b.insertAdjacentHTML('afterbegin',baris.replace('%ID','g63s'))};
const p=$('#p3'),pasang=()=>{const b=p.querySelector('.body');if(b&&!document.getElementById('g63p'))b.insertAdjacentHTML('afterbegin',baris.replace('%ID','g63p'))};
new MutationObserver(pasang).observe(p,{childList:true,subtree:true});pasang();terap();
})();
