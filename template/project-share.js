import {projectActions} from './project-actions.js';
import {mountProjectRunner} from './runner-ui.js';
import {portfolioRequest} from './portfolio-edition.js';

const code = new URLSearchParams(location.search).get('project')?.toUpperCase();
const card = document.getElementById('sharedProject');
const title = document.getElementById('sharedTitle');
const status = document.getElementById('sharedStatus');

function appendText(tag, className, content) {
 if (!content) return;
 const element = document.createElement(tag);
 element.className = className;
 element.textContent = content;
 card.append(element);
}

async function loadProject() {
 if (!code || !/^[A-E][1-5]$/.test(code)) {
  status.textContent = '这个作品链接不完整。';
  return;
 }
 try {
  const response = await portfolioRequest('/projects', {cache:'no-store'});
  if (!response.ok) throw new Error('Catalog unavailable');
  const {projects} = await response.json();
  const project = projects[code];
  if (!project?.published) {
   status.textContent = '这件作品目前未上架。';
   return;
  }
  title.textContent = project.fullTitle || project.title;
  document.title = title.textContent + ' · 猫灯杂货铺';
  appendText('p', 'shared-meta', [project.sub, project.year, project.tools].filter(Boolean).join(' · '));
  if (project.cover?.url) {
   const cover = document.createElement('img');
   cover.className = 'shared-cover';
   cover.src = project.cover.url;
   cover.alt = project.title + '封面';
   card.append(cover);
  }
  appendText('p', 'shared-details', project.desc);
  appendText('p', 'shared-details', project.detail);
  for(const page of project.pages||[]){
   appendText('h2','',page.title);
   const file=(project.attachments||[]).find(item=>item.id===page.mediaId);
   if(file){
    const video=/\.(mp4|webm)$/i.test(file.name);
    const media=document.createElement(video?'video':'img');media.className='shared-cover';media.src=file.url;
    if(video){media.controls=true;media.preload='metadata';media.playsInline=true;}
    else{media.alt=page.title||project.title;media.loading='lazy';}
    card.append(media);
   }
   appendText('p','shared-details',page.text);
  }
  const actions = projectActions({...project, code}, {hasIntroduction: true});
  card.append(actions);
  title.tabIndex = -1;
  mountProjectRunner(() => title.focus(), () => {});
  status.remove();
 } catch {
  status.textContent = '暂时无法读取作品，请刷新重试。';
 }
}

loadProject();
