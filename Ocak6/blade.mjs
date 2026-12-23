import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFile} from 'node:fs/promises'
import {makeShield} from './shield.js'
globalThis.FileReader=class {
 async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}
}
const root=new T.Group(),V=(...x)=>new T.Vector3(...x)
const mat=(color,metalness=.82,roughness=.33)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
const metal=mat(0x596574),edge=mat(0xe2e7dd,.89,.165),brass=mat(0xc69252),gold=mat(0xe6be73,.91,.246),black=mat(0x212532),leather=mat(0x482834,.11,.73),ruby=mat(0xc83827,.34,.24)
ruby.emissive.set(0x401007)
const add=(g,m,x=0,y=0,z=0)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o}
const ring=(y,r,m,h)=>add(new T.CylinderGeometry(r,r,h,24),m,0,y)
const pipe=(pts,r,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),22,r,9),m)
ring(0,.0167,leather,.176)
for(let i=-7;i<=7;i++)ring(.011*i,.0179,black,.0035).rotation.z=.179
for(let y of [-.093,.093]){ring(y,.022,brass,.019);ring(y,.0231,gold,.004)}
add(new T.OctahedronGeometry(.034).scale(1,1.59,.72),brass,0,-.135)
add(new T.OctahedronGeometry(.018).scale(1,1.67,.68),ruby,0,-.135,.018)
ring(.126,.039,black,.039);ring(.143,.042,brass,.009)
for(let side of [-1,1]){
 let shape=new T.Shape([[.021,.141],[.09,.146],[.133,.171],[.15,.212],[.155,.164],[.138,.127],[.081,.114],[.024,.075]].map(([x,y])=>new T.Vector2(x*side,y)))
 add(new T.ExtrudeGeometry(shape,{depth:.017,bevelSize:.003,bevelThickness:.0024,bevelSegments:3}),metal,0,0,-.0085)
 for(let z of [-.011,.011]){
  pipe([[.018*side,.116,z],[.09*side,.131,z],[.133*side,.149,z],[.149*side,.185,z]],.004,brass)
  pipe([[.027*side,.094,z],[.087*side,.121,z],[.136*side,.133,z]],.002,edge)
 }
 add(new T.OctahedronGeometry(.046).scale(1,1.53,.52),gold,0,.119,.019*side)
 add(new T.OctahedronGeometry(.031).scale(1,1.53,.63),ruby,0,.119,.033*side)
}
const cross=[[.134,0,.037],[.207,.001,.049],[.271,.005,.034],[.498,.02,.035],[.644,.042,.045],[.728,.077,.042],[.803,.141,.021],[.859,.194,.0002]]
for(let z of [-1,1])for(let side of [-1,1]){
 for(let [a,b,m,za,zb] of [[0,.115,black,.21,.2],[.115,.158,gold,.2,.24],[.158,.694,metal,.24,.147],[.694,1,edge,.147,.002]]){
  const p=[],ix=[]
  for(let [y,x,w] of cross){
   let k=p.length/3
   p.push(x+side*w*a,y,z*w*za,x+side*w*b,y,z*w*zb)
   if(k>0)ix.push(k-2,k-1,k,k,k-1,k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();add(g,m)
 }
}
async function save(parent,name,slot){
 parent.name=name;parent.userData.slot=slot
 const grip=new T.Group();grip.name='Grip';parent.add(grip)
 const out=await new GLTFExporter().parseAsync(parent,{binary:true})
 await writeFile(new URL(name+'.glb',import.meta.url),new Uint8Array(out))
}
await save(root,'Alaca','sword')
await save(makeShield(),'Siper','shield')
