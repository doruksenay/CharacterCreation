import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin')),set=equip(scene,gltf)
let count=0,maxOffset=0,maxWrist=0
const base={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false}
let maxShield=0,maxRotation=0,low=1
for(const [sex,a] of actors.entries())for(let race of [0,1])for(let weapon of [0,1,2])for(let shield of (weapon===1?[false,true]:[false]))for(let armor of [0,1]){
 const st={...base,race,weapon,sex,armor,shield}
 a.update(st);set.select(st)
 for(let act=0;act<5;act++){
 let cross=[],delta=[],prev,ground=99
 for(let i=0;i<=60;i++){
  const u=i/60,t=act+u
  let out=pose(a,set,st,t,act,u)
  scene.updateMatrixWorld(true)
  if(shield){
   const off=set.find('D1'),hand=set.find('G2')
   const err=off.position.distanceTo(hand.position)
   if(err>.0001)throw Error('Kalkan saptı')
   maxShield=Math.max(err,maxShield)
   for(let j=-3;j<18;j++){
    const point=set.find('W1').localToWorld(new T.Vector3(0,j*.192,0))
    let q=off.worldToLocal(point)
    if(Math.hypot(q.x,q.y)<.292&&q.z>.079&&q.z<.186){cross.push(i);break}
   }
  }
  if(weapon<2){
   let o=set.find(weapon?'W1':'W2')
   let angle=prev?prev.angleTo(o.quaternion):0;prev=o.quaternion.clone()
   if(angle>1.02)delta.push(i)
   maxRotation=Math.max(angle,maxRotation)
   ground=Math.min(ground,out.trail.tip.y)
   low=Math.min(low,ground)
  }
  for(let k in a.bones)if(!a.bones[k].matrixWorld.elements.every(Number.isFinite))throw Error(k+' invalid')
  if(weapon!==2){
   const shaft=set.find(weapon===0?'W2':'W1')
   const at=weapon===0?[-.225,.225]:[0]
   for(const [k,v] of at.entries()){
    const offset=shaft.localToWorld(new T.Vector3(0,v*4,0)).distanceTo(set.find('G'+(k+1)).position)
    maxOffset=Math.max(maxOffset,offset)
    if(offset>1e-5)throw Error('Grip offset '+offset)
   }
  }
  for(let k of [0,1]){
   const suffix=k?'.L':'.R',wr=a.joints['wrist'+suffix][0],fore=a.bones['fore'+suffix],hand=a.bones['hand'+suffix]
   let error=wr.clone().applyMatrix4(fore.matrixWorld).distanceTo(wr.clone().applyMatrix4(hand.matrixWorld))
   if(error>.0001)throw Error('Bilek eklemi ayrıldı')
   maxWrist=Math.max(maxWrist,error)
  }
  count++
 }
 if(cross.length||delta.length||ground<0)throw Error(JSON.stringify({sex,race,weapon,act,cross,delta,ground}))
 }
}
console.log('Poz sayısı',count)
console.log('En büyük eldiven / sap merkezi farkı (mm)',1000*maxOffset)
console.log('En büyük bilek / önkol farkı (mm)',1000*maxWrist)
console.log('Kalkan sapma (mm)',maxShield*1000)
console.log('En alçak silah ucu örneği (m)',low)
console.log('Komşu örnekler arasında en büyük silah dönüşü (radyan)',maxRotation)
