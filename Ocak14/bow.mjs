import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFile} from 'node:fs/promises'
import * as T from 'three'
import {stave} from './archery.js'
globalThis.FileReader=class{async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
const root=stave(new T.Group()).o
root.userData.slot='bow';root.name='Karayel'
const patina=new Map()
root.traverse(a=>{
 if(!a.material)return
 const m=a.material
 if(!patina.has(m)){
  const p=m.clone()
  if(m.metalness>.65)p.color.set(m.roughness<.3?0xe6ebf7:0x8593a1)
  if(m.emissive.g>0){p.color.set(0x195db0);p.emissive.set(0x0e52ff)}
  if(m.metalness<.35)p.color.set(0x1e2841)
  patina.set(m,p)
 }
 a.material=patina.get(m)
})
for(let s of [-1,0,1]){
 let a=new T.Group();a.name=s<0?'TipBottom':s>0?'TipTop':'Grip'
 a.position.set(0,s*.776,s?-.183:0);root.add(a)
}
await writeFile(new URL('Karayel.glb',import.meta.url),new Uint8Array(await new GLTFExporter().parseAsync(root,{binary:true})))
