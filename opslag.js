const DB_NAME='bocholt-jinglebox-audio',DB_VERSION=1,USED_KEY='bocholt-used-jingles-v1';
let dbPromise=null;
function openMusicDB(){
 if(!('indexedDB' in window))return Promise.reject(new Error('IndexedDB niet beschikbaar'));
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,DB_VERSION);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('playlists'))req.result.createObjectStore('playlists',{keyPath:'category'})};
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error||new Error('Database openen mislukt'));
  req.onblocked=()=>reject(new Error('Database wordt geblokkeerd door een ander tabblad'));
 }).catch(e=>{dbPromise=null;throw e});
 return dbPromise;
}
async function readMusic(category){
 const db=await openMusicDB();return new Promise((resolve,reject)=>{
  const tx=db.transaction('playlists','readonly'),req=tx.objectStore('playlists').get(category);
  req.onsuccess=()=>resolve(req.result?.tracks||[]);
  req.onerror=()=>reject(req.error||new Error('Lezen mislukt'));
  tx.onabort=()=>reject(tx.error||new Error('Lezen afgebroken'));
 });
}
async function writeMusic(category,tracks){
 const db=await openMusicDB();return new Promise((resolve,reject)=>{
  const tx=db.transaction('playlists','readwrite');
  tx.objectStore('playlists').put({category,tracks});
  tx.oncomplete=()=>resolve();
  tx.onerror=()=>reject(tx.error||new Error('Opslaan mislukt'));
  tx.onabort=()=>reject(tx.error||new Error('Opslaan afgebroken'));
 });
}
function saveUsed(){try{localStorage.setItem(USED_KEY,JSON.stringify({jingles:[...usedJingles],pause:[...usedPause],stico:[...usedStico],loops:[...usedLoops]}))}catch(e){console.warn('Afspeelhistoriek niet opgeslagen',e)}}
function restoreUsed(){try{const v=JSON.parse(localStorage.getItem(USED_KEY)||'{}');const valid=x=>Array.isArray(x)?x.filter(Number.isInteger):[];usedJingles=new Set(valid(Array.isArray(v)?v:v.jingles));usedPause=new Set(valid(v.pause));usedStico=new Set(valid(v.stico));usedLoops=new Set(valid(v.loops))}catch{usedJingles=new Set();usedPause=new Set();usedStico=new Set();usedLoops=new Set()}}
function setPlaylist(category,tracks){
 const next=tracks.map(t=>({name:t.name,url:URL.createObjectURL(t.blob)}));
 stop();
 const old=category==='jingles'?files:category==='pause'?pauseFiles:category==='stico'?sticoFiles:loopFiles;
 if(category==='jingles')files=next;
 else if(category==='pause')pauseFiles=next;
 else if(category==='stico')sticoFiles=next;
 else loopFiles=next;
 old.forEach(t=>URL.revokeObjectURL(t.url));
 drawAudio();drawPause();drawStico();drawLoops();
}
const statusId={jingles:'audioStatus',pause:'pauseStatus',stico:'sticoStatus',loops:'loopStatus'};
async function importMusic(category,fileList){
 const all=Array.from(fileList||[]);if(!all.length)return;
 const selected=all.filter(f=>/\.(mp3|wav|ogg|m4a|aac|flac|opus)$/i.test(f.name));
 const status=$(statusId[category]);
 if(!selected.length){status.textContent='Kies een audiobestand (MP3, WAV, M4A, AAC, OGG, FLAC of OPUS).';return}
status.textContent='Muziek wordt opgeslagen…';
 let tracks=selected.map(f=>({name:f.name,blob:f})),skipped=0;
 try{
  if(category==='jingles'){
   const existing=await readMusic(category);
   const key=t=>t.name.trim().toLocaleLowerCase('nl-BE')+'|'+t.blob.size;
   const known=new Set(existing.map(key));
   const unique=[];
   for(const track of tracks){const id=key(track);if(known.has(id)){skipped++;continue}known.add(id);unique.push(track)}
   if(!unique.length){status.textContent='Geen nieuwe jingles: '+skipped+' dubbele bestand(en) overgeslagen.';return}
   tracks=existing.concat(unique);
  }
  await writeMusic(category,tracks);
  if(category==='pause')usedPause.clear();
  if(category==='stico')usedStico.clear();
  if(category==='loops')usedLoops.clear();
  if(category==='loops'){selectedLoop=0;try{localStorage.setItem('bocholt-selected-loop','0')}catch{}}
  saveUsed();
  setPlaylist(category,tracks);
  status.textContent=tracks.length+' nummer(s) opgeslagen.'+(skipped?' '+skipped+' dubbele jingle(s) overgeslagen.':'');
 }catch(e){console.error(e);status.textContent='Opslaan mislukt ('+(e.name||e.message)+'). Controleer de beschikbare opslagruimte. Bestaande muziek blijft behouden.'}
}
async function restoreMusic(){
 restoreUsed();
 for(const category of ['jingles','pause','stico','loops']){
  try{
   const tracks=await readMusic(category);
   if(tracks.length){setPlaylist(category,tracks);$(statusId[category]).textContent=tracks.length+' opgeslagen nummer(s) hersteld.'}
  }catch(e){console.error(e);$(statusId[category]).textContent='Muziek herstellen mislukt: '+(e.message||e.name)}
 }
}
// Een aparte looplijst. Doelpunten van de thuisploeg starten de gekozen loop.
