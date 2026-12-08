import {ai as CanvasTexture,c as SRGBColorSpace} from './assets/three-Bi7HriD7.js';

function canvas(width,height){
 const image=document.createElement('canvas');image.width=width;image.height=height;
 return [image,image.getContext('2d')];
}
function label(ctx,text,x,y,size,color='#f0dfbb',align='left'){
 ctx.fillStyle=color;ctx.font='600 '+size+'px "Noto Sans SC","Microsoft YaHei",sans-serif';
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(text,x,y);
}
export function machinePoster(type){
 const [image,ctx]=canvas(640,880);
 const molecular=type==='molecule';
 const dark=molecular?'#162f39':'#252a42',accent=molecular?'#91c6bb':'#e7b976';
 ctx.fillStyle=dark;ctx.fillRect(0,0,640,880);
 ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(20,20,600,840);
 label(ctx,'CATLAMP / RESEARCH',48,65,17,accent);
 label(ctx,molecular?'分子探索':'机器学习',44,147,76);
 label(ctx,molecular?'MOLECULAR':'MACHINE',48,231,47,accent);
 label(ctx,molecular?'EXPLORER':'LEARNING',48,286,47,accent);
 ctx.strokeStyle=accent+'35';ctx.lineWidth=1;
 for(let x=48;x<600;x+=32){ctx.beginPath();ctx.moveTo(x,350);ctx.lineTo(x,690);ctx.stroke();}
 for(let y=350;y<700;y+=32){ctx.beginPath();ctx.moveTo(48,y);ctx.lineTo(590,y);ctx.stroke();}
 const nodes=[];
 if(molecular){
  for(let i=0;i<6;i++){const a=i*Math.PI/3;nodes.push([310+Math.cos(a)*144,520+Math.sin(a)*144]);}
  ctx.strokeStyle=accent;ctx.lineWidth=5;
  ctx.beginPath();nodes.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.stroke();
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3;
   ctx.beginPath();ctx.moveTo(310+Math.cos(a)*116,520+Math.sin(a)*116);
   ctx.lineTo(310+Math.cos(a+Math.PI/3)*116,520+Math.sin(a+Math.PI/3)*116);ctx.stroke();
  }
 }else{
  for(let col=0;col<4;col++)for(let row=0;row<(col===0||col===3?3:5);row++){
   const count=col===0||col===3?3:5;nodes.push([105+col*140,375+row*65+(5-count)*32.5]);
  }
  ctx.strokeStyle=accent+'70';ctx.lineWidth=2;
  for(const a of nodes)for(const b of nodes)if(Math.abs(b[0]-a[0]-140)<1){
   ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
  }
 }
 for(const [x,y] of nodes){
  ctx.fillStyle=dark;ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.stroke();
 }
 ctx.fillStyle=accent;ctx.fillRect(44,731,552,3);
 label(ctx,molecular?'生成 · 评估 · 优化':'模型 · 实验 · 应用',48,781,28);
 label(ctx,'猫灯杂货铺  /  AI PROJECTS',48,827,18,accent);
 return image;
}
function techBadge(index){
 const names=['Python','PyTorch','RDKit','FAISS','Streamlit','NumPy','Pandas','BGE-M3','AI'];
 const [image,ctx]=canvas(256,256);
 ctx.clearRect(0,0,256,256);
 ctx.fillStyle='#162d3b';ctx.beginPath();ctx.roundRect(5,5,246,246,28);ctx.fill();
 ctx.strokeStyle='#c7a976';ctx.lineWidth=5;ctx.stroke();
 label(ctx,['Py','PT','RD','Fx','St','Np','Pd','BG','AI'][index],128,105,82,'#f4ddb2','center');
 label(ctx,names[index],128,202,27,'#9dc5bc','center');
 return image;
}
function researchLabel(){
 const [image,ctx]=canvas(768,256);
 ctx.fillStyle='#deb46f';ctx.fillRect(0,0,768,256);
 ctx.strokeStyle='#3a3440';ctx.lineWidth=5;ctx.strokeRect(14,14,740,228);
 label(ctx,'人工智能 · 实践档案',384,84,54,'#302d35','center');
 label(ctx,'AI / RESEARCH & APPLICATIONS',384,157,28,'#403745','center');
 label(ctx,'猫灯杂货铺',384,213,23,'#403745','center');
 return image;
}
export function replaceMachineGraphics(model){
 function replace(mesh,image){
  const geometry=mesh.geometry.clone(),uv=geometry.attributes.uv;
  if(!uv)return;
  let minU=Infinity,minV=Infinity,maxU=-Infinity,maxV=-Infinity;
  for(let i=0;i<uv.count;i++){
   minU=Math.min(minU,uv.getX(i));maxU=Math.max(maxU,uv.getX(i));
   minV=Math.min(minV,uv.getY(i));maxV=Math.max(maxV,uv.getY(i));
  }
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-minU)/(maxU-minU||1),(uv.getY(i)-minV)/(maxV-minV||1));
  uv.needsUpdate=true;
  const texture=new CanvasTexture(image);texture.colorSpace=SRGBColorSpace;texture.flipY=false;texture.anisotropy=8;
  const surface=mesh.material.clone();
  surface.map=texture;surface.color.set('#ffffff');surface.roughness=.8;
  mesh.geometry=geometry;mesh.material=surface;mesh.userData.noOutline=true;
 }
 model.traverse(mesh=>{
  if(!mesh.isMesh)return;
  if(mesh.name==='S3 right night loop poster')replace(mesh,machinePoster('network'));
  if(mesh.name==='S3 right orbit exhibition')replace(mesh,machinePoster('molecule'));
  const badge=/^R26 flat logo (\d+)$/.exec(mesh.name);
  if(badge)replace(mesh,techBadge(Number(badge[1])));
  if(mesh.name.startsWith('R26 AI yellow rounded printed label'))replace(mesh,researchLabel());
  if(['R25 small toolkit caption','R25 side serial','R25 side serial.001','R25 lower serial','R25 lower mark'].includes(mesh.name))mesh.visible=false;
 });
}
