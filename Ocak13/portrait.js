import {coiffure} from './fibres.js'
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
    outgoingLight+=vec3(.72,.84,.91)*1.48*exp(-1.1*pow(length((d-vec2(-.28,.184))*vec2(6.8,7.)),2.));
    #include <opaque_fragment>`)
  }
  let o=new T.Mesh(new T.SphereGeometry(.38,52,38),mat)
  o.position.set(.603*sign,1.55,1.417);parent.add(o)
 }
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
 const blink={value:0},gaze={value:new T.Vector2()},beard={value:1},cropped={value:0}
 mat.onBeforeCompile=s=>{
  frag(s)
  s.vertexShader='attribute vec3 roots; varying vec3 growthMask;\n'+s.vertexShader.replace('localP=position;', 'localP=position;growthMask=roots;')
  s.fragmentShader='varying vec3 growthMask;\n'+s.fragmentShader
  Object.assign(s.uniforms,{blink,beard,cropped,grit:{value:grain},spec:{value:spec}})
  s.fragmentShader=vs+'uniform sampler2D spec,grit;uniform float blink,beard,cropped;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 p=localP; float x=abs(p.x),y=p.y,z=p.z;
  vec2 sampleAt=(p.xy+vec2(.61,.37)*z);
  float noise1=texture2D(grit,sampleAt*.275).r-.5;
  float noise2=texture2D(grit,sampleAt*.062).b-.5;
  diffuseColor.rgb*=1.+.16*noise1+.144*noise2;
  float contour=.12+1.98*smoothstep(-1.61,-.14,z)-.55*smoothstep(.31,.73,z)+.83*smoothstep(.73,1.25,z)+.56*smoothstep(1.26,1.81,z)
     +.065*sin(4.*p.x+.3)*smoothstep(1.,1.62,z)-.13*exp(-7.*x*x)+.028*sin(17.*p.x+3.*z);
  float hairline=smoothstep(-.195,.154,y-contour+.102*noise1+.077*noise2)*(1.-smoothstep(1.578,1.68,x));
  float depth=hairline*(1.-cropped*.33*(1.-smoothstep(0.,.438,y-contour)));
  
  float tuft=smoothstep(.0,.872,max(growthMask.g,growthMask.b)+.092*noise2+.027*noise1);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.013,.0093)*(1.+.26*noise1+.12*noise2),depth*.991);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.014,.009)*(1.+.20*noise1),beard*tuft*.965);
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
   diffuseColor.rgb*=1.-.39*(1.-smoothstep(.028,.103,browArch+.042*noise2))*(1.-smoothstep(1.11,1.71,abs(a)));
   diffuseColor.rgb*=1.-.55*exp(-pow(abs((y-1.57)/.292),2.)-a*a*.575);
   float cleft=abs(p.x+.804-.27*(y-1.49)+.011*noise2);
   float mark=(1.-smoothstep(.0,.025,cleft))*smoothstep(.865,1.241,y)*(1.-smoothstep(1.953,2.326,y));
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.61,.87,.77),mark);
  }
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(.665-.223*texture2D(spec,vMapUv).r+.152*noise1,.446,.81);`)
  .replace('#include <opaque_fragment>',`
    float cover=max(depth,tuft*beard);
    outgoingLight=mix(outgoingLight,(reflectedLight.directDiffuse*.52+diffuseColor.rgb*.57+reflectedLight.indirectDiffuse*.81),cover);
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
 const [hair,whiskers]=coiffure(root,g)
 return {update(st){
  root.visible=st.scan&&!st.helm&&st.race===0&&st.sex===0
  if(!root.visible)return
  beard.value=st.beard?1:0;whiskers.visible=!!st.beard
  cropped.value=hair.morphTargetInfluences[0]=st.hair?1:0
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
