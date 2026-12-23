import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null),set=equip(scene,gltf)
let count=0,maxOffset=0,maxWrist=0
const base={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false}
for(const [sex,a] of actors.entries())for(let weapon=0;weapon<=2;weapon++)for(let armor=0;armor<2;armor++){
 const st={...base,weapon,sex,armor}
 a.update(st);set.select(st)
 for(let act=0;act<4;act++)for(let i=0;i<=40;i++){
  const u=i/40,t=act+u
  let out=pose(a,set,st,t,act,u)
  scene.updateMatrixWorld(true)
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
}
console.log('Poz sayısı',count)
console.log('En büyük eldiven / sap merkezi farkı (mm)',1000*maxOffset)
console.log('En büyük bilek / önkol farkı (mm)',1000*maxWrist)
