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
 for(const r of rows.slice(header?1:0)){
  const num=(r[header?ni:0]||'').trim(),name=(r[header?pi:1]||'').trim();
  if(!num&&!name)continue;
  items.push({num,name});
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
  seen.add(n);valid.push({num:n,name:row.name});
 }
 const existing=existingNumbers(side),newRows=valid.filter(r=>!existing.has(r.num));
 const duplicates=valid.length-newRows.length;
 const label=side==='home'?'Achilles':'bezoekers';
 if(!newRows.length){alert('Geen nieuwe spelers voor '+label+'. '+duplicates+' bestaand(e) rugnummer(s), '+invalid.length+' onvolledige/ongeldige rij(en).');return}
 if(!confirm('CSV '+label+': '+newRows.length+' spelers toevoegen? '+duplicates+' bestaande rugnummers overslaan; '+invalid.length+' ongeldige/onbekende nummers overslaan. Bestaande spelers blijven behouden.'))return;
 const num=document.getElementById(side+'Number'),name=document.getElementById(side+'Player'),add=document.getElementById('add'+(side==='home'?'Home':'Away'));
 if(!num||!name||!add)throw new Error('Spelersformulier ontbreekt.');
 let added=0,failed=0;
 for(const r of newRows.sort((a,b)=>a.num-b.num)){
  num.value=String(r.num);name.value=r.name;
  add.click();
  if(existingNumbers(side).has(r.num))added++;else failed++;
 }
 num.value='';name.value='';
 alert('CSV-import '+label+': '+added+' toegevoegd; '+duplicates+' dubbele rugnummers overgeslagen; '+invalid.length+' ongeldige/onbekende nummers overgeslagen; '+failed+' niet bevestigd.');
}
for(const [id,side] of [['importHomeCsv','home'],['importAwayCsv','away']]){
 const input=document.getElementById(id);
 input?.addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{await importCSV(side,file)}catch(err){alert('CSV-import mislukt: '+err.message)}finally{input.value=''}
 });
}

async function exportCSV(side){
 const box=document.getElementById(side+'Players');
 if(!box)throw new Error('Spelerslijst niet gevonden.');
 const rows=[];
 box.querySelectorAll('button').forEach(button=>{
  const text=button.innerText||button.textContent||'';
  const numberNode=button.querySelector('b,.rugnummer-groot,[data-number]');
  const numberText=numberNode?.textContent?.trim()||text.trim();
  const match=numberText.match(/^\s*(\d{1,3})\b/);
  if(!match)return;
  const number=Number(match[1]);
  const nameNode=button.querySelector('.speler-subnaam,[data-name],small');
  let name=nameNode?.textContent?.trim()||'';
  if(!name){name=text.replace(/^\s*\d{1,3}\b/,'').replace(/\b\d+\s*(?:goals|doelpunten)\b/gi,'').trim()}
  if(name)rows.push([number,name]);
 });
 rows.sort((a,b)=>a[0]-b[0]);
 if(!rows.length){alert('Geen spelers gevonden om te exporteren. Controleer of de spelersknoppen zichtbaar zijn.');return}
 const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';
 const content='\uFEFFrugnummer;naam\r\n'+rows.map(([n,name])=>n+';'+quote(name)).join('\r\n')+'\r\n';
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