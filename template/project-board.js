import {projectActions} from './project-actions.js';
import {isTemplate} from './portfolio-edition.js';

const content = {
 A1: {
  headings: ['研究背景', '项目实现', '展示内容'],
  visual: ['研究输入', '交互界面', '结果报告'],
  caption: '科研工具原型 · 人工智能工程',
  image: './media/project-preview.webp',
 },
 A2: {
  headings: ['检索目标', '评测方法', '排序效果'],
  visual: ['双路检索', 'RRF 融合', '精排与拒答'],
  caption: '70 篇文档 · 136 个文本块 · 20 条评测问题',
  image: './media/retrieval-preview.webp',
  result: '15 条可回答问题中，混合检索加精排的 MRR@5 为 0.8222，单独使用稠密检索为 0.6778。',
 },
 C1: {
  headings: ['实验场景', '交互流程', '分析界面'],
  visual: ['选择器材', '模拟实验', '查看分析'],
  caption: '虚拟实验台 · 界面预览',
  image: './media/chemistry-preview.webp',
 },
};

export function renderProjectBoard(board, work, isCurrent) {
 const data = isTemplate ? undefined : content[work.sourceCode||work.code];
 function element(tag, className, text, parent = board) {
  const child = document.createElement(tag);
  child.className = className;
  if (text) child.textContent = text;
  parent.append(child);
  return child;
 }
 board.replaceChildren();
 board.dataset.project = work.code;
 const pages = element('div', 'board-pages');
 const opening = element('section', 'board-opening', null, pages);
 const intro = element('div', 'board-intro', null, opening);
 element('p', 'board-kicker', [work.code, work.sub].filter(Boolean).join(' / '), intro);
 element('h2', 'board-cover-title', work.title, intro);
 element('p', 'board-lead', work.desc, intro);
 element('p', 'board-kicker', work.tools, intro);
 const cover = work.cover?.url || data?.image;
 if (cover) {
  const shot = element('img', 'board-cover-image', null, opening);
  shot.src = cover;
  shot.alt = work.title + '实际界面';
 }
 const detailPage = element('section', 'board-detail-page', null, pages);
 const outerBoard = board;
 board = detailPage;
 const header = element('header', 'board-heading');
 element('p', 'board-kicker', [work.code, work.sub].filter(Boolean).join('  /  '), header);
 element('h2', '', work.fullTitle || work.title, header);
 const grid = element('div', 'board-grid');
 const overview = element('section', 'board-section', null, grid);
 element('h3', '', data?.headings[0] || '项目概览', overview);
 element('p', '', work.desc, overview);
 const figure = element('figure', 'board-figure', null, grid);
 const image = work.cover?.url || data?.image;
 if (image) {
  const preview = element('img', 'board-image', null, figure);
  preview.src = image;
  preview.alt = work.title + '项目预览';
 } else if (data?.visual) {
  const flow = element('ol', 'board-flow', null, figure);
  for (const step of data.visual) element('li', '', step, flow);
 }
 element('figcaption', '', data?.caption || [work.year, work.tools].filter(Boolean).join(' · '), figure);
 const notes = element('section', 'board-section', null, grid);
 element('h3', '', data?.headings[1] || '实现说明', notes);
 element('p', '', work.detail || work.tools, notes);
 if (data?.result) {
  element('h3', '', data.headings[2], notes);
  element('p', '', data.result, notes);
 }
 const footer = element('footer', 'board-footer');
 element('span', 'board-kicker', [work.year, work.tools].filter(Boolean).join('  ·  '), footer);
 footer.append(projectActions(work, {isCurrent}));
 const openingActions = projectActions(work, {isCurrent});
 intro.append(openingActions);
 board = outerBoard;
 const allPages=[opening,detailPage];
 for(const page of work.pages||[]){
  const sheet=element('section','board-custom-page',null,pages);
  element('p','board-kicker',work.sub||work.code,sheet);
  element('h2','',page.title||work.title,sheet);
  const media=(work.attachments||[]).find(file=>file.id===page.mediaId);
  if(media){
   const video=/\.(mp4|webm)$/i.test(media.name);
   const visual=element(video?'video':'img','board-custom-media',null,sheet);
   visual.src=media.url;
   if(video){visual.controls=true;visual.preload='metadata';visual.playsInline=true;}
   else{visual.alt=page.title||work.title;visual.loading='lazy';}
  }
  element('p','board-custom-text',page.text,sheet);
  sheet.append(projectActions(work,{isCurrent}));
  allPages.push(sheet);
 }
 const navigation = element('nav', 'board-navigation');
 navigation.setAttribute('aria-label', '介绍翻页');
 const previous = element('button', 'board-page-button', '←', navigation);
 previous.type = 'button';
 previous.setAttribute('aria-label', '上一页介绍');
 const indicator = element('span', 'board-page-indicator', '01 / 02', navigation);
 const next = element('button', 'board-page-button', '→', navigation);
 next.type = 'button';
 next.setAttribute('aria-label', '下一页介绍');
 function showPage(index) {
  allPages.forEach((page,i)=>{
   page.hidden=i!==index;
   if(i!==index)for(const video of page.querySelectorAll('video'))video.pause();
  });
  previous.disabled = index === 0;
  next.disabled = index === allPages.length-1;
  indicator.textContent = String(index+1).padStart(2,'0')+' / '+String(allPages.length).padStart(2,'0');
  board.scrollTop = 0;
  previous.onclick=()=>showPage(index-1);
  next.onclick=()=>showPage(index+1);
 }
 showPage(0);
}
