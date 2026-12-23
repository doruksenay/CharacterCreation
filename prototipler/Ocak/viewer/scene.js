import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {OrbitControls} from "three/addons/controls/OrbitControls.js"
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js"
const $=id=>document.getElementById(id),stage=$('stage')
async function init(){
 const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});stage.append(r.domElement)
 r.setPixelRatio(Math.min(1.8,devicePixelRatio));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.06
 r.shadowMap.autoUpdate=false;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const c=new T.PerspectiveCamera(31,1,.015,32),scene=new T.Scene()
 const ctrl=new OrbitControls(c,r.domElement);ctrl.enablePan=false;ctrl.minDistance=.36;ctrl.maxDistance=8;ctrl.minPolarAngle=.25;ctrl.maxPolarAngle=Math.PI*.78;ctrl.autoRotateSpeed=.85
 let pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.022).texture;scene.environmentIntensity=.63;pm.dispose()
 let hemi=new T.HemisphereLight(0xfff5ee,0x5f6d82,.36);scene.add(hemi)
 function light(x,y,z,color,p){
  let l=new T.DirectionalLight(color,p);l.position.set(x,y,z);l.target.position.set(0,1,0);scene.add(l,l.target);return l
 }
 const key=light(-2.8,4,3.5,0xffe2c1,3.13);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{top:1.8,left:-1.9,bottom:-1.8,right:1.9,near:.1,far:10});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.003;key.shadow.bias=-.00014
 light(2.4,2.7,1.5,0x9cdfff,1.28);light(1.67,3.4,-2.66,0xffd19c,4.65);light(-3,1.1,-1.89,0x84d3ff,1.93)
 const bytes=Uint8Array.from(atob($('data').textContent),c=>c.charCodeAt(0))
 const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const gltf=await new GLTFLoader().parseAsync(data,'')
 const hero=gltf.scene;scene.add(hero)
 const parts=hero.children[0].children
 const groups=k=>parts.filter(o=>o.name.startsWith(k))
 const sword=groups('W1')[0],scythe=groups('W2')[0]
 const solo=new T.Group();scene.add(solo)
 const single=[scythe,sword].map((g,i)=>{
  let o=g.clone();o.rotation.set(0,0,0);o.position.set(0,0,0);o.scale.setScalar(.25);solo.add(o);return o
 })
 const materialSet=new Set(),colors=new Map()
 for(let parent of [hero,solo])parent.traverse(o=>{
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
      diffuseColor.rgb *= .65+n*.88;
      diffuseColor.rgb+=vec3(.108,.098,.079)*(1.-grain.a)*metalness;`)
     .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.055+(n-.5)*.55,.14,.94);')
  }
 }
 const ground=new T.Group;scene.add(ground)
 function disk(r,h,y,col,metal){
  let o=new T.Mesh(new T.CylinderGeometry(r,r*1.019,h,128),new T.MeshStandardMaterial({color:col,roughness:.68,metalness:metal}))
  o.position.y=y;ground.add(o);o.receiveShadow=true
 }
 disk(.976,.114,-.052,0x292a2a,.39);disk(.983,.008,-.029,0xa38560,.76);disk(1.018,.02,-.103,0x504033,.77)
 let state={armor:0,weapon:0,cape:true,shoulder:true,tint:0},idx=0,spin=false,job=0,last=0
 function draw(t){
  job=0
  if(spin)ctrl.update(Math.min(.05,(t-last)/1000))
  last=t;r.render(scene,c)
  if(spin)schedule()
 }
 function schedule(){if(!job)job=requestAnimationFrame(draw)}
 ctrl.addEventListener('change',schedule)
 function pick(id,i){Array.from($(id).querySelectorAll('button')).forEach((el,k)=>el.classList.toggle('on',k===i))}
 function apply(){
  for(let part of parts){
   let n=part.name
   let enabled=n.startsWith('M')?state.armor===1:n.startsWith('K')?state.armor===0:n.startsWith('W1')?state.weapon===1:n.startsWith('W2')?state.weapon===0:n.startsWith('12')?state.cape:true
   if(/^K3|^K5|^M05/.test(n))enabled=enabled&&state.shoulder
   part.visible=enabled
  }
  single.forEach((o,i)=>o.visible=i===state.weapon)
  let names=['Orak','Gelgit']
  $('title').textContent=idx===4?names[state.weapon]:'Közsoy'
  $('sub').textContent=idx===4?'Silah incelemesi':['Kül Nöbeti','Mercan'][state.armor]+'　/　'+names[state.weapon]
  for(let [name,on] of Object.entries({ash:!state.armor,sea:state.armor,scythe:!state.weapon,sword:state.weapon,cape:state.cape,shoulder:state.shoulder})){
   $(name).classList.toggle('on',!!on);$(name).setAttribute('aria-pressed',!!on)
  }
  pick('palette',state.tint)
  for(let [m,col] of colors){
   m.color.copy(col)
   if(state.tint)m.color.set([0,0x273856,0x334932,0x25252a][state.tint]).multiplyScalar(m.name.includes('Cobalt')?1.48:1)
  }
  r.shadowMap.needsUpdate=true;schedule()
 }
 function frame(i){
  idx=i;pick('angles',i);hero.visible=i!==4;solo.visible=i===4;ground.visible=i===0
  let isSword=state.weapon===1
  const [x,y,z,dist,az,h]=[isSword?[-.153,1,.06,4.42,-.153,.04]:[-.295,1,.12,4.55,-.118,.08],[0,1.736,.055,1.20,-.415,.028],[0,1.34,.09,2.662,.271,.046],[-.393,1.043,.346,.79,-.292,.091],isSword?[0,.326,0,2.286,.292,.009]:[-.089,.108,0,3.831,-.187,.064]][i]
  let m=c.aspect<1.04?Math.max(1.34,[.837,.937,.987,.856,.54][i]/c.aspect):1
  ctrl.target.set(x,y,z);c.position.copy(ctrl.target).add(new T.Vector3(Math.sin(az)*dist*m,h,Math.cos(az)*dist*m));ctrl.update()
  apply()
 }
 function size(){r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();frame(idx)}
 window.onresize=size
 for(let [i,id] of ['ash','sea'].entries())$(id).onclick=()=>{state.armor=i;idx===4?frame(0):apply()}
 for(let [i,id] of ['scythe','sword'].entries())$(id).onclick=()=>{state.weapon=i;idx===4?frame(4):apply()}
 for(let id of ['cape','shoulder'])$(id).onclick=()=>{state[id]=!state[id];idx===4?frame(0):apply()}
 Array.from($('palette').children).forEach((el,i)=>el.onclick=()=>{state.tint=i;idx===4?frame(0):apply()})
 $('angles').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>frame(i))
 function rotate(flag){ctrl.autoRotate=spin=flag;$('spin').classList.toggle('on',spin);$('spin').textContent=spin?'Ⅱ　Durdur':'↻　Döndür';schedule()}
 $('spin').onclick=()=>rotate(!spin)
 $('reset').onclick=()=>{rotate(false);state={armor:0,weapon:0,cape:true,shoulder:true,tint:0};frame(0)}
 size();$('busy').hidden=true
 window.inspectScene=()=>({idx,...state,visible:parts.filter(o=>o.visible).map(o=>o.name),triangles:r.info.render.triangles})
}
init().catch(e=>{$('busy').textContent='WebGL 2 destekleyen güncel bir tarayıcıda açın.';console.error(e)})
