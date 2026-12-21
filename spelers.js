function goal(side,p){state[side]++;const g={side,id:p?.id??null,number:p?.number??'',name:p?.name??'Onbekende speler',time:new Date().toLocaleTimeString('nl-BE')};state.goals.push(g);render();$('overlay').classList.toggle('away',side==='away');$('overlayTeam').textContent=state[side+'Name']+' - DOELPUNT!';$('overlayNumber').textContent=g.number;$('overlayName').textContent=g.name;$('overlayTotal').textContent=`Stand: ${state.home} - ${state.away}`;$('overlay').hidden=false;clearTimeout(overlayTimer);overlayTimer=setTimeout(()=>$('overlay').hidden=true,3500)}
for(const side of ['Home','Away']){const s=side.toLowerCase();$('goal'+side).onclick=()=>goal(s);$('add'+side).onclick=()=>{const num=$(s+'Number').value.trim(),name=$(s+'Player').value.trim();if(!/^[0-9]+$/.test(num)||Number(num)<1||Number(num)>100||!name){alert('Vul een rugnummer van 1 tot 100 en een naam in.');return}if(state.players[s].some(p=>p.number===num)){alert('Dit rugnummer bestaat al.');return}state.players[s].push({id:Date.now()+'-'+Math.random(),number:num,name});$(s+'Number').value='';$(s+'Player').value='';render()};$(s+'Name').onchange=e=>{state[s+'Name']=e.target.value.trim()||initial()[s+'Name'];render()}}

function managePlayer(side,p){
 const choice=prompt('Speler aanpassen of verwijderen? Typ A voor aanpassen of V voor verwijderen.','A');
 if(!choice)return;
 if(choice.trim().toUpperCase()==='V'){
  if(!confirm('Speler '+p.number+' '+p.name+' verwijderen? Bestaande doelpunten blijven in het verslag.'))return;
  state.players[side]=state.players[side].filter(x=>x.id!==p.id);render();return;
 }
 if(choice.trim().toUpperCase()!=='A')return;
 const num=prompt('Rugnummer (1 tot 100)',p.number);if(num===null)return;
 const number=num.trim();if(!/^[0-9]+$/.test(number)||Number(number)<1||Number(number)>100){alert('Rugnummer moet tussen 1 en 100 liggen.');return}
 if(state.players[side].some(x=>x.id!==p.id&&Number(x.number)===Number(number))){alert('Dit rugnummer bestaat al.');return}
 const name=prompt('Voornaam en achternaam',p.name);if(name===null)return;
 if(!name.trim()){alert('Vul een naam in.');return}
 // Fonetisch wordt in hetzelfde bewerktraject gevraagd na nummer en naam.
 const storeKey='jinglebox-phonetic-v1';
 let pronunciations={};try{pronunciations=JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch{}
 const oldKey=side+'|'+p.number,newKey=side+'|'+number;
 const previous=pronunciations[oldKey]?.phonetic||'';
 const phonetic=prompt('Fonetisch (leeg = geen fonetische tekst)',previous);
 if(phonetic===null)return;
 const originalName=p.name;
 p.number=number;p.name=name.trim();
 delete pronunciations[oldKey];
 if(phonetic.trim())pronunciations[newKey]={name:p.name,phonetic:phonetic.trim()};
 try{localStorage.setItem(storeKey,JSON.stringify(pronunciations))}catch(e){console.warn('Fonetisch opslaan mislukt',e)}
 state.goals.filter(g=>g.side===side&&g.id===p.id).forEach(g=>{g.number=number;g.name=p.name});
 render();
}
