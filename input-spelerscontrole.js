// Spelerscontrole voor het tabblad Input: alleen lezen, geen wijzigingen aan doelpunten.
(()=>{
 const key='jinglebox-phonetic-v1';
 function renderCheck(){
  if(typeof state==='undefined'||!state.players)return;
  let pronunciation={};try{pronunciation=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
  for(const side of ['home','away']){
   const box=document.getElementById('inputPlayers'+(side==='home'?'Home':'Away'));
   if(!box)continue;
   const players=Array.isArray(state.players[side])?[...state.players[side]]:[];
   players.sort((a,b)=>Number(a.number)-Number(b.number));
   const table=document.createElement('table');table.style.cssText='width:100%;border-collapse:collapse;text-align:left;font-size:clamp(12px,3.5vw,16px)';
   const header=document.createElement('tr');
   for(const label of ['Nr','Naam','Fonetisch']){const th=document.createElement('th');th.textContent=label;th.style.cssText='padding:8px 5px;border-bottom:2px solid currentColor';header.append(th)}
   table.append(header);
   for(const player of players){
    const tr=document.createElement('tr');
    const phonetic=pronunciation[side+'|'+player.number]?.phonetic||'';
    for(const text of [player.number??'',player.name??'',phonetic||'—']){
     const td=document.createElement('td');td.textContent=String(text);td.style.cssText='padding:7px 5px;border-bottom:1px solid #64748b;vertical-align:top;overflow-wrap:anywhere';tr.append(td)
    }
    table.append(tr);
   }
   box.replaceChildren();
   if(!players.length){box.textContent='Nog geen spelers ingevoerd.'}else{box.append(table)}
  }
 }
 const inputTab=document.querySelector('nav [data-tab="input"]');
 inputTab?.addEventListener('click',()=>queueMicrotask(renderCheck));
 for(const id of ['homePlayers','awayPlayers']){
  const target=document.getElementById(id);
  if(target)new MutationObserver(()=>{if(!document.getElementById('input').hidden)renderCheck()}).observe(target,{childList:true,subtree:true,characterData:true});
 }
 document.getElementById('input')?.addEventListener('change',renderCheck);
 window.addEventListener('storage',renderCheck);
 renderCheck();
})();
