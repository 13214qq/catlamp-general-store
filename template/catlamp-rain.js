import {G as Group, B as Box3, Z as Mesh, as as Sphere, K as Material, V as Vector3} from './assets/three-Bi7HriD7.js';

export function createEaveDrips(world) {
  const roof = world.getObjectByName('V2 flat red cabinet roof');
  const group = new Group();
  group.visible = false;
  world.add(group);
  const bounds = roof && new Box3().setFromObject(roof);
  const sources = bounds && [bounds.min.x+.16,bounds.max.x-.11,bounds.max.x-.29].map(x=>
    world.worldToLocal(new Vector3(x,bounds.max.y,bounds.max.z+.06)));
  const geometry = new Sphere(.009,7,5);
  const point = new Vector3();
  const drops = sources?.map(source=>{
    const mesh = new Mesh(geometry,new Material({color:'#bbd8ef',transparent:true,depthWrite:false}));
    mesh.scale.y=2.8;
    mesh.userData.noOutline=true;
    group.add(mesh);
    return {mesh,source,phase:0};
  }) || [];
  let count=0;
  return {
    tick(time, wetness, rainfall, ripple) {
      const runoff=wetness*(1-rainfall);
      group.visible=runoff>.09;
      if (!group.visible) return;
      drops.forEach(({mesh,source,phase},index)=>{
        const cycle=time*(.75-index*.11)+index*.3;
        const age=cycle%1;
        if (phase!==Math.floor(cycle)) {
          if (phase && ripple(world.localToWorld(point.set(source.x,.18,source.z+.12)))) count++;
          drops[index].phase=Math.floor(cycle);
        }
        mesh.visible=age<.78;
        mesh.material.opacity=runoff*.85;
        mesh.position.set(source.x,source.y-(source.y-.18)*(age/.78)**2,source.z+.12*age/.78);
      });
    },
    inspect() { return {dripping:group.visible,impacts:count}; },
  };
}
