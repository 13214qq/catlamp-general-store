import {portfolioRequest} from './portfolio-edition.js';

export function mountProjectRunner(showIntroduction,restoreHero){
 const make=(tag,className,text)=>{
  const element=document.createElement(tag);
  if(className)element.className=className;
  if(text!==undefined)element.textContent=text;
  return element;
 };
 const dialog=make('dialog','application-runner');dialog.id='applicationRunner';
 const header=make('header','runner-header');
 const heading=make('div');
 const address=make('small','runner-address');
 const title=make('h2');title.id='runnerTitle';heading.append(address,title);
 const actions=make('div','runner-actions');
 const introduction=make('button','runner-secondary','项目介绍');introduction.type='button';
 const separate=make('a','runner-secondary','新窗口打开 ↗');separate.target='_blank';separate.rel='noopener noreferrer';separate.hidden=true;
 const close=make('button','runner-close','×');close.type='button';close.setAttribute('aria-label','关闭正在使用的项目');
 actions.append(introduction,separate,close);header.append(heading,actions);
 const feedback=make('div','runner-feedback');
 const status=make('p');status.id='runnerStatus';status.setAttribute('role','status');
 const steps=make('ol','runner-steps');
 for(const label of ['准备项目','启动服务','载入界面'])steps.append(make('li','',label));
 const elapsed=make('small','runner-elapsed');elapsed.setAttribute('aria-live','off');
 const retry=make('button','runner-secondary','重新启动');retry.type='button';retry.hidden=true;
 const errorDetails=make('details','runner-errors');errorDetails.hidden=true;
 errorDetails.append(make('summary','','查看启动详情'));
 const errorText=make('pre');errorDetails.append(errorText);
 feedback.append(steps,status,elapsed,retry,errorDetails);
 const frame=make('iframe','runner-frame');frame.id='applicationFrame';frame.title='项目操作界面';
 frame.setAttribute('allow','clipboard-read; clipboard-write; fullscreen');
 frame.setAttribute('allowfullscreen','');
 frame.hidden=true;
 const externalNote=make('p','runner-external-note','如果项目未在这里正常显示，可以点击“新窗口打开”。');externalNote.hidden=true;
 dialog.append(header,feedback,externalNote,frame);document.body.append(dialog);
 let project=null,sequence=0,timer=null,frameCode=null,exampleMode=false,request=null,clock=null,started=0,loadingTimer=null;
 function step(index){[...steps.children].forEach((el,i)=>el.classList.toggle('is-current',i===index));}
 function typeFor(item){
  return item.launch?.type||(item.code==='A1'&&item.builtinDetail?'builtin':item.url?'url':'none');
 }
 function cancelPolling(){
  sequence++;if(timer)clearTimeout(timer);timer=null;
  request?.abort();request=null;
  clearInterval(clock);clock=null;clearTimeout(loadingTimer);loadingTimer=null;
 }
 function frameLoaded(){
  if(!dialog.open||frame.hidden)return;
  clearTimeout(loadingTimer);clearInterval(clock);
  feedback.classList.add('runner-ready');
  status.textContent='项目界面已载入。';
 }
 frame.addEventListener('load',frameLoaded);
 async function requestState(token,start){
  try{
   if(performance.now()-started>180000)throw Error('启动超过三分钟，请查看启动详情或重试。');
   request=new AbortController();
   const timeout=setTimeout(()=>request?.abort(),15000);
   let response;
   try{response=await portfolioRequest('/projects/'+project.code+'/run',{method:start?'POST':'GET',cache:'no-store',signal:request.signal});}
   finally{clearTimeout(timeout);}
   const result=await response.json();
   if(token!==sequence||!dialog.open)return;
   if(!response.ok)throw Error(result.error||'项目启动失败。');
   status.textContent=result.message||'正在启动项目…';
   step(1);
   if(result.state==='ready'&&result.url){
    const target = new URL(result.url, document.baseURI);
    if (exampleMode) target.searchParams.set('example', 'mysql-deadlock');
    frame.hidden=false;separate.hidden=false;separate.href=target.href;
    step(2);status.textContent='服务已就绪，正在载入项目界面…';
    const reload=exampleMode||frameCode!==project.code||frame.getAttribute('src')!==target.href;
    if(reload){
     frame.src=target.href;frameCode=project.code;
     loadingTimer=setTimeout(()=>{
      if(token!==sequence||!dialog.open)return;
      status.textContent='界面载入较慢，可以新窗口打开或重新启动。';retry.hidden=false;clearInterval(clock);
     },30000);
    }else frameLoaded();
    externalNote.hidden=typeFor(project)!=='url';
    return;
   }
   if(result.state==='error')throw Error(result.error||'项目启动失败。');
   if(result.state==='stopped'){retry.hidden=false;clearInterval(clock);return;}
   timer=setTimeout(()=>requestState(token,false),1000);
  }catch(error){
   if(token!==sequence)return;
   status.textContent='项目暂时没有启动成功，可以重试或查看项目介绍。';
   retry.hidden=false;errorDetails.hidden=false;errorText.textContent=error.message;
   clearInterval(clock);step(-1);
  }
 }
 function start(){
  cancelPolling();
  frame.hidden=true;separate.hidden=true;retry.hidden=true;errorDetails.hidden=true;externalNote.hidden=true;
  feedback.classList.remove('runner-ready');
  started=performance.now();step(0);elapsed.textContent='已等待 0 秒';
  clock=setInterval(()=>{elapsed.textContent='已等待 '+Math.floor((performance.now()-started)/1000)+' 秒';},1000);
  status.textContent='正在启动 '+project.title+'…';
  requestState(sequence,true);
 }
 function open(item, useExample = false){
  if(typeFor(item)==='none'){showIntroduction(item);return;}
  project=item;exampleMode=useExample;title.textContent=item.title;
  address.textContent=item.code+' / '+(item.sub||'PROJECT');
  if(!dialog.open)dialog.showModal();
  start();
 }
 close.addEventListener('click',()=>dialog.close());
 retry.addEventListener('click',start);
 introduction.addEventListener('click',()=>{
  const item=project;dialog.close();
  if(document.querySelector('#slides.project-board-open:not(.hidden)'))return;
  showIntroduction(item);
 });
 dialog.addEventListener('close',()=>{cancelPolling();restoreHero();});
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 window.addEventListener('portfolio:open-product',event=>open(event.detail));
 window.addEventListener('portfolio:open-example',event=>open(event.detail,true));
}
