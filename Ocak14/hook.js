// Lateral two-hand catch. All timing is seekable in normalized clip time.
// The stop is in the pose itself, so audio, the grab and scrub share one clock.
export const hookTime=2.6, catchAt=.342, releaseAt=.587
const smooth=(u,a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)}
const bar=(u,a,b,c,d)=>smooth(u,a,b)*(1-smooth(u,c,d))
// Chest turn, lowering, pitch, forward step, sideways transfer, bank.
// The pelvis initiates both changes of direction before the shoulders.
const body=[
 [0,-.24,.125,.154,.006,-.021,-.048],
 [.075,.056,.203,.243,-.043,-.077,-.058],
 [.177,.758,.245,.171,-.127,-.096,-.039],
 [.24,1.09,.157,.055,-.068,-.059,.068],
 [.283,.91,.115,.134,.084,.012,.113],
 [.315,.396,.17,.29,.219,.085,.064],
 [catchAt,-.32,.253,.435,.311,.104,-.058],
 [.367,-.398,.274,.462,.326,.113,-.072],
 [.405,-.466,.332,.564,.346,.12,-.101],
 [.456,-.54,.351,.615,.357,.126,-.124],
 [.5,-.593,.312,.469,.271,.086,-.15],
 [.546,-.687,.237,.168,.069,-.017,-.118],
 [releaseAt,-.81,.199,-.066,-.121,-.121,-.059],
 [.635,-.862,.233,-.174,-.192,-.152,.043],
 [.703,-.691,.256,.036,-.146,-.127,.071],
 [.799,-.216,.203,.229,-.075,-.035,.061],
 [.898,-.072,.14,.168,.017,.008,.01],
 [1,-.24,.125,.154,.006,-.021,-.048]]
// Pole centre in actor space, then elevation, lateral angle and edge roll.
// The near hand trails the far grip by 45 cm throughout. Sweep from the
// outside, set the hook against the cuirass, then pull towards the rear hip.
const pole=[
 [0,-.17,1.105,.424,.453,.92,.182],
 [.084,-.041,1.02,.442,.351,1.132,-.052],
 [.176,.287,1.156,.332,.257,1.59,-.71],
 [.243,.443,1.30,.175,.118,1.978,-1.37],
 [.281,.489,1.304,.345,-.043,1.838,-1.502],
 [.312,.351,1.181,.624,-.095,1.416,-1.602],
 [.33,.132,1.127,.692,-.145,1.076,-1.597],
 [catchAt,-.122,1.105,.636,-.143,.689,-1.572],
 [.369,-.132,1.101,.638,-.145,.68,-1.571],
 [.408,-.152,1.066,.675,-.142,.677,-1.546],
 [.46,-.174,1.032,.695,-.074,.676,-1.49],
 [.503,-.197,1.047,.64,-.15,.695,-1.526],
 [.55,-.263,1.001,.4,-.205,.728,-1.545],
 [releaseAt,-.303,.952,.163,-.291,.774,-1.586],
 [.627,-.387,.911,.072,-.237,.674,-1.322],
 [.695,-.459,1.02,.129,.316,.457,-.821],
 [.775,-.343,1.178,.348,.752,.866,-.274],
 [.848,-.127,1.202,.422,.676,1.147,.089],
 [.94,-.12,1.132,.446,.497,1.003,.086],
 [1,-.17,1.105,.424,.453,.92,.182]]
// Pitch the blade around the point, keeping its line of action unchanged.
function tipOffset([,,,a,c,r]){
 const height=-.395*Math.cos(r),reach=.43*Math.cos(c)-.395*Math.sin(r)*Math.sin(c)
 return [.43*Math.sin(c)+.395*Math.sin(r)*Math.cos(c),
     reach*Math.sin(a)+height*Math.cos(a),reach*Math.cos(a)-height*Math.sin(a)]
}
export function hookMotion(st,u,spline){
 const pos=spline(body,u),p=spline(pole,u),ahead=spline(body,Math.min(1,u+.041))
 const seat=bar(u,.105,.289,.565,.697)
 const origin=tipOffset(p)
 p[3]+=.269*seat
 p[5]+=.613*seat
 const clamp=bar(u,.265,.34,.505,.629)
 p[4]+=(.649-.073*st.sex)*clamp
 p[0]+=.161*bar(u,.255,.324,.602,.711)
 p[1]-=.085*bar(u,.272,.337,.572,.677)
 const rolled=tipOffset(p)
 for(let j=0;j<3;j++)p[j]+=origin[j]-rolled[j]
 const blend=bar(u,0,.125,.854,1),lock=bar(u,.27,.339,.603,.754)
 const front=bar(u,.136,.306,.582,.73),rear=bar(u,.426,.578,.74,.93)
 const foot=s=>{
  const f=s>0?front:rear
  return s>0?[.054+.336*f,.439*f*(1-f),.027+.043*f]:
    [-.052-.246*f,.331*f*(1-f),-.034-.065*f]
 }
 // A low catch on the shorter body needs a little more lead knee travel.
 if(st.sex){pos[3]+=.067*lock;p[1]-=.109*(1-lock)}
 return {pos,foot,shaft:[-.068,.214,.432,...p.slice(3)],tool:[0,.214],guard:0,
  protract:clamp,hook:p.slice(0,3),hookBlend:blend,level:bar(u,0,.215,.75,1),
  rearPalm:bar(u,.20,.308,.523,.629),twist:spline([[0,-1.12],[.269,-.82],[.315,-.906],[.35,-1.266],[.46,-1.332],[.513,-1.155],[.62,-1.391],[1,-1.5]],u)[0],
  neckAim:[.21+.19*lock,.06-.11*pos[0],pos[5]*.4],neckBlend:blend,
  pulse:bar(u,.304,.344,.384,.477)+.72*bar(u,.491,.56,.607,.73),
  hipLead:.68*(ahead[0]-pos[0]),lag:.246*(spline(body,Math.max(0,u-.062))[0]-pos[0]),
  wind:bar(u,.077,.238,.342,.45)+.74*bar(u,.46,.565,.609,.752)}
}

// Inverse constraint from a point in the goblin's rest frame. During the
// catch solve for the pelvis, leaving the blade and both hero arms untouched.
// After unhooking, follow through independently into a low stagger.
export function haulPose(u,tip,torso,head,arm,idle,elbow,freeElbow,hair,skirt){
 const point=tip.clone().set(-.05,.969,.196),pivot=tip.clone().set(0,.649,0)
 const shock=bar(u,catchAt,.382,.397,.482),late=bar(u,.358,.391,.402,.493)
 const brace=bar(u,.212,.321,.361,.434),drag=bar(u,.476,.597,.685,.879)
 const buckle=bar(u,.558,.646,.67,.811),fall=bar(u,.519,.627,.719,.942)
 const flail=bar(u,.49,.589,.625,.796)
 const blend=bar(u,.269,.339,.804,.989)
 const planted=bar(u,.507,.621,.865,.983),follow=bar(u,.623,.746,.749,.861)
 const d=pivot.clone().applyQuaternion(torso.quaternion).add(torso.position).sub(pivot)
 torso.rotation.x+=-.118*shock+.443*drag+.348*buckle
 torso.rotation.z+=-.133*shock-.142*drag+.257*buckle
 torso.rotation.y+=.26*shock-.261*drag-.331*buckle
 head.rotation.x+=-.388*late-.423*flail+.314*buckle
 head.rotation.y+=.409*late+.23*fall
 head.rotation.z+=.224*late-.169*buckle
 hair.rotation.x-=.495*late+.68*flail-.69*buckle
 idle.rotation.x+=.381*brace+.493*late+.797*flail-.305*buckle
 idle.rotation.z+=.31*brace+.782*shock+.908*flail
 freeElbow.rotation.x-=.42*brace+.633*fall
 arm.rotation.x+=.634*brace+.332*late+.503*flail
 arm.rotation.y-=.622*brace+.792*flail
 arm.rotation.z-=.481*shock+.877*flail
 elbow.rotation.x-=.383*late+.433*flail
 const q=torso.quaternion
 const link=point.clone().sub(pivot).applyQuaternion(q).add(pivot)
 const offset=tip.clone().sub(link)
 // The hook is easing out by the time the first stumbling step lands.
 const carry=planted*.55+follow*.45
 const free=tip.clone().set(.084*carry+.044*fall,-.146*carry-.075*buckle,.491*carry+.046*buckle)
 if(u>releaseAt)offset.lerp(free,smooth(u,releaseAt,.636))
 if(u<catchAt){
  const target=point.clone().set(-.0539,.93738,.24447).sub(link)
  offset.copy(target)
 }
 d.lerp(offset,blend)
 torso.position.copy(pivot).add(d).sub(pivot.clone().applyQuaternion(q))
 skirt.position.copy(d)
 skirt.rotation.y=.46*torso.rotation.y
 return {d,point,feet:[follow,planted].map((k,i)=>tip.clone().set((i?.037:.102)*k,(i?.52:.36)*k*(1-k),(i?.553:.389)*k))}
}

// Measure the incoming path in actor metres over the last 26 ms before
// contact. The actual momentum transfer depends on the tuning in dynamics.
export function incomingHook(spline){
 const sample=u=>{
  const key=spline(pole,u),v=tipOffset(key)
  return v.map((x,i)=>x+key[i])
 }
 const goal=sample(catchAt),start=sample(catchAt-.01)
 const [x,y,z]=goal.map((v,i)=>(v-start[i])/(hookTime*.01))
 const speed=Math.hypot(x,y,z),c=Math.cos(1.727),s=Math.sin(1.727)
 return {speed,dir:[(x*c+z*s)/speed,y/speed,(z*c-x*s)/speed]}
}
