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
  const mat=new T.MeshPhysicalMaterial({color:0xefdacc,roughness:.44,clearcoat:.065,clearcoatRoughness:.29})
  mat.onBeforeCompile=s=>{
   frag(s)
   s.uniforms.gaze=gaze;s.uniforms.closing=blink
   s.uniforms.sideEye={value:sign}
   s.fragmentShader=vs+'uniform float sideEye,closing; uniform vec2 gaze;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    // Only the lids cut the aperture. The iris and sclera stay continuous
    // under them, even in profile and throughout a blink.
    float dx=(localP.x*sideEye-.05)/.265;
    if(localP.z<0.||abs(dx)>1.23||abs(localP.y)>.172)discard;
    vec2 d=(localP.xy-vec2(.031*sideEye,.009)-gaze)/.112;
    float r=length(d),a=atan(d.y,d.x);
    float w=sin(79.*a+4.*sin(57.*a)+6.*r)+sin(a*135.-1.2*r)+.5*sin(27.*a-2.*r);
    vec3 iris=mix(vec3(.092,.053,.018),vec3(.186,.201,.135),smoothstep(.43,.81,r));
    iris*=.79+.17*w;
    iris=mix(vec3(.004,.003,.002),iris,smoothstep(.30,.38,r))*(1.-.91*smoothstep(.74,1.,r));
    diffuseColor.rgb=mix(iris,diffuseColor.rgb*.57,smoothstep(.94,1.026,r));
    diffuseColor.rgb*=.91-.57*smoothstep(-.026,.113,localP.y+.042*dx*dx+.06*closing);
    `).replace('#include <opaque_fragment>',`
    outgoingLight*=.805-.635*smoothstep(.33,1.03,abs(dx));
    outgoingLight+=vec3(.72,.84,.91)*1.1*exp(-1.1*pow(length((d-vec2(-.273,.193))*vec2(6.8,7.)),2.));
    #include <opaque_fragment>`)
  }
  let o=new T.Mesh(new T.SphereGeometry(.418,64,44),mat)
  o.position.set(.552*sign,1.549,1.44);parent.add(o)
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
  // Blend the scanned lids onto the same curvature as the cornea, with
  // a small thickness for the rim. No floating black gap at grazing angles.
  const ex=Math.abs(x)-.552,ey=y-1.549
  const socket=(1-S(Math.hypot((ex-.05)/.343,ey/.209),.94,1.33))*S(z,1.46,1.69)
  z+=socket*(1.466+Math.sqrt(Math.max(.006,.418**2-ex**2-ey**2))-z)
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
   float a=(x-.602)/.265,b=y-1.549-.014*a;
   float shape=pow(max(0.,1.-a*a),.78);
   float lo=-.071*shape*(1.+.21*a);
   float hi=mix(.073*shape*(1.-.21*a),lo,blink);
   if(abs(a)<1. && b<hi&&b>lo)discard;
   float eye=1.-smoothstep(.85,1.09,abs(a));
   float lash=(1.-smoothstep(.002,.023,abs(b-hi)))*eye;
   float lid=abs(b-hi-.058*shape*(1.-blink));
   diffuseColor.rgb*=1.-.53*lash;
   diffuseColor.rgb*=1.-.32*eye*(1.-smoothstep(.002,.029,lid));
   diffuseColor.rgb*=1.-.17*eye*(1.-smoothstep(0.,.024,abs(b-lo)));
   float browArch=abs(y-1.928-.105*a+.087*a*a);
   diffuseColor.rgb*=1.-.39*(1.-smoothstep(.028,.103,browArch+.042*noise2))*(1.-smoothstep(1.11,1.71,abs(a)));
   diffuseColor.rgb*=1.-.34*exp(-pow(abs((y-1.57)/.292),2.)-a*a*.575);
  }
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(.665-.223*texture2D(spec,vMapUv).r+.152*noise1,.446,.81);`)
  .replace('#include <opaque_fragment>',`
    if(z>1.5){
     float a=(x-.602)/.265,b=y-1.549-.014*a;
     float sh=pow(max(0.,1.-a*a),.78);
     float rim=mix(.073*sh*(1.-.21*a),-.071*sh*(1.+.21*a),blink);
     float lid=1.-smoothstep(.72,1.15,length(vec2(a,b*6.5)));
     outgoingLight=mix(outgoingLight,reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,.95*lid);
     outgoingLight*=1.-.57*(1.-smoothstep(.001,.023,abs(b-rim)))*(1.-smoothstep(.8,1.04,abs(a)));
    }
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
 },tick(t,action,closing){blink.value=closing;gaze.value.set(.004*Math.sin(1.93*t)+action*.006,.002+.003*Math.sin(1.6*t)-action*.011)}}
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
