export function createPageEditor(container) {
 let pages=[],attachments=[],pending=[];
 function make(tag,text,parent){
  const node=document.createElement(tag);if(text)node.textContent=text;if(parent)parent.append(node);return node;
 }
 const section=make('section',null,container);section.className='page-editor';
 make('h3','介绍页排版',section);
 make('p','在默认介绍后追加图片、视频与说明，可用上下按钮调整顺序。',section);
 const list=make('div',null,section);
 const add=make('button','添加一页',section);add.type='button';add.className='restock-secondary';
 function render(){
  list.replaceChildren();
  pages.forEach((page,index)=>{
   const item=make('fieldset',null,list);
   make('legend','介绍页 '+(index+1),item);
   for(const [key,label,tag] of [['title','标题','input'],['text','说明 / 成果数据','textarea']]){
    const wrap=make('label',null,item);wrap.className='restock-field';make('span',label,wrap);
    const input=make(tag,null,wrap);input.value=page[key]||'';input.maxLength=key==='title'?150:8000;
    input.oninput=()=>{page[key]=input.value;};
   }
   const wrap=make('label',null,item);wrap.className='restock-field';make('span','图片或视频附件',wrap);
   const select=make('select',null,wrap);make('option','不使用媒体',select).value='';
   for(const file of [...attachments,...pending].filter(file=>/\.(png|jpe?g|webp|mp4|webm)$/i.test(file.name))){
    make('option',file.name,select).value=file.id;
   }
   select.value=page.mediaId||'';
   select.onchange=()=>{page.mediaId=select.value;};
   for(const [label,delta] of [['上移',-1],['下移',1],['移除',0]]){
    const button=make('button',label,item);button.type='button';button.className='restock-secondary';
    button.disabled=delta!==0&&(index+delta<0||index+delta>=pages.length);
    button.onclick=()=>{
     if(delta)[pages[index],pages[index+delta]]=[pages[index+delta],pages[index]];
     else pages.splice(index,1);
     render();
    };
   }
  });
  add.disabled=pages.length>=20;
 }
 add.onclick=()=>{pages.push({title:'',text:'',mediaId:''});render();};
 return {
  load(project){pages=structuredClone(project.pages||[]);attachments=project.attachments||[];pending=[];render();},
  pending(files){pending=files;render();},
  value(){return structuredClone(pages);},
 };
}
