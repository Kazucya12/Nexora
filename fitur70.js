// NEXORA fitur70 — begitu kunci siap, buka ulang semua pesan yang tadinya terkunci (chat & grup)
(()=>{
let was=false,busy=false;
const toData=b=>nx12.toData(b),media=(r,o)=>nx12.media(r,o);
const kunci=m=>typeof m.x=='string'&&m.x.includes('tidak bisa dibuka di perangkat ini');
async function muat(){
 const O=window.NXO,sb=O&&O.sb&&O.sb(),me=O&&O.mine&&O.mine();
 if(busy||!sb||!me)return;busy=true;let n=0;
 try{
  for(const grup of[false,true]){
   const peta=new Map();
   for(const c in M){const g=!!(C.find(x=>x.n==c)||{}).gid;if(g==grup)for(const m of M[c])if(kunci(m))peta.set(m.me?m.id:m.id.replace(/^[rg]/,''),{c,m})}
   const ids=[...peta.keys()];
   for(let i=0;i<ids.length;i+=50){
    const{data,error}=await sb.from(grup?'group_messages':'messages').select('*').in('client_id',ids.slice(i,i+50));
    if(error||!data)continue;
    const dibuka=grup?window.NXG:window.NXE;if(!dibuka)continue;
    await dibuka.open(data,me.id);
    for(const r of data){
     const it=peta.get(r.client_id);if(!it||r.nxgskip||(r.meta||{}).nxefail)continue;
     const o={},nama=grup?it.m.x.slice(0,it.m.x.indexOf('<br>')+4):'';
     try{
      if(grup&&(r.nxgimg||r.nxgb)){
       const d=await sb.storage.from('media').download(`g/${r.group_id}/${r.sender}/${r.client_id}`),b=await NXG.decBlob(r,d.data);
       o.x=nama;
       if(r.nxgimg)o[r.nxgimg]=await toData(b);
       else if(r.kind=='vn')o.vn=await toData(b);
       else{const name=String((r.meta||{}).name||'file').replace(/[<>"'&\\]/g,''),fid=await bPut(b);
        if(r.kind=='video'){o.vid=fid;o.fm={name,size:b.size}}else o.file={name,size:b.size,type:'',fid}}
      }else if(r.kind=='text'){if(!r.body||r.body.includes('tidak bisa dibuka'))continue;o.x=nama+esc(r.body)}
      else{await media(r,o);if(o.x&&o.x.includes('tidak bisa dibuka'))continue}
     }catch(e){continue}
     delete it.m.x;Object.assign(it.m,o);n++;
     const c=C.find(x=>x.n==it.c);if(c&&M[it.c][M[it.c].length-1]===it.m)c.m=it.m.x?it.m.x.replace(nama,'').slice(0,60):'📎 Media';
    }
   }
  }
 }finally{busy=false}
 if(n){save();if(cur&&M[cur])draw();list();T('🔓 '+n+' pesan dibuka kembali')}
}
window.nxMuat=muat;
setInterval(()=>{const r=!!(window.NXE&&NXE.ready()&&window.NXO&&NXO.mine&&NXO.mine());if(r&&!was)muat();was=r},4000);
})();
