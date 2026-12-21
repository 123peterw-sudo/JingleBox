(()=>{
'use strict';
const key='bocholt-jinglebox-officials-v1';
const ids=['officialRef1','officialRef2','officialObserver','officialTable1','officialTable2'];
let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){console.warn('Officialgegevens lezen mislukt',e)}
for(const id of ids){
 const input=document.getElementById(id);if(!input)continue;
 input.value=typeof saved[id]==='string'?saved[id]:'';
 input.addEventListener('input',()=>{
  saved[id]=input.value;
  try{localStorage.setItem(key,JSON.stringify(saved));document.getElementById('officialsStatus').textContent='Namen opgeslagen.'}
  catch(e){document.getElementById('officialsStatus').textContent='Opslaan mislukt: '+e.message}
 });
}
})();
