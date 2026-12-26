function randomPause(){if(pauseFiles.length<=1)return 0;let i=Math.floor(Math.random()*(pauseFiles.length-1));return i>=pausePlaying?i+1:i}
function drawPause(){const box=$('pauseGrid');box.replaceChildren();pauseFiles.forEach((f,i)=>{const b=document.createElement('button');b.textContent=(i===pausePlaying&&!audio.paused?'▶ ':'♫ ')+f.name;b.className=i===pausePlaying?'green':usedPause.has(i)?'danger':'purple';attachMusicButton(b,'pause',i,()=>playPause(i));box.append(b)})}
function playPause(i){if(!pauseFiles.length){$('pauseStatus').textContent='Laad eerst pauzemuziek.';return}prepareNext();source='pause';pausePlaying=i;usedPause.add(i);saveUsed();audio.src=pauseFiles[i].url;audio.volume=1;if(typeof connectMasterAudio==='function')connectMasterAudio(audio);audio.play().then(()=>{drawPause();$('pauseStatus').textContent='Speelt: '+pauseFiles[i].name}).catch(e=>{$('pauseStatus').textContent='Afspelen mislukt: '+e.message;pausePlaying=-1;drawPause()})}
$('pauseFiles').onchange=async e=>{await importMusic('pause',e.target.files);e.target.value=''};
$('pauseShuffle').onclick=()=>{pauseShuffle=!pauseShuffle;$('pauseShuffle').textContent='Shuffle: '+(pauseShuffle?'aan':'uit');$('pauseShuffle').classList.toggle('green',pauseShuffle)};
$('pausePlay').onclick=()=>{if(pauseFiles.length)playPause(pauseShuffle?randomUnplayed('pause'):0);else $('pauseStatus').textContent='Laad eerst pauzemuziek.'};
$('pauseNext').onclick=()=>{if(pauseFiles.length)playPause(pauseShuffle?randomUnplayed('pause'):(pausePlaying+1)%pauseFiles.length)};
// Verplaatsmodus: tik eerst op de te verplaatsen knop, daarna op de bestemming.
const moveMode={jingles:false,pause:false,stico:false},moveStart={jingles:null,pause:null,stico:null};
for(const category of ['jingles','pause','stico']){
 const moveButton=$('move-'+category);
 if(!moveButton)continue;
 moveButton.onclick=()=>{
  moveMode[category]=!moveMode[category];moveStart[category]=null;
  moveButton.textContent='Verplaats: '+(moveMode[category]?'aan':'uit');
  moveButton.className=moveMode[category]?'green':'warn';
  drawAudio();drawPause();drawStico();
 };
}
const moveBusy={jingles:false,pause:false,stico:false};
function selectMove(category,index){
 if(moveBusy[category])return;
 if(moveStart[category]===null){moveStart[category]=index;$(statusId[category]).textContent='Nummer '+(index+1)+' gekozen. Tik op de nieuwe positie.';return}
 const from=moveStart[category];moveStart[category]=null;
 if(from!==index)reorderMusic(category,from,index);
 else $(statusId[category]).textContent='Kies een andere positie om te verplaatsen.';
}
  // Verplaats de volledige track (naam en audioblob) en bewaar exact dezelfde volgorde.
  async function reorderMusic(category,from,to){
   if(moveBusy[category])return;
   moveBusy[category]=true;
   const status=$(statusId[category]);
   try{
    const current=categoryList(category);
    if(from<0||to<0||from>=current.length||to>=current.length)return;
    const tracks=await readMusic(category);
    // Stop bij een afwijkende lijst, anders kan een knop bij de verkeerde MP3 horen.
    if(tracks.length!==current.length||tracks.some((t,i)=>t.name!==current[i].name)){
     status.textContent='Muzieklijst gewijzigd. Vernieuw eerst de pagina.';return;
    }
    const oldIndices=tracks.map((_,i)=>i);
    const [track]=tracks.splice(from,1);
    tracks.splice(to,0,track);
    const [oldIndex]=oldIndices.splice(from,1);
    oldIndices.splice(to,0,oldIndex);
    await writeMusic(category,tracks);
    const used=categoryUsed(category);
    const updated=new Set();
    oldIndices.forEach((old,i)=>{if(used.has(old))updated.add(i)});
    if(category==='jingles')usedJingles=updated;
    else if(category==='pause')usedPause=updated;
    else usedStico=updated;
    saveUsed();
    setPlaylist(category,tracks);
    status.textContent='Knop en MP3 samen verplaatst en opgeslagen.';
   }catch(e){console.error(e);status.textContent='Verplaatsen mislukt: '+(e.message||e.name)}
   finally{moveBusy[category]=false;moveStart[category]=null}
  }
