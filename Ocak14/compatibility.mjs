import {dressPelt} from './fibres.js'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
import {slots,wear} from './items.js'
import assert from 'node:assert/strict'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const model=async path=>(await new GLTFLoader().parseAsync(await file(path),''))
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin'))
const set=equip(scene,await model('Katalog.glb'))
dressPelt(set)
const state={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,race:0,sex:0,weapon:1,shield:true,armor:0}
function draw(st,act=0,at=0){
 actors.forEach(a=>a.update(st));set.select(st)
 const p=pose(actors[st.sex],set,st,1.34,act,at)
 scene.updateMatrixWorld(true);return p
}
draw(state)
for(const base of ['Alaca','Siper','Lal-Kanat']){
 const source=(await model(base+'.glb')).scene
 const slot=source.children[0].userData.slot
 assert(slot=== (base==='Alaca'?'sword':base==='Siper'?'shield':'shoulder'))
 set.items.add(source,slot,base,actors)
}
for(const s of [-1,1])assert(!set.find("K3_Mantle_"+s).getObjectByName("Ash pelt").visible)
let total=0,worst=0
const shoulders=new Map()
for(let race of [0,1])for(let sex of [0,1])for(let armor of [0,1])for(let act of [0,1,2,3,4])for(let i=0;i<=10;i++){
 const st={...state,sex,race,armor}
 const p=draw(st,act,i/10)
 for(const slot of ['shield','sword']){
  const marker=set.items.entries.get(slot).created[0].getObjectByName('Grip')
  const d=marker.getWorldPosition(new T.Vector3()).distanceTo(slot==='shield'?p.sh:p.center)
  worst=Math.max(worst,d);assert(d<1e-5)
 }
 const pair=set.items.entries.get('shoulder').created.filter(a=>a.parent.visible)
 assert.equal(pair.length,2)
 assert(pair[0].children[0].scale.x*pair[1].children[0].scale.x<0)
 for(const piece of pair){
  const id=[race,sex,act,i,piece.parent.name.endsWith('-1')].join('|')
  const m=piece.children[0].matrixWorld
  if(!armor)shoulders.set(id,m.clone())
  else assert(m.elements.every((a,i)=>Math.abs(a-shoulders.get(id).elements[i])<1e-6))
 }
 total++
}
set.items.clear('sword');set.items.clear('shield');set.items.clear('shoulder')
for(const s of [-1,1])assert(set.find('K3_Mantle_'+s).getObjectByName('Ash pelt').visible)
console.log('Alaca + Siper + Lâl Kanat',total,'poz, en büyük Grip hatası (mm)',1000*worst)
for(const slot of Object.keys(slots)){
 const ref=new T.Group()
 ref.add(new T.Mesh(new T.SphereGeometry(.1,16,16),new T.MeshStandardMaterial()))
 let r=set.items.add(ref,slot,'slot probe',actors)
 assert(r.created.length>0)
 for(let race of [0,1])for(let sex of [0,1])for(let armor of [0,1]){
  let st={...state,sex,race,armor};wear(st,slot);draw(st,1,.23)
  let visible=0
  for(const group of r.created){
   let on=true
   for(let o=group;o;o=o.parent)on=on&&o.visible
   if(!on)continue
   visible++
   group.traverse(o=>{assert(o.matrixWorld.elements.every(Number.isFinite))
    if(o.isSkinnedMesh){
     const pt=o.getVertexPosition(15,new T.Vector3())
     assert(Number.isFinite(pt.length()))
    }
   })
  }
  assert(visible>0,slot)
 }
 set.items.clear(slot)
}
console.log('Test edilen yuva sayısı',Object.keys(slots).length)
// Test real bow deformation with a separate GLB in all four body configurations.
const obj=(await model('Karayel.glb')).scene
assert.equal(obj.children[0].userData.slot,'bow')
const load=set.items.add(obj,'bow','Karayel',actors)
assert.equal(load.created.length,2)
let frames=0
for(let sex of [0,1])for(let race of [0,1])for(let armor of [0,1]){
 const st={...state,sex,race,armor}
 wear(st,'bow')
 for(let i=0;i<=20;i++){
  const p=draw(st,1,i/20)
  const n=load.created[0],g=n.children[0].geometry
  for(let k of [0,Math.floor(g.attributes.position.count*.5)])assert(Number.isFinite(g.attributes.position.getY(k)))
  assert(n.getWorldPosition(new T.Vector3()).distanceTo(p.grips[1])<.00001)
  assert.equal(set.bow.root.visible,true)
  frames++
 }
}
set.items.clear('bow')
console.log('Harici Karayel yayı',frames,'poz')
