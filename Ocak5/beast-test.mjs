import * as T from 'three'
import {readFileSync} from 'node:fs'
import {creatures} from './beasts.js'
let p=new T.Scene()
const c=creatures(p,new Uint8Array(readFileSync('wild.bin')).buffer,new T.Texture(),new T.Texture())
import {attackPose} from './score.js'
import assert from 'node:assert/strict'
let mesh
c.goblin.root.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
const g=mesh.geometry,idx=g.index.array,n=g.attributes.position.count
const v=Array.from({length:n},()=>new T.Vector3())
let maxEdge=0,worstGrowth=0,when=0,samples=0
for(let k=0;k<=192;k++){
 const t=k/60
 const [wind,hit,follow]=attackPose(t,[.726,1.216,1.982,2.595])
 c.goblin.update(t,hit,.87*Math.exp(-(((t-2.714)/.094)**2)),wind,follow)
 c.dragon.update(t,Math.sin(Math.PI*k/192),.024,true,.5*Math.sin(t*5))
 p.updateMatrixWorld(true)
 for(let i=0;i<n;i++){
  v[i].fromBufferAttribute(g.attributes.position,i)
  mesh.applyBoneTransform(i,v[i])
 }
 for(let j=0;j<idx.length;j+=3)for(let b=0;b<3;b++){
  const x=idx[j+b],y=idx[j+(b+1)%3]
  const d=v[x].distanceTo(v[y])
  if(d>maxEdge){when=t;maxEdge=d}
  assert(Number.isFinite(d))
 }
 samples++
}
console.log({samples,maxEdge,when})
assert(maxEdge<.088,'Goblin derisinde gerilme var')
