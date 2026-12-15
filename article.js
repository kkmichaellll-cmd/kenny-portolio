function article(p,projects,routes){
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replaceAll('—','–');
 const fly=p.id==='project-7', c=p.caseStudy, list=projects.filter(x=>routes[x.id]),index=list.indexOf(p);
 const meta=Object.entries({Company:fly?'Vengreso':'',Role:p.role,Engagement:fly?'Independent Contractor':'',Duration:p.timeline,Platform:c.projectType,Tool:c.tools}).filter(x=>x[1]).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('');
 const dimensions=src=>{const size=window.mediaSizes[src];return size?' width="'+size[0]+'" height="'+size[1]+'" ':''};
 const figure=(src,alt,hero=false)=>'<figure><a class="inspect" href="'+esc(src)+'"><img '+dimensions(src)+(hero?'fetchpriority="high"':'loading="lazy"')+' decoding="async" src="'+esc(src)+'" alt="'+esc(alt)+'"></a><figcaption>'+esc(alt)+'</figcaption></figure>';
 const link=(n,label)=>{let x=list[(index+n+list.length)%list.length];return '<a href="'+routes[x.id]+'">'+label+'<strong>'+esc(x.name.split(':')[0])+'</strong></a>'};
 const sections=c.sections.filter(x=>x.title.toLowerCase()!=='tools used'||x.images.length);
 const toc=sections.map((x,i)=>'<a href="#part-'+i+'">'+esc(x.title)+'</a>').join('');
 return '<article class="wrap"><div class="lead"><p>'+esc(p.category)+'</p><h1>'+esc(p.name)+'</h1><p>'+esc(c.intro||p.description)+'</p></div><dl>'+meta+'</dl>'+
 figure(p.caseImage||p.image,fly?'FlyMSG • The redesigned dashboard':p.caseImageAlt||p.name,true)+
 '<details class="contents"><summary>In this case study</summary>'+toc+'</details>'+
 sections.map((x,i)=>'<section id="part-'+i+'"><div class="chapter"><h2>'+esc(x.title.replace('What i learned','What I learned'))+'</h2><div>'+x.paragraphs.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></div>'+
 (fly&&i===3?'<div class="compare" aria-label="Compare dashboard views"><button aria-pressed="true">Dashboard</button><button aria-pressed="false">Navigation open</button></div>':'')+
 x.images.map(img=>figure(img.src,img.alt||x.title)).join('')+'</section>').join('')+
 (p.liveUrl?'<a class="visit" href="'+esc(p.liveUrl)+'" target="_blank" rel="noopener noreferrer">Visit '+esc(p.name.split(':')[0])+'</a>':'')+
 '<nav class="adjacent" aria-label="Projects">'+link(-1,'Previous project')+link(1,'Next project')+'</nav></article>';
}
if(typeof window!=='undefined'){
 const main=document.querySelector('#article');
 function compare(){
 const switcher=main.querySelector('.compare');if(!switcher)return;
 const show=i=>{switcher.querySelectorAll('button').forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);b.onclick=()=>show(j)});switcher.parentNode.querySelectorAll('figure').forEach((f,j)=>f.hidden=i!==j)};
 show(0)}
 compare();
 window.portfolioReady.then(()=>{let ps=window.portfolioContent.projects,p=ps.find(x=>x.id===main.dataset.id);
 if(!p){main.innerHTML='<p class="wrap">This project is unavailable. <a href="index.html#work">See all work</a></p>';return}
 let html=article(p,ps,window.routes);if(!main.querySelector('.compare :focus')){main.innerHTML=html;compare()}
 })
}
