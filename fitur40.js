// fitur40: hapus akun online + sinkron "Dapatkan notifikasi" story ke tabel story_watch.
(()=>{
const sbc=()=>(window.NXO&&NXO.sb&&NXO.sb())||null;

window.delOnline=()=>sheet('<h3>Hapus akun</h3><p class="mu" style="padding:0 16px">Akun, pesan, story, dan file kamu dihapus permanen dari server. Tidak bisa dibatalkan.</p><div class="pad" style="gap:8px"><input class="fld" id="dlpw" type="password" placeholder="Masukkan password" autocomplete="current-password"><button class="btn" id="dlok" style="background:#e5384f" onclick="delOnlineOk()">Hapus akun permanen</button></div>');
const rahasia=async(sb,pw)=>{const{data,error}=await sb.auth.getUser();if(error)throw error;const m=data.user.user_metadata||{};return m.nxpv===2?NXOTP.derive(pw,m.nxps):pw};
window.delOnlineOk=async()=>{
 const pw=$('#dlpw').value,btn=$('#dlok'),sb=sbc();if(!pw)return T('Isi password');if(!sb)return T('Server belum terhubung');
 btn.disabled=true;
 try{
  const{data}=await sb.auth.getSession();if(!data.session){btn.disabled=false;return T('Sesi habis, masuk ulang')}
  const r=await fetch((window.NX_API_BASE||'')+'/api/delete-account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:data.session.access_token,password:await rahasia(sb,pw)})});
  const d=await r.json().catch(()=>({}));
  if(!r.ok||!d.ok){btn.disabled=false;return T(d.error||'Gagal menghapus akun')}
 }catch(e){btn.disabled=false;return T('Tidak bisa menghubungi server')}
 const u=uid;
 try{const x=await idb();x.transaction('f','readwrite').objectStore('f').delete(IDBKeyRange.bound(u+':',u+':\uffff'))}catch(e){}
 try{const A=baca(AK,{});delete A[u];tulis(AK,A);localStorage.removeItem(dkey());localStorage.removeItem(dkey()+':x')}catch(e){}
 sheetX();keluar();
};

let busy=false;
async function sync(){
 if(busy||!navigator.onLine)return;
 const sb=sbc(),me=window.NXO&&NXO.mine&&NXO.mine();if(!sb||!me||guest)return;
 busy=true;
 try{
  const ids=NXO.ids()||{},list=Array.isArray(S().snt)?S().snt:[];
  const want=list.map(n=>ids[n]).filter(Boolean).sort(),key='nx-watch-'+me.id;
  const had=JSON.parse(localStorage.getItem(key)||'[]');
  if(want.join()!==had.join()){
   const add=want.filter(x=>!had.includes(x)),del=had.filter(x=>!want.includes(x));
   if(add.length){const{error}=await sb.from('story_watch').upsert(add.map(o=>({watcher:me.id,owner:o})),{onConflict:'watcher,owner',ignoreDuplicates:true});if(error)throw error}
   if(del.length){const{error}=await sb.from('story_watch').delete().eq('watcher',me.id).in('owner',del);if(error)throw error}
   localStorage.setItem(key,JSON.stringify(want));
  }
 }catch(e){console.warn('story_watch:',e.message)}
 busy=false;
}
setInterval(sync,5000);
})();
