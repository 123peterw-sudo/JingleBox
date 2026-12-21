$('refresh').onclick=async()=>{
 const button=$('refresh');if(button.disabled)return;
 button.disabled=true;button.textContent='↻';
 // Verwijder uitsluitend de serviceworker van deze applicatiemap; browsergegevens blijven bewaard.
 try{
  if('serviceWorker' in navigator){
   const reg=await navigator.serviceWorker.getRegistration('./');
   if(reg)await Promise.race([reg.unregister(),new Promise(resolve=>setTimeout(resolve,1500))]);
  }
 }catch(e){console.warn('Vernieuwen zonder serviceworker:',e)}
 const url=new URL(location.href);url.searchParams.set('update',String(Date.now()));
 location.replace(url.href);
 setTimeout(()=>{button.disabled=false},3500);
};
$('settingsToggle').onclick=()=>{$('settings').hidden=!$('settings').hidden};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));for(const s of ['jingles','pause','stico','loops','match','input','overview'])$(s).hidden=s!==b.dataset.tab});
$('closeOverlay').onclick=()=>{$('overlay').hidden=true;clearTimeout(overlayTimer)};$('overlay').onclick=e=>{if(e.target===$('overlay'))$('closeOverlay').click()};
