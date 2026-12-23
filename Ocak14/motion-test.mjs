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
let peak=0,n=0,grip=0,maxErr=0,arch=0,wglove=0,peakBow=0,fore=0,boot=0,fail=[]
const V=(...a)=>new T.Vector3(...a)
for(let w of [1,3,0,2])for(let s of [0,1])for(let r of [0,1])for(let action of [1,2,3,4]){
 let st={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,race:r,sex:s,weapon:w,shield:w===1,armor:1}
 let a=actors[s];a.update(st);set.select(st)
 let prev={},worst=0,key,onset
 const duration=timeOf(st,action),count=Math.ceil(duration*60)
 for(let k=0;k<=count;k++){
  const t=k/60,u=impactClock(st,5,action,k/count).poseU,p=pose(a,set,st,t,action,u);n++
  for(let [i,side] of ['.R','.L'].entries()){
   let b=a.bones['hand'+side],q=b.quaternion
   if(prev[side]){
    const ang=q.angleTo(prev[side])
    if(ang>worst){worst=ang;key=side;onset=u}
   }
   prev[side]=q.clone()
   const x=a.joints['wrist'+side][0].clone().applyQuaternion(q).add(b.position)
   maxErr=Math.max(maxErr,x.distanceTo(set.cuffs[i].position))
   const l=set.find('L1_Greave_'+(i*2-1)),c=l.userData.cap
   const pTop=V(0,.5,.004).multiply(c.scale).applyQuaternion(c.quaternion).add(c.position)
   boot=Math.max(boot,pTop.distanceTo(p.feet[i].knee))
   const o=set.find('A2_Armour'+(i*2-1)),short=i?.33046:.34816
   const ph=V(0,short*4,0).multiply(o.scale).applyQuaternion(o.quaternion).add(o.position)
   fore=Math.max(fore,x.distanceTo(ph))
  }
  if(w===3){
   arch++
   for(const a of set.bow.string){
    const hand=V(0,-.5*a.scale.y,0).applyQuaternion(a.quaternion).add(a.position)
    grip=Math.max(grip,hand.distanceTo(p.archery.seat))
   }
   const q=p.archery.phase
   if(q.elapsed<0)wglove=Math.max(wglove,p.archery.seat.distanceTo(p.grips[0]))
   assert(p.grips[1].distanceTo(set.bow.stave.position)<.00001)
  }
 }
 if(worst>.65)fail.push([w,s,r,action,key,worst.toFixed(2),onset.toFixed(3)])
 if(w===3)peakBow=Math.max(peakBow,worst)
 peak=Math.max(peak,worst)
}
console.log({n,arch,grip,wglove,maxErr,boot,fore,peak,peakBow})
assert(peak<.50&&peakBow<.21&&fail.length===0)
assert(maxErr<.00002&&grip<1e-5&&wglove<1e-5&&boot<1e-5&&fore<.0061)
