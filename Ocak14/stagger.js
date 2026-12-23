import * as T from 'three'
import {V,group} from './forge.js'
const S=T.MathUtils.smoothstep
// Two independently planted legs. All bone matrices map rest-space points
// directly to the current pose (same convention as the rest of the goblin).
export function support(root,skin,weights,ids){
 const feet=[group(root),group(root)],thigh=[group(root),group(root)],shin=[group(root),group(root)]
 const p=skin.attributes.position
 for(let i=0;i<p.count;i++){
  const j=4*i,y=p.getY(i),w=weights[j],s=p.getX(i)>0?1:0
  if(w<1e-7||weights[j+2]+weights[j+3]>.001||y>.68)continue
  const k=S(y,.253,.408),ankle=1-S(y,.083,.179)
  ids[j]=6+s;ids[j+2]=8+s;ids[j+3]=10+s
  weights[j]=w*k;weights[j+2]=w*(1-k-ankle);weights[j+3]=w*ankle
 }
 function link(o,p,q,a,b){
  o.quaternion.setFromUnitVectors(q.clone().sub(p).normalize(),b.clone().sub(a).normalize())
  o.position.copy(a).sub(p.clone().applyQuaternion(o.quaternion))
 }
 function update(t,torso,head,arm,idle,skirt){
  const bar=(a,b,c,d)=>S(t,a,b)*(1-S(t,c,d))
  const rear=bar(.022,.211,.918,1.151),front=bar(.211,.383,.719,.918)
  const back=.44*(.54*rear+.46*front)+.094*bar(.009,.142,.224,.412)
  const sink=.095*bar(0,.091,.137,.234)+.121*bar(.129,.331,.673,1.168)+.038*bar(.81,.947,1.073,1.183)
  const lean=.052*bar(.057,.23,.35,.57)-.049*bar(.421,.697,.781,1.02)
  const d=V(lean,-sink,-back)
  const brace=bar(.012,.172,.231,.407),fold=bar(.168,.354,.584,.936)
  const pivot=V(0,.655,0),anchor=pivot.clone().applyQuaternion(torso.quaternion)
  torso.rotation.x+=.724*fold-.368*brace
  torso.rotation.y+=.581*brace-.487*fold
  torso.rotation.z+=.197*brace-.304*fold
  torso.position.add(d).add(anchor).sub(pivot.applyQuaternion(torso.quaternion))
  head.rotation.x+=.233*brace-.521*fold
  head.rotation.y+=.28*fold
  arm.rotation.z-=.91*brace+.26*fold
  arm.rotation.x+=.72*brace-.56*fold
  idle.rotation.z+=1.07*brace
  idle.rotation.x+=.39*brace-.774*fold
  skirt.position.add(d);skirt.rotation.y+=.182*brace-.217*fold
  solve(d,[front,rear].map((k,i)=>V((i?1:-1)*.029*k,4*k*(1-k)*(i?.131:.091),-(i?.513:.345)*k)))
 }
 function solve(d,steps,skirt=null){
  if(skirt){
   // The planted foot limits the pelvis independently of the pinned
   // chest. Distribute the difference through the weighted waist.
   for(let pass=0;pass<3;pass++)for(const [i,s] of [-1,1].entries()){
    const delta=V(-.157*s,.479,-.046).add(d).sub(steps[i])
    const reach=Math.hypot(.094,.269,.142)+Math.hypot(.063,.21,.096)-.005
    const excess=delta.length()-reach
    if(excess>0)d.addScaledVector(delta,-excess/delta.length())
   }
   skirt.position.copy(d)
  }
  for(const [i,s] of [-1,1].entries()){
   const h=V(.137*s,.598,-.02),r=V(.231*s,.329,.122),a=V(.294*s,.119,.026)
   const hip=h.clone().add(d)
   const foot=a.clone().add(steps[i])
   const upper=h.distanceTo(r),lower=r.distanceTo(a),axis=foot.clone().sub(hip)
   const len=axis.length();axis.normalize()
   const proj=(upper*upper-lower*lower+len*len)/(2*len)
   const side=r.clone().sub(h).projectOnPlane(a.clone().sub(h)).projectOnPlane(axis).normalize()
   const knee=hip.clone().addScaledVector(axis,proj).addScaledVector(side,Math.sqrt(Math.max(0,upper*upper-proj*proj)))
   link(thigh[i],h,r,hip,knee);link(shin[i],r,a,knee,foot)
   feet[i].position.copy(foot).sub(a)
  }
 }
 return {feet,bones:[...thigh,...shin,...feet],update,solve}
}
