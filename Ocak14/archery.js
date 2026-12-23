import {hookTime} from './hook.js'
import {powerTime} from './overhead.js'
import * as T from 'three'
import {V,pi,sin,cos,group,orb,tube,mesh,material,batch,panel} from './forge.js'
const clamp=T.MathUtils.clamp,S=(t,a,b)=>T.MathUtils.smoothstep(t,a,b),wave=(t,a,b,c,d)=>S(t,a,b)*(1-S(t,c,d)),Y=V(0,1,0)
export const timeOf=(s,a)=>a===6?hookTime:s.heavy&&s.weapon===0&&a===1?powerTime:s.weapon===3?[1,2.24,3.38,1.48,3.29][a]:[1,2.54,2.14,1.32,2.08][a]
export function archPhase(action,u){
 const burst=action===4,second=burst&&u>=.5,v=burst?u*2-(second?1:0):u
 const release=action===2?.711:.593,shoot=action!==3&&action>0
 const stretch=shoot?S(v,.058,action===2?.41:.527):0
 const recoil=shoot?wave(v,release,release+.047,release+.066,release+.243):0
 const raise=shoot?wave(v,.017,.44,release+.073,.978):0
 const pull=stretch*(1-S(v,release,release+.042))
 const elapsed=shoot?(v-release)*(action===2?3.38:burst?1.645:2.24):-2
 const load=shoot?S(v,release+.099,.994):1
 return {elapsed,stretch,pull,recoil,raise,release,v,load,second}
}
export function archerPose(st,action,u,t,profile,eye,shoulder){
 const phase=archPhase(action,u),{stretch,pull,raise,recoil,v,load,elapsed}=phase
 const {F,cat}=profile
 const dist=F*(cat?.578:.611)
 const yaw=.754*(1-raise)+.0027*sin(t*2),pitch=-.117*(1-raise)+(st.aimPitch??.067)*raise+recoil*.024
 const roll=-.314*(1-raise)-.116*raise+.186*recoil
 const q=new T.Quaternion().setFromEuler(new T.Euler(-pitch,yaw,roll,'YXZ'))
 const up=Y.clone().applyQuaternion(q),axis=V(0,0,1).applyQuaternion(q),side=V(1,0,0).applyQuaternion(q)
 const low=V(.084*F,shoulder.y-.244*F,.519*F)
 const cheek=eye.clone().add(V((cat?-.149:-.098)*F,-.066*F,(cat?.13:.085)*F))
 const port=up.clone().multiplyScalar(.061).addScaledVector(side,-.028)
 const hand=low.lerp(cheek.clone().sub(port).addScaledVector(axis,dist),raise)
 const span=.221+pull*(dist-.221)
 const seat=hand.clone().add(port).addScaledVector(axis,-span)
 const fingers=seat.clone()
 if(elapsed>=0)fingers.copy(cheek).add(V(-.052*recoil,-.026*recoil,-.147*recoil)).lerp(seat,load)
 return {q,hand,fingers,seat,axis,up,port,phase}
}
const steel=material(0xb9c3cb,.78,.257),gold=material(0xe5b46a,.797,.268),bronze=material(0xa2672d,.82,.349),black=material(0x211728,.52,.374),red=material(0x731816,.3,.395),yew=material(0x49241a),wrap=material(0x1b1815),fiber=material(0xd3b078,.27,.66)
const jade=material(0x0e8b86,.44,.194);jade.emissive.set(0x004641)
function makeArrow(parent){
 const a=group(parent)
 tube(a,yew,[[0,0,0,.005],[0,0,.386,.0058],[0,0,.746,.005]],6,10)
 for(let i=0;i<3;i++){
  let p=group(a);p.rotation.z=i*2*pi/3
  panel(p,i?red:fiber,7,3,(u,v)=>V(.004+v*(.015*(1-u)**.62),0,.037+.141*u+.012*v))
  panel(p,steel,4,3,(u,v)=>V((.006+.023*v)*(1-u),.005*(1-v)*(1-u),.736+u*.095-v*.017))
 }
 for(let z of [.021,.188,.699,.728])tube(a,gold,[[0,0,z-.007,.006],[0,0,z+.007,.006]],3)
 batch(a);return a
}
export function stave(root){
 const o=group(root),arms=[]
 const ring=(m,y,r,h)=>mesh(o,new T.CylinderGeometry(r,r,h,18),m,0,y,0)
 ring(wrap,0,.016,.201)
 for(let k=-7;k<=7;k++)ring(yew,k*.012,.0172,.008).rotation.z=.173
 for(let sign of [-1,1]){
  ring(gold,sign*.103,.028,.018);ring(bronze,sign*.119,.034,.016)
  ring(wrap,sign*.133,.03,.018)
  const limb=group(o,0,sign*.121)
  const limbPts=[[0,0,0,.027],[0,.107,.017,.035],[0,.238,.017,.027],[0,.394,-.036,.024],[0,.528,-.146,.019],[0,.609,-.192,.013],[0,.692,-.161,.011],[0,.729,-.122,.003]]
  const style=(m,x,z,r)=>tube(limb,m,limbPts.map(([a,b,c,d])=>[a+x*d,b,c+z*d,d*r]),46,10)
  style(black,0,0,1);style(yew,0,-.413,.775);style(gold,0,.94,.175)
  for(let i of [-1,1]){
   style(bronze,i*.843,.29,.226);style(gold,i*.782,-.497,.119)
   const p=tube(limb,gold,[[.005*i,.028,.024,.022],[.014*i,.092,.063,.018],[.017*i,.153,.071,.011],[.004*i,.239,.058,.002]],16)
   tube(limb,bronze,[[.01*i,.083,.033,.016],[.017*i,.128,.074,.011],[.016*i,.179,.1,.006],[0,.216,.138,.001]],12)
  }
  mesh(limb,new T.OctahedronGeometry(.033).scale(.84,1.93,.84),gold,0,.111,.064)
  mesh(limb,new T.OctahedronGeometry(.024).scale(.85,1.93,1.02),jade,0,.111,.079)
  for(let k=0;k<5;k++)mesh(limb,new T.TorusGeometry(.018-k*.0009,.003,6,16),k===0||k===4?gold:red,0,.544+k*.012,-.153-.0066*k).rotation.x=1.01
  tube(limb,gold,[[0,.604,-.189,.015],[0,.683,-.169,.013],[0,.726,-.113,.007],[0,.746,-.086,.0005]],17)
  batch(limb)
  for(let obj of limb.children){
   obj.geometry.userData.rest=obj.geometry.attributes.position.array.slice()
   obj.frustumCulled=false
  }
  limb.scale.y=sign
  arms.push(limb)
 }
 batch(o)
 return {o,arms}
}
export function makeBow(parent){
 const root=group(parent),{o,arms}=stave(root)
 const string=arms.map(()=>mesh(root,new T.CylinderGeometry(.00158,.00158,1,6),fiber))
 const arrow=makeArrow(root)
 let custom=null
 const builtin=o.children.slice()
 const bend=(p,d)=>{
  let sign=Math.sign(p.y),r=Math.max(0,(Math.abs(p.y)-.121)/.655)
  p.y-=sign*.102*d*r*r;p.z-=.235*d*Math.pow(r,1.58)
  return p
 }
 function replace(source){
  if(custom){custom.node.traverse(a=>a.geometry?.dispose());custom.node.removeFromParent();custom=null}
  for(let part of builtin)part.visible=!source
  if(!source)return
  source.updateWorldMatrix(true,true)
  const ref=new T.Box3().setFromObject(source,true),grip=source.getObjectByName('Grip')
  const origin=grip?grip.getWorldPosition(V()):ref.getCenter(V())
  const scale=1.734/ref.getSize(V()).y
  const anchor=sign=>{
   const node=source.getObjectByName(sign<0?'TipBottom':'TipTop')
   return node?node.getWorldPosition(V()).sub(origin).multiplyScalar(scale):V(0,sign*.776,-.183)
  }
  const node=group(o)
  const top=anchor(1),bottom=anchor(-1)
  source.traverse(a=>{
   if(!a.isMesh)return
   const g=a.geometry.clone().applyMatrix4(a.matrixWorld)
   g.translate(-origin.x,-origin.y,-origin.z).scale(scale,scale,scale)
   g.userData.rest=g.attributes.position.array.slice()
   const part=mesh(node,g,a.material);part.frustumCulled=false
  })
  custom={node,top,bottom}
  return node
 }
 function update(b){
  const {phase,q,hand,fingers,seat,axis}=b
  o.position.copy(hand);o.quaternion.copy(q)
  const after=phase.elapsed
  const flex=phase.pull+(after>0?.1*Math.exp(-after*16)*sin(after*81):0)
  if(custom){
   const point=V()
   for(const o of custom.node.children){
    const g=o.geometry,src=g.userData.rest,p=g.attributes.position
    for(let i=0;i<p.count;i++){
     bend(point.fromArray(src,3*i),flex)
     p.setXYZ(i,point.x,point.y,point.z)
    }
    p.needsUpdate=true
   }
  }
  for(let j=0;j<2;j++){
   const limb=arms[j]
   if(!custom)for(let obj of limb.children){
    const g=obj.geometry,p=g.attributes.position,src=g.userData.rest
    for(let k=0;k<p.count;k++){
     const i=k*3,r=Math.max(0,src[i+1]/.655)
     p.setXYZ(k,src[i],src[i+1]-.102*flex*r*r,src[i+2]-.235*flex*r**1.58)
    }
    p.needsUpdate=true
   }
   const tip=bend(custom?(j?custom.top:custom.bottom).clone():V(0,(j?1:-1)*.776,-.183),flex).applyQuaternion(q).add(hand)
   const a=string[j];a.position.copy(tip).lerp(seat,.5)
   a.scale.y=tip.distanceTo(seat);a.quaternion.setFromUnitVectors(Y,tip.sub(seat).normalize())
  }
  arrow.quaternion.copy(q);arrow.position.copy(seat)
  if(after>=0){
   const fly=after<.41
   if(fly){
    const d=after*19.6
    arrow.position.addScaledVector(axis,Math.max(0,d-(1-phase.pull)*.39));arrow.position.y-=4.905*after*after
    arrow.rotateX(Math.atan(9.81*after/19.6))
   }else if(phase.load>.67)arrow.position.lerp(fingers,1-phase.load)
   arrow.visible=fly||phase.load>.67
  }else arrow.visible=true
 }
 return {root,update,string,arrow,stave:o,replace}
}
