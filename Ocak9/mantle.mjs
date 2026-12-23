import * as T from 'three'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFile} from 'node:fs/promises'
globalThis.FileReader=class{ async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()} }
const shapes=new Map()
const mat=(name,color,metalness=.8,roughness=.32)=>{
 const m=new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide})
 m.name=name;shapes.set(m,[]);return m
}
const gold=mat('Burnished edge',0xd19c52,.91,.241),foil=mat('Chasing',0xf6ce84,.86,.294)
const steel=mat('Blued steel',0x344354,.88,.295),ox=mat('Oxide',0x231e24,.67,.45)
const garnet=mat('Garnet',0xd03621,.29,.164),lac=mat('Cinnabar',0x771e15,.598,.277)
garnet.emissive.set(0x420d00)
const v=(...a)=>new T.Vector3(...a),{sin,cos,PI}=Math
function place(m,g,p=v()){
 g.translate(...p.toArray());g.deleteAttribute('uv')
 shapes.get(m).push(g.index?g.toNonIndexed():g)
}
function trace(m,f,r,n=44){
 const path=new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>f(i/n)))
 place(m,new T.TubeGeometry(path,n,r,8))
}
function panel(m,f,n,h){
 let points=[],indices=[]
 for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
  let id=points.length/3
  points.push(...f(i/n,j/h).toArray())
  if(i&&j)indices.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);g.computeVertexNormals();place(m,g)
}
function bead(p,r){place(foil,new T.SphereGeometry(r,10,7),p)}
// Layered lames wrap around a single arm. The game reflects this piece across the sagittal plane.
for(let l=0;l<3;l++){
 const span=2.124+.13*l
 const f=(t,u)=>{
  const a=(t*2-1)*span,k=.086+.011*l+.026*u+.006*Math.exp(-((u-.95)**2)/.009)
  const ridge=.013*Math.exp(-(a*a)/.018)
  return v(.03-.009*l+cos(a)*(k+ridge),-.064+.062*l-u*(.077+.025*cos(5*a))+.027*(1-cos(a)),sin(a)*(k+.007))
 }
 panel(steel,f,60,8)
 for(const [u,r,m] of [[1,.0043,gold],[.916,.0014,foil],[.84,.002,ox],[.807,.001,gold]])trace(m,t=>f(t,u),r,64)
 for(let t of [.14,.235,.37,.63,.765,.86])bead(f(t,.722),.005)
 for(let s of [0,1])trace(gold,u=>f(s,u),.0031,9)
}
// A lobed cap with a hammered lip, fluting, and a front and rear cabochon.
const dome=(t,u)=>{
 const a=t*PI*2,phi=.009+1.601*u
 let r=(.141+.009*sin(u*PI*3)+.007*cos(12*a)*u*u)*sin(phi)
 return v(cos(a)*r-.018*(1-u),.015+.139*cos(phi)+(.015*cos(4*a)-.027*sin(a)**4)*u**3,r*sin(a)*1.04)
}
panel(lac,dome,96,14)
for(let [u,r,m] of [[1,.008,gold],[.932,.0033,ox],[.897,.0016,foil]])trace(m,t=>dome(t,u),r,96)
for(let i=0;i<12;i++){
 trace(gold,t=>dome(i/12,.065+.874*t),.0026,26)
 bead(dome((i+.5)/12,.843),.005)
}
for(let s of [-1,1]){
 const pos=v(.008,.036,s*.144)
 for(const [d,z,m] of [[.054,0,ox],[.05,.005,gold],[.041,.01,steel],[.032,.016,foil],[.027,.02,garnet]]){
  place(m,new T.OctahedronGeometry(d).scale(.76,1.36,.36),pos.clone().add(v(0,0,s*z)))
 }
 for(let k of [-1,1])for(let j=0;j<3;j++){
  let x=.009,y=.027-j*.015
  const line=t=>v(x+k*(.036+.066*t-j*.007),y+.061*t*t+.024*t,s*(.146-.035*t*t+.007*sin(t*PI)))
  trace(gold,line,.0048,14)
  bead(line(1),.006)
 }
}
for(let i=-1;i<2;i++){
 let n=i===0?1:.69
 const fang=(t,u)=>{
  const a=t*2*PI,r=.044*(1-u)**1.15+.00023
  return v(.031+.095*u*n+r*cos(a),.121-.022*Math.abs(i)+.056*u*n+.043*u*u*n-.034*cos(a)*(1-u),i*(.068+.017*u)+sin(a)*r*.58)
 }
 panel(i===0?steel:ox,fang,22,11)
 for(let k=0;k<4;k++)trace(gold,u=>fang(k/4,u),.0024,11)
 for(let j=0;j<2;j++)trace(foil,t=>fang(t,j*.119+.127),.0038,22)
}
const root=new T.Group();root.name='Lal Kanat';root.userData.slot='shoulder'
for(const [m,gs] of shapes){
 let o=new T.Mesh(mergeVertices(mergeGeometries(gs)),m);o.name=m.name;root.add(o)
}
const out=await new GLTFExporter().parseAsync(root,{binary:true})
await writeFile(new URL('Lal-Kanat.glb',import.meta.url),new Uint8Array(out))
