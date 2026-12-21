(()=>{
'use strict';
const key='jinglebox-phonetic-v1';
const $=id=>document.getElementById(id);
let data={};try{data=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch(e){console.warn('Fonetische opslag mislukt',e)}};
for(const side of ['home','away']){
 const button=$('add'+(side==='home'?'Home':'Away'));
 // Capture before the existing players module clears the form fields.
 button?.addEventListener('click',()=>{
  const number=$(side+'Number')?.value.trim();
  const name=$(side+'Player')?.value.trim();
  const phonetic=$(side+'Phonetic')?.value.trim();
  if(!number||!name||!phonetic)return;
  data[side+'|'+number]={name,phonetic};save();
  setTimeout(()=>{$(side+'Phonetic').value=''},0);
 },true);
}
const overlay=$('overlay'),number=$('overlayNumber'),name=$('overlayName'),team=$('overlayTeam');
let busy=false;
function updateOverlay(){
 if(busy||!overlay||overlay.hidden)return;
 const num=number?.textContent?.trim();if(!num)return;
 const teamText=(team?.textContent||'').toLocaleLowerCase('nl');
 const homeName=($('homeLabel')?.textContent||'Achilles').toLocaleLowerCase('nl');
 const awayName=($('awayLabel')?.textContent||'Tegenstander').toLocaleLowerCase('nl');
 const side=teamText.includes(homeName)?'home':teamText.includes(awayName)?'away':null;
 if(!side)return;
 const entry=data[side+'|'+num];if(!entry?.phonetic)return;
 busy=true;
 // Only the full-screen goal message changes. Player buttons retain their official names.
 name.textContent=entry.phonetic;
 busy=false;
}
if(overlay){new MutationObserver(updateOverlay).observe(overlay,{attributes:true,attributeFilter:['hidden','class'],childList:true,subtree:true,characterData:true});}
})();