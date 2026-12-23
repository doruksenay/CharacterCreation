import {dressPelt} from './fibres.js'
import {portrait,cowl} from './portrait.js'
import {gravel} from './ground.js'
import {finish} from './iron.js'
import {ruins} from './ruins.js'
import {impactClock} from './dynamics.js'
import {sound} from './sound.js'
import {drape} from './cloth.js'
import {duration,score} from './score.js'
import {optics} from './optics.js'
import {arrows} from './flight.js'
import {valley} from './vale.js'
import {encounter} from './encounter.js'
import {timeOf} from './archery.js'
import {bladeFire} from './flame.js'
import {creatures} from './beasts.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {slots,wear} from './items.js'
import {hitTimes} from './combat.js'
import {cast,equip} from './rig.js'
const $=k=>document.getElementById(k),V=(...p)=>new T.Vector3(...p),buttons=id=>Array.from($(id).querySelectorAll('button'))
const flags={helm:'Miğfer',collar:'Atkı',shoulder:'Omuzluk',chest:'Göğüslük',arms:'Kolluk',gloves:'Eldiven',belt:'Kemer',skirt:'Eteklik',pants:'Pantolon',boots:'Botlar',cape:'Pelerin'}
const dress=(on=true)=>Object.fromEntries(Object.keys(flags).map(k=>[k,on]))
const initial=()=>({classic:false,scan:true,capture:true,pull:1,heavy:true,...dress(),helm:false,race:0,fire:true,enemy:false,shield:false,armor:0,sex:0,weapon:0,tint:0,hair:0,beard:true})
let state=initial()
const audit=window.__audit
async function init(){
 const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!audit})
 const capture=optics(r)
 $('stage').append(r.domElement)
 let fast=!!window.__quick
 const density=()=>fast?Math.min(.92,devicePixelRatio,1450/Math.max(innerHeight,innerWidth)):Math.min(innerWidth<861?1.35:1.65,devicePixelRatio)
 r.setPixelRatio(density());r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05
 r.shadowMap.enabled=!window.__quick;r.shadowMap.type=T.PCFSoftShadowMap
 const c=new T.PerspectiveCamera(29,1,.021,224),scene=new T.Scene()
 const ctrl=new OrbitControls(c,r.domElement);ctrl.enablePan=false;ctrl.minDistance=.265;ctrl.maxDistance=157;ctrl.minPolarAngle=.44;ctrl.maxPolarAngle=1.915;ctrl.autoRotateSpeed=.78
 const [data,body,env,animal,wild,rock,scan,...photos]=await Promise.all($('data').textContent.split('|').map(async piece=>{
  let buf=Uint8Array.from(atob(piece),c=>c.charCodeAt(0))
  return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }))
 $('data').remove()
 const hdr=new RGBELoader().parse(env)
 let sky=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type)
 sky.colorSpace=T.LinearSRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;sky.flipY=true;sky.needsUpdate=true;sky.minFilter=sky.magFilter=T.LinearFilter
 scene.environment=sky;scene.environmentIntensity=.75;scene.environmentRotation.y=1.55
 scene.background=sky;scene.backgroundBlurriness=.071;scene.backgroundIntensity=.127;scene.backgroundRotation.y=2.7
 scene.fog=new T.FogExp2(0x40525c,.058)
 const hemi=new T.HemisphereLight(0xfff6e4,0x798a99,.22);scene.add(hemi)
 function light(x,y,z,color,p){
  let l=new T.DirectionalLight(color,p);l.position.set(x,y,z);l.target.position.set(0,1,0);scene.add(l,l.target);return l
 }
 const key=light(-3.7,4.8,3.22,0xffe4ca,2.63);key.castShadow=true;key.shadow.mapSize.set(1536,1536)
 Object.assign(key.shadow.camera,{top:1.45,left:-1.44,bottom:-1.45,right:1.44,near:.1,far:10});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.0016;key.shadow.bias=-.00012
 light(2.8,2,1.2,0xe0ecff,1.27);light(3.4,3.2,-4.2,0xffbc72,6.25);light(-2,1.3,-2.9,0x94d6ff,2.89)
 const gltf=await new GLTFLoader().parseAsync(data,'')
 const hero=new T.Group();scene.add(hero)
 const equipment=equip(hero,gltf),{gear,solo}=equipment
 const materialSet=new Set(),colors=new Map()
 for(let parent of [gear,solo])parent.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=true;o.receiveShadow=true;materialSet.add(o.material)
  if(/enamel|Cobalt|Oxblood/.test(o.material.name))colors.set(o.material,o.material.color.clone())
 })
 // A shared procedural grain for leather, cloth and scuffed iron
 let mapSize=512,pixels=new Uint8Array(mapSize**2*4),seed=71
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 for(let i=0;i<pixels.length;i+=4){
  pixels[i]=rand()*255;pixels[i+1]=rand()*255;pixels[i+2]=rand()*255;pixels[i+3]=255
 }
 for(let i=0;i<1280;i++){
  let u=rand()*512,v=rand()*512,f=rand()*6.28,l=rand()*26
  for(let j=0;j<l;j+=.7){
   let x=Math.floor(u+j*Math.cos(f))&511,y=Math.floor(v+j*Math.sin(f))&511
   pixels[4*(x+512*y)+3]=Math.abs(j/l-.5)*335
  }
 }
 const grain=new T.DataTexture(pixels,mapSize,mapSize)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.needsUpdate=true
 for(let m of materialSet){
  finish(m)
  if(/Tundra|Recess|Horn|Glove|Soot/.test(m.name))continue
  m.onBeforeCompile=shader=>{
   shader.uniforms.forgeMap={value:grain}
   shader.vertexShader='varying vec3 surfaceP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsurfaceP=position;')
   shader.fragmentShader='varying vec3 surfaceP;uniform sampler2D forgeMap;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 planar=surfaceP.xy+surfaceP.z*vec2(.627,.384);
      vec4 grain=texture2D(forgeMap,planar*.31);
      float n=grain.r*.34+texture2D(forgeMap,planar*.021).g*.39+texture2D(forgeMap,planar*.007).b*.27;
      diffuseColor.rgb *= .48+n*1.07;
      diffuseColor.rgb+=vec3(.108,.098,.079)*(1.-grain.a)*metalness;`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.082+(n-.5)*.66,.14,.94);')
  }
 }
 dressPelt(equipment)
 cowl(equipment.find('K4'),grain)
 const ripple=drape(equipment.find('12'))
 const actors=await cast(hero,JSON.parse($('meta').textContent),body,grain,animal)
 actors[0].portrait=await portrait(actors[0],scan,photos,grain)
 const earth=new T.Group;scene.add(earth)
 valley(earth,grain,rock,rand)
 const landing=gravel(scene),archway=ruins(earth)
 const flames=bladeFire(hero,grain)
 let dust=new T.BufferGeometry(),pts=[]
 for(let i=0;i<390;i++)pts.push((rand()-.5)*6,rand()*3,(rand()-.82)*4)
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const sparks=new T.Points(dust,new T.PointsMaterial({size:.006,color:0xffd792,transparent:true,opacity:.48,depthWrite:false}));earth.add(sparks)
 let pebbles=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x202a25,roughness:.624}),1850)
 let dummy=new T.Object3D()
 for(let i=0;i<pebbles.count;i++){
  const a=rand()*Math.PI*2,d=.24+rand()**2*5,s=.003+rand()**4*.034*Math.min(1,d*.84)
  dummy.position.set(d*Math.sin(a),-.003,d*Math.cos(a));dummy.rotation.set(rand()*.32,a,rand()*.45);dummy.scale.set(s*1.42,s*.58,s);dummy.updateMatrix();pebbles.setMatrixAt(i,dummy.matrix)
 }
 pebbles.receiveShadow=true;earth.add(pebbles)
 // Atmospheric perspective over two distant treelines, on concentric cylindrical panoramas.
 const range=(radius,offset,depth,shade,haze)=>{
  const W=4096,H=640,plate=document.createElement('canvas');plate.width=W;plate.height=H
  const p=plate.getContext('2d')
  function elevation(x){return H*(.464+depth*(.29*Math.sin(x*.00212+offset)+.14*Math.sin(x*.0114)+.061*Math.cos(x*.0291+offset)+.019*Math.sin(x*.093)))}
  p.beginPath();p.moveTo(0,H)
  for(let x=0;x<W;x+=2)p.lineTo(x,elevation(x)+rand()*5)
  p.lineTo(W,H);p.closePath();p.fillStyle=shade;p.fill()
  for(let k=0;k<2460;k++){
   const x=rand()*W,y=elevation(x)+8,ht=16+rand()**2*(depth*215)
   p.fillRect(x-ht*.008,y-ht,ht*.016,ht+10)
   for(let i=0;i<22;i++){
    let r=(i+1)/23,u=ht*r,w=(.03+.13*r)*ht*(rand()*.54+.58),b=y-ht+u
    p.beginPath();p.moveTo(x,b-ht*.088);p.lineTo(x-w,b+w*.54);p.lineTo(x,b);p.lineTo(x+w,b+w*.52);p.closePath();p.fill()
   }
  }
  const veil=p.createLinearGradient(0,H*.29,0,H*.8)
  veil.addColorStop(0,'#66778300');veil.addColorStop(.43,'#70849083');veil.addColorStop(.78,'#6f8790da');veil.addColorStop(1,'#34434ad0')
  p.globalCompositeOperation='source-atop';p.fillStyle=veil;p.fillRect(0,0,W,H)
  const plate2=plate.cloneNode(),p2=plate2.getContext('2d');p2.filter='blur(1.75px)';p2.drawImage(plate,0,0)
  const map=new T.CanvasTexture(plate2);map.colorSpace=T.SRGBColorSpace
  const mountain=new T.Mesh(new T.CylinderGeometry(radius,radius,radius*.77,144,1,true),new T.MeshBasicMaterial({map,transparent:true,opacity:haze,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}))
  mountain.position.y=1.18;mountain.rotation.y=offset;mountain.renderOrder=radius>18?-10:-8;earth.add(mountain)
 }
 range(36,2.13,.232,'#152733',.497);range(28,4.69,.176,'#0a1924',.667)
 const makeHalo=(x,y,z,size,col,opacity)=>{
  const tile=document.createElement('canvas');tile.width=tile.height=256
  const cx=tile.getContext('2d'),spot=cx.createRadialGradient(128,128,0,128,128,128)
  spot.addColorStop(0,'#fff');spot.addColorStop(.18,'#ffffff9c');spot.addColorStop(.54,'#ffffff28');spot.addColorStop(1,'#ffffff00');cx.fillStyle=spot;cx.fillRect(0,0,256,256)
  const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(tile),color:col,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  o.position.set(x,y,z);o.scale.setScalar(size);o.renderOrder=-6;earth.add(o)
 }
 makeHalo(2.1,2.86,-7.88,10.38,0xffbc7b,.375)
 makeHalo(5.25,3.75,-8.3,10.1,0x72c6ff,.28);makeHalo(-1.7,1.4,-4,8.5,0x69a9e4,.261)
 const emberGeo=new T.BufferGeometry(),air=[]
 for(let i=0;i<690;i++){
  let x=(rand()-.5)*6,y=rand()**1.7*3.3,z=rand()*-6
  air.push(x,y,z,rand(),rand())
 }
 let xyz=new Float32Array(air.length*3/5);emberGeo.setAttribute('position',new T.BufferAttribute(xyz,3))
 const ember=new T.Points(emberGeo,new T.PointsMaterial({size:.013,color:0xffbd73,transparent:true,opacity:.87,blending:T.AdditiveBlending,depthWrite:false}))
 ember.frustumCulled=false;earth.add(ember)
 ember.material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`diffuseColor.a*=pow(max(0.,1.-2.*length(gl_PointCoord-vec2(.5))),1.55);
  outgoingLight*=2.9;
  #include <opaque_fragment>`)
 }
 function floatAsh(t){
  for(let i=0;i<air.length/5;i++){
   const a=i*5,phase=air[a+3]*6.28,s=.034+air[a+4]*.168
   xyz[i*3]=air[a]+Math.sin(phase+t*1.1)*s*.37
   xyz[i*3+1]=(air[a+1]+s*t)%3.3
   xyz[i*3+2]=air[a+2]
  }
  emberGeo.attributes.position.needsUpdate=true
 }
 const shadowTex=document.createElement('canvas');shadowTex.width=shadowTex.height=128
 const ctx=shadowTex.getContext('2d'),bg=ctx.createRadialGradient(64,64,0,64,64,64)
 bg.addColorStop(0,'#000000ff');bg.addColorStop(.58,'#000000bf');bg.addColorStop(1,'#00000000');ctx.fillStyle=bg;ctx.fillRect(0,0,128,128)
 const {dragon,goblin}=creatures(scene,wild,grain,new T.CanvasTexture(shadowTex));dragon.root.visible=goblin.root.visible=false
 const feet=[-1,1].map(sign=>{
  const o=new T.Mesh(new T.PlaneGeometry(.26,.48),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowTex),transparent:true,depthWrite:false,opacity:.94}))
  o.rotation.order='YXZ';o.rotation.set(-Math.PI*.5,sign*.21,0);hero.add(o);return o
 })
 const shoot=arrows(hero,equipment)
 const place=encounter(hero,dragon,goblin,scene,earth,key.shadow,key,equipment.bow)
 let looping=false,slow=false,chosen=1,queued=0
 const history=[],trailGeometry=new T.BufferGeometry()
 const ribbonFade=new T.Float32BufferAttribute(new Float32Array(32*3),3)
 const ribbonPos=new T.Float32BufferAttribute(new Float32Array(32*3),3),faces=[]
 for(let i=2;i<32;i+=2)faces.push(i-2,i-1,i,i-1,i+1,i)
 trailGeometry.setAttribute('position',ribbonPos);trailGeometry.setIndex(faces);trailGeometry.setAttribute('color',ribbonFade)
 const streak=new T.Mesh(trailGeometry,new T.MeshBasicMaterial({color:0xb7e8e9,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.118,side:T.DoubleSide}))
 streak.frustumCulled=false;hero.add(streak)
 function motionFX(u,clock){
  const hits=hitTimes[action]||[],hit=clock.active?clock.row.some(e=>Math.abs(e.at-clock.t)<.144):hits.some(x=>Math.abs(x-u)<.083)
  if(![1,4,6].includes(action)||!points.trail.tip||!hit||![0,5].includes(idx)||action===4&&u<.5&&state.weapon===1){history.length=0;streak.visible=false;return}
  if(history.length&&history[0].u>u)history.length=0
  if(!history.length||history[0].u!==u)history.unshift({...points.trail,t,u})
  while(history.length>1&&(t-history.at(-1).t>.107||history.length>16))history.pop()
  const burning=state.weapon===1&&state.fire
  streak.material.color.set(clock.row[0]?.heavy||clock.haul?0xffd4a1:burning?0xff3b0b:0xb7e8e9);streak.material.opacity=burning?.36:clock.haul?.313:clock.row[0]?.heavy?.27:.137
  history.forEach((p,i)=>{
   const a=p.base.clone().lerp(p.tip,.186+i/history.length*.493)
   const fade=(1-i/Math.max(1,history.length-1))**1.26
   ribbonFade.setXYZ(2*i,0,0,0);ribbonFade.setXYZ(2*i+1,fade,fade*.81,fade*.73)
   ribbonPos.setXYZ(2*i,a.x,a.y,a.z);ribbonPos.setXYZ(2*i+1,p.tip.x,p.tip.y,p.tip.z)
  })
  ribbonFade.needsUpdate=true;ribbonPos.needsUpdate=true;trailGeometry.setDrawRange(0,(history.length-1)*6)
  streak.visible=history.length>1
 }
 let duel=null,manualLens=false,leftGrip=false
 let clean=false,idx=5,t=0,action=0,u=0,paused=false,spin=false,last=0,job=0,points
 const active=()=>actors[state.sex],mobile=()=>innerWidth<861||innerHeight<551
 const audio=sound(),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let clock,hookUI
 function render(){
  const current=action===6?1:queued===6?2:0
  if(hookUI!==current){
   hookUI=current
   toggle($('haul'),action===6)
   $('haul').classList.toggle('queued',queued===6)
   $('haul').textContent=queued===6?'6 · Sırada':'6 · Kancayla çek'
   $('source').hidden=state.weapon!==0||!state.heavy||duel!==null||action===6
   showPull()
  }
  clock=impactClock(state,idx,duel===null?action:5,duel??u)
  const chain=state.chain=duel===null?null:score(state.weapon,clock.poseU)
  landing(clock)
  const event=clock.event
  $('meter').textContent=event&&clock.age<.54?event.speed.toFixed(1).replace('.',',')+' m/s  ·  '+event.J.toFixed(1).replace('.',',')+' N·s':''
  audio.sync(clock,paused)
  if(chain){
   action=chain.action;u=chain.u
   if(chosen!==action){chosen=action;pick('battle',action-1)}
  }
  const poseU=chain?u:clock.poseU
  archway.visible=idx===5&&state.weapon!==3
  const phase=place(idx,state,t,action,poseU,clock)
  floatAsh(t);points=shoot(active(),state,idx,t,action,poseU,phase);sparks.position.y=.102*Math.sin(t*.49);sparks.rotation.y=t*.031
  ripple(t,points.fabric)
  phase.contact?.(points,equipment.shield)
  motionFX(poseU,clock)
  const weaponMesh=idx===4?equipment.single[1]:equipment.find('W1')
  weaponMesh.updateMatrix()
  flames(state.weapon===1&&state.fire&&idx<6,weaponMesh,t,equipment.items.entries.get('sword')?.line)
  feet.forEach(o=>o.visible=idx!==4)
  feet.forEach((o,i)=>{const f=points.feet[i];o.position.set(f.pad.x,.0017,f.pad.z+.046);o.rotation.y=f.angle;o.material.opacity=Math.max(.21,.94-f.pad.y*9)})
  $('time').value=Math.round((duel??u)*1000)
  $('phase').textContent=action===0?'Bekleme':(action===2?u<.17?'Gard':u<.7?'Blok':'Dönüş':action===3?'Kaçış':action===4?u<.43?'Karşılama':'Karşı vuruş':u<.2?'Hazırlık':u<.43?'İlk vuruş':u<.693?'Dönüş':u<.87?'Bitiriş':'Toparlanma')
  if(state.weapon===3&&action!==0&&action!==3)$('phase').textContent=phase.elapsed>=0?phase.elapsed<.174?'Bırakış':'Toparlanma':phase.stretch>.91?'Nişan':'Germe'
  if(idx>5)$('phase').textContent=action?buttons('battle')[action-1].lastChild.textContent:'Bekleme'
  if(idx!==4&&idx<6&&state.weapon===1&&action===1)$('phase').textContent=u<.23?'Yüklenme':u<.428?'Çapraz kesiş':u<.687?'Ters kesiş':u<.911?'Tepe vuruşu':'Garda dönüş'
  if(chain){
   $('phase').textContent=chain.name
   if(!manualLens){
    const S=T.MathUtils.smoothstep,w=S(duel,0,.206)*(1-S(duel,.932,1))
    const focus=w*(1-S(duel,.518,.836)*.4)
    const dist=(7.39-(state.weapon===0?1.05:2.49)*focus)*Math.max(1,1.396/c.aspect)
    const angle=w*(-.553+.864*S(duel,.13,.65)-.507*S(duel,.818,.994))
    const hit=state.weapon===3||clock.active||reduce.matches?0:hitTimes[action].reduce((q,k)=>q+Math.exp(-(((u-k)/.033)**2)),0)
    const jolt=hit*w
    ctrl.target.set(.151-.253*focus+.022*jolt,1.51-(state.weapon===0?.226:.516)*focus+.028*jolt,.18+.138*chain.sidestep)
    c.position.copy(ctrl.target).add(V(Math.sin(angle)*dist,-.318+.848*focus+.662*chain.evade+.034*jolt,Math.cos(angle)*dist-.094*jolt))
    c.lookAt(ctrl.target)
    c.rotateZ(w*.028*Math.sin(7.75*duel)+.011*jolt)
   }
  }
  if(!chain&&idx<6&&state.weapon===0&&!state.classic){
   if(action===1)$('phase').textContent=poseU<.213?'Baş üstü':poseU<.397?'İndiriş':poseU<.638?'Ters kesiş':poseU<.768?'Yüklenme':poseU<.911?'Bitiriş':'Toparlanma'
   if(action===4&&poseU>.48)$('phase').textContent=poseU<.664?'Baş üstü':poseU<.852?'İndiriş':'Toparlanma'
  }
  if(action===1&&!chain&&state.weapon===0&&state.heavy&&idx<6)$('phase').textContent=poseU<.181?'Yüklenme':poseU<.339?(state.capture&&state.pull&&poseU>.241?'Geri çekiş':'Kaldırış'):poseU<.454?'İndiriş':poseU<.635?'Takip':'Garda dönüş'
  if(event&&clock.age<event.hold+.057)$('phase').textContent=event.kind==='shield'?'Kalkan darbesi':'Temas'
  if(action===6)$('phase').textContent=u<.25?'Yüklenme':u<.342?'Yan kesiş':u<.465?'Saplama':u<.587?'Çekiş':u<.71?'Kurtarış':'Garda dönüş'
  if(idx===1&&!manualLens){
   // Keep the inspection lens at the same offset as the head lowers into a strike.
   const focus=points.head.clone().add(state.race?V(.02,.064,.087):!state.sex&&state.scan?V(0,.021,.083):V(0,.02,.032))
   c.position.add(focus.clone().sub(ctrl.target));ctrl.target.copy(focus)
  }
  if(idx===3){
   const focus=(leftGrip&&points.sh?points.sh:points.center||points.hand).clone()
   if(state.weapon===3)focus.lerp(points.archery.fingers,.483)
   if(leftGrip&&points.sh)focus.z-=.035
   c.position.add(focus.clone().sub(ctrl.target));ctrl.target.copy(focus)
  }
  // Push towards the planted stance. Offset the camera only for this
  // render, leaving the orbit target and manual framing untouched.
  const hauling=idx===5&&action===6&&!reduce.matches&&!manualLens
  const drive=hauling?T.MathUtils.smoothstep(u,.04,.352)*(1-T.MathUtils.smoothstep(u,.694,.997)):idx===5&&duel===null&&action===1&&state.heavy&&state.weapon===0&&!reduce.matches&&!manualLens?
   T.MathUtils.smoothstep(u,.34,.446)*(1-T.MathUtils.smoothstep(u,.6,.923)):0
  const zoom=idx===0&&action&&state.weapon!==2?Math.min(T.MathUtils.smoothstep(u,0,.17),1-T.MathUtils.smoothstep(u,.84,1)):0
  if(drive>0){
   c.zoom=1+(hauling?.266:.126)*drive;c.updateProjectionMatrix()
  }else if(zoom>0){
   c.zoom=1-zoom*((state.weapon===1?action===2?-.044:action===3?.019:.102:state.weapon===3?.027:.082));c.updateProjectionMatrix()
  }else if(c.zoom!==1){c.zoom=1;c.updateProjectionMatrix()}
  c.updateMatrixWorld()
  const lensAt=idx===1&&state.scan&&!state.sex&&!state.helm&&!state.race?points.head.clone().add(V(0,.034,.095)):idx===6?dragon.skull.localToWorld(V(-.244,.053,.713)):null
  if(drive>0||event&&(clock.age<.206||clock.haul&&clock.shock)&&!reduce.matches){
   const pos=c.position.clone(),rot=c.quaternion.clone(),a=(clock.shock||0)*(clock.power?1.29:1)
   if(hauling){
    const pull=T.MathUtils.smoothstep(u,.472,.641)
    // Orbit around both fighters without altering OrbitControls.
    const S=T.MathUtils.smoothstep,bend=S(u,.006,.26)*(1-S(u,.282,.613))
    const target=ctrl.target.clone().add(V(-.239*pull*drive,-(.321+.085*pull)*drive,-.173*bend))
    const v=new T.Spherical().setFromVector3(pos.clone().sub(ctrl.target))
    v.theta-=(.281+.125*pull)*drive
    v.phi-=.203*drive+.408*bend
    c.position.setFromSpherical(v).add(target);c.lookAt(target)
    c.translateX(.036*a);c.translateY(.018*a)
   }else{c.translateX(.029*a+.091*drive);c.translateY((.027+.007*(clock.lift||0))*a-.258*drive)}
   c.translateZ(-.064*a)
   c.rotateZ(.006*a*(clock.side||0)-.017*drive);c.updateMatrixWorld()
   capture(scene,c,ctrl,idx,fast,lensAt)
   c.position.copy(pos);c.quaternion.copy(rot);c.updateMatrixWorld()
  }else capture(scene,c,ctrl,idx,fast,lensAt)
 }
 function draw(now){
  job=0;let dt=Math.max(0,Math.min(.1,(now-last)*.001));last=now
  if(!paused){
   if(slow)dt*=.5
   // If a low frame rate would skip the whole contact interval, present
   // the impact once. Do not replay sound on pause or manual seek.
   if((action===6&&clock?.haul)||(clock?.row[0]?.heavy&&action===1&&duel===null&&state.heavy&&state.weapon===0)){
    const hit=clock.row[0],now=u*timeOf(state,action)
    if(now<hit.at&&now+dt>hit.at+hit.hold*.8)dt=hit.at+.019-now
   }
   t+=dt
   if(duel!==null){
    duel+=dt/duration(state.weapon)
    if(duel>=1){
     if(looping)duel%=1
     else endDuel()
    }
   }else if(action){
    u+=dt/timeOf(state,action)
    if(u>=1){u=0;action=queued||(looping?chosen:0);chosen=action||chosen;queued=0;pick('battle',action-1)}
   }
  }
  if(!queued)for(let b of buttons('battle'))if(b.classList.contains('queued'))b.classList.remove('queued')
  if(spin)ctrl.update(dt)
  render();if(spin||!paused)schedule()
 }
 function schedule(){if(!job&&!audit)job=requestAnimationFrame(draw)}
 ctrl.addEventListener('change',schedule)
 const pick=(id,i)=>buttons(id).forEach((b,j)=>toggle(b,j===i))
 function toggle(el,on){el.classList.toggle('on',!!on);el.setAttribute('aria-pressed',!!on)}
 const pullLevels=[['oldPull',0],['halfPull',.5],['fullPull',1]]
 function showPull(){
  $('pullBar').hidden=action===6||idx>5||idx===4||duel!==null||state.weapon!==0||!state.heavy||!state.capture
  for(const [id,value] of pullLevels)toggle($(id),value===state.pull)
 }
 function apply(){
  if(idx!==5||state.weapon!==0){
   if(action===6){action=0;u=0;pick('battle',-1)}
   if(chosen===6)chosen=1
   if(queued===6)queued=0
  }
  $('haul').hidden=state.weapon!==0||duel!==null||idx>5||idx===4
  showPull()
  $('strike').hidden=idx>5||state.weapon===3||idx===4
  const motionButton=$('source'),faceButton=$('scan')
  motionButton.hidden=action===6||state.weapon!==0||!state.heavy||duel!==null
  motionButton.textContent=state.capture?'Mocap':'Anahtar poz'
  toggle(motionButton,state.capture)
  faceButton.hidden=!!(state.sex||state.race)
  faceButton.textContent=state.scan?'Taranmış yüz':'İlk yüz'
  toggle(faceButton,state.scan)
  $('take').textContent=state.weapon===0?(state.heavy?'Ağır vuruş':'Üçlü seri'):state.classic?'Darbe · Eski':'Darbe · Yeni'
  $('take').title=state.weapon===0?'Ağır vuruş ve üçlü seri arasında geç (V)':'Eski zamanlamayla karşılaştır (V)'
  toggle($('take'),state.weapon===0?state.heavy:!state.classic)
  const st=state
  equipment.select(st);actors.forEach(a=>a.update(st));actors[0].portrait.update(st);gear.visible=earth.visible=idx!==4;solo.visible=idx===4
  if(idx===4)active().root.visible=false
  const arm=['Kül Nöbeti','Mercan'][st.armor],weapon=['Orak','Gelgit','Silahsız','Kerkes yayı'][st.weapon]
  const cat=st.race===1
  const custom=st.weapon!==2&&equipment.items.entries.get(st.weapon===0?'scythe':st.weapon===3?'bow':'sword')
  let label=st.weapon===2?weapon:(custom?.name||weapon)+(st.weapon===1&&st.shield?' + Kalkan':'')
  $('title').textContent=idx===4?(custom?.name||weapon):cat?st.sex?'Lâl':'Karan':st.sex?'Seren':'Demir'
  $('shield').disabled=st.weapon!==1;$('shield').textContent=st.weapon===0||st.weapon===3?'İki el dolu':st.weapon===2?'Kılıç gerekiyor':'Siper kalkanı'
  toggle($('shield'),st.weapon===1&&st.shield)
  let lastText=st.weapon===1&&st.shield?'Kalkan darbesi':'Karşı saldırı'
  const monster=idx>5
  const moves=monster?(idx===7?['Pala savur','Darbe al','Geri çekil','Hamle']:['Kükre','Darbe al','Geri çekil','Isır']):st.weapon===3?['Ok at','Nişan al','Geri adım','Çift atış']:[st.weapon===0?(st.heavy?'Tepe darbesi':'Orak serisi'):'Seri saldırı','Savunma','Geri adım',lastText]
  buttons('battle').forEach((b,j)=>b.innerHTML='<small>'+(j+1)+'</small>'+moves[j])
  $('fire').disabled=st.weapon!==1;toggle($('fire'),st.fire&&st.weapon===1)
  const grips=buttons('angles')[3]
  grips.textContent=idx===3&&st.weapon===1&&st.shield?(leftGrip?'Kılıç tutuşu':'Kalkan tutuşu'):'Tutuş'
  grips.title=idx===3&&st.weapon===1&&st.shield?'Diğer ele geç':'Elleri ve kabzayı incele'
  $('target').hidden=idx!==5||st.weapon!==3
  $('target').textContent=st.enemy?'Hedef · Ejderha':'Hedef · Goblin'
  if(monster)$('title').textContent=idx===7?'Gırıh':'Ayazkan'
  $('rack').classList.toggle('monstermode',monster)
  $('drawer').hidden=monster
  $('sub').hidden=false
  pick('race',st.race)
  $('sub').textContent=idx===4?'Silah incelemesi':(Object.keys(flags).some(k=>st[k])?arm:'İçlik')+'　/　'+label
  if(monster)$('sub').textContent=idx===7?'Goblin   /   Bozkır yağmacısı':'Ejderha   /   Buzul vadisi'
  for(let id in flags)toggle($(id),st[id])
  pick('sex',st.sex);pick('armor',st.armor);pick('weapons',st.weapon);pick('palette',st.tint);pick('angles',idx)
  toggle($('beard'),st.beard);$('beard').style.display=st.sex||cat?'none':'block'
  buttons('angles')[4].hidden=st.weapon===2;buttons('angles')[1].textContent=st.helm?'Miğfer':'Yüz'
  $('hair').textContent=cat?st.hair?'Bozkır kürkü':'Kış kürkü':st.scan&&!st.sex?st.hair?'Geri tara':'Kısa kes':st.hair?'İlk saç':'Saçı değiştir'
  $('hair').style.gridColumn=st.sex||cat?'1/-1':'auto'
  for(let [m,col] of colors){m.color.copy(col);if(st.tint)m.color.set([0,0x283854,0x344a37,0x252629][st.tint]).multiplyScalar(m.name.includes('Cobalt')?1.47:1)}
  for(let i=0;i<2;i++){const s=i*2-1;feet[i].position.set(s*(st.sex?.154:.166),.0015,s*.089+.031)}
  schedule()
 }
 function frame(i){
  if(i===1)manualLens=false
  if(i!==3||state.weapon!==1||!state.shield)leftGrip=false
  if(i!==5&&duel!==null)endDuel()
  idx=i===4&&state.weapon===2?0:i;apply()
  const sex=state.sex,sc=state.weapon===0,sw=state.weapon===1,hel=state.helm,full=idx===0
  const poses=[[sc?.151:sw?-.066:0,(sex?.929:1.026)+(hel?.068:0),.056,(sex?4.22:4.64)+(hel?.34:0),-.314,.046],[.004,(sex?1.553:1.68)+(hel?.055:0),.06,hel?1.29:(!sex&&state.scan?.787:.862),-.42,.021],[0,sex?1.237:1.343,.084,2.39,-.36,.075],[sc?-.022:sw?-.331:-.278,sex?(sc?.987:.794):(sc?1.109:.896),sc?.313:.182,sc?1.75:.824,-.41,.079],sw?[0,.323,0,2.48,.221,.012]:[-.071,.105,0,4.07,-.217,.026]]
  if(state.weapon===3){
   poses[0]=[0,1.044,.325,5.39,-.626,.16]
   poses[3]=[0,1,.22,1.839,-.906,.24];poses[4]=[0,0,0,3.97,-.461,.034]
  }
  if(state.race===1){
   poses[1]=[.023,sex?1.543:1.668,.157,hel?1.44:1.214,-.485,.038]
   if(state.weapon!==3){poses[0][0]=sc?.076:-.043;poses[0][4]=sc?-.32:-.324}
  }
  if(sw)poses[3]=leftGrip?[.167,1.201,.411,1.016,2.166,.231]:[-.399,1.176,.315,.947,-1.169,.17]
  if(sw&&state.shield)poses[4]=[.011,.324,0,2.56,-.153,.006]
  if(sc&&full){
   poses[0][1]=sex?1.225:1.304
   poses[0][3]=sex?5.48:5.85
   poses[0][4]=-.62
  }
  if(mobile()&&full&&!sc)poses[0][1]-=.101
  if(idx>=5){
   const ratio=Math.max(1,1.43/c.aspect),m=mobile()
   const extra=[[.151,1.51,.18,7.39,0,-.318],[0,3.162,2.72,12.86,-.947,.526],[0,.78,.079,4.247,-.349,.176],[-1.94,3.509,-1.301,Math.max(19.8,54/c.aspect),-.085,2.74]]
   if(sc&&duel===null)extra[0]=[.064,sex?1.224:1.268,.107,m?6.12:sex?5.98:6.22,.244,-.49]
   // In portrait the extended hook reaches beyond the old left edge.
   // Keep the whole swing in frame without moving the user-controlled orbit.
   if(sc&&idx===5&&duel===null&&m&&state.heavy&&state.capture){
    const narrow=1-T.MathUtils.smoothstep(c.aspect,.58,1.04)
    extra[0][0]-=.107*narrow
    extra[0][3]*=1+.145*narrow
   }
   const [tx,ty,tz,ds,ang,ht]=extra[idx-5]
   const distance=idx===8?ds:ds*(m?Math.max(1.06,(idx===5?.926:idx===6?1.163:.735)/c.aspect):idx===5?ratio:1)
   ctrl.target.set(tx,ty,tz);c.position.copy(ctrl.target).add(V(Math.sin(ang)*distance,ht,Math.cos(ang)*distance))
   ctrl.update();return
  }
  const [x,y,z,d,az,h]=poses[idx]
  let dist=d*(mobile()?Math.max(full?1.13:1,[sc?.916:state.race?.792:.668,.665,.861,.84,.59][idx]/c.aspect):Math.max(1,[sc?1.36:1.05,1,1.04,1.09,1][idx]/c.aspect))
  ctrl.target.set(x,y,z);c.position.copy(ctrl.target).add(V(Math.sin(az)*dist,h,Math.cos(az)*dist))
  ctrl.update()
 }
 function size(){
  if(r.getPixelRatio()!==density())r.setPixelRatio(density())
  r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.clearViewOffset()
  if(!clean&&!mobile())c.setViewOffset(innerWidth,innerHeight,innerWidth*.039,0,innerWidth,innerHeight)
  c.updateProjectionMatrix();frame(idx)
 }
 for(const [k,name] of Object.entries(flags)){
  const b=document.createElement('button');b.id=k;b.textContent=name;$('slots').appendChild(b)
  b.onclick=()=>{state[k]=!state[k];idx===4||k==='helm'?frame(idx===4?0:idx):apply()}
 }
 buttons('angles').forEach((b,i)=>b.onclick=()=>{
  if(i===3&&idx===3&&state.weapon===1&&state.shield)leftGrip=!leftGrip
  if((idx>5)!==(i>5)){u=action=queued=0;pick('battle',-1)}
  $('rack').classList.remove('open');$('drawer').textContent='Teçhizat';frame(i)
 })
 const quality=()=>{
  r.shadowMap.enabled=!fast
  $('quality').textContent=fast?'Görüntü · Akıcı':'Görüntü · Yüksek'
  $('speed').textContent=fast?'Akıcı':'Yüksek'
  $('speed').setAttribute('aria-pressed',String(fast))
  $('quality').setAttribute('aria-pressed',String(fast))
  for(const a of actors)a.species.head.children[1].geometry.setDrawRange(0,fast?90000:Infinity)
  pebbles.count=fast?600:1850
 }
 quality()
 $('speed').onclick=$('quality').onclick=()=>{fast=!fast;quality();r.setPixelRatio(density());schedule()}
 $('fire').onclick=()=>{state.fire=!state.fire;apply()}
 $('target').onclick=()=>{state.enemy=!state.enemy;frame(5)}
 buttons('race').forEach((b,i)=>b.onclick=()=>{state.race=i;state.hair=0;frame(idx===4?0:idx)})
 $('shield').onclick=()=>{state.shield=!state.shield;frame(idx)}
 buttons('sex').forEach((b,i)=>b.onclick=()=>{state.sex=i;frame(idx===4?0:idx)})
 buttons('armor').forEach((b,i)=>b.onclick=()=>{state.armor=i;if(!Object.keys(flags).some(k=>state[k]))Object.assign(state,{...dress(),helm:false});idx===4?frame(0):apply()})
 buttons('weapons').forEach((b,i)=>b.onclick=()=>{if(duel!==null)endDuel();state.weapon=i;state.classic=false;state.shield=i===1;history.length=0;frame(idx)})
 buttons('palette').slice(0,4).forEach((b,i)=>b.onclick=()=>{state.tint=i;apply()})
 $('hair').onclick=()=>{state.hair=1-state.hair;state.helm=false;frame(1)}
 $('beard').onclick=()=>{state.beard=!state.beard;state.helm=false;frame(1)}
 $('strip').onclick=()=>{Object.assign(state,dress(false),{weapon:2,shield:false});frame(idx===5?5:0)}
 $('dress').onclick=()=>{Object.assign(state,dress(),{shield:state.weapon===1,weapon:state.weapon===2?0:state.weapon});frame(idx===5?5:0)}
 const pause=flag=>{if(paused&&!flag)last=performance.now();paused=flag;$('stop').textContent=flag?'Oynat':'Duraklat';$('stop').title=flag?'Oynat':'Duraklat';toggle($('stop'),flag);schedule()}
 const rotate=flag=>{if(flag)manualLens=true;ctrl.autoRotate=spin=flag;toggle($('spin'),flag);$('spin').textContent=flag?'Durdur':'Döndür';schedule()}
 $('spin').onclick=()=>rotate(!spin);$('stop').onclick=()=>pause(!paused)
 $('drawer').onclick=()=>{$('drawer').textContent=$('rack').classList.toggle('open')?'Kapat':'Teçhizat'}
 r.domElement.onpointerdown=()=>{$('rack').classList.remove('open');$('drawer').textContent='Teçhizat'}
 function endDuel(){
  duel=null;state.chain=null;u=action=queued=0;history.length=0
  $('haul').hidden=state.weapon!==0||idx>5||idx===4
  showPull();$('source').hidden=state.weapon!==0||!state.heavy
  toggle($('duel'),false);$('duel').lastChild.textContent=' Düello'
  pick('battle',-1)
 }
 function startDuel(){
  audio.wake()
  if(duel!==null){endDuel();frame(5);return}
  rotate(false);manualLens=false;queued=0;duel=0
  frame(5);pause(false);history.length=0;chosen=0
  toggle($('duel'),true);$('duel').lastChild.textContent=' Bitir'
  $('rack').classList.remove('open');$('drawer').textContent='Teçhizat'
 }
 $('duel').onclick=startDuel
 ctrl.addEventListener('start',()=>{manualLens=true})
 const play=i=>{
  audio.wake()
  if(duel!==null){endDuel();frame(5)}
  if(i===6&&idx!==5)frame(5)
  if(idx>0&&idx<5)frame(0)
  if(mobile()){$('rack').classList.remove('open');$('drawer').textContent='Teçhizat'}
  if(!paused&&action&&u>.035&&u<.96){queued=i;buttons('battle').forEach((b,j)=>b.classList.toggle('queued',j===i-1));return}
  chosen=action=i;queued=0;u=0;pick('battle',i-1);pause(false)
 }
 $('haul').onclick=()=>{
  if(state.weapon!==0||idx>5||duel!==null)return
  if(!state.heavy){state.heavy=true;apply()}
  play(6)
 }
 for(const [value,[text]] of Object.entries(slots))$('kind').append(new Option(text,value))
 const stack=equipment.items
 function list(){
  $('added').replaceChildren()
  for(const [slot,it] of stack.entries){
   const b=document.createElement('button')
   b.textContent='×  '+slots[slot][0]+' · '+it.name
   b.onclick=()=>{stack.clear(slot);list();apply()}
   $('added').appendChild(b)
  }
 }
 $('choose').onclick=()=>$('model').click()
 $('model').onchange=async e=>{
  const file=e.target.files[0],kind=$('kind').value
  if(!file)return
  try{
   const manager=new T.LoadingManager()
   manager.setURLModifier(url=>{if(!/^(blob:|data:)/.test(url))throw Error('Tüm dokuları GLB içine gömün.');return url})
   const gltf=await new GLTFLoader(manager).parseAsync(await file.arrayBuffer(),'')
   const slot=gltf.scene.userData.slot||gltf.scene.children.find(x=>x.userData.slot)?.userData.slot||kind
   stack.add(gltf.scene,slot,file.name.replace(/\.glb$/i,''),actors)
   wear(state,slot);frame(idx===5?5:0);list()
   $('message').textContent='Kuşanıldı. Karakter değiştirerek deneyin. × ile kaldırın.'
  }catch(err){$('message').textContent=err.message.slice(0,150)}
  e.target.value=''
 }
 // Hold time and camera fixed when comparing different wind-up lengths.
 const peak=()=>{
  if($('pullBar').hidden)return
  if(idx!==0&&idx!==5)frame(5)
  rotate(false);pause(true)
  action=chosen=1;u=.304;queued=0;history.length=0
  pick('battle',0);buttons('battle').forEach(b=>b.classList.remove('queued'))
  schedule()
 }
 $('peak').onclick=peak
 for(const [id,value] of pullLevels)$(id).onclick=()=>{
  if($('pullBar').hidden)return
  state.pull=value;showPull();history.length=0
  if(action!==1)peak()
  else if(!paused){u=0;queued=0}
  schedule()
 }
 $('source').onclick=()=>{
  if(state.weapon!==0||duel!==null||!state.heavy)return
  state.capture=!state.capture
  history.length=0
  if(action===1&&!paused){u=0;queued=0}
  apply()
 }
 $('scan').onclick=()=>{
  if(state.sex||state.race||idx>5)return
  state.scan=!state.scan;state.helm=false
  frame(idx===4?1:idx)
 }
 $('take').onclick=()=>{if(state.weapon===0){
   state.heavy=!state.heavy;state.classic=false
   if(duel===null&&action===1){u=0;queued=0}
  }else state.classic=!state.classic
  history.length=0;apply()}
 $('audio').onclick=()=>{const yes=audio.toggle();$('audio').textContent=yes?'Ses açık':'Ses kapalı';toggle($('audio'),yes)}
 $('slow').onclick=()=>toggle($('slow'),slow=!slow)
 $('loop').onclick=()=>{toggle($('loop'),looping=!looping);if(looping&&!action)play(chosen)}
 $('time').oninput=e=>{if(idx===4)frame(0);pause(true);if(duel!==null){duel=+e.target.value/1000;schedule();return}action=chosen;pick('battle',action-1);u=+e.target.value/1000;queued=0;schedule()}
 buttons('battle').forEach((b,i)=>b.onclick=()=>play(i+1))
 window.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;if(e.code==='KeyP')peak();if(e.code==='KeyG')$(state.pull?'oldPull':'fullPull').click();if(e.code==='KeyC')$('source').click();if(e.code==='KeyB')$('scan').click();if(e.code==='KeyV')$('take').click();if(e.code==='KeyM')$('audio').click();if(e.key==='5')startDuel();if(e.key==='6')$('haul').click();if(e.code==='KeyQ')$('quality').click();if(['1','2','3','4'].includes(e.key))play(+e.key);if(e.code==='Space'){e.preventDefault();pause(!paused)}})
 $('reset').onclick=()=>{endDuel();state=initial();queued=0;chosen=1;looping=slow=false;toggle($('loop'),false);toggle($('slow'),false);for(const k of Array.from(stack.entries.keys()))stack.clear(k);list();t=u=action=0;pick('battle',-1);rotate(false);pause(false);frame(5)}
 const changeMode=()=>{
  clean=!clean
  document.querySelector('main').hidden=clean;$('veil').hidden=clean;size()
 }
 $('clean').onclick=changeMode
 window.addEventListener('keydown',ev=>{if(ev.code==='KeyH'||(ev.code==='Escape'&&clean))changeMode()})
 r.domElement.addEventListener('dblclick',changeMode)
 document.addEventListener('visibilitychange',()=>{last=performance.now()});window.onresize=size;size()
 window.inspectScene=()=>({...state,clock,duel,fast,flare:!!(state.fire&&state.weapon===1&&hero.visible),goblin:goblin.root.visible,dragon:dragon.root.visible,arrow:equipment.bow.root.visible&&hero.visible&&equipment.bow.arrow.visible,idx,t,u,action,queued,looping,slow,custom:Array.from(stack.entries.keys()),paused,triangles:r.info.render.triangles,grips:points?.grips,gear:gear.children.filter(x=>x.visible&&!x.isBone).map(x=>x.name)})
 if(audit)window.audit=(opts={},i=0,ts=0,act=0,phase=0,cam=null)=>{
  if(Object.keys(opts).length||idx!==i||!cam){Object.assign(state,opts);frame(i)}t=ts;action=act;u=phase;duel=act===5?phase:null;manualLens=!!cam
  if(cam){ctrl.target.fromArray(cam.slice(0,3));c.position.fromArray(cam.slice(3));ctrl.update()}
  render();return window.inspectScene()
 }
 render();$('busy').hidden=true
}
init().catch(e=>{$('busy').textContent='WebGL 2 destekleyen güncel bir tarayıcıda açın.';console.error(e.stack||e)})
