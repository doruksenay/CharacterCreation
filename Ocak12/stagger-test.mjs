import * as T from 'three'
import {readFileSync} from 'node:fs'
import {creatures} from './beasts.js'
import {impactClock} from './dynamics.js'
import {powerTime} from './overhead.js'
import assert from 'node:assert/strict'
const scene=new T.Scene()
const {goblin}=creatures(scene,new Uint8Array(readFileSync('wild.bin')).buffer,new T.Texture(),new T.Texture())
let mesh
goblin.root.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
const g=mesh.geometry,idx=g.index.array,n=g.attributes.position.count
const v=Array.from({length:n},()=>new T.Vector3())
let maxEdge=0,split=0,highest=0,shift=0,footError=0
for(let i=0;i<n;i++){
 const w=g.attributes.skinWeight
 assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.00001)
}
const st={sex:0,race:0,weapon:0,capture:true,heavy:true}
const hit=impactClock(st,5,1,1).event
const footsteps=mesh.skeleton.bones.slice(-2).map(o=>o.parent)
let last=0
for(let k=0;k<=150;k++){
 const t=hit.at+k/100,imp=impactClock(st,5,1,t/powerTime)
 goblin.update(t,0,imp.body,0,0,0,false,imp,t-hit.at)
 scene.updateMatrixWorld(true)
 const [f,r]=footsteps.map(o=>o.position)
 footError=Math.max(footError,Math.min(f.y,r.y))
 shift=Math.max(shift,-r.z)
 highest=Math.max(highest,r.y,f.y)
 split=Math.max(split,Math.abs(f.z-r.z))
 if(k===150)assert(f.length()+r.length()<.0001)
 for(let i=0;i<n;i++){
  v[i].fromBufferAttribute(g.attributes.position,i)
  mesh.applyBoneTransform(i,v[i])
 }
 for(let j=0;j<idx.length;j+=3)for(let b=0;b<3;b++){
  const d=v[idx[j+b]].distanceTo(v[idx[j+(b+1)%3]])
  if(d>maxEdge){last=k;maxEdge=d}
 }
}
console.log({maxEdge,last,highest,split,shift,footError})
assert(maxEdge<.088)
assert(split>.34&&shift>.44&&highest>.08)
assert(footError<1e-5)
