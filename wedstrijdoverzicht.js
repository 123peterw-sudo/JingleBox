$('importPlayersTxt').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{
  if(file.size>1024*1024)throw Error('Bestand is groter dan 1 MB.');
  const text=(await file.text()).replace(/^\uFEFF/,'');
  const lines=text.split(/\r?\n/);
  if(!lines[0]?.trim().startsWith('SPELERSLIJSTEN - SEZOENS ACHILLES BOCHOLT'))throw Error('Geen geldig spelerslijstenbestand.');
  const parsed={home:[],away:[]},names={home:'',away:''};let side=null,header=false;
  for(const raw of lines.slice(1)){
   const line=raw.trim();if(!line)continue;
   if(line.startsWith('Export:'))continue;
   if(line.startsWith('PLOEG: ')){
    side=names.home===''?'home':names.away===''?'away':null;
    if(!side)throw Error('Het bestand bevat meer dan twee ploegen.');
    names[side]=line.slice(7).trim();if(!names[side])throw Error('Ploegnaam ontbreekt.');header=false;continue;
   }
   if(line==='Rugnummer\tVoornaam\tAchternaam'){if(!side)throw Error('Ploeg ontbreekt.');header=true;continue}
   if(line==='(geen spelers)'){if(!side||!header)throw Error('Ongeldige lege lijst.');continue}
   if(!side||!header)throw Error('Onverwachte inhoud in het bestand.');
   const parts=raw.split('\t');if(parts.length!==3)throw Error('Ongeldige spelerregel: '+line);
   const [number,first,last]=parts.map(x=>x.trim());
   if(!/^\d{1,3}$/.test(number)||Number(number)>999||!first||!last)throw Error('Ongeldig rugnummer of naam: '+line);
   if(parsed[side].some(p=>Number(p.number)===Number(number)))throw Error('Dubbel rugnummer bij '+names[side]+': '+number);
   if(parsed[side].length>=100)throw Error('Maximaal 100 spelers per ploeg.');
   const old=state.players[side].find(p=>Number(p.number)===Number(number));
   parsed[side].push({id:old?.id??(Date.now()+'-'+Math.random()),number,name:first+' '+last});
  }
  if(!names.home||!names.away)throw Error('Beide ploegen moeten aanwezig zijn.');
  if(!confirm('Beide spelerslijsten vervangen door '+parsed.home.length+' en '+parsed.away.length+' spelers uit '+file.name+'? Bestaande scores en doelpunten blijven behouden.'))return;
  state.homeName=names.home;state.awayName=names.away;
  state.players.home=parsed.home.sort((a,b)=>Number(a.number)-Number(b.number));
  state.players.away=parsed.away.sort((a,b)=>Number(a.number)-Number(b.number));
  render();alert('Spelerslijsten geïmporteerd en lokaal opgeslagen.');
 }catch(err){alert('Importeren mislukt: '+err.message)}
};
$('exportPlayersTxt').onclick=()=>{
 const lines=['SPELERSLIJSTEN - SEZOENS ACHILLES BOCHOLT','Export: '+new Date().toLocaleString('nl-BE'),''];
 for(const side of ['home','away']){
  lines.push('PLOEG: '+state[side+'Name']);
  lines.push('Rugnummer\tVoornaam\tAchternaam');
  const sorted=[...state.players[side]].sort((a,b)=>Number(a.number)-Number(b.number)||String(a.name).localeCompare(String(b.name),'nl-BE'));
  for(const player of sorted){
   const words=String(player.name||'').trim().split(/\s+/);
   const first=words.shift()||'';
   lines.push([String(player.number),first,words.join(' ')].map(x=>x.replace(/[\t\r\n]+/g,' ')).join('\t'));
  }
  if(!sorted.length)lines.push('(geen spelers)');
  lines.push('');
 }
 const text='\uFEFF'+lines.join('\r\n');
 const blob=new Blob([text],{type:'text/plain;charset=utf-8'});
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');link.href=url;
 link.download='spelerslijsten_'+new Date().toISOString().slice(0,10)+'.txt';
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
};
$('undo').onclick=()=>{const g=state.goals.pop();if(g){state[g.side]=Math.max(0,state[g.side]-1);render()}};
$('reset').onclick=()=>{if(confirm('Nieuwe wedstrijd starten? Scores, doelpunten en rode muziekmarkeringen worden gewist. Spelers en muziekbestanden blijven behouden.')){state.home=0;state.away=0;state.goals=[];usedJingles.clear();usedPause.clear();usedStico.clear();usedLoops.clear();saveUsed();render();drawAudio();drawPause();drawStico();drawLoops()}};
