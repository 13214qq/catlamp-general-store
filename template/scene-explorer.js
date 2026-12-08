export function mountSceneExplorer(bridge) {
 const stage=document.querySelector('#stage');
 const controls=document.createElement('details');
 controls.id='scene-explorer';
 controls.setAttribute('aria-label','场景视角');
 const entry=document.createElement('summary');
 entry.textContent='视角';
 entry.title='场景视角控制';
 controls.append(entry);
 const panel=document.createElement('div');
 panel.className='explorer-panel';
 controls.append(panel);
 const makeButton=(label,action)=>{
  const button=document.createElement('button');
  button.type='button';button.textContent=label;button.addEventListener('click',action);panel.append(button);return button;
 };
 let active=false;
 const pointers=new Map();
 let gesture=null;
 function enable(value){
  active=value;pointers.clear();gesture=null;
  toggle.setAttribute('aria-pressed',String(value));
  toggle.textContent=value?'退出自由查看':'自由查看';
  controls.classList.toggle('is-active',value);
  stage.classList.toggle('exploring',value);
  hint.hidden=!value;
  bridge.active(value);
 }
 const toggle=makeButton('自由查看',()=>enable(!active));
 makeButton('＋',()=>bridge.zoom(.8));
 makeButton('−',()=>bridge.zoom(1.25));
 makeButton('回到全景',()=>{enable(false);controls.open=false;bridge.reset();});
 const hint=document.createElement('span');
 hint.textContent='拖动旋转 · 右键拖动平移 · 滚轮缩放 · 双指缩放和平移';
 hint.hidden=true;panel.append(hint);
 document.body.append(controls);
 document.addEventListener('pointerdown',event=>{
  if(!controls.contains(event.target))controls.open=false;
 },true);
 controls.addEventListener('keydown',event=>{
  if(event.key==='Escape'){controls.open=false;entry.focus();event.stopPropagation();}
 });
 const positions=()=>[...pointers.values()];
 const measure=()=>{
  const p=positions();
  if(p.length<2)return null;
  return {x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,distance:Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y)};
 };
 stage.addEventListener('pointerdown',event=>{
  if(!active)return;
  event.stopImmediatePropagation();event.preventDefault();
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  stage.setPointerCapture(event.pointerId);gesture=measure();
 },true);
 stage.addEventListener('pointermove',event=>{
  if(!active)return;
  event.stopImmediatePropagation();
  const old=pointers.get(event.pointerId);
  if(!old)return;
  const dx=event.clientX-old.x,dy=event.clientY-old.y;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  const next=measure();
  if(next&&gesture){
   if(next.distance>8&&gesture.distance>8)bridge.zoom(gesture.distance/next.distance);
   bridge.pan(next.x-gesture.x,next.y-gesture.y);
  }else if(!next){
   if(event.buttons===2||event.buttons===4||event.shiftKey)bridge.pan(dx,dy);
   else bridge.rotate(dx,dy);
  }
  gesture=next;
 },true);
 const end=event=>{
  if(!active)return;
  event.stopImmediatePropagation();pointers.delete(event.pointerId);gesture=measure();
  if(stage.hasPointerCapture(event.pointerId))stage.releasePointerCapture(event.pointerId);
 };
 for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,end,true);
 stage.addEventListener('wheel',event=>{
  if(!active)return;
  event.stopImmediatePropagation();event.preventDefault();
  bridge.zoom(Math.exp(Math.max(-120,Math.min(120,event.deltaY))*.0025));
 },{capture:true,passive:false});
 for(const name of ['click','dblclick','contextmenu'])stage.addEventListener(name,event=>{
  if(active){event.stopImmediatePropagation();event.preventDefault();}
 },true);
 window.addEventListener('blur',()=>{pointers.clear();gesture=null;});
 document.querySelector('#nav').addEventListener('click',()=>{if(active)enable(false);},true);
 return {
  sync(mode){
   const allowed=['home','machine','picking','restock'].includes(mode);
   controls.hidden=!allowed;
   if(!allowed){controls.open=false;if(active)enable(false);}
  },
 };
}
