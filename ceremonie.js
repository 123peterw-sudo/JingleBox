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
 for(const key of ceremonyKeys){
  try{const tracks=await readMusic('ceremony-'+key);if(tracks.length)ceremonyTracks[key]=tracks[0]}catch(e){console.warn('Geluid herstellen:',key,e)}
  ceremonyPaint(key);
 }
}
for(const key of ceremonyKeys){
 $('ceremonyFile'+key).onchange=async e=>{
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  if(!/\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i.test(file.name)){$('ceremonyStatus').textContent='Kies een geldig audiobestand.';return}
  try{await writeMusic('ceremony-'+key,[{name:file.name,blob:file}]);ceremonyTracks[key]={name:file.name,blob:file};ceremonyPaint(key);$('ceremonyStatus').textContent=key+': bestand opgeslagen.'}
  catch(err){$('ceremonyStatus').textContent='Opslaan mislukt: '+err.message}
 };
 const btn=$('ceremony'+key);
 let holdTimer=null,held=false,startX=0,startY=0;
 const cancelHold=()=>{if(holdTimer!==null){clearTimeout(holdTimer);holdTimer=null}};
 btn.addEventListener('pointerdown',e=>{if(e.button!==0)return;held=false;startX=e.clientX;startY=e.clientY;cancelHold();holdTimer=setTimeout(()=>{held=true;holdTimer=null;btn.dataset.suppressClick='1';$('ceremonyFile'+key).click()},2000)});
 btn.addEventListener('pointermove',e=>{if(Math.abs(e.clientX-startX)>12||Math.abs(e.clientY-startY)>12)cancelHold()});
 ['pointerup','pointercancel','pointerleave'].forEach(type=>btn.addEventListener(type,cancelHold));
 btn.addEventListener('contextmenu',e=>e.preventDefault());
 btn.onclick=async()=>{
  if(btn.dataset.suppressClick==='1'){delete btn.dataset.suppressClick;return;}
  if(ceremonyUsed[key]||(key!=='TUNE'&&!ceremonyTracks[key]))return;
  const track=ceremonyTracks[key];
  if(key==='TUNE'){$('tuneSheet').hidden=false;$('closeTuneSheet').focus()}
  try{
   if(track){prepareNext();source='ceremony';audio.src=URL.createObjectURL(track.blob);audio.volume=Number($('volume').value)/100;await audio.play()}ceremonyUsed[key]=true;try{localStorage.setItem(ceremonyUsedKey,JSON.stringify(ceremonyUsed))}catch{}
   ceremonyPaint(key);$('ceremonyStatus').textContent=key+(track?' afgespeeld':' geopend')+'; beschikbaar na Nieuwe wedstrijd.';
  }catch(err){$('ceremonyStatus').textContent='Afspelen mislukt: '+err.message}
 };
}
restoreCeremony();

$('closeTuneSheet').onclick=()=>{$('tuneSheet').hidden=true};
