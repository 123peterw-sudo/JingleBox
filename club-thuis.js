// Club THUIS is read-only in Input; the settings field is the sole editor.
(()=>{
 const hidden=document.getElementById('homeClubInput');
 const label=document.getElementById('homeClubDisplay');
 const settings=document.getElementById('homeName');
 if(!hidden||!label)return;
 function sync(){
  const name=(typeof state!=='undefined'&&state.homeName)||settings?.value||'Achilles';
  hidden.value=name;label.textContent=name;
 }
 sync();
 settings?.addEventListener('change',()=>queueMicrotask(sync));
 document.querySelector('nav [data-tab="input"]')?.addEventListener('click',()=>queueMicrotask(sync));
 window.addEventListener('storage',sync);
})();
