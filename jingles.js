function stop(){clearInterval(fadeTimer);fadeTimer=null;clearInterval(outgoingFade);outgoingFade=null;if(outgoingAudio){outgoingAudio.pause();outgoingAudio=null}audio.loop=false;audio.pause();audio.currentTime=0;playing=-1;pausePlaying=-1;sticoPlaying=-1;drawAudio();drawPause();drawStico();drawLoops()}$('stop').onclick=stop;
// Nieuwe speler start direct op ingesteld volume; oude speler sterft in de ingestelde fadetijd uit.
function prepareNext(){
 clearInterval(fadeTimer);fadeTimer=null;
 clearInterval(outgoingFade);outgoingFade=null;
 if(outgoingAudio){outgoingAudio.pause();outgoingAudio=null}
 const old=audio;
 old.onended=null;
 if(!old.paused){
  outgoingAudio=old;
  const duration=Math.max(0,Number($('fadeSeconds').value)*1000),start=performance.now(),initial=old.volume;
  if(duration===0){old.pause();outgoingAudio=null}
  else outgoingFade=setInterval(()=>{
   const ratio=Math.min(1,(performance.now()-start)/duration);
   old.volume=Math.max(0,initial*(1-ratio));
   if(ratio>=1){clearInterval(outgoingFade);outgoingFade=null;old.pause();if(outgoingAudio===old)outgoingAudio=null}
  },40);
 }
 audio=new Audio();audio.onended=handleAudioEnded;
 playing=-1;pausePlaying=-1;sticoPlaying=-1;
 drawAudio();drawPause();drawStico();
}

$('fade').onclick=()=>{clearInterval(fadeTimer);if(audio.paused)return;const duration=Number($('fadeSeconds').value)*1000,start=performance.now(),initialVolume=audio.volume;if(duration===0){stop();return}fadeTimer=setInterval(()=>{const progress=Math.min(1,(performance.now()-start)/duration);audio.volume=initialVolume*(1-progress);if(progress>=1){stop();audio.volume=Number($('volume').value)/100}},40)};
$('fadeSeconds').oninput=e=>$('fadeValue').textContent=e.target.value;
$('volume').oninput=e=>{$('volumeValue').textContent=e.target.value+'%';if(!fadeTimer)audio.volume=Number(e.target.value)/100};
$('audioFiles').onchange=async e=>{await importMusic('jingles',e.target.files);e.target.value=''};
function drawAudio(){const box=$('jingleGrid');box.replaceChildren();files.forEach((f,i)=>{const b=document.createElement('button');b.textContent=(i===playing&&!audio.paused?'▶ ':'♫ ')+f.name;b.className=i===playing?'green':usedJingles.has(i)?'danger':'purple';attachMusicButton(b,'jingles',i,()=>play(i));box.append(b)})}
function play(i){prepareNext();source='jingles';playing=i;usedJingles.add(i);saveUsed();audio.src=files[i].url;audio.volume=Number($('volume').value)/100;audio.play().then(drawAudio).catch(e=>{$('audioStatus').textContent='Afspelen mislukt: '+e.message;playing=-1;drawAudio()})}
function categoryList(c){return c==='jingles'?files:c==='pause'?pauseFiles:c==='stico'?sticoFiles:loopFiles}
function categoryUsed(c){return c==='jingles'?usedJingles:c==='pause'?usedPause:c==='stico'?usedStico:usedLoops}
function randomUnplayed(c){
 const list=categoryList(c),used=categoryUsed(c);
 if(!list.length)return -1;
 const choices=list.map((_,i)=>i).filter(i=>!used.has(i));
 const pool=choices.length?choices:list.map((_,i)=>i);
 return pool[Math.floor(Math.random()*pool.length)];
}
function completeCycle(c){
 const list=categoryList(c),used=categoryUsed(c);
 if(list.length&&used.size>=list.length){used.clear();saveUsed();drawAudio();drawPause();drawStico();drawLoops();}
}
function handleAudioEnded(){if(source==='stico'){if(sticoShuffle&&sticoFiles.length)playStico((completeCycle('stico'),randomUnplayed('stico')));else{sticoPlaying=-1;completeCycle('stico');drawStico()}}else if(source==='pause'){if(pauseShuffle&&pauseFiles.length)playPause((completeCycle('pause'),randomUnplayed('pause')));else{pausePlaying=-1;completeCycle('pause');drawPause()}}else if(shuffle&&files.length){play((completeCycle('jingles'),randomUnplayed('jingles')))}else{playing=-1;completeCycle(source==='loops'?'loops':'jingles');drawAudio();drawLoops()}}
$('shuffle').onclick=()=>{shuffle=!shuffle;$('shuffle').textContent='Shuffle: '+(shuffle?'aan':'uit');$('shuffle').classList.toggle('green',shuffle)};
