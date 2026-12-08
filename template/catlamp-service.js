import {
  G as Group, Z as Mesh, d as Material, az as Cylinder, V as Vector3,
  l as PointLight, K as UnlitMaterial, ai as CanvasTexture, aj as Plane, c as SRGB,
} from './assets/three-Bi7HriD7.js';
import {RoundedBoxGeometry} from './rounded-box.js';

export function buildServiceMechanism(world) {
  const housing = new Group();
  housing.position.set(-.28,1.26,-.256);
  housing.visible = false;
  world.add(housing);
  const steel = new Material({color:'#8b9ba1',metalness:.53,roughness:.42});
  const brass = new Material({color:'#ba8750',metalness:.48,roughness:.34});
  const dark = new Material({color:'#222b32',metalness:.19,roughness:.67});
  const liner = new Material({color:'#3d4646',metalness:.32,roughness:.61});
  const rubber = new Material({color:'#202321',roughness:.86});
  const sampleMaterial = new Material({color:'#af4939',roughness:.63});
  function part(geometry, material, parent, x, y, z) {
    const mesh = new Mesh(geometry,material);
    mesh.position.set(x,y,z);
    mesh.userData.noOutline = true;
    parent.add(mesh);
    return mesh;
  }
  function box(parent, material, width,height,depth,x,y,z) {
    return part(new RoundedBoxGeometry(width,height,depth,2,Math.min(width,height,depth)*.22),material,parent,x,y,z);
  }
  function axle(parent, material, radius, depth, x,y,z, segments=20) {
    const mesh=part(new Cylinder(radius,radius,depth,segments),material,parent,x,y,z);
    mesh.rotation.x=Math.PI/2;
    return mesh;
  }
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width=512;
  labelCanvas.height=100;
  const ink=labelCanvas.getContext('2d');
  ink.fillStyle='#beb29e';
  ink.fillRect(0,0,512,100);
  ink.strokeStyle='#544f43';
  ink.lineWidth=2;
  ink.strokeRect(8,8,496,84);
  ink.fillStyle='#272823';
  ink.font='bold 33px monospace';
  ink.fillText('CATLAMP  /  SERVICE',32,49);
  ink.font='18px monospace';
  ink.fillText('MANUAL DRIVE     •     05 TRAYS',32,75);
  const labelMap = new CanvasTexture(labelCanvas);
  labelMap.colorSpace=SRGB;
  const label=part(new Plane(.42,.082),new UnlitMaterial({map:labelMap}),housing,-.016,.595,-.045);
  label.rotation.y=Math.PI;
  const workLight = new PointLight('#ffd6a3',1.85,1.55,2);
  workLight.position.set(.05,.61,-.38);
  housing.add(workLight);
  box(housing,dark,.57,.027,.07,0,.682,-.066);
  box(housing,new UnlitMaterial({color:'#f0dcb0'}),.52,.009,.015,0,.666,-.096);
  for(const x of [-.489,.489]) {
    box(housing,liner,.043,1.30,.075,x,.012,-.043);
    for(const y of [-.57,-.31,-.04,.25,.51,.63]) {
      axle(housing,steel,.009,.008,x,y,-.085,6);
      box(housing,dark,.010,.002,.002,x,y,-.090);
    }
  }
  for (let row=0; row<5; row++) {
    const y = -.48+row*.218;
    box(housing,dark,.92,.137,.022,0,y,.005);
    box(housing,liner,.92,.025,.107,0,y-.071,-.054);
    box(housing,steel,.92,.024,.020,0,y-.064,-.115);
    for (const x of [-.37,-.185,0,.185,.37]) {
      box(housing,steel,.014,.047,.091,x,y-.042,-.057);
      axle(housing,dark,.0085,.003,x,y-.064,-.126,6);
    }
    for(const x of [-.455,.455]) box(housing,steel,.025,.081,.083,x,y-.027,-.059);
  }
  box(housing,steel,.018,.44,.018,.408,-.172,-.14);
  const gearAxis = new Group();
  gearAxis.position.set(.14,-.23,-.141);
  housing.add(gearAxis);
  function gear(parent, material, radius, thickness, teeth) {
    axle(parent,material,radius,thickness,0,0,0,32);
    for(let index=0;index<teeth;index++){
      const angle=index*Math.PI*2/teeth;
      const tooth=box(parent,material,radius*.23,radius*.27,thickness,
        Math.sin(angle)*radius,Math.cos(angle)*radius,0);
      tooth.rotation.z=-angle;
    }
    axle(parent,steel,radius*.25,thickness+.008,0,0,-.006,8);
  }
  gear(gearAxis,steel,.058,.020,16);
  const crank = new Group();
  crank.position.set(.32,-.27,-.142);
  housing.add(crank);
  gear(crank,brass,.093,.022,24);
  axle(crank,dark,.072,.009,0,0,-.016,32);
  box(crank,brass,.026,.093,.016,0,.026,-.027);
  axle(crank,steel,.020,.056,0,.067,-.049,14);
  axle(crank,rubber,.023,.034,0,.067,-.075,14);
  const link=box(housing,brass,.018,.22,.018,.095,-.12,-.169);
  const carrier=new Group();
  housing.add(carrier);
  box(carrier,liner,.24,.023,.105,-.043,-.089,0);
  box(carrier,brass,.17,.024,.018,-.075,-.074,-.057);
  axle(carrier,steel,.012,.167,-.17,-.071,.026);
  axle(housing,dark,.025,.032,-.17,-.071,-.087);
  const sample=new Group();
  housing.add(sample);
  box(sample,sampleMaterial,.135,.083,.080,0,0,0);
  box(sample,brass,.028,.085,.082,.036,0,0);
  const guide=box(housing,steel,.19,.019,.124,-.17,-.49,-.125);
  guide.rotation.x=-.20;
  const indicator=new Material({color:'#2c5a4d',emissive:'#8cffc1',emissiveIntensity:0});
  part(new Cylinder(.019,.019,.011,12),indicator,housing,.36,.52,-.022).rotation.x=Math.PI/2;
  const point=new Vector3();
  let progress=1, cycles=0;
  function pose() {
    crank.rotation.z=-2*Math.PI*progress;
    gearAxis.rotation.z=3*Math.PI*progress;
    const stroke=(1-Math.cos(progress*2*Math.PI))/2;
    carrier.position.z=-.072-.084*stroke;
    link.rotation.z=-.44+.55*stroke;
    const drop=Math.max(0,(progress-.50)/.35);
    sample.visible=progress<=.85||progress===1;
    sample.position.set(-.17,-.035-.425*Math.min(1,drop**2),
      -.077-.115*(drop>0?1:stroke)-.018*Math.min(1,drop));
    sample.rotation.x=-1.25*Math.min(1,drop);
    if(progress===1){
      sample.position.set(-.17,-.035,-.077);
      sample.rotation.x=0;
    }
    indicator.emissiveIntensity=progress===1 ? .4 : 1.8;
  }
  pose();
  return {
    get open() { return housing.visible; },
    project(camera) {
      crank.getWorldPosition(point).project(camera);
      return {x:(point.x+1)*innerWidth/2,y:(1-point.y)*innerHeight/2,z:point.z};
    },
    setOpen(open) {
      housing.visible=open;
      if (!open) { progress=1; pose(); indicator.emissiveIntensity=0; }
    },
    turn() {
      if (!housing.visible || progress<1) return false;
      progress=0;
      return true;
    },
    tick(delta) {
      if (!housing.visible || progress>=1) return false;
      progress=Math.min(1,progress+delta/2.05);
      pose();
      if (progress===1) { cycles++; return true; }
      return false;
    },
    inspect() { return {open:housing.visible,progress,cycles}; },
  };
}
