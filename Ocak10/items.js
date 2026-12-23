// Items are authored once, facing +Z with +Y up. We align a grip marker for tools
// or the envelope of a slot for armour. None of the entries depend on species.
import {bootSkin} from './fit.js'
import * as T from 'three'
const v=(...a)=>new T.Vector3(...a)
export const slots={
 sword:['Kılıç','W1'],scythe:['Orak','W2'],shield:['Kalkan','D1'],bow:['Yay'],
 helm:['Miğfer','H1'],collar:['Atkı','K4'],chest:['Göğüslük','K1','M02'],shoulder:['Omuzluk','K3','M05'],
 arms:['Kolluk','A2'],gloves:['Kavrama eldiveni','G1','G2'],belt:['Kemer','K2','M04'],skirt:['Eteklik','K6','M07'],
 pants:['Pantolon'],boots:['Botlar','L1'],cape:['Pelerin','12']
}
export function wear(st,slot){
 if(slot==='sword'||slot==='shield'){st.weapon=1;if(slot==='shield')st.shield=true}
 else if(slot==='scythe'){st.classic=false;st.weapon=0;st.shield=false}
 else if(slot==='bow'){st.weapon=3;st.shield=false}
 else st[slot]=true
}
function bounds(root){
 root.updateWorldMatrix(true,true)
 const q=new T.Box3(),inv=root.matrixWorld.clone().invert()
 root.traverse(o=>{if(!o.isMesh||!o.visible)return
  const g=o.geometry;g.computeBoundingBox()
  q.union(g.boundingBox.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)))
 })
 if(q.isEmpty()||!Number.isFinite(q.max.length()))throw Error('Geçerli bir 3B ağ bulunamadı.')
 return q
}
function wrap(source,slot,box,reference,flip){
 const pivot=new T.Group(),obj=source.clone(),target=new T.Group()
 pivot.add(target);target.add(obj)
 const span=box.getSize(v()),mid=box.getCenter(v()),peak=Math.max(.00001,span.y)
 let scale=v(1,1,1),center=v()
 let tool=['sword','scythe','shield'].includes(slot)
 if(tool){
  const mark=obj.getObjectByName('Grip')
  if(mark){
   obj.updateMatrixWorld(true);mark.getWorldPosition(mid)
  }else{
   if(slot==='scythe')mid.set(box.max.x-.214*peak,box.min.y+.441*peak,mid.z)
   if(slot==='sword')mid.y=box.min.y+peak*.176
   if(slot==='shield')mid.z=box.min.z+.016*peak/.608
  }
  let units=slot==='shield'?.604:slot==='sword'?1.01:1.747
  scale.setScalar(units/peak)
 }else{
  reference.getSize(scale)
  for(let k of 'xyz')scale[k]/=Math.max(span[k],peak*.042)
  center=reference.getCenter(v())
  if(flip)scale.x*=-1
 }
 target.scale.copy(scale);target.position.copy(center).sub(mid.clone().multiply(scale))
 pivot.userData.slot=slot
 return pivot
}
function linked(source,slot,box,mount,flip,reference){
 const item=wrap(source,slot,box,reference||bounds(mount),flip)
 if(slot==='sword'||slot==='scythe')item.scale.setScalar(4)
 mount.add(item);return item
}
// A two-anchor boot bends between ankle and knee, using the same bones as the built-in greave.
// Trousers inherit weights from the nearest points of the fitted reference garment.
function garment(source,slot,box,reference,flip){
 const boot=slot==='boots',parent=boot?reference:reference.parent
 const existing=boot?reference.children.find(m=>m.isSkinnedMesh):reference
 const ref=boot?new T.Box3(v(-.077,.005,-.085),v(.077,.558,.193)):bounds(reference)
 const pivot=wrap(source,slot,box,ref,flip),container=new T.Group()
 pivot.updateMatrixWorld(true)
 pivot.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld),p=g.attributes.position
  const ids=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4)
  if(boot){
   for(let k=0;k<p.count;k++){
    bootSkin(p.getY(k),ids,weights,k*4)
   }
  }else{
   const r=reference.geometry.attributes,pts=r.position
   // Bucket the reference by height so a new garment binds once, not every animation frame.
   const buckets=new Map()
   for(let i=0;i<pts.count;i++){
    let b=Math.round(pts.getY(i)*24)
    for(let j=b-2;j<=b+2;j++){if(!buckets.has(j))buckets.set(j,[]);buckets.get(j).push(i)}
   }
   const probe=v(),test=v()
   for(let k=0;k<p.count;k++){
    probe.fromBufferAttribute(p,k)
    const list=buckets.get(Math.round(probe.y*24))||[]
    let best=Infinity,id=0
    for(let i of list){
     const d=test.fromBufferAttribute(pts,i).distanceToSquared(probe)
     if(d<best){best=d;id=i}
    }
    for(let i=0;i<4;i++){ids[k*4+i]=r.skinIndex.array[id*4+i];weights[k*4+i]=r.skinWeight.array[id*4+i]}
   }
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
  const a=new T.SkinnedMesh(g,o.material);a.bind(existing.skeleton,new T.Matrix4())
  a.frustumCulled=false;a.castShadow=a.receiveShadow=true;container.add(a)
 })
 parent.add(container);return container
}
export function socketLibrary(scene,kit){
 const entries=new Map()
 function clear(slot){
  const item=entries.get(slot);if(!item)return
  for(const [o,visible] of item.hidden)o.visible=visible
  for(const o of item.created){o.removeFromParent();if(slot==='pants'||slot==='boots')o.traverse(a=>a.geometry?.dispose())}
  if(slot==='bow'){kit.bow.replace(null);kit.displayBow.replace(null)}
  entries.delete(slot)
 }
 function add(source,slot,name,actors){
  if(!slots[slot])throw Error('Ekipman yuvası seçin.')
  let count=0
  source.traverse(o=>{if(o.isMesh){
   count+=o.geometry.attributes.position.count
   if(o.isSkinnedMesh)throw Error('Bağlanmamış, nötr pozda bir GLB seçin.')
   o.castShadow=o.receiveShadow=true
  }})
  if(!count||count>650000)throw Error('Model 1–650.000 köşe içermeli.')
  const box=bounds(source)
  if(box.getSize(v()).y<1e-6)throw Error('Modelin uzun eksenini Y yönüne çevirin.')
  clear(slot)
  const record={name,hidden:[],created:[]};entries.set(slot,record)
  function hide(o){record.hidden.push([o,o.visible]);o.visible=false}
  try{
   if(slot==='bow'){
    record.created.push(kit.bow.replace(source),kit.displayBow.replace(source))
   }else if(slot==='pants'){
    for(const a of actors)record.created.push(garment(source,slot,box,a.mesh.pants,false))
   }else{
    const ids=slots[slot].slice(1),targets=kit.gear.children.filter(o=>ids.includes(o.name.match(/^[A-Z]?\d+/)?.[0]))
    if(slot==='sword')targets.push(kit.single[1])
    if(slot==='scythe')targets.push(kit.single[0])
    if(slot==='shield')targets.push(kit.singleShield)
    // Use one fitted volume per attachment across outfits. A decorative crest on a built-in
    // pauldron should not stretch the new model when the underlying collection changes.
    const refs=new Map()
    if(['chest','shoulder','belt','skirt'].includes(slot)){
     for(const target of targets){
      const volumes=targets.filter(m=>slot!=='shoulder'||m.name.endsWith('-1')===target.name.endsWith('-1')).map(bounds)
      const ref=volumes[0].clone()
      for(const extra of volumes.slice(1)){
       const hold=[ref.min.y,ref.max.y]
       ref.union(extra)
       if(slot==='shoulder'){ref.min.y=hold[0];ref.max.y=hold[1]}
      }
      if(slot==='chest')ref.union(bounds(kit.find('M03')))
      refs.set(target,ref)
     }
    }
    for(const mount of targets){
     const old=mount.children.slice()
     const flip=['shoulder','arms','boots'].includes(slot)&&mount.name.endsWith('-1')
     const obj=slot==='boots'?garment(source,slot,box,mount,flip):linked(source,slot,box,mount,flip,refs.get(mount))
     record.created.push(obj);old.forEach(hide)
    }
    if(slot==='sword')record.line=swordLine(record.created[0])
    if(slot==='chest')kit.find('M03').children.forEach(hide)
    if(slot==='shoulder')kit.find('K5').children.forEach(hide)
   }
  }catch(e){clear(slot);throw e}
  return record
 }
 function apply(st,fit,actor){
  const lower=entries.get('pants')
  if(lower)for(const obj of lower.created)obj.visible=st.pants
  if(actor)actor.mesh.pants.visible=st.pants&&!lower
 }
 return {add,clear,entries,apply}
}
// Sample the middle of each horizontal slice of the blade in grip space.
// This keeps the flame on swept blades, without requiring a second shape per sword.
function swordLine(pivot){
 pivot.updateWorldMatrix(true,true)
 const inv=pivot.matrixWorld.clone().invert(),p=v(),triangles=[]
 let peak=0
 pivot.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,buf=g.attributes.position,mat=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)
  const a=Array.from({length:buf.count},(_,i)=>{
   const q=v().fromBufferAttribute(buf,i).applyMatrix4(mat);peak=Math.max(peak,q.y);return q
  })
  const ix=g.index?.array||null
  for(let i=0;i<(ix?ix.length:buf.count);i+=3){
   const vert=k=>a[ix?ix[k]:k]
   triangles.push([vert(i),vert(i+1),vert(i+2)])
  }
 })
 return Array.from({length:21},(_,i)=>{
  const y=peak*(.243+.746*i/20),box=new T.Box3()
  for(const tri of triangles){
   for(let k=0;k<3;k++){
    const a=tri[k],b=tri[(k+1)%3]
    if((a.y>=y)!==(b.y>=y))box.expandByPoint(p.lerpVectors(a,b,(y-a.y)/(b.y-a.y)))
   }
  }
  return box.isEmpty()?v(0,y,0):box.getCenter(v())
 })
}
