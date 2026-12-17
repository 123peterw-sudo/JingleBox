function exportTeamTxt(side){
 const team=state[side+'Name'];
 const lines=['SPELERSLIJST - SEZOENS ACHILLES BOCHOLT','PLOEG: '+team,'Export: '+new Date().toLocaleString('nl-BE'),'Rugnummer\tVoornaam\tAchternaam'];
 const sorted=[...state.players[side]].sort((a,b)=>Number(a.number)-Number(b.number));
 for(const p of sorted){const words=String(p.name||'').trim().split(/\s+/);const first=words.shift()||'';lines.push([p.number,first,words.join(' ')].map(x=>String(x).replace(/[\t\r\n]+/g,' ')).join('\t'))}
 if(!sorted.length)lines.push('(geen spelers)');
 const blob=new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 const safe=team.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60)||side;
 a.href=url;a.download='spelerslijst_'+safe+'_'+new Date().toISOString().slice(0,10)+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
async function importTeamTxt(side,file){
 if(!file)return;
 try{
  if(file.size>1024*1024)throw Error('Bestand is groter dan 1 MB.');
  const lines=(await file.text()).replace(/^\uFEFF/,'').split(/\r?\n/);
  if(lines.shift()?.trim()!=='SPELERSLIJST - SEZOENS ACHILLES BOCHOLT')throw Error('Ongeldig spelerslijstbestand.');
  const teamLine=lines.shift()?.trim()||'';
  if(!teamLine.startsWith('PLOEG: '))throw Error('Ploegnaam ontbreekt.');
  const team=teamLine.slice(7).trim();if(!team)throw Error('Ploegnaam ontbreekt.');
  if(!lines.shift()?.startsWith('Export: '))throw Error('Exportregel ontbreekt.');
  if(lines.shift()?.trim()!=='Rugnummer\tVoornaam\tAchternaam')throw Error('Kolomtitels ontbreken.');
  const players=[];
  for(const raw of lines){if(!raw.trim()||raw.trim()==='(geen spelers)')continue;
   const parts=raw.split('\t');if(parts.length!==3)throw Error('Ongeldige spelerregel.');
   const [number,first,last]=parts.map(x=>x.trim());
   if(!/^\d+$/.test(number)||Number(number)<1||Number(number)>100||!first)throw Error('Ongeldig rugnummer of naam.');
   if(players.some(p=>Number(p.number)===Number(number)))throw Error('Dubbel rugnummer: '+number);
   const old=state.players[side].find(p=>Number(p.number)===Number(number));
   players.push({id:old?.id??(Date.now()+'-'+Math.random()),number,name:[first,last].filter(Boolean).join(' ')});
   if(players.length>100)throw Error('Meer dan 100 spelers.');
  }
  if(!confirm('De spelerslijst van '+state[side+'Name']+' vervangen door '+players.length+' spelers van '+team+'? Scores en doelpunten blijven behouden.'))return;
  state[side+'Name']=team;state.players[side]=players.sort((a,b)=>Number(a.number)-Number(b.number));render();
  alert('Spelerslijst van '+team+' geïmporteerd.');
 }catch(err){alert('Import mislukt: '+err.message)}
}
for(const [side,cap] of [['home','Home'],['away','Away']]){
 $('export'+cap+'Txt').onclick=()=>exportTeamTxt(side);
 $('import'+cap+'Txt').onchange=async e=>{const file=e.target.files?.[0];e.target.value='';await importTeamTxt(side,file)};
}
$('undo').onclick=()=>{const g=state.goals.pop();if(g){state[g.side]=Math.max(0,state[g.side]-1);render()}};
$('reset').onclick=()=>{if(confirm('Nieuwe wedstrijd starten? Scores, doelpunten en rode muziekmarkeringen worden gewist. Spelers en muziekbestanden blijven behouden.')){state.home=0;state.away=0;state.goals=[];usedJingles.clear();usedPause.clear();usedStico.clear();usedLoops.clear();saveUsed();render();drawAudio();drawPause();drawStico();drawLoops()}};
