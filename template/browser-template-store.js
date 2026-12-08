const storeName = 'workshop';
const stateKey = 'state';
const kinds = ['book','tape','can','pouch','capsule'];
const codePattern = /^[A-E][1-5]$/;
const text = (value, limit) => typeof value === 'string' ? value.trim().slice(0,limit) : '';
const response = (data, status=200) => Response.json(data,{status});
const fail = (message, status=400) => { throw Object.assign(new Error(message),{status}); };
const emptyState = () => ({
 catalog:{projects:{},categorySettings:{revision:0,categories:{}}},
 profile:{revision:0},
});
const assetUrls = new Map();
let database;

function openDatabase(){
 if(!database){
  database=new Promise((resolve,reject)=>{
   const request=indexedDB.open('catlamp-browser-template',1);
   request.onupgradeneeded=()=>request.result.createObjectStore(storeName);
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  }).catch(error=>{database=null;throw error;});
 }
 return database;
}

async function accessState(write, action){
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const transaction=db.transaction(storeName,write?'readwrite':'readonly');
  const store=transaction.objectStore(storeName);
  let result, failure;
  transaction.oncomplete=()=>resolve(result);
  transaction.onabort=()=>reject(failure||transaction.error);
  const request=store.get(stateKey);
  request.onsuccess=()=>{
   try{
    const state=request.result||emptyState();
    result=action(state,store);
    if(write)store.put(state,stateKey);
   }catch(error){failure=error;transaction.abort();}
  };
 });
}

function attachAssetUrls(catalog,store){
 const reads=[];
 for(const project of Object.values(catalog.projects)){
  for(const file of [project.cover,...project.attachments].filter(Boolean)){
   if(assetUrls.has(file.id)){
    file.url=assetUrls.get(file.id);
    continue;
   }
   const request=store.get(file.id);
   reads.push(new Promise((resolve,reject)=>{
    request.onsuccess=()=>{
     if(request.result instanceof Blob){
      if(!assetUrls.has(file.id))assetUrls.set(file.id,URL.createObjectURL(request.result));
      file.url=assetUrls.get(file.id);
     }
     resolve();
    };
    request.onerror=()=>reject(request.error);
   }));
  }
 }
 return Promise.all(reads).then(()=>catalog);
}

function saveProfile(profile,input){
 if(input.revision!==profile.revision)fail('来信已在其他页面更新，请重新打开编辑。',409);
 const next={revision:profile.revision+1};
 for(const field of ['name','role','intro','interests','method','shop','closing','email','github']){
  next[field]=text(input[field],field==='name'?100:2000);
 }
 if(next.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email))fail('请填写有效邮箱。');
 if(next.github)website(next.github);
 return next;
}

function saveCategories(settings,input){
 if(input.revision!==settings.revision)fail('分类已在其他页面更新，请重新打开编辑。',409);
 const categories=Object.fromEntries(kinds.map(kind=>[kind,{
  label:text(input.categories?.[kind]?.label,40),
  en:text(input.categories?.[kind]?.en,80),
 }]));
 return {revision:settings.revision+1,categories};
}

function website(value){
 let url;
 try{url=new URL(value);}catch{fail('请填写完整的网址。');}
 if(!['https:','http:'].includes(url.protocol))fail('网址需要使用 http 或 https。');
 return url.href;
}

function swapProjects(projects,{from,to,fromRevision,toRevision}){
 if(!codePattern.test(from)||!codePattern.test(to)||from===to)fail('请选择两个不同的货位。');
 const first=projects[from],second=projects[to];
 if(!first)fail('原货位没有项目。');
 if(fromRevision!==(first.revision||0)||toRevision!==(second?.revision||0)){
  fail('货位已在其他页面更新，请重新打开编辑。',409);
 }
 projects[to]={...first,code:to,revision:(second?.revision||0)+1};
 if(second)projects[from]={...second,code:from,revision:first.revision+1};
 else projects[from]={code:from,published:false,title:'',revision:first.revision+1,attachments:[],pages:[]};
}

