import {mountProjectRunner} from "./runner-ui.js";
import {mountControls,preferences} from "./portfolio-controls.js";
import {createPageEditor} from "./page-editor.js";
import {playHatchSound as hatchSound} from "./hatch-audio.js";
import {portfolioRequest,isTemplate,isBrowserTemplate,isPublicShowcase} from "./portfolio-edition.js";
const playHatchSound=kind=>hatchSound(kind,preferences.effects);

export function mountRestock(bridge) {
 const node=(tag,className,text)=>{
  const element=document.createElement(tag);
  if(className)element.className=className;
  if(text!==undefined)element.textContent=text;
  return element;
 };
 const rearLabel=isPublicShowcase?'背面':'上货';
 const rearHint=isPublicShowcase?'查看作品机背面':'转到背面补货';
 const rearButton=node('button','nav-link',rearLabel);
 rearButton.id='restockRear';rearButton.type='button';rearButton.title=rearHint;
 document.querySelector('#nav').append(rearButton);
 const serviceButton=node('button','nav-link','检修');
 serviceButton.type='button';serviceButton.id='restockService';serviceButton.hidden=true;
 serviceButton.title='打开检修盖，试转货道手柄';
 document.querySelector('#nav').append(serviceButton);
 const crank=node('button','','转动手柄');
 crank.id='service-crank';crank.type='button';crank.hidden=true;
 crank.setAttribute('aria-label','转动货道手柄');
 document.body.append(crank);
 const dialog=node('dialog','restock-dialog');dialog.id='restockEditor';
 if(isPublicShowcase)dialog.classList.add('restock-readonly');
 const heading=node('div','restock-heading');
 const headingCopy=node('div');
 headingCopy.append(node('small','restock-kicker','BACK OF THE MACHINE'),node('h2','',isPublicShowcase?'货位一览':'给作品机上货'));
 const close=node('button','restock-close','×');close.type='button';close.setAttribute('aria-label','关闭补货舱');
 heading.append(headingCopy,close);dialog.append(heading);
 const layout=node('div','restock-layout');
 const inventory=node('aside','restock-inventory');
 inventory.append(node('p','restock-instruction',isPublicShowcase?'查看五层货架上的作品。':'先选择一个货位。已上架的货位可以编辑或下架。'));
 const slotGrid=node('div','restock-slots');inventory.append(slotGrid);
 const form=node('form','restock-form');form.id='restockForm';
 form.hidden=isPublicShowcase;
 const slotTitle=node('h3');slotTitle.id='restockSlotTitle';
 form.append(slotTitle);
 const fields={};
 const field=(name,label,type='text',required=false)=>{
  const wrapper=node('label','restock-field');wrapper.append(node('span','',label));
  const input=node(type==='textarea'?'textarea':'input');
  if(type!=='textarea')input.type=type;
  input.name=name;input.id='restock-'+name;input.required=required;
  if(type==='textarea'){input.rows=name==='detail'?5:3;input.maxLength=name==='detail'?20000:2000;}
  if(type==='text')input.maxLength=name==='tools'?500:name==='year'?30:100;
  if(type==='url')input.maxLength=2000;
  fields[name]=input;wrapper.append(input);form.append(wrapper);return input;
 };
 field('title','项目名称','text',true);
 field('sub','英文名称 / 副标题');
 const pair=node('div','restock-pair');
 field('year','年份');pair.append(fields.year.parentElement);
 field('tools','技术栈');pair.append(fields.tools.parentElement);form.append(pair);
 field('desc','项目简介','textarea',true);
 field('detail','详细介绍','textarea');
 field('url','项目链接（可选）','url');
 const launchWrap=node('div','restock-launch-options');
 const launchLabel=node('label','restock-field');
 launchLabel.append(node('span','','商品打开后的运行方式'));
 const launchType=node('select');launchType.id='restock-launchType';launchLabel.append(launchType);
 launchWrap.append(launchLabel);
 const packageLabel=node('label','restock-field');
 packageLabel.append(node('span','','上传可运行的项目 ZIP'));
 const packageInput=node('input');packageInput.type='file';packageInput.id='restock-package';packageInput.accept='.zip,application/zip';packageLabel.append(packageInput);
 const packageStatus=node('p','restock-package-status');
 const entryLabel=node('label','restock-field');entryLabel.append(node('span','','入口文件（项目包内的路径）'));
 const entryInput=node('input');entryInput.id='restock-entry';entryInput.maxLength=500;entryLabel.append(entryInput);
 const launchHint=node('p','restock-note');
 launchWrap.append(packageLabel,packageStatus,entryLabel,launchHint);form.append(launchWrap);
 const builtinWrap=node('label','restock-check');
 const builtin=node('input');builtin.type='checkbox';builtinWrap.append(builtin,node('span','','使用现有分子平台详情页'));form.append(builtinWrap);
 const coverInput=field('cover','上传封面（PNG / JPG / WebP）','file');
 coverInput.accept='image/png,image/jpeg,image/webp';
 const coverPreview=node('img','restock-cover');coverPreview.alt='项目封面预览';coverPreview.hidden=true;form.append(coverPreview);
 const removeCoverWrap=node('label','restock-check');
 const removeCover=node('input');removeCover.type='checkbox';removeCoverWrap.append(removeCover,node('span','','移除现有封面'));form.append(removeCoverWrap);
 const attachmentInput=field('attachments','上传项目附件（可多选，例如 PDF、PPT、ZIP）','file');
 attachmentInput.multiple=true;
 const attachmentList=node('div','restock-attachments');form.append(attachmentList);
 const pageEditor=createPageEditor(form);
 let pendingAttachments=[];
 function clearPendingMedia(){
  for(const file of pendingAttachments)URL.revokeObjectURL(file.url);
  pendingAttachments=[];
 }
 attachmentInput.addEventListener('change',()=>{
  clearPendingMedia();
  pendingAttachments=[...attachmentInput.files].map(file=>({file,id:crypto.randomUUID(),name:file.name,url:URL.createObjectURL(file)}));
  pageEditor.pending(pendingAttachments);
 });
 form.append(node('p','restock-note',isBrowserTemplate
  ? '单次附件总大小最多 100 MB。作品保存在当前浏览器。'
  : '本次上传的文件总大小最多 100 MB。项目保存在本机，刷新和重启后仍可使用。'));
 const actions=node('div','restock-actions');
 const save=node('button','restock-primary','上架到这个货位');save.type='submit';save.id='restockSave';
 const unpublish=node('button','restock-secondary','下架项目');unpublish.type='button';unpublish.id='restockUnpublish';
 actions.append(save,unpublish);form.append(actions);
 const status=node('p','restock-status');status.id='restockStatus';status.setAttribute('role','status');form.append(status);
 layout.append(inventory,form);dialog.append(layout);document.body.append(dialog);
 const moveArea=node('div','restock-move');
 const moveLabel=node('label','restock-field');moveLabel.append(node('span','','移动到货位（有项目时交换）'));
 const moveTarget=node('select');moveTarget.id='restockMoveTarget';moveLabel.append(moveTarget);
 for(let index=0;index<25;index++){
  const code=String.fromCharCode(65+Math.floor(index/5))+(index%5+1);
  const option=node('option','',code);option.value=code;moveTarget.append(option);
 }
 const moveButton=node('button','restock-secondary','调整货位');moveButton.type='button';moveButton.id='restockMove';
 moveArea.append(node('p','restock-note','货位调整使用已保存的项目资料。修改表单后，请先保存再调整。'),moveLabel,moveButton);form.append(moveArea);
 let catalog={projects:{}},selected='A1',busy=false,rear=false,previewUrl=null,formRevision=0,doorOpening=false,doorSequence=0,serviceOpen=false;
 const categoryKeys=Object.keys(bridge.categories);
 const slotButtons=new Map();
 const categoryHeadings=new Map();
 for(let row=0;row<5;row++){
  const section=node('section','restock-row');
  const category=bridge.categories[categoryKeys[row]];
  const categoryHeading=node('h3','',category.label||category.en);
  categoryHeading.hidden=!categoryHeading.textContent;
  categoryHeadings.set(categoryKeys[row],categoryHeading);
  section.append(categoryHeading);
  const description=node('p','restock-category-description',category.blurb);
  description.hidden=!category.blurb;
  description.title=category.courses.join(' · ');section.append(description);
  const grid=node('div','restock-row-grid');
  for(let column=0;column<5;column++){
   const code=String.fromCharCode(65+row)+(column+1);
   const button=node('button','restock-slot');button.type='button';button.dataset.slot=code;
   button.append(node('strong','',code),node('small','','空货位'));
   button.addEventListener('click',()=>{if(!busy)chooseSlot(code);});
   slotButtons.set(code,button);grid.append(button);
  }
  section.append(grid);slotGrid.append(section);
 }
 function refreshCategoryLabels(){
  for(const [kind,heading] of categoryHeadings){
   const {label,en}=bridge.categories[kind];
   heading.textContent=label||en;
   heading.hidden=!heading.textContent;
  }
  const category=bridge.categories[categoryKeys[selected.charCodeAt(0)-65]];
  slotTitle.textContent=[selected,category.label||category.en].filter(Boolean).join(' / ');
  slotTitle.title=category.courses.join(' · ');
 }
 function refreshSlots(){
  for(const [code,button] of slotButtons){
   const project=catalog.projects[code];
   button.classList.toggle('stocked',!!project?.published);
   button.classList.toggle('selected',code===selected);
   button.setAttribute('aria-pressed',String(code===selected));
   button.querySelector('small').textContent=project?.published?project.title:project?.title?'草稿':'空货位';
   button.title=project?.title||'空货位';
   button.disabled=busy||isPublicShowcase;
  }
 }
 function updateLaunchFields(){
  const type=launchType.value,zip=type==='static'||type==='streamlit';
  packageLabel.hidden=!zip;packageStatus.hidden=!zip;entryLabel.hidden=!zip;
  fields.url.required=type==='url';
  launchHint.textContent=type==='static'?'上传包含 index.html 和网页资源的 ZIP，商品打开后可直接操作。':type==='streamlit'?'上传包含 app.py 和所需资料的 ZIP。需要额外依赖时，请在项目包里放入 requirements.txt。':type==='url'?'填写项目链接，打开商品后进入对应的网站。':type==='builtin'?'直接启动已经导入本机的这个项目。':'商品打开后展示介绍、封面和附件。';
 }
 launchType.addEventListener('change',()=>{
  if(launchType.value==='static'&&entryInput.value==='app.py')entryInput.value='index.html';
  if(launchType.value==='streamlit'&&entryInput.value==='index.html')entryInput.value='app.py';
  updateLaunchFields();
 });
 function chooseSlot(code){
  selected=code;
  const project=catalog.projects[code]||{};
  formRevision=project.revision||0;
  form.reset();status.textContent='';
  clearPendingMedia();pageEditor.load(project);
  for(const name of ['title','sub','year','tools','desc','detail','url'])fields[name].value=project[name]||'';
  launchType.replaceChildren();
  const options=[['url','已有网站链接'],['none','仅展示项目介绍']];
  if(!isBrowserTemplate)options.unshift(['static','网页项目 ZIP'],['streamlit','Python / Streamlit 项目 ZIP']);
  if(!isTemplate&&(project.launch?.type==='builtin'||code==='A1'))options.unshift(['builtin','已导入的本机应用']);
  for(const [value,label] of options){const option=node('option','',label);option.value=value;launchType.append(option);}
  launchType.value=project.launch?.type||(code==='A1'&&project.builtinDetail?'builtin':project.url?'url':isTemplate?'none':'static');
  entryInput.value=project.launch?.entry||(launchType.value==='static'?'index.html':'app.py');
  packageInput.value='';
  packageStatus.textContent=project.package?'已保存项目包：'+project.package.name:'';
  updateLaunchFields();
  builtinWrap.hidden=isTemplate||(project.sourceCode||code)!=='A1';builtin.checked=project.builtinDetail===true;
  removeCoverWrap.hidden=!project.cover;
  if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl=null;}
  coverPreview.hidden=!project.cover;coverPreview.src=project.cover?.url||'';
  attachmentList.replaceChildren();
  for(const file of project.attachments||[]){
   const label=node('label','restock-check');
   const check=node('input');check.type='checkbox';check.checked=true;check.dataset.keepFile=file.id;
   label.append(check,node('span','','保留 '+file.name));attachmentList.append(label);
  }
  refreshCategoryLabels();
  save.textContent=project.published?'保存并更新上架':'上架到这个货位';
  unpublish.hidden=!project.published;
  moveButton.disabled=!project.title;
  for(const option of moveTarget.options){option.disabled=option.value===code;option.textContent=option.value+(catalog.projects[option.value]?.title?' · '+catalog.projects[option.value].title:' · 空货位');}
  moveTarget.value=[...moveTarget.options].find(option=>!option.disabled)?.value;
  refreshSlots();
 }
 function setBusy(value){
  busy=value;refreshSlots();
  for(const control of form.elements)control.disabled=value;
  if(!value)moveButton.disabled=!catalog.projects[selected]?.title;
  close.disabled=value;rearButton.disabled=value||doorOpening;
 }
 async function loadCatalog(){
  const response=await portfolioRequest('/projects',{cache:'no-store'});
  if(!response.ok)throw Error('无法读取上货记录，请确认本地服务已启动。');
  catalog=await response.json();bridge.applyCatalog(catalog);
 }
 async function showEditor(){
  if(dialog.open)return;
  dialog.showModal();status.textContent='正在读取货位…';
  try{await loadCatalog();chooseSlot(selected);}
  catch(error){status.textContent=error.message;}
 }
 function approachRear(){
  if(!bridge.ready()){bridge.notify('场景正在加载，请稍候。');return;}
  if(busy)return;
  bridge.rear();rear=true;rearButton.textContent='解锁开舱';rearButton.title='点击机身或这里，插入钥匙并旋转解锁';rearButton.dataset.lock='locked';
  serviceButton.hidden=false;
 }
 function enterDoor(inspection=false){
  if(busy||doorOpening)return;
  if(serviceOpen){
   if(inspection){closeHatch();return;}
   serviceOpen=false;crank.hidden=true;bridge.service(false);serviceButton.hidden=true;showEditor();return;
  }
  if(!rear)approachRear();
  if(!rear)return;
  const sequence=++doorSequence;
  doorOpening=true;rearButton.disabled=true;
  rearButton.textContent='钥匙解锁中';rearButton.dataset.lock='unlocking';
  playHatchSound('unlock');
  (bridge.unlockDoor||((done)=>done()))(()=>{
   if(sequence!==doorSequence||!rear)return;
   rearButton.textContent='正在开舱';rearButton.dataset.lock='unlocked';playHatchSound('open');
   bridge.openDoor(()=>{
    if(sequence!==doorSequence||!rear)return;
    doorOpening=false;rearButton.disabled=false;rearButton.textContent='补货舱已打开';
    if(inspection){
     serviceOpen=true;bridge.service(true);serviceButton.textContent='关闭检修盖';
     rearButton.textContent='补货编辑';
    }else showEditor();
   });
  });
 }
 rearButton.addEventListener('click',()=>rear?enterDoor():approachRear());
 serviceButton.onclick=()=>enterDoor(true);
 crank.onclick=()=>window.dispatchEvent(new Event('portfolio:service-turn'));
 window.addEventListener('portfolio:restock-door',()=>enterDoor(serviceOpen));
 const closeEditor=()=>{if(!busy)dialog.close();};
 close.addEventListener('click',closeEditor);
 dialog.addEventListener('cancel',event=>{if(busy)event.preventDefault();event.stopPropagation();});
 window.addEventListener('portfolio:hatch-locking',()=>{if(rear){playHatchSound('lock');rearButton.textContent='正在落锁';}});
 function closeHatch(){
  if(!rear)return;
  serviceOpen=false;bridge.service(false);crank.hidden=true;
  serviceButton.textContent='检修';serviceButton.hidden=true;
  const sequence=++doorSequence;doorOpening=true;rearButton.disabled=true;
  rearButton.textContent='关舱上锁中';rearButton.dataset.lock='locking';playHatchSound('close');
  bridge.closeDoor(()=>{
   if(sequence!==doorSequence||!rear)return;
   doorOpening=false;rearButton.disabled=busy;rearButton.textContent='解锁开舱';rearButton.dataset.lock='locked';
   serviceButton.hidden=false;
  });
 }
 dialog.addEventListener('close',closeHatch);
 window.addEventListener('portfolio:leave-rear',()=>{++doorSequence;rear=false;serviceOpen=false;doorOpening=false;bridge.service(false);crank.hidden=true;serviceButton.hidden=true;serviceButton.textContent='检修';rearButton.disabled=busy;rearButton.textContent=rearLabel;rearButton.title=rearHint;rearButton.dataset.lock='locked';if(dialog.open&&!busy)dialog.close();});
 document.addEventListener('keydown',event=>{
  if(dialog.open)event.stopImmediatePropagation();
 },true);
 coverInput.addEventListener('change',()=>{
  if(previewUrl)URL.revokeObjectURL(previewUrl);
  const file=coverInput.files[0];
  previewUrl=file?URL.createObjectURL(file):null;
  coverPreview.hidden=!file&&!catalog.projects[selected]?.cover;
  coverPreview.src=previewUrl||catalog.projects[selected]?.cover?.url||'';
 });
 async function encodeFile(file){
  const data=new Uint8Array(await file.arrayBuffer());
  let binary='';
  for(let offset=0;offset<data.length;offset+=32768)binary+=String.fromCharCode(...data.subarray(offset,offset+32768));
  return {name:file.name,type:file.type,data:btoa(binary)};
 }
 async function saveProject(published){
  if(busy||!form.reportValidity())return;
  const files=[...attachmentInput.files],cover=coverInput.files[0],projectPackage=packageInput.files[0];
  const total=files.reduce((sum,file)=>sum+file.size,(cover?.size||0)+(projectPackage?.size||0));
  if(total>100*1024*1024){status.textContent='文件总大小超过 100 MB，请减少附件后再试。';return;}
  const previous=catalog.projects[selected]||{};
  const input={revision:formRevision,published,launchType:launchType.value,entry:entryInput.value,builtinDetail:(previous.sourceCode||selected)==='A1'&&builtin.checked,
   keepAttachmentIds:[...attachmentList.querySelectorAll('input:checked')].map(check=>check.dataset.keepFile),
   removeCover:removeCover.checked
  };
  for(const name of ['title','sub','year','tools','desc','detail','url'])input[name]=fields[name].value;
  input.fullTitle=input.title===previous.title?(previous.fullTitle||input.title):input.title;
  setBusy(true);status.textContent='正在保存，请稍候…';
  try{
   input.pages=pageEditor.value();
   input.files=await Promise.all(files.map(async file=>({...await encodeFile(file),clientId:pendingAttachments.find(item=>item.file===file)?.id})));
   if(cover)input.cover=await encodeFile(cover);
   if(projectPackage)input.package=await encodeFile(projectPackage);
   const response=await portfolioRequest('/projects/'+selected,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});
   const result=await response.json();
   if(!response.ok){if(response.status===409)await loadCatalog();throw Error(result.error||'保存失败，请重试。');}
   catalog.projects[selected]=result.project;
   bridge.applyCatalog(catalog);
   chooseSlot(selected);
   status.textContent=published?'已上架，正面的菜单和商品名称已更新。':'已下架，资料和附件已保留，可再次上架。';
   bridge.notify(published?selected+' 已上架':selected+' 已下架');
  }catch(error){status.textContent=error.message;}
  finally{setBusy(false);}
 }
 form.addEventListener('submit',event=>{event.preventDefault();saveProject(true);});
 moveButton.addEventListener('click',async()=>{
  if(busy)return;
  const from=selected,to=moveTarget.value;
  setBusy(true);status.textContent='正在调整货位…';
  try{
   const response=await portfolioRequest('/projects/swap',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
    from,to,fromRevision:catalog.projects[from]?.revision||0,toRevision:catalog.projects[to]?.revision||0,
   })});
   const result=await response.json();if(!response.ok)throw Error(result.error);
   catalog=result;bridge.applyCatalog(catalog);chooseSlot(to);status.textContent='货位已调整，项目资料与运行入口一并保留。';
  }catch(error){status.textContent=error.message;}
  finally{setBusy(false);}
 });
 unpublish.addEventListener('click',()=>saveProject(false));
 const detail=node('dialog','uploaded-project');detail.id='uploadedProject';
 const detailClose=node('button','restock-close','×');detailClose.type='button';detailClose.setAttribute('aria-label','关闭项目');
 const detailContent=node('div','uploaded-project-content');detail.append(detailClose,detailContent);document.body.append(detail);
 detailClose.addEventListener('click',()=>detail.close());
 detail.addEventListener('close',()=>bridge.restoreHero());
 document.addEventListener('keydown',event=>{if(detail.open)event.stopImmediatePropagation();},true);
 mountProjectRunner(project=>{
  if(project.builtinDetail){
   window.dispatchEvent(new CustomEvent('portfolio:builtin-meta',{detail:project}));
   const panel=document.querySelector('#portfolioDetails');if(panel&&!panel.open)panel.showModal();
  }else window.dispatchEvent(new CustomEvent('portfolio:project',{detail:project}));
 },()=>bridge.restoreHero());
 const builtinPanel=document.querySelector('#portfolioDetails');
 const builtinExtras=node('div','builtin-project-extras');
 if(builtinPanel)builtinPanel.insertBefore(builtinExtras,builtinPanel.querySelector('iframe'));
 window.addEventListener('portfolio:builtin-meta',event=>{
  const project=event.detail;builtinExtras.replaceChildren();
  if(project.cover){
   const image=node('img','uploaded-cover');image.src=project.cover.url;
   image.alt=project.title+' 封面';builtinExtras.append(image);
  }
  if(project.url||(project.attachments||[]).length){
   const links=node('div','restock-actions');
   if(project.url){
    const link=node('a','restock-primary','打开项目链接 ↗');link.href=project.url;
    link.target='_blank';link.rel='noopener noreferrer';links.append(link);
   }
   for(const file of project.attachments||[]){
    const link=node('a','restock-secondary','下载 '+file.name);
    link.href=file.url;link.download=file.name;links.append(link);
   }
   builtinExtras.append(links);
  }
 });
 window.addEventListener('portfolio:project',event=>{
  const project=event.detail;
  detailContent.replaceChildren();
  if(project.cover){const image=node('img','uploaded-cover');image.src=project.cover.url;image.alt=project.title+' 封面';detailContent.append(image);}
  detailContent.append(node('small','restock-kicker',project.code+' / '+(project.sub||'PROJECT')),
   node('h2','',project.fullTitle||project.title),
   node('p','uploaded-meta',[project.year,project.tools].filter(Boolean).join(' · ')),
   node('p','uploaded-description',project.desc));
  if(project.detail)detailContent.append(node('p','uploaded-body',project.detail));
  const links=node('div','restock-actions');
  if(project.url){const link=node('a','restock-primary','打开项目 ↗');link.href=project.url;link.target='_blank';link.rel='noopener noreferrer';links.append(link);}
  for(const file of project.attachments||[]){
   const link=node('a','restock-secondary','下载 '+file.name);link.href=file.url;link.download=file.name;links.append(link);
  }
  detailContent.append(links);
  if(!detail.open)detail.showModal();
 });
 mountControls({...bridge,updateCategories:categories=>{
  bridge.updateCategories(categories);
  refreshCategoryLabels();
 },draft:()=>{
  const previous=catalog.projects[selected]||{};
  const work={...previous,code:selected,published:true,kind:categoryKeys[selected.charCodeAt(0)-65]};
  for(const key of ['title','sub','year','tools','desc','detail','url'])work[key]=fields[key].value;
  work.fullTitle=work.title;
  work.cover=removeCover.checked?null:previewUrl?{url:previewUrl}:previous.cover;
  work.pages=pageEditor.value();
  work.attachments=[...(previous.attachments||[]).filter(file=>[...attachmentList.querySelectorAll('input:checked')].some(check=>check.dataset.keepFile===file.id)),...pendingAttachments];
  return work;
 }});
}
