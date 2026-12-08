import {portfolioRequest,isTemplate} from './portfolio-edition.js';

export const authorName = '注意力全在你';
export const authorEnglish = 'Attention Is All You Need';
const defaultLetter = {
 name:authorName,role:'人工智能专业 · 从模型到应用',
 intro:'欢迎来到猫灯杂货铺。这里收藏着我在人工智能方向的探索，也记录着把想法一步步做成可交互应用的过程。',
 interests:'我在学人工智能，对强化学习、多模态交互和 AI 应用尤其感兴趣。我想知道，同样一道任务，换一种数据、模型或交互方式，结果会差多少。',
 method:'做项目时，我习惯从一个具体问题开始，先做出能跑的版本，再用数据和实验检查它在哪些情况下好用、哪些地方还会出错。',
 shop:'这台自动贩卖机本身也是一件作品。投币、选一件商品，打开后可以先看项目介绍，再亲手试用。右边的邮箱，是我留给来访者的一封信。',
 closing:'谢谢你停下来读这封信，也欢迎你去货架上挑一件感兴趣的作品。',email:'',github:'',
};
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
