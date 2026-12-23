import {opponentX} from './contact.js'
import {attackPose} from './score.js'
import * as T from 'three'
import {V,pi,sin,cos,group} from './forge.js'
import {archPhase} from './archery.js'
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const bump=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
export function encounter(hero,dragon,goblin,scene,earth,shadow,light,bow){
 const fireLight=new T.PointLight(0x0e7cff,0,4.7,1.56)
 const nick=new T.PointLight(0xffb960,0,.84,1.81)
 scene.add(fireLight,nick)
 const ash=new T.BufferGeometry(),xyz=new T.Float32BufferAttribute(new Float32Array(108*3),3)
 ash.setAttribute('position',xyz)
 const spray=new T.Points(ash,new T.PointsMaterial({color:0xff9d43,blending:T.AdditiveBlending,transparent:true,size:.018,depthWrite:false,toneMapped:false}))
 spray.frustumCulled=false;scene.add(spray)
 const hit=(v)=>Math.max(0,Math.min(1,v))
 let sceneId=-1
 function place(idx,st,t,act,u,clock=null){
  const timed=clock?.active,blow=timed&&clock.event,haul=act===6&&idx===5
  const field=idx===5,beast=idx>5,d=idx===6||idx===8,g=idx===7
  const duo=st.chain,melee=!!duo&&st.weapon!==3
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
  const contacts=act===2?[.38,.621]:strikes
  const elapsed=timed?(blow?clock.age:9):b?impact:contacts.length?Math.min(...contacts.filter(x=>x<=u).map(x=>(u-x)*(act===1?2.54:act===2?2.14:2.08))):9
  const near=field&&(!b||!dx),hitGob=near?flash:0,hitDrake=field&&dx?flash:0
  const turn=dx?3.004:1.736
  hero.position.set(field?-.697:0,0,field?.385:0)
  hero.rotation.y=field?(b?(dx?1.086:1.419):.846)+(turn-(b?(dx?1.086:1.419):.846))*ready:0
  st.aimPitch=field?(dx?.417:st.sex?-.138:-.204):.067
  if(field&&!b){
   hero.position.set(-.647,0,.227);hero.rotation.y=1.727
  }
  if(sceneId!==idx){
   sceneId=idx
   scene.fog.density=idx===8?.009:d?.016:field?.048:.055
   const edge=idx===8?10:idx===6?6:field?3.05:1.53
   Object.assign(shadow.camera,{left:-edge,right:edge,top:edge,bottom:-edge,far:idx===8?36:21})
   shadow.camera.updateProjectionMatrix()
   light.position.set(-3.7,4.8,3.22).multiplyScalar(d?2.42:1)
   light.target.position.set(0,d?2.63:1,0)
  }
  if(dragon.root.visible){
   dragon.root.position.set(field?b?2.273:-10.04:0,0,field?b?-8.88:-13.8:0)
   dragon.root.rotation.y=field?b?-.413:.633:0
   let roar=field?.51*bump((t+1.31)%7.16,3.17,.694):.29*bump((t+1.31)%7.16,3.17,.694)
   if(d&&act)roar=act===1?smooth(u,.11,.34)*(1-smooth(u,.673,.98)):act===4?bump(u,.465,.167):0
   dragon.update(t,roar,hitDrake+(d&&act===2?bump(u,.4,.133):0),idx===6,d&&act===4?bump(u,.511,.091)-.31*bump(u,.308,.113):0)
   if(d&&act===3)dragon.root.position.z=-.694*ready

   fireLight.position.copy(dragon.root.position).add(V(0,3.42,5.27).applyQuaternion(dragon.root.quaternion))
   fireLight.intensity=.617+roar*6.47
  }else fireLight.intensity=0
  if(goblin.root.visible){
   const [wind,strike,follow]=melee?attackPose(duo.x,[.744,1.216,1.982,2.595]):
     attackPose(u*(act===1?2.54:act===2?2.14:act===3?1.32:2.08),
      field&&!b?(act===2?[.813,1.329]:act===3?[.646]:act===4?[.604]:[]):
      g&&act===1?[.647,1.683]:g&&act===4?[.927]:[])
   const rest=opponentX(st.weapon)
   goblin.root.position.set(field?(b?1.282:rest):0,0,field?.041:g&&act===3?-.271*ready:0)
   goblin.root.rotation.y=field?-1.388:0
   const response=timed?(blow?clock.body:0):(!b&&act===2?0:b?hitGob:field?smooth(elapsed,-.018,.054)*(1-smooth(elapsed,.065,.309)):0)
   goblin.update(t,strike,g&&act===2?bump(u,.386,.103):response,wind,follow,g&&act===3?ready:0,field&&act===2&&!b,blow&&!haul?clock:null,!haul&&clock?.row[0]?.heavy?clock.t-clock.row[0].at:null)
  }
  nick.intensity=0
  spray.visible=field&&elapsed>=0&&elapsed<.232&&act!==3
  const blockTime=field&&!b&&act===2&&(st.weapon===0||st.shield&&st.weapon===1)
    ?(u-(u<.5?.38:.621))*(duo?1.96:2.14):10
  const block=smooth(blockTime,-.241,-.015)*(1-smooth(blockTime,.035,.225))
  if(haul||spray.visible||block>0)phase.contact=(pose,shield)=>{
   const age=hit(elapsed/.232)
   const at=pt=>pt.clone().applyQuaternion(hero.quaternion).add(hero.position)
   let center=b?dx?V(.562,3.491,-3.467):V(1.094,1.253,.118):V(.417,1.177,.049)
   const guard=pose.sh&&(act===2||act===4&&u<.46)
   if(haul){
    center=goblin.haul(u,at(pose.trail.tip))
    if(!spray.visible)return
    nick.position.copy(center).add(V(-.159,.043,.127))
    nick.intensity=.84*Math.exp(-elapsed*23)
   }else if(block>0){
    const stop=guard?at(V(-.028,.046,.179).applyQuaternion(shield.quaternion).add(pose.sh)):
      at(pose.grips[0].clone().lerp(pose.grips[1],.56))
    const edge=goblin.block(stop,block,guard)
    if(!spray.visible)return
    center=stop.lerp(edge,.5)
   }else if(blow)center.fromArray(blow.point)
   else if(guard)center=at(V(-.036,.022,.164).applyQuaternion(shield.quaternion).add(pose.sh))
   else if(!b&&pose.trail.tip){
    const line=new T.Line3(at(pose.trail.base),at(pose.trail.tip))
    const point=line.closestPointToPoint(center,true,V())
    center.lerp(point,.5*(1-smooth(age,0,.376)))
   }
   for(let i=0;i<108;i++){
    if(blow){
     const spread=Math.min(1.21,.37+blow.J/36),k=age*spread*(.62+.25*sin(i*173.3))
     const r=k*(.46+.28*cos(i*25.7))*(clock?.power?1.37:1)
     xyz.setXYZ(i,center.x+k*blow.dir[0]*.44+r*cos(i*4),center.y+k*(.186+.38*blow.dir[1])+r*sin(i*32)-age*age*.264,center.z+k*blow.dir[2]*.44+r*cos(i*3.6))
     continue
    }
    const r=age*(.146+.254*(1+sin(i*443.1)))*(dx?1.741:1)
    xyz.setXYZ(i,center.x+r*cos(i*4),center.y+r*sin(i*32)+.092*age-age*age*.197,center.z+r*cos(i*3.6))
   }
   spray.material.color.set(clock?.power?0xffbe59:guard?0xffcb8a:0xff7622);spray.material.color.multiplyScalar(clock?.power?3.2:1)
   spray.material.opacity=Math.pow(1-age,1.51)*(blow?.kind==='fist'?.17:1);spray.material.size=dx?.05:clock?.power?.024:blow?.016:.022
   xyz.needsUpdate=true
  }
  return phase
 }
 return place
}
