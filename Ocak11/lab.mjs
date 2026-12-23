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
const st={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,race:0,sex:0,weapon:0,shield:false,armor:0}
let a=actors[0];a.update(st);set.select(st)
import {writeFile} from 'node:fs/promises'
import {describe,retime,impulse,spring,holdTime} from './dynamics.js'
import old from './classic.json' with {type:'json'}
import tracks from './tracks.json' with {type:'json'}
const modern=tracks['0/0/0/1'].map(describe),rows=[]
for(let classic of [true,false]){
 const e=classic?old['0/0/0/1'][1]:modern[1],series=[]
 st.classic=classic
 function pos(t){
  pose(a,set,st,t,1,(classic?t:retime(t,modern))/2.54)
  const m=set.find('W2')
  return V(-.112,.785,0).applyQuaternion(m.quaternion).add(m.position)
 }
 // Same vertex on the hook in both takes. Different contacts use different
 // normals, so this plot intentionally shows the scalar speed of the edge.
 if(e.index!==7)throw new Error("Kavis örneği değişti")
 for(let k=-220;k<=320;k+=2){
  const t=e.at+k*.001
  series.push(+((k===0?e.speed:pos(t).distanceTo(pos(t-.00025))*4000).toFixed(3)))
 }
 rows.push(series)
}
const funcs=[impulse,spring,holdTime].map(f=>f.toString()).join(',\n')
const data=JSON.stringify({rows,classic:old['0/0/0/1'],modern})
const html=(await readFile('lab','utf8')).replace('DATASET',data).replace('FUNCTIONS',funcs)
await writeFile('../Darbe-Atolyesi-IX.html',html)
