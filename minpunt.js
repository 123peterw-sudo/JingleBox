// Minpunt verwijdert uitsluitend het laatst geregistreerde doelpunt van de gekozen ploeg.
for(const [side,id] of [['home','minusHome'],['away','minusAway']]){
 const button=document.getElementById(id);
 button.addEventListener('click',()=>{
  if(typeof state==='undefined'||!Array.isArray(state.goals))return;
  let index=-1;
  for(let i=state.goals.length-1;i>=0;i--){if(state.goals[i].side===side){index=i;break}}
  if(index<0){alert('Geen doelpunt van deze ploeg om te verwijderen.');return}
  const g=state.goals[index];
  if(!confirm('Laatste doelpunt van '+(side==='home'?'Achilles':'bezoekers')+' verwijderen'+(g.name?' ('+g.name+')':'')+'?'))return;
  state.goals.splice(index,1);
  state[side]=Math.max(0,Number(state[side]||0)-1);
  document.getElementById('overlay').hidden=true;
  if(typeof overlayTimer!=='undefined')clearTimeout(overlayTimer);
  render();
 });
}
