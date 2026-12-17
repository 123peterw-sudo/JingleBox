function randomStico(){if(sticoFiles.length<=1)return 0;let i=Math.floor(Math.random()*(sticoFiles.length-1));return i>=sticoPlaying?i+1:i}
function drawStico(){const box=$('sticoGrid');box.replaceChildren();sticoFiles.forEach((f,i)=>{const b=document.createElement('button');b.textContent=(i===sticoPlaying&&!audio.paused?'▶ ':'♫ ')+f.name;b.className=i===sticoPlaying?'green':usedStico.has(i)?'danger':'purple';attachMusicButton(b,'stico',i,()=>playStico(i));box.append(b)})}
function playStico(i){if(!sticoFiles.length){$('sticoStatus').textContent='Laad eerst Stico Girls-audio.';return}prepareNext();source='stico';sticoPlaying=i;usedStico.add(i);saveUsed();audio.src=sticoFiles[i].url;audio.volume=Number($('volume').value)/100;audio.play().then(()=>{drawStico();$('sticoStatus').textContent='Speelt: '+sticoFiles[i].name}).catch(e=>{$('sticoStatus').textContent='Afspelen mislukt: '+e.message;sticoPlaying=-1;drawStico()})}
$('sticoFiles').onchange=async e=>{await importMusic('stico',e.target.files);e.target.value=''};
$('sticoShuffle').onclick=()=>{sticoShuffle=!sticoShuffle;$('sticoShuffle').textContent='Shuffle: '+(sticoShuffle?'aan':'uit');$('sticoShuffle').classList.toggle('green',sticoShuffle)};
$('sticoPlay').onclick=()=>{if(sticoFiles.length)playStico(sticoShuffle?randomUnplayed('stico'):0);else $('sticoStatus').textContent='Laad eerst Stico Girls-audio.'};
$('sticoNext').onclick=()=>{if(sticoFiles.length)playStico(sticoShuffle?randomUnplayed('stico'):(sticoPlaying+1)%sticoFiles.length)};
// IndexedDB: drie onafhankelijke afspeellijsten, inclusief de audiobestanden zelf.
