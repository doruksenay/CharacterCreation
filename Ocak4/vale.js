import * as T from 'three'
import {V,group,mesh,material,pi,sin,cos} from './forge.js'
// The valley stays in world space. Only the sky dome follows the far field.
export function valley(earth,grain,rockData,rnd){
 const sky=new T.ShaderMaterial({
  uniforms:{grit:{value:grain}},depthWrite:false,side:T.BackSide,
  vertexShader:`varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
  fragmentShader:`varying vec3 dir;uniform sampler2D grit;
  float cloud(vec2 p){
   float n=0.,amp=.56;
   for(int i=0;i<6;i++){n+=texture2D(grit,p).g*amp; p=mat2(1.75,1.12,-1.12,1.75)*p; amp*=.53;}
   return n;
  }
  void main(){
   vec3 d=normalize(dir);
   float h=max(d.y,0.);
   vec2 uv=d.xz*(.017/(h+.107))+vec2(.398,.267);
   vec3 sun=normalize(vec3(-.292,.174,-1.));float dS=max(0.,dot(d,sun));
   float a=cloud(uv),b=cloud(uv+.0025);
   float f=smoothstep(.29,.719,a);
   vec3 horizon=vec3(.193,.223,.263)+vec3(1.16,.445,.183)*pow(dS,24.);
   vec3 up=mix(vec3(.142,.226,.318),vec3(.044,.059,.078),f);
   vec3 col=mix(horizon,up,smoothstep(.0,.356,h));
   col+=vec3(.31,.18,.115)*max(0.,b-a)*smoothstep(.0,.136,h);
   col+=vec3(1.,.78,.5)*(1.-.96*f)*(.83*pow(dS,69.)+5.*pow(dS,1760.));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 let dome=mesh(earth,new T.SphereGeometry(61,42,36),sky)
 dome.castShadow=dome.receiveShadow=false;dome.frustumCulled=false;dome.renderOrder=-20
 const tex=new T.DataTexture(new Uint8Array(rockData),1024,1024,T.RGFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.repeat.set(16,16);tex.anisotropy=4;tex.needsUpdate=true
 const g=new T.PlaneGeometry(72,72,224,224);g.rotateX(-pi*.5)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)
  const h=(.091*sin(.98*x+.43*z)+.163*cos(z*1.499)+.275*rnd())*T.MathUtils.smoothstep(r,4,13)
  p.setY(i,h-.007)
 }
 g.computeVertexNormals()
 const m=material(0x504842,.078,.84);m.bumpMap=tex;m.bumpScale=.147;m.side=T.FrontSide
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;')
  s.fragmentShader='varying vec3 wp;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 q=texture2D(bumpMap,vBumpMapUv).rg;
   float damp=texture2D(bumpMap,vBumpMapUv*.14).g;
   float ash=texture2D(bumpMap,vBumpMapUv*3.76).r;
   diffuseColor.rgb*=mix(vec3(.24,.259,.273),vec3(1.15,.861,.656),q.g)*(.226+q.r*1.16+.38*ash);
   diffuseColor.rgb*=1.02-.46*damp;
   diffuseColor.rgb*=.41+.59*smoothstep(.13,1.75,length(wp.xz));`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.711+q.r*.381-damp*.082,.57,.96);')
 }
 mesh(earth,g,m).castShadow=false
 const boulder=new T.DodecahedronGeometry(1,1)
 for(let i=0;i<boulder.attributes.position.count;i++){
  let a=boulder.attributes.position,v=V().fromBufferAttribute(a,i)
  v.multiplyScalar(.95+.15*sin(v.x*9+8*v.z+v.y*12))
  a.setXYZ(i,v.x,v.y,v.z)
 }
 boulder.computeVertexNormals()
 const blocks=new T.InstancedMesh(boulder,material(0x423c37,.113,.89),545),dummy=new T.Object3D()
 for(let i=0;i<blocks.count;i++){
  let theta=pi*2*rnd(),r=4.5+16*rnd(),x=r*sin(theta),z=r*cos(theta)
  let k=.015+Math.pow(rnd(),3)*Math.max(.084,(r-5)*.119)
  dummy.position.set(x,-.06,z);dummy.rotation.set(rnd()*.401,pi*rnd(),rnd()*.916);dummy.scale.set(k*1.52,k*.72,k)
  dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix)
 }
 blocks.receiveShadow=true;earth.add(blocks)
}