const mediaTypes={
 png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',webm:'video/webm',
};
function saveAsset(store,file,isCover){
 const name=text(file.name,240)||'附件';
 const binary=Uint8Array.fromBase64
  ? Uint8Array.fromBase64(file.data)
  : Uint8Array.from(atob(file.data),character=>character.charCodeAt(0));
 const png=binary[0]===137&&binary[1]===80&&binary[2]===78&&binary[3]===71;
 const jpeg=binary[0]===255&&binary[1]===216&&binary[2]===255;
 const webp=String.fromCharCode(...binary.slice(0,4))==='RIFF'&&String.fromCharCode(...binary.slice(8,12))==='WEBP';
 const coverType=png?'image/png':jpeg?'image/jpeg':webp?'image/webp':'';
 if(isCover&&!coverType)fail('封面支持 PNG、JPG 或 WebP 图片。');
 const type=isCover?coverType:mediaTypes[name.split('.').pop().toLowerCase()]||'application/octet-stream';
 const id=crypto.randomUUID();
 const blob=new Blob([binary],{type});
 store.put(blob,id);
 return {id,name,size:blob.size,clientId:file.clientId,isCover};
}

function saveProject(projects,store,code,input){
 const previous=projects[code];
 if(input.revision!==(previous?.revision||0))fail('货位已在其他页面更新，请重新选择。',409);
 const title=text(input.title,100),desc=text(input.desc,2000);
 if(!title||!desc)fail('请填写项目名称和简介。');
 const rawUrl=text(input.url,2000);
 const url=rawUrl?website(rawUrl):'';
 const launchType=input.launchType==='url'?'url':'none';
 if(launchType==='url'&&!url)fail('请填写项目网址。');
 const uploads=Array.isArray(input.files)?input.files:[];
 if(uploads.length>20)fail('一次最多添加 20 个附件。');
 if([input.cover,...uploads].filter(Boolean).reduce((sum,file)=>sum+file.data.length,0)>140*1024*1024){
  fail('文件总大小超过 100 MB。',413);
 }
 const keepIds=new Set(input.keepAttachmentIds||[]);
 const attachments=(previous?.attachments||[]).filter(file=>keepIds.has(file.id));
 for(const file of uploads)attachments.push(saveAsset(store,file,false));
 const cover=input.cover?saveAsset(store,input.cover,true):input.removeCover?null:previous?.cover||null;
 const pages=(input.pages||[]).map(page=>{
  const media=attachments.find(file=>file.id===page.mediaId||file.clientId&&file.clientId===page.mediaId);
  if(page.mediaId&&!media)fail('介绍页使用的附件已移除，请重新选择。');
  if(media&&!mediaTypes[media.name.split('.').pop().toLowerCase()])fail('介绍页媒体支持 PNG、JPG、WebP、MP4 和 WebM。');
  return {title:text(page.title,150),text:text(page.text,8000),mediaId:media?.id||''};
 });
 const project={
  code,title,desc,url,cover,attachments,pages,revision:(previous?.revision||0)+1,
  fullTitle:text(input.fullTitle,200)||title,sub:text(input.sub,100),year:text(input.year,30),
  tools:text(input.tools,500),detail:text(input.detail,20000),published:input.published!==false,
  launch:{type:launchType},
 };
 const retained=new Set([cover,...attachments].filter(Boolean).map(file=>file.id));
 for(const file of [previous?.cover,...previous?.attachments||[]].filter(Boolean)){
  if(!retained.has(file.id))store.delete(file.id);
 }
 projects[code]=project;
}

export async function requestTemplateData(route, options={}){
 try{
  const write=options.method==='POST';
  const input=options.body?JSON.parse(options.body):null;
  const result=await accessState(write,(state,store)=>{
   const {catalog,profile}=state;
   if(route==='/profile')return write?state.profile=saveProfile(profile,input):profile;
   if(route==='/categories'){
    return write?catalog.categorySettings=saveCategories(catalog.categorySettings,input):catalog.categorySettings;
   }
   if(route==='/projects'&&!write)return attachAssetUrls(catalog,store);
   if(route==='/projects/swap'&&write){
    swapProjects(catalog.projects,input);
    return attachAssetUrls(structuredClone(catalog),store);
   }
   const match=route.match(/^\/projects\/([A-E][1-5])(\/run)?$/);
   if(!match)fail('找不到这个操作。',404);
   const code=match[1];
   if(match[2]){
    const project=catalog.projects[code];
    if(!project?.published||project.launch.type!=='url')fail('此作品还没有体验网址。',404);
    return {state:'ready',url:project.url};
   }
   if(!write)fail('找不到这个操作。',404);
   saveProject(catalog.projects,store,code,input);
   return attachAssetUrls({projects:{[code]:structuredClone(catalog.projects[code])}},store)
    .then(catalog=>({project:catalog.projects[code]}));
  });
  return response(result);
 }catch(error){
  const message=error.name==='QuotaExceededError'?'浏览器存储空间不足，请减少附件。':'浏览器暂时无法保存或读取模板数据。';
  return response({error:error.status?error.message:message},error.status||500);
 }
}
