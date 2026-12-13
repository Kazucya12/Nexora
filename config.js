// Publishable key aman dipublikasikan (dijaga oleh RLS). Jangan taruh secret/service_role di sini.
window.NX_SERVER={url:'https://wkyjtnhnpaacfmjcvbis.supabase.co',key:'sb_publishable_piQUPQjf5yGfUWCwlRTVgQ_l2NrTGmo'};

// ===== TURN server untuk panggilan =====
// Isi tiga baris di bawah. Selama url masih kosong, aplikasi memakai pengaturan bawaan.
(()=>{
const TURN_URL='';   // contoh: 'turn:nama-host:443'
const TURN_USER='';
const TURN_PASS='';
if(TURN_URL&&TURN_USER&&TURN_PASS)window.NX_ICE=[
  {urls:'stun:stun.l.google.com:19302'},
  {urls:TURN_URL,username:TURN_USER,credential:TURN_PASS}
];
})();
