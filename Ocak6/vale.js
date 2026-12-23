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
   vec3 sun=normalize(vec3(.846,.372,-.564));float dS=max(0.,dot(d,sun));
   float a=cloud(uv),b=cloud(uv+.0025);
   float f=smoothstep(.29,.719,a);
   vec3 horizon=vec3(.155,.293,.398)+vec3(.257,.522,.745)*pow(dS,24.);
   vec3 up=mix(vec3(.142,.226,.318),vec3(.044,.059,.078),f);
   vec3 col=mix(horizon,up,smoothstep(.0,.356,h));
   col+=vec3(.19,.283,.311)*max(0.,b-a)*smoothstep(.0,.136,h);
   col+=vec3(.76,.94,1.)*(1.-.96*f)*(.83*pow(dS,69.)+5.*pow(dS,1760.));
   float a1=atan(d.z,d.x);
   for(int i=0;i<4;i++){
    float k=float(i);
    float hill=.184-.024*k+.061*sin(a1*7.+k*2.)+.053*cos(a1*17.+k*15.15);
    hill+=.19*pow(abs(sin(4.*a1+1.07*k)),8.)*(1.-k*.23);
    hill+=.061*cos(a1*36.+k*17.)+.02*sin(93.*a1)+.009*sin(139.*a1+7.4*k)+.006*cos(351.*a1);
    hill+=.011*sin(91.*d.y+128.*a1+16.*k);
    vec3 stone=mix(vec3(.119,.221,.294),vec3(.007,.018,.031),k/3.);
    vec3 haze=vec3(.046,.111,.163)*exp(-11.*max(.0,d.y))*(1.+b);
    col=mix(col,stone*(.794+.496*b)+haze,1.-smoothstep(hill-.014,hill+.004,d.y));
   }
   gl_FragColor=vec4(col*.89,1.);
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
  const h=(.091*sin(.98*x+.43*z)+.163*cos(z*1.499)+.101*rnd()+.053*cos(2.732*x+z*1.2))*T.MathUtils.smoothstep(r,4,13)
  p.setY(i,h-.007)
 }
 g.computeVertexNormals()
 const m=material(0x373c36,.111,.731);m.bumpMap=tex;m.bumpScale=.182;m.side=T.FrontSide
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;')
  s.fragmentShader='varying vec3 wp;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 q=texture2D(bumpMap,vBumpMapUv).rg;
   float damp=texture2D(bumpMap,vBumpMapUv*.14).g;
   float ash=texture2D(bumpMap,vBumpMapUv*3.76).r;
   diffuseColor.rgb*=mix(vec3(.24,.259,.273),vec3(1.15,.861,.656),q.g)*(.226+q.r*1.16+.38*ash);
   diffuseColor.rgb*=1.02-.46*damp;
   vec3 moss=vec3(.039,.058,.011)*(.241+1.071*q.r+.75*ash);
   float bank=smoothstep(.468,.751,q.g*.528+damp*.77);
   diffuseColor.rgb=mix(diffuseColor.rgb,moss,bank*.83);
   float pebble=texture2D(bumpMap,vBumpMapUv*2.76).g;
   float pool=(1.-smoothstep(.381,.49,.62*q.r+.199*ash+.284*damp+.15*bank))*smoothstep(.02,.378,length(wp.xz));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.015,.042,.049)*(.71+.771*ash),pool);
   totalEmissiveRadiance+=pool*vec3(.005,.052,.109)*smoothstep(.818,.912,pebble);
   
   diffuseColor.rgb*=.41+.59*smoothstep(.13,1.75,length(wp.xz));`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(.426+q.r*.482-damp*.112,.308,.91),.168,pool);')
 }
 mesh(earth,g,m).castShadow=false
 const boulder=new T.IcosahedronGeometry(1,5)
 for(let i=0;i<boulder.attributes.position.count;i++){
  let a=boulder.attributes.position,v=V().fromBufferAttribute(a,i)
  v.multiplyScalar(.976+.106*sin(v.x*9+8*v.z+v.y*12)+.059*cos(18*v.y+12*v.x))
  a.setXYZ(i,v.x,v.y,v.z)
 }
 const moss=material(0x162127,.111,.67)
 moss.onBeforeCompile=s=>{
  s.uniforms.rock={value:tex}
  s.vertexShader='varying vec3 bPos;varying vec3 bN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;bN=normalize(mat3(instanceMatrix)*normal);')
  s.fragmentShader='uniform sampler2D rock;varying vec3 bPos;varying vec3 bN;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 op=bPos.xz*.29+bPos.y*vec2(.17,.43);
   vec2 c=texture2D(rock,op).rg,n=texture2D(rock,op*2.89).rg;
   float bank=smoothstep(.344,.666,.65*bN.y+.426*c.g-.214*n.r);
   diffuseColor.rgb=mix(vec3(.028,.032,.037)*(.094+c.r+.216*n.r),vec3(.046,.069,.016)*(.348+n.r*c.r*1.167),bank);
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=.181+.232*c.r+.389*bank;')
 }
 const blocks=new T.InstancedMesh(boulder,moss,264),dummy=new T.Object3D()
 for(let i=0;i<blocks.count;i++){
  let theta=pi*2*rnd(),r=4.77+14*rnd(),x=r*sin(theta),z=r*cos(theta)
  let k=.015+Math.pow(rnd(),3)*Math.max(.084,(r-5)*.119)
  if(i<65){k=.048+.173*rnd();x=(rnd()-.5)*10;z=-1.47-rnd()*6}
  if(i>=65&&r>10)k*=1.41
  dummy.position.set(x,-.047,z);dummy.rotation.set(rnd()*.401,pi*rnd(),rnd()*.916);dummy.scale.set(k*1.52,k*.72,k)
  dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix)
 }
 blocks.receiveShadow=true;earth.add(blocks)
 const ripple=new T.BufferGeometry(),pos=[],col=[]
 for(let i=0;i<28700;i++){
  const x=(rnd()-.5)*32,z=rnd()*13-13,r=Math.hypot(x,z)
  const k=(.43*sin(2*x+.59*z)+.376*cos(2.269*z+x*1.64)+.131*cos(3.73*z-2.63*x)+.26*sin(x*5.1+z*4.96))
  if(k<.329||r<1.43)continue
  const h=.014+.071*rnd()**2+.067*k*k,tilt=-.064+.061*rnd(),len=.008+.009*rnd()
  const color=.271+.453*rnd()
  pos.push(x-len,0,z,x+len,0,z,x+tilt,h,z+.047*(rnd()-.5))
  col.push(.013,.017,.005,.014,.021,.006,.131*color,.213*color,.054*color)
 }
 ripple.setAttribute('position',new T.Float32BufferAttribute(pos,3));ripple.setAttribute('color',new T.Float32BufferAttribute(col,3))
 mesh(earth,ripple,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})).castShadow=false
}
