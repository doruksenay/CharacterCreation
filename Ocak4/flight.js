import {V} from './forge.js'
import {pose} from './rig.js'
// Freeze the world-space release, then integrate the flight independently of the hands.
// A scrub to the middle of a shot reconstructs the same release as continuous playback.
export function arrows(hero,kit){
 let cache
 return function shoot(actor,st,idx,t,act,u,phase){
  const isBow=st.weapon===3,dt=phase.elapsed,arena=idx===5,shot=kit.bow.arrow
  const midair=isBow&&dt>=0&&dt<.41&&idx!==4
  if(midair){
   const fireAt=t-dt
   const tag=[idx,st.sex,st.race,act,phase.second,st.enemy,Math.round(fireAt*1000)].join(',')
   if(!cache||tag!==cache.tag){
    const release=act===4?(phase.release+(phase.second?1:0))*.5:phase.release
    const b=pose(actor,kit,st,fireAt,act,release).archery
    const start=b.seat.clone().applyQuaternion(hero.quaternion).add(hero.position)
    const dir=b.axis.clone().applyQuaternion(hero.quaternion)
    let target=st.enemy?V(.562,3.491,-3.467):V(1.094,1.253,.118)
    const span=start.distanceTo(target)
    const speed=19.6,flight=(span-.771)/speed
    const velocity=arena?target.clone().sub(start).add(V(0,4.905*flight*flight,0)).normalize().multiplyScalar(speed):dir.multiplyScalar(speed)
    cache={tag,start,velocity,flight}
   }
  }else cache=null
  const points=pose(actor,kit,st,t,act,u)
  if(midair){
   const inv=hero.quaternion.clone().invert()
   const age=arena?Math.min(dt,cache.flight):dt
   shot.position.copy(cache.start).addScaledVector(cache.velocity,age);shot.position.y-=4.905*age*age
   shot.position.sub(hero.position).applyQuaternion(inv)
   const dir=cache.velocity.clone();dir.y-=9.81*age;dir.applyQuaternion(inv).normalize()
   shot.quaternion.setFromUnitVectors(V(0,0,1),dir)
   if(arena)shot.visible=dt<cache.flight+.107
  }
  return points
 }
}
