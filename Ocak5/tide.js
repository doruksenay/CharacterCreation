// The tide drake. Distances in metres, +Z along the bridge of the nose.
import * as T from 'three'
import {V,pi,sin,cos,material,group,mesh,orb,panel,tube,batch} from './forge.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {lerp,clamp,smoothstep:ss}=T.MathUtils
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const tip=(...a)=>V(...a)
const mix=(a,b,u)=>a.clone().lerp(b,u)
const carbon=material(0x040914,.22,.429),cobalt=material(0x0b234b,.393,.427),edge=material(0x20507a,.451,.328)
const membrane=material(0x0d2940,.43,.443),lip=material(0x161527,.191,.401),mouth=material(0x261322,.037,.42),gum=material(0x56232a,.08,.337)
const tooth=material(0xaca487,.117,.357),ink=material(0x080c16,.342,.266),iris=material(0xe9b538,.123,.199)
iris.emissive.setRGB(2.19,1.184,.019)
const vein=material(0x269594,.351,.265),glacier=material(0x218bd7,.44,.231),spark=material(0x7afffa,.22,.17)
vein.emissive.setRGB(.017,1.681,1.514);glacier.emissive.setRGB(.021,.713,2.494);spark.emissive.setRGB(.517,2.663,4.32)
function weather(m,tex,k){
 m.customProgramCacheKey=()=> 'tide_'+k
 m.onBeforeCompile=s=>{
  s.uniforms.noiseMap={value:tex}
  s.vertexShader='varying vec3 point; varying vec3 vdir;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n point=position;vdir=normal;')
  s.fragmentShader='varying vec3 point; varying vec3 vdir;uniform sampler2D noiseMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 grainP=point.zy+point.x*vec2(.494,.853);
   vec3 n=texture2D(noiseMap,grainP*vec2(.326,.649)).rgb;
   vec3 n2=texture2D(noiseMap,grainP*.048).rgb;
   float a=texture2D(noiseMap,grainP*.009).g;
   float stria=sin(441.*grainP.y+121.*grainP.x+n2.x*2.);
   float layer=n.x*.247+n2.y*.471+a*.51+stria*.054;
   diffuseColor.rgb*=.368+layer;
   diffuseColor.rgb+=vec3(.016,.053,.097)*smoothstep(.86,1.08,layer);
   ${k?`float ir=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),3.1);
   totalEmissiveRadiance+=vec3(.004,.047,.107)*ir*(layer+.33);`:''}
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.164*(n.g-.49)+.119*(n2.g-.5),.207,.784);')
 }
}
// Closed tapered spines with swept longitudinal ridges, an underside and an enamel tip.
function spine(o,m,points,aspect=.61,light=0,n=20,segs=12){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
 const pts=path.getSpacedPoints(n),radii=points.map(p=>p[3]),frames=path.computeFrenetFrames(n,false)
 const g=panel(o,m,n,segs,(u,v)=>{
  const i=Math.round(u*n),a=2*pi*v,k=u*(points.length-1),j=Math.min(points.length-2,Math.floor(k))
  const radius=lerp(radii[j],radii[j+1],k-j)*(1+.052*cos(61*u)+.09*cos(5*a+2*u))
  return pts[i].clone().addScaledVector(frames.normals[i],radius*cos(a)*aspect).addScaledVector(frames.binormals[i],radius*sin(a))
 },true)
 if(light){
  const route=pts.map((p,i)=>[...p.clone().addScaledVector(frames.normals[i],radii[0]*aspect*(1-i/n)*.91).toArray(),Math.max(.0001,light*(1-i/n)**.718)])
  tube(o,glacier,route,n,5)
 }
 return g
}
function articulated(parent,o,path){
 // Assign a longitudinal coordinate to the scales and spines using the same spline as the skin.
 const pts=path.getSpacedPoints(43)
 const anchors=[.047,.354,.71,1].map(t=>path.getPointAt(t))
 const bones=anchors.map(()=>new T.Bone())
 parent.add(...bones)
 const sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()))
 for(const m of o.children.slice()){
  const g=m.geometry,p=g.attributes.position
  const ids=new Uint16Array(p.count*4),wt=new Float32Array(ids.length),tmp=V()
  for(let i=0;i<p.count;i++){
   tmp.fromBufferAttribute(p,i)
   let best=Infinity,at=0,sum=0
   for(let k=0;k<pts.length;k++){
    const l=tmp.distanceToSquared(pts[k])
    if(l<best)best=l
   }
   for(let k=0;k<pts.length;k++){
    const w=Math.exp(-25*(tmp.distanceToSquared(pts[k])-best))
    at+=w*k/43;sum+=w
   }
   let j=clamp((at/sum-.06)*3.198,0,3),a=Math.min(Math.floor(j),2)
   ids[i*4]=a;ids[i*4+1]=a+1;wt[i*4]=1-(j-a);wt[i*4+1]=j-a
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.BufferAttribute(wt,4))
  const part=new T.SkinnedMesh(g,m.material)
  parent.add(part);part.bind(sk,new T.Matrix4());part.frustumCulled=false
  part.castShadow=part.receiveShadow=m.material!==spark&&m.material!==vein
 }
 return (i,rotation,shift)=>{
  const b=bones[i],base=anchors[i]
  b.quaternion.copy(rotation);b.position.copy(base).sub(base.clone().applyQuaternion(rotation)).add(shift)
 }
}
function throat(body,rnd){
 const o=group(),path=new T.CatmullRomCurve3([[0,1.69,.701],[0,1.918,1.126],[0,2.672,1.574],[0,3.518,1.677],[0,4.109,2.133],[0,4.282,2.859],[0,4.218,3.63]].map(p=>V(...p)))
 const width=t=>.452+.76*(1-ss(t,.012,.896))+.052*sin(8*t)
 const point=(t,a,puff=0)=>{
  const k=clamp(t,0,1),c=path.getPointAt(k),v=path.getTangentAt(k),normal=V(0,-v.z,v.y)
  return c.addScaledVector(X,sin(a)*(width(k)+puff)).addScaledVector(normal,cos(a)*(width(k)*1.054+puff))
 }
 panel(o,carbon,78,78,(u,v)=>point(u,2*pi*v,.014*cos(27*v*pi)*sin(92*u)))
 // Broad v-shaped ventral plates with a narrow internal seam of light.
 for(let i=0;i<15;i++){
  const t=.115+i*.053
  const plate=(u,v,h=0)=>{
   const a=(v-.5)*1.917,fold=Math.abs(2*v-1)
   const y=t+.078*u+.063*fold**1.17
   return point(y,a,.046+.044*u+.072*sin(pi*u)*(.27+.73*(1-fold))+.024*cos(a*4)+h)
  }
  panel(o,i%3?cobalt:edge,7,34,(u,v)=>plate(u,v))
  for(let k=0;k<2;k++){
   const c=Array.from({length:34},(_,j)=>[...plate(.952-.08*k,j/33,.037).toArray(),(.004+.012*sin(j*pi/33)**.65)*(k?.44:1)])
   tube(o,k?edge:vein,c,36,6)
  }
 }
 // Interleaved overlapping lanceolate scales over the neck, with keels and irregular edges.
 for(const s of [-1,1]){
  for(let k=0;k<10;k++){
   const a0=.838+k*.244
   for(let j=0;j<21;j++){
    let t0=.087+j*.041+(k%2)*.023
    const base=.034+.011*rnd()
    const cell=(u,v)=>{
     const a=(a0+(v-.5)*.324*(.96-.793*u**3)+.208*u)*s
     return point(t0+u*.067+.019*sin(v*pi)*u,a,base+.058*sin(v*pi)*(.52+.45*u)+.041*u)
    }
    panel(o,rnd()>.21?cobalt:edge,5,6,cell)
    if((k===1||k===4||k===6)&&j%2===0){
     const anchor=cell(.56,.457)
     orb(o,glacier,anchor.x,anchor.y,anchor.z,.026+rnd()*.023)
     orb(o,spark,anchor.x+s*.011,anchor.y+.008,anchor.z,.018)
    }
   }
  }
  for(let i=0;i<13;i++){
   const u=.162+.061*i,a=s*(2.327+.171*sin(i*.67)),p=point(u,a,.019)
   const t=path.getTangentAt(u),n=V(s*.591,.512,-.718)
   let h=.29+.133*sin(1.51*i)+.178*u
   const ctrl=(j,r)=>[...p.clone().addScaledVector(n,j*h).addScaledVector(t,j*.19).toArray(),r]
   spine(o,edge,[ctrl(0,.126),ctrl(.52,.086),ctrl(1.26,.003)],.51,.012,13,8)
  }
 }
 for(let i=0;i<12;i++){
  const u=.143+i*.066,p=point(u,pi,-.067),len=.439+.317*sin(i*.403)+.3*rnd()
  spine(o,cobalt,[[...p.toArray(),.229],[0,p.y+.272,p.z-.398,.15],[0,p.y+len*.98,p.z-.814,.045],[0,p.y+len+.128,p.z-.91,.001]],.53,.019)
 }
 batch(o)
 return articulated(body,o,path)
}
function cranium(skull,jaw,put,glow,rnd){
 const eyes=[],sclera=material(0x120d0a,.156,.17)
 put(skull,0);put(jaw,1)
 const tongue=group(jaw)
 orb(skull,mouth,0,-.314,.844,.318,.094,.988)
 orb(skull,mouth,0,-.318,.457,.372,.196,.463)
 orb(jaw,mouth,0,-.484,1.166,.246,.064,.895)
 tube(tongue,gum,[[0,-.43,.54,.158],[0,-.425,1.122,.152],[0,-.477,1.655,.097],[0,-.457,1.879,.009]],30,16,.19,.412)
 for(let s of [-1,1]){
  const mirror=ps=>ps.map(([x,...q])=>[s*x,...q])
  const blade=(ps,m=cobalt,r=.008,aspect=.6)=>spine(skull,m,mirror(ps),aspect,r)
  const line=(ps,m=edge)=>tube(skull,m,mirror(ps),24,7)
  // The long paired horns curve aft rather than growing from the forehead.
  blade([[.32,.314,.011,.234],[.467,.551,-.614,.201],[.577,.966,-1.38,.158],[.717,1.224,-2.155,.077],[.802,1.217,-2.922,.002]],edge,.027,.813)
  blade([[.251,.421,.208,.131],[.432,.64,-.406,.115],[.542,.86,-1.246,.061],[.648,.904,-1.776,.001]],cobalt,.014)
  blade([[.497,.244,.29,.197],[.726,.403,-.351,.161],[.969,.681,-.947,.096],[1.199,.702,-1.82,.001]],cobalt,.015)
  blade([[.522,.067,.056,.182],[.799,.087,-.484,.138],[1.076,.265,-.961,.091],[1.338,.225,-1.586,.001]],cobalt,.009)
  blade([[.467,-.189,.377,.147],[.756,-.188,-.236,.106],[1.019,-.19,-.781,.079],[1.22,-.276,-1.203,.002]],edge,.008)
  for(let i=0;i<6;i++){
   const a=.096+i*.096,h=.127+i*.084
   blade([[a,.254-h*.462,.898-i*.084,.103],[a+.153,.328+h*.27,.501-i*.129,.082],[a+.205,.385+h*.412,.259-i*.226,.001]],i%2?edge:cobalt,.006)
  }
  // Thin bevels run from the orbital rim into the cheek spines.
  for(let j=0;j<5;j++){
   const y=-.126-j*.048
   blade([[.347,y+.032,1.197-.048*j,.024],[.459,y+.049,.836,.059],[.623,y+.111,.403,.072],[.684,y+.135,.052,.062],[.939+j*.044,y+.12,-.531-j*.07,.001]],j%2?cobalt:edge,j===1?.009:0)
  }
  for(let i=0;i<5;i++){
   const y=.265+.047*i
   blade([[.078+i*.044,y,.628-i*.072,.075],[.139+i*.059,y+.17,.343-i*.144,.058],[.161+i*.074,y+.252,.103-i*.191,.001]],cobalt,.009)
  }
  line([[.289,.035,1.52,.009],[.342,.045,1.09,.015],[.47,.12,.806,.013],[.588,.201,.612,.006]])
  line([[.158,.007,1.775,.014],[.171,.063,1.208,.021],[.226,.178,.933,.018],[.366,.311,.553,.012]])
  blade([[.183,-.054,1.804,.059],[.195,.091,1.696,.033],[.196,.146,1.597,.001]],edge,.004)
  orb(skull,ink,s*.243,-.045,1.926,.037,.036,.115).rotation.y=.311*s
  line([[.215,-.024,2.049,.008],[.252,.009,1.966,.017],[.271,.018,1.851,.017],[.278,-.039,1.744,.004]])
  const eye=group(skull,s*.529,.078,.679)
  eye.rotation.set(0,s*.981,s*.179,'YXZ')
  orb(eye,sclera,0,0,0,.155,.083,.062)
  const globe=group(eye)
  orb(globe,iris,0,0,.027,.091,.053,.045)
  orb(globe,ink,0,0,.069,.015,.056,.009).rotation.z=-s*.146
  orb(globe,spark,-.027,.023,.069,.008)
  eyes.push(globe)
  tube(eye,carbon,[[-s*.139,.042,.023,.009],[-s*.052,.081,.048,.029],[s*.072,.052,.063,.021],[s*.148,-.031,.012,.006]],24,11)
  tube(eye,edge,[[-s*.145,.017,.028,.013],[-s*.047,-.062,.039,.014],[s*.081,-.051,.04,.009],[s*.147,-.03,.012,.003]],24,7)
  glow(eye,0,.007,.088,.255,0xffab1a,.314)
  const row=t=>[s*(.408-.188*ss(t,0,.71)+.049*ss(t,.68,.85)-.176*t**19),-.313-.079*t+.029*sin(6.47*(.744+t*1.363)),.744+t*1.363]
  const lipline=Array.from({length:32},(_,i)=>[...row(i/31),.037])
  tube(skull,lip,lipline,35,8)
  tube(jaw,lip,lipline.map(([x,y,z,r])=>[x*.927,y-.072,z-.029,r*.881]),34,8)
  for(let j=0;j<18;j++){
   const [x,y,z]=row(j/17),size=(j===13||j===4?.041:.019+.011*rnd()),l=size*(3.1+rnd()*.524)
   tube(skull,tooth,[[x,y+.012,z,size],[x*.983,y-l*.562,z+.007,size*.609],[x*.932,y-l,z-.034,.001]],9,8,.029)
   tube(jaw,tooth,[[x*.924,y-.093,z-.06,size*.81],[x*.954,y-.075+l*.28,z-.053,size*.574],[x*.928,y-.064+l*.602,z-.072,.001]],9,8,.02)
  }
  for(let j=0;j<7;j++){
   const x=.294-j*.007,z=.621+.178*j
   spine(jaw,cobalt,mirror([[x,-.449,z,.072],[x+.022,-.567,z-.094,.049],[x+.042,-.624,z-.229,.001]]),.59,j%3===0?.006:0,10,8)
  }
  for(let i=0;i<3;i++)spine(jaw,edge,mirror([[.066+i*.063,-.564,1.796-.091*i,.067],[.124+i*.064,-.745,1.694-.099*i,.043],[.163+i*.068,-.811,1.44-.114*i,.001]]),.66,.008)
 }
 // Graduated glow along the two horn spines.
 for(let side of [-1,1]){
  const sweep=[[.354,.48,-.03,.043],[.509,.766,-.644,.046],[.641,1.124,-1.415,.034],[.738,1.301,-2.18,.028],[.807,1.219,-2.899,.003]]
  tube(skull,glacier,sweep.map(([x,...p])=>[x*side,...p]),46,9)
  tube(skull,spark,sweep.map(([x,y,z,w])=>[(x+.014)*side,y+.027,z,w*.326]),42,6)
  for(let j=0;j<4;j++){
   const t=j/4
   spine(skull,edge,[[side*(.375+t*.221),.253+.341*t,.415-.749*t,.092],[side*(.463+t*.281),.522+.432*t,.066-.936*t,.053],[side*(.47+t*.317),.659+.597*t,-.061-1.115*t,.001]],.66,.005)
  }
 }
 for(let i=0;i<9;i++){
  const z=1.512-i*.229,y=.05+i*.053
  spine(skull,i%2?cobalt:edge,[[0,y-.114,z,.066],[0,y+.064+i*.023,z-.116,.06],[0,y+.105+i*.039,z-.193-i*.061,.001]],.6,.006)
 }
 batch(skull);batch(jaw)
 return (t,roar)=>{
  const blink=Math.pow(.5+.5*cos(t*1.326+1.244),271)
  for(let eye of eyes)eye.scale.y=1-.955*blink
  tongue.rotation.x=.023+roar*.057*sin(14*t)
 }
}
export function tide(scene,put,grain,wing,shadow,glow){
 let seed=18656
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
 const root=group(scene),body=group(root),skull=group(body),jaw=group(skull)
 const headOrigin=V(0,4.218,3.63)
 for(let m of [carbon,cobalt,edge,lip,tooth,mouth,gum,membrane])weather(m,grain,Number(m!==tooth&&m!==gum))
 put(body,4)
 const sway=throat(body,rnd)
 const breathe=condensate(skull,glow)
 const twitch=cranium(skull,jaw,put,glow,rnd)
 const wings=[-1,1].map(s=>wing(body,s,membrane))
 for(let i=0;i<15;i++){
  const t=i/14,z=1.343-4.549*t,y=3.749-.929*t+.417*sin(pi*t)
  spine(body,edge,[[0,y-.472,z,.194],[0,y+.172,z-.208,.131],[0,y+.493+.246*rnd(),z-.666,.001]],.616,.021,13)
 }
 const path=new T.CatmullRomCurve3([[0,2.293,-3],[-.3,1.425,-4.1],[-2.28,.755,-6.216],[-4.261,.481,-6.87],[-6.041,.326,-4.586],[-6.841,.285,-1.61],[-6.3,1.121,.073]].map(a=>V(...a)))
 const tail=group()
 const pt=t=>path.getPointAt(t)
 const ta=t=>1.119*(1-t)**1.126+.049
 const frames=path.computeFrenetFrames(96,false)
 panel(tail,cobalt,96,36,(t,u)=>{
  const k=Math.round(t*96),a=2*pi*u
  return pt(t).addScaledVector(frames.normals[k],cos(a)*ta(t)).addScaledVector(frames.binormals[k],sin(a)*ta(t))
 },true)
 for(let i=0;i<35;i++){
  const t=.071+.026*i,p=pt(t).addScaledVector(Y,ta(t)*.9),k=path.getTangentAt(t),r=ta(t)
  spine(tail,edge,[[...p.toArray(),r*.157],[...p.clone().addScaledVector(k,r*.178).addScaledVector(Y,r*.286).toArray(),r*.122],[...p.clone().addScaledVector(k,r*.6).addScaledVector(Y,r*.504).toArray(),.003]],.64,.008,10)
 }
 batch(tail)
 const waveTail=articulated(body,tail,path)
 for(let s of [-1,1]){
  // Layered scale guards and dark horn talons.
  for(let rear of [0,1])for(let j=0;j<4;j++){
   const x=rear?1.627+j*.153:1.829+j*.185,z=rear?-2.217:2.252
   spine(body,edge,[[x*s,.218,z,.117],[(x+.041*(j-1.5))*s,.151,z+.215,.101],[(x+.075*(j-1.5))*s,.028,z+.438,.003]],.829,.003)
  }
  for(let i=0;i<14;i++){
   let t=i/13,x=1.026+sin(t*pi)*.615,y=3.474-.992*t,z=.697-4*t
   spine(body,cobalt,[[x*s,y-.736,z,.211],[(x+.267)*s,y+.116,z-.219,.173],[(x+.634)*s,y+.298,z-.526,.014]],.53,.013,12)
  }
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
   const t=i/14,angle=j*.41+.11
   const y=2.668-t*2.04,x=1.244+.829*t+cos(angle)*(.484-.239*t),z=.43-.174*sin(pi*t)+1.008*t**2.36+sin(angle)*(.51-.213*t)
   const p=V(x*s,y,z),r=.123-.039*t
   spine(body,i%3?cobalt:edge,[[...p.toArray(),r],[(x+.027)*s,y+.14,z+.069,r*.87],[(x+.041)*s,y+.42,z-.168,.006]],.51,.002,9,8)
   if((j+i)%5===1)orb(body,glacier,x*s,y+.13,z+.07,.047)
  }
  shadow(root,2.09*s,1.887,2.6,3.6);shadow(root,1.869*s,-2.476,2.9,3.66)
 }
 shadow(root,0,-.36,12,10)
 batch(body)
 const light=new T.PointLight(0x1edeff,1.19,2.37);body.add(light)
 function update(t,roar,hurt,focus=false,bite=0){
  const w=sin(t*1.387),v=sin(t*.846),nod=cos(t*1.05+.417)
  const pitch=.096+.053*nod+.032*w-.368*roar-.162*hurt+.34*bite
  const yaw=(focus?-.157:0)+.128*v-.119*roar+.217*hurt
  const delta=V(.26*sin(t*.795),.099*w+.352*roar+.23*hurt-.86*bite,.132*nod-.295*roar-.434*hurt+.696*bite)
  const turn=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,-.074*sin(t*.762)-hurt*.181,'YXZ'))
  skull.position.copy(headOrigin).add(delta);skull.quaternion.copy(turn)
  body.scale.y=1+.017*sin(t*1.387-.62)+.018*roar
  for(let i=0;i<4;i++){
   const u=i/3
   sway(i,new T.Quaternion().slerp(turn,u*u),delta.clone().multiplyScalar(u).add(V(0,0,-.167*roar*sin(pi*u))))
   waveTail(i,new T.Quaternion().setFromEuler(new T.Euler(.106*u*sin(t*1.289-i),.108*u*cos(t*.896-i),0)),V(.319*u*sin(t*.914-i),Math.max(0,.211*u*sin(t*1.361-i)),.262*u*cos(t*.871-i)))
  }
  jaw.rotation.x=.132+.029*sin(t*2.91)+.368*roar+.136*hurt-.407*bite
  jaw.position.z=-.312*jaw.rotation.x
  twitch(t,roar);breathe(t,roar)
  light.position.set(.1,2.873,2.824)
  light.intensity=1.142+.217*w+roar*.625
  wings.forEach((a,i)=>{
   let fold=focus?.774:.121
   a.rotation.order='YXZ'
   a.rotation.set(.169+.058*cos(t*.804)+.118*roar,(i?1:-1)*(.136+.042*nod),(i?1:-1)*(-fold+.044*sin(t*1.386-.662)+.232*roar))
   a.scale.y=focus?.722:1
   a.scale.x=(i?1:-1)*(focus?.725:1)
  })
 }
 return {root,skull,update}
}

// Slowly condensing breath. The local stream follows the jaw, fades to an unlit blue mist and breaks up.
function condensate(skull,glow){
 const jets=[]
 for(let s of [-1,1])for(let k=0;k<22;k++){
  const sprite=glow(skull,0,0,0,.01,0x9bd4ff,.04)
  jets.push([sprite,s,k])
 }
 return (t,roar)=>{
  const exhale=.041+.046*cos(2.803*t-.643)+.27*roar
  for(const [o,s,k] of jets){
   const a=(k*.618034+t*.82)%1
   const r=(.106+.413*a)*(.79+.279*sin(5*k))
   const d=(.063+.13*a)*sin(t*4.146+k*161.272)
   o.position.set(s*(.233+.217*a)+d*a,-.032-.056*a+.248*a*a+a*d,1.991+.746*a+.72*a*roar+.061*cos(17*k))
   o.scale.set(1.3*r,1.064*r,1)
   o.material.opacity=Math.max(0,exhale)*Math.sin(a*pi)*(.21+.063*sin(k*6.14))
  }
 }
}
