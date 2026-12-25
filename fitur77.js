// NEXORA fitur77: alat edit foto ala Instagram — filter (bisa digeser), atur, gambar, potong/putar.
(()=>{
const q=s=>document.querySelector(s);
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TOOL=[['filter','Filter',svg('<circle cx="9" cy="9" r="6"/><circle cx="15" cy="9" r="6"/><circle cx="12" cy="15" r="6"/>')],
 ['atur','Atur',svg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>')],
 ['gambar','Gambar',svg('<path d="m4 20 4-1L20 7l-3-3L5 16zM14 7l3 3"/>')],
 ['potong','Potong',svg('<path d="M6 2v16h16M2 6h16v16"/>')]];
// nama, kecerahan, kontras, saturasi, sepia, hitam-putih (persen)
const F=[['Normal',100,100,100,0,0],['Cerah',112,105,115,0,0],['Hangat',105,100,115,30,0],['Sejuk',103,108,80,0,0],['Senja',103,95,130,45,0],
 ['Pudar',112,82,75,10,0],['Tajam',100,128,120,0,0],['Vintage',105,90,85,55,0],['Mono',105,110,100,0,100],['Noir',90,145,100,0,100]];
const ADJ=[['b','Kecerahan',50,150],['c','Kontras',50,150],['s','Saturasi',0,200],['w','Kehangatan',0,60],['v','Vinyet',0,100]];
const COL=['#ffffff','#111111','#ff3b5c','#ffb020','#ffe84d','#2fd58a','#27b0e8','#9b5cff'],PEN=[['pena','Pena'],['neon','Neon'],['stabilo','Stabilo'],['hapus','Penghapus']];
let cur='',col=COL[0],pen='pena',size=12,tmr;
const init=()=>({f:0,b:100,c:100,s:100,w:0,v:0,str:[],orig:SN.d});
const vals=x=>{const p=F[x.f];return[p[1]*x.b/100,p[2]*x.c/100,p[3]*x.s/100,Math.min(100,p[4]+x.w),p[5]]};
const css=a=>`brightness(${a[0]}%) contrast(${a[1]}%) saturate(${a[2]}%) sepia(${a[3]}%) grayscale(${a[4]}%)`;

const st=document.createElement('style');
st.textContent=`#story .erail .eb{width:46px;height:46px}#story .erail{max-height:calc(100dvh - 190px);overflow-y:auto;scrollbar-width:none}
#nxdraw,#nxvig{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#story.nxpen #nxdraw{pointer-events:auto;touch-action:none;z-index:2}#story .estage{touch-action:none}
#nxp77{display:flex;flex-direction:column;gap:8px}#nxp77:empty{display:none}
.nxrow{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;align-items:center;flex:none}.nxrow>*{flex:none}
.nxfl{border:0;background:none;color:#fff;font-size:11px;padding:0;text-shadow:0 1px 4px #000}
.nxfl i{display:block;width:58px;height:58px;border-radius:14px;background-size:cover;background-position:center;margin-bottom:4px;border:2px solid transparent}.nxfl.on i{border-color:#fff}
.nxsl{display:flex;gap:10px;align-items:center;color:#fff;font-size:12px;text-shadow:0 1px 4px #000}.nxsl span{width:80px}.nxsl input{flex:1}
#nxname{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%);color:#fff;font:800 26px sans-serif;text-shadow:0 2px 12px #000;pointer-events:none;z-index:4}`;
document.head.appendChild(st);

function apply(){
 const x=SN.fx,im=q('#eimg'),v=q('#nxvig');if(!x||!im)return;
 im.style.filter=css(vals(x));
 if(v)v.style.background=`radial-gradient(ellipse,transparent 45%,rgba(0,0,0,${x.v/100}) 115%)`}
function strokes(g,W,H,L){
 L.forEach(s=>{g.save();g.lineCap=g.lineJoin='round';g.lineWidth=s.w*W;g.strokeStyle=s.c;
  if(s.p=='neon'){g.shadowColor=s.c;g.shadowBlur=s.w*W*1.5;g.strokeStyle='#fff'}
  if(s.p=='stabilo'){g.globalAlpha=.4;g.lineWidth=s.w*W*2.5}
  if(s.p=='hapus'){g.globalCompositeOperation='destination-out';g.lineWidth=s.w*W*2.5}
  g.beginPath();s.d.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*W,p[1]*H));if(s.d.length==1)g.lineTo(s.d[0][0]*W+.1,s.d[0][1]*H);g.stroke();g.restore()})}
const redraw=()=>{const c=q('#nxdraw');if(!c)return;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);strokes(g,c.width,c.height,SN.fx.str)};

