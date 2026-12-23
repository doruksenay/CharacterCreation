import {lateral} from './combat.js'
import {catchAt,hookTime} from './hook.js'
import live from './live.json' with {type:'json'}
import heavy from './heavy.json' with {type:'json'}
import tracks from './tracks.json' with {type:'json'}
import {contactKey} from './contact.js'
import {duration} from './score.js'
import {timeOf} from './archery.js'

// All authored coordinates use metres and seconds. The effective masses are
// adjustable feel parameters at the contact, not the weights of the meshes.
export const mass={hook:3.4,sword:2.55,shield:5.1,fist:3}
export const target=16,restitution=.12
export function impulse(vn,m,M=target,e=restitution){
 return Math.max(0,vn)*(1+e)/(1/m+1/M)
}
export const holdTime=J=>Math.min(.060,.022+.00095*J)
export function spring(age,J,M=target){
 return age<=0?0:J/M*Math.exp(-10*age)*Math.sin(12*age)/12
}
export function gainFor(e){
 return Math.min(1.75,Math.max(1.21,15/e.speed),e.kind==='hook'?(e.j===2?1.29:1.55):e.kind==='sword'?1.32:1.28)
}
export function describe(e){
 const gain=gainFor(e),vn=e.vn*gain,J=impulse(vn,mass[e.kind])
 return {...e,gain,vn,speed:e.speed*gain,J,hold:holdTime(J)}
}
const dataset=data=>Object.fromEntries(Object.entries(data).map(([key,row])=>[key+'H',row.map(e=>{
 const gain=1.13,vn=e.vn*gain,J=impulse(vn,4.24)
 return {...e,gain,vn,J,speed:e.speed*gain,hold:.071,heavy:true}
})]))
const forceful=dataset(heavy),recorded=dataset(live)
const prepared=Object.fromEntries(Object.entries(tracks).map(([key,row])=>[key,row.map(describe)]))
// Cubic Hermite time map. At both window boundaries pose and playback
// velocity are unchanged. During contact the target continues to move.
export function retime(t,row,stop=true){
 for(let i=0;i<row.length;i++){
  const e=row[i],d=t-e.at
  const L=Math.min(.221,i?(e.at-row[i-1].at)*.47:Infinity)
  const R=Math.min(.251,i<row.length-1?(row[i+1].at-e.at)*.49:Infinity)
  if(d<=-L||d>=R)continue
  if(d<0){
   const x=1+d/L
   return t+(e.gain-1)*d*x*x
  }
  if(!stop){
   const x=1-d/R
   return t+(e.gain-1)*d*x*x
  }
  // A small, bounded give follows the target during the stop. The grip
  // compresses its motion by up to 38 mm along the pre-impact tangent.
  const give=Math.min(.038/e.speed,.105*e.hold)
  if(d<=e.hold)return e.at+give*(1-(1-d/e.hold)**3)
  const x=(d-e.hold)/(R-e.hold)
  return e.at+give+x*x*((3-2*x)*(R-give)+(x-1)*(R-e.hold))
 }
 return t
}
export function impactClock(st,idx,clip,u){
 const power=st.heavy&&st.weapon===0&&clip===1
 const key=contactKey(st,clip)+(power?'H':''),list=power?(st.capture?recorded:forceful)[key]:prepared[key],len=clip===5?duration(st.weapon):timeOf(st,clip)
 const off={poseU:u,active:false,event:null,t:u*len,row:[],key}
 if(clip===6&&st.weapon===0&&idx===5){
  const event={j:0,at:catchAt*hookTime,hold:.07,kind:'hook',haul:true,
    ...lateral,J:impulse(lateral.speed*.8,mass.hook)}
  const age=off.t-event.at
  const ret={...off,active:true,row:[event],haul:true}
  if(age<0)return ret
  const kick=x=>x<=0?0:Math.exp(-x*20)*Math.sin(87*x)
  return {...ret,event,age,body:0,arms:0,head:0,power:true,side:.98,lift:-.12,
   shock:1.19*kick(age)-.78*kick(off.t-.605*hookTime)}
 }
 if(st.classic||!(idx===5||idx===0)||!list)return off
 const row=list.filter(e=>e.kind!=='shield'||st.shield)
 const t=u*len,field=idx===5,poseU=retime(t,row,field)/len
 if(!field)return {...off,poseU}
 const event=row.findLast(e=>e.at<=t)
 const active=clip!==5||t>2.14
 if(!event)return {...off,poseU,active,row}
 const age=t-event.at,J=event.J
 const deflect=d=>Math.min(1.46,13*spring(age-d,J))
 const side=event.dir[2],lift=event.dir[1]
 return {t,poseU,active,key,row,event,age,side,lift,power,body:deflect(0),head:deflect(.031),arms:deflect(.052),
  shock:Math.min(1.25,J/29)*Math.exp(-age*22)*Math.sin(94*age)}
}
