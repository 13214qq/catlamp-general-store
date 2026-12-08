import {editionPath,isBrowserTemplate,isPublicShowcase} from './portfolio-edition.js';

export function projectLink(code) {
 const url = isPublicShowcase
  ? new URL('../project-share.html',import.meta.url)
  : isBrowserTemplate
  ? new URL('./project-share.html',document.baseURI)
  : new URL(editionPath+'/project-share.html',location.origin);
 url.searchParams.set('project', code);
 return url;
}

export function projectCanRun(project) {
 return project.launch?.type
  ? project.launch.type !== 'none'
  : Boolean(project.builtinDetail || project.url);
}

export function projectActions(project, {isCurrent = () => true, hasIntroduction = false} = {}) {
 const actions = document.createElement('div');
 actions.className = 'hc-actions';
 function button(label, className, onClick) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.className = className;
  control.addEventListener('click', () => { if (isCurrent()) onClick(control); });
  actions.append(control);
 }
 const canRun = projectCanRun(project);
 if (canRun || !hasIntroduction) {
  button(canRun ? '开始体验' : '查看项目详情', 'hc-action', () => {
   window.dispatchEvent(new CustomEvent('portfolio:open-product', {detail: project}));
  });
 }
 if ((project.sourceCode || project.code) === 'A2' && project.launch?.type === 'builtin') {
  button('用示例体验', 'runner-secondary', () => {
   window.dispatchEvent(new CustomEvent('portfolio:open-example', {detail: project}));
  });
 }
 if(isBrowserTemplate){
  const page=document.createElement('a');
  page.href=projectLink(project.code).href;page.className='runner-secondary';page.textContent='独立查看';
  actions.append(page);
  return actions;
 }
 button('复制作品链接', 'runner-secondary', async control => {
  const link = projectLink(project.code).href;
  try {
   await navigator.clipboard.writeText(link);
   control.textContent = '链接已复制';
  } catch {
   window.prompt('复制这个作品链接', link);
  }
 });
 return actions;
}
