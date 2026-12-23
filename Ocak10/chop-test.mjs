import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin')),set=equip(scene,gltf)
const V=(...a)=>new T.Vector3(...a)
const st={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,race:0,sex:0,weapon:0,shield:false,armor:0}
import assert from 'node:assert/strict'
import {impactClock} from './dynamics.js'
import {timeOf} from './archery.js'
import {score,duration} from './score.js'
import tracks from './tracks.json' with {type:'json'}
import {contactKey} from './contact.js'
const results=[]
for(const [sex,a] of actors.entries())for(const race of [0,1])for(const act of [1,4,5]){
 Object.assign(st,{sex,race,classic:false})
 a.update(st);set.select(st)
 const len=act===5?duration(0):timeOf(st,act),row=tracks[contactKey(st,act)]
 const W=set.find('W2')
 for(const e of row){
  if(e.act===1?e.j===1:e.j===0)continue
  let apex=-Infinity,high=0,low=Infinity,top=0,hand=0,other=0,maxHead=0
  for(let k=-55;k<=41;k++){
   const t=e.at+k/120,phase=impactClock(st,5,act,t/len).poseU
   const link=st.chain=act===5?score(0,phase):null
   const p=pose(a,set,st,t,link?.action??act,link?.u??phase)
   const y=(x,z)=>V(x,z,0).applyQuaternion(W.quaternion).add(p.center).y
   const tip=y(-.395,.43)
   if(k<0){
    top=Math.max(top,y(0,.95),y(.22,.862))
    if(tip>high){high=tip;apex=k;hand=p.grips[1].y;other=p.grips[0].y;maxHead=p.head.y}
   }else low=Math.min(low,tip)
   assert(Math.abs(p.grips[0].distanceTo(p.grips[1])-.45)<1e-5)
  }
  const o={sex,race,act,cut:e.j,ms:Math.round(-1000*apex/120),...Object.fromEntries(Object.entries({high,low,travel:high-low,top,hand,other,maxHead,down:-e.dir[1]}).map(([k,v])=>[k,+v.toFixed(3)]))}
  results.push(o)
 }
}
console.table(results)
for(const o of results){
 assert(o.high-o.maxHead>.35,'Hook must clear the head')
 assert(o.hand-o.maxHead>.18,'Leading grip must rise above head')
 assert(o.travel>1.28,'Follow through below the belt')
 assert(o.down>.45,'Hit must be descending')
}
