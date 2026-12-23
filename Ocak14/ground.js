import * as T from 'three'
// Contact dust is completely seekable. The same grit follows the
// same ballistic path on replay, independent of render frame rate.
export function gravel(scene){
 const v=new T.Object3D(),n=104
 const flecks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x685846,roughness:.87}),n*3)
 flecks.frustumCulled=false
 scene.add(flecks)
 const tex=document.createElement('canvas');tex.width=tex.height=96
 const ctx=tex.getContext('2d'),image=ctx.createImageData(96,96)
 for(let i=0;i<9216;i++){
  const x=i%96-48,y=(i/96|0)-48
  image.data.set([255,247,229,Math.max(0,1-Math.hypot(x,y)/48)**2*255],4*i)
 }
 ctx.putImageData(image,0,0)
 const map=new T.CanvasTexture(tex)
 const puffs=Array.from({length:21},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,opacity:0,depthWrite:false,color:0xbfa684}))
  o.visible=false;scene.add(o);return o
 })
 const locations=[[-.15,.014,-.104],[.25,.016,.16],[1.236,.012,.32]]
 const plants=[[-.228,.013,-.116],[.281,.012,.466],[.363,.013,-.093]]
 return clock=>{
  const e=clock.row.find(k=>k.heavy||k.haul)
  flecks.visible=!!e
  let count=0
  for(let j=0;j<3;j++){
   const a=e?clock.t-e.at-(e.haul?[-.094,.725,1.05]:[-.117,.113,.218])[j]:-1
   const [x,y,z]=(e?.haul?plants:locations)[j]
   for(let k=0;k<7;k++){
    const o=puffs[j*7+k]
    o.visible=a>.001&&a<.502
    if(!o.visible)continue
    const g=a/.502
    o.position.set(x+(g+.13)*.433*Math.cos(11*k),.018+.174*g+.035*Math.sin(k),z+.245*Math.sin(21*k)*g)
    o.scale.set(.188+.596*g,.074+.319*g,.21)
    o.material.opacity=.48*(1-g)**2*Math.min(1,g*10)
   }
   if(a<0||a>.48)continue
   for(let i=0;i<n;i++){
    const dist=.25+1.17*Math.abs(Math.sin(i*234.668))
    const h=y+(.35+1.64*Math.abs(Math.cos(i*77.64)))*a-4.91*a*a
    if(h<0)continue
    v.position.set(x+(.044+dist*a)*Math.sin(i*7.67),h,z+(.024+dist*a)*Math.cos(i*2.74))
    v.rotation.set(i+4*a,i*31-a*14,i*21+a*39)
    v.scale.setScalar((.0026+.0062*(i%9)/9)*(1-a));v.scale.x*=1.62
    v.updateMatrix();flecks.setMatrixAt(count++,v.matrix)
   }
  }
  flecks.count=count;flecks.instanceMatrix.needsUpdate=true
 }
}
