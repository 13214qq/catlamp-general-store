import {
  G as Group, Z as Mesh, d as MeshStandardMaterial, K as MeshBasicMaterial,
  ai as CanvasTexture, aj as PlaneGeometry,
  V as Vector3, c as SRGBColorSpace, av as Raycaster,
  as as SphereGeometry, az as CylinderGeometry, B as Box3,
} from './assets/three-Bi7HriD7.js';
import {RoundedBoxGeometry} from './rounded-box.js';

const soft = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function mountCatlampMoments(world, hooks) {
  const make = (tag, parent, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  };
  const camButton = make('button', document.body, '邮箱旁的照相机 · 拍明信片');
  camButton.id = 'catlamp-photo-trigger';
  camButton.type = 'button';
  camButton.hidden = true;
  const receipt = make('button', document.body);
  receipt.type = 'button';
  receipt.id = 'catlamp-receipt';
  receipt.hidden = true;
  const slipHeader = make('span', receipt, '猫灯杂货铺 · 取货小票');
  slipHeader.className = 'receipt-header';
  const slipTitle = make('strong', receipt);
  const slipText = make('span', receipt);
  const slipLink = make('span', receipt, '查看作品介绍 →');
  slipLink.className = 'receipt-link';

  const postcard = make('dialog', document.body);
  postcard.id = 'catlamp-postcard';
  const header = make('header', postcard);
  const title = make('h2', header, '街角明信片');
  title.id = 'catlamp-postcard-title';
  postcard.setAttribute('aria-labelledby', title.id);
  const close = make('button', header, '×');
  close.type = 'button';
  close.setAttribute('aria-label', '关闭明信片');
  close.onclick = () => postcard.close();
  const image = make('img', postcard);
  image.alt = '刚刚拍下的猫灯杂货铺街景';
  const save = make('a', postcard, '保存明信片');
  save.download = '猫灯杂货铺-街角明信片.png';
  postcard.addEventListener('close', () => {
    URL.revokeObjectURL(save.href);
    image.removeAttribute('src');
    save.removeAttribute('href');
    if (!camButton.hidden) camButton.focus();
  });
  postcard.addEventListener('click', event => { if (event.target === postcard) postcard.close(); });

  let cat = hooks.cat;
  world.traverse(object => { if (/cowcoat.ambient.controller/i.test(object.name)) cat = object; });
  const catHead = cat?.getObjectByName('head');
  const street = world.getObjectByName('Street island - asphalt');
  const groundRay = new Raycaster();
  const down = new Vector3(0, -1, 0);
  const worldPoint = new Vector3();
  function streetHeight(x, z, fallback) {
    if (!street) return fallback;
    world.localToWorld(worldPoint.set(x, 1, z));
    groundRay.set(worldPoint, down);
    const hit = groundRay.intersectObject(street, true)[0];
    return hit ? world.worldToLocal(hit.point).y : fallback;
  }
  world.updateWorldMatrix(true, true);

  // The brass lever and card slot are built into a small cabinet beside the mailbox.
  const booth = new Group();
  booth.name = 'Catlamp postcard camera';
  booth.position.set(1.31, streetHeight(1.31, .27, .16), .27);
  world.add(booth);
  const enamel = new MeshStandardMaterial({color:'#3b7477', roughness:.59});
  const trim = new MeshStandardMaterial({color:'#bb8b57', roughness:.48, metalness:.18});
  const dark = new MeshStandardMaterial({color:'#182637', roughness:.68});
  const lens = new MeshStandardMaterial({color:'#263e5c', metalness:.4, roughness:.22});
  const paper = new MeshStandardMaterial({color:'#f4d5a4', roughness:.92});
  const sign = document.createElement('canvas');
  sign.width = 256; sign.height = 64;
  const ink = sign.getContext('2d');
  ink.fillStyle = '#392f29'; ink.fillRect(0,0,256,64);
  ink.strokeStyle = '#d0a66c'; ink.strokeRect(5,5,246,54);
  ink.font = '600 31px "Microsoft YaHei",sans-serif';
  ink.fillStyle = '#ffdea2'; ink.textAlign = 'center'; ink.textBaseline = 'middle';
  ink.fillText('街角照相',128,32);
  const signMap = new CanvasTexture(sign);
  signMap.colorSpace = SRGBColorSpace;

  function part(geometry, material, x, y, z, parent = booth) {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x,y,z);
    mesh.userData.hit = 'catlampCamera';
    mesh.userData.noOutline = true;
    parent.add(mesh);
    return mesh;
  }
  function box(width,height,depth,material,x,y,z,parent) {
    return part(new RoundedBoxGeometry(width,height,depth,2,Math.min(width,height,depth)*.16),material,x,y,z,parent);
  }
  box(.24,.045,.19,dark,0,.026,0);
  box(.11,.30,.10,enamel,0,.175,0);
  box(.255,.24,.18,enamel,0,.385,0);
  box(.27,.045,.22,trim,0,.517,.008);
  part(new PlaneGeometry(.185,.044),new MeshBasicMaterial({map:signMap}),0,.46,.093);
  const rim = part(new CylinderGeometry(.061,.061,.023,22),trim,-.025,.369,.097);
  rim.rotation.x = Math.PI/2;
  const frontLens = part(new CylinderGeometry(.043,.043,.021,22),lens,-.025,.369,.109);
  frontLens.rotation.x = Math.PI/2;
  const readyLight = new MeshStandardMaterial({color:'#9a744f',emissive:'#ffbe71',emissiveIntensity:0});
  part(new SphereGeometry(.009,12,8),readyLight,.074,.403,.096);
  box(.15,.015,.012,dark,-.018,.288,.093);
  const printedCard = box(.112,.002,.057,paper,-.018,.288,.093);
  printedCard.visible = false;
  const lever = new Group();
  lever.position.set(.13,.34,.01);
  booth.add(lever);
  box(.024,.104,.022,trim,0,.049,0,lever);
  part(new SphereGeometry(.024,12,8),trim,0,.102,0,lever);

  const pawCanvas = document.createElement('canvas');
  pawCanvas.width = pawCanvas.height = 64;
  const pawInk = pawCanvas.getContext('2d');
  pawInk.fillStyle = '#8292a9';
  for (const [x,y,rx,ry] of [[32,40,14,11],[14,26,6,9],[26,17,6,9],[39,17,6,9],[51,25,6,8]]) {
    pawInk.beginPath(); pawInk.ellipse(x,y,rx,ry,0,0,Math.PI*2); pawInk.fill();
  }
  const pawMap = new CanvasTexture(pawCanvas);
  pawMap.colorSpace = SRGBColorSpace;
  const pawGeometry = new PlaneGeometry(.048,.048);
  const footprints = [];
  const origin = cat?.position.clone();
  const orientation = cat?.quaternion.clone();
  const shelter = origin?.clone();
  const roof = world.getObjectByName('V2 flat red cabinet roof');
  const roofEdge = new Vector3();
  if (roof) {
    const bounds = new Box3().setFromObject(roof);
    roofEdge.copy(world.worldToLocal(new Vector3(bounds.max.x-.12,bounds.max.y,bounds.max.z-.12)));
  }
  if (shelter) {
    // The existing umbrella beside the mailbox shelters this spot.
    shelter.x = .82;
    shelter.z = .53;
  }
  let snowTime = 0, route = null, sheltered = false, lastPaw = 0, look = 0;
  let idleTime = 0, stop = 0;
  const patrol = origin && [
    origin,
    origin.clone().set(1.05, origin.y, .68),
    origin.clone().set(.49, origin.y, .62),
    roof && roofEdge.clone().add(new Vector3(0,origin.y-streetHeight(origin.x,origin.z,.16),0)),
    origin.clone().set(.49, origin.y, .62),
    origin.clone().set(-.93, origin.y, .69),
  ].filter(Boolean);
  const catPosition = new Vector3();
  const originalYaw = cat?.rotation.y ?? 0;
  const stepOffset = new Vector3();
  const pawPoint = new Vector3();
  function addPaw(position, side, angle) {
    stepOffset.set(side*.028,0,.035).applyAxisAngle(new Vector3(0,1,0),angle);
    const mark = new Mesh(pawGeometry, new MeshBasicMaterial({
      map:pawMap,transparent:true,opacity:.58,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
    }));
    mark.position.copy(position).add(stepOffset);
    mark.rotation.set(-Math.PI/2,0,-angle);
    mark.userData.noOutline = true;
    world.add(mark);
    footprints.push({mark,age:0,ground:streetHeight(mark.position.x,mark.position.z,.16)});
  }
  function walk(target, heading, accumulation, jump = false) {
    if (!cat || !origin || !shelter) return;
    if (reduced.matches) { cat.position.copy(target); sheltered = target === shelter; return; }
    const from = cat.position.clone();
    route = {from,to:target,heading,time:0,jump,tracks:!jump&&accumulation>.04};
    lastPaw = 0;
    hooks.catSteps(true);
  }
  function updateCat(delta, snow, mode, camera) {
    if (!cat || !snow) return;
    const falling = snow.snowfall > .55;
    const snowDepth = Math.max(0, snow.accumulation - .09) * .061;
    snowTime = falling ? snowTime + delta : 0;
    if (!route && !hooks.catActive()) {
      if (!sheltered && snowTime > 2.4 && snow.accumulation > .105) walk(shelter,Math.PI/2,snow.accumulation);
      else if (sheltered && snow.snowfall < .2 && !look) {
        stop = 0;
        walk(origin,-Math.PI/2,snow.accumulation);
      } else if (!falling && !sheltered && !look && mode === 'home' && !reduced.matches) {
        idleTime += delta;
        if (idleTime > (stop === 0 ? 6 : 3.4)) {
          const next = (stop+1)%patrol.length;
          const target = patrol[next];
          const jump = Math.abs(target.y-cat.position.y)>.8;
          const heading = Math.atan2(target.x-cat.position.x,target.z-cat.position.z)-originalYaw;
          stop = next;
          idleTime = 0;
          walk(target,heading,snow.accumulation,jump);
        }
      }
    }
    const paused = look > 0;
    look = Math.max(0,look-delta);
    if (route && !paused) {
      route.time += delta;
      const distance = Math.min(1, route.time / (route.jump ? .88 : 1.65));
      const progress = soft(distance);
      catPosition.lerpVectors(route.from,route.to,progress);
      catPosition.y += route.jump ? Math.sin(Math.PI*progress)*.53 : snowDepth;
      if (!route.jump) catPosition.y += .009*Math.abs(Math.sin(progress*Math.PI*8));
      cat.position.copy(catPosition);
      const heading = originalYaw + route.heading * Math.sin(Math.PI*progress);
      cat.rotation.y = heading;
      if (route.tracks && progress >= lastPaw * .22 + .11) {
        addPaw(catPosition,lastPaw % 2 ? 1 : -1,heading);
      }
      if (!route.jump && progress >= lastPaw*.22+.11) {
        lastPaw++;
        hooks.stepOnWater(cat.getWorldPosition(pawPoint));
      }
      if (distance === 1) {
        sheltered = route.to === shelter;
        route = null;
        cat.quaternion.copy(orientation);
        hooks.catSteps(false);
      }
    } else if (!hooks.catActive()) {
      if (!route) {
        cat.position.copy(sheltered ? shelter : patrol[stop]);
        if (cat.position.y < roofEdge.y || !roof) cat.position.y += snowDepth;
      }
      if (paused) {
        const attention = Math.sin(Math.PI*(1-look/2.4));
        const viewer = world.worldToLocal(worldPoint.copy(camera.position));
        const gaze = Math.atan2(viewer.x-cat.position.x,viewer.z-cat.position.z);
        cat.rotation.y = originalYaw + Math.atan2(Math.sin(gaze-originalYaw),Math.cos(gaze-originalYaw))*.65*attention;
        catHead?.rotateX(-.16*attention);
      } else {
        cat.quaternion.copy(orientation);
      }
    }
    for (let i=footprints.length-1;i>=0;i--) {
      const entry = footprints[i];
      entry.age += delta;
      entry.mark.position.y = entry.ground + Math.min(.071,.004 + snow.accumulation*.09);
      entry.mark.material.opacity = .67*Math.min(1,snow.accumulation*5)*Math.max(0,1-entry.age/68);
      if (entry.age > 68 || snow.accumulation < .04) {
        world.remove(entry.mark);
        entry.mark.material.dispose();
        footprints.splice(i,1);
      }
    }
  }

  let slip = null, shot = null;
  const projected = new Vector3();
  function screen(position, camera) {
    projected.copy(position).project(camera);
    return {x:(projected.x+1)*innerWidth/2,y:(1-projected.y)*innerHeight/2,z:projected.z};
  }
  receipt.onclick = () => {
    if (!slip || !hooks.openReceived(slip.work)) return;
    slip = null;
    receipt.hidden = true;
  };
  function issueReceipt(work, mouth) {
    slip = {work,mouth,time:0};
    slipTitle.textContent = work.title;
    slipText.textContent = work.desc;
    slipLink.textContent = '查看 ' + work.code + ' 的项目介绍 →';
    receipt.hidden = true;
  }
  function drawReceipt(delta, camera, mode, presentingTape) {
    const show = Boolean(slip && !presentingTape && (mode === 'dispense' || mode === 'showcase'));
    receipt.hidden = !show;
    if (!show) return;
    slip.time += delta;
    const start = screen(slip.mouth,camera);
    const edge = 12, wide = innerWidth >= 740;
    const width = Math.min(212,innerWidth - edge*2);
    const endX = wide ? Math.min(innerWidth-edge-width,innerWidth*.76) : innerWidth-edge-width;
    const endY = wide ? innerHeight*.49 : Math.max(145,innerHeight*.24);
    const arrival = mode === 'showcase' ? soft((slip.time-.25)/.65) : 0;
    const x = Math.max(edge,Math.min(innerWidth-width-edge, start.x-15+(endX-start.x+15)*arrival));
    const y = start.y+(endY-start.y)*arrival;
    receipt.style.left = x+'px';
    receipt.style.top = Math.min(innerHeight-112,Math.max(70,y))+'px';
    const emerging = reduced.matches ? 1 : soft((slip.time-.12)/.92);
    receipt.style.setProperty('--slip-edge', (100-emerging*100)+'%');
    receipt.classList.toggle('receipt-compact',!wide);
    receipt.disabled = mode !== 'showcase';
  }

  function requestPhoto() {
    if (shot || postcard.open || !hooks.canShoot()) return;
    shot = {time:0, returnCamera:hooks.aimPhoto(cat?.getWorldPosition(new Vector3())), capture:false, done:false};
    look = 2.4;
    camButton.disabled = true;
    document.body.classList.add('catalog-photo-taking');
  }
  camButton.onclick = requestPhoto;
  function cancelPhoto(restore = false) {
    if (!shot) return;
    const current = shot;
    shot = null;
    if (restore) current.returnCamera();
    camButton.disabled = false;
    lever.rotation.x = 0;
    printedCard.visible = false;
    document.body.classList.remove('catalog-photo-taking');
  }

  function framePhoto(surface) {
    const canvas = document.createElement('canvas');
    canvas.width=1440; canvas.height=1000;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle='#f2e4cc'; ctx.fillRect(0,0,1440,1000);
    ctx.fillStyle='#243348'; ctx.fillRect(34,34,1372,852);
    const scale = Math.min(1372/surface.width,852/surface.height);
    const width = surface.width*scale, height = surface.height*scale;
    ctx.filter='sepia(.12) saturate(.83) contrast(1.08)';
    ctx.drawImage(surface,34+(1372-width)/2,34+(852-height)/2,width,height);
    ctx.filter='none';
    ctx.fillStyle='#453529';
    ctx.font='600 36px "Microsoft YaHei",sans-serif'; ctx.fillText('猫灯杂货铺',54,943);
    ctx.font='22px Georgia,serif'; ctx.fillText('CATLAMP POSTCARD',282,941);
    ctx.textAlign='right'; ctx.font='22px "Microsoft YaHei",sans-serif';
    ctx.fillText(hooks.weatherLabel(),1384,941);
    return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  }

  return {
    targets: booth,
    requestPhoto,
    issueReceipt,
    clearReceipt() { slip = null; receipt.hidden = true; },
    catLooking() {
      look = 2.4;
      if (route) hooks.catSteps(false);
    },
    catWalking() { return Boolean(route); },
    cancelPhoto,
    reset() {
      cancelPhoto();
      this.clearReceipt();
      if (postcard.open) postcard.close();
      if (route) hooks.catSteps(false);
      route = null; look = 0; snowTime = 0; sheltered = false; idleTime = 0; stop = 0;
      if (cat) { cat.position.copy(origin); cat.quaternion.copy(orientation); }
      for (const {mark} of footprints) { world.remove(mark); mark.material.dispose(); }
      footprints.length = 0;
    },
    tick(delta, camera, mode, snow, presentingTape) {
      if (route && look > 0 && look <= delta) hooks.catSteps(true);
      updateCat(delta,snow,mode,camera);
      drawReceipt(delta,camera,mode,presentingTape);
      const position = screen(frontLens.getWorldPosition(worldPoint),camera);
      const available = !shot && hooks.canShoot();
      readyLight.emissiveIntensity = available ? .8 : 0;
      const show = available && position.z < 1 && position.z > 0 && position.x > 30
        && position.x < innerWidth-30 && position.y > 124 && position.y < innerHeight-38;
      camButton.hidden = !show;
      if (show) {
        camButton.style.left = Math.max(53,Math.min(innerWidth-53,position.x))+'px';
        camButton.style.top = position.y+'px';
      }
      if (shot) {
        shot.time += delta;
        lever.rotation.x = -.78*Math.sin(Math.PI*Math.min(1,shot.time/.48));
        if (shot.time > 1.3 && !shot.done) shot.capture = true;
        printedCard.visible = shot.time > 1.3;
        printedCard.position.z = .093+.047*soft((shot.time-1.3)/.48);
        if (shot.time > 1.95 && shot.blob) {
          const url = URL.createObjectURL(shot.blob);
          cancelPhoto(true);
          image.src=url;
          save.href=url;
          postcard.showModal();
          close.focus();
        }
      }
    },
    afterRender(surface) {
      if (!shot?.capture || shot.done) return;
      const current = shot;
      current.done = true;
      framePhoto(surface).then(blob=>{
        if (shot !== current) return;
        if (blob) current.blob = blob;
        else { cancelPhoto(true); hooks.notify('这张明信片没有拍成，请重试。'); }
      },()=>{
        if (shot === current) { cancelPhoto(true); hooks.notify('这张明信片没有拍成，请重试。'); }
      });
    },
    inspect() { return {sheltered,walking:!!route,stop,jumping:!!route?.jump,cat:cat?.position.toArray(),footprints:footprints.length,looking:look>0,photoStage:shot?.time ?? null}; },
  };
}
