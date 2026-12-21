// Vier eenmalige wedstrijdgeluiden; muziek wordt lokaal in IndexedDB opgeslagen.
const ceremonyKeys=['TUNE','UIT','THUIS','START'];
const ceremonyUsedKey='bocholt-ceremony-used-v1';
let activeCeremonyKey=null;
let ceremonyUsed={};try{ceremonyUsed=JSON.parse(localStorage.getItem(ceremonyUsedKey)||'{}')||{}}catch{ceremonyUsed={}}
const ceremonyTracks={};
// iOS Safari negeert vaak HTMLMediaElement.volume. Gebruik daarom Web Audio GainNode.
let ceremonyAudioContext=null, ceremonyGain=null, ceremonyConnectedAudio=null;
const ceremonyAudioNodes=new WeakMap();
function ensureCeremonyGain(){
 const currentAudio=audio;
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)throw new Error('Web Audio wordt niet ondersteund op dit toestel.');
 if(!ceremonyAudioContext)ceremonyAudioContext=new Context();
 if(!ceremonyAudioNodes.has(currentAudio)){
  const sourceNode=ceremonyAudioContext.createMediaElementSource(currentAudio);
  const gainNode=ceremonyAudioContext.createGain();
  sourceNode.connect(gainNode);gainNode.connect(ceremonyAudioContext.destination);
  ceremonyAudioNodes.set(currentAudio,gainNode);
 }
 ceremonyConnectedAudio=currentAudio;
 ceremonyGain=ceremonyAudioNodes.get(currentAudio);
 ceremonyGain.gain.setValueAtTime(masterCeremonyVolume(),ceremonyAudioContext.currentTime);
 return ceremonyGain;
}
// Eén masterwaarde voor alle ceremoniejingles, ook na een overgang.
const masterVolumeKey='jinglebox-master-volume-v1';
const masterVolumeIds=['tuneVolume','uitVolume','thuisVolume','startVolume','volume'];
let masterVolumePercent=Number(localStorage.getItem(masterVolumeKey));
if(!Number.isFinite(masterVolumePercent)||!localStorage.getItem(masterVolumeKey))masterVolumePercent=100;
masterVolumePercent=Math.max(0,Math.min(100,masterVolumePercent));
function masterCeremonyVolume(){return masterVolumePercent/100;}
function setMasterCeremonyVolume(value){
 masterVolumePercent=Math.max(0,Math.min(100,Number(value)||0));
 try{localStorage.setItem(masterVolumeKey,String(masterVolumePercent));}catch{}
 masterVolumeIds.forEach(id=>{
  const el=document.getElementById(id);if(el)el.value=String(masterVolumePercent);
  const out=document.getElementById(id==='volume'?'volumeValue':id+'Value');
  if(out)out.textContent=masterVolumePercent+'%';
 });
 if(ceremonyConnectedAudio===audio && ceremonyGain)ceremonyGain.gain.setValueAtTime(masterCeremonyVolume(),ceremonyAudioContext.currentTime);
 // Bestaande algemene volume-instelling blijft gekoppeld.
 if(typeof audio!=='undefined'&&audio)audio.volume=1; // Alleen GainNode regelt de uitgang, niet tweemaal dempen.
}
function applyCeremonyVolume(){setMasterCeremonyVolume(masterVolumePercent);}
window.addEventListener('DOMContentLoaded',()=>{
 setMasterCeremonyVolume(masterVolumePercent);
 masterVolumeIds.forEach(id=>{
  const el=document.getElementById(id);if(!el)return;
  el.addEventListener('input',event=>setMasterCeremonyVolume(event.target.value));
 });
});