// Lang indrukken: bevestiging en definitief verwijderen uit IndexedDB.
function attachMusicButton(button,category,index,playAction){
 let timer=null,held=false,active=false,moved=false,suppressClick=false,x=0,y=0,latestX=0,latestY=0;
 button.dataset.musicCategory=category;button.dataset.musicIndex=String(index);
 button.style.touchAction='none';
 const cancel=()=>{clearTimeout(timer);timer=null;active=false;button.style.outline=''};
 button.addEventListener('pointerdown',e=>{
  if(moveMode[category]||e.button!==0)return;
  held=false;moved=false;active=true;x=latestX=e.clientX;y=latestY=e.clientY;
  clearTimeout(timer);
  timer=setTimeout(()=>{if(active){held=true;button.style.outline='3px solid #facc15';$(statusId[category]).textContent='Sleep naar een andere knop om te verplaatsen. Loslaten zonder slepen vraagt om verwijderen.'}},650);
 });
 button.addEventListener('pointermove',e=>{
  if(!active)return;latestX=e.clientX;latestY=e.clientY;
  if(!held&&(Math.abs(latestX-x)>12||Math.abs(latestY-y)>12))cancel();
  if(held&&(Math.abs(latestX-x)>20||Math.abs(latestY-y)>20))moved=true;
 });
 button.addEventListener('pointerup',e=>{
  if(!active)return;
  latestX=e.clientX;latestY=e.clientY;
  const wasHeld=held,wasMoved=moved;cancel();
    if(wasHeld)suppressClick=true;
  if(!wasHeld)return;
  if(wasMoved){
   const target=document.elementFromPoint(latestX,latestY)?.closest('[data-music-category]');
   if(target&&target.dataset.musicCategory===category){
    const destination=Number(target.dataset.musicIndex);
    if(destination!==index)reorderMusic(category,index,destination);
   }else $(statusId[category]).textContent='Sleep naar een muziekknop in hetzelfde tabblad.';
  }else deleteMusic(category,index);
 });
 button.addEventListener('pointercancel',cancel);
 button.addEventListener('contextmenu',e=>e.preventDefault());
 button.addEventListener('click',e=>{if(suppressClick||held||moved){e.preventDefault();suppressClick=false;held=false;moved=false;return}if(moveMode[category]){selectMove(category,index);return}playAction()});
}
async function deleteMusic(category,index){
 const current=category==='jingles'?files:category==='pause'?pauseFiles:sticoFiles;
 const item=current[index];if(!item)return;
 if(!confirm('Wil je "'+item.name+'" definitief verwijderen uit '+(category==='jingles'?'Jingles':category==='pause'?'Pauze':'Animatie')+'?'))return;
 const status=$(statusId[category]);
 try{
  const tracks=await readMusic(category);
  if(index>=tracks.length||tracks[index].name!==item.name){status.textContent='De muzieklijst is gewijzigd. Probeer opnieuw.';return}
  tracks.splice(index,1);
  await writeMusic(category,tracks);
  const used=category==='jingles'?usedJingles:category==='pause'?usedPause:usedStico;
  const shifted=new Set();for(const n of used){if(n<index)shifted.add(n);else if(n>index)shifted.add(n-1)}
  if(category==='jingles')usedJingles=shifted;
  else if(category==='pause')usedPause=shifted;
  else usedStico=shifted;
  saveUsed();setPlaylist(category,tracks);
  status.textContent='Verwijderd: '+item.name;
 }catch(e){console.error(e);status.textContent='Verwijderen mislukt: '+(e.message||e.name)}
}
