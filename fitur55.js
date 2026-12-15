// ChatHub fitur55: berbagi layar dari APK lewat MediaProjection
(()=>{
const N=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.NxBridge,md=navigator.mediaDevices;
if(!N||!md)return;
md.getDisplayMedia=()=>new Promise(async(ok,no)=>{
 const c=document.createElement('canvas'),x=c.getContext('2d'),subs=[];let tr,stream;
 const clear=()=>subs.splice(0).forEach(s=>s.remove());
 try{
  subs.push(await N.addListener('screenFrame',d=>{const i=new Image();i.onload=()=>{
   if(c.width!=i.width||c.height!=i.height){c.width=i.width;c.height=i.height}
   x.drawImage(i,0,0);
   if(!stream){stream=c.captureStream(10);tr=stream.getVideoTracks()[0];const stop=tr.stop.bind(tr);tr.stop=()=>{clear();stop();N.screenStop()};ok(stream)}
  };i.src='data:image/jpeg;base64,'+d.data}));
  subs.push(await N.addListener('screenEnd',()=>{clear();if(!tr)return no(new Error('batal'));const f=tr.onended;tr.stop();f&&f()}));
  await N.screenStart()
 }catch(e){clear();no(e)}});
})();
