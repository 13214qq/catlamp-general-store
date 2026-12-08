const $ = (selector) => document.querySelector(selector);
const template = document.body.dataset.edition === 'template';
const mobile = document.body.dataset.edition === 'mobile';
const key = template ? 'catlamp-blank-v1' : 'catlamp-letter-v1';
const dialog = $('#dialog');
const story = $('#story');
const categories = ['算法与模型','编程与系统','智能应用','数据工程','感知与交互'];
let archive = {profile:{}, projects:[]};
let selectedCategory = '';
if (template) {
  document.title = '猫灯杂货铺 · 空白模板';
  $('#version-link').textContent = '作品集';
  $('#version-link').href = '../';
  $('.lead').textContent = '空白作品集。填写作品、来信与联系方式，建立自己的货架。';
  const nav = document.querySelector('.top nav');
  const edit = make('button','填写资料');
  edit.type = 'button';
  edit.onclick = editProfile;
  nav.append(edit);
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && Array.isArray(saved.projects) && saved.profile) archive = saved;
  } catch {}
} else {
  if (mobile) {
    $('#version-link').textContent = '网页版';
    $('#version-link').href = '../';
  }
  try {
    const response = await fetch(new URL('./projects.json', import.meta.url));
    if (!response.ok) throw new Error('项目清单加载失败');
    archive = await response.json();
    const publicLetter = await fetch(new URL('./letter.json', import.meta.url));
    if (publicLetter.ok) archive.profile = await publicLetter.json();
    try {
      const localLetter = JSON.parse(localStorage.getItem(key) || 'null');
      if (localLetter && typeof localLetter === 'object') archive.profile = localLetter;
    } catch {}
  } catch {
    $('#match-count').textContent = '作品清单暂时无法加载。';
  }
}

function make(tag, text, css) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (css) node.className = css;
  return node;
}
function panel(title) {
  story.replaceChildren(make('h2',title));
  if (!dialog.open) dialog.showModal();
}
function close() { dialog.close(); }
$('#close').onclick = close;
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
});
function safeLink(value) {
  if (!value) return null;
  try {const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null;} catch {return null;}
}
function viewProject(project) {
  panel(project.title);
  story.append(make('p',[project.category,project.tools].filter(Boolean).join(' · '),'muted'));
  if (project.desc) story.append(make('p',project.desc));
  if (project.detail && project.detail !== project.desc) story.append(make('p',project.detail));
  for (const page of project.pages || []) {
    if (!page?.text) continue;
    story.append(make('h3',page.title),make('p',page.text));
  }
  const address = safeLink(project.url);
  if (address) {
    const link = make('a','查看项目 ↗','primary');
    Object.assign(link,{href:address,target:'_blank',rel:'noopener noreferrer'});
    story.append(link);
  }
  if (template) {
    const edit = make('button','编辑作品','editor-button');
    edit.onclick = () => editProject(project);
    story.append(edit);
  }
}
function render() {
  const search = $('#search').value.trim().toLowerCase();
  const projects = archive.projects.filter(project => (
    (!selectedCategory || project.category === selectedCategory) &&
    (!search || [project.title,project.desc,project.tools,project.category].join(' ').toLowerCase().includes(search))
  ));
  $('#categories').replaceChildren(...['全部',...categories].map(category => {
    const button = make('button',category);
    button.setAttribute('aria-pressed',String((category === '全部' ? '' : category) === selectedCategory));
    button.onclick = () => { selectedCategory = category === '全部' ? '' : category; render(); };
    return button;
  }));
  $('#match-count').textContent = projects.length ? projects.length + ' 件作品' : (archive.projects.length ? '没有匹配的作品' : '货架还是空的');
  $('#projects').replaceChildren(...projects.map(project => {
    const card = make('button',null,'project');
    card.append(make('span',project.code || project.category),make('strong',project.title));
    if (project.tools) card.append(make('small',project.tools));
    if (project.desc) card.append(make('p',project.desc));
    card.onclick = () => viewProject(project);
    return card;
  }));
  if (template) {
    const add = make('button','＋ 添加作品','project add');
    add.onclick = () => editProject();
    $('#projects').append(add);
  }
}
$('#search').addEventListener('input',render);
$('#letter').onclick = () => {
  panel('店主来信');
  const {name,letter,email} = archive.profile;
  if (name) story.append(make('h3',name));
  if (letter) story.append(make('p',letter,'letter-text'));
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const address = make('a',email);
    address.href = 'mailto:' + email;
    story.append(address);
  }
  if (!name && !letter && !email) story.append(make('p','还没有来信或联系方式。','muted'));
  const edit = make('button','编辑来信','editor-button');
  edit.onclick = editProfile;
  story.append(edit);
  if (!template) {
    const publish = make('a','修改公开来信 ↗','editor-button');
    publish.href = 'https://github.com/13214qq/catlamp-general-store/edit/main/letter.json';
    publish.target = '_blank';
    publish.rel = 'noopener noreferrer';
    story.append(publish);
  }
};

