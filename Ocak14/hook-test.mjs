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
import {profile} from './fit.js'
import {impactClock} from './dynamics.js'
import {timeOf} from './archery.js'
import {pulse,haulCues} from './sound.js'

const standard={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:true,weapon:0,capture:true,heavy:true,shield:false,armor:0}
import {creatures} from './beasts.js'
import {hookTime,catchAt,releaseAt} from './hook.js'
const {goblin:g}=creatures(scene,await file('wild.bin'),new T.Texture(),new T.Texture())
const hero=new T.Object3D()
hero.position.set(-.647,0,.227);hero.rotation.y=1.727
g.root.position.set(.792,0,.041);g.root.rotation.y=-1.388
let mesh
g.root.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
const steps=mesh.skeleton.bones.slice(-2).map(o=>o.parent)
const results=[]
const cue=impactClock(standard,5,6,catchAt).event
assert(cue?.haul&&cue.speed>12&&cue.hold>=.06)
assert(!impactClock(standard,5,6,catchAt-.001).event)
assert(!impactClock(standard,0,6,catchAt).event)
for(const pcm of [pulse(cue),pulse(cue,true),...haulCues().map(x=>x[1])]){
 assert(pcm.every(x=>Math.abs(x)<1)&&pcm.some(x=>x>.08))
}
for(const sex of [0,1])for(const race of [0,1]){
 const st={...standard,sex,race,scan:true,helm:false},actor=actors[sex]
 actor.update(st);set.select(st)
 const {lowerLeg}=profile(sex,race)
 let last,lastArms,previous,first,speed=0,drift=0,drag=0,err=0,front,rate=0,angle=0,shift=0,close=2
 const sample=u=>pose(actor,set,st,hookTime*u,6,u)
 assert.equal(timeOf(st,6),hookTime)
 for(let i=0;i<=1000;i++){
  const u=i/1000,p=sample(u),tip=hero.localToWorld(p.trail.tip.clone())
  g.update(u*hookTime,0,0)
  const latch=g.haul(u,tip)
  const f=p.feet[1].pad
  if(u>=catchAt&&u<=releaseAt){
   first??=latch.clone()
   drag=first.x-latch.x
   drift=Math.max(drift,latch.distanceTo(tip))
  }
  if(u>.309&&u<.535){
   front??=f.clone()
   err=Math.max(err,front.distanceTo(f))
  }
  if(last&&u>.31&&u<=catchAt)speed=Math.max(speed,tip.distanceTo(last)*1000/hookTime)
  if(previous){
   const delta=latch.distanceTo(previous)
   if(delta>rate){rate=delta;shift=u}
  }
  err=Math.max(err,Math.min(...steps.map(o=>o.position.y)),Math.min(...p.feet.map(f=>f.pad.y-.001)),Math.abs(p.grips[0].distanceTo(p.grips[1])-.45))
  for(const [k,r] of p.arms.entries()){
   const joint=id=>actor.joints[id+(k?'.L':'.R')][0],leg=p.feet[k]
   err=Math.max(err,Math.abs(r.e.distanceTo(r.a)-joint('upperarm01').distanceTo(joint('lowerarm01'))),
    Math.abs(r.e.distanceTo(r.w)-joint('lowerarm01').distanceTo(joint('wrist'))),
    Math.abs(leg.hip.distanceTo(leg.knee)-joint('upperleg01').distanceTo(joint('lowerleg01'))),
    Math.abs(leg.knee.distanceTo(leg.ankle)-joint('lowerleg01').distanceTo(joint('foot'))*lowerLeg))
   if(last)angle=Math.max(angle,r.palmQ.angleTo(lastArms[k].palmQ))
   const bone=j=>mesh.skeleton.bones[j+k].parent
   const s=k?1:-1
   const world=(i,x,y,z)=>bone(i).localToWorld(new T.Vector3(s*x,y,z))
   // Bone transforms must put each end of the knee/ankle at one point.
   err=Math.max(err,world(6,.231,.329,.122).distanceTo(world(8,.231,.329,.122)),
                  world(8,.294,.119,.026).distanceTo(world(10,.294,.119,.026)))
  }
  close=Math.min(close,g.head.getWorldPosition(new T.Vector3()).distanceTo(hero.localToWorld(p.head.clone())))
  last=tip;lastArms=p.arms;previous=latch
 }
 results.push({sex,race,speed,drift,drag,err,rate,shift,angle,close})
}
console.table(results)
for(const {speed,drag,drift,err,rate,angle,close} of results){
 assert(speed>13&&drag>.43&&drag<.59,'The edge must catch at speed and pull, not push')
 assert(drift<.0001&&err<.0001,'Pinned point, two-hand spacing, support and bone lengths')
 assert(angle<.12&&rate<.014&&close>.39,'Unexpected pop or head collision')
}
