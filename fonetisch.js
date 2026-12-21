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
// De GOAL-overlay gebruikt de meest recent opgeslagen fonetische tekst.
// De officiële spelersnaam op de knoppen en in het wedstrijdverslag blijft intact.
const overlay=$('overlay'),number=$('overlayNumber'),name=$('overlayName'),team=$('overlayTeam'),phoneticLine=$('overlayPhonetic');
let updating=false;
function updateOverlay(){
 if(updating||!overlay||!phoneticLine)return;
 if(overlay.hidden){if(!phoneticLine.hidden)phoneticLine.hidden=true;if(phoneticLine.textContent)phoneticLine.textContent='';return}
 const num=number?.textContent?.trim();
 const teamText=(team?.textContent||'').toLocaleLowerCase('nl');
 const homeName=($('homeLabel')?.textContent||'Achilles').toLocaleLowerCase('nl');
 const awayName=($('awayLabel')?.textContent||'Tegenstander').toLocaleLowerCase('nl');
 const side=teamText.includes(homeName)?'home':teamText.includes(awayName)?'away':null;
 let latest={};try{latest=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const pronunciation=side&&num?latest[side+'|'+num]?.phonetic||'':'';
 updating=true;
 // Keep the original official name rendered by spelers.js.
 if(phoneticLine.textContent!==pronunciation)phoneticLine.textContent=pronunciation;
 if(phoneticLine.hidden===Boolean(pronunciation))phoneticLine.hidden=!pronunciation;
 updating=false;
}
if(overlay){
 new MutationObserver(updateOverlay).observe(overlay,{attributes:true,attributeFilter:['hidden','class'],childList:true,subtree:true,characterData:true});
}
})();
