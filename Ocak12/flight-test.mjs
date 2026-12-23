import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip} from './rig.js'
import {arrows} from './flight.js'
import {archPhase,timeOf} from './archery.js'
import {encounter} from './encounter.js'
import assert from 'node:assert/strict'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const world=new T.Scene(),hero=new T.Group()
world.add(hero)
world.fog=new T.FogExp2(0x414950,.058)
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(hero,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin'))
const kit=equip(hero,gltf),fire=arrows(hero,kit)
const target=()=>({root:new T.Group(),update(){}})
const key=new T.DirectionalLight()
const place=encounter(hero,target(),target(),world,new T.Group(),key.shadow,key,kit.bow)
let count=0,worst=0
for(let sex of [0,1])for(let race of [0,1])for(let enemy of [true,false])for(let act of [1,2,4]){
 let st={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,race,sex,weapon:3,shield:false,armor:1,enemy}
 let a=actors[sex];a.update(st);kit.select(st)
 for(const second of act===4?[0,1]:[0]){
  const stage=archPhase(act,0),dt=enemy?.224:.092,duration=timeOf(st,act)
  const u=(stage.release+second)/(act===4?2:1)+dt/duration,t=u*duration
  const phase=place(5,st,t,act,u)
  const out=fire(a,st,5,t,act,u,phase)
  const hit=kit.bow.arrow.localToWorld(new T.Vector3(0,0,.831))
  const d=hit.distanceTo(enemy?new T.Vector3(.562,3.491,-3.467):new T.Vector3(1.094,1.253,.118))
  worst=Math.max(worst,d)
  assert(kit.bow.arrow.visible)
  assert(d<.16)
  count++
 }
}
console.log("Yay atışları",count,"Hedef merkezine en büyük ok ucu uzaklığı (m)",worst)
