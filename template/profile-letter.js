import {portfolioRequest,isTemplate} from './portfolio-edition.js';

export const authorName = '';
export const authorEnglish = '';
const defaultLetter = {name:'',role:'',intro:'',interests:'',method:'',shop:'',closing:'',email:'',github:''};
export const profileDefaults = isTemplate
 ? Object.fromEntries(Object.keys(defaultLetter).map(field=>[field,'']))
 : defaultLetter;
let savedProfile={};
export async function loadProfile(){
 const response=await portfolioRequest('/profile',{cache:'no-store'});
 if(!response.ok)throw Error('无法读取来信，请关闭后重试。');
 const data=await response.json();
 if((data.revision||0)>=(savedProfile.revision||0))savedProfile=data;
 return {...profileDefaults,...savedProfile};
}
window.addEventListener('portfolio:profile-updated',event=>{
 savedProfile=event.detail;
 const panel=document.querySelector('#profile');
 if(panel&&!panel.classList.contains('hidden'))renderProfileLetter(panel);
});
export function renderProfileLetter(panel) {
 const profile={...profileDefaults,...savedProfile};
 const sender = profile.name;
 panel.querySelector('.pf-name').textContent = sender;
 panel.querySelector('.pf-role').textContent = profile.role;
 panel.querySelector('.pf-head').textContent = !isTemplate && sender === authorName ? authorEnglish + ' · 猫灯杂货铺' : '店主来信 · 猫灯杂货铺';
 const body = panel.querySelector('.pf-body');
 body.replaceChildren();
 function paragraph(text, parent = body) {
  if(!text)return;
  const p = document.createElement('p');
  p.textContent = text;
  parent.append(p);
  return p;
 }
 if(sender)paragraph('你好，我是' + sender + '。');
 paragraph(profile.intro);
 const sections = [
  ['关注的方向', profile.interests],
  ['做事的方法', profile.method],
  ['关于这间小铺', profile.shop],
 ];
 for (const [title,text] of sections) {
  if(!text)continue;
  const section = document.createElement('section');
  const heading = document.createElement('h3');
  heading.textContent = title;
  section.append(heading);
  paragraph(text, section);
  body.append(section);
 }
 const closing = paragraph(profile.closing);
 if(closing)closing.className = 'pf-signoff';
 if(sender)paragraph('—— ' + sender);
 if(!body.childElementCount)paragraph('来信待填写。');
 const links=panel.querySelector('.pf-links');
 links.replaceChildren();
 for(const [label,href] of [['EMAIL',profile.email?'mailto:'+profile.email:''],['主页',profile.github]]){
  if(!href)continue;
  const li=document.createElement('li'),link=document.createElement('a');
  link.textContent=label;link.href=href;
  if(label==='主页'){link.target='_blank';link.rel='noopener noreferrer';}
  li.append(link);links.append(li);
 }
}
