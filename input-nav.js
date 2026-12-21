// Zorg dat het nieuwe tabblad Input ook werkt bij oudere start.js-navigatie.
(()=>{
 const button=document.querySelector('nav [data-tab="input"]');
 const panel=document.getElementById('input');
 if(!button||!panel)return;
 button.addEventListener('click',event=>{
  event.preventDefault();event.stopImmediatePropagation();
  document.querySelectorAll('nav [data-tab]').forEach(b=>b.classList.toggle('active',b===button));
  document.querySelectorAll('section.panel[id]').forEach(section=>{
   if(['jingles','pause','stico','loops','match','input','overview'].includes(section.id))section.hidden=section!==panel;
  });
 },true);
})();
