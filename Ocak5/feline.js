import * as T from 'three'
const v=(...p)=>new T.Vector3(...p),clamp=T.MathUtils.clamp,unitY=v(0,1,0)
function mat(color,r=.74,m=0){return new T.MeshStandardMaterial({color,roughness:r,metalness:m})}
function part(root,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;root.add(o);o.position.set(x,y,z);return o
}
function oval(root,m,x,y,z,a,b,c){
 const obj=part(root,new T.SphereGeometry(1,24,16),m,x,y,z);obj.scale.set(a,b,c);return obj
}
function line(root,m,p,r){
 const curve=new T.CatmullRomCurve3(p.map(a=>v(...a)))
 return part(root,new T.TubeGeometry(curve,12,r,6,false),m)
}
const steel=mat(0x936837,.36,.74),nose=mat(0x392124,.54),ink=mat(0x130f0d,.58),cream=mat(0xd4ac77)
const shade=mat(0x603e2b),whisker=mat(0xc6b391)
function meshes(data){
 const arr=[];let offset=0
 function take(C,n){const a=new C(data,offset,n);offset=(offset+a.byteLength+3)&~3;return a}
 for(let i=0;i<2;i++){
  const [n,f]=take(Uint32Array,2),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(take(Float32Array,n*3),3))
  g.setAttribute('normal',new T.BufferAttribute(take(Float32Array,n*3),3))
  let rgb=take(Uint8Array,n*3),lut=Uint8Array.from({length:256},(_,i)=>Math.round(255*new T.Color(i/255,0,0).convertSRGBToLinear().r)),col=rgb.map(x=>lut[x])
  g.setAttribute('color',new T.BufferAttribute(col,3,true));g.setIndex(new T.BufferAttribute(take(Uint32Array,f),1))
  arr.push(g)
 }
 return arr
}
export function felineHead(data){
 const head=new T.Group,eyes=[],g=meshes(data),coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91})
 for(let i=0;i<2;i++){
  const m=i?coat.clone():coat
  m.side=i?T.DoubleSide:T.FrontSide;m.shadowSide=T.FrontSide
  const o=part(head,g[i],m);o.castShadow=!i
 }
 // Bind the lower mantle of the continuous head to the thoracic transform.
 const toChest=new T.Matrix4(),modelM=new T.Matrix4(),q2=new T.Quaternion()
 const neckShader=shader=>{
  shader.uniforms.lowerFrame={value:toChest}
  shader.vertexShader='uniform mat4 lowerFrame;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
  float maneFactor=1.-smoothstep(-.194,-.041,position.y+.287*position.z);
  objectNormal=normalize(mix(normal,mat3(lowerFrame)*normal,maneFactor));`).replace('#include <begin_vertex>',`#include <begin_vertex>
  transformed=mix(position,(lowerFrame*vec4(position,1.)).xyz,maneFactor);`)
 }
 for(const o of head.children){
  o.material.onBeforeCompile=neckShader;o.material.side=T.DoubleSide
  o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  o.customDepthMaterial.onBeforeCompile=s=>{
   s.uniforms.lowerFrame={value:toChest}
   s.vertexShader='uniform mat4 lowerFrame;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed=mix(position,(lowerFrame*vec4(position,1.)).xyz,1.-smoothstep(-.194,-.041,position.y+.287*position.z));`)
  }
 }
 function bind(position,q,scale){
  head.updateMatrix()
  toChest.copy(head.matrix).invert().multiply(modelM.compose(position,q,v(scale,scale,.77*scale)))
 }
 const details=new T.Group();head.add(details);details.scale.setScalar(.001)
 let iris=new T.MeshStandardMaterial({color:0xb47f2f,roughness:.24,metalness:.08})
 iris.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 eyeN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\neyeN=position;')
  s.fragmentShader='varying vec3 eyeN;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=eyeN.xy;
    float a=atan(p.y,p.x),r=length(p);
    float stria=sin(a*56.+r*6.)*.13+.086*cos(a*137.+r*1.4)+.129*sin(a*270.);
    vec3 gold=mix(vec3(.32,.108,.013),vec3(.67,.376,.064),smoothstep(-.31,.14,-p.y));
    diffuseColor.rgb=vec3(.009,.006,.003)+gold*(.92+stria)*(1.-smoothstep(.55,.78,r))*smoothstep(.29,.33,length(p*vec2(1.75,.82)));
   `).replace('#include <opaque_fragment>',`outgoingLight+=vec3(2.)*(1.-smoothstep(.027,.071,length(eyeN.xy-vec2(-.21,.135))));
    #include <opaque_fragment>`)
 }
 const layer=oval(details,nose,0,-3,179,21,10.4,8.3)
 for(let i=0;i<layer.geometry.attributes.position.count;i++){
  let p=layer.geometry.attributes.position;p.setX(i,p.getX(i)*(.86+p.getY(i)*.62))
 }
 for(let s of [-1,1]){
  let eye=oval(details,iris,s*46,43.5,105,20.4,15.1,19.5);eyes.push(eye)
  eye.rotation.z=s*.232
  const rim=oval(details,ink,s*46,43,103.5,22,15.5,18.8);rim.rotation.z=s*.233
  line(details,ink,[[s*22,37,121],[s*35,51,122],[s*52,55,120],[s*70,51,108]],1.96)
  line(details,ink,[[s*22,37,121],[s*36,31,121],[s*56,34,119],[s*70,51,108]],1.46)
  oval(details,ink,s*12,-3.9,185.5,6.1,2.55,2.1).rotation.z=s*.45
  line(details,ink,[[0,-43,161],[s*13,-45,161],[s*35,-43,150],[s*46,-36,134]],1.3)
  // Set each follicle on the rounded whisker pad.
  for(let j=0;j<4;j++)for(let k=0;k<4;k++){
   let x=15+7.7*k+j*.98,y=-15-j*6+1.35*k,z=145+31.4*Math.sqrt(Math.max(.1,1-((x-23)/33)**2-((y+22)/32)**2))-(x-24)*.18
   oval(details,shade,s*x,y,z,.98,.92,1.73)
   if(k>0)line(details,whisker,[[s*x,y,z-4],[s*(x+24),y+4,z+6],[s*(75+k*7),y+12-j*4,z+9-k*4],[s*(108+k*13-j*4),y-4-j*10+k*8,z-8-k*9]],.19)
  }
 }
 const ring=part(details,new T.TorusGeometry(12,2.08,9,32),steel,119,114,18);ring.rotation.y=-.86
 part(details,new T.TorusGeometry(9,1.58,8,32),steel,122,126,13).rotation.y=-.9
 return {head,coat,eyes,bind}
}
function strip(root,n,m){
 const g=new T.BufferGeometry(),idx=[],color=[],uv=[]
 for(let i=0;i<=n;i++)for(let j=0;j<=16;j++){
  let a=17*i+j
  if(i<n&&j<16)idx.push(a,a+1,a+17,a+1,a+18,a+17)
  uv.push(j/16,i/n)
  const v=i/n,light=Math.sin(v*56+Math.sin(j*.392)*.49)>.22||v>.914
  const col=new T.Color(light?0x412a22:0xad7341);color.push(col.r,col.g,col.b)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(3*color.length/3),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(idx)
 let o=part(root,g,m);o.frustumCulled=false
 return points=>{
  const curve=new T.CatmullRomCurve3(points),axis=curve.computeFrenetFrames(n,false),p=g.attributes.position
  for(let i=0;i<=n;i++){
   const mid=curve.getPointAt(i/n),r=.037*(1-.4*i/n)*Math.sqrt(clamp((n-i)/3,0,1))
   for(let j=0;j<=16;j++){
    const a=j*Math.PI/8,q=mid.clone().addScaledVector(axis.normals[i],r*Math.cos(a)).addScaledVector(axis.binormals[i],r*Math.sin(a))
    p.setXYZ(i*17+j,q.x,q.y,q.z)
   }
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
}
function hock(root,skin){
 const g=new T.BufferGeometry(),n=22,m=32,pos=[],uv=[],ix=[]
 for(let i=0;i<=n;i++)for(let k=0;k<=m;k++){
  pos.push(0,0,0);uv.push(k/m,i/n)
  let j=i*(m+1)+k
  if(i&&k)ix.push(j-m-2,j-m-1,j,j-m-2,j,j-1)
 }
 g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 let obj=part(root,g,skin);obj.frustumCulled=false
 const rad=[.022,.056,.064,.064,.061,.06,.061,.062,.061,.057,.053,.05,.047,.046,.047,.05,.049,.048,.048,.048,.05,.054,.036]
 return (hide,size,k,h,a,angle)=>{
  obj.visible=!hide
  if(hide)return
  const mid=k.clone().lerp(h,.42).add(v(0,0,-.014))
  const curve=new T.CatmullRomCurve3([k.clone().add(v(0,.083,0)),k,mid,h.clone().add(v(0,.042,.015)),h,h.clone().lerp(a,.65),a])
  const buf=g.attributes.position
  for(let i=0;i<=n;i++){
   const p=curve.getPointAt(i/n),t=curve.getTangentAt(i/n)
   const x=v(Math.cos(angle),0,-Math.sin(angle)).projectOnPlane(t).normalize(),z=v().crossVectors(t,x).normalize()
   for(let j=0;j<=m;j++){
    const a=j*Math.PI*2/m,q=p.clone().addScaledVector(x,Math.cos(a)*rad[i]*size).addScaledVector(z,Math.sin(a)*rad[i]*size*1.16)
    buf.setXYZ(i*(m+1)+j,q.x,q.y,q.z)
   }
  }
  buf.needsUpdate=true;g.computeVertexNormals()
 }
}
export function companion(actor,data){
 const {root,mesh}=actor,creature=new T.Group();root.add(creature)
 const {head,coat,eyes,bind}=felineHead(data);creature.add(head)
 const tail=strip(creature,60,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9}))
 const fur=mat(0x704528),sock=mat(0x4e3526),toe=mat(0x976239),claw=mat(0x272321,.38)
 
 const pelt=mat(0xbf8b52);pelt.side=T.DoubleSide
 pelt.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec2 furV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfurV=uv;')
  sh.fragmentShader='varying vec2 furV;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float h=furV.y*28.+cos(6.283*furV.x)*1.55+.37*sin(31.*furV.x+furV.y*7.);
  float dark=smoothstep(.23,.69,sin(h)+.24*sin(29.*h));
  diffuseColor.rgb*=mix(vec3(.98,.82,.76),vec3(.16,.114,.133),dark);
  diffuseColor.rgb*=.7+.31*fract(sin(dot(floor(furV*vec2(470.,292.)),vec2(42.5,34.1)))*67273.777);
  `)
 }
 const legs=[-1,1].map(sign=>{
  const paw=new T.Group(),drawLeg=hock(creature,pelt);creature.add(paw)
  oval(paw,fur,0,.06,.036,.072,.061,.093)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.037,z=.102+.02*(1-Math.abs(i-1.5))
   oval(paw,toe,x,.034,z,.024,.036,.053)
   const point=part(paw,new T.ConeGeometry(.009,.037,10),claw,x,.024,z+.054)
   point.rotation.x=1.82
  }
  const cuff=part(creature,new T.LatheGeometry([[.052,-.033],[.066,-.026],[.075,-.021],[.076,.015],[.079,.021],[.074,.028],[.067,.035]].map(v=>new T.Vector2(...v)),32),mat(0x392c26))
  const rim=part(cuff,new T.TorusGeometry(.075,.0028,6,32),steel);rim.rotation.x=1.5708;rim.position.y=.011
  return (p,h,k,angle,size,boot,pants)=>{
   cuff.visible=pants&&!boot
   cuff.position.copy(k).lerp(h,.461);cuff.quaternion.setFromUnitVectors(unitY,k.clone().sub(h).normalize())
   cuff.scale.set(size*1.03,size,size*1.138)
   paw.visible=!boot
   paw.position.copy(p);paw.rotation.y=angle;paw.scale.setScalar(size)
   const a=p.clone().add(v(0,.063*size,.008)),d=h.clone().sub(a)
   drawLeg(boot,size,k,h,a,angle)
  }
 })
 const base=mesh.skin.material,skin=base.clone();skin.map=skin.bumpMap=null;skin.color.set(0xc4966b);skin.roughness=.84
 skin.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 restPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPos=position;')
  shader.fragmentShader='varying vec3 restPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float grit=fract(sin(dot(floor(restPos*vec3(740.,461.,801.)),vec3(37.5,49.3,27.2)))*77513.53);
  float a=sin(72.*restPos.y+sin(27.*restPos.x)+restPos.z*25.+sin(restPos.x*73.+restPos.z*23.)*.34)+.26*cos(34.*restPos.y)+.23*grit;
  diffuseColor.rgb*=.72+.37*grit;
  diffuseColor.rgb*=mix(vec3(.26,.24,.27),vec3(.94,.79,.66),smoothstep(.31,.73,a)*-.84+.89);
  `)
 }
 return {legs,head,set(st){
   creature.visible=st.race===1;mesh.skin.material=st.race===1?skin:base
   coat.color.set(st.hair?0xd0ddff:0xfff4e1)
   if(st.hair){coat.color.setRGB(.69,.88,1.38)}
   head.children[1].material.color.copy(coat.color)
  },animate(st,t,hip,hq,hPos,look,level,blink,scale,attach,cq){
   head.visible=!st.helm
   scale*=.913
   head.scale.setScalar(scale);head.quaternion.copy(look)
   head.position.copy(hPos).add(v(0,.002,.013).applyQuaternion(look))
   bind(attach,cq,scale)
   eyes.forEach(o=>o.scale.y=15.1*(1-blink*.885))
   const base=hip.clone().add(v(0,-.027,-.104).applyQuaternion(hq))
   const arc=(x,y,z,i)=>v(x+(.064+.145*i)*Math.sin(t*1.62-i*2.6)+level*i*.23,y+.045*i*Math.cos(t*1.7-i),z).multiplyScalar(scale).applyQuaternion(hq).add(base)
   tail([base,arc(-.08,-.04,-.17,.06),arc(-.24,-.19,-.37,.23),arc(-.39,-.42,-.433,.43),arc(-.56,-.49,-.385,.63),arc(-.676,-.398,-.25,.81),arc(-.685,-.237,-.21,1)])
  }}
}
