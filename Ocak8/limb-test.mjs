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
import assert from 'node:assert/strict'
import {score,duration} from './score.js'
import {timeOf} from './archery.js'
import {profile} from './fit.js'

const V=(...a)=>new T.Vector3(...a)
const kit={shoulder:true,arms:true,chest:true,boots:true,pants:true,belt:true,skirt:true,gloves:true,collar:true,cape:true,helm:false}
const counts={poses:0,shaftVertices:0,armPoints:0}
let legLength=0,calfAxis=0,radialError=0,plantError=0,swing=0,closest=Infinity,worst
// These rings of real lining vertices all sit above the flexible ankle gusset.
// Compare transformed vertices to the ankle-knee line, not to their own rig.
const rings=[3,5,7,9,10].map(i=>Array.from({length:8},(_,k)=>i+16*Math.round(k*30/8))).flat()
for(const sex of [0,1])for(const race of [0,1])for(const weapon of [0,1,2,3]){
 const actor=actors[sex],st={...kit,sex,race,weapon,shield:weapon===1,armor:weapon===0?0:1}
 const {F,cat,width,depth,lowerLeg}=profile(sex,race)
 actor.update(st);set.select(st)
 const base=actor.joints.spine05[0].y
 for(const act of [1,2,3,4,5]){
  const hz=weapon===0&&act===2?120:30
  const len=act===5?duration(weapon):timeOf(st,act),n=Math.ceil(len*hz)
  let last=[]
  for(let i=0;i<=n;i++){
   const t=len*i/n,phase=impactClock(st,5,act,i/n).poseU,link=st.chain=act===5?score(weapon,phase):null
   const p=pose(actor,set,st,t,link?.action??act,link?.u??phase)
   const chest=actor.bones.chest,inv=chest.quaternion.clone().invert()
   const rel=q=>q.clone().sub(chest.position).applyQuaternion(inv).sub(V(0,base,sex?-.008:.008))
   counts.poses++
   for(const [h,f] of p.feet.entries()){
    const side=h?'.L':'.R',J=k=>actor.joints[k+side][0]
    legLength=Math.max(legLength,Math.abs(f.hip.distanceTo(f.knee)-J('upperleg01').distanceTo(J('lowerleg01'))),Math.abs(f.ankle.distanceTo(f.knee)-J('lowerleg01').distanceTo(J('foot'))*lowerLeg))
    const boot=set.find('L1_Greave_'+(h?1:-1))
    const mesh=boot.children.find(o=>o.material?.name==='Greave lining')
    const {position}=mesh.geometry.attributes
    const dir=f.knee.clone().sub(f.ankle).normalize()
    for(const b of mesh.skeleton.bones)b.updateMatrixWorld(true)
    const anchor=cat?.189:.100
    const section=f.knee.distanceTo(f.ankle)/(.50-anchor)
    if(i%3===0||act===2)for(const j of rings){
     const rest=V().fromBufferAttribute(position,j)
     assert(rest.y>.227)
     const world=mesh.applyBoneTransform(j,rest.clone()).sub(f.ankle)
     const axial=world.dot(dir)
     const radius=world.addScaledVector(dir,-axial).length()
     calfAxis=Math.max(calfAxis,Math.abs(axial-(rest.y-anchor)*section))
     radialError=Math.max(radialError,Math.abs(radius-Math.hypot(rest.x,rest.z-.004)*F*(cat?1.075:1)))
     counts.shaftVertices++
    }
    if(!cat){
     const toe=V(0,.0055,.188).applyMatrix4(boot.userData.base.matrixWorld)
     const marker=V(Math.sin(f.angle),0,Math.cos(f.angle)).multiplyScalar(.184*F).add(f.pad)
     plantError=Math.max(plantError,toe.distanceTo(marker))
    }
    if(i)swing=Math.max(swing,dir.angleTo(last[h])*n/len)
    last[h]=dir
    // Sample a swept forearm against a rounded chest envelope in body space.
    // It ends below the neck so drawing to the cheek remains legal.
    const arm=p.arms[h],start=rel(arm.e),end=rel(arm.w)
    for(let j=0;j<=10;j++){
     const x=start.clone().lerp(end,j/10)
     const r=F*(.07-.018*j/10)
     const clearance=Math.hypot(x.x/(.23*width+r),x.z/(.206*depth+r),Math.max(0,.04*F-x.y,x.y-.47*F)/(.09*F+r))
     if(clearance<closest){closest=clearance;worst={sex,race,weapon,act,phase:i/n,side,j}}
     counts.armPoints++
    }
   }
  }
 }
}
console.log({counts,legLength,calfAxis,radialError,plantError,swing,closest,worst})
assert(Math.max(legLength,calfAxis,radialError,plantError)<.0001)
assert(closest>=1,'Ön kol göğüs hacmine girdi')
assert(swing<10,'Kaval kemiği bir karede fazla döndü')
