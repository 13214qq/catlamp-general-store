import * as T from './vendor/three.module.min.js';

export function mountScene(canvas,{mobile}) {
  const gpu = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  gpu.setPixelRatio(Math.min(devicePixelRatio,mobile ? 1.5 : 2));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34,1,.1,80);
  const target = new T.Vector3(0,.45,0);
  const lamp = new T.HemisphereLight(0xe8ffed,0x9e725d,2.15);
  const key = new T.DirectionalLight(0xffd5a2,2.1);
  key.position.set(3,6,5);
  const rim = new T.DirectionalLight(0x86d8d4,1.5);
  rim.position.set(-4,2,-5);
  scene.add(lamp,key,rim);
  const island = new T.Group();
  scene.add(island);
  const m = (color,roughness=.68) => new T.MeshStandardMaterial({color,roughness});
  const wood = m(0x9b6746), dark = m(0x49352a), teal = m(0x346d62), roof = m(0xae5a43);
  const cream = m(0xe1b481), snow = m(0xdbe6da), base = m(0x233d36), brass = m(0xe6a65a);
  const glass = new T.MeshStandardMaterial({color:0xc4834d,emissive:0xffab4e,emissiveIntensity:.72,roughness:.4});
  const box = (parent,width,height,depth,x,y,z,material) => {
    const mesh = new T.Mesh(new T.BoxGeometry(width,height,depth),material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  };
  const cylinder = (parent,a,b,h,x,y,z,material,sides=24) => {
    const mesh = new T.Mesh(new T.CylinderGeometry(a,b,h,sides),material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  };
  cylinder(island,2.16,1.72,.29,0,-.225,0,base,32);
  cylinder(island,1.71,.92,.75,0,-.735,0,m(0x365245),11);
  cylinder(island,2.13,2.15,.14,0,-.055,0,snow,32);
  for (let row=0;row<6;row++) {
    box(island,.43,.035,.215,-.32,-.002,.58+row*.21,m(row%2?0x979281:0xa39c85));
  }
  const shop = new T.Group();
  shop.position.set(-.28,0,-.22);
  island.add(shop);
  box(shop,2.2,.13,1.53,0,.08,0,dark);
  box(shop,2.04,1.76,1.40,0,1.00,0,teal);
  for (const x of [-1,1]) for (const z of [-.705,.705]) box(shop,.105,1.92,.108,x,1,z,wood);
  box(shop,.62,1.42,.09,-.62,.84,.72,dark);
  box(shop,.48,.54,.035,-.62,1.11,.776,glass);
  box(shop,.036,.56,.055,-.62,1.1,.797,wood);
  box(shop,.50,.035,.055,-.62,1.11,.799,wood);
  cylinder(shop,.038,.038,.06,-.39,.76,.81,brass);
  box(shop,1.08,.77,.06,.36,1.05,.735,glass);
  for (const x of [-.2,.16,.53,.9]) box(shop,.035,.85,.08,x,1.05,.78,wood);
  for (const y of [.65,1.03,1.44]) box(shop,1.15,.042,.08,.35,y,.78,wood);
  const colors = [0x9e5144,0xe5b369,0x4e8176,0xb86a67,0x7977a7];
  for (let i=0;i<10;i++) {
    const book = box(shop,.09,.13+(i%4)*.025,.105,-.11+i*.105,.77+(i%2)*.38,.815,m(colors[i%5]));
    book.rotation.z=.15*(i%3-1);
  }
  box(shop,1.29,.092,.23,.35,.635,.83,wood);
  const sign = document.createElement('canvas');
  sign.width=512; sign.height=164;
  const ctx=sign.getContext('2d');
  ctx.fillStyle='#442d27'; ctx.fillRect(0,0,512,164);
  ctx.strokeStyle='#d49b5d'; ctx.lineWidth=4; ctx.strokeRect(10,10,492,144);
  ctx.textAlign='center'; ctx.fillStyle='#ffe0a1'; ctx.font='700 61px Microsoft YaHei'; ctx.fillText('猫灯杂货铺',256,103);
  const signTexture=new T.CanvasTexture(sign); signTexture.colorSpace=T.SRGBColorSpace;
  const signMesh = new T.Mesh(new T.PlaneGeometry(1.77,.39),new T.MeshBasicMaterial({map:signTexture}));
  signMesh.position.set(0,1.65,.79);
  shop.add(signMesh);
  for(const side of [-1,1]) {
    const panel=box(shop,1.48,.125,1.80,side*.61,2.1,0,roof);
    panel.rotation.z=-side*.37;
    for(let strip=0;strip<11;strip++){
      const seam=box(shop,1.48,.035,.022,side*.61,2.165,-.87+strip*.174,m(0xbc7354));
      seam.rotation.z=panel.rotation.z;
    }
  }
  box(shop,.13,.12,1.89,0,2.39,0,dark);
  box(shop,1.28,.08,.47,.34,1.51,.98,roof).rotation.x=.14;
  for(let stripe=0;stripe<7;stripe++){
    if(stripe%2===0)box(shop,.132,.012,.41,-.20+stripe*.178,1.57,1.01,cream).rotation.x=.14;
  }
  box(shop,.21,.4,.23,-.69,2.25,-.39,m(0x786458));
  box(shop,.26,.05,.28,-.69,2.48,-.39,dark);
  cylinder(island,.035,.055,1.40,-1.57,.7,.87,wood);
  box(island,.43,.045,.05,-1.4,1.39,.87,wood);
  cylinder(island,.12,.19,.15,-1.24,1.22,.87,glass,8);
  cylinder(island,.17,.11,.072,-1.24,1.33,.87,brass,8);
  const pool=new T.PointLight(0xffa55b,11,4,2);
  pool.position.set(-1.22,1.12,.98);island.add(pool);
  const stack = new T.Group();
  stack.position.set(1.25,.12,.42);
  island.add(stack);
  for(let i=0;i<4;i++) {
    const parcel=box(stack,.39-i*.041,.122,.33-i*.027,0,i*.12,0,m(colors[i]));
    parcel.rotation.y=i*.12;
    box(stack,.055,.123,.334-i*.027,0,i*.12,0,cream).rotation.y=parcel.rotation.y;
  }

  const cat = new T.Group();
  cat.position.set(.61,.06,1.35);
  island.add(cat);
  const fur=m(0x717b77), muzzle=m(0xf0d6b2), eye=m(0x182724);
  const shape=new T.SphereGeometry(1,20,14);
  function oval(parent,x,y,z,sx,sy,sz,material) {
    const object=new T.Mesh(shape,material);
    object.position.set(x,y,z);object.scale.set(sx,sy,sz);parent.add(object);return object;
  }
  oval(cat,0,.20,0,.15,.23,.15,fur);
  oval(cat,0,.21,.102,.115,.145,.065,muzzle);
  const head=new T.Group();
  head.position.set(0,.41,.021);
  cat.add(head);
  oval(head,0,0,0,.147,.133,.126,fur);
  for(const side of [-1,1]){
    const ear=new T.Mesh(new T.ConeGeometry(.059,.13,6),fur);
    ear.position.set(side*.102,.10,0);ear.rotation.z=-side*.25;head.add(ear);
    oval(head,side*.052,.014,.11,.031,.032,.018,brass);
    oval(head,side*.052,.014,.125,.009,.025,.009,eye);
    oval(head,side*.077,-.013,.119,.052,.055,.026,muzzle);
    oval(cat,side*.081,.068,.096,.058,.062,.07,muzzle);
  }
  oval(head,0,-.033,.147,.027,.019,.014,m(0x9c6150));
  const tail=oval(cat,.13,.13,-.10,.19,.057,.060,fur);
  tail.rotation.z=.55;

  const count=mobile?105:245;
  const flakes=new Float32Array(count*3);
  for(let i=0;i<count;i++) {
    flakes[i*3]=(Math.random()-.5)*10;
    flakes[i*3+1]=Math.random()*6-1;
    flakes[i*3+2]=(Math.random()-.5)*7;
  }
  const flakeGeometry=new T.BufferGeometry();
  flakeGeometry.setAttribute('position',new T.BufferAttribute(flakes,3));
  const drift=new T.Points(flakeGeometry,new T.PointsMaterial({color:0xeef5da,size:.038,transparent:true,opacity:.72}));
  scene.add(drift);
  let azimuth=.71, elevation=.375, daylight=0, desired=0, greeting=0, gesture;
  const ray=new T.Raycaster();
  const coordinates=new T.Vector2();
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    gesture={x:e.clientX,y:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!gesture)return;
    const dx=e.clientX-gesture.x, dy=e.clientY-gesture.y;
    gesture.moved ||= Math.abs(dx)+Math.abs(dy)>3;
    azimuth-=dx*.007;
    if(e.pointerType==='mouse')elevation=T.MathUtils.clamp(elevation+dy*.004,.16,.85);
    gesture.x=e.clientX;gesture.y=e.clientY;
  });
  canvas.addEventListener('pointercancel',()=>{gesture=null});
  canvas.addEventListener('pointerup',e=>{
    if(gesture&&!gesture.moved) {
      const rect=canvas.getBoundingClientRect();
      coordinates.set(((e.clientX-rect.left)/rect.width)*2-1,1-((e.clientY-rect.top)/rect.height)*2);
      ray.setFromCamera(coordinates,camera);
      if(ray.intersectObject(cat,true).length)greeting=1;
      else if(ray.intersectObject(shop,true).length)document.querySelector('#works').scrollIntoView();
    }
    gesture=null;
  });
  document.querySelector('#light').onclick=(e)=>{
    desired=1-desired;
    e.currentTarget.setAttribute('aria-pressed',String(Boolean(desired)));
    canvas.parentElement.classList.toggle('daylight',Boolean(desired));
  };
  document.querySelector('#weather').onclick=(e)=>{
    drift.visible=!drift.visible;
    e.currentTarget.textContent=drift.visible?'停雪':'下雪';
    e.currentTarget.setAttribute('aria-pressed',String(drift.visible));
  };
  document.querySelector('#reset-view').onclick=()=>{azimuth=.71;elevation=.375};
  const resize=()=>{
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(width&&height){camera.aspect=width/height;camera.updateProjectionMatrix();gpu.setSize(width,height,false)}
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let previous=0;
  let visible=true;
  new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting}).observe(canvas);
  gpu.setAnimationLoop(now=>{
    const delta=Math.min(.035,(now-previous)/1000 || .016);
    previous=now;
    if(!visible||document.hidden)return;
    const radius=(mobile?10.4:10.0)*Math.max(1,.91/camera.aspect);
    camera.position.set(Math.sin(azimuth)*Math.cos(elevation)*radius,Math.sin(elevation)*radius+.45,Math.cos(azimuth)*Math.cos(elevation)*radius);
    camera.lookAt(target);
    daylight+= (desired-daylight)*delta*3;
    lamp.intensity=2.0+daylight*1.15;
    key.intensity=1.85+daylight*2.1;
    pool.intensity=11*(1-daylight);
    glass.emissiveIntensity=.75*(1-daylight)+.13;
    if(!reduced){
      for(let i=0;i<count;i++) {
        flakes[i*3+1]-=delta*(.34+i%7*.06);
        if(flakes[i*3+1]<-1.5)flakes[i*3+1]=4.2;
      }
      flakeGeometry.attributes.position.needsUpdate=true;
      head.rotation.y=Math.sin(now*.0014)*.18;
      tail.rotation.y=Math.sin(now*.0022)*.26;
      if(greeting>0){head.rotation.z=Math.sin((1-greeting)*Math.PI)*.35;greeting=Math.max(0,greeting-delta)}
    }
    gpu.render(scene,camera);
  });
}

