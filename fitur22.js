// ChatHub fitur22 — logo, ilustrasi onboarding, tombol mode terang/gelap
(()=>{
const N='<svg viewBox="0 0 100 100" aria-label="ChatHub"><path d="M16 22h68v46H46L28 82V68H16ZM34 45h.1M50 45h.1M66 45h.1"/></svg>';
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute"><linearGradient id="nxs" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop stop-color="#fff"/><stop offset=".55" stop-color="#b9c8e8"/><stop offset="1" stop-color="#4d8bff"/></linearGradient></svg>');
document.querySelectorAll('.logo').forEach(l=>l.innerHTML=N);
const I={'💬':'M-30-20h60v38h-34l-16 14v-14h-10z','🛡️':'M0-34l30 12v18c0 20-14 30-30 38-16-8-30-18-30-38v-18zM-12 0l9 9 17-18','✨':'M0-34l9 25 25 9-25 9-9 25-9-25-25-9 25-9z'};
const art=d=>`<svg viewBox="0 0 320 320" aria-hidden="true"><defs><radialGradient id="nxg" cx=".5" cy=".12" r=".9"><stop stop-color="#bfe0ff"/><stop offset=".22" stop-color="#3d7bff"/><stop offset=".7" stop-color="#0b1740"/><stop offset="1" stop-color="#060b1c"/></radialGradient></defs><circle cx="160" cy="170" r="118" fill="url(#nxg)"/><ellipse cx="160" cy="180" rx="150" ry="42" fill="none" stroke="#8fb4ff" stroke-opacity=".35" transform="rotate(-14 160 180)"/><rect x="106" y="116" width="108" height="108" rx="30" fill="#ffffff26" stroke="#ffffff70"/><path transform="translate(160 170)" d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const h=$('#hero'),paint=()=>{const d=I[h.textContent.trim()];if(d)h.innerHTML=art(d)};
new MutationObserver(paint).observe(h,{childList:true});paint();
const b=document.createElement('button');b.id='nxmode';b.setAttribute('aria-label','Ganti mode terang atau gelap');$('#app').appendChild(b);
const r=document.documentElement,sync=()=>{const l=r.dataset.theme=='light';b.textContent=l?'🌙':'☀️';document.querySelector('meta[name=theme-color]').content=l?'#ffffff':'#050914'};
b.onclick=()=>tema({t:r.dataset.theme=='light'?'dark':'light'});
new MutationObserver(sync).observe(r,{attributes:true,attributeFilter:['data-theme']});sync();
})();
// beranda: tombol cari, story horizontal (cermin tab Status), indikator online
(()=>{
const main=$('#main'),chat=$('#chat');
function home(){const t=$('#p0 .top'),body=$('#p0 .body'),cam=$('#p0 [aria-label="Kamera"]');
 if(t&&cam&&!$('#nxcari'))cam.insertAdjacentHTML('beforebegin','<button class="ib n11" id="nxcari" aria-label="Cari obrolan"><svg class="li" viewBox="0 0 24 24"><path d="M4 10a6 6 0 1 0 12 0a6 6 0 1 0-12 0M15 15l6 6"/></svg></button>'),$('#nxcari').onclick=()=>$('#q').focus();
 const src=$('#p4 .stories');if(!body||!src)return;let h=$('#p0 .hs');
 if(!h){h=document.createElement('div');h.className='stories hs';h.setAttribute('data-noswipe','');body.prepend(h)}
 if(h.dataset.src!==src.innerHTML){h.dataset.src=src.innerHTML;h.innerHTML=src.innerHTML}}
new MutationObserver(home).observe(main,{childList:true,subtree:true});home();
new MutationObserver(()=>{const w=chat.querySelector('.who');if(!w)return;const on=/online|mengetik/i.test(w.lastElementChild.textContent);if(w.hasAttribute('data-on')!=on)w.toggleAttribute('data-on',on)}).observe(chat,{childList:true,subtree:true,characterData:true});
})();
