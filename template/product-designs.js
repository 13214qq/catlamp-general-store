import {
 G as Group,Z as Mesh,d as MeshStandardMaterial,h as MeshPhysicalMaterial,
 ai as CanvasTexture,aj as PlaneGeometry,as as SphereGeometry,az as CylinderGeometry,
 aA as RingGeometry,X as BufferGeometry,aB as Float32BufferAttribute,c as SRGBColorSpace,B as Box3,V as Vector3,
 ae as DoubleSide
} from './assets/three-Bi7HriD7.js';
import {RoundedBoxGeometry} from './rounded-box.js';

const colors=['#426f65','#b68b4d','#53698e','#a65859','#447f8c'];
const cream='#e9e0c9',ink='#253440';
const material=(color,roughness=.55,metalness=0)=>new MeshStandardMaterial({color,roughness,metalness});
const silver=material('#c2c8c9',.27,.82);
const dark=material('#24313b',.62);
const paper=material('#e9e2d1',.91);
const originalBrandMaterials=new WeakMap();
function mesh(group,geometry,surface,x=0,y=0,z=0,name=''){
 const object=new Mesh(geometry,surface);object.position.set(x,y,z);object.name=name;
 object.castShadow=true;object.receiveShadow=true;object.userData.noOutline=true;group.add(object);return object;
}
function box(group,w,h,d,surface,x=0,y=0,z=0,r=.002,name=''){
 return mesh(group,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.24,h*.24,d*.24)),surface,x,y,z,name);
}
function cylinder(group,r,h,surface,x=0,y=0,z=0,name=''){
 return mesh(group,new CylinderGeometry(r,r,h,32),surface,x,y,z,name);
}
function ring(group,inner,outer,surface,x,y,z,rotation=0,name=''){
 const object=mesh(group,new RingGeometry(inner,outer,36),surface,x,y,z,name);
 object.rotation.x=rotation;return object;
}
function texture(draw,w=512,h=512){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');draw(ctx,w,h);
 const result=new CanvasTexture(canvas);result.colorSpace=SRGBColorSpace;result.anisotropy=8;return result;
}
function print(group,map,w,h,x,y,z,name=''){
 return mesh(group,new PlaneGeometry(w,h),new MeshStandardMaterial({map,roughness:.72,transparent:true,alphaTest:.03,side:DoubleSide}),x,y,z,name);
}
function text(ctx,value,x,y,size,color=ink,font='sans-serif'){
 ctx.fillStyle=color;ctx.font='600 '+size+'px '+font;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,x,y);
}
function book(column){
 const group=new Group();
 const widths=[.043,.057,.049,.064,.051],heights=[.139,.124,.145,.132,.141],depths=[.079,.074,.084,.077,.081];
 const w=widths[column],h=heights[column],d=depths[column],color=colors[column];
 const cover=material(['#172e38','#292b42','#203b45','#422b37','#223c36'][column],.64);
 const title=['生成模型','机器学习','神经网络','强化学习','多模态'];
 const english=['GENERATIVE','MACHINE LEARNING','DEEP LEARNING','REINFORCEMENT','MULTIMODAL'];
 const pages=box(group,w-.006,h-.012,d-.009,paper,0,h/2,-.002,.001,'Fine page block');
 const pageMap=texture((ctx,cw,ch)=>{
  ctx.fillStyle=cream;ctx.fillRect(0,0,cw,ch);
  for(let i=0;i<80;i++){ctx.strokeStyle=i%7===0?'#b3b4a5':'#ccc9b7';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,i*ch/80);ctx.lineTo(cw,i*ch/80);ctx.stroke();}
 },256,512);
 print(group,pageMap,w-.008,h-.015,0,h/2,-d/2+.001,'Visible cut paper edges').rotation.y=Math.PI;
 const front=box(group,.004,h,d,cover,w/2-.002,h/2,0,.001,'Hardback front cover');
 front.userData.utopiaAction='book-cover';
 box(group,.004,h,d,cover,-w/2+.002,h/2,0,.001,'Hardback rear cover');
 const spine=box(group,w,.99*h,.005,cover,0,h/2,d/2-.0025,.001,'Rounded bound spine');
 const spineMap=texture((ctx,cw,ch)=>{
  ctx.fillStyle=color;ctx.fillRect(0,0,cw,ch);
  ctx.strokeStyle='#eee0ad90';ctx.lineWidth=2;ctx.strokeRect(10,13,cw-20,ch-26);
  ctx.fillStyle='#e5d3a1';ctx.fillRect(15,45,cw-30,4);ctx.fillRect(15,ch-65,cw-30,3);
  [...title[column]].forEach((char,i)=>text(ctx,char,cw/2,110+i*61,42,'#f0e2bb'));
  text(ctx,'0'+(column+1),cw/2,ch-33,24,'#f0e2bb');
 },128,512);
 const genrePrint=print(group,spineMap,w-.004,h-.004,0,h/2,d/2+.001,'Printed Chinese spine');genrePrint.userData.genrePrint=true;
 const coverMap=texture((ctx,cw,ch)=>{
  const palettes=['#172e38','#292b42','#203b45','#422b37','#223c36'];
  const base=palettes[column];
  ctx.fillStyle=base;ctx.fillRect(0,0,cw,ch);
  const light=ctx.createLinearGradient(0,0,cw,ch);
  light.addColorStop(0,'#ffffff0c');light.addColorStop(.65,'#ffffff00');light.addColorStop(1,'#00000040');
  ctx.fillStyle=light;ctx.fillRect(0,0,cw,ch);
  ctx.strokeStyle='#e4c49a55';ctx.lineWidth=2;ctx.strokeRect(34,34,cw-68,ch-68);
  ctx.fillStyle='#00000026';ctx.fillRect(cw-32,0,13,ch);
  text(ctx,'猫灯杂货铺 · 项目集',cw/2,103,22,'#d0b88f','"Noto Sans SC",sans-serif');
  text(ctx,'人工智能',cw/2,220,62,'#f5ead5','"Noto Sans SC",sans-serif');
  text(ctx,'研究与实践',cw/2,303,62,'#f5ead5','"Noto Sans SC",sans-serif');
  text(ctx,english[column],cw/2,365,18,'#cdb88c','monospace');
  ctx.save();ctx.translate(cw/2,ch*.58);
  const nodes=[];
  for(let i=0;i<24;i++){
   const a=i*2.39996,r=42+Math.sqrt(i)*26;
   nodes.push([Math.cos(a)*r,Math.sin(a)*r]);
  }
  ctx.strokeStyle='#b1c6b84f';ctx.lineWidth=1.7;
  for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
   const [x,y]=nodes[i],[u,v]=nodes[j];
   if(Math.hypot(x-u,y-v)<116){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
   }
  }
  for(let i=0;i<nodes.length;i++){
   const [x,y]=nodes[i];ctx.beginPath();ctx.arc(x,y,i%5===0?7:4,0,Math.PI*2);
   ctx.fillStyle=i%5===0?'#e7bf80':'#9bb8ad';ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle='#e4c49a66';ctx.beginPath();ctx.moveTo(85,ch-218);ctx.lineTo(cw-85,ch-218);ctx.stroke();
  text(ctx,title[column],cw/2,ch-161,34,'#f0dfbd','"Noto Sans SC",sans-serif');
  text(ctx,'RESEARCH / PORTFOLIO',cw/2,ch-112,18,'#c6b797','monospace');
  text(ctx,'2026',cw/2,ch-67,18,'#bda47b','monospace');
 },768,1280);
 const coverPrint=print(group,coverMap,d-.007,h-.007,w/2+.0002,h/2,0,'Foil cover artwork');
 coverPrint.rotation.y=Math.PI/2;coverPrint.userData.utopiaAction='book-cover';
 for(let i=0;i<3;i++){
  const leaf=box(group,.0006,h-.016,d-.012,paper,w*.08+i*.001,h/2,-.001,.0001,'Individual paper leaf '+i);
  leaf.userData.utopiaAction='book-page';leaf.userData.utopiaIndex=i;leaf.visible=false;
 }
 const ribbon=material('#87534b',.8);
 box(group,.008,.019,.0015,ribbon,0,-.004,-.018,.0005,'Cloth bookmark');
 group.userData.height=h;group.userData.design='bound-book';return group;
}
function cassetteLabel(ctx,w,h,code,title,color){
 ctx.fillStyle='#e8ddc3';ctx.fillRect(0,0,w,h);
 ctx.fillStyle=color;ctx.fillRect(0,0,92,h);
 ctx.fillStyle='#fff0db';
 for(let y=14;y<104;y+=13)ctx.fillRect(10,y,72,4);
 text(ctx,code,46,147,41,'#fff0db','monospace');
 text(ctx,'CATLAMP',46,192,17,'#fff0db','monospace');
 text(ctx,'CASSETTE',46,221,13,'#fff0db','monospace');
 ctx.fillStyle='#2b2d30';ctx.textAlign='left';ctx.textBaseline='middle';
 ctx.font='900 58px "Arial Narrow","Microsoft YaHei",sans-serif';
 ctx.fillText(title,114,52,w-290);
 ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(106,89);ctx.lineTo(w-13,89);ctx.stroke();
 ctx.fillStyle=color;ctx.fillRect(w-152,22,82,39);
 text(ctx,'SIDE A',w-111,42,19,'#fff0db','monospace');
 text(ctx,'60',w-35,42,36,'#2b2d30','monospace');
 ctx.fillStyle='#d7ccb4';ctx.strokeStyle='#b3a990';ctx.beginPath();
 ctx.roundRect(114,106,w-314,63,14);ctx.fill();ctx.stroke();
 text(ctx,'CATLAMP / AI PROJECT ARCHIVE',w*.44,194,16,'#53504b','monospace');
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(w-89,160,43,Math.PI,0);ctx.fill();
 ctx.fillStyle='#3c3a39';
 for(let i=0;i<10;i++){const height=14+(i*29)%40;ctx.fillRect(w-149+i*13,218-height,10,height);}
}

