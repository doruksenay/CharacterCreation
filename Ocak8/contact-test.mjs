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
import {score} from './score.js'
const V=(...a)=>new T.Vector3(...a)
const degrees=x=>x*180/Math.PI
const peaks={sword:0,shield:0,bow:0,draw:0}
let clearance=Infinity,wrists=0,maxLegError=0,hairCases=0,armLengthError=0,shieldOffset=0,minBoard=Infinity
for(const [sex,actor] of actors.entries())for(const race of [0,1]){
 const st={sex,race,boots:true,armor:1,chest:true,arms:true,shoulder:true,gloves:true,shield:true,weapon:1,collar:true,skirt:true,belt:true,pants:true,cape:true}
 for(const helm of [false,true])for(const hair of [0,1]){
  const style={...st,helm,hair};actor.update(style)
  assert.equal(+actor.mesh.alt.visible + +actor.mesh.hair.visible,helm||race?0:1)
  if(!helm&&!race)assert.equal(actor.mesh.alt.visible,!!hair)
  hairCases++
 }
 for(const weapon of [1,3]){
  Object.assign(st,{weapon,shield:weapon===1})
  set.select(st);actor.update(st)
  if(weapon===3){
   assert(actor.mesh.mitten0.visible&&set.find('G2').visible)
   assert(!set.find('G1').visible)
  }
  for(const k of [0,1,2,3,4,5]){
   const count=k===0?1:k===5?240:96
   for(let i=0;i<=count;i++){
    const phase=i/count
    const f=st.chain=k===5?score(weapon,phase):null
    const p=pose(actor,set,st,phase*3.1,f?.action??k,f?.u??phase)
    for(let [side,arm] of p.arms.entries()){
     const suffix=side?'.L':'.R',j=key=>actor.joints[key+suffix][0]
     const {a,e,w,handle,palmQ}=arm
     const axis=V(0,0,1).applyQuaternion(palmQ)
     const kind=weapon===3?(side?'bow':'draw'):(side?'shield':'sword')
     peaks[kind]=Math.max(peaks[kind],degrees(axis.angleTo(w.clone().sub(e))))
     armLengthError=Math.max(armLengthError,Math.abs(e.distanceTo(a)-j('upperarm01').distanceTo(j('lowerarm01'))),Math.abs(e.distanceTo(w)-j('lowerarm01').distanceTo(j('wrist'))))
     const {pad,ankle,pitch}=p.feet[side],rise=race?.198*(sex?.91:1):j('foot').y+.018
     maxLegError=Math.max(maxLegError,Math.abs(ankle.y-pad.y-rise*Math.cos(pitch)-.184*(sex?.91:1)*Math.sin(pitch)))
     if(kind==='shield'){
      shieldOffset=Math.max(shieldOffset,handle.distanceTo(set.shield.position))
      minBoard=Math.min(minBoard,V(0,0,1).applyQuaternion(set.shield.quaternion).dot(w.clone().sub(e).normalize()))
     }
     if(kind==='draw'&&k===0){
      // The old drawing elbow sat inside the chest. Compare in the torso frame.
      const b=actor.bones.chest
      const local=e.clone().sub(b.position).applyQuaternion(b.quaternion.clone().invert())
      clearance=Math.min(clearance,-local.x)
     }
     wrists++
    }
   }
  }
 }
}
console.log({wrists,hairCases,peaks,clearance,armLengthError,maxLegError,shieldOffset,minBoard})
assert(peaks.sword<52&&peaks.shield<25&&peaks.draw<18&&peaks.bow<42)
assert(clearance>.22&&minBoard>.88&&maxLegError<.001)
assert(armLengthError<.001&&shieldOffset<1e-5)
