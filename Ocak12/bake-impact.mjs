import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {cast,equip,pose} from './rig.js'
const file=async name=>new Uint8Array(await readFile(new URL(name,import.meta.url))).buffer
const scene=new T.Scene()
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture()
const gltf=await new GLTFLoader().parseAsync(await file('Katalog.glb'),'')
const actors=await cast(scene,JSON.parse(await readFile(new URL('cast.json',import.meta.url))),await file('cast.bin'),null,await file('vasra.bin')),set=equip(scene,gltf)
import {writeFile} from 'node:fs/promises'
import {powerTime} from './overhead.js'
import {lengths,hitTimes} from './combat.js'
import {score,duration,attackPose} from './score.js'
import {contactKey,bodyVolumes,opponentX} from './contact.js'

const point=(...a)=>new T.Vector3(...a)
const world=v=>v.clone().applyAxisAngle(point(0,1,0),1.727).add(point(-.647,0,.227))
const kit={chest:true,shoulder:true,arms:true,pants:true,boots:true,skirt:true,gloves:true,belt:true,cape:true,collar:true,helm:false,armor:0}
import {creatures} from './beasts.js'
import {faceSweep} from './surface.mjs'
const {goblin}=creatures(scene,await file('wild.bin'),new T.Texture(),new T.Texture())
const sweep=faceSweep(goblin.face),samples={}
const classic=process.argv.includes('--classic'),heavy=process.argv.includes('--heavy')
goblin.root.rotation.y=-1.388
const capture=process.argv.includes('--capture')
const hz=240
// Sample the inner cutting edge and back spike from W2, not the end of the pole.
const hook=[[-.395,.43],[-.383,.487],[-.361,.541],[-.334,.595],[-.298,.645],[-.252,.69],[-.189,.738],[-.112,.785],[0,.821],[.176,.807],[.22,.862]].map(([x,y])=>point(x,y,0))
const edge=Array.from({length:27},(_,j)=>point(0,.265+.021*j,0))
const boss=[point(0,0,.179)]
for(let i=0;i<12;i++)boss.push(point(.233*Math.sin(i*Math.PI/6),.233*Math.cos(i*Math.PI/6),.131))
for(const [sex,actor] of actors.entries())for(const race of [0,1])for(const weapon of [0,1,2])for(const action of [1,4,5]){
 if(heavy&&(weapon||action!==1))continue
 if(classic&&(sex||race||weapon||action!==1))continue
 goblin.root.position.set(opponentX(weapon),0,.041)
 const st={...kit,capture,heavy,classic,sex,race,weapon,shield:weapon===1}
 actor.update(st);set.select(st)
 const bodies=bodyVolumes(weapon).map(([x,y,z,r])=>[point(x,y,z),r])
 const duel=action===5,len=heavy?powerTime:duel?duration(weapon):lengths[action]
 const contacts=samples[contactKey(st,action)]=[]
 const swings=heavy?[[1,0]]:duel?[[4,0],[4,1],[1,0],[1,1],[1,2]]:hitTimes[action].map((_,j)=>[action,j])
 for(const [act,j] of swings){
  const h=heavy?.394:hitTimes[act][j]
  const at=duel?act===4?2.12+(h-.06)*1.96/.903:3.72+(h-.035)*2.84/.965:h*len
  const bash=weapon===1&&act===4&&j===0
  const kind=bash?'shield':['hook','sword','fist'][weapon]
  function path(t){
   const chain=st.chain=duel?score(weapon,t/len):null
   const p=pose(actor,set,st,t,chain?.action??act,chain?.u??(t/len))
   if(weapon===2){
    const arm=p.arms[act===1&&j===1?1:0]
    return [world(arm.w.clone().add(point(0,0,.087).applyQuaternion(arm.grip)))]
   }
   const mount=bash?set.shield:set.find(weapon?'W1':'W2')
   return (bash?boss:weapon?edge:hook).map(v=>world(v.clone().applyQuaternion(mount.quaternion).add(mount.position)))
  }
  const pad=weapon===2?.059:bash?.025:.006
  let prev,best=10,found,localPrev,approx
  for(let k=-62;k<=52&&!found;k++){
   const t=at+k/hz,pts=path(t)
   let first=2
   const sharp=kind==='sword'||kind==='hook'
   if(sharp){
    const [wind,strike,follow]=attackPose(t,duel?[.744,1.216,1.982,2.595]:act===4?[.604]:[])
    goblin.update(t,strike,0,wind,follow)
    goblin.face.updateWorldMatrix(true,false)
    const inv=goblin.face.matrixWorld.clone().invert()
    const local=pts.map(p=>p.clone().applyMatrix4(inv))
    if(prev)for(let [i,x] of pts.entries()){
     const cross=sweep(localPrev[i],local[i])
     if(!cross||cross.tau>=first)continue
     const {tau,normal}=cross
     first=tau
     const spot=prev[i].clone().lerp(x,tau),v=x.clone().sub(prev[i]).multiplyScalar(hz)
     found={act,j,kind,zone:0,surface:true,at:t+(tau-1)/hz,old:at,speed:v.length(),vn:Math.abs(v.dot(normal)),point:spot.toArray(),dir:v.clone().normalize().toArray(),index:i}
    }
    localPrev=local
   }
   for(let [i,x] of pts.entries())for(let [z,[c,r]] of bodies.entries()){
    const R=r+pad
    best=Math.min(best,c.distanceTo(x)-R)
    if(!prev)continue
    const v=x.clone().sub(prev[i]),delta=prev[i].clone().sub(c)
    const b=delta.dot(v),a=v.lengthSq(),disc=b*b-a*(delta.lengthSq()-R*R)
    if(a<1e-16||disc<0)continue
    const tau=(-b-Math.sqrt(disc))/a
    if(tau<0||tau>1||tau>=first)continue
    const spot=prev[i].clone().addScaledVector(v,tau)
    const normal=c.clone().sub(spot).normalize()
    v.multiplyScalar(hz)
    const event={act,j,kind,zone:z,at:t+(tau-1)/hz,old:at,speed:v.length(),vn:v.dot(normal),point:spot.toArray(),dir:v.clone().normalize().toArray(),index:i}
    if(z===0&&sharp){if(!approx||event.at<approx.at)approx=event;continue}
    first=tau;found=event
   }
   prev=pts
  }
  if(!found)found=approx
  if(found)contacts.push(found)
  else console.log('miss',sex,race,weapon,action,act,j,Math.round(best*1000))
 }
 console.log(contactKey(st,action),contacts.map(e=>[e.at,e.speed,e.vn].map(n=>n.toFixed(2)).join('/')).join(' '))
}
await writeFile(new URL(capture?'./live.json':heavy?'./heavy.json':classic?'./classic.json':'./tracks.json',import.meta.url),JSON.stringify(samples,(k,v)=>typeof v==='number'?+v.toFixed(6):v,1))
