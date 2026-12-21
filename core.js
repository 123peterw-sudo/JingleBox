
'use strict';
const $=id=>document.getElementById(id),KEY='bocholt-jingle-score-v1';
const initial=()=>({homeName:'Achilles',awayName:'Tegenstander',home:0,away:0,players:{home:[],away:[]},goals:[]});
let state;try{state={...initial(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{state=initial()}
if(!state.players||!Array.isArray(state.goals))state=initial();
if(state.homeName==='Sezoens Achilles Bocholt')state.homeName='Achilles';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){console.warn('Opslag mislukt',e)}};
let audio=new Audio();let outgoingAudio=null,outgoingFade=null;let files=[],shuffle=false,fadeTimer=null,playing=-1,wakeLock=null,overlayTimer=null,pauseFiles=[],pauseShuffle=true,pausePlaying=-1,source='jingles',sticoFiles=[],sticoShuffle=false,sticoPlaying=-1,usedJingles=new Set(),usedPause=new Set(),usedStico=new Set(),usedLoops=new Set(),loopFiles=[],selectedLoop=0,loopShuffle=true;
function render(){ $('homeScore').textContent=state.home;$('awayScore').textContent=state.away;for(const s of ['home','away']){$(s+'Label').textContent=state[s+'Name'];$(s+'Title').textContent=state[s+'Name'];$(s+'Name').value=state[s+'Name'];const box=$(s+'Players');box.replaceChildren();[...state.players[s]].sort((a,b)=>Number(a.number)-Number(b.number)||String(a.name).localeCompare(String(b.name),'nl-BE')).forEach(p=>{const b=document.createElement('button');const n=document.createElement('b');n.textContent=p.number;const t=document.createElement('small');t.textContent=p.name;const count=document.createElement('small');count.textContent=`${state.goals.filter(g=>g.side===s&&g.id===p.id).length} goals`;b.append(n,t,count);let timer=null,down=false,held=false,x=0,y=0;
 b.style.touchAction='manipulation';b.style.userSelect='none';
 b.addEventListener('pointerdown',e=>{if(e.button!==0)return;down=true;held=false;x=e.clientX;y=e.clientY;clearTimeout(timer);timer=setTimeout(()=>{if(down){held=true;b.style.outline='3px solid #facc15'}},2000)});
 b.addEventListener('pointermove',e=>{if(down&&(Math.abs(e.clientX-x)>12||Math.abs(e.clientY-y)>12)){down=false;clearTimeout(timer)}});
 b.addEventListener('pointerup',()=>{down=false;clearTimeout(timer);b.style.outline='';if(held)setTimeout(()=>managePlayer(s,p),0)});
 b.addEventListener('pointercancel',()=>{down=false;clearTimeout(timer);b.style.outline=''});
 b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('selectstart',e=>e.preventDefault());
 b.addEventListener('click',()=>{if(held){held=false;return}goal(s,p)});box.append(b)})} $('summary').textContent=`${state.homeName} ${state.home} - ${state.away} ${state.away}`;const list=$('goalLog');list.replaceChildren();state.goals.forEach((g,i)=>{const li=document.createElement('li');li.textContent=`${i+1}. ${g.side==='home'?state.homeName:state.awayName}: ${g.number||'-'} ${g.name} (${g.time})`;list.append(li)});$('undo').disabled=!state.goals.length;save()}

// Centrale mastervolumeregeling: dezelfde instelling voor iedere nieuwe speler.
const MASTER_VOLUME_KEY='jinglebox-master-volume-v1';
const MASTER_VOLUME_IDS=['volume','tuneVolume','uitVolume','thuisVolume','startVolume','pauseVolume','jinglesVolume','sticoVolume','loopsVolume','officialsVolume'];
let masterVolumeValue=Number(localStorage.getItem(MASTER_VOLUME_KEY));
if(!Number.isFinite(masterVolumeValue))masterVolumeValue=100;
masterVolumeValue=Math.max(0,Math.min(100,masterVolumeValue));
function masterVolumeFraction(){return masterVolumeValue/100;}
  // Web Audio output gain for every Audio instance, including outgoing fade players.
  // Keep fade automation on the existing media elements unchanged.
  let masterAudioContext=null;
  const masterAudioGains=new Map();
  function connectMasterAudio(element){
    if(!element)return;
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx)return;
    if(!masterAudioContext)masterAudioContext=new Ctx();
    if(!masterAudioGains.has(element)){
      const src=masterAudioContext.createMediaElementSource(element);
      const gain=masterAudioContext.createGain();
      src.connect(gain);gain.connect(masterAudioContext.destination);
      masterAudioGains.set(element,gain);
    }
    masterAudioGains.get(element).gain.setValueAtTime(masterVolumeFraction(),masterAudioContext.currentTime);
    if(masterAudioContext.state==='suspended')masterAudioContext.resume().catch(console.warn);
  }
  function releaseMasterAudio(element){
    const gain=masterAudioGains.get(element);
    if(gain){gain.disconnect();masterAudioGains.delete(element);}
  }

function syncMasterVolume(){
 for(const id of MASTER_VOLUME_IDS){
  const slider=$(id);if(slider)slider.value=String(masterVolumeValue);
  const display=$(id==='volume'?'volumeValue':id+'Value');
  if(display)display.textContent=masterVolumeValue+'%';
 }
}
function setMasterVolume(value){
 masterVolumeValue=Math.max(0,Math.min(100,Number(value)||0));
 try{localStorage.setItem(MASTER_VOLUME_KEY,String(masterVolumeValue));}catch{}
   syncMasterVolume();
   // GainNode changes the audible output on iOS, without changing fade progress.
   for(const gain of masterAudioGains.values())gain.gain.setValueAtTime(masterVolumeFraction(),masterAudioContext.currentTime);
 // outgoingAudio blijft met zijn bestaande fade-interval uitdoven.
}
// Script is defer geladen; koppel voordat gebruikers kunnen interageren.
window.addEventListener('DOMContentLoaded',()=>{
 syncMasterVolume();
 for(const id of MASTER_VOLUME_IDS){
  const slider=$(id);if(slider)slider.addEventListener('input',event=>setMasterVolume(event.target.value));
 }
});
