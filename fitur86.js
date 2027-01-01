// fitur86: pilihan nada dering & nada notifikasi (dibuat dengan WebAudio, tanpa file tambahan)
(()=>{
const N={C5:523,D5:587,E5:659,F5:698,G5:784,A5:880,B5:988,C6:1047,E6:1319,G6:1568};
// tiap nada: [frekuensi, mulai(dtk), panjang(dtk)]
const urut=(s,d,p=d)=>s.split(' ').map((n,i)=>[N[n]||0,i*d,p]).filter(x=>x[0]);
const DERING={asli:['Bawaan ChatHub'],
 marimba:['Marimba',urut('E5 G5 C6 G5 E6 C6 G5 C6',.16,.3),'sine',2.2],
 klasik:['Telepon klasik',[...Array(20)].map((_,i)=>[i%2?480:440,i*.05+(i>9?.3:0),.05]),'square',2.4],
 lonceng:['Lonceng',urut('C6 G5 E5 G5 C6 _ C6',.28,.8),'sine',2.8],
 digital:['Digital',urut('A5 C6 E6 _ A5 C6 E6',.11,.1),'square',1.6],
 santai:['Santai',urut('C5 E5 G5 B5 A5 G5',.32,.6),'triangle',3],
 ceria:['Ceria',urut('G5 E5 G5 A5 G5 C6 _ E6 C6',.14,.18),'triangle',2]};
const NOTIF={ding:['Ding',[[1319,0,.5]],'sine'],ganda:['Ketuk ganda',urut('A5 A5',.12,.09),'sine'],
 pop:['Pop',[[420,0,.06],[840,.05,.09]],'sine'],kristal:['Kristal',urut('E6 G6 C6',.08,.4),'sine'],
 naik:['Naik',urut('C5 E5 G5 C6',.07,.14),'triangle'],kayu:['Kayu',urut('D5 A5',.1,.08),'triangle'],
 retro:['Retro',urut('B5 E6',.09,.2),'square'],senyap:['Senyap',[],'sine']};
const get=()=>{try{return{dering:'asli',notif:'ding',vol:70,getar:1,...JSON.parse(localStorage.getItem('nx86'))}}catch(e){return{dering:'asli',notif:'ding',vol:70,getar:1}}};
const set=o=>{try{localStorage.setItem('nx86',JSON.stringify({...get(),...o}))}catch(e){}};
let ac;const ctx=()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.state=='suspended'&&ac.resume();return ac};
document.addEventListener('pointerdown',()=>{try{ctx()}catch(e){}},{once:true,capture:true});
function main(nada){const[,not,tipe]=nada,a=ctx(),g=a.createGain(),t=a.currentTime+.02,keras=get().vol/100*(tipe=='square'?.12:.4);g.connect(a.destination);
 not.forEach(([f,s,d])=>{const o=a.createOscillator(),e=a.createGain();o.type=tipe;o.frequency.value=f;
  e.gain.setValueAtTime(0,t+s);e.gain.linearRampToValueAtTime(keras,t+s+.01);e.gain.exponentialRampToValueAtTime(.001,t+s+d);o.connect(e).connect(g);o.start(t+s);o.stop(t+s+d+.02)});
 return()=>g.disconnect()}
let henti=null;
const stop=()=>{henti&&henti();henti=null};
function dering(k){stop();const d=DERING[k]||DERING.asli;
 if(!d[1]){const a=new Audio('nada-dering.wav');a.loop=true;a.volume=get().vol/100;a.play()?.catch(()=>{});henti=()=>a.pause();return}
 let s=main(d);const t=setInterval(()=>{s();s=main(d)},d[3]*1000+500);henti=()=>{clearInterval(t);s()}}
const notif=k=>{const n=NOTIF[k||get().notif];n&&n[1].length&&main(n)};
// dering panggilan masuk memakai pilihan pengguna
const lama=window.tone;
if(lama){const baru=k=>{baru.stop();if(k!='in')return lama(k);dering(get().dering);get().getar&&navigator.vibrate&&navigator.vibrate([500,300,500,300,500])};
 baru.stop=()=>{stop();navigator.vibrate&&navigator.vibrate(0);lama.stop()};window.tone=baru}
// bunyi saat banner notifikasi pesan muncul
new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>n.classList?.contains('pc28')))){notif();get().getar&&navigator.vibrate&&navigator.vibrate(80)}}).observe(document.body,{childList:true,subtree:true});
// ---------- halaman pengaturan ----------
const baris=(jenis,k,nama,aktif)=>`<button class="row" data-${jenis}="${k}"><span class="m"><b>${nama}</b></span><span>${aktif?'●':'○'}</span></button>`;
let coba=0;
const diam=()=>{clearTimeout(coba);stop()};
window.nada86=()=>{
 const o=get(),bd=q=>document.querySelector(q),y=bd('#sub.on .body')?.scrollTop||0;
 hal2('Notifikasi & nada dering',`<div id="n86"><div class="sec">Volume</div><div style="padding:0 16px"><input id="v86" type="range" min="0" max="100" value="${o.vol}" style="width:100%" aria-label="Volume"></div>
  ${baris('g','1','Getar',o.getar)}<div class="sec">Nada dering</div>${Object.entries(DERING).map(([k,v])=>baris('d',k,v[0],o.dering==k)).join('')}
  <div class="sec">Nada notifikasi</div>${Object.entries(NOTIF).map(([k,v])=>baris('n',k,v[0],o.notif==k)).join('')}</div>`);
 bd('#sub .body').scrollTop=y;
 bd('#v86').onchange=e=>{set({vol:+e.target.value});notif()};
 bd('#n86').onclick=e=>{const b=e.target.closest('button');if(!b)return;diam();const d=b.dataset;
  if(d.g){set({getar:get().getar?0:1});nada86()}
  else if(d.d){set({dering:d.d});nada86();dering(d.d);coba=setTimeout(stop,5000)}
  else{set({notif:d.n});nada86();notif(d.n)}}};
// hentikan contoh saat keluar halaman
new MutationObserver(()=>{if(!document.querySelector('#sub.on #n86')&&coba){diam();coba=0}}).observe(document.querySelector('#sub'),{attributes:true,childList:true});
const r0=window.render;
const pasang=()=>{const c=document.querySelector('#p3 .card');c&&!document.querySelector('#r86')&&c.insertAdjacentHTML('afterend','<button class="row" id="r86" onclick="nada86()"><span class="ico">🎵</span><span class="m"><b>Notifikasi & nada dering</b><span class="mu">Pilih bunyi dering dan pesan</span></span></button>')};
window.render=(...a)=>{r0&&r0(...a);pasang()};pasang();
})();