// cadangan bila perangkat tidak mendukung ctx.filter
function manual(g,W,H,a){
 const d=g.getImageData(0,0,W,H),p=d.data,[b,c,s,se,gr]=a.map(n=>n/100);
 for(let i=0;i<p.length;i+=4){let r=p[i]*b,G=p[i+1]*b,B=p[i+2]*b;
  r=(r-127.5)*c+127.5;G=(G-127.5)*c+127.5;B=(B-127.5)*c+127.5;
  let l=.213*r+.715*G+.072*B;r=l+(r-l)*s;G=l+(G-l)*s;B=l+(B-l)*s;
  if(se){const R=.393*r+.769*G+.189*B,Y=.349*r+.686*G+.168*B,Z=.272*r+.534*G+.131*B;r+=(R-r)*se;G+=(Y-G)*se;B+=(Z-B)*se}
  if(gr){l=.213*r+.715*G+.072*B;r+=(l-r)*gr;G+=(l-G)*gr;B+=(l-B)*gr}
  p[i]=r;p[i+1]=G;p[i+2]=B}
 g.putImageData(d,0,0)}
// dipanggil bake() di fitur24 sebelum teks & stiker ditempel
window.nxBase=im=>{
 const x=SN.fx;if(!x)return null;const a=vals(x);
 if(!x.str.length&&!x.v&&css(a)==css([100,100,100,0,0]))return null;
 const W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 if('filter' in g){g.filter=css(a);g.drawImage(im,0,0);g.filter='none'}else{g.drawImage(im,0,0);manual(g,W,H,a)}
 if(x.v){g.save();g.translate(W/2,H/2);g.scale(W/2,H/2);const r=g.createRadialGradient(0,0,.55,0,0,1.45);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,`rgba(0,0,0,${x.v/100})`);g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore()}
 if(x.str.length){const l=document.createElement('canvas');l.width=W;l.height=H;strokes(l.getContext('2d'),W,H,x.str);g.drawImage(l,0,0)}
 return c};

// potong & putar (dari foto yang sedang tampil)
function geo(kind){
 const im=q('#eimg');if(!im||!im.naturalWidth)return;const x=SN.fx;
 if(kind=='asli'){SN.d=x.orig}else{
  const W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas'),g=c.getContext('2d');
  if(kind=='putar'){c.width=H;c.height=W;g.translate(H,0);g.rotate(Math.PI/2);g.drawImage(im,0,0)}
  else if(kind=='balik'){c.width=W;c.height=H;g.translate(W,0);g.scale(-1,1);g.drawImage(im,0,0)}
  else{const r=+kind,w=Math.min(W,H*r),h=w/r;c.width=Math.round(w);c.height=Math.round(h);g.drawImage(im,(W-w)/2,(H-h)/2,w,h,0,0,c.width,c.height)}
  SN.d=c.toDataURL('image/jpeg',.92)}
 if(x.str.length){x.str=[];T('Coretan dihapus karena bentuk foto berubah')}
 scomp()}

