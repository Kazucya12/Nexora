// NEXORA fitur31: notifikasi saat aplikasi tertutup (FCM). Hanya aktif di APK yang dibuild dengan google-services.json.
// Perbaikan: token didaftarkan ulang untuk akun yang sedang masuk (ganti akun tidak lagi meninggalkan token di akun lama),
// dan status/galat pendaftaran bisa dilihat di Pengaturan > Notifikasi (window.nxPushState).
(()=>{
const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.PushNotifications;
if(!P||location.hostname!=='localhost')return;
let doneUid='',asked=0,tok='',err='';
const uid=()=>{const X=window.NXO,me=X&&X.mine&&X.mine();return(me&&me.id)||''};
async function simpan(token){
 const X=window.NXO,sb=X&&X.sb&&X.sb(),me=X&&X.mine&&X.mine();
 if(!sb||!me||!me.id||!token)return false;
 try{const{error}=await sb.from('push_tokens').upsert({user_id:me.id,token,platform:'android',updated_at:new Date().toISOString()},{onConflict:'token'});
  if(error){err='gagal simpan token ke server: '+(error.message||error.code||'');return false}
  err='';return true}catch(e){err='gagal simpan token ke server';return false}}
P.addListener('registration',async t=>{tok=t.value;const u=uid();doneUid=(u&&await simpan(tok))?u:''});
P.addListener('registrationError',e=>{err='pendaftaran FCM gagal: '+String((e&&e.error)||'tidak diketahui')});
// notifikasi telepon diketuk / diterima saat aplikasi terbuka: langsung cek panggilan masuk (berlaku 45 dtk)
const cekCall=()=>{try{window.nxDrain&&window.nxDrain()}catch(e){}};
P.addListener('pushNotificationActionPerformed',cekCall);P.addListener('pushNotificationReceived',cekCall);
async function mulai(){
 const u=uid();
 if(!u)return;
 if(tok&&doneUid!==u){doneUid=(await simpan(tok))?u:'';return}
 if(asked)return;asked=1;
 try{const r=await P.requestPermissions();
  if(r&&r.receive==='granted')await P.register();
  else err='izin notifikasi ditolak (Pengaturan HP > Aplikasi > ChatHub > Notifikasi)'}catch(e){asked=0}}
setInterval(()=>{const u=uid();if(u&&doneUid!==u)mulai()},4000);
window.nxPushState=()=>({tok:!!tok,saved:!!doneUid&&doneUid===uid(),err});
})();
