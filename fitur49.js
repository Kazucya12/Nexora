/* fitur49 — pintasan keyboard desktop: Ctrl/Cmd+K = cari di semua chat */
(()=>{document.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()=='k'){
  e.preventDefault();try{if(typeof gsOpen=='function')gsOpen()}catch(_){}}
})})();
