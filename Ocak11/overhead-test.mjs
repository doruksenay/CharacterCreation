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
const fmt=p=>p.toArray().map(x=>Math.round(1000*x)).join(',')
const st={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,race:0,sex:0,weapon:0,capture:true,heavy:true,shield:false,armor:0}
let a=actors[0];a.update(st);set.select(st)
import assert from 'node:assert/strict'
import {profile} from './fit.js'
import {score} from './score.js'
import {impactClock} from './dynamics.js'
const world=v=>v.clone().applyAxisAngle(V(0,1,0),1.727).add(V(-.647,0,.227))
let peak=0,where,fore=3,loc,body=3,bl,face=3,fl
for(const sex of [0,1])for(const race of [0,1])for(const act of [1,2,3,4,5]){
 Object.assign(st,{sex,race});a=actors[sex];a.update(st);set.select(st)
 const {F,width,depth}=profile(sex,race),base=a.joints.spine05[0].y
 const len=act===1?2.36:act===5?6.56:act===2?2.14:act===3?1.32:2.08,n=Math.ceil(len*120),prev=[]
 let occ=0,fr=2,bd=2,fs=2
 for(let i=0;i<=n;i++){
  let u=i/n,t=len*u
  u=impactClock(st,5,act,u).poseU
  const link=st.chain=act===5?score(0,u):null,p=pose(a,set,st,t,link?.action??act,link?.u??u),m=set.find('W2')
  assert(Math.abs(p.grips[0].distanceTo(p.grips[1])-.45)<.0001)
  const chest=a.bones.chest,inv=chest.quaternion.clone().invert()
  const rel=q=>q.clone().sub(chest.position).applyQuaternion(inv).sub(V(0,base,sex?-.008:.008))
  for(let [h,arm] of p.arms.entries()){
   const q=a.bones['hand'+(h?'.L':'.R')].quaternion
   if(prev[h]){
    const d=q.angleTo(prev[h]);occ=Math.max(occ,d)
    if(d>peak){peak=d;where=[sex,race,act,h,+u.toFixed(3)]}
   }
   prev[h]=q.clone()
   const start=rel(arm.e),end=rel(arm.w)
   for(let j=0;j<=10;j++){
    const x=start.clone().lerp(end,j/10)
    const r=F*(.07-.018*j/10)
    const c=Math.hypot(x.x/(.23*width+r),x.z/(.206*depth+r),Math.max(0,.04*F-x.y,x.y-.47*F)/(.09*F+r))
    fr=Math.min(fr,c)
    if(c<fore){fore=c;loc=[sex,race,act,h,+u.toFixed(3),j]}
   }
  }
  for(let j=-84;j<=86;j+=2){
   const v=V(0,j/100,0).applyQuaternion(m.quaternion).add(p.center),x=rel(v)
   const c=Math.hypot(x.x/(.23*width+.024),x.z/(.206*depth+.024),Math.max(0,.04*F-x.y,x.y-.48*F)/(.09*F+.024))
   bd=Math.min(bd,c)
   if(c<body){body=c;bl=[sex,race,act,+u.toFixed(3),j]}
   const d=v.distanceTo(p.head);fs=Math.min(fs,d)
   if(d<face){face=d;fl=[sex,race,act,+u.toFixed(3),j]}
  }
 }
 console.log(sex,race,act,...[occ,fr,bd,fs].map(v=>v.toFixed(3)))
}
console.log({peak,where,fore,loc,body,bl,face,fl})

assert(peak<.35&&fore>1&&face>.172&&body>1)
