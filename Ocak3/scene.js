import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {slots,wear} from './items.js'
import {lengths,hitTimes} from './combat.js'
import {pose,cast,equip} from './rig.js'
const $=k=>document.getElementById(k),V=(...p)=>new T.Vector3(...p),buttons=id=>Array.from($(id).querySelectorAll('button'))
const flags={helm:'Miğfer',collar:'Atkı',shoulder:'Omuzluk',chest:'Göğüslük',arms:'Kolluk',gloves:'Eldiven',belt:'Kemer',skirt:'Eteklik',pants:'Pantolon',boots:'Botlar',cape:'Pelerin'}
const dress=(on=true)=>Object.fromEntries(Object.keys(flags).map(k=>[k,on]))
const initial=()=>({...dress(),helm:false,race:1,shield:true,armor:1,sex:0,weapon:1,tint:0,hair:0,beard:true})
let state=initial()
const audit=window.__audit
async function init(){
 const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!audit})
 $('stage').append(r.domElement)
 r.setPixelRatio(Math.min(1.75,devicePixelRatio));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05
 r.shadowMap.enabled=!window.__quick;r.shadowMap.type=T.PCFSoftShadowMap
 const c=new T.PerspectiveCamera(29,1,.014,65),scene=new T.Scene()
 const ctrl=new OrbitControls(c,r.domElement);ctrl.enablePan=false;ctrl.minDistance=.265;ctrl.maxDistance=8;ctrl.minPolarAngle=.44;ctrl.maxPolarAngle=1.915;ctrl.autoRotateSpeed=.78
 const [data,body,env,animal]=await Promise.all($('data').textContent.split('|').map(async piece=>{
  let buf=Uint8Array.from(atob(piece),c=>c.charCodeAt(0))
  return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }))
 $('data').remove()
 const hdr=new RGBELoader().parse(env)
 let sky=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type)
 sky.colorSpace=T.LinearSRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;sky.flipY=true;sky.needsUpdate=true;sky.minFilter=sky.magFilter=T.LinearFilter
 scene.environment=sky;scene.environmentIntensity=.75;scene.environmentRotation.y=1.55
 scene.background=sky;scene.backgroundBlurriness=.071;scene.backgroundIntensity=.127;scene.backgroundRotation.y=2.7
 scene.fog=new T.FogExp2(0x414950,.058)
 const hemi=new T.HemisphereLight(0xfff6e4,0x798a99,.22);scene.add(hemi)
 function light(x,y,z,color,p){
  let l=new T.DirectionalLight(color,p);l.position.set(x,y,z);l.target.position.set(0,1,0);scene.add(l,l.target);return l
 }
 const key=light(-3.7,4.8,3.22,0xffe6c6,2.65);key.castShadow=true;key.shadow.mapSize.set(1536,1536)
 Object.assign(key.shadow.camera,{top:1.45,left:-1.44,bottom:-1.45,right:1.44,near:.1,far:10});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.0016;key.shadow.bias=-.00012
 light(2.8,2,1.2,0xaacdf4,.91);light(2.2,3.72,-3.76,0xffce98,4.53);light(-2,.7,-2.9,0x7298b3,1.61)
 const gltf=await new GLTFLoader().parseAsync(data,'')
 const equipment=equip(scene,gltf),{gear,solo}=equipment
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
 const actors=await cast(scene,JSON.parse($('meta').textContent),body,grain,animal)
 const earth=new T.Group;scene.add(earth)
 let terrain=new T.PlaneGeometry(55,55,48,48);terrain.rotateX(-Math.PI*.5)
 const basalt=new T.MeshStandardMaterial({color:0x262b32,transparent:true,roughness:.88,bumpMap:grain,bumpScale:.007})
 basalt.onBeforeCompile=s=>{
  s.uniforms.noise={value:grain}
  s.vertexShader='varying vec3 world;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n world=position;')
  s.fragmentShader='varying vec3 world;uniform sampler2D noise;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 a=world.xz;
   diffuseColor.a=1.-smoothstep(3.,12.,length(a));
   float g=texture2D(noise,a*.024).r*.51+texture2D(noise,a*.18).r*.24+texture2D(noise,a*.71).r*.25;
   float pool=exp(-dot(a,a)*.21);float shadow=1.-exp(-dot(a,a)*4.)*.48;
   diffuseColor.rgb *= g*g*(.51+pool*2.57)*shadow;
   diffuseColor.rgb += (1.-pool)*vec3(.009,.014,.02);`)
 }
 const floor=new T.Mesh(terrain,basalt);floor.renderOrder=-4;basalt.depthWrite=false;floor.receiveShadow=true;earth.add(floor)
 let dust=new T.BufferGeometry(),pts=[]
 for(let i=0;i<390;i++)pts.push((rand()-.5)*6,rand()*3,(rand()-.82)*4)
 dust.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const sparks=new T.Points(dust,new T.PointsMaterial({size:.006,color:0xffd792,transparent:true,opacity:.48,depthWrite:false}));earth.add(sparks)
 let pebbles=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x423a34,roughness:.89}),1850)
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
  const plate2=plate.cloneNode(),p2=plate2.getContext('2d');p2.filter='blur(2.5px)';p2.drawImage(plate,0,0)
  const map=new T.CanvasTexture(plate2);map.colorSpace=T.SRGBColorSpace
  const mountain=new T.Mesh(new T.CylinderGeometry(radius,radius,radius*.77,144,1,true),new T.MeshBasicMaterial({map,transparent:true,opacity:haze,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}))
  mountain.position.y=1.18;mountain.rotation.y=offset;mountain.renderOrder=radius>18?-10:-8;earth.add(mountain)
 }
 range(24,2.13,.334,'#43505b',.88);range(15,4.69,.214,'#212832',.92)
 const makeHalo=(x,y,z,size,col,opacity)=>{
  const tile=document.createElement('canvas');tile.width=tile.height=256
  const cx=tile.getContext('2d'),spot=cx.createRadialGradient(128,128,0,128,128,128)
  spot.addColorStop(0,'#fff');spot.addColorStop(.18,'#ffffff9c');spot.addColorStop(.54,'#ffffff28');spot.addColorStop(1,'#ffffff00');cx.fillStyle=spot;cx.fillRect(0,0,256,256)
  const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(tile),color:col,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
  o.position.set(x,y,z);o.scale.setScalar(size);o.renderOrder=-6;earth.add(o)
 }
 makeHalo(5.25,3.75,-8.3,10.1,0xffcc83,.58);makeHalo(-1.7,1.4,-4,8.5,0x98bbd9,.33)
 const emberGeo=new T.BufferGeometry(),air=[]
 for(let i=0;i<690;i++){
  let x=(rand()-.5)*6,y=rand()**1.7*3.3,z=rand()*-6
  air.push(x,y,z,rand(),rand())
 }
 let xyz=new Float32Array(air.length*3/5);emberGeo.setAttribute('position',new T.BufferAttribute(xyz,3))
 const ember=new T.Points(emberGeo,new T.PointsMaterial({size:.013,color:0xff9745,transparent:true,opacity:.87,blending:T.AdditiveBlending,depthWrite:false}))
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
 const feet=[-1,1].map(sign=>{
  const o=new T.Mesh(new T.PlaneGeometry(.26,.48),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowTex),transparent:true,depthWrite:false,opacity:.94}))
  o.rotation.order='YXZ';o.rotation.set(-Math.PI*.5,sign*.21,0);earth.add(o);return o
 })
 let looping=false,slow=false,chosen=1,queued=0
 const history=[],trailGeometry=new T.BufferGeometry()
 const ribbonPos=new T.Float32BufferAttribute(new Float32Array(32*3),3),faces=[]
 for(let i=2;i<32;i+=2)faces.push(i-2,i-1,i,i-1,i+1,i)
 trailGeometry.setAttribute('position',ribbonPos);trailGeometry.setIndex(faces)
 const streak=new T.Mesh(trailGeometry,new T.MeshBasicMaterial({color:0xb7e8e9,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.118,side:T.DoubleSide}))
 streak.frustumCulled=false;scene.add(streak)
 function motionFX(){
  const hits=hitTimes[action],hit=hits.some(x=>Math.abs(x-u)<.083)
  if(![1,4].includes(action)||!points.trail.tip||!hit||idx!==0||action===4&&u<.5){history.length=0;streak.visible=false;return}
  if(history.length&&history[0].u>u)history.length=0
  if(!history.length||history[0].u!==u)history.unshift({...points.trail,t,u})
  while(t-history.at(-1).t>.078||history.length>16)history.pop()
  history.forEach((p,i)=>{
   const a=p.base.clone().lerp(p.tip,.29+i/history.length*.64)
   ribbonPos.setXYZ(2*i,a.x,a.y,a.z);ribbonPos.setXYZ(2*i+1,p.tip.x,p.tip.y,p.tip.z)
  })
  ribbonPos.needsUpdate=true;trailGeometry.setDrawRange(0,(history.length-1)*6)
  streak.visible=history.length>1
 }
 let clean=false,idx=0,t=0,action=0,u=0,paused=false,spin=false,last=0,job=0,points
 const active=()=>actors[state.sex],mobile=()=>innerWidth<861||innerHeight<551
 function render(){
  floatAsh(t);points=pose(active(),equipment,state,t,action,u);sparks.position.y=.102*Math.sin(t*.49);sparks.rotation.y=t*.031
  motionFX()
  feet.forEach((o,i)=>{const f=points.feet[i];o.position.set(f.pad.x,.0017,f.pad.z+.046);o.rotation.y=f.angle;o.material.opacity=Math.max(.21,.94-f.pad.y*9)})
  $('time').value=Math.round(u*1000)
  $('phase').textContent=action===0?'Bekleme':(action===2?u<.17?'Gard':u<.7?'Blok':'Dönüş':action===3?'Kaçış':action===4?u<.43?'Karşılama':'Karşı vuruş':u<.2?'Hazırlık':u<.43?'İlk vuruş':u<.693?'Dönüş':u<.87?'Bitiriş':'Toparlanma')
  if(idx===3){
   const focus=(points.center||points.hand).clone()
   if(state.weapon!==0)focus.y-=state.weapon===1?.036:.089
   c.position.add(focus.clone().sub(ctrl.target));ctrl.target.copy(focus)
  }
  const zoom=idx===0&&action&&state.weapon!==2?Math.min(T.MathUtils.smoothstep(u,0,.17),1-T.MathUtils.smoothstep(u,.84,1)):0
  if(zoom>0){
   c.zoom=1-zoom*((action===2?.06:action===3?.052:.166));c.updateProjectionMatrix()
  }else if(c.zoom!==1){c.zoom=1;c.updateProjectionMatrix()}
  r.render(scene,c)
 }
 function draw(now){
  job=0;let dt=Math.min(.1,(now-last)*.001);last=now
  if(!paused){
   if(slow)dt*=.5
   t+=dt
   if(action){
    u+=dt/lengths[action]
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
 function apply(){
  const st=state
  equipment.select(st);actors.forEach(a=>a.update(st));gear.visible=earth.visible=idx!==4;solo.visible=idx===4
  if(idx===4)active().root.visible=false
  const arm=['Kül Nöbeti','Mercan'][st.armor],weapon=['Orak','Gelgit','Silahsız'][st.weapon]
  const cat=st.race===1
  const custom=st.weapon!==2&&equipment.items.entries.get(st.weapon===0?'scythe':'sword')
  let label=st.weapon===2?weapon:(custom?.name||weapon)+(st.weapon===1&&st.shield?' + Kalkan':'')
  $('title').textContent=idx===4?(custom?.name||weapon):cat?st.sex?'Lâl':'Karan':st.sex?'Seren':'Demir'
  $('shield').disabled=st.weapon!==1;$('shield').textContent=st.weapon===0?'İki el dolu':st.weapon===2?'Kılıç gerekiyor':'Siper kalkanı'
  toggle($('shield'),st.weapon===1&&st.shield)
  let lastText=st.weapon===1&&st.shield?'Kalkan darbesi':'Karşı saldırı'
  $('counter').innerHTML='<small>4</small>'+lastText
  pick('race',st.race)
  $('sub').textContent=idx===4?'Silah incelemesi':(Object.keys(flags).some(k=>st[k])?arm:'İçlik')+'　/　'+label
  for(let id in flags)toggle($(id),st[id])
  pick('sex',st.sex);pick('armor',st.armor);pick('weapons',st.weapon);pick('palette',st.tint);pick('angles',idx)
  toggle($('beard'),st.beard);$('beard').style.display=st.sex||cat?'none':'block'
  buttons('angles')[4].hidden=st.weapon===2;buttons('angles')[1].textContent=st.helm?'Miğfer':'Yüz'
  $('hair').textContent=cat?st.hair?'Bozkır kürkü':'Kış kürkü':st.hair?'İlk saç':'Saçı değiştir'
  $('hair').style.gridColumn=st.sex||cat?'1/-1':'auto'
  for(let [m,col] of colors){m.color.copy(col);if(st.tint)m.color.set([0,0x283854,0x344a37,0x252629][st.tint]).multiplyScalar(m.name.includes('Cobalt')?1.47:1)}
  for(let i=0;i<2;i++){const s=i*2-1;feet[i].position.set(s*(st.sex?.154:.166),.0015,s*.089+.031)}
  schedule()
 }
 function frame(i){
  idx=i===4&&state.weapon===2?0:i;apply()
  const sex=state.sex,sc=state.weapon===0,sw=state.weapon===1,hel=state.helm,full=idx===0
  const poses=[[sc?.151:sw?-.066:0,(sex?.827:.9)+(hel?.068:0),.056,(sex?4.26:4.59)+(hel?.34:0),-.314,.046],[.004,(sex?1.553:1.68)+(hel?.055:0),.06,hel?1.29:.862,-.42,.021],[0,sex?1.237:1.343,.084,2.39,-.36,.075],[sc?-.022:sw?-.331:-.278,sex?(sc?.987:.794):(sc?1.109:.896),sc?.313:.182,sc?1.75:.824,-.41,.079],sw?[0,.323,0,2.48,.221,.012]:[-.071,.105,0,4.07,-.217,.026]]
  if(state.race===1){
   poses[1]=[.023,sex?1.543:1.668,.157,hel?1.44:1.214,-.485,.038]
   poses[0][0]=sc?.076:-.043;poses[0][4]=sc?-.32:-.38
  }
  if(sw&&state.shield)poses[4]=[.011,.324,0,2.56,-.153,.006]
  if(mobile()&&full)poses[0][1]+=.059
  const [x,y,z,d,az,h]=poses[idx]
  let dist=d*(mobile()?Math.max(full?1.13:1,[sc?.916:state.race?.792:.668,.665,.861,.84,.59][idx]/c.aspect):Math.max(1,[sc?1.36:1.05,1,1.04,1.09,1][idx]/c.aspect))
  ctrl.target.set(x,y,z);c.position.copy(ctrl.target).add(V(Math.sin(az)*dist,h,Math.cos(az)*dist))
  ctrl.update()
 }
 function size(){
  r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.clearViewOffset()
  if(!clean&&!mobile())c.setViewOffset(innerWidth,innerHeight,innerWidth*.039,0,innerWidth,innerHeight)
  c.updateProjectionMatrix();frame(idx)
 }
 for(const [k,name] of Object.entries(flags)){
  const b=document.createElement('button');b.id=k;b.textContent=name;$('slots').appendChild(b)
  b.onclick=()=>{state[k]=!state[k];idx===4||k==='helm'?frame(idx===4?0:idx):apply()}
 }
 buttons('angles').forEach((b,i)=>b.onclick=()=>frame(i))
 buttons('race').forEach((b,i)=>b.onclick=()=>{state.race=i;state.hair=0;frame(idx===4?0:idx)})
 $('shield').onclick=()=>{state.shield=!state.shield;frame(idx)}
 buttons('sex').forEach((b,i)=>b.onclick=()=>{state.sex=i;frame(idx===4?0:idx)})
 buttons('armor').forEach((b,i)=>b.onclick=()=>{state.armor=i;if(!Object.keys(flags).some(k=>state[k]))Object.assign(state,{...dress(),helm:false});idx===4?frame(0):apply()})
 buttons('weapons').forEach((b,i)=>b.onclick=()=>{state.weapon=i;state.shield=i===1;frame(idx)})
 buttons('palette').slice(0,4).forEach((b,i)=>b.onclick=()=>{state.tint=i;apply()})
 $('hair').onclick=()=>{state.hair=1-state.hair;state.helm=false;frame(1)}
 $('beard').onclick=()=>{state.beard=!state.beard;state.helm=false;frame(1)}
 $('strip').onclick=()=>{Object.assign(state,dress(false),{weapon:2,shield:false});frame(0)}
 $('dress').onclick=()=>{Object.assign(state,dress(),{shield:state.weapon===1,weapon:state.weapon===2?0:state.weapon});frame(0)}
 const pause=flag=>{paused=flag;$('stop').textContent=flag?'Oynat':'Duraklat';$('stop').title=flag?'Oynat':'Duraklat';toggle($('stop'),flag);schedule()}
 const rotate=flag=>{ctrl.autoRotate=spin=flag;toggle($('spin'),flag);$('spin').textContent=flag?'Durdur':'Döndür';schedule()}
 $('spin').onclick=()=>rotate(!spin);$('stop').onclick=()=>pause(!paused)
 $('drawer').onclick=()=>{$('drawer').textContent=$('rack').classList.toggle('open')?'Kapat':'Teçhizat'}
 r.domElement.onpointerdown=()=>{$('rack').classList.remove('open');$('drawer').textContent='Teçhizat'}
 const play=i=>{
  if(idx!==0)frame(0)
  if(!paused&&action&&u>.035&&u<.96){queued=i;buttons('battle').forEach((b,j)=>b.classList.toggle('queued',j===i-1));return}
  chosen=action=i;queued=0;u=0;pick('battle',i-1);pause(false)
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
   wear(state,slot);frame(0);list()
   $('message').textContent='Kuşanıldı. Karakter değiştirerek deneyin. × ile kaldırın.'
  }catch(err){$('message').textContent=err.message.slice(0,150)}
  e.target.value=''
 }
 $('slow').onclick=()=>toggle($('slow'),slow=!slow)
 $('loop').onclick=()=>{toggle($('loop'),looping=!looping);if(looping&&!action)play(chosen)}
 $('time').oninput=e=>{if(idx===4)frame(0);pause(true);action=chosen;pick('battle',action-1);u=+e.target.value/1000;queued=0;schedule()}
 buttons('battle').forEach((b,i)=>b.onclick=()=>play(i+1))
 window.addEventListener('keydown',e=>{if(e.repeat)return;if(['1','2','3','4'].includes(e.key))play(+e.key);if(e.code==='Space'){e.preventDefault();pause(!paused)}})
 $('reset').onclick=()=>{state=initial();queued=0;chosen=1;looping=slow=false;toggle($('loop'),false);toggle($('slow'),false);for(const k of Array.from(stack.entries.keys()))stack.clear(k);list();t=u=action=0;pick('battle',-1);rotate(false);pause(false);frame(0)}
 const changeMode=()=>{
  clean=!clean
  document.querySelector('main').hidden=clean;$('veil').hidden=clean;size()
 }
 $('clean').onclick=changeMode
 window.addEventListener('keydown',ev=>{if(ev.code==='KeyH'||(ev.code==='Escape'&&clean))changeMode()})
 r.domElement.addEventListener('dblclick',changeMode)
 window.onresize=size;size()
 window.inspectScene=()=>({...state,idx,t,u,action,queued,looping,slow,custom:Array.from(stack.entries.keys()),paused,triangles:r.info.render.triangles,grips:points?.grips,gear:gear.children.filter(x=>x.visible&&!x.isBone).map(x=>x.name)})
 if(audit)window.audit=(opts={},i=0,ts=0,act=0,phase=0,cam=null)=>{
  Object.assign(state,opts);frame(i);t=ts;action=act;u=phase
  if(cam){ctrl.target.fromArray(cam.slice(0,3));c.position.fromArray(cam.slice(3));ctrl.update()}
  render();return window.inspectScene()
 }
 render();$('busy').hidden=true
}
init().catch(e=>{$('busy').textContent='WebGL 2 destekleyen güncel bir tarayıcıda açın.';console.error(e.stack||e)})
