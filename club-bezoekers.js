// Club UIT is read-only in Input; Settings controls the displayed club name.
(()=>{
 const hidden=document.getElementById('awayClubInput');
 const label=document.getElementById('awayClubDisplay');
 const settings=document.getElementById('awayName');
 if(!hidden||!label)return;
 function sync(){
  const name=(typeof state!=='undefined'&&state.awayName)||settings?.value||'Tegenstander';
  hidden.value=name;label.textContent=name;
 }
 sync();
 settings?.addEventListener('change',()=>queueMicrotask(sync));
 document.querySelector('nav [data-tab="input"]')?.addEventListener('click',()=>queueMicrotask(sync));
 window.addEventListener('storage',sync);
})();
