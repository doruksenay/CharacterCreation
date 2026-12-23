import * as T from 'three'
import {V,group,pi,sin,cos,material,panel,batch,tube} from './forge.js'
const {lerp,smoothstep:ss}=T.MathUtils
// A real fitted gambeson collar. Its sloped neckline tucks the lower end of the fur into the fabric.
export function collar(root){
 const o=group(root)
 const raw=material(0x3a2922,.092,.774),seam=material(0x886b45,.443,.464),trim=material(0x18161a,.073,.79)
 const rings=[[.135,-.101,.114],[.191,-.047,.147],[.204,.009,.158],[.178,.044,.146],[.158,.066,.134],[.143,.095,.126],[.142,.116,.129],[.143,.125,.131],[.14,.133,.126],[.114,.135,.095],[.085,.108,.076],[.068,.037,.043]]
 let at=(u,v)=>{
  const i=Math.round(v*(rings.length-1)),[r,h,d]=rings[i],a=u*2*pi,f=Math.max(0,cos(a))
  const w=.003*sin(a*19+h*31)+.002*cos(6*a-h*45)
  return V(sin(a)*(r+w),h-.057*f*f-.024*Math.max(0,-cos(a))**3-.029*sin(a)**2+.002*cos(23*a),-.008+cos(a)*(d+w))
 }
 panel(o,raw,112,rings.length-1,at)
 for(let k of [2,5,7,8]){
  let pts=Array.from({length:97},(_,i)=>[...at(i/96,k/(rings.length-1)).toArray(),k===7?.005:.0029])
  tube(o,k===5||k===8?seam:trim,pts,119,7)
 }
 for(let i=0;i<108;i++){
  const p=at(i/108,6/(rings.length-1)),q=at((i+.58)/108,6/(rings.length-1))
  tube(o,seam,[[...p.toArray(),.00105],[...q.toArray(),.001]],2,4)
 }
 batch(o)
 return o
}
// Scatter by triangle area in rest space, keeping sideburns attached to the jaw and ears clear.
export function stubble(face,g){
 const o=group(face),index=g.index.array,ps=g.attributes.position,ns=g.attributes.normal
 const positions=[],normals=[],colors=[],indices=[]
 let seed=41168
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const point=i=>V().fromBufferAttribute(ps,index[i]),normal=i=>V().fromBufferAttribute(ns,index[i])
 const base=new T.Color(0x2e1e17),pepper=new T.Color(0xa68463)
 for(let i=0;i<index.length;i+=3){
  const a=point(i)
  if(a.y<1.57||a.y>1.759||a.z<.026)continue
  const b=point(i+1),c=point(i+2)
  const ab=b.sub(a),ac=c.sub(a),area=V().crossVectors(ab,ac).length()*.5
  const count=Math.floor(832000*area+rng())
  for(let k=0;k<count;k++){
   let u=rng(),v=rng()
   if(u+v>1){u=1-u;v=1-v}
   const p=a.clone().addScaledVector(ab,u).addScaledVector(ac,v)
   const x=Math.abs(p.x),y=p.y,z=p.z,s=Math.sign(p.x)
   const n=normal(i).multiplyScalar(1-u-v).addScaledVector(normal(i+1),u).addScaledVector(normal(i+2),v).normalize()
   if(z<.055||x>.077||x>.061&&z<.059||n.z<-.13||n.y>.61||y<1.587)continue
   let upper=1.642+.021*ss(x,.018,.035)+.059*ss(x,.035,.072)+.0021*cos(400*x)
   const moustache=y>1.665-.003*ss(x,.013,.032)&&y<1.678-.006*ss(x,.012,.026)&&x<.033&&z>.127&&z<.159
   if(!moustache&&(y>upper+.006*rng()||x<.027&&y>1.645&&x<.022+.009*ss(y,1.645,1.655)))continue
   if(y<1.621&&z<.081||z<.113&&x<.031||x<.031&&z<.129&&y>1.621)continue
   const dir=V(s*((moustache?.691:-.145)+rng()*.282),-.841-rng()*.38,moustache?-.132:.113)
   dir.projectOnPlane(n).normalize()
   const tangent=V().crossVectors(n,dir).normalize()
   const len=(moustache?.0094:.008+.014*ss(1.694-y,.01,.072))*(.53+.61*rng())
   const size=.000148+.00039*rng()**2,twist=rng()*5
   const tint=(rng()<.014?pepper:base).clone().multiplyScalar(.31+rng()**2*1.04)
   for(let j=0;j<=4;j++){
    const f=j*.25,m=p.clone().addScaledVector(n,-.00071+len*f*(.796-.38*f)+.00047*sin(f*4+twist))
    m.addScaledVector(dir,f*len).addScaledVector(tangent,.00068*sin(4.27*f+twist))
    const id=positions.length/3
    for(let sign of [-1,1]){
     positions.push(...m.clone().addScaledVector(tangent,sign*size*(1-f*f)).toArray())
     normals.push(...n.clone().addScaledVector(tangent,sign*.57).normalize().toArray())
     colors.push(...tint.clone().multiplyScalar(.48+f).toArray())
    }
    if(j)indices.push(id-2,id-1,id,id-1,id+1,id)
   }
  }
 }
 const geo=new T.BufferGeometry();geo.setIndex(indices)
 for(let [name,values] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(values,3))
 const hair=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.787}))
 // Suppress the grazing specular reflection on subpixel cards.
 hair.material.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>', `
  float intensity=clamp(.61+dot(outgoingLight,vec3(3.)),.47,1.44);
  outgoingLight=mix(diffuseColor.rgb*intensity,outgoingLight,.048);
  #include <opaque_fragment>`)
 }
 hair.receiveShadow=true
 o.add(hair)
 return o
}
