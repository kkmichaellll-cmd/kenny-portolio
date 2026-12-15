'use strict';
// Shared live content also works when these frontend files are hosted on Vercel.
window.PORTFOLIO_API='https://kenny-michael-editorial.thekenmichael.chatgpt.site';
window.portfolioReady=(async()=>{
 let data;
 try{const r=await fetch(window.PORTFOLIO_API+'/api/content',{cache:'no-store',signal:AbortSignal.timeout(6000)});if(!r.ok)throw Error();data=await r.json();}
 catch(_){if(window.portfolioFallback)data=window.portfolioFallback;else{const r=await fetch('content-fallback.json');data=await r.json();}}
 // Older hosted collections retain admin edits while the updated site rolls out.
 if(data.projects.some(p=>p.id==='project-7' && p.name.includes('Fewer Keystrokes'))){
  const defaults=window.portfolioFallback||await fetch('content-fallback.json').then(r=>r.json());
  const rank=new Map(defaults.projects.map((p,i)=>[p.id,i]));
  data.projects=data.projects.map(p=>{
   const item=defaults.projects[rank.get(p.id)];
   if(!item)return p;
   if(p.id==='project-7'&&p.caseStudy?.sections?.length===5)return {...p,...item,video:p.video||item.video};
   return {...p,summary:item.summary};
  });
  if(data.projects[0]?.id==='eavie')data.projects.sort((a,b)=>(rank.get(a.id)??100)-(rank.get(b.id)??100));
 }
 window.portfolioContent=data;
 if(document.querySelector('#article'))return;
 const size=(img,src)=>{
  const dims=window.mediaSizes[src];
  if(!dims)return;
  img.width=dims[0];img.height=dims[1];img.decoding='async';
  if(dims[2]){img.sizes='(max-width:760px) 80vw, 37vw';img.srcset=dims[2]+' 768w, '+src+' '+dims[0]+'w'}
 };
 const populate=(container,cls)=>{if(!container)return;container.replaceChildren();data.shots.forEach(s=>{const box=document.createElement(cls==='masonry-item'?'button':'div');box.className=cls;const img=document.createElement('img');size(img,s.src);img.src=s.src;img.alt=s.alt||'UI design';img.loading='lazy';box.append(img);container.append(box)})};
 populate(document.querySelector('.shots-track'),'shot-slide');
 populate(document.querySelector('.masonry-gallery'),'masonry-item');
 const track=document.querySelector('.shots-track');
 if(track){
  // Keep the phone flows together even when new shots are added.
  const phones=/\/(login|kyc-upload|kyc-complete|verify-splash|contracts-home|contracts-list|contract-notifications|home-pending|contracts-pending|home-completed)\.png$/;
  let row;
  for(const card of [...track.children]){
   if(!phones.test(card.firstChild.src)){row=null;continue}
   if(!row||row.children.length===3){row=card;continue}
   row.append(card.firstChild);
   card.remove();
  }
 }
 const groups=document.querySelectorAll('.hero-shots-group');
 groups.forEach(g=>g.replaceChildren());
 (data.hero||[]).forEach(s=>groups.forEach((g,i)=>{const box=document.createElement('div');box.className='hero-shot '+(s.layout==='project'?'hero-project-shot':'hero-concept-shot');const img=document.createElement('img');img.loading='lazy';size(img,s.src);img.src=s.src;img.alt=i?'':s.alt;box.append(img);g.append(box)}));
})();
