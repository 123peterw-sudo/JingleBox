// Vier eenmalige wedstrijdgeluiden; muziek wordt lokaal in IndexedDB opgeslagen.
const ceremonyKeys=['TUNE','UIT','THUIS','START'];
const ceremonyUsedKey='bocholt-ceremony-used-v1';
let activeCeremonyKey=null;
let ceremonyUsed={};try{ceremonyUsed=JSON.parse(localStorage.getItem(ceremonyUsedKey)||'{}')||{}}catch{ceremonyUsed={}}
const ceremonyTracks={};
// Volume wordt centraal in core.js geregeld, net zoals de werkende fade-out.
function applyCeremonyVolume(){setMasterVolume(masterVolumeValue);}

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
  audio.volume=1;connectMasterAudio(audio);
  applyCeremonyVolume();
  await audio.play();
  ceremonyUsed[key]=true;
  try{localStorage.setItem(ceremonyUsedKey,JSON.stringify(ceremonyUsed))}catch{}
  ceremonyPaint(key);
  $('ceremonyStatus').textContent=key+' afgespeeld; opnieuw beschikbaar na Nieuwe wedstrijd.';
  if(key==='TUNE')updateTuneStartButton();
  if(key==='UIT')updateUitStartButton();
  if(key==='THUIS')updateThuisStartButton();
  if(key==='START'){const b=$('playStartFromSheet');b.disabled=true;b.textContent='Jingle reeds gebruikt';}
 }catch(err){$('ceremonyStatus').textContent='Afspelen mislukt: '+err.message}
}
function updateTuneStartButton(){
 const button=$('playTuneFromSheet');if(!button)return;
 button.disabled=!!ceremonyUsed.TUNE||!ceremonyTracks.TUNE;
 button.textContent=ceremonyUsed.TUNE?'Jingle reeds gebruikt':!ceremonyTracks.TUNE?'Geen TUNE-jingle geladen':'▶ START JINGLE';
}
$('playTuneFromSheet').onclick=()=>playCeremonyTrack('TUNE');
function updateUitStartButton(){
 for(const id of ['playUitFromSheet','playUitFromOfficials']){
  const button=$(id);if(!button)continue;
  button.disabled=!!ceremonyUsed.UIT||!ceremonyTracks.UIT;
  button.textContent=ceremonyUsed.UIT?'Jingle reeds gebruikt':!ceremonyTracks.UIT?'Geen UIT-jingle geladen':'▶ START JINGLE';
 }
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
 const popupTitle=$('uitPlayersTitle');if(popupTitle)popupTitle.textContent=state?.awayName||$('awayClubInput')?.value?.trim()||'Bezoekers';
 const box=$('uitAwayPlayers');if(!box)return;
 box.replaceChildren();
  const clubHeading=document.createElement('h3');clubHeading.textContent=state?.awayName||('Bezoekers');clubHeading.style.cssText='font-size:clamp(25px,6vw,36px);margin:8px 0 14px;color:#facc15;text-align:left';box.append(clubHeading);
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
   const popupTitle=$('thuisSheetTitle');if(popupTitle)popupTitle.textContent=state?.homeName||$('homeClubInput')?.value?.trim()||'Thuisploeg';
   const box=$('thuisPlayersList');box.replaceChildren();
  const clubHeading=document.createElement('h3');clubHeading.textContent=state?.homeName||('Thuisploeg');clubHeading.style.cssText='font-size:clamp(25px,6vw,36px);margin:8px 0 14px;color:#facc15;text-align:left';box.append(clubHeading);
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

// Ceremony sequence: TUNE -> UIT officials -> UIT players -> THUIS -> START.
// NEXT navigates only; it never starts a jingle automatically.
function ceremonyNext(fromId,toId,openKey){
 const next=$(fromId);
 if(!next)return;
 next.addEventListener('click',()=>{
  $(toId).hidden=true;
  if(openKey){$('ceremony'+openKey).click();}
 });
}
ceremonyNext('nextTuneSheet','tuneSheet','UIT');
ceremonyNext('nextUitSheet','uitPlayersSheet','THUIS');
ceremonyNext('nextThuisSheet','thuisSheet','START');
$('nextStartSheet').addEventListener('click',()=>{$('startSheet').hidden=true});

// Officials share the existing UIT jingle and central master volume.
$('playUitFromOfficials').onclick=()=>playCeremonyTrack('UIT');
