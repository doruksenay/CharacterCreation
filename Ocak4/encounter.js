import * as T from 'three'
import {V,pi,sin,cos,group} from './forge.js'
import {archPhase} from './archery.js'
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
export function encounter(hero,dragon,goblin,scene,earth,shadow,light,bow){
 const fireLight=new T.PointLight(0xff480b,0,4.7,1.56)
 scene.add(fireLight)
 const ash=new T.BufferGeometry(),xyz=new T.Float32BufferAttribute(new Float32Array(108*3),3)
 ash.setAttribute('position',xyz)
 const spray=new T.Points(ash,new T.PointsMaterial({color:0xff9d43,blending:T.AdditiveBlending,transparent:true,size:.018,depthWrite:false,toneMapped:false}))
 spray.frustumCulled=false;scene.add(spray)
 const hit=(v)=>Math.max(0,Math.min(1,v))
 let sceneId=-1
 function place(idx,st,t,act,u){
  const field=idx===5,beast=idx>5,d=idx===6||idx===8,g=idx===7
  const dx=st.enemy&&st.weapon===3,b=st.weapon===3
  hero.visible=!beast
  dragon.root.visible=field||d;goblin.root.visible=field||g
  const phase=archPhase(act,u)
  const fight=act&&act!==3?smooth(u,.014,.154)*(1-smooth(u,.853,.992)):0
  const ready=act===3?smooth(u,.021,.244)*(1-smooth(u,.712,.982)):fight
  let strikes=act===1?[.285,.59,.805]:act===4?[.338,.732]:[]
  let impact=b?phase.elapsed-(dx?.171:.041):act?Math.min(...strikes.map(x=>Math.abs(x-u)*2.27)):4
  let flash=b?bump(impact,.016,.064):Math.min(1,strikes.reduce((h,x)=>h+bump(u,x,.036),0))
  if(act===2&&!b)flash=Math.max(bump(u,.379,.042),bump(u,.632,.042))
  const near=field&&(!b||!dx),hitGob=near?flash:0,hitDrake=field&&dx?flash:0
  const turn=dx?3.004:1.736
  hero.position.set(field?-.697:0,0,field?.385:0)
  hero.rotation.y=field?(b?(dx?1.086:1.419):.846)+(turn-(b?(dx?1.086:1.419):.846))*ready:0
  st.aimPitch=field?(dx?.417:st.sex?-.138:-.204):.067
  if(field)hero.position.x+=b?0:.19*fight
  if(sceneId!==idx){
   sceneId=idx
   scene.fog.density=idx===8?.014:d?.021:field?.031:.058
   const edge=idx===8?10:idx===6?6:field?3.05:1.53
   Object.assign(shadow.camera,{left:-edge,right:edge,top:edge,bottom:-edge,far:idx===8?36:21})
   shadow.camera.updateProjectionMatrix()
   light.position.set(-3.7,4.8,3.22).multiplyScalar(d?2.42:1)
   light.target.position.set(0,d?2.63:1,0)
  }
  if(dragon.root.visible){
   dragon.root.position.set(field?2.273:0,0,field?-8.26:0)
   dragon.root.rotation.y=field?-.413:0
   let roar=field?.51*bump((t+1.31)%7.16,3.17,.694):.29*bump((t+1.31)%7.16,3.17,.694)
   if(d&&act)roar=act===1?smooth(u,.11,.34)*(1-smooth(u,.673,.98)):act===4?bump(u,.465,.167):0
   dragon.update(t,roar,hitDrake+(d&&act===2?bump(u,.4,.133):0))
   if(d&&act===3)dragon.root.position.z=-.694*ready
   if(d&&act===4)dragon.root.position.z=.871*bump(u,.463,.147)
   fireLight.position.copy(dragon.root.position).add(V(0,3.42,5.27).applyQuaternion(dragon.root.quaternion))
   fireLight.intensity=.617+roar*6.47
  }else fireLight.intensity=0
  if(goblin.root.visible){
   const swing=field&&act===2&&!b?bump(u,.28,.071)+bump(u,.537,.068):g&&act===1?bump(u,.231,.119)+bump(u,.631,.116):g&&act===4?bump(u,.342,.176):0
   goblin.root.position.set(field?1.156-(b?-.126:.484*fight)+hitGob*.066:0,0,field?.041:g&&act===3?-.5*ready:0)
   goblin.root.rotation.y=field?-.846-.504*ready:0
   goblin.update(t,swing,g&&act===2?bump(u,.386,.103):hitGob)
  }
  spray.visible=field&&flash>.037
  if(spray.visible){
   const p=b?dx?V(.562,3.491,-3.467):V(1.094,1.253,.118):act===2?V(-.036,1.366,.189):V(.404,1.049,.047)
   const age=b?hit((impact+.027)*9):hit(1-flash)
   for(let i=0;i<108;i++){
    const r=age*(.147+.254*(1+sin(i*443.1)))*(dx?1.741:1)
    xyz.setXYZ(i,p.x+r*cos(i*4),p.y+r*sin(i*32)-age*age*.128,p.z+r*cos(i*3.6))
   }
   spray.material.opacity=flash;spray.material.size=dx?.05:.016
   xyz.needsUpdate=true
  }
  return phase
 }
 return place
}
