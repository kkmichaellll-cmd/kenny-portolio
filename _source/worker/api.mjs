const KEY='portfolio/content.json';
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
const text=(v,max=10000)=>typeof v==='string'?v.trim().slice(0,max):'';
function url(v,required=false){v=text(v,2000);if(!v&&!required)return '';if(/^(assets\/|\/media\/[a-f0-9-]+\.(png|jpg|webp|gif)$)/.test(v)||/^https:\/\//.test(v))return v;fail('Use an HTTPS link or an uploaded image.');}
function image(v){return {src:url(v?.src,true),alt:text(v?.alt,300),portrait:!!v?.portrait};}
export function sanitize(kind,v){
 const base={id:text(v.id,80),published:!!v.published,order:Number.isFinite(+v.order)?Math.max(0,Math.min(10000,+v.order)):100};
 if(!/^[a-zA-Z0-9-]+$/.test(base.id))fail('Invalid item ID.');
 if(kind==='hero')return {...base,...image(v),layout:v.layout==='project'?'project':'concept'};
 if(kind==='shots')return {...base,...image(v),hero:!!v.hero};
 const name=text(v.name,160);if(!name)fail('Add a project title.');
 const cover=url(v.image,true),caseImage=url(v.caseImage||cover,true);
 return {...base,name,category:text(v.category,100),cardType:text(v.cardType,70),summary:text(v.summary,500),description:text(v.description),role:text(v.role,200),timeline:text(v.timeline,100),image:cover,caseImage,caseImageAlt:text(v.caseImageAlt,300),liveUrl:url(v.liveUrl),url:url(v.liveUrl),liveLabel:'View Live Site',gallery:[caseImage],video:url(v.video),introImage:url(v.introImage),introCaption:text(v.introCaption,300),caseStudy:{headline:text(v.caseStudy?.headline,300),intro:text(v.caseStudy?.intro),tools:text(v.caseStudy?.tools,200),projectType:text(v.caseStudy?.projectType,200),sections:(v.caseStudy?.sections||[]).slice(0,30).map(s=>({title:text(s.title,200),paragraphs:(s.paragraphs||[]).slice(0,30).map(p=>text(p)),images:(s.images||[]).slice(0,30).map(image)}))}};
}
export function createAPI(seed){
 function migrate(data){
  const frontline=seed.projects.find(p=>p.id==='frontline-advisory');
  if(frontline&&!data.projects.some(p=>p.id===frontline.id||p.name?.trim().toLowerCase()==='frontline advisory'))data.projects.unshift(structuredClone(frontline));
  if(!Array.isArray(data.hero))data.hero=[...(seed.heroDefaults||[]).map(x=>({...x})),...data.shots.filter(x=>x.hero&&x.published).map((x,i)=>({...x,id:'hero-'+x.id,order:(seed.heroDefaults||[]).length+i,layout:'concept'}))];
  const current=seed.projects.find(p=>p.liveUrl==='https://harvcoop.com');
  if(current){
   const old=data.projects.findIndex(p=>p.id===current.id&&p.name==='VersCoop');
   if(old>=0&&!data.projects.some(p=>/harvcoop/i.test(p.name))){
    const [prior]=data.projects.splice(old,1);
    data.projects.splice(1,0,{...structuredClone(current),published:prior.published});
   }
   for(const item of data.hero)if(item.src==='assets/images/verscoop-section-story.jpg'){
    item.src=current.introImage; item.alt=current.introCaption;
   }
  }
  const ruvara=seed.projects.find(p=>p.id==='ruvara-nails');
  if(ruvara&&!data.projects.some(p=>p.id===ruvara.id||/^ruvara\b/i.test(p.name?.trim())))data.projects.splice(2,0,structuredClone(ruvara));
  if(!data.liveProjectImagesV1){
   for(const [id,oldName] of [['project-6','Outlaw Original'],['frontline-advisory','Frontline Advisory']]){
    const prior=data.projects.find(p=>p.id===id&&p.name===oldName);
    const next=seed.projects.find(p=>p.id===id);
    if(prior&&next)Object.assign(prior,structuredClone(next),{published:prior.published,order:prior.order});
   }
   data.liveProjectImagesV1=true;
  }
  for(const id of ['sam-adeyemi-ministries','eavie','health-invest-africa']){
   const entry=seed.projects.find(p=>p.id===id);
   if(entry&&!data.projects.some(p=>p.id===id||p.liveUrl?.replace(/\/$/,'')===entry.liveUrl.replace(/\/$/,'')))data.projects.unshift(structuredClone(entry));
  }
  if(!data.curatedOrderV1){
   const titles=new Set(['project-1','project-2','project-4','project-5','project-7','project-8']);
   for(const project of data.projects){
    const original=seed.projects.find(p=>p.id===project.id);
    if(!original)continue;
    project.order=original.order;
    if(titles.has(project.id))project.name=original.name;
   }
   data.curatedOrderV1=true;
  }
  if(!data.homepageVideosV1){
   for(const project of data.projects){
    const original=seed.projects.find(p=>p.id===project.id);
    if(!project.video && original?.image.endsWith('-preview.jpg')){
     project.video=original.video;
     if(!project.image?.startsWith('/media/'))project.image=original.image;
    }
   }
   data.homepageVideosV1=true;
  }
  return data}
 return async function api(request,env){
 const path=new URL(request.url).pathname;
 if(!path.startsWith('/api/')&&!path.startsWith('/media/'))return null;
 try{
  const admin=request.headers.get('oai-authenticated-user-id')&&request.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.ADMIN_EMAIL?.toLowerCase();
  if(path.startsWith('/media/')){
   if(!/^\/media\/[a-f0-9-]+\.(png|jpg|webp|gif)$/.test(path))return json({error:'Not found'},404);
   const obj=await env.BUCKET.get(path.slice(1));if(!obj)return json({error:'Not found'},404);
   return new Response(request.method==='HEAD'?null:obj.body,{headers:{'Content-Type':obj.httpMetadata?.contentType||'application/octet-stream','Cache-Control':'public,max-age=31536000,immutable','X-Content-Type-Options':'nosniff'}});
  }
  if(path==='/api/session')return json({admin:!!admin,signedIn:!!request.headers.get('oai-authenticated-user-id')});
  if(path==='/api/content'&&request.method==='GET'){
   const obj=await env.BUCKET.get(KEY);const data=migrate(obj?await obj.json():structuredClone(seed));
   const response=json({revision:data.revision,projects:data.projects.filter(x=>x.published).sort((a,b)=>a.order-b.order),hero:data.hero.filter(x=>x.published).sort((a,b)=>a.order-b.order),shots:data.shots.filter(x=>x.published).sort((a,b)=>a.order-b.order)});
   response.headers.set('Access-Control-Allow-Origin','*');return response;
  }
  if(!admin)return json({error:'Sign in with the portfolio owner account.'},403);
  if(request.method!=='GET'&&request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'Invalid request origin.'},403);
  if(path==='/api/admin/content'&&request.method==='GET'){
   const obj=await env.BUCKET.get(KEY);return json(migrate(obj?await obj.json():structuredClone(seed)));
  }
  if(path==='/api/admin/upload'&&request.method==='POST'){
   if(Number(request.headers.get('content-length'))>11*1024*1024)fail('Maximum image size is 10 MB.',413);
   const form=await request.formData(),file=form.get('file');if(!file||typeof file.arrayBuffer!=='function')fail('Select an image.');if(file.size>10*1024*1024)fail('Maximum image size is 10 MB.',413);
   const bytes=new Uint8Array(await file.arrayBuffer());let ext,type;
   if(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71){ext='png';type='image/png'}
   else if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255){ext='jpg';type='image/jpeg'}
   else if(new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP'){ext='webp';type='image/webp'}
   else if(new TextDecoder().decode(bytes.slice(0,6)).match(/^GIF8[79]a$/)){ext='gif';type='image/gif'}
   else fail('Choose a PNG, JPEG, WebP or GIF image.');
   const key='media/'+crypto.randomUUID()+'.'+ext;await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:type}});return json({url:new URL('/'+key,request.url).href},201);
  }
  if(path==='/api/admin/item'&&request.method==='PUT'){
   const raw=await request.text();if(raw.length>250000)fail('Project content is too large.',413);
   const body=JSON.parse(raw);if(!['projects','shots','hero'].includes(body.kind))fail('Invalid content type.');
   const obj=await env.BUCKET.get(KEY),data=migrate(obj?await obj.json():structuredClone(seed));
   if(body.revision!==data.revision)fail('Content changed in another tab. Reload before saving.',409);
   const item=sanitize(body.kind,body.item),list=data[body.kind],index=list.findIndex(x=>x.id===item.id);
   if(index<0){if(list.length>=500)fail('Maximum number of items reached.');list.push(item)}else list[index]=item;
   data.revision++;const saved=await env.BUCKET.put(KEY,JSON.stringify(data),{httpMetadata:{contentType:'application/json'},onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'}});
   if(!saved)fail('Another save happened first. Reload before saving.',409);
   return json({revision:data.revision,item});
  }
  return json({error:'Not found'},404);
 }catch(e){return json({error:e.status?e.message:'Unable to complete the request. Please try again.'},e.status||500)}
};}
