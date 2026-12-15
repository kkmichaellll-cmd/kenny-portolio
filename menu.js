'use strict';
document.querySelectorAll('.page-menu').forEach(menu=>{
  menu.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>menu.removeAttribute('open')));
  document.addEventListener('click',event=>{if(menu.open&&!menu.contains(event.target))menu.removeAttribute('open')});
  window.matchMedia('(min-width: 761px)').addEventListener('change',event=>{if(event.matches)menu.removeAttribute('open')});
});
const menu=document.querySelector('.page-menu');
if(menu){
 const trigger=menu.querySelector('summary');
 menu.ontoggle=()=>trigger.setAttribute('aria-label',menu.open?'Close navigation':'Open navigation');
 menu.onkeydown=e=>{if(e.key==='Escape'){menu.open=false;trigger.focus()}};
}
if(location.hash==='#resume')document.querySelectorAll('.header a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#resume')a.setAttribute('aria-current','location')});
const zoom=document.createElement('dialog');
zoom.className='viewer';zoom.setAttribute('aria-label','Image detail');
zoom.innerHTML='<form method="dialog"><button aria-label="Close image"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l14 14M19 5 5 19"/></svg></button></form><img alt="">';
document.body.append(zoom);
zoom.onclick=e=>{if(e.target===zoom)zoom.close();if(e.target.tagName==='IMG')zoom.classList.toggle('actual')};
document.addEventListener('click',e=>{
 const target=e.target.closest('.inspect,.masonry-item');if(!target||e.ctrlKey||e.metaKey)return;
 e.preventDefault();const img=target.querySelector('img');const full=zoom.querySelector('img');
 full.src=img.src;full.alt=img.alt;zoom.classList.remove('actual');zoom.showModal();zoom.scrollTop=zoom.scrollLeft=0;
});
