function drawLoops(){
 const grid=$('loopGrid');grid.replaceChildren();
 loopFiles.forEach((track,i)=>{
  const b=document.createElement('button');b.type='button';
  b.textContent=(i===selectedLoop?'✓ ':'♫ ')+track.name;
  b.className=usedLoops.has(i)?'danger':i===selectedLoop?'green':'purple';
  b.onclick=()=>{selectedLoop=i;try{localStorage.setItem('bocholt-selected-loop',String(i))}catch{}drawLoops();$('loopStatus').textContent='Geselecteerd: '+track.name};
  grid.append(b);
 });
}
function playGoalLoop(){
 if(!loopFiles.length)return;
 const index=loopShuffle?randomUnplayed('loops'):Math.min(selectedLoop,loopFiles.length-1);
 const track=loopFiles[index];usedLoops.add(index);saveUsed();drawLoops();
 prepareNext();source='loops';audio.src=track.url;audio.loop=false;
 audio.volume=Number($('volume').value)/100;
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
