// NEXORA fitur75: layar "obrolan bersifat privat" saat info enkripsi diketuk.
// Hanya tampil bila chat benar-benar terenkripsi; selain itu pakai penjelasan lama (fitur45).
(()=>{
const info0=window.nxeInfo;if(!info0)return;
const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const ITEM=[
 ['M4 4h16v13H8l-4 4zM8 9h8M8 13h5','Pesan teks dan suara'],
 ['M5 4h4l2 5-3 2c1 3 3 5 5 6l2-3 5 2v4c-9 2-17-6-15-16z','Panggilan suara dan video'],
 ['M17 7v9a5 5 0 01-10 0V6a3.5 3.5 0 017 0v10a1.5 1.5 0 01-3 0V7','Foto, video, dan dokumen'],
 ['M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z','Berbagi lokasi'],
 ['M12 3a9 9 0 11-8 5M5 5h.01M12 8a4 4 0 11-4 4','Story']];
const ART=`<svg class="nx75a" viewBox="0 0 160 130" aria-hidden="true">
<path class="b" d="M26 12h82a18 18 0 0118 18v42a18 18 0 01-18 18H58l-28 22 4-23a18 18 0 01-26-17V30a18 18 0 0118-18z"/>
<circle class="d" cx="40" cy="51" r="6"/><circle class="d" cx="62" cy="51" r="6"/><circle class="d" cx="84" cy="51" r="6"/>
<path class="s" d="M104 74V62a18 18 0 0136 0v12"/><rect class="k" x="92" y="72" width="60" height="50" rx="12"/>
<circle class="h" cx="122" cy="92" r="6"/><path class="h" d="M119 94h6l3 16h-12z"/></svg>`;
const css=document.createElement('style');
css.textContent=`.nx75{text-align:center;padding:4px 24px 18px}
.nx75a{width:150px;max-width:50%;margin:6px auto 14px;display:block}
.nx75a .b{fill:#14b8c4}.nx75a .d{fill:#fff}.nx75a .k{fill:#fdf8ee}.nx75a .h{fill:#0b3b45}.nx75a .s{fill:none;stroke:#fdf8ee;stroke-width:9}
.nx75 h3{font-size:21px;line-height:1.3;margin:0 0 10px}.nx75 p{opacity:.72;font-size:14px;line-height:1.55;margin:0 0 14px}
.nx75 ul{list-style:none;margin:0 0 20px;padding:0;text-align:left}
.nx75 li{display:flex;align-items:center;gap:18px;padding:9px 4px;font-size:15px;opacity:.82}
.nx75 li svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.nx75 .btn{width:100%}`;
document.head.appendChild(css);
window.nxeInfo=async()=>{
 const ids=(window.NXO&&NXO.ids&&NXO.ids())||{},id=typeof cur=='undefined'?null:ids[cur];
 let peer=null;try{if(id&&window.NXE&&NXE.ready())peer=await NXE.peer(id)}catch(e){}
 if(!peer)return info0();
 sheet(`<div class="nx75">${ART}<h3>Obrolan dan teleponmu bersifat privat</h3>
<p>Enkripsi ujung-ke-ujung membuat isi pesan hanya bisa dibuka olehmu dan lawan bicaramu. Server ChatHub menyimpannya dalam bentuk teracak. Ini termasuk:</p>
<ul>${ITEM.map(x=>`<li>${svg(x[0])}<span>${x[1]}</span></li>`).join('')}</ul>
<button class="btn" id="nx75b">Pelajari selengkapnya</button></div>`);
 const b=document.getElementById('nx75b');if(b)b.onclick=info0};
})();
