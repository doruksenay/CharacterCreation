// Shared loft and mesh utilities. Each rigid part is batched by material.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos}=Math
export const material=(color,metalness=.1,roughness=.64)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
export function group(parent,x=0,y=0,z=0){
 const a=new T.Group();parent?.add(a);a.position.set(x,y,z);return a
}
export function mesh(o,g,m,x=0,y=0,z=0){
 const a=new T.Mesh(g,m);o.add(a);a.castShadow=a.receiveShadow=true;a.position.set(x,y,z);return a
}
export function orb(o,m,x,y,z,a,b=a,c=a){
 return mesh(o,new T.SphereGeometry(1,18,12).scale(a,b,c),m,x,y,z)
}
export function panel(o,m,n,h,f,flip=false){
 let p=[],ix=[]
 for(let i=0;i<=n;i++)for(let j=0;j<=h;j++){
  const k=p.length/3;p.push(...f(i/n,j/h).toArray())
  if(i&&j){let a=k-h-2,b=k-1,c=k-h-1
   if(flip)ix.push(a,c,b,b,c,k);else ix.push(a,b,c,b,k,c)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals()
 return mesh(o,g,m)
}
// Control points [x,y,z,radius]. Sweep a tapered cross-section on a parallel-transport frame.
export function tube(o,m,path,n=14,w=9,groove=0,flat=1){
 const curve=new T.CatmullRomCurve3(path.map(p=>V(...p)))
 const f=curve.computeFrenetFrames(n,false),pts=curve.getSpacedPoints(n)
 return panel(o,m,n,w,(t,u)=>{
  const k=Math.round(t*n),a=u*pi*2,ix=t*(path.length-1),j=Math.min(path.length-2,Math.floor(ix))
  const r=T.MathUtils.lerp(path[j][3],path[j+1][3],ix-j)*(1+groove*(cos(a*7+t*2)*.51+sin(t*57)*.5))
  return pts[k].clone().addScaledVector(f.normals[k],cos(a)*r).addScaledVector(f.binormals[k],sin(a)*r*flat)
 },true)
}
export function batch(o){
 const groups=new Map()
 for(const a of o.children.slice()){
  if(!a.isMesh||a.isSkinnedMesh||a.geometry.attributes.color||a.geometry.attributes.oc)continue
  a.updateMatrix();const g=a.geometry
  g.applyMatrix4(a.matrix);g.deleteAttribute('uv')
  if(!groups.has(a.material))groups.set(a.material,[])
  groups.get(a.material).push(g.index?g:g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i)))
  o.remove(a)
 }
 for(let [m,gs] of groups)mesh(o,mergeGeometries(gs),m)
}
