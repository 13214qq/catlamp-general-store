import {G as Group,Z as Mesh,d as Material,az as Cylinder,aA as Ring,ae as DoubleSide} from './assets/three-Bi7HriD7.js';
import {RoundedBoxGeometry} from './rounded-box.js';

export function createHatchLock(parent){
 const brass=new Material({color:'#d3b27a',metalness:.58,roughness:.28,emissive:'#513b18',emissiveIntensity:.14});
 const edge=new Material({color:'#f0d59b',metalness:.7,roughness:.23});
 const steel=new Material({color:'#9aa6ae',metalness:.6,roughness:.31});
 const dark=new Material({color:'#252c35',metalness:.4,roughness:.5});
 const root=new Group();root.name='Solid brass service lock';root.position.set(-.93,.18,-.023);root.rotation.y=Math.PI;parent.add(root);
 const hits=[];
 function mesh(group,geometry,material,x=0,y=0,z=0){
  const object=new Mesh(geometry,material);object.position.set(x,y,z);
  object.castShadow=true;object.receiveShadow=true;object.userData.hit='restockDoor';object.userData.noOutline=true;
  group.add(object);hits.push(object);return object;
 }
 const box=(g,w,h,d,m,x=0,y=0,z=0)=>mesh(g,new RoundedBoxGeometry(w,h,d,2,Math.min(.002,w/4,h/4,d/4)),m,x,y,z);
 const cylinder=(g,r,h,m,z)=>{const o=mesh(g,new Cylinder(r,r,h,40),m,0,0,z);o.rotation.x=Math.PI/2;return o;};
 box(root,.105,.139,.012,dark,0,0,.002);
 box(root,.094,.128,.013,steel,0,0,.011);
 for(const y of [-.049,.049]){
  const screw=new Group();screw.position.y=y;root.add(screw);
  cylinder(screw,.006,.004,edge,.021);box(screw,.007,.0014,.001,dark,0,0,.024);
 }
 cylinder(root,.040,.014,dark,.022);
 cylinder(root,.036,.018,brass,.033);
 const rim=mesh(root,new Ring(.029,.034,48),edge,0,0,.043);rim.material.side=DoubleSide;
 const turn=new Group();turn.name='Rotating cylinder and key';turn.position.z=.044;root.add(turn);
 cylinder(turn,.027,.009,brass,0);
 box(turn,.009,.042,.0025,dark,0,0,.006);
 box(turn,.003,.038,.001,steel,.004,0,.008);
 const key=new Group();key.name='Solid cut service key';key.visible=false;turn.add(key);
 box(key,.013,.028,.112,brass,0,0,.065);
 box(key,.014,.016,.022,edge,0,0,.018);
 for(const [z,h] of [[.035,.010],[.057,.006],[.079,.014]])box(key,.012,h,.009,edge,0,-.016-h/2,z);
 box(key,.004,.0018,.092,dark,.003,.0145,.068);
 box(key,.024,.032,.017,edge,0,0,.126);
 const bow=new Group();bow.position.z=.166;bow.rotation.x=Math.PI/2;key.add(bow);
 const shell=mesh(bow,new Cylinder(.032,.032,.009,48,1,true),brass);shell.material.side=DoubleSide;
 const inner=mesh(bow,new Cylinder(.021,.021,.009,48,1,true),edge);inner.material.side=DoubleSide;
 for(const y of [-.0045,.0045]){
  const face=mesh(bow,new Ring(.021,.032,48),edge,0,y,0);face.rotation.x=Math.PI/2;face.material.side=DoubleSide;
 }
 // Small stamped tag adds a readable silhouette while the key turns.
 box(key,.029,.008,.016,steel,0,0,.205);
 return {key,turn,hits};
}
