(function(){
'use strict';
function parseCSV(text){
 text=text.replace(/^\uFEFF/,'');
 const first=text.split(/\r?\n/).find(x=>x.trim())||'';
 const delim=(first.match(/;/g)||[]).length >= (first.match(/,/g)||[]).length?';':',';
 const rows=[];let fields=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++}else quoted=!quoted}
  else if(c===delim&&!quoted){fields.push(field.trim());field=''}
  else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;fields.push(field.trim());if(fields.some(Boolean))rows.push(fields);fields=[];field=''}
  else field+=c;
 }
 if(quoted)throw new Error('Niet-afgesloten aanhalingsteken in CSV.');
 fields.push(field.trim());if(fields.some(Boolean))rows.push(fields);
 if(!rows.length)throw new Error('CSV is leeg.');
 const norm=x=>x.toLowerCase().replace(/[^a-z]/g,'');
 const h=rows[0].map(norm),ni=h.findIndex(x=>['rugnummer','nummer','number','nr'].includes(x)),pi=h.findIndex(x=>['naam','speler','name','player'].includes(x));
 const header=ni>=0&&pi>=0,items=[];
 const ci=h.findIndex(x=>['club','clubnaam','ploeg','team'].includes(x)),fi=h.findIndex(x=>['fonetisch','phonetic'].includes(x));
 for(const r of rows.slice(header?1:0)){
  const num=(r[header?ni:0]||'').trim(),name=(r[header?pi:1]||'').trim();
  if(!num&&!name)continue;
  items.push({num,name,club:header&&ci>=0?(r[ci]||'').trim():'',phonetic:header&&fi>=0?(r[fi]||'').trim():''});
 }
 return items;
}
function existingNumbers(side){
 const box=document.getElementById(side+'Players'),set=new Set();
 if(!box)return set;
 box.querySelectorAll('button').forEach(b=>{
  const n=b.querySelector('b')?.textContent?.trim();
  if(n&&/^\d+$/.test(n))set.add(Number(n));
 });
 return set;
}
async function importCSV(side,file){
 const rows=parseCSV(await file.text()),valid=[],invalid=[],seen=new Set();
 for(const row of rows){
  const n=Number(row.num);
  if(!/^\d+$/.test(row.num)||!Number.isInteger(n)||n<1||n>100||!row.name){invalid.push(row);continue}
  if(seen.has(n)){invalid.push(row);continue}
  seen.add(n);valid.push({number:String(n),name:row.name,phonetic:row.phonetic||'',club:row.club||''});
 }
 const label=side==='home'?'Achilles':'bezoekers';
 if(!valid.length){alert('Geen geldige spelers in CSV. De bestaande lijst blijft behouden.');return}
 if(typeof state==='undefined'||!state.players||!Array.isArray(state.players[side]))throw new Error('Spelersgegevens niet beschikbaar.');
 const count=state.players[side].length;
 if(!confirm('CSV '+label+': alle '+count+' bestaande spelers verwijderen en vervangen door '+valid.length+' spelers? '+invalid.length+' ongeldige of onbekende rugnummers worden overgeslagen. Bestaande doelpunten blijven in het wedstrijdverslag.'))return;
 const phoneticKey='jinglebox-phonetic-v1';let pronunciations={};
 try{pronunciations=JSON.parse(localStorage.getItem(phoneticKey)||'{}')||{}}catch{}
 for(const key of Object.keys(pronunciations)){if(key.startsWith(side+'|'))delete pronunciations[key]}
 state.players[side]=valid.sort((a,b)=>Number(a.number)-Number(b.number)).map((p,i)=>({id:Date.now()+'-'+i+'-'+Math.random(),number:p.number,name:p.name}));
 for(const p of valid){if(p.phonetic)pronunciations[side+'|'+p.number]={name:p.name,phonetic:p.phonetic}}
 try{localStorage.setItem(phoneticKey,JSON.stringify(pronunciations))}catch(e){console.warn('Fonetisch opslaan mislukt',e)}
 const club=valid.find(p=>p.club)?.club||'';
 if(club){state[side+'Name']=club;const input=document.getElementById(side==='home'?'homeClubInput':'awayClubInput');if(input)input.value=club;const other=document.getElementById(side+'Name');if(other)other.value=club}
 render();
 alert('CSV-import '+label+': '+valid.length+' spelers geladen. '+invalid.length+' ongeldige/onbekende nummers overgeslagen.');
}

for(const [id,side] of [['importHomeCsv','home'],['importAwayCsv','away']]){
 const input=document.getElementById(id);
 input?.addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{await importCSV(side,file)}catch(err){alert('CSV-import mislukt: '+err.message)}finally{input.value=''}
 });
}

async function exportCSV(side){
 const players=(typeof state!=='undefined'&&Array.isArray(state.players?.[side]))?state.players[side]:[];
 if(!players.length){alert('Geen spelers om te exporteren.');return}
 const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const club=side==='home'?(document.getElementById('homeClubInput')?.value.trim()||(typeof state!=='undefined'?state.homeName:'Achilles')):(document.getElementById('awayClubInput')?.value.trim()||(typeof state!=='undefined'?state.awayName:'')||'');
 let phonetics={};try{phonetics=JSON.parse(localStorage.getItem('jinglebox-phonetic-v1')||'{}')||{}}catch{}
 const rows=[...players].sort((a,b)=>Number(a.number)-Number(b.number));
 const content='\uFEFFrugnummer;naam;fonetisch;club\r\n'+rows.map(p=>[p.number,p.name,phonetics[side+'|'+p.number]?.phonetic||'',club].map(quote).join(';')).join('\r\n')+'\r\n';
 const blob=new Blob([content],{type:'text/csv;charset=utf-8'});
 const filename=side==='home'?'Achilles_spelers.csv':'Bezoekers_spelers.csv';
 // Native share sheet works on supported iPhones; browser download is the fallback.
 if(navigator.canShare&&navigator.share){
  const file=new File([blob],filename,{type:'text/csv'});
  if(navigator.canShare({files:[file]})){
   try{await navigator.share({files:[file],title:filename});return}
   catch(e){if(e.name==='AbortError')return;console.warn('Delen niet mogelijk',e)}
  }
 }
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=filename;link.style.display='none';
 document.body.appendChild(link);link.click();
 setTimeout(()=>{link.remove();URL.revokeObjectURL(url)},60000);
}
for(const [id,side] of [['exportHomeCsv','home'],['exportAwayCsv','away']]){
 document.getElementById(id)?.addEventListener('click',async()=>{try{await exportCSV(side)}catch(e){alert('CSV-export mislukt: '+e.message)}});
}

})();