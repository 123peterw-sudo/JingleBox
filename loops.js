// JingleBox testversie: lang indrukken verwijdert een loop uit IndexedDB.
let loopDeleteBusy=false;
async function deleteGoalLoop(index){
 if(loopDeleteBusy || !loopFiles[index])return;
 const name=loopFiles[index].name;
 if(!confirm('Loop verwijderen?\n'+name))return;
 loopDeleteBusy=true;
 const status=$('loopStatus');
 try{
  const tracks=await readMusic('loops');
  if(index<0 || index>=tracks.length || tracks[index].name!==name){
   status.textContent='De looplijst is gewijzigd. Vernieuw en probeer opnieuw.';return;
  }
  const next=tracks.filter((_,i)=>i!==index);
  await writeMusic('loops',next);
  const previousSelected=selectedLoop;
  const previousUsed=[...usedLoops];
  selectedLoop=next.length?Math.min(previousSelected>index?previousSelected-1:previousSelected,next.length-1):0;
  usedLoops=new Set(previousUsed.filter(i=>i!==index).map(i=>i>index?i-1:i));
  saveUsed();
  try{localStorage.setItem('bocholt-selected-loop',String(selectedLoop))}catch{}
  setPlaylist('loops',next);
  status.textContent='Loop verwijderd: '+name;
 }catch(e){console.error(e);status.textContent='Verwijderen mislukt: '+(e.message||e.name)}
 finally{loopDeleteBusy=false}
}
function drawLoops(){
 const grid=$('loopGrid');grid.replaceChildren();
 loopFiles.forEach((track,i)=>{
  const b=document.createElement('button');b.type='button';
  b.textContent=(i===selectedLoop?'✓ ':'♫ ')+track.name;
  b.className=usedLoops.has(i)?'danger':i===selectedLoop?'green':'purple';
  b.style.touchAction='manipulation';b.style.userSelect='none';
  let timer=null,pressed=false,longPressed=false,x=0,y=0;
  const cancel=()=>{clearTimeout(timer);timer=null;pressed=false};
  b.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   pressed=true;longPressed=false;x=e.clientX;y=e.clientY;
   clearTimeout(timer);
   timer=setTimeout(()=>{if(pressed){longPressed=true;pressed=false;deleteGoalLoop(i)}},800);
  });
  b.addEventListener('pointermove',e=>{if(pressed&&(Math.abs(e.clientX-x)>12||Math.abs(e.clientY-y)>12))cancel()});
  b.addEventListener('pointerup',cancel);
  b.addEventListener('pointercancel',cancel);
  b.addEventListener('pointerleave',cancel);
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('click',()=>{
   if(longPressed){longPressed=false;return}
   if(loopDeleteBusy)return;
   selectedLoop=i;
   try{localStorage.setItem('bocholt-selected-loop',String(i))}catch{}
   playGoalLoop(i);
  });
  grid.append(b);
 });
}
function playGoalLoop(manualIndex=null){
 if(!loopFiles.length)return;
 const index=manualIndex!==null?manualIndex:(loopShuffle?randomUnplayed('loops'):Math.min(selectedLoop,loopFiles.length-1));
 if(index<0||index>=loopFiles.length)return;
  const track=loopFiles[index];usedLoops.add(index);saveUsed();drawLoops();
 prepareNext();source='loops';audio.src=track.url;audio.loop=false;
 audio.volume=1;connectMasterAudio(audio);
 audio.play().then(()=>{$('loopStatus').textContent='Goal loop speelt: '+track.name}).catch(e=>{$('loopStatus').textContent='Goal loop kon niet starten: '+e.message});
}
$('loopFiles').onchange=async e=>{
 await importMusic('loops',e.target.files);e.target.value='';
 selectedLoop=0;drawLoops();
};
$('loopShuffle').onclick=()=>{loopShuffle=!loopShuffle;$('loopShuffle').textContent='Shuffle: '+(loopShuffle?'aan':'uit');$('loopShuffle').className=loopShuffle?'green':'purple'};
$('loopStop').onclick=()=>{stop();$('loopStatus').textContent='Loop gestopt.'};
$('startGoalLoop').onclick=()=>{if(!loopFiles.length){alert('Voeg eerst een Goal Loop toe in het tabblad Loops.');return}playGoalLoop()};
try{selectedLoop=Math.max(0,Number(localStorage.getItem('bocholt-selected-loop'))||0)}catch{}
