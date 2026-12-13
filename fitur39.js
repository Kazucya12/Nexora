// NEXORA fitur39: layanan latar belakang selama panggilan (APK).
// Saat panggilan suara/video tersambung, nyalakan layanan Android (foreground service) agar mikrofon & kamera
// tidak diputus ketika aplikasi dipindah ke latar belakang; dimatikan lagi saat panggilan selesai.
(()=>{
const P=()=>{try{return window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.NxBridge||null}catch(e){return null}};
let on=0;
function tick(){
 const p=P();if(!p)return;
 let live=false,title='',video=false;
 try{live=typeof CL!=='undefined'&&!!CL&&CL.st==='live';if(live){title=String(CL.title||'');video=CL.type=='video'}}catch(e){}
 if(live&&!on){on=1;p.startCall({title:'Panggilan'+(title?' dengan '+title.slice(0,40):''),video}).catch(()=>{on=0})}
 else if(!live&&on){on=0;p.stopCall().catch(()=>{})}
}
setInterval(tick,1500);
})();
