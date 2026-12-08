const siteRoot=new URL('../',import.meta.url);
let dataPromise;

async function loadShowcase(){
 const response=await fetch(new URL('showcase-data.json',siteRoot));
 if(!response.ok)throw Error('无法读取公开作品。');
 const data=await response.json();
 for(const project of Object.values(data.projects)){
  for(const file of [project.cover,...project.attachments].filter(Boolean)){
   file.url=new URL(file.url,siteRoot).href;
  }
 }
 return data;
}

export async function requestShowcaseData(route,{method='GET'}={}){
 if(method!=='GET')return Response.json({error:'公开作品集仅供浏览。'},{status:405});
 try{
  dataPromise ||= loadShowcase().catch(error=>{dataPromise=null;throw error;});
  const {projects,profile}=await dataPromise;
  if(route==='/projects')return Response.json({projects});
  if(route==='/profile')return Response.json(profile);
  return Response.json({error:'找不到这个公开页面。'},{status:404});
 }catch(error){
  return Response.json({error:error.message},{status:503});
 }
}
