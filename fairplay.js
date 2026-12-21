(()=>{
'use strict';
const $=id=>document.getElementById(id);
const key='bocholt-jinglebox-fairplay-v1';
const title=$('tuneSheetTitle'),body=$('tuneSheet')?.querySelector('.tune-sheet-content p');
const heading=$('fairplayHeading'),text=$('fairplayBody'),status=$('fairplayStatus');
if(!title||!body||!heading||!text)return;
const defaults={heading:title.textContent,body:body.textContent};
function read(){try{const d=JSON.parse(localStorage.getItem(key)||'null');return d&&typeof d.heading==='string'&&typeof d.body==='string'?d:defaults}catch{return defaults}}
function apply(d){title.textContent=d.heading;body.textContent=d.body;body.style.whiteSpace='pre-wrap'}
function save(){const d={heading:heading.value.trim(),body:text.value.trim()};if(!d.heading||!d.body){status.textContent='Vul de aanhef en de fairplayregels in.';return false}
 try{localStorage.setItem(key,JSON.stringify(d));apply(d);status.textContent='Fairplaytekst opgeslagen. Deze verschijnt bij TUNE.';return true}
 catch(e){status.textContent='Opslaan mislukt: '+e.message;return false}}
const current=read();heading.value=current.heading;text.value=current.body;apply(current);
$('fairplaySave')?.addEventListener('click',save);
$('fairplayPreview')?.addEventListener('click',()=>{if(!save())return;$('tuneSheet').hidden=false;$('closeTuneSheet')?.focus()});
$('fairplayDefault')?.addEventListener('click',()=>{if(!confirm('De oorspronkelijke fairplaytekst herstellen?'))return;heading.value=defaults.heading;text.value=defaults.body;save()});
})();