function cassette(column){
 const group=new Group(),w=.126,h=.079,d=.025;
 const color=colors[(column+2)%5],surface=material(color,.48);
 const accent=material(['#ab5856','#bd8182','#4d8495','#658c73','#a98958'][column],.58);
 box(group,w,h,d,material('#30353b',.69),0,h/2,0,.005,'Solid cassette outer shell');
 for(const x of [-w/2+.004,w/2-.004])box(group,.006,h-.010,d+.001,surface,x,h/2,0,.002,'Coloured cassette bumper');
 for(const y of [.004,h-.004])box(group,w-.010,.006,d+.001,surface,0,y,0,.002,'Cassette frame rail');
 box(group,.100,.033,.002,material('#171c20',.74),0,.034,.0127,.003,'Recessed reel cavity');
 // A closed, opaque rear shell keeps the mechanism enclosed from every angle.
 box(group,w-.008,h-.008,.003,surface,0,h/2,-d/2,.003,'Solid cassette rear shell');
 for(const x of [-.032,.032]){
  const hub=cylinder(group,.014,.002,dark,x,.041,-d/2-.002,'Rear cassette spindle recess');hub.rotation.x=Math.PI/2;
  const rim=ring(group,.004,.012,silver,x,.041,-d/2-.003,0,'Rear cassette spindle ring');rim.rotation.y=Math.PI;
 }
 const rearLabel=texture((ctx,cw,ch)=>{
  ctx.fillStyle=color;ctx.fillRect(0,0,cw,ch);ctx.fillStyle=cream;ctx.fillRect(12,12,cw-24,ch-24);
  text(ctx,'SIDE B / NEURAL ARCHIVE',cw/2,ch*.4,25);text(ctx,'C-60 · STEREO',cw/2,ch*.77,20);
 },512,128);
 print(group,rearLabel,.105,.018,0,.066,-d/2-.002,'Cassette rear label').rotation.y=Math.PI;
 for(const [side,x] of [['left',-.032],['right',.032]]){
  const tape=cylinder(group,.0134,.003,accent,x,.034,.015,'S3 wound magnetic tape '+side);tape.rotation.x=Math.PI/2;
  const spool=cylinder(group,.0092,.002,paper,x,.034,.017,'S3 ivory spool '+side);spool.rotation.x=Math.PI/2;
  ring(group,.0035,.006, dark,x,.034,.019,0,'S3 spindle aperture '+side);
  const hole=cylinder(group,.0037,.002,dark,x,.034,.019,'S3 spindle hole '+side);hole.rotation.x=Math.PI/2;
  for(let tooth=0;tooth<6;tooth++){
   const a=tooth*Math.PI/3;
   const object=box(group,.002,.004,.001,dark,x+Math.sin(a)*.006,.034+Math.cos(a)*.006,.020,.0004,'S3 spindle tooth '+side);
   object.rotation.z=-a;
  }
 }
 box(group,.055,.0018,.001,accent,0,.024,.015,.0003,'Tape between reels');
 for(const x of [-.054,.054])for(const y of [.010,.069]){
  const screw=cylinder(group,.0022,.002,silver,x,y,.024,'Cassette case screw');screw.rotation.x=Math.PI/2;
  const slot=box(group,.003,.00045,.0003,dark,x,y,.025,.0001);slot.rotation.z=.35;
 }
 const label=texture((ctx,w,h)=>cassetteLabel(ctx,w,h,'B'+(column+1),'磁带',color),768,240);
 print(group,label,.117,.029,0,.059,.0145,'Cassette title strip');
 box(group,.087,.012,.005,accent,0,.008,.016,.002,'Cassette reinforced lower edge');
 for(const x of [-.030,0,.030]){
  const aperture=cylinder(group,.0027,.002,dark,x,.007,.020);aperture.rotation.x=Math.PI/2;
 }
 group.rotation.y=(column-2)*.035;
 group.userData.height=h;group.userData.design='transparent-cassette';return group;
}
function can(column){
 const group=new Group(),h=.143,r=.0315;
 const colors=['#5f936c','#c69b42','#a75c70','#4b86a5','#7f68a5'];
 const names=['MATCHA','YUZU','BERRY','SODA','COFFEE'];
 const flavors=['抹茶','柚子','莓果','汽水','咖啡'];
 const label=texture((ctx,cw,ch)=>{
  ctx.fillStyle=colors[column];ctx.fillRect(0,0,cw,ch);
  ctx.fillStyle='#f0e4c9';ctx.fillRect(0,ch*.67,cw,ch*.15);
  ctx.strokeStyle='#efe1bc';ctx.lineWidth=4;
  for(let i=0;i<6;i++){
   const x=cw*.34+(i%2)*95,y=220+i*47;
   ctx.beginPath();ctx.arc(x,y,18,0,Math.PI*2);ctx.stroke();
   if(i<5){ctx.beginPath();ctx.moveTo(x,y+18);ctx.lineTo(cw*.34+((i+1)%2)*95,y+29);ctx.stroke();}
  }
  text(ctx,'SYNAPSE',cw/2,83,43,'#f2e7cc');
  text(ctx,'0'+(column+1),cw/2,165,51,'#f2e7cc');
  text(ctx,flavors[column],cw/2,ch*.72,62,ink);
  text(ctx,names[column],cw/2,ch*.87,32,'#f2e7cc');
  text(ctx,'SPARKLING IDEAS / 250 ml',cw/2,ch-35,18,'#f2e7cc');
 },512,768);
 const bodyMaterial=new MeshStandardMaterial({map:label,roughness:.34,metalness:.25});
 const body=cylinder(group,r,h-.017,bodyMaterial,0,h/2,0,'Printed aluminium can');body.rotation.y=Math.PI;
 cylinder(group,r*.95,.007,silver,0,h-.005,0,'Can top shoulder');
 cylinder(group,r*.94,.005,silver,0,.005,0,'Can bottom rolled rim');
 ring(group,r*.84,r,silver,0,h,0,-Math.PI/2,'Rolled top lip');
 cylinder(group,r*.84,.001,material('#9ba8ad',.27,.83),0,h-.001,0,'Recessed can lid');
 const opening=cylinder(group,.007,.001,dark,0,h+.0003,-.012,'Drink opening');opening.scale.x=.7;
 const pull=ring(group,.005,.010,silver,0,h+.001,.006,-Math.PI/2,'Aluminium pull tab');
 pull.scale.x=.63;
 const rivet=cylinder(group,.002,.002,silver,0,h+.001,0,'Can tab rivet');
 // The pull tab has a real bend morph used by the existing opening animation.
 const positions=pull.geometry.attributes.position;
 const bent=positions.clone();
 for(let i=0;i<positions.count;i++)bent.setZ(i,positions.getZ(i)+Math.max(0,positions.getY(i))*.7);
 pull.geometry.morphAttributes.position=[bent];pull.updateMorphTargets();
 pull.morphTargetDictionary={Tab_Bend:0};pull.userData.utopiaAction='can-bend';
 group.userData.height=h;group.userData.design='aluminium-can';return group;
}
function pillowGeometry(w,h,depth,sign){
 const columns=20,rows=26,vertices=[],uvs=[],indices=[];
 for(let row=0;row<=rows;row++)for(let col=0;col<=columns;col++){
  const u=col/columns,v=row/rows;
  const bulge=Math.pow(Math.sin(Math.PI*u),.65)*Math.pow(Math.sin(Math.PI*v),.48);
  const crinkle=Math.sin(u*91+v*34)*.0016*(1-Math.sin(Math.PI*u)*.7);
  vertices.push((u-.5)*w*(.92+.08*Math.sin(Math.PI*v)),(v-.5)*h+(row===0||row===rows?Math.sin(col*Math.PI*.5)*.0008:0),sign*(.0015+depth*.5*bulge+crinkle));
  uvs.push(u,v);
 }
 for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
  const a=row*(columns+1)+col,b=a+1,c=a+columns+1,d=c+1;
  if(sign>0)indices.push(a,b,d,a,d,c);else indices.push(a,d,b,a,c,d);
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
 geometry.setAttribute('uv',new Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
function pouch(column){
 const group=new Group(),w=.109,h=.139,d=.045;
 const color=colors[(column+1)%5];
 const names=['海盐脆片','番茄小食','轻烘原味','芝士玉米','抹茶饼干'];
 const label=texture((ctx,cw,ch)=>{
  ctx.fillStyle=color;ctx.fillRect(0,0,cw,ch);ctx.fillStyle='#243541';ctx.fillRect(0,0,cw,140);
  ctx.fillStyle='#fff0ce';ctx.beginPath();ctx.ellipse(cw/2,ch*.52,185,230,-.22,0,Math.PI*2);ctx.fill();
  text(ctx,'BYTE BITES',cw/2,88,47,'#f1e4c7');
  text(ctx,names[column].slice(0,2),cw/2,260,70);text(ctx,names[column].slice(2),cw/2,337,70);
  ctx.fillStyle='#d6ac62';
  for(const [x,y,a] of [[188,463,-.3],[288,501,.2],[358,447,-.4]]){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.ellipse(0,0,49,35,0,0,7);ctx.fill();ctx.strokeStyle='#a57a44';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  text(ctx,'FRESH IDEAS / 60g',cw/2,ch-63,25);
  ctx.fillStyle='#ffffff30';for(let i=0;i<8;i++){ctx.fillRect(0,10+i*4,cw,1);ctx.fillRect(0,ch-10-i*4,cw,1);}
 },512,768);
 const frontMaterial=new MeshStandardMaterial({map:label,roughness:.43,metalness:.14,side:DoubleSide});
 const front=mesh(group,pillowGeometry(w,h,d,1),frontMaterial,0,h/2,0,'Inflated printed snack pouch');
 const reverse=texture((ctx,cw,ch)=>{
  ctx.fillStyle=color;ctx.fillRect(0,0,cw,ch);
  ctx.fillStyle='#efe5cc';ctx.fillRect(70,120,cw-140,420);
  text(ctx,'BYTE BITES',cw/2,170,33);
  ctx.strokeStyle='#6f786b';ctx.lineWidth=2;
  for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(100,235+i*34);ctx.lineTo(cw-100,235+i*34);ctx.stroke();}
  ctx.fillStyle=ink;
  for(let i=0;i<45;i++)ctx.fillRect(110+i*7,585,i%3===0?4:2,70);
  text(ctx,'STUDIO / FIELD NOTES',cw/2,700,24);
 },512,768);
 mesh(group,pillowGeometry(w,h,d,-1),new MeshStandardMaterial({map:reverse,roughness:.46,metalness:.12,side:DoubleSide}),0,h/2,0,'Pouch reverse foil');
 const seal=material(color,.48,.13);
 for(const y of [.003,h-.003]){
  box(group,w*.94,.008,.004,seal,0,y,0,.001,'Heat-sealed pouch edge');
  for(let i=0;i<12;i++)box(group,w*.90,.00045,.0007,material('#ddd4ba',.55),0,y-.003+i*.00052,.0022,.0001);
 }
 for(const x of [-w*.48,w*.48])box(group,.005,h-.008,.0065,seal,x,h/2,0,.0004,'Pouch side crimp');
 group.rotation.z=(column-2)*.018;
 group.userData.height=h;group.userData.design='sealed-snack-pouch';return group;
}
function capsule(column){
 const group=new Group(),radius=.046,h=radius*2;
 const bottom=mesh(group,new SphereGeometry(radius,40,24,0,Math.PI*2,Math.PI/2,Math.PI/2),material(colors[(column+3)%5],.29,.05),0,radius,0,'Coloured capsule hemisphere');
 bottom.material.side=DoubleSide;
 const transparent=new MeshPhysicalMaterial({color:colors[(column+3)%5],transparent:true,opacity:.21,roughness:.08,metalness:.02,clearcoat:.9,depthWrite:false,side:DoubleSide});
 const top=mesh(group,new SphereGeometry(radius,40,24,0,Math.PI*2,0,Math.PI/2),transparent,0,radius,0,'clear capsule dome');
 top.userData.utopiaAction='capsule-top';
 const seam=ring(group,radius*.965,radius*1.014,material('#dfded0',.43,.2),0,radius,0,-Math.PI/2,'Capsule joining seam');
 for(const x of [-radius*.96,radius*.96])box(group,.006,.008,.011,material('#dedccb',.4),x,radius,.004,.001,'Capsule latch');
 const toyMaterial=material(colors[column],.48);
 box(group,.028,.023,.021,toyMaterial,0,radius+.008,0,.006,'Collectible robot head');
 box(group,.020,.007,.0015,dark,0,radius+.008,.0118,.002,'Robot face visor');
 const eyes=material('#b9e3d8',.3);
 for(const x of [-.005,.005])mesh(group,new SphereGeometry(.0016,8,6),eyes,x,radius+.009,.013,'Robot eyes');
 box(group,.019,.018,.015,toyMaterial,0,radius-.012,0,.004,'Robot torso');
 const antenna=cylinder(group,.001,.009,silver,0,radius+.024,0,'Robot antenna');
 mesh(group,new SphereGeometry(.0025,10,8),eyes,0,radius+.029,0,'Robot antenna tip');
 for(const x of [-.017,.017])mesh(group,new SphereGeometry(.004,12,8),toyMaterial,x,radius+.007,0,'Robot ear');
 group.userData.height=h;group.userData.design='round-gashapon';return group;
}
const factories=[book,cassette,can,pouch,capsule];
export function makeProduct(row,column){return factories[row](column);}
export function redesignProducts(slots){
 for(const slot of slots.values()){
  const prototype=makeProduct(slot.row,slot.col);
  if(slot.row===4){
   const tag=print(prototype,null,.060,.020,0,prototype.userData.height*.5,prototype.userData.height*.51,'Capsule project tag');
   tag.visible=!!slot.work?.published;
  }
  for(const copy of slot.copies){
   const oldHeight=new Box3().setFromObject(copy.src).getSize(new Vector3()).y;
   copy.src.visible=false;
   const product=prototype.clone(true);
   product.name='Designed '+slot.code+' / '+prototype.userData.design;
   product.traverse(object=>{if(object.userData.genrePrint)object.visible=!slot.work?.published;});
   product.position.set(0,-oldHeight/2,0);
   copy.pivot.add(product);
  }
  prototype.clear();
 }
 updateProductBranding(slots);
}

export function updateProductBranding(slots){
 for(const slot of slots.values()){
  const work=slot.work;
  const signature=JSON.stringify([work?.published,work?.title,work?.sub,work?.cover?.url,work?.tools]);
  if(slot.branding?.signature===signature)continue;
  const old=slot.branding;
  const state={signature,maps:[]};slot.branding=state;
  const records=[];
  if(work?.published){
   const kind=work.kind;
   const compact=kind==='tape'||kind==='capsule';
   const width=kind==='book'||kind==='tape'?768:512,height=kind==='tape'?240:compact?160:kind==='book'?1280:768;
   const canvas=document.createElement('canvas');
   canvas.width=width;canvas.height=height;
   const paint=canvas.getContext('2d');
   const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8;state.maps.push(map);
   function draw(image){
    if(kind==='tape'){
     cassetteLabel(paint,width,height,work.code,work.title,['#a94c47','#b47c78','#457f92','#578572','#9b7944'][slot.col]);
     map.needsUpdate=true;
     return;
    }
    paint.fillStyle=['#172e38','#292b42','#203b45','#422b37','#223c36'][slot.col];paint.fillRect(0,0,width,height);
    paint.strokeStyle='#d4b98588';paint.lineWidth=3;paint.strokeRect(20,20,width-40,height-40);
    paint.fillStyle='#cbb98c';paint.font='500 '+(compact?14:22)+'px monospace';paint.textAlign='center';
    paint.fillText(work.code+' / CATLAMP',width/2,compact?30:72);
    const chars=[...(work.title||'')],lineSize=compact?20:kind==='book'?8:7;
    const lines=[];
    for(let i=0;i<chars.length;i+=lineSize)lines.push(chars.slice(i,i+lineSize).join(''));
    paint.fillStyle='#f6ebd1';paint.font='600 '+(compact?23:kind==='book'?56:42)+'px "Noto Sans SC","Microsoft YaHei",sans-serif';
    const lineHeight=compact?28:kind==='book'?80:60;
    lines.slice(0,5).forEach((line,i)=>paint.fillText(line,width/2,(compact?65:170)+i*lineHeight,width-75));
    if(!compact){
     if(image){
      const area={x:50,y:height*.49,w:width-100,h:height*.28};
      const scale=Math.min(area.w/image.width,area.h/image.height);
      paint.drawImage(image,area.x+(area.w-image.width*scale)/2,area.y+(area.h-image.height*scale)/2,image.width*scale,image.height*scale);
     }else{
      paint.strokeStyle='#91c5b9aa';paint.lineWidth=3;
      const points=Array.from({length:12},(_,i)=>[width/2+Math.cos(i*2.4)*(45+i*7),height*.65+Math.sin(i*2.4)*(45+i*7)]);
      points.forEach(([x,y],i)=>{paint.beginPath();paint.arc(x,y,6,0,7);paint.stroke();if(i){paint.beginPath();paint.moveTo(...points[i-1]);paint.lineTo(x,y);paint.stroke();}});
     }
     paint.fillStyle='#dcc797';paint.font='500 20px sans-serif';paint.fillText((work.sub||'AI PROJECT').slice(0,40),width/2,height-105,width-70);
     paint.font='500 18px sans-serif';paint.fillText('猫灯杂货铺 · 项目作品',width/2,height-58,width-70);
    }
    map.needsUpdate=true;
   }
   draw();
   for(const copy of slot.copies)copy.pivot.traverse(object=>{
    if(!object.isMesh)return;
    if(['Foil cover artwork','Cassette title strip','Printed aluminium can','Inflated printed snack pouch','Capsule project tag'].includes(object.name)){
     object.visible=true;
     if(!originalBrandMaterials.has(object))originalBrandMaterials.set(object,object.material);
     const surface=originalBrandMaterials.get(object).clone();surface.map=map;
     object.material=surface;records.push(surface);
    }
   });
   if(work.cover?.url){
    const image=new Image();
    image.onload=()=>{if(slot.branding===state)draw(image);};
    image.src=work.cover.url;
   }
  }else{
   for(const copy of slot.copies)copy.pivot.traverse(object=>{
    if(originalBrandMaterials.has(object))object.material=originalBrandMaterials.get(object);
    if(object.name==='Capsule project tag')object.visible=false;
   });
  }
  state.materials=records;
  old?.maps.forEach(map=>map.dispose());
  old?.materials?.forEach(surface=>surface.dispose());
 }
}
