(()=>{
'use strict';
const $=id=>document.getElementById(id);
function renderTop3(){
 const output=$('top3Content');if(!output)return;
 const counts=new Map();
 for(const side of ['home','away']){
  const team=$(side+'Label')?.textContent?.trim()||side;
  const box=$(side+'Players');if(!box)continue;
  for(const b of box.querySelectorAll('button')){
   const number=b.querySelector('b,.rugnummer-groot')?.textContent?.trim()||'';
   const name=b.querySelector('.speler-subnaam,small')?.textContent?.trim()||'';
   const text=b.textContent||'';
   const explicit=b.querySelector('.goal-badge,[data-goals]');
   const badge=explicit?.getAttribute('data-goals')||explicit?.textContent||'';
   let goals=Number.parseInt(badge,10);
   if(!Number.isFinite(goals)){
    const m=text.match(/(\d+)\s*(?:goals|doelpunten)\b/i);
    goals=m?Number(m[1]):0;
   }
   if(goals>0&&name){const key=side+'|'+number+'|'+name;counts.set(key,{team,number,name,goals})}
  }
 }
 const top=[...counts.values()].sort((a,b)=>b.goals-a.goals||a.name.localeCompare(b.name,'nl')).slice(0,3);
 output.replaceChildren();
 if(!top.length){output.textContent='Nog geen doelpunten per speler beschikbaar.';return}
 const ol=document.createElement('ol');ol.style.textAlign='left';
 for(const p of top){const li=document.createElement('li');li.textContent=`${p.name} (#${p.number}, ${p.team}) - ${p.goals} doelpunt${p.goals===1?'':'en'}`;ol.append(li)}
 output.append(ol);
}
const overview=$('overview');
if(overview){
 const observer=new MutationObserver(()=>{if(!overview.hidden)renderTop3()});
 for(const id of ['homePlayers','awayPlayers']){const el=$(id);if(el)observer.observe(el,{childList:true,subtree:true,characterData:true})}
 document.querySelector('[data-tab="overview"]')?.addEventListener('click',()=>setTimeout(renderTop3,0));
 renderTop3();
}
})();