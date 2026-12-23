import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js"
import {OrbitControls} from "three/addons/controls/OrbitControls.js"
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js"
const $=id=>document.getElementById(id),stage=$('stage')
async function init(){
 const r=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});stage.append(r.domElement)
 r.setPixelRatio(Math.min(1.8,devicePixelRatio));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=0.86
 r.shadowMap.autoUpdate=false;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const c=new T.PerspectiveCamera(31,1,.015,32),scene=new T.Scene()
 const ctrl=new OrbitControls(c,r.domElement);ctrl.enablePan=false;ctrl.minDistance=.36;ctrl.maxDistance=8;ctrl.minPolarAngle=.25;ctrl.maxPolarAngle=Math.PI*.78;ctrl.autoRotateSpeed=.85
 let pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.022).texture;scene.environmentIntensity=.33;pm.dispose()
 let hemi=new T.HemisphereLight(0xfff5ee,0x5f6d82,.36);scene.add(hemi)
 function light(x,y,z,color,p){
  let l=new T.DirectionalLight(color,p);l.position.set(x,y,z);l.target.position.set(0,1,0);scene.add(l,l.target);return l
 }
 const key=light(-2.8,4,3.5,0xffe2c1,2.91);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{top:1.42,left:-1.54,bottom:-1.35,right:1.54,near:.1,far:10});key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.003;key.shadow.bias=-.00014
 light(2.4,2.7,1.5,0x9cdfff,1.28);light(1.67,3.4,-2.66,0xffd082,4.65);light(-3,1.1,-1.89,0x84d3ff,1.93)
 const bytes=Uint8Array.from(atob($('data').textContent),c=>c.charCodeAt(0))
 const data=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const gltf=await new GLTFLoader().parseAsync(data,'')
 const hero=gltf.scene;scene.add(hero)
 const parts=hero.children[0].children
 const groups=k=>parts.filter(o=>o.name.startsWith(k))
 const sword=groups("11")[0]
 const solo=sword.clone();solo.rotation.set(0,0,Math.PI);solo.position.set(0,.54,0);solo.scale.setScalar(.25);solo.visible=false;scene.add(solo)
 let armors=new Set
 hero.traverse(o=>{
  if(!o.isMesh)return
  o.receiveShadow=true;o.castShadow=true
  if(/enamel|Cobalt/.test(o.material.name))armors.add(o.material)
 })
 const altar=new T.Group;scene.add(altar)
 function add(g,m,y=0){const o=new T.Mesh(g,m);altar.add(o);o.position.y=y;return o}
 const brass=new T.MeshStandardMaterial({color:0xb78445,metalness:.84,roughness:.29}),rock=new T.MeshStandardMaterial({color:0x13212a,metalness:.38,roughness:.48})
 let ground=add(new T.CylinderGeometry(1.025,1.08,.086,112),rock,-.033);ground.receiveShadow=true
 for(let rad of [.59,.73,.755,.949,1.02])add(new T.TorusGeometry(rad,.004,8,144),brass,.012).rotation.x=Math.PI/2
 for(let j=0;j<36;j++){
  const a=j/36*2*Math.PI,o=add(new T.OctahedronGeometry(.078),brass,.013)
  o.scale.set(.36,.028,1);o.rotation.y=a;o.position.x=.85*Math.sin(a);o.position.z=.85*Math.cos(a)
 }
 const halo=new T.Group;scene.add(halo)
 const gilded=new T.MeshBasicMaterial({color:0xd69a4b,transparent:true,opacity:.55})
 for(const rad of [.775,.797,.864]){
  const tor=new T.Mesh(new T.TorusGeometry(rad,.0024,6,156),gilded)
  halo.add(tor)
 }
 for(let j=0;j<72;j++){let a=j*Math.PI/36,pt=new T.Mesh(new T.OctahedronGeometry(.021),gilded);pt.scale.set(.34,j%6===0?2:.64,.45);pt.rotation.z=-a;pt.position.set(.832*Math.sin(a),.832*Math.cos(a),0);halo.add(pt)}
 let idx=0,spin=false,job=0,last=0
 function draw(t){
  job=0
  if(spin)ctrl.update(Math.min(.05,(t-last)/1000))
  last=t
  halo.position.copy(ctrl.target).addScaledVector(c.getWorldDirection(new T.Vector3),.84);halo.position.y=1.014;halo.quaternion.copy(c.quaternion)
  r.render(scene,c)
  if(spin)schedule()
 }
 function schedule(){if(!job)job=requestAnimationFrame(draw)}
 ctrl.addEventListener('change',schedule)
 function pick(id,i){Array.from($(id).querySelectorAll('button')).forEach((el,k)=>el.classList.toggle('on',k===i))}
 function frame(i){
  idx=i;pick('angles',i);const only=i===3;hero.visible=!only;solo.visible=only;altar.visible=i===0;halo.visible=i===0
  $('title').textContent=only?'Gelgit':'Közsoy';$('sub').textContent=only?'Tek el kılıcı':'Körfez nöbetçisi'
  const a=c.aspect,m=a<1.01?Math.max(1.22,.89/a):1
  const [y,dist,az,h]=[[.746,4.12,-.216,.19],[1.314,1.402,-.43,.027],[1.034,2.69,.44,.107],[.856,2.48,.32,.025]][i]
  ctrl.target.set(0,y,i===1?.1:0)
  c.position.copy(ctrl.target).add(new T.Vector3(Math.sin(az)*dist*m,h,Math.cos(az)*dist*m))
  ctrl.update();r.shadowMap.needsUpdate=true;schedule()
 }
 function size(){r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();frame(idx)}
 window.onresize=size
 function toggle(k,id){$(id).onclick=()=>{if(idx===3)frame(0);let show=$(id).classList.toggle('on');for(let o of groups(k)){if(k==="05")o.traverse(p=>{if(p.isMesh&&p.material.name!=="Oxhide")p.visible=show});else o.visible=show;}r.shadowMap.needsUpdate=true;schedule()}}
 toggle('05','shoulder');toggle('11','sword');toggle('12','cape')
 function color(i){pick('palette',i);for(let mat of armors)mat.color.set((mat.name.includes('Cobalt')?[0x247582,0xb6454d,0x6653a4,0x323341]:[0x14515c,0x73222a,0x432e74,0x191a2a])[i]);schedule()}
 Array.from($('palette').children).forEach((el,i)=>el.onclick=()=>{if(idx===3)frame(0);color(i)})
 $('angles').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>frame(i))
 function rotate(flag){ctrl.autoRotate=spin=flag;$('spin').classList.toggle('on',spin);$('spin').textContent=spin?'Ⅱ　Durdur':'↻　Döndür';schedule()}
 $('spin').onclick=()=>rotate(!spin)
 $('reset').onclick=()=>{rotate(false);for(let id of ['sword','cape','shoulder'])if(!$(id).classList.contains('on'))$(id).click();color(0);frame(0)}
 size();$('busy').hidden=true;window.stats=()=>[r.info.render.triangles,idx,groups("05")[0].getObjectsByProperty("isMesh",true).filter(o=>o.visible).map(o=>o.material.name)]
}
init().catch(e=>{$('busy').textContent='WebGL 2 destekleyen güncel bir tarayıcıda açın.';console.error(e)})
