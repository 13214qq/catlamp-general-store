import {loadProfile,profileDefaults} from './profile-letter.js';
import {renderProjectBoard} from './project-board.js?v=visual-2';
import {portfolioRequest,editionStorageKey,isTemplate,isBrowserTemplate,isPublicShowcase} from './portfolio-edition.js';

export const preferences={quality:'auto',effects:.7,music:.6,weather:'auto'};
try{Object.assign(preferences,JSON.parse(localStorage.getItem(editionStorageKey('portfolio-preferences'))||'{}'));}catch{}
for(const key of ['effects','music'])preferences[key]=Math.max(0,Math.min(1,Number(preferences[key])||0));
if(!['auto','low','high'].includes(preferences.quality))preferences.quality='auto';
if(!['auto','clear','rain','snow'].includes(preferences.weather))preferences.weather='auto';
export function mountControls(bridge){
 function make(tag,text,parent){
  const el=document.createElement(tag);if(text)el.textContent=text;if(parent)parent.append(el);return el;
 }
 function dialog(title){
  const el=make('dialog',null,document.body);el.className='control-dialog';
  const header=make('header',null,el);make('h2',title,header);
  const close=make('button','×',header);close.type='button';close.setAttribute('aria-label','关闭'+title);close.onclick=()=>el.close();
  el.addEventListener('keydown',event=>event.stopPropagation());
  return el;
 }
 function field(parent,label,tag='input'){
  const wrap=make('label',null,parent);make('span',label,wrap);
  return make(tag,null,wrap);
 }
 const settings=dialog('画面与声音');
 const quality=field(settings,'画质','select');
 for(const [value,label] of [['auto','自动适配'],['low','流畅'],['high','精细']]){
  const option=make('option',label,quality);option.value=value;
 }
 quality.value=preferences.quality;
 const weather=field(settings,'天气与积雪','select');weather.id='weatherPreference';
 for(const [value,label] of [['auto','自然交替'],['snow','降雪 · 逐渐积雪'],['rain','降雨 · 积雪融化'],['clear','雪停 · 逐渐融化']]){
  const option=make('option',label,weather);option.value=value;
 }
 weather.value=preferences.weather;
 const weatherHint=make('p','切换到雪停后，积雪逐渐消退，露出原有路面。',settings);weatherHint.className='helper';
 function setWeather(value){weather.value=value;preferences.weather=value;update();}
 weather.onchange=()=>setWeather(weather.value);
 window.addEventListener('portfolio:set-weather', event => setWeather(event.detail));
 for(const [key,label] of [['effects','交互音效'],['music','收音机音乐']]){
  const input=field(settings,label);input.type='range';input.min=0;input.max=1;input.step=.05;input.value=preferences[key];
  const output=make('output',Math.round(preferences[key]*100)+'%',input.parentElement);
  input.oninput=()=>{preferences[key]=Number(input.value);output.value=Math.round(preferences[key]*100)+'%';update();};
 }
 function update(){
  try{localStorage.setItem(editionStorageKey('portfolio-preferences'),JSON.stringify(preferences));}catch{}
  bridge.settings(preferences);
 }
 quality.onchange=()=>{preferences.quality=quality.value;update();};
 const settingsButton=make('button','设置',document.querySelector('#nav'));settingsButton.className='nav-link';settingsButton.type='button';
 settingsButton.onclick=()=>settings.showModal();
 bridge.settings(preferences);

 const profile=dialog('编辑来信');
 const profileTitle=profile.querySelector('h2');
 profileTitle.id='profile-editor-title';
 profile.setAttribute('aria-labelledby',profileTitle.id);
 const profileForm=make('form',null,profile),fields={};
 for(const [name,label] of [['name','署名'],['role','专业 / 方向'],['intro','来信正文'],['interests','关注的方向'],['method','做事的方法'],['shop','关于小铺'],['closing','结语'],['email','联系邮箱（选填）'],['github','个人主页（选填）']]){
  const input=field(profileForm,label,['name','role','email','github'].includes(name)?'input':'textarea');
  input.name=name;input.maxLength=name==='name'?100:2000;
  if(name==='email')input.type='email';if(name==='github')input.type='url';fields[name]=input;
 }
 const save=make('button','保存来信',profileForm);save.type='submit';save.className='restock-primary';
 const feedback=make('p',null,profileForm);feedback.setAttribute('role','status');
 const notice=make('span',null,document.querySelector('#profile .pf-meta'));notice.className='pf-save-status';notice.setAttribute('role','status');
 let revision=0;
 const editorButton=make('button','个人介绍',document.querySelector('.restock-heading'));editorButton.type='button';editorButton.className='restock-secondary';editorButton.id='editProfile';
 const letterEditor=document.querySelector('#editProfileFromLetter');
 letterEditor.hidden=isPublicShowcase;
 editorButton.hidden=isPublicShowcase;
 letterEditor.onclick=editorButton.onclick=async()=>{
  if(profile.open)return;
  notice.textContent='';
  profile.showModal();profile.scrollTop=0;save.disabled=true;feedback.textContent='正在读取…';
  try{const data=await loadProfile();revision=data.revision||0;for(const name in fields)fields[name].value=data[name]??profileDefaults[name];save.disabled=false;feedback.textContent='';}
  catch(error){feedback.textContent=error.message;}
 };
 profileForm.onsubmit=async event=>{
  event.preventDefault();
  if(save.disabled)return;
  save.disabled=true;
  try{
   const payload={revision};for(const name in fields)payload[name]=fields[name].value;
   const response=await portfolioRequest('/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await response.json();if(!response.ok)throw Error(data.error);
   revision=data.revision;
   window.dispatchEvent(new CustomEvent('portfolio:profile-updated',{detail:data}));
   notice.textContent='来信已保存';
   profile.close();
  }catch(error){feedback.textContent=error.message;}
  finally{save.disabled=false;}
 };
 loadProfile().catch(()=>{});

 const picker=document.querySelector('#picker');
 const filters=make('div');filters.className='portfolio-filters';
 const search=field(filters,'搜索作品');search.type='search';search.placeholder='名称、技术栈、关键词';
 const category=field(filters,'类别','select');make('option','全部类别',category).value='';
 const categoryKinds=Object.keys(bridge.categories);
 const categoryOptions=new Map(categoryKinds.map(kind=>{
  const option=make('option',null,category);option.value=kind;
  return [kind,option];
 }));
 const slotRow=index=>'货道 '+String.fromCharCode(65+index);
 function updateCategoryOptions(){
  for(const [index,kind] of categoryKinds.entries()){
   const {label,en}=bridge.categories[kind];
   categoryOptions.get(kind).textContent=label||en||slotRow(index);
  }
 }
 updateCategoryOptions();
 const categoryTools=make('div',null,filters);categoryTools.className='portfolio-category-tools';
 const summary=make('p',null,categoryTools);summary.setAttribute('role','status');
 picker.insertBefore(filters,document.querySelector('#pk-rows'));
 function filter(){
  const words=search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);let count=0;
  for(const work of bridge.works){
   const button=picker.querySelector('[data-code="'+work.code+'"]');if(!button)continue;
   const group=bridge.categories[work.kind];
   const haystack=[work.title,work.fullTitle,work.sub,work.tools,work.desc,group?.label,isTemplate?group?.en:''].join(' ').toLocaleLowerCase();
   const visible=(!category.value||category.value===work.kind)&&(!words.length||work.published&&words.every(word=>haystack.includes(word)));
   button.hidden=!visible;if(visible&&work.published)count++;
  }
  for(const section of picker.querySelectorAll('.pk-cat'))section.hidden=![...section.querySelectorAll('[data-code]')].some(button=>!button.hidden);
  summary.textContent=count?'找到 '+count+' 件已上架作品':'没有匹配的作品';
 }
 search.oninput=filter;category.onchange=filter;
 new MutationObserver(filter).observe(document.querySelector('#pk-rows'),{childList:true});
 filter();

 if(isTemplate){
  picker.dataset.customCategories='';
  const edit=make('button','编辑分类',categoryTools);
  edit.type='button';edit.className='portfolio-category-edit';edit.id='editTemplateCategories';
  const editor=dialog('编辑作品分类');
  editor.id='templateCategoryEditor';
  const title=editor.querySelector('h2');title.id='templateCategoryTitle';
  editor.setAttribute('aria-labelledby',title.id);
  const form=make('form',null,editor);form.className='template-category-form';
  const inputs=new Map();
  for(const [index,kind] of categoryKinds.entries()){
   const row=make('fieldset',null,form);
   make('legend',slotRow(index),row);
   const label=field(row,'中文名称');label.name=kind+'-label';label.maxLength=40;
   const en=field(row,'英文副标题');en.name=kind+'-en';en.maxLength=80;
   inputs.set(kind,{label,en});
  }
  const actions=make('div',null,form);actions.className='restock-actions';
  const saveCategories=make('button','保存分类',actions);
  saveCategories.type='submit';saveCategories.className='restock-primary';
  const status=make('p',null,form);status.setAttribute('role','status');
  let categoryRevision=0;
  async function readCategoryResponse(response){
   const result=await response.json();
   if(!response.ok)throw Error(result.error||'无法读取分类，请重试。');
   return result;
  }
  edit.onclick=async()=>{
   editor.showModal();
   editor.scrollTop=0;
   saveCategories.disabled=true;
   status.textContent='正在读取…';
   try{
    const data=await readCategoryResponse(await portfolioRequest('/categories',{cache:'no-store'}));
    categoryRevision=data.revision;
    for(const [kind,{label,en}] of inputs){
     label.value=data.categories[kind]?.label||'';
     en.value=data.categories[kind]?.en||'';
    }
    saveCategories.disabled=false;
    status.textContent='';
   }catch(error){status.textContent=error.message;}
  };
  form.onsubmit=async event=>{
   event.preventDefault();
   if(saveCategories.disabled)return;
   saveCategories.disabled=true;
   status.textContent='正在保存…';
   const categories=Object.fromEntries([...inputs].map(([kind,{label,en}])=>[kind,{label:label.value,en:en.value}]));
   try{
    const data=await readCategoryResponse(await portfolioRequest('/categories',{
     method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({revision:categoryRevision,categories})
    }));
    categoryRevision=data.revision;
    bridge.updateCategories(data.categories);
    updateCategoryOptions();
    editor.close();
   }catch(error){status.textContent=error.message;}
   finally{saveCategories.disabled=false;}
  };
  if(isBrowserTemplate)form.prepend(make('p','分类和作品保存在当前浏览器。'));
 }

 const preview=dialog('上架预览');preview.classList.add('stock-preview');
 preview.addEventListener('close',()=>{for(const video of preview.querySelectorAll('video'))video.pause();});
 const board=make('article',null,preview);board.className='preview-board';
 const previewButton=make('button','预览介绍页',document.querySelector('#restockForm .restock-actions'));
 previewButton.type='button';previewButton.className='restock-secondary';previewButton.id='restockPreview';
 previewButton.hidden=isPublicShowcase;
 previewButton.onclick=()=>{
  const form=document.querySelector('#restockForm');
  if(!form.reportValidity())return;
  const work=bridge.draft();
  renderProjectBoard(board,work,()=>false);
  for(const actions of board.querySelectorAll('.hc-actions'))actions.remove();
  preview.showModal();
 };
}
