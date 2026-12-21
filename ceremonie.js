// Vier eenmalige wedstrijdgeluiden; muziek wordt lokaal in IndexedDB opgeslagen.
const ceremonyKeys=['TUNE','UIT','THUIS','START'];
const ceremonyUsedKey='bocholt-ceremony-used-v1';
let ceremonyUsed={};try{ceremonyUsed=JSON.parse(localStorage.getItem(ceremonyUsedKey)||'{}')||{}}catch{ceremonyUsed={}}
const ceremonyTracks={};
function ceremonyPaint(key){
 const button=$('ceremony'+key),track=ceremonyTracks[key];
 button.disabled=false;
 button.setAttribute('aria-disabled',String(!!ceremonyUsed[key]||(key!=='TUNE'&&!track))); 
 button.className=ceremonyUsed[key]?'danger':track?'green':'purple';
 button.title=ceremonyUsed[key]?'Gebruikt tot nieuwe wedstrijd':track?'Afspelen: '+track.name:'Kies eerst een bestand';

}
function resetCeremonyButtons(){
 ceremonyUsed={};try{localStorage.removeItem(ceremonyUsedKey)}catch{}
 ceremonyKeys.forEach(ceremonyPaint);
}
async function restoreCeremony(){
 async function playCeremonyTrack(key){
 if(ceremonyUsed[key])return;
 const track=ceremonyTracks[key];
 if(!track){$('ceremonyStatus').textContent=key+': kies eerst een audiobestand bij Muziek voorbereiden.';return}
 try{
  prepareNext();source='ceremony';audio.src=URL.createObjectURL(track.blob);
  audio.volume=Number($('volume').value)/100;
  await audio.play();
  ceremonyUsed[key]=true;
  try{localStorage.setItem(ceremonyUsedKey,JSON.stringify(ceremonyUsed))}catch{}
  ceremonyPaint(key);
  $('ceremonyStatus').textContent=key+' afgespeeld; opnieuw beschikbaar na Nieuwe wedstrijd.';
  if(key==='TUNE')updateTuneStartButton();
 }catch(err){$('ceremonyStatus').textContent='Afspelen mislukt: '+err.message}
}
function updateTuneStartButton(){
 const button=$('playTuneFromSheet');if(!button)return;
 button.disabled=!!ceremonyUsed.TUNE||!ceremonyTracks.TUNE;
 button.textContent=ceremonyUsed.TUNE?'Jingle reeds gebruikt':!ceremonyTracks.TUNE?'Geen TUNE-jingle geladen':'▶ START JINGLE';
}
$('playTuneFromSheet').onclick=()=>playCeremonyTrack('TUNE');
for(const key of ceremonyKeys){
  try{const tracks=await readMusic('ceremony-'+key);if(tracks.length)ceremonyTracks[key]=tracks[0]}catch(e){console.warn('Geluid herstellen:',key,e)}
  ceremonyPaint(key);
 }
 updateTuneStartButton();
}
for(const key of ceremonyKeys){
 $('ceremonyFile'+key).onchange=async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  if(!/\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i.test(file.name)){$('ceremonyStatus').textContent='Kies een geldig audiobestand.';return}
  try{await writeMusic('ceremony-'+key,[{name:file.name,blob:file}]);ceremonyTracks[key]={name:file.name,blob:file};ceremonyPaint(key);$('ceremonyStatus').textContent=key+': bestand opgeslagen.'}
  catch(err){$('ceremonyStatus').textContent='Opslaan mislukt: '+err.message}
 };
 const btn=$('ceremony'+key);
 btn.onclick=async()=>{
  if(key==='TUNE'){
   $('tuneSheet').hidden=false;
   updateTuneStartButton();
   $('playTuneFromSheet').focus();
   return; // Never play the jingle by opening the text.
  }
  if(ceremonyUsed[key]||!ceremonyTracks[key])return;
  await playCeremonyTrack(key);
 };

}
restoreCeremony();

$('closeTuneSheet').onclick=()=>{$('tuneSheet').hidden=true};
