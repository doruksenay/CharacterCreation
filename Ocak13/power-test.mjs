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
import {powerTime} from './overhead.js'
import {impactClock} from './dynamics.js'
import {timeOf} from './archery.js'
import {pulse,stepSound} from './sound.js'

const standard={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:true,weapon:0,capture:true,heavy:true,shield:false,armor:0}
const result=[]
for(const sex of [0,1])for(const race of [0,1]) {
 const st={...standard,sex,race},a=actors[sex]
 a.update(st);set.select(st)
 const {lowerLeg}=profile(sex,race)
 const time=t=>impactClock(st,5,1,t/powerTime)
 assert.equal(timeOf(st,1),powerTime)
 const end=time(powerTime)
 assert.equal(end.row.length,1)
 const event=end.event
 assert(event.surface&&event.dir[1]<-.9&&event.heavy)
 assert(!time(event.at-.001).event)
 assert(time(event.at+.001).event)
 assert.equal(impactClock(st,0,1,1).event,null)
 assert.equal(impactClock({...st,heavy:false},5,1,1).row.length,3)
 for(const sound of [pulse(event),pulse(event,true),stepSound()])assert(sound.every(x=>Math.abs(x)<1)&&sound.some(x=>x>.1))
 let high=0,low=10,hand=0,leg=0,lost=0,pin=0,front,old=-1,tipSpeed=0,last
 for(let i=0;i<=568;i++) {
  const t=i/568*powerTime,u=time(t).poseU,p=pose(a,set,st,t,1,u)
  assert(u>=old-1e-10)
  old=u
  const tip=p.trail.tip
  if(u>.25&&u<.35){
   high=Math.max(high,tip.y)
   hand=Math.max(hand,Math.min(...p.grips.map(g=>g.y-p.head.y)))
  }
  if(u>.44&&u<.6)low=Math.min(low,tip.y)
  if(t>event.at-.06&&t<event.at)tipSpeed=Math.max(tipSpeed,(last.y-tip.y)*568/powerTime)
  last=tip.clone()
  if(u>.35&&u<.72){
   const pt=p.feet[1].pad
   front??=pt.clone()
   pin=Math.max(pin,pt.distanceTo(front),Math.abs(pt.y-.001))
  }
  lost=Math.max(lost,Math.min(...p.feet.map(f=>f.pad.y-.001)))
  for(const [h,f] of p.feet.entries()){
   const J=k=>a.joints[k+(h?'.L':'.R')][0]
   leg=Math.max(leg,Math.abs(f.hip.distanceTo(f.knee)-J('upperleg01').distanceTo(J('lowerleg01'))),Math.abs(f.ankle.distanceTo(f.knee)-J('lowerleg01').distanceTo(J('foot'))*lowerLeg))
  }
 }
 const line={sex,race,high,low,hand,leg,lost,pin,tipSpeed}
 result.push(line)
}
console.table(result)
for(const r of result){
 assert(r.high>2.12&&r.low<.55&&r.hand>.07)
 assert(r.leg<.0001&&r.lost<.0001&&r.pin<.0001)
 assert(r.tipSpeed>10)
}