function ceremonyPaint(key){
 const button=$('ceremony'+key),track=ceremonyTracks[key];
 button.disabled=false;
 button.setAttribute('aria-disabled',String(!!ceremonyUsed[key]||(key!=='TUNE'&&key!=='UIT'&&!track))); 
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
  prepareNext();source='ceremony';activeCeremonyKey=key;audio.src=URL.createObjectURL(track.blob);
  ensureCeremonyGain();
  await ceremonyAudioContext.resume();
  audio.volume=1; // Mastervolume loopt uitsluitend via de GainNode.
  applyCeremonyVolume(key);
  await audio.play();
  ensureCeremonyGain(); // Ook na wissel van speler of audio-element mastervolume toepassen.
  ceremonyUsed[key]=true;
  try{localStorage.setItem(ceremonyUsedKey,JSON.stringify(ceremonyUsed))}catch{}
  ceremonyPaint(key);
  $('ceremonyStatus').textContent=key+' afgespeeld; opnieuw beschikbaar na Nieuwe wedstrijd.';
  if(key==='TUNE')updateTuneStartButton();
  if(key==='UIT')updateUitStartButton();
 }catch(err){$('ceremonyStatus').textContent='Afspelen mislukt: '+err.message}
}
function updateTuneStartButton(){
 const button=$('playTuneFromSheet');if(!button)return;
 button.disabled=!!ceremonyUsed.TUNE||!ceremonyTracks.TUNE;
 button.textContent=ceremonyUsed.TUNE?'Jingle reeds gebruikt':!ceremonyTracks.TUNE?'Geen TUNE-jingle geladen':'▶ START JINGLE';
}
$('playTuneFromSheet').onclick=()=>playCeremonyTrack('TUNE');
function updateUitStartButton(){
 const button=$('playUitFromSheet');if(!button)return;
 button.disabled=!!ceremonyUsed.UIT||!ceremonyTracks.UIT;
 button.textContent=ceremonyUsed.UIT?'Jingle reeds gebruikt':!ceremonyTracks.UIT?'Geen UIT-jingle geladen':'▶ START JINGLE';
}
function showUitOfficials(){
 const fields=[['Scheidsrechter 1','officialRef1'],['Scheidsrechter 2','officialRef2'],['Waarnemer aan tafel','officialObserver'],['Tafelofficial 1','officialTable1'],['Tafelofficial 2','officialTable2']];
 const box=$('uitOfficialsList');box.replaceChildren();
 for(const [label,id] of fields){
  const row=document.createElement('div');
  const strong=document.createElement('strong');strong.textContent=label+': ';
  const value=document.createElement('span');value.textContent=$(id)?.value.trim()||'Niet ingevuld';
  row.append(strong,value);box.append(row);
 }
}
function showUitAwayPlayers(){
 const box=$('uitAwayPlayers');if(!box)return;
 box.replaceChildren();
 const players=(typeof state!=='undefined'&&Array.isArray(state.players?.away))?state.players.away:[];
 if(!players.length){box.textContent='Nog geen bezoekende spelers ingevoerd.';return;}
 let phonetics={};try{phonetics=JSON.parse(localStorage.getItem('jinglebox-phonetic-v1')||'{}')||{}}catch{}
 for(const p of [...players].sort((a,b)=>Number(a.number)-Number(b.number))){
  const row=document.createElement('div');row.style.marginBottom='7px';
  const name=document.createElement('strong');name.textContent=(p.number?'#'+p.number+' · ':'')+p.name;
  row.append(name);
  const pronunciation=phonetics['away|'+p.number];
  if(pronunciation?.phonetic){const sub=document.createElement('div');sub.style.cssText='font-size:.92em;color:#eab308;padding-left:12px';sub.textContent='Fonetisch: '+pronunciation.phonetic;row.append(sub)}
  box.append(row);
 }
}
  function showThuisPlayers(){
   const box=$('thuisPlayersList');box.replaceChildren();
   const players=Array.isArray(state?.players?.home)?[...state.players.home]:[];
   if(!players.length){box.textContent='Nog geen spelers ingevoerd.';return;}
   let phonetics={};try{phonetics=JSON.parse(localStorage.getItem('jinglebox-phonetic-v1')||'{}')||{}}catch{}
   for(const p of players.sort((a,b)=>Number(a.number)-Number(b.number))){
    const row=document.createElement('div');row.style.marginBottom='9px';
    const name=document.createElement('strong');name.textContent='#'+p.number+' · '+p.name;row.append(name);
    const phonetic=phonetics['home|'+p.number]?.phonetic;
    if(phonetic){const sub=document.createElement('div');sub.style.cssText='color:#eab308;font-size:.92em;padding-left:12px';sub.textContent='Fonetisch: '+phonetic;row.append(sub)}
    box.append(row);
   }
  }
  function updateThuisStartButton(){const b=$('playThuisFromSheet');b.disabled=!!ceremonyUsed.THUIS||!ceremonyTracks.THUIS;b.textContent=ceremonyUsed.THUIS?'Jingle reeds gebruikt':!ceremonyTracks.THUIS?'Geen THUIS-jingle geladen':'▶ START JINGLE'}
  $('playThuisFromSheet').onclick=()=>playCeremonyTrack('THUIS');
  $('closeThuisSheet').onclick=()=>{$('thuisSheet').hidden=true};
  $('thuisSheet').addEventListener('click',e=>{if(e.target===$('thuisSheet'))$('thuisSheet').hidden=true});
