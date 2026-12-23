import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin')),set=equip(scene,gltf)
import assert from 'node:assert/strict'
import {powerTime} from './overhead.js'
import {impactClock} from './dynamics.js'
const standard={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:true,weapon:0,capture:true,heavy:true,shield:false,armor:0}

// All comparisons use the same breathing phase, equipment, and strike clock.
// The head checks are conservative line-distance checks, not mesh collisions.
const lineGap=(a,b,v)=>new T.Line3(a,b).closestPointToPoint(v,true,new T.Vector3()).distanceTo(v)
const cm=x=>+(100*x).toFixed(1)
const rows=[]
for(const sex of [0,1])for(const race of [0,1]){
 const actor=actors[sex],st={...standard,sex,race,helm:false,armor:race}
 actor.update(st);set.select(st)
 const sample=(u,pull)=>pose(actor,set,{...st,pull},u*powerTime,1,u)
 const impact=impactClock(st,5,1,1).event
 assert(impact.surface&&impact.zone===0)
 const reference=sample(impact.at/powerTime,0)
 let lastDepth=Infinity
 for(const pull of [0,.5,1]){
  const contact=sample(impact.at/powerTime,pull)
  assert(reference.trail.tip.distanceTo(contact.trail.tip)<1e-7)
  const peak=sample(.304,pull)
  const zs=peak.grips.map(g=>g.z-peak.head.z)
  assert(zs[0]<lastDepth);lastDepth=zs[0]
  if(pull===1){
   assert(zs[0]<-.04&&zs[1]<-.31,'Both hands must go behind the head')
   assert(peak.grips.every(g=>g.y>peak.head.y+.23),'Grip clears the crown')
   assert(peak.trail.base.z<peak.head.z-.59,'Shaft extends back')
  }
  let wristRate=0,plateRate=0,armGap=1,shaftGap=1,error=0,last,plates=[]
  for(let j=170;j<=390;j++){
   const u=j/1000,p=sample(u,pull)
   const skull=p.head.clone().add(new T.Vector3(0,.086,race?.02:0))
   const axis=p.grips[1].clone().sub(p.grips[0]).normalize()
   const butt=p.center.clone().addScaledVector(axis,-.53)
   shaftGap=Math.min(shaftGap,lineGap(butt,p.trail.base,skull))
   assert(Math.abs(p.grips[0].distanceTo(p.grips[1])-.45)<1e-6)
   for(const [i,r] of p.arms.entries()){
    const joint=k=>actor.joints[k+(i?'.L':'.R')][0]
    error=Math.max(error,Math.abs(r.e.distanceTo(r.w)-joint('lowerarm01').distanceTo(joint('wrist'))),
     Math.abs(r.e.distanceTo(r.a)-joint('upperarm01').distanceTo(joint('lowerarm01'))))
    armGap=Math.min(armGap,lineGap(r.a,r.e,skull),lineGap(r.e,r.w,skull))
    const plate=set.find((st.armor?'M05':'K3')+'_Mantle_'+(i?1:-1)).quaternion
    if(last){
     plateRate=Math.max(plateRate,plate.angleTo(plates[i]))
     wristRate=Math.max(wristRate,r.palmQ.angleTo(last.arms[i].palmQ))
    }
    plates[i]=plate.clone()
   }
   last=p
  }
  assert(armGap>.205&&shaftGap>.215)
  assert(error<.00001&&wristRate<.08&&plateRate<.158)
  rows.push({sex,race,pull,rightZcm:cm(zs[0]),leftZcm:cm(zs[1]),armGapCm:cm(armGap),shaftGapCm:cm(shaftGap),at:impact.at})
 }
}
console.table(rows)
