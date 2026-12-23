// Original scan credit and terms in LeePerrySmith_License.txt (CC BY 3.0).
// Work in scan coordinates until binding so eyelids and follicles share a frame.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const V=(...a)=>new T.Vector3(...a),S=T.MathUtils.smoothstep
const vs='varying vec3 localP;\n'
const frag=(s)=>{s.vertexShader=vs+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')}
function eyes(parent,blink,gaze){
 for(const sign of [-1,1]){
  const mat=new T.MeshPhysicalMaterial({color:0xe7c5a1,roughness:.52,clearcoat:.10,clearcoatRoughness:.39})
  mat.onBeforeCompile=s=>{
   frag(s)
   s.uniforms.gaze=gaze;s.uniforms.closing=blink
   s.uniforms.sideEye={value:sign}
   s.fragmentShader=vs+'uniform float sideEye,closing; uniform vec2 gaze;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float dx=localP.x*sideEye/.266;
    if(abs(dx)>1.12||localP.z<0.)discard;
    float shape=pow(max(0.,1.-dx*dx),.76);
    float h=localP.y-.024*dx;
    if(h<-.069*shape-.01||h>(.081-.139*closing)*shape+.01)discard;
    vec2 d=(localP.xy-vec2(.006*sideEye,.010)-gaze)/.114;
    float r=length(d),a=atan(d.y,d.x);
    float w=sin(79.*a+4.*sin(57.*a)+6.*r)+sin(a*135.-1.2*r)+.5*sin(27.*a-2.*r);
    vec3 iris=mix(vec3(.092,.053,.018),vec3(.18,.235,.17),smoothstep(.43,.81,r));
    iris*=.79+.17*w;
    iris=mix(vec3(.004,.003,.002),iris,smoothstep(.30,.38,r))*(1.-.91*smoothstep(.74,1.,r));
    diffuseColor.rgb=mix(iris,diffuseColor.rgb*.55,smoothstep(.96,1.04,r));
    diffuseColor.rgb*=.77-.6*smoothstep(-.02,.095,localP.y);
    `).replace('#include <opaque_fragment>',`
    outgoingLight*=.82-.62*smoothstep(.41,1.,abs(dx));
    outgoingLight+=vec3(.72,.84,.91)*.89*exp(-1.1*pow(length((d-vec2(-.32,.32))*vec2(6.,9.)),2.));
    #include <opaque_fragment>`)
  }
  let o=new T.Mesh(new T.SphereGeometry(.38,52,38),mat)
  o.position.set(.603*sign,1.55,1.417);parent.add(o)
 }
}
function growth(head,g){
 let seed=24
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
 const p=g.attributes.position,n=g.attributes.normal,ii=g.index.array
 const positions=[],colors=[],bases=[],tints=[]
 function fiber(a,b,c,r,col,facial){
  const d=b.clone().sub(a).normalize()
  const u=d.clone().cross(V(rnd()-.5,rnd()-.5,rnd()-.5)).normalize().multiplyScalar(r)
  const pos=facial?bases:positions,cl=facial?tints:colors
  const pt=(v,k,l)=>{pos.push(v.x+k*u.x,v.y+k*u.y,v.z+k*u.z);cl.push(col.r*l,col.g*l,col.b*l)}
  pt(a,-1,.21);pt(a,1,.21);pt(b,-.7,.79)
  pt(b,-.7,.79);pt(a,1,.21);pt(b,.7,.79)
  pt(b,-.7,.79);pt(b,.7,.79);pt(c,0,1.3)
 }
 for(let i=0;i<ii.length;i+=3){
  const pa=V().fromBufferAttribute(p,ii[i]),pb=V().fromBufferAttribute(p,ii[i+1]),pc=V().fromBufferAttribute(p,ii[i+2])
  const n0=V().fromBufferAttribute(n,ii[i]),n1=V().fromBufferAttribute(n,ii[i+1]),n2=V().fromBufferAttribute(n,ii[i+2])
  const count=Math.min(220,pa.clone().sub(pb).cross(pc.clone().sub(pa)).length()*433+rnd())
  for(let j=1;j<=count;j++){
   let u=rnd(),v=rnd()
   if(u+v>1){u=1-u;v=1-v}
   const pos=pa.clone().multiplyScalar(1-u-v).addScaledVector(pb,u).addScaledVector(pc,v)
   const N=n0.clone().multiplyScalar(1-u-v).addScaledVector(n1,u).addScaledVector(n2,v).normalize()
   const {x,y,z}=pos,X=Math.abs(x),k=x<0?-1:1
   const line=.48+1.74*S(z,-1.46,1.1)+.57*S(z,1.12,1.67)+.21*S(X,.1,1.03)+.044*Math.sin(x*9)
   let hair=y>line+.149*(rnd()-.5)&&X<1.66
   const lip=y>.055-.15*X&&y<.334-.19*X&&X<.703&&z>1.63&&y>.104-.195*X
   const jaw=y<-.086+.88*X+.087*Math.sin(5*X)+.128*(rnd()-.5)&&y>-.88+.323*X&&z>.88-.48*X&&X<1.35&&!(X<.685&&Math.abs(y-.033)<.207-.104*X)
   if(!hair&&!lip&&!jaw)continue
   if(!hair&&(N.z<.04||rnd()>.88))continue
   const top=S(y,2.36,3.48),strand=Math.sin(21*x+4*y+6*z)
   const length=hair?(.225+top*.54)*(.56+rnd()*.43+.137*strand):lip?.036+rnd()*.076:(.28+.72*rnd())*(.076+.066*S(1-X,0,.9))
   const dir=hair?V(-.71+Math.sin(5*y+2*x)*.22+.18*strand,.61+.12*strand,-1.21):V(lip?k*.51+(rnd()-.5)*.44:-x*.39+.4*(rnd()-.5),-1,.11)
   if(hair)dir.projectOnPlane(N).normalize().addScaledVector(N,.349+.043*strand)
   else dir.normalize().addScaledVector(N,.42)
   const base=pos.clone().addScaledVector(N,-.009)
   const mid=pos.clone().addScaledVector(dir,.54*length).addScaledVector(N,.017)
   const end=pos.clone().addScaledVector(dir,length).addScaledVector(N,hair?-.226*length:-.01)
   end.x+=.026*(rnd()-.5)
   const color=new T.Color(rnd()<(hair?.004:.028)?0x676065:0x36261f).multiplyScalar(.24+1.25*rnd())
   fiber(base,mid,end,(hair?.013:.0081)*(.53+.48*rnd()),color,!hair)
  }
 }
 const add=(p,c)=>{
  const f=new T.BufferGeometry()
  f.setAttribute('position',new T.Float32BufferAttribute(p,3));f.setAttribute('color',new T.Float32BufferAttribute(c,3));f.computeVertexNormals()
  const m=new T.Mesh(f,new T.MeshStandardMaterial({vertexColors:true,roughness:.925,side:T.DoubleSide}))
  m.castShadow=m.receiveShadow=true;head.add(m);return m
 }
 return [add(positions,colors),add(bases,tints)]
}
export async function portrait(actor,raw,images,grain){
 const load=async(buf,i)=>{
  const url=URL.createObjectURL(new Blob([buf],{type:'image/jpeg'}))
  const map=await new T.TextureLoader().loadAsync(url)
  URL.revokeObjectURL(url);map.flipY=true;map.anisotropy=4
  if(!i)map.colorSpace=T.SRGBColorSpace
  return map
 }
 const [map,normalMap,spec]=await Promise.all(images.map(load))
 const model=await new GLTFLoader().parseAsync(raw,'')
 let g
 model.scene.traverse(o=>{if(o.isMesh)g=o.geometry.clone()})
 const pp=g.attributes.position
 for(let i=0;i<pp.count;i++){
  let x=pp.getX(i)+.098,y=pp.getY(i),z=pp.getZ(i)
  // Form a stronger jaw, flatter temples and contracted brow.
  x*=1+.104*(1-S(y,.25,1.42))
  const brow=S(z,1.37,1.94)*Math.exp(-(((y-1.975)/.181)**2))*(1-S(Math.abs(x),.23,1.1))
  y-=.082*brow;z+=.068*brow
  const neck=1-S(y,-1.91,-.73)
  const radial=Math.hypot(x,z+.345)
  const a=1-neck+neck*.985/Math.max(.25,radial)
  pp.setXYZ(i,x*a,y,(z+.345)*a-.345)
 }
 let idx=[];const inds=g.index.array
 for(let j=0;j<inds.length;j+=3){
  const a=inds[j],b=inds[j+1],c=inds[j+2]
  if(Math.min(pp.getY(a),pp.getY(b),pp.getY(c))> -2.12)idx.push(a,b,c)
 }
 g.setIndex(idx);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.81,-.81),roughness:.52,color:0xe9d3bd})
 const blink={value:0},gaze={value:new T.Vector2()},beard={value:1}
 mat.onBeforeCompile=s=>{
  frag(s)
  Object.assign(s.uniforms,{blink,beard,grit:{value:grain},spec:{value:spec}})
  s.fragmentShader=vs+'uniform sampler2D spec,grit;uniform float blink,beard;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 p=localP; float x=abs(p.x),y=p.y,z=p.z;
  vec2 sampleAt=(p.xy+vec2(.61,.37)*z);
  float noise1=texture2D(grit,sampleAt*.275).r-.5;
  float noise2=texture2D(grit,sampleAt*.062).b-.5;
  float line=.48+1.74*smoothstep(-1.46,1.1,z)+.57*smoothstep(1.12,1.67,z)+.21*smoothstep(.1,1.03,x)+.044*sin(p.x*9.);
  diffuseColor.rgb*=1.+.28*noise1+.255*noise2;
  diffuseColor.rgb*=1.-.966*smoothstep(-.068,.218,p.y-line+noise2*.092);
  float whisker=(1.-smoothstep(.0,.27,y+.086-.88*x-.087*sin(5.*x)+noise2*.168))*smoothstep(.66,1.,z+.38*x)*(1.-smoothstep(1.18,1.45,x))*smoothstep(-.82,-.55,y);
  whisker*=smoothstep(.165,.32,abs(y-.033)+.25*x);
  float stash=smoothstep(.01,.167,y+.29*x)*(1.-smoothstep(.266,.495,y+.19*x))*(1.-smoothstep(.586,.775,x))*smoothstep(1.49,1.73,z);
  whisker=max(whisker,.8*stash);
  
  diffuseColor.rgb*=1.-beard*.716*whisker;
  if(z>1.2){
   float a=(x-.603)/.266,b=y-1.55-.024*a;
   float shape=pow(max(0.,1.-a*a),.76);
   float hi=(.081-.139*blink)*shape,lo=-.069*shape;
   if(abs(a)<1. && b<hi&&b>lo)discard;
   float ridge=min(abs(b-hi),abs(b-lo));
   float eye=1.-smoothstep(.94,1.13,abs(a));
   diffuseColor.rgb*=1.-.68*eye*(1.-smoothstep(.003,.035,ridge));
   float upperLid=abs(b-hi-.069*shape);
   diffuseColor.rgb*=1.-.61*eye*(1.-smoothstep(0.,.021,upperLid));
   diffuseColor.rgb*=1.-.44*eye*(1.-smoothstep(0.,.054,abs(b-lo+.092*shape)));
   float browArch=abs(y-1.928-.105*a+.087*a*a);
   diffuseColor.rgb*=1.-.72*(1.-smoothstep(.028,.103,browArch+.042*noise2))*(1.-smoothstep(1.11,1.71,abs(a)));
   diffuseColor.rgb*=1.-.55*exp(-pow(abs((y-1.57)/.292),2.)-a*a*.575);
   float cleft=abs(p.x+.804-.27*(y-1.49)+.011*noise2);
   float mark=(1.-smoothstep(.0,.025,cleft))*smoothstep(.865,1.241,y)*(1.-smoothstep(1.953,2.326,y));
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.61,.87,.77),mark);
  }
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(.665-.223*texture2D(spec,vMapUv).r+.152*noise1,.446,.81);`)
  .replace('#include <opaque_fragment>',`
    outgoingLight+=vec3(.292,.078,.044)*reflectedLight.indirectDiffuse*pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.);
    #include <opaque_fragment>`)
 }
 const root=new T.Group(),skin=new T.Mesh(g,mat)
 root.position.set(0,1.65,.035);root.scale.set(.0507,.051,.0507)
 actor.face.add(root);root.add(skin);skin.castShadow=false;skin.receiveShadow=true
 // Back the open sockets and the mouth even at grazing view angles.
 const dark=new T.MeshStandardMaterial({color:0x2f1512,roughness:.95})
 for(const i of [-1,0,1]){
  const o=new T.Mesh(new T.SphereGeometry(1,36,20),dark)
  if(i){
   o.position.set(.6*i,1.54,1.34);o.scale.set(.359,.195,.182)
  }else{
   o.position.set(.02,.062,1.849);o.scale.set(.573,.191,.236)
  }
  root.add(o)
 }
 eyes(root,blink,gaze)
 const [hair,whiskers]=growth(root,g)
 return {update(st){
  root.visible=st.scan&&!st.helm&&st.race===0&&st.sex===0
  if(!root.visible)return
  beard.value=st.beard?1:0;whiskers.visible=!!st.beard;hair.visible=!st.hair
  for(const o of actor.face.children)if(o!==root)o.visible=false
 },tick(t,action,closing){blink.value=closing;gaze.value.set(.012*Math.sin(1.93*t)+action*.01,.004+.009*Math.sin(1.6*t))}}
}
// A folded, woven lining underneath the gorget follows the armor slot.
export function cowl(mount,grain){
 const cloth=new T.MeshStandardMaterial({color:0x592014,roughness:.974,side:T.DoubleSide})
 cloth.onBeforeCompile=s=>{
  s.uniforms.weave={value:grain}
  s.vertexShader='varying vec3 fold;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfold=position;')
  s.fragmentShader='varying vec3 fold;uniform sampler2D weave;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float n=texture2D(weave,vec2(fold.x+fold.z*.682,fold.y)*.74).r-.5;
   float lint=sin(fold.y*1196.+sin(fold.z*3.)+sin(fold.x*41.));
   diffuseColor.rgb*=.85+.38*n+.089*lint;`)
 }
 for(let i=0;i<4;i++){
  const g=new T.TorusGeometry(1,.23,18,112),p=g.attributes.position
  for(let j=0;j<p.count;j++){
   const a=Math.atan2(p.getY(j),p.getX(j)),r=Math.hypot(p.getY(j),p.getX(j))
   const rr=.088+i*.013+.005*Math.sin(a*4+i)+.002*Math.sin(9*a+i)+.147*(r-1)
   const z=rr*Math.sin(a),h=1.597-.019*i+.021*Math.cos(2*a+i*.736)-.281*z+.135*p.getZ(j)
   p.setXYZ(j,4*rr*Math.cos(a),h*4,4*(.008+z*.94))
  }
  g.computeVertexNormals()
  const m=new T.Mesh(g,cloth);m.castShadow=m.receiveShadow=true;mount.add(m)
 }
}
