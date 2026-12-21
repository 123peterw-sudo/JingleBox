// Synchroniseer de thuisclub met de bestaande wedstrijdinstellingen.
(()=>{
 const input=document.getElementById('homeClubInput');
 const original=document.getElementById('homeName');
 if(!input)return;
 function sync(){input.value=(typeof state!=='undefined'&&state.homeName)||original?.value||'Sezoens Achilles Bocholt';}
 function apply(value){value=value.trim();if(!value)return;input.value=value;if(original){original.value=value;original.dispatchEvent(new Event('change',{bubbles:true}));}else if(typeof state!=='undefined'){state.homeName=value;if(typeof render==='function')render();}}
 sync();input.addEventListener('change',()=>apply(input.value));
 document.querySelector('nav [data-tab="input"]')?.addEventListener('click',()=>queueMicrotask(sync));
 original?.addEventListener('change',()=>queueMicrotask(sync));
})();
