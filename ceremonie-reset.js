// Connect the existing New Match action to the existing ceremony reset.
(()=>{
 const button=document.getElementById('reset');
 if(!button)return;
 const original=button.onclick;
 if(typeof original!=='function'){
  console.warn('Nieuwe wedstrijd handler niet beschikbaar; ceremonie-reset niet gekoppeld.');
  return;
 }
 button.onclick=function(event){
  let accepted=false;
  const oldConfirm=window.confirm;
  window.confirm=function(message){const result=oldConfirm.call(window,message);if(result)accepted=true;return result};
  try{return original.call(this,event)}finally{
   window.confirm=oldConfirm;
   if(accepted&&typeof resetCeremonyButtons==='function')resetCeremonyButtons();
  }
 };
})();
