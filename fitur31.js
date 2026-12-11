// NEXORA fitur31: notifikasi saat aplikasi tertutup (FCM). Hanya aktif di APK yang dibuild dengan google-services.json.
(()=>{
const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.PushNotifications;
if(!P||location.hostname!=='localhost')return;
let done=0,asked=0;
async function simpan(token){
 const X=window.NXO,sb=X&&X.sb&&X.sb(),me=X&&X.mine&&X.mine();
 if(!sb||!me||!me.id||!token)return false;
 try{const{error}=await sb.from('push_tokens').upsert({user_id:me.id,token,platform:'android',updated_at:new Date().toISOString()},{onConflict:'token'});return !error}catch(e){return false}}
let tok='';
P.addListener('registration',async t=>{tok=t.value;done=await simpan(tok)?1:0});
P.addListener('registrationError',()=>{});
// notifikasi telepon diketuk / diterima saat aplikasi terbuka: langsung cek panggilan masuk (berlaku 45 dtk)
const cekCall=()=>{try{window.nxDrain&&window.nxDrain()}catch(e){}};
P.addListener('pushNotificationActionPerformed',cekCall);P.addListener('pushNotificationReceived',cekCall);
async function mulai(){
 const X=window.NXO,me=X&&X.mine&&X.mine();
 if(!me||!me.id)return;
 if(tok&&!done){done=await simpan(tok)?1:0;return}
 if(asked)return;asked=1;
 try{const r=await P.requestPermissions();if(r&&r.receive==='granted')await P.register()}catch(e){asked=0}}
setInterval(()=>{if(!done)mulai()},4000);
})();