$('nextUitPlayers').onclick=()=>{showUitAwayPlayers();$('uitSheet').hidden=true;$('uitPlayersSheet').hidden=false;updateUitStartButton();};
$('playUitFromSheet').onclick=()=>playCeremonyTrack('UIT');
for(const [key,id] of [['TUNE','tune'],['START','start']]){
 // De centrale mastervolume-listener verwerkt deze schuifregelaar.
}
$('playStartFromSheet').onclick=()=>playCeremonyTrack('START');
$('closeStartSheet').onclick=()=>{$('startSheet').hidden=true};
$('startSheet').addEventListener('click',e=>{if(e.target===$('startSheet'))$('startSheet').hidden=true});
// Centrale mastervolume-listener regelt deze schuif.
// Centrale mastervolume-listener regelt deze schuif.
$('closeUitPlayersSheet').onclick=()=>{$('uitPlayersSheet').hidden=true};
$('uitPlayersSheet').addEventListener('click',e=>{if(e.target===$('uitPlayersSheet'))$('uitPlayersSheet').hidden=true});
$('closeUitSheet').onclick=()=>{$('uitSheet').hidden=true};
$('uitSheet').addEventListener('click',e=>{if(e.target===$('uitSheet'))$('uitSheet').hidden=true});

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
  if(key==='UIT'){
   showUitOfficials();$('uitPlayersSheet').hidden=true;$('uitSheet').hidden=false;$('nextUitPlayers').focus();
   return; // Opening officials sheet never starts music.
  }
    if(key==='THUIS'){showThuisPlayers();$('thuisSheet').hidden=false;updateThuisStartButton();return;}
  if(key==='START'){$('startSheet').hidden=false;$('playStartFromSheet').disabled=!!ceremonyUsed.START||!ceremonyTracks.START;$('playStartFromSheet').textContent=ceremonyUsed.START?'Jingle reeds gebruikt':!ceremonyTracks.START?'Geen START-jingle geladen':'▶ START JINGLE';return;}
   if(ceremonyUsed[key]||!ceremonyTracks[key])return;
  await playCeremonyTrack(key);
 };

}
for(const key of ceremonyKeys){
 try{const tracks=await readMusic('ceremony-'+key);if(tracks.length)ceremonyTracks[key]=tracks[0]}catch(e){console.warn('Geluid herstellen:',key,e)}
 ceremonyPaint(key);
}
updateTuneStartButton();updateUitStartButton();
}
restoreCeremony();

$('closeTuneSheet').onclick=()=>{$('tuneSheet').hidden=true};
