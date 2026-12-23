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
import {portrait} from './portrait.js'
import {dressPelt} from './fibres.js'
const actor=actors[0]
actor.portrait=await portrait(actor,await file('LeePerrySmith.glb'),await Promise.all([
 'Map-COL.jpg','Infinite-Level_02_Tangent_SmoothUV.jpg','Map-SPEC.jpg'
].map(file)),new T.Texture())
dressPelt(set)
const part=name=>actor.face.getObjectByName(name)
const hair=part('Swept hair'),beard=part('Beard and moustache'),brows=part('Brows')
const trim=hair.geometry.morphAttributes.position[0]
const plate=s=>set.find('K3_Mantle_'+s)
const pelts=[-1,1].map(s=>plate(s).getObjectByName('Ash pelt'))
for(const m of [hair,beard,brows,...pelts]){
 const g=m.geometry,count=g.attributes.position.count
 assert(count>1000&&g.index.count%3===0&&g.index.array.every(i=>i<count))
 for(const a of Object.values(g.attributes)){
  assert(a.array.every(Number.isFinite))
  assert.equal(a.count,count)
 }
 assert(!m.castShadow&&m.material.roughness>.8)
 const full=g.drawRange.count
 let distant=full
 if(m===hair||m===beard){
  const cam=new T.PerspectiveCamera()
  cam.position.z=5;cam.updateMatrixWorld()
  m.onBeforeRender(null,null,cam)
  distant=g.drawRange.count
  assert.equal(g.drawRange.start,full)
  assert(distant<full*.4&&distant>0)
  assert.equal(g.drawRange.start+g.drawRange.count,g.index.count)
  cam.position.z=1;cam.updateMatrixWorld()
  m.onBeforeRender(null,null,cam)
  assert.equal(g.drawRange.start,0);assert.equal(g.drawRange.count,full)
 }
 console.log(m.name,{vertices:count,near:full/3,far:distant/3})
}
assert.equal(trim.count,hair.geometry.attributes.position.count)
assert(trim.array.every(Number.isFinite))
assert(trim.array.some((v,i)=>Math.abs(v-hair.geometry.attributes.position.array[i])>.18))
assert.equal(set.find('K5').children.length,0)
for(let i=0;i<2;i++)assert.equal(pelts[i].parent,plate(i*2-1))
const visible=o=>{while(o){if(!o.visible)return false;o=o.parent}return true}
const kit={weapon:0,capture:true,pull:1,heavy:true,scan:true,helm:false,sex:0,race:0,hair:0,beard:true,armor:0,chest:true,shoulder:true,collar:true,boots:true}
function update(st){
 actors.forEach(a=>a.update(st));actor.portrait.update(st);set.select(st)
}
for(const short of [0,1])for(const facial of [true,false])for(const helmet of [true,false]){
 update({...kit,hair:short,beard:facial,helm:helmet})
 assert.equal(visible(hair),!helmet)
 assert.equal(visible(beard),!helmet&&facial)
 assert.equal(visible(brows),!helmet)
 if(!helmet)assert.equal(hair.morphTargetInfluences[0],short)
 for(const other of ['hair','alt','beard','mustache'])assert(!visible(actor.mesh[other]))
}
for(const opts of [{sex:1},{race:1},{scan:false}]){
 update({...kit,...opts})
 assert(!visible(hair)&&!visible(beard)&&!visible(brows))
}
for(const opts of [{shoulder:false},{armor:1}]){
 update({...kit,...opts})
 assert(pelts.every(o=>!visible(o)))
}
// Sample pelt positions relative to the head joint throughout the lift.
const q=new T.Vector3()
for(const sex of [0,1])for(const race of [0,1]){
 const st={...kit,sex,race}
 update(st)
 assert(pelts.every(visible))
 let nearest=Infinity
 for(let i=0;i<=60;i++){
  const u=.17+.004*i,p=pose(actors[sex],set,st,2.36*u,1,u)
  for(const fur of pelts){
   fur.updateWorldMatrix(true,false)
   const pos=fur.geometry.attributes.position
   for(let j=0;j<pos.count;j+=19){
    q.fromBufferAttribute(pos,j).applyMatrix4(fur.matrixWorld)
    nearest=Math.min(nearest,q.distanceTo(p.head))
   }
  }
 }
 console.log({sex,race,nearest})
 assert(nearest>.095)
}