function remember(next) {
  try {
    localStorage.setItem(key, JSON.stringify(template ? next : next.profile));
    archive = next;
    close();
    render();
  } catch {
    $('#form-error').textContent = '浏览器无法保存。请在允许本地存储的窗口重试。';
  }
}
function form(fields, data, onSubmit) {
  const form = make('form',null,'editor');
  for (const [name,title,type,max] of fields) {
    const label = make('label',title);
    const field = type === 'textarea' ? make('textarea') : type === 'select' ? make('select') : make('input');
    if (type === 'select') field.append(...categories.map(item => new Option(item,item)));
    if (field instanceof HTMLInputElement) field.type = type;
    if (max) field.maxLength = max;
    field.name = name;
    if (data[name]) field.value = data[name];
    field.required = name === 'title';
    label.append(field);
    form.append(label);
  }
  const actions = make('div',null,'form-actions');
  const submit = make('button','保存','primary');
  submit.type = 'submit';
  actions.append(submit);
  const error = make('p',null,'muted');
  error.id = 'form-error';
  error.setAttribute('role','status');
  form.append(actions,error);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const saved = Object.fromEntries([...new FormData(form)].map(([field,value]) => [field,value.trim()]));
    if (Object.hasOwn(saved,'title') && !saved.title) {error.textContent = '请填写作品名称。';return;}
    if (saved.url && !safeLink(saved.url)) {error.textContent = '请输入以 https:// 或 http:// 开头的链接。';return;}
    onSubmit(saved);
  });
  story.append(form);
  return actions;
}
function editProfile() {
  panel('填写来信和联系方式');
  if (!template) story.append(make('p','此处修改保存在当前浏览器。站主可通过来信页的「修改公开来信」更新所有访客看到的内容。','muted'));
  form([['name','称呼','text',80],['letter','来信','textarea',6000],['email','邮箱','email',255]],archive.profile,profile => {
    remember({...archive,profile});
  });
}
function editProject(project = {}) {
  panel(project.id ? '编辑作品' : '添加作品');
  const actions = form([['title','作品名称','text',120],['category','分类','select'],['tools','工具或关键词','text',250],
    ['desc','简介','textarea',1600],['detail','详情','textarea',6000],['url','链接','url',1000]],project,data => {
    const entry = {...data,id:project.id || crypto.randomUUID()};
    const projects = project.id ? archive.projects.map(item => item.id === project.id ? entry : item) : [...archive.projects,entry];
    remember({...archive,projects});
  });
  if (project.id) {
    const remove = make('button','删除作品','editor-button');
    remove.type = 'button';
    remove.onclick = () => {
      if (window.confirm('删除这个作品？')) remember({...archive,projects:archive.projects.filter(item => item.id !== project.id)});
    };
    actions.append(remove);
  }
}
render();

import('./scene.js').then(({mountScene}) => mountScene($('#island'), {mobile})).catch(() => {
  $('#scene-message').hidden = false;
  $('#island').hidden = true;
  $('.scene-controls').hidden = true;
  $('.scene-hint').hidden = true;
});