function panel(){
 const p=q('#nxp77'),ep=q('#story .epanel'),x=SN.fx;if(!p)return;
 q('#story').classList.toggle('nxpen',cur=='gambar');
 if(ep)ep.style.display=cur?'none':'';
 document.querySelectorAll('#story [data-n]').forEach(b=>b.classList.toggle('on',b.dataset.n==cur));
 let h='';
 if(cur=='filter')h=`<div class="nxrow" data-noswipe>${F.map((f,i)=>`<button class="nxfl${x.f==i?' on':''}" data-f="${i}"><i style="background-image:url('${SN.d}');filter:${css(f.slice(1))}"></i>${f[0]}</button>`).join('')}</div>`;
 if(cur=='atur')h=ADJ.map(a=>`<label class="nxsl"><span>${a[1]}</span><input type="range" min="${a[2]}" max="${a[3]}" value="${x[a[0]]}" data-k="${a[0]}"></label>`).join('');
 if(cur=='gambar')h=`<div class="nxrow" data-noswipe>${PEN.map(a=>`<button class="chip${pen==a[0]?' on':''}" data-p="${a[0]}">${a[1]}</button>`).join('')}<button class="chip" data-u="1">↶ Urungkan</button></div><div class="nxrow" data-noswipe>${COL.map(c=>`<button class="esw${col==c?' on':''}" style="background:${c}" data-c="${c}" aria-label="Warna ${c}"></button>`).join('')}</div><label class="nxsl"><span>Tebal</span><input type="range" min="3" max="40" value="${size}" data-w="1"></label>`;
 if(cur=='potong')h=`<div class="nxrow" data-noswipe>${[['asli','Asli'],['1','1:1'],['0.8','4:5'],['0.5625','9:16'],['putar','⟳ Putar'],['balik','⇋ Balik']].map(a=>`<button class="chip" data-g2="${a[0]}">${a[1]}</button>`).join('')}</div>`;
 p.innerHTML=h;
 p.querySelectorAll('button').forEach(b=>b.onclick=()=>{const d=b.dataset;
  if(d.g2)return geo(d.g2);
  if(d.u){x.str.pop();return redraw()}
  if(d.f){x.f=+d.f;apply()}if(d.p)pen=d.p;if(d.c)col=d.c;panel()});
 p.querySelectorAll('input').forEach(i=>i.oninput=()=>{if(i.dataset.w)size=+i.value;else{x[i.dataset.k]=+i.value;apply()}})}

function mount(){
 const sv=q('#story .sv.ed'),box=q('#story .ebox'),rail=q('#story .erail'),bot=q('#story .ebot'),im=q('#eimg');
 q('#story').classList.remove('nxpen');
 if(!sv||!box||!rail||!im||SN.type!='foto'||q('#nxp77'))return;
 if(!SN.fx){SN.fx=init();cur=''}
 box.insertAdjacentHTML('beforeend','<div id="nxvig"></div><canvas id="nxdraw"></canvas>');
 box.insertBefore(q('#nxvig'),q('#eov'));box.insertBefore(q('#nxdraw'),q('#eov'));
 const c=q('#nxdraw'),size_=()=>{c.width=im.naturalWidth;c.height=im.naturalHeight;redraw()};
 if(im.complete&&im.naturalWidth)size_();else im.addEventListener('load',size_);
 let s=null;
 const pt=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
 c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);s={c:col,p:pen,w:size/1000,d:[pt(e)]};SN.fx.str.push(s)};
 c.onpointermove=e=>{if(s){s.d.push(pt(e));redraw()}};
 c.onpointerup=c.onpointercancel=()=>{if(s){redraw();s=null}};
 rail.insertAdjacentHTML('beforeend',TOOL.map(t=>`<button class="eb" data-n="${t[0]}" aria-label="${t[1]}">${t[2]}<small>${t[1]}</small></button>`).join(''));
 rail.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cur=b.dataset.n?(cur==b.dataset.n?'':b.dataset.n):'';panel()});
 bot.insertAdjacentHTML('afterbegin','<div id="nxp77"></div>');
 // geser kiri/kanan pada foto untuk ganti filter
 const stage=q('#story .estage');let x0=null,y0=0;
 stage.onpointerdown=e=>{x0=cur=='gambar'||e.target.closest('.eit')||!e.isPrimary?null:e.clientX;y0=e.clientY};
 stage.onpointerup=e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)<60||Math.abs(e.clientY-y0)>50)return;
  SN.fx.f=(SN.fx.f+(dx<0?1:F.length-1))%F.length;apply();if(cur=='filter')panel();
  let n=q('#nxname');if(!n){sv.insertAdjacentHTML('beforeend','<div id="nxname"></div>');n=q('#nxname')}
  n.textContent=F[SN.fx.f][0];clearTimeout(tmr);tmr=setTimeout(()=>n.remove(),800)};
 apply();panel()}
const sc=window.scomp;window.scomp=()=>{sc();if(SN&&!SN.vs)mount()};
})();
