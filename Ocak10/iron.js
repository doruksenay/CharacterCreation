import * as T from 'three'
import {V,pi,material,mesh,group,tube,orb,panel,batch} from './forge.js'
// Retain the sharpened inner edge used by the contact solver. Build the
// thicker spine, bevel, recessed channels and rivets outside that curve.
export function reforge(root){
 root.traverse(o=>{
  if(o.isMesh&&['Scythe','Keen edge'].includes(o.material.name))o.visible=false
 })
 const head=group(root);head.scale.setScalar(4)
 const silver=material(0xd8e5ef,.84,.22),iron=material(0x536478,.79,.37),black=material(0x22292c,.66,.36),gold=material(0xc08744,.78,.31)
 silver.emissive.setHex(0x60503a);silver.emissiveIntensity=.16
 const edge=new T.CatmullRomCurve3([[0,.796],[-.113,.778],[-.194,.73],[-.255,.68],[-.307,.62],[-.354,.543],[-.395,.43]].map(([x,y])=>V(x,y,0)))
 const back=new T.CatmullRomCurve3([[.003,.901],[-.072,.878],[-.113,.882],[-.216,.833],[-.331,.72],[-.386,.594],[-.395,.43]].map(([x,y])=>V(x,y,0)))
 const at=(u,v,z)=>{
  const p=edge.getPointAt(u).lerp(back.getPointAt(u),v)
  p.z=z*(1-u**3);return p
 }
 for(const s of [-1,1]){
  const rows=[[0,0],[.217,.012],[.32,.011],[.68,.017],[.747,.015],[.945,.02],[1,.012],[1,0]]
  for(let j=1;j<rows.length;j++){
   const [a,z]=rows[j-1],[b,w]=rows[j]
   panel(head,[null,silver,iron,black,gold,iron,silver,black][j],54,2,(u,v)=>at(u,a+(b-a)*v,(z+(w-z)*v)*s),s===-1)
  }
  for(let i=0;i<9;i++){
   const u=.046+.067*i
   const p=at(u,.81,s*.019)
   orb(head,gold,p.x,p.y,p.z,.0044*(1-u*.6))
  }
  tube(head,gold,[[.058,.842,s*.038,.003],[-.022,.851,s*.038,.009],[-.097,.843,s*.024,.007],[-.162,.825,s*.02,.002]],28,7)
  tube(head,iron,[[.014,.675,0,.004],[-.036,.76,s*.026,.019],[-.116,.81,s*.022,.011],[-.206,.838,s*.018,.001]],27,9)
  orb(head,gold,-.012,.81,.05*s,.042,.053,.007)
  orb(head,black,-.012,.81,.056*s,.031,.043,.008)
  const stone=mesh(head,new T.OctahedronGeometry(.023),gold,-.012,.81,s*.065);stone.scale.y=1.52
 }
 batch(head)
}
export function finish(m){
 const steel={'Gunmetal':0x52606a,'Fire blackened iron':0x3e4854,'Burnished ridges':0x8997a1,'Ash steel':0x687989,'Old gold':0xc28c4f,'Stormweave Mantle':0x811e16,'Oxblood wool':0x8a2922,'Mantle':0x38211d}
 if(steel[m.name])m.color.setHex(steel[m.name])
 if(/Tundra/.test(m.name))m.color.multiplyScalar(1.42)
 if(/Gunmetal|Fire blackened|Ash steel/.test(m.name)){m.metalness=.78;m.roughness=.319;m.envMapIntensity=1.39}
 if(/Burnished ridges|Old gold/.test(m.name)){m.roughness=.298;m.envMapIntensity=1.38}
}
