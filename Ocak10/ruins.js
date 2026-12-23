import * as T from 'three'
import {V,group,panel,batch,material,pi} from './forge.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export function ruins(parent){
 const keep=group(parent),stone=material(0x393838,.04,.92)
 let seed=1812
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const pieces=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,1,.058),stone,1000)
 const o=new T.Object3D()
 let n=0
 const rock=(x,y,z,w,h,d,a=0)=>{
  o.position.set(x,y,z);o.rotation.set(.073*(rnd()-.5),.1*(rnd()-.5),a+.024*(rnd()-.5));o.scale.set(w,h,d)
  o.updateMatrix();pieces.setMatrixAt(n,o.matrix)
  pieces.setColorAt(n,new T.Color().setScalar(.55+.71*rnd()))
  n++
 }
 const r=1.41,h=3.86,step=3.69
 for(let col=-4;col<=4;col++){
  const x=(col-.5)*step,z=-9.86+.327*Math.sin(col*2)
  const cap=col===2?5:col===-2?8:13
  for(let i=0;i<cap;i++){
   const w=i===0?1.55:i<3?1.14:i===12?1.26:.847
   rock(x,.3*i+.127,z,w,.305,1.41)
   if(i<11)rock(x,.3*i+.136,z+.834,.38,.309,.381)
  }
  if(col<4)for(let i=0;i<=20;i++){
   if((col===2&&i>3)||(col===1&&i<14)||(col===-3&&i<6)||(col===-2&&i>8))continue
   const a=(i+.5)*Math.PI/21,q=x+step*.5
   rock(q+1.659*Math.cos(a),h+1.659*Math.sin(a),z,.49,.249,1.436,a)
   rock(q+r*Math.cos(a),h+r*Math.sin(a),z+.735,.114,.21,.127,a)
  }
  if(col===0||col===-1||col===3){
   const cloth=material(0x771c14,.024,.884)
   panel(keep,cloth,26,28,(a,b)=>V(x+.76*(a-.5)+b*.124*Math.sin(5*b),3.82-b*(2.51+.086*Math.sin(17*a)+.131*Math.cos(27*a)+.527*Math.sin(a*pi)**8),z+1.2+.099*Math.sin(14*a+4*b)+.13*b*b))
  }
 }
 pieces.count=n;pieces.receiveShadow=true
 batch(keep);keep.add(pieces)
 // Low clumps of wind-bent amber grass leave the central fighting space clear.
 const mats=[material(0x665435,0,.84),material(0x927544,0,.88),material(0x353924,0,.89)]
 const pos=[],rgb=[],id=[]
 for(let j=0;j<260;j++){
  const x=(rnd()-.5)*17,z=-1.35-rnd()*6.35,s=.076+.24*rnd()
  for(let k=0;k<51;k++){
   const px=x+(rnd()-.5)*.74,pz=z+(rnd()-.5)*.59,v=s*(.24+rnd()),w=.004+.011*rnd(),q=.108*rnd()
   const c=mats[k%3].color,b=pos.length/3
   pos.push(px-w,-.01,pz,px+w,-.01,pz,px+q-w*.52,v*.65,pz-.019,px+q+w*.52,v*.65,pz-.019,px+2.3*q,v,pz-.066)
   for(let i=0;i<5;i++)rgb.push(...c.clone().multiplyScalar(.28+.23*i).toArray())
   id.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(id);g.computeVertexNormals()
 const grass=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));keep.add(grass)
 return keep
}
