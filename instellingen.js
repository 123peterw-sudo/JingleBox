$('refresh').onclick=async()=>{
 const b=$('refresh');if(b.disabled)return;b.disabled=true;b.textContent='↻';
 const timeout=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 try{
  if('serviceWorker' in navigator){
   const reg=await navigator.serviceWorker.getRegistration();
   if(reg)await Promise.race([reg.update().catch(console.warn),timeout(1200)]);
  }
 }catch(e){console.warn('Vernieuwen:',e)}
 const url=new URL(location.href);url.searchParams.set('update',Date.now().toString());
 location.assign(url.href);
 setTimeout(()=>{b.disabled=false},4000);
};
$('settingsToggle').onclick=()=>{$('settings').hidden=!$('settings').hidden};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));for(const s of ['jingles','pause','stico','loops','match','overview'])$(s).hidden=s!==b.dataset.tab});
$('closeOverlay').onclick=()=>{$('overlay').hidden=true;clearTimeout(overlayTimer)};$('overlay').onclick=e=>{if(e.target===$('overlay'))$('closeOverlay').click()};
