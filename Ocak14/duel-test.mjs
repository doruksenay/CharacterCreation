import {impactClock} from './dynamics.js'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin')),set=equip(scene,gltf)
import {timeOf} from './archery.js'
import assert from 'node:assert/strict'
import {duration,score} from './score.js'
let peak=0,sampleCount=0,maxGrip=0,worst='',ground=2,footSpeed=0,collisions=0
for(let weapon of [1,0,2,3])for(let sex of [0,1])for(let race of [0,1]){
 let st={heavy:true,chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,race,sex,weapon,shield:weapon===1,armor:1}
 let a=actors[sex];a.update(st);set.select(st)
 let prev={},top=0,at,hand,contacts=0
 const n=Math.ceil(duration(weapon)*60)
 for(let k=0;k<=n;k++){
  const t=k/n*duration(weapon),f=st.chain=score(weapon,impactClock(st,5,5,k/n).poseU),p=pose(a,set,st,t,f.action,f.u)
  sampleCount++
  for(let [i,side] of ['.R','.L'].entries()){
   let b=a.bones['hand'+side],q=b.quaternion
   if(prev[side]){
    const ang=q.angleTo(prev[side])
    if(ang>top){top=ang;at=t;hand=side}
    const toe=p.feet[i].pad
    if(toe.y<.00100001&&prev[i].y<.00100001)footSpeed=Math.max(footSpeed,toe.distanceTo(prev[i]))
   }
   prev[side]=q.clone();prev[i]=p.feet[i].pad.clone()
   const x=a.joints['wrist'+side][0].clone().applyQuaternion(q).add(b.position)
   maxGrip=Math.max(maxGrip,x.distanceTo(set.cuffs[i].position))
  }
  if(weapon<2){
   ground=Math.min(ground,p.trail.tip.y)
   const shaft=set.find(weapon===0?'W2':'W1')
   for(const [i,v] of (weapon===0?[-.225,.225]:[0]).entries()){
    const grip=shaft.localToWorld(new T.Vector3(0,v*4,0))
    maxGrip=Math.max(maxGrip,grip.distanceTo(set.find('G'+(i+1)).position))
   }
   if(weapon===1)for(let j=-3;j<18;j++){
    const q=set.find('D1').worldToLocal(shaft.localToWorld(new T.Vector3(0,j*.192,0)))
    if(Math.hypot(q.x,q.y)<.292&&q.z>.079&&q.z<.186){contacts++;break}
   }
  }
 }
 if(top>peak){peak=top;worst=[weapon,sex,race,at,hand]}
 if(top>.5||contacts)console.log({weapon,sex,race,top,at,hand,contacts})
 collisions+=contacts
}
console.log({sampleCount,peak,worst,maxGrip,ground,footSpeed,collisions})
assert(maxGrip<.00001&&ground>0&&peak<.5&&collisions===0)
