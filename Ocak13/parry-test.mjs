import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin')),set=equip(scene,gltf)
import {creatures} from './beasts.js'
import {encounter} from './encounter.js'
import {score,duration} from './score.js'
import assert from 'node:assert/strict'
const stage=new T.Scene()
const {goblin,dragon}=creatures(stage,await file('wild.bin'),new T.Texture(),new T.Texture())
const light=new T.DirectionalLight()
stage.add(scene,light,light.target);stage.fog=new T.FogExp2()
const place=encounter(scene,dragon,goblin,stage,null,light.shadow,light)
const block=goblin.block
let error=0,count=0,miss=null
const kit={shoulder:true,arms:true,chest:true,boots:true,pants:true,belt:true,skirt:true,gloves:true,collar:true,cape:true,helm:false}
for(let weapon of [0,1])for(let sex of [0,1])for(let race of [0,1])for(let duel of [false,true]){
 const st={...kit,heavy:true,weapon,sex,race,armor:weapon,shield:weapon===1}
 actors[sex].update(st);set.select(st)
 for(let u of [.38,.621]){
  const t=duel?u*1.62/.827:u*2.14
  st.chain=duel?score(weapon,t/duration(weapon)):null
  const phase=place(5,st,t,2,u)
  const body=pose(actors[sex],set,st,t,2,u)
  goblin.block=(stop,w,shielded)=>{
   const tip=block(stop,w,shielded)
   const d=stop.distanceTo(tip)
   if(d>error){error=d;miss={weapon,sex,race,duel,u}}
   count++
   return tip
  }
  phase.contact(body,set.shield)
 }
}
console.log({count,error,miss})
assert.equal(count,32)
assert(error<.02,'Pala, gardın hedef noktasını kaçırdı.')
