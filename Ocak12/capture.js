// 02_07, CMU Graphics Lab BVH (Hahne). Coordinates in the actor's frame.
// The source is a standing two-handed sword exercise. The game provides
// the step, a wider grip, a target and a return to the selected guard.
import motion from './cmu.json' with {type:'json'}
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const ease=(x,a,b)=>{let u=clamp((x-a)/(b-a));return u*u*u*(10-15*u+6*u*u)}
const mix=(x,y,t)=>x+(y-x)*t
const map=[[0,241],[.096,254],[.181,276],[.296,334],[.338,359],[.373,383],[.405,414],[.468,448],[.551,466],[.712,502],[.85,524],[1,529]]
function take(frame){
 const x=clamp(frame-motion.start,0,motion.clip.length-1.0001),i=Math.floor(x)
 return motion.clip[i].map((a,j)=>mix(a,motion.clip[i+1][j],x-i))
}
export function captured(u,control,spline,pull=1,sex=0){
 const [frame]=spline(map,u),m=take(frame)
 const [x,y,z,elevation,cant,dx,dy,dz,hipYaw,hipPitch,hipRoll,chestYaw,chestPitch,chestRoll,headYaw,headPitch,headRoll]=m
 const weight=ease(u,.049,.192)*(1-ease(u,.706,.937))
 const high=ease(y,.116,.46),down=1-ease(y,-.223,.081)
 // Remap the hips, thorax and head independently, preserving the lead
 // and lag between rotations. The load on the front foot is increased.
 const travel=ease(frame,340,439)
 const [coil,duck,lean,step,sway,tilt]=control.pos
 const bend=chestPitch*.77-.068
 const torso=(chestYaw+.211)*1.06
 const positions=[mix(coil,torso,.79),mix(duck,.083-.95*dy+.21*down+.013*hipPitch,.74),
  mix(lean,bend,.88),mix(step,-.122+dz*2.04+.299*travel,.57),
  mix(sway,-.057+1.64*dx,.79),mix(tilt,.292*chestRoll+.32*hipRoll,.79)]
 control.pos=control.pos.map((v,i)=>mix(v,positions[i],weight))
 // Reserve knee flexion on landing. A long lunge with the pelvis
 // still behind the supporting ankle would force a sudden vertical dip.
 const plant=ease(u,.211,.336)*(1-ease(u,.468,.66))
 control.pos[3]+=.086*plant
 const stepAt=control.foot
 control.foot=side=>{
  const a=stepAt(side)
  if(side>0)a[0]=.054+.753*(a[0]-.054)
  return a
 }
 const open=1-ease(u,.145,.248)
 control.hipLead=mix(control.hipLead,hipYaw+.187-.61*control.pos[0],weight*.78)
 control.neckAim=[headPitch*.41,headYaw*.55,headRoll*.45]
 control.neckBlend=weight
 // Fit the source palm centroid to the arm span of the hero. Move the
 // trailing wrist outside the breastplate when passing the low guard.
 const sweep=ease(frame,372,429)
 control.palm=[1.35*x-.014-.052*open-.471*sweep+.078*high,.383+1.326*y,.116+1.02*z+.059*open]
 control.palmWeight=weight
 const shaft=control.shaft
 shaft[3]=mix(shaft[3],elevation*.913+.038,.915*weight)
 shaft[4]=mix(shaft[4],cant*.83+.008+.18*down,.69*weight)
 control.tool[1]=mix(shaft[1],control.palm[1],weight)
 control.source=frame
 // The sword drill stops with both hands in front of the head. For the
 // longer pole, carry the grip over the crown and turn the hook behind
 // the shoulder. The chest opens before the haft reaches its reversal.
 // All corrections, including the release, end before the first contact.
 // The shorter reach profile enters the contact sampling window earlier.
 const release=sex?.386:.389
 if(pull>0&&u>.17&&u<release){
  const load=pull*ease(u,.17,.284)*(1-ease(u,.295,.381))
  const carry=pull*ease(u,.195,.311)*(1-ease(u,.312,release))
  const hook=pull*ease(u,.207,.316)*(1-ease(u,.323,release))
  control.pos[2]-=.12*load
  control.pos[0]+=.091*load
  control.hipLead-=.064*load
  control.neckAim[0]+=.059*load
  control.arc=carry
  control.lift=load
  shaft[3]+=.794*hook
  shaft[4]+=.156*carry
 }
 return control
}
