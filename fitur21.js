// NEXORA fitur21: KELOLA GRUP ONLINE (nama, deskripsi, tambah/keluarkan anggota, keluar grup) tersinkron server.
(()=>{
if(!window.NX_SERVER||!NX_SERVER.url)return;
const NX=()=>window.NXO||{},SB=()=>NX().sb&&NX().sb(),ME=()=>NX().mine&&NX().mine(),IDS=()=>(NX().ids&&NX().ids())||{};
const on=()=>{const c=C.find(x=>x.n==cur);return c&&c.gid&&SB()&&ME()?c:null};
const OWN='Hanya pembuat grup yang bisa melakukan ini';

const rn0=gRenOk;window.gRenOk=async()=>{const c=on();if(!c)return rn0();const v=bersih($('#gn2').value);if(!v)return T('Isi nama dulu');
 const{error}=await SB().from('groups').update({name:v}).eq('id',c.gid).select('id').single();if(error)return T(OWN);rn0()};
const ds0=gDescOk;window.gDescOk=async()=>{const c=on();if(!c)return ds0();
 const{error}=await SB().from('groups').update({descr:bersih($('#gd2').value)}).eq('id',c.gid).select('id').single();if(error)return T(OWN);ds0()};
const ad0=gAddOk;window.gAddOk=async k=>{const c=on();if(!c)return ad0(k);const id=IDS()[k];if(!id)return T('Hanya kontak online (@username) yang bisa masuk grup online');
 const{error}=await SB().from('group_members').insert({group_id:c.gid,user_id:id});if(error&&!/duplicate/i.test(error.message))return T(OWN);sheetX();ad0(k)};
const kk0=gKick;window.gKick=async k=>{const c=on();if(!c)return kk0(k);const id=IDS()[k];if(!id)return kk0(k);
 const{data,error}=await SB().from('group_members').delete().eq('group_id',c.gid).eq('user_id',id).select('user_id');if(error||!data||!data.length)return T(OWN);kk0(k)};
const lv0=gLeaveOk;window.gLeaveOk=async()=>{const c=on();if(c){const{data,error}=await SB().from('group_members').delete().eq('group_id',c.gid).eq('user_id',ME().id).select('user_id');if(error)return T('Gagal keluar: '+error.message);
 window.nxLeft&&nxLeft.add(c.gid);if(!data||!data.length)T('Keluar dari grup hanya di perangkat ini. Jalankan grup-keluar.sql di Supabase agar keluar di server juga')}lv0()};
const am0=gAdm;window.gAdm=k=>{if(on())return T('Admin grup online = pembuat grup');am0(k)};

// tarik perubahan dari server: nama, deskripsi, anggota, dikeluarkan
let busy=0;async function sync(){const sb=SB(),me=ME();if(!sb||!me||busy||document.hidden)return;busy=1;const who=uid;
 try{const{data:G,error}=await sb.from('groups').select('id,name,descr,owner');if(error||!G||who!=uid)return;
  const{data:Mb}=await sb.from('group_members').select('group_id,user_id').in('group_id',G.map(g=>g.id));
  const uids=[...new Set([...(Mb||[]).map(x=>x.user_id),...G.map(g=>g.owner)])];
  const{data:P}=uids.length?await sb.from('profiles').select('id,username').in('id',uids):{data:[]};
  const un=i=>'@'+(((P||[]).find(p=>p.id==i)||{}).username||'anggota');let ch=0;
  for(const c of C){if(!c.gid)continue;const g=G.find(x=>x.id==c.gid);
   if(!g){c._miss=(c._miss||0)+1;if(c._miss<3)continue;M[c.n]=M[c.n]||[];M[c.n].push({id:'s'+Date.now(),sys:1,x:'Kamu tidak lagi menjadi anggota grup online ini',t:now()});delete c.gid;ch=1;continue}
   c._miss=0;const nm=bersih(g.name)||c.n;if(nm!=c.n&&!C.some(x=>x.n==nm)){M[nm]=M[c.n]||[];delete M[c.n];if(cur==c.n)cur=nm;c.n=nm;ch=1}
   const ds=bersih(g.descr||'');if((c.ds||'')!=ds){c.ds=ds;ch=1}
   const mem=(Mb||[]).filter(x=>x.group_id==g.id&&x.user_id!=me.id).map(x=>un(x.user_id)),adm=[g.owner==me.id?'me':un(g.owner)];
   if(mem.join()!=c.g.join()||String(c.adm)!=String(adm)){c.g=mem;c.adm=adm;ch=1}}
  if(ch){save();list();if(cur&&M[cur])draw()}}catch(e){}finally{busy=0}}
setInterval(sync,8000);
})();
