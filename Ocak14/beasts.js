import {haulPose} from './hook.js'
import {support} from './stagger.js'
import {tide} from './tide.js'
import * as T from 'three'
import {V,pi,sin,cos,material,group,mesh,orb,panel,tube,batch} from './forge.js'
const gold=material(0x96603b,.74,.364),iron=material(0x48505a,.85,.44),fang=material(0xcab080,.1,.41)
const black=material(0x120d0e),hide=material(0x41281f),hide2=material(0x68402e),ox=material(0x59201a)
const coal=material(0x0d1724,.24,.429),horn=material(0x374b56,.38,.474),muzzle=material(0x571713,.08,.35)
const pupil=material(0x160d0b,.16,.17),fire=material(0xda812c,.17,.2)
fire.emissive.setRGB(.231,.071,.004)
function models(buf){
 let pos=0
 function read(C,n){const v=new C(buf,pos,n);pos=(pos+v.byteLength+3)&~3;return v}
 return Array.from({length:5},()=>{
  const [count,indices]=read(Uint32Array,2),g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(read(Float32Array,count*3),3))
  g.setAttribute('normal',new T.BufferAttribute(read(Int16Array,count*3),3,true))
  g.setAttribute('oc',new T.BufferAttribute(read(Uint8Array,count*3),3,true))
  g.setIndex(new T.BufferAttribute(read(Uint32Array,indices),1));return g
 })
}
// A tile of overlapping keeled scales with pigment, soft creases and high-frequency ridges.
function scaleMap(){
 const n=512,buf=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i/32,y=j/32,t=y+.038*sin(x*4.712),k=4*(j*n+i)
  let best=5,id=0
  for(let a=-1;a<2;a++){
   let r=Math.floor(t)+a,ix=Math.floor(x+r*.5),dx=x+r*.5-ix-.5,dy=t-r-.51
   let seed=sin((r%16+16)%16*17.6+((ix-Math.floor(r/16)*8)%16+16)%16*48.54)
   let d=Math.hypot(dx*(1+.55*Math.max(dy,0)),dy*.863)*(1+.066*seed)
   if(d<best){best=d;id=seed}
  }
  const f=Math.max(0,Math.min(1,1-(best-.39)*7))
  buf[k]=Math.max(0,Math.min(255,185*f+51*(1-best*1.81)+12*id+11*cos(y*31.416+x*6.28)))
  buf[k+1]=124+95*id;buf[k+2]=130+62*cos(x*122.52+sin(y*5.49));buf[k+3]=255
 }
 const q=new T.DataTexture(buf,n,n)
 q.wrapS=q.wrapT=T.RepeatWrapping;q.minFilter=T.LinearMipMapLinearFilter;q.magFilter=T.LinearFilter;q.generateMipmaps=true;q.needsUpdate=true;return q
}
function tissue(type,grain,scales){
 const green=type===2||type===3,large=type===4
 const m=material(green?0x77714d:0x1a3556,green?.035:.246,green?.579:.434)
 m.side=T.FrontSide;m.customProgramCacheKey=()=>"tissue"+type
 m.onBeforeCompile=s=>{
  s.uniforms.grit={value:grain};s.uniforms.scales={value:scales}
  s.vertexShader='attribute vec3 oc; varying vec3 vp; varying vec3 vn; varying vec3 ao;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvp=position;vn=normal;ao=oc;')
  s.fragmentShader='uniform sampler2D scales; uniform sampler2D grit; varying vec3 vp; varying vec3 vn; varying vec3 ao;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=vp*${green?'9.0':large?'.76':'1.79'};
   vec3 ax=vn*vn;ax*=ax;ax/=max(.001,ax.x+ax.y+ax.z);
   vec2 plane=p.xy+p.z*vec2(.529,.826);
   vec3 f1=texture2D(grit,plane*.73).rgb;
   float speck=texture2D(grit,plane*.177).r-.5;
   float foggy=texture2D(grit,plane*.0193).r-.5;
   vec3 roughP=p+.041*foggy+.009*speck;
   vec3 tiles=texture2D(scales,roughP.zy).rgb*ax.x+texture2D(scales,roughP.xz).rgb*ax.y+texture2D(scales,roughP.xy).rgb*ax.z;
   ${green?`
    float bump=(speck*.007+f1.x*.0017+tiles.x*.004+foggy*.019);
    vec3 blotch=texture2D(grit,plane*.049).rgb;
    diffuseColor.rgb*=mix(vec3(.66,.69,.618),vec3(1.4,1.18,1.037),blotch.g);
    float stain=length(vp.xy-vec2(.054,.008));
    float gash=abs(vp.x-.071+.423*vp.y+.0012*speck+.0043*foggy);
    float mask=smoothstep(.068,.113,vp.z)*(1.-smoothstep(.034,.102,stain));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.267,.109,.066),mask*(1.-smoothstep(.001,.0034,gash)));
    diffuseColor.rgb*=1.-.476*mask*(1.-smoothstep(.002,.006,abs(gash-.0055)));
    
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.206,.062,.033),ao.g*.783);
    diffuseColor.rgb*=vec3(.98,1.01,.88)+foggy*.46+speck*.32+(f1.g-.5)*.21+tiles.g*.097;
    diffuseColor.rgb*=1.-.44*smoothstep(.78,.953,f1.x);`:`
    float bump=.161*tiles.x+.039*tiles.g+.021*f1.g+.03*speck;
    vec3 maroon=vec3(.023,.103,.193), basalt=vec3(.004,.013,.041);
    diffuseColor.rgb=mix(basalt,maroon,smoothstep(.091,.672,ao.g*.47+foggy*.84+tiles.g*.267));
    diffuseColor.rgb*=.157+tiles.x*.78+tiles.g*.326+speck*.268+(f1.r-.5)*.25;
    diffuseColor.rgb+=vec3(.033,.081,.141)*smoothstep(.839,.994,tiles.x)*(.75+foggy);`}
   diffuseColor.rgb*=ao.r*ao.r;
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 tx=cross(dy,normal),ty=cross(normal,dx);float d=dot(dx,tx);
    normal=normalize(abs(d)*normal-sign(d)*(dFdx(bump)*tx+dFdy(bump)*ty)*${green?'.091':large?'.075':'.033'});
    `)
 }
 return m
}
function glow(parent,x,y,z,d,color,a){
 const g=new T.Sprite(new T.SpriteMaterial({map:lightMap,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:a}))
 g.scale.set(d,d,1);g.position.set(x,y,z);parent.add(g);return g
}
let lightMap
function shadow(p,x,z,w,h){
 let o=mesh(p,new T.PlaneGeometry(w,h).rotateX(-pi/2),new T.MeshBasicMaterial({map:lightMap,color:0,transparent:true,opacity:.94,depthWrite:false}),x,.004,z)
 o.renderOrder=-2;o.castShadow=o.receiveShadow=false
}
function wing(root,sign,leather){
 const limb=group(root,sign*1.04,3.173,.14)
 const draw=(m,p,n=22,w=10)=>tube(limb,m,p,n,w,.147)
 const knots=[[0,-.19,0,.46],[.59,.75,-.94,.425],[1.11,1.15,-1.67,.315],[1.91,2.165,-.986,.249],[2.847,3.13,-.611,.22],[3.324,3.426,-.642,.244]]
 draw(coal,knots,62,18);draw(horn,[[2.875,3.23,-.62,.12],[3.33,3.68,-.395,.157],[3.73,3.99,-.246,.069],[3.83,4.17,-.01,.001]])
 const tips=[[9.48,1.06,-4.83],[7.96,-.42,-5.84],[6.18,-1.25,-6.32],[4.01,-1.92,-5.6],[2.29,-2.408,-4.39],[.26,-1.14,-3.24],[-.181,.04,-1.96]]
 const ribs=tips.map(([x,y,z],i)=>{
  const base=[3.303,3.45,-.649]
  const p=[base,[x*.25+base[0]*.75+(i<2?.48:0),y*.23+2.745+(i<2?.55:0),z*.14-.408],[x*.667+1.26,y*.66+1.18+(i<2?.937:.06),z*.586-.144],[x,y,z]]
  draw(i?horn:coal,p.map((u,k)=>[...u,[i?.104:.199,.11,.072,.022][k]]),31,12)
  draw(fang,[[x,y,z,.036],[x+.046,y-.155,z-.153,.028],[x+.042,y-.19,z-.331,.001]],8)
  return new T.CatmullRomCurve3(p.map(a=>V(...a)))
 })
 const sail=(i,t,u)=>{
  const k=t*(1-.186*t*t*sin(u*pi))
  const p=ribs[i].getPoint(k).lerp(ribs[i+1].getPoint(k),u)
  p.z+=(.34+.047*cos(u*16+i))*sin(u*pi)*sin(pi*t)
  p.y+=sin(u*pi)*(.155*sin(t*3.1)+.135*t*t)+.026*t*sin(33*u+i)*sin(u*pi)
  return p
 }
 for(let i=0;i<6;i++){
  panel(limb,leather,36,36,(t,u)=>sail(i,t,u))
  for(let k=1;k<8;k++){
   const path=Array.from({length:12},(_,j)=>{
    let a=(.19+.8*j/11),v=sail(i,a,k/8+.019*sin(j*1.83+i))
    return [v.x,v.y,v.z+.001,.012*(1.-.83*a)]
   })
   draw(coal,path,20,5)
  }
 }
 const elbow=new T.CatmullRomCurve3(knots.slice(2).reverse().map(a=>V(...a)))
 panel(limb,leather,25,16,(t,u)=>ribs.at(-1).getPoint(t).lerp(elbow.getPoint(t),u))
 batch(limb);limb.scale.x=sign
 return limb
}
function goblin(scene,put){
 const root=group(scene),torso=group(root),head=group(torso,0,1.269,.168),arm=group(torso,-.243,1.049,-.016)
 const skin=put(root,3),face=put(head,2)
 head.scale.set(.919,.941,.94)
 const lift=group(root),legs=group(root)
 const idle=group(torso,.243,1.049,-.016)
 function pivot(parent,side){
  const elbow=group(parent,.127*side,-.253,.002)
  return [elbow,group(elbow,-.37*side,-.796,.014),group(parent,-.243*side,-1.049,.016)]
 }
 const [elbow,blade,upper]=pivot(arm,-1),[freeElbow,palm,freeUpper]=pivot(idle,1)
 // Forearms and carried items rotate around the same elbow pivots. Legs stay in world contact.
 const g=skin.geometry,p=g.attributes.position,ids=[],wt=[],sm=T.MathUtils.smoothstep
 // Hands pass very close to the thighs in the rest mesh. Follow edges up to the
 // elbow cut, instead of selecting by distance to a wrist (also picks up the knee).
 const faces=g.index.array,parent=Int32Array.from({length:p.count},(_,i)=>i)
 const find=i=>{while(i!==parent[i]){parent[i]=parent[parent[i]];i=parent[i]}return i}
 for(let i=0;i<faces.length;i+=3){
  let a=faces[i],b=faces[i+1],c=faces[i+2]
  if(Math.max(p.getY(a),p.getY(b),p.getY(c))>=.84)continue
  const r=find(a);parent[find(b)]=r;parent[find(c)]=r
 }
 const sideRoots=new Set()
 for(let i=0;i<p.count;i++)if(p.getY(i)<.71&&Math.abs(p.getX(i))>.42)sideRoots.add(find(i))
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=sm(y,.39,.67)
  const region=sideRoots.has(find(i))?1:0
  const shoulder=sm(y,.795,.85),raise=sm(y,.857,1.05)
  const r=(1-shoulder)*region+shoulder*sm(Math.abs(x),.148+.012*raise,.277+.069*raise)
  const weight=Math.max(w,region)
  const f=1-sm(y-z*.16,.741,.879),j=x<0?2:4
  ids.push(0,1,j,j+1);wt.push(1-weight,weight*(1-r),weight*r*(1-f),weight*r*f)
 }
 // Smooth the transition in mesh space. This keeps the inside of the bent elbow continuous.
 const sums=new Float32Array(wt.length),valence=new Float32Array(p.count)
 for(let i of faces)valence[i]++
 for(let pass=0;pass<34;pass++){
  sums.fill(0)
  for(let f=0;f<faces.length;f+=3){
   for(let k=0;k<3;k++){
    const i=faces[f+k],j=faces[f+(k+1)%3],h=faces[f+(k+2)%3]
    for(let b=0;b<4;b++)sums[4*i+b]+=(wt[4*j+b]+wt[4*h+b])*.5
   }
  }
  for(let i=0;i<p.count;i++){
   const y=p.getY(i)
   if(y<.704||!valence[i])continue
   for(let b=0;b<4;b++)wt[4*i+b]=.35*wt[4*i+b]+.65*sums[4*i+b]/valence[i]
  }
 }
 const stance=support(root,g,wt,ids)
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4))
 const bones=[legs,torso,upper,blade,freeUpper,palm,...stance.bones].map(parent=>{const b=new T.Bone();parent.add(b);return b})
 root.remove(skin)
 const warrior=new T.SkinnedMesh(g,skin.material);root.add(warrior)
 warrior.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
 warrior.castShadow=warrior.receiveShadow=true;warrior.frustumCulled=false
 const eyes=[]
 function ring(o,m,x,y,z,r,d){return mesh(o,new T.TorusGeometry(r,d,9,27),m,x,y,z)}
 function belt(o,m,x,y,z,w,h,d){
  const a=mesh(o,new T.CylinderGeometry(1,1,h,36),m,x,y,z);a.scale.set(w,1,d);return a
 }
 for(let side of [-1,1]){
  const s=side
  const eye=group(head,s*.055,.012,.107)
  eye.rotation.z=s*.255;eyes.push(eye)
  orb(eye,black,0,0,0,.028,.017,.021)
  orb(eye,fire,-s*.003,0,.018,.0125,.0111,.0056)
  orb(eye,pupil,-s*.003,0,.022,.0058,.008,.003)
  const glint=orb(eye,fang,-.005,.0049,.025,.0024)
  orb(head,black,s*.028,-.039,.166,.009,.0058,.007)
  for(let k of [-1,1]){
   tube(eye,k===1?hide:hide2,[[s*-.03,-.002,.012,.004],[s*-.014,k*.01,.022,.0035],[s*.005,k*.012,.021,.004],[s*.024,k*.007,.009,.004],[s*.031,0,-.004,.0017]],19)
  }
  tube(head,black,[[s*.024,.015,.126,.002],[s*.049,.028,.129,.0041],[s*.082,.034,.109,.001]],9)
  tube(head,fang,[[s*.055,-.122,.144,.013],[s*.058,-.091,.166,.009],[s*.062,-.06,.154,.0006]],12,12)
  for(let j=0;j<3;j++)tube(head,fang,[[s*(.009+j*.014),-.112,.157-j*.003,.005],[s*(.012+j*.014),-.101,.158-j*.003,.001]],5)
  for(let j=0;j<2;j++)ring(head,gold,s*(.189+.034*j),.004+.033*j,-.063-.018*j,.024,.0044).rotation.y=s*.443
  for(let i=0;i<4;i++){
   let x=s*(.268+.033*i)
   tube(stance.feet[side>0?1:0],horn,[[x,.044,.201-.01*i,.015],[x,.021,.251-.01*i,.001]],7)
  }
  for(let i=0;i<4;i++){
   const hand=s<0?blade:palm
   belt(hand,i%2?hide2:hide,.396*s,.611+.042*i,.165-.043*i,.082,.045,.087).rotation.x=-.704
  }
  for(let j=0;j<3;j++)belt(stance.feet[side>0?1:0],j===1?hide2:hide,s*(.301-.009*j),.121+.038*j,.019,.071,.034,.076)
  if(s===1){
   tube(torso,hide,[[s*.021,.673,.126,.012],[s*.172,.736,.115,.019],[s*.281,.901,.063,.025]],9)
  }
 }
 ring(head,gold,.001,-.068,.191,.021,.004)
 for(let i=0;i<4;i++){
  const a=i*.011
  tube(head,ox,[[.088-a,.094,.088,.002],[.063-a,.085,.122,.002],[.038-a,.063,.141,.001]],9)
 }
 const hair=group(head)
 for(let j=0;j<50;j++){
  const a=j*2.399,q=Math.sqrt(j/50)
  tube(hair,j%4?black:ox,[[.06*q*cos(a),.174,-.087+.044*q*sin(a),.013],[.034*q*cos(a),.247,-.141+.032*q*sin(a),.009],[.046*q*cos(a),.267,-.249+.038*q*sin(a),.007],[.067*q*cos(a),.164+.087*cos(a),-.338+.059*q*sin(a),.0008]],12,6)
 }
 belt(hair,gold,0,.226,-.121,.046,.024,.049).rotation.x=-.581
 // Hammered asymmetric lames, bound to the leading shoulder rather than the ribs.
 for(let i=0;i<3;i++){
  const f=(u,v)=>{
   const a=u*pi*2,r=.082+.084*sin((v+.089)*1.33)-i*.007+.003*sin(12*a+v)
   return V(.244+.039*i+r*cos(a),1.174-i*.078-.054*v-.084*v*v-.051*cos(a)-.013*sin(a*3+.021),-.022+r*1.112*sin(a))
  }
  panel(freeUpper,i===2?hide2:iron,58,11,f)
  for(let v of [.918,1]){
   tube(freeUpper,v===1?gold:coal,Array.from({length:49},(_,k)=>[...f(k/48,v).toArray(),v===1?.0052:.0027]),72,7)
  }
  for(let j=0;j<11;j++)orb(freeUpper,gold,...f(j/11,.821).toArray(),.008)
 }
 for(let j=0;j<4;j++){
  let x=.236+.038*j
  tube(freeUpper,horn,[[x,1.113,.066,.023],[x+.016*j,1.199-.023*j,.048,.024],[x+.047*j,1.303-.035*j,-.042,.001]],14,12,.113)
 }
 // Rough pelt, directional locks swept off the back of the neck.
 let salt=15169
 const rng=()=>((salt=Math.imul(1664525,salt)+1013904223|0)>>>0)/4294967296
 function locks(o,n,beard){
  const geo=new T.BufferGeometry(),verts=[],norms=[],col=[],index=[]
  for(let i=0;i<n;i++){
   const a=pi*(2*rng()-1),f=cos(a),u=rng(),v=rng()
   const len=beard?.015+.049*v*v:.037+.162*v*v
   let point=beard?V(.067*sin(a),-.14-.026*u,.132+.019*f):V(.226*sin(a),1.127+.061*u,-.029+.169*f)
   let d=V((.642+.25*v)*sin(a+.26*sin(a*17)),-.733+.247*rng(),(.79+.25*u)*f).normalize(),side=V(cos(a),.24*rng(),-sin(a))
   let color=new T.Color(beard?0x35211a:0x412d1e).multiplyScalar(.19+1.48*rng()**3)
   let w=beard?.00047+rng()*.00093:.0016+.005*rng()**3
   for(let j=0;j<=5;j++){
    let t=j*.2,at=point.clone().addScaledVector(d,t*len).addScaledVector(side,len*.064*sin(6*t+a*3))
    at.y+=len*(t*.53-.761*t*t)
    let k=verts.length/3
    for(let s of [-1,1]){
     verts.push(...at.clone().addScaledVector(side,s*w*(1-t*t)).toArray())
     norms.push(...V(sin(a),1.-t,f).addScaledVector(side,s*.6).normalize().toArray())
     col.push(...color.clone().multiplyScalar(.4+t).toArray())
    }
    if(j)index.push(k-2,k-1,k,k-1,k+1,k)
   }
  }
  geo.setIndex(index)
  for(let [k,x] of [['position',verts],['normal',norms],['color',col]])geo.setAttribute(k,new T.Float32BufferAttribute(x,3))
  mesh(o,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.925,metalness:0,side:T.DoubleSide}))
 }
 locks(torso,4220,false);locks(head,811,true)
 for(let i=0;i<14;i++){
  const fn=(t,u)=>{
   const a=(i-.588+t*1.145)*2*pi/14,r=.217+.122*u+.011*sin(t*9+i+u*1.71)-.008*cos(t*17+i-u*1.44)
   return V(r*sin(a),.695-(.199+.072*sin(i*13)+.048*sin(t*pi)+.148*(i===0))*u,(-.008+.043*u)+cos(a)*r*.793)
  }
  panel(lift,i%3?hide:ox,21,13,fn)
  tube(lift,i%3?hide2:hide,Array.from({length:18},(_,k)=>[...fn(k/17,.955).toArray(),.003]),24,5)
  for(let k=0;k<7;k++){
   const p=fn(.077,.155+k*.107),q=fn(.167,.17+k*.107)
   tube(lift,fang,[[...p.toArray(),.0013],[...q.toArray(),.0012]],2,4)
  }
  tube(lift,hide2,[0,.5,1].map(k=>[...fn(.04,k).toArray(),.005]),6)
 }
 belt(torso,hide,0,.662,-.014,.222,.188,.178)
 for(let j=0;j<4;j++){
  let sash=belt(torso,j%2?ox:hide2,0,.792-.019*j,-.032,.185+.011*j,.051,.167+.004*j)
  sash.rotation.z=.136-.041*j
 }
 for(let i=0;i<3;i++)belt(torso,i===1?hide:hide2,0,.661+.049*i,-.012,.224,.046,.178)
 for(let i=-4;i<=4;i++)orb(torso,gold,.228*sin(i*.294),.719,-.012+.18*cos(i*.294),.01)
 ring(torso,gold,0,.716,.176,.046,.009)
 for(let i=0;i<2;i++){
  const path=[[-.205,.72,.076,.042],[-.118,.835,.099,.041],[.038,.947,.159,.039],[.186,1.054,.133,.038],[.239,1.124,.048,.035],[.252,1.141,-.09,.036],[.067,.93,-.206,.045],[-.172,.72,-.109,.04]]
  tube(torso,i?hide:hide2,path.map(([x,y,z,r])=>[x,y+i*.028,z,r]),27)
 }
 for(let j=0;j<5;j++)orb(torso,gold,-.09+j*.058,.869+.044*j,.145+.051*sin(j*.72),.01)
 // Embossed buckle on the diagonal strap. Its inner seat takes the hook.
 tube(torso,hide,[[-.156,.872,.136,.041],[-.048,.968,.194,.045],[.114,1.012,.146,.041]],12)
 orb(torso,hide,-.05,.969,.181,.079,.072,.038)
 ring(torso,gold,-.05,.969,.209,.054,.011)
 orb(torso,iron,-.05,.969,.211,.043,.044,.014)
 // Hooked iron cleaver
 tube(blade,hide2,[[-.401,.475,-.045,.022],[-.365,.491,.22,.024],[-.338,.529,.415,.022]],12)
 for(let i=0;i<3;i++)orb(blade,gold,-.399+.035*i,.473+.025*i,-.017+.195*i,.03,.031,.027)
 const path=[[.32,.561],[.739,.685],[.81,.738],[.776,.504],[.697,.406],[.682,.484],[.312,.496]]
 let edge=mesh(blade,new T.ExtrudeGeometry(new T.Shape(path.map(([z,y])=>new T.Vector2(z,y))),{depth:.022,bevelThickness:.004,bevelSize:.003,bevelSegments:2}),iron,-.342)
 edge.rotation.y=-pi/2
 tube(blade,gold,[[-.35,.551,.354,.012],[-.351,.632,.698,.007],[-.349,.674,.747,.001]])
 for(let k=0;k<7;k++){
  const z=.36+.063*k,y=.576+(z-.36)*.308
  orb(blade,gold,-.362,y,z,.006,.009,.008)
  for(let j=0;j<3;j++){
   const zz=z+.015*j,yy=.513+.009*sin(j*4+k)
   tube(blade,hide,[[-.365,yy,zz,.0013],[-.365,yy+.025,zz+.02,.0002]],4)
  }
 }
 for(let j=0;j<2;j++){
  orb(upper,hide,-.295,.983-.056*j,.009,.128,.141-j*.02,.142)
  belt(upper,gold,-.296,.967-j*.055,.008,.131,.011,.144).rotation.z=-.394
 }
 for(let j=0;j<4;j++)orb(upper,gold,-.295+.115*sin(j),.981-.053*sin(j),.009+.139*cos(j),.009)
 tube(blade,horn,[[-.353,.491,.358,.004],[-.355,.481,.684,.008],[-.355,.404,.697,.003],[-.355,.511,.775,.007],[-.355,.728,.809,.002]],48,9)
 for(let i=0;i<9;i++)ring(blade,i%3?hide:gold,-.392+.00276*i,.483,.043+.012*i,.023,.0045)
 batch(torso);batch(blade);batch(upper);batch(freeUpper);batch(palm);stance.feet.forEach(batch);batch(lift);batch(hair)
 for(let e of eyes)batch(e)
 shadow(root,0,0,2.494,1.88)
 for(let s of [-1,1])shadow(stance.feet[s>0?1:0],s*.311,.082,.524,.752)
 function update(t,slash,hurt,wind=0,follow=0,duck=0,parry=false,impact=null,threat=null){
  // Descending blows compress the stance before the head rebounds.
  // Preserve the feet and let the existing skin weights carry the waist.
  const down=impact?.event?.kind==='hook'?T.MathUtils.smoothstep(-impact.lift,.39,.85):0
  const buckle=down*hurt
  const base=sin(2.269*t),step=slash*.13+follow*.055-hurt*.082-wind*.067
  torso.rotation.set(.092+.022*base+(parry?.119:.209)*slash-.232*hurt-.114*wind+.197*duck,.102*cos(1.571*t)+(parry?.262:.671)*slash+(parry?.343:.86)*follow-(parry?.261:.597)*wind-.527*hurt,-.054-.14*slash-.122*follow+.139*wind+.097*hurt)
  if(impact){
   // Opponent faces -X, so the local lateral direction is nearly world +Z.
   torso.rotation.y+=(.527+.44*impact.side)*hurt
   torso.rotation.z-=(.097+.242*impact.side)*hurt
   torso.rotation.x-=(.046+.078*impact.lift)*hurt
  }
  torso.rotation.x+=.162*buckle
  torso.position.set(-.046*wind+.051*follow+.027*base,.649-.043*wind-.052*slash-.093*duck-.071*buckle,step).sub(V(0,.649,0).applyQuaternion(torso.quaternion))
  lift.position.set(0,-.012*wind-.018*slash-.053*duck-.053*buckle,.28*step)
  lift.rotation.y=.32*torso.rotation.y-.19*follow
  head.rotation.set(-.114+.032*sin(t*1.84)-.267*hurt+.167*wind+.048*slash,-.146*sin(t*1.373)-.483*slash-.62*follow+.45*wind,.057*cos(t*.91)+.247*hurt)
  if(impact){
   head.rotation.x+=.267*hurt-.254*impact.head+down*(.308*hurt-.16*impact.head)
   head.rotation.z-=.247*hurt+.291*impact.head*impact.side
   head.rotation.y+=.213*impact.head*impact.side
  }
  hair.rotation.x=.088*sin(3*t)-.31*(impact?.arms??hurt)+.45*wind-.273*follow
  for(let eye of eyes)eye.scale.y=1-.878*Math.max(0,1-Math.abs((t+1)%3.79-1.79)/.099)-.07*hurt
  arm.rotation.set(-.164+.068*sin(t*1.95)-1.075*slash-1.738*wind+.035*follow+.38*(impact?.arms??hurt),.181+.411*slash-.58*wind+.421*follow,-.423-.067*sin(t)+.486*slash-.623*wind+.796*follow)
  elbow.rotation.set(-.236-.102*sin(2.03*t)-.739*wind+.602*slash+.42*follow,.127+.373*follow,-.089-.143*wind-.185*slash)
  if(parry){
   // Take the shorter overhand line when the opponent is braced.
   arm.rotation.set(-.164+.068*sin(t*1.95)-.78*slash-1.248*wind-.098*follow,.181+.164*slash-.167*wind,-.423-.067*sin(t)+.326*slash+.155*wind+.136*follow)
   elbow.rotation.set(-.236-.102*sin(2.03*t)-.384*wind+.296*slash,.127+.183*follow,-.089+.12*wind)
  }
  idle.rotation.set(-.147+.09*base+.577*slash-.494*wind-.638*(impact?.arms??hurt),-.127+.34*wind,.253+.37*slash+.141*hurt)
  stance.update(impact?.power?impact.age:0,torso,head,arm,idle,lift)
  freeElbow.rotation.set(-.327-.73*wind-.37*(impact?.arms??hurt)+.043*base,-.195-.48*wind,.064+.311*follow)
  if(threat!==null){
   // The open hand flinches before the heavier cleaver starts to rise.
   const flinch=(a,b,c,d)=>T.MathUtils.smoothstep(threat,a,b)*(1-T.MathUtils.smoothstep(threat,c,d))
   const lead=flinch(-.417,-.056,-.005,.141),late=flinch(-.296,.009,.043,.164)
   idle.rotation.x-=.48*lead
   idle.rotation.z+=.166*lead
   freeElbow.rotation.x-=.797*lead
   arm.rotation.z-=.348*late
   elbow.rotation.x-=.499*late
   hair.rotation.x-=.242*lead
  }
 }
 // Aim the actual hooked edge at the moving block, in the goblin's chest
 // frame. Both lever lengths are constant. Blend in before contact and release
 // into the authored recovery, never stretching the arm toward a distant target.
 function block(target,w,shielded){
  const end=torso.worldToLocal(target.clone()).sub(arm.position)
  const d=Math.max(.01,end.length())
  // Meet a close guard farther up the cutting edge so the elbow can fold.
  const slide=shielded?1-T.MathUtils.smoothstep(d,.317,.61):0
  const point=V(-.353,.477+.012*slide,.681-.15*slide)
  const upper=elbow.position,fore=point.clone().add(blade.position)
  const a=upper.length(),b=fore.length(),axis=end.divideScalar(d)
  const reach=T.MathUtils.clamp(d,b-a+.008,a+b-.004)
  const along=(a*a+reach*reach-b*b)/(2*reach)
  const joint=axis.clone().multiplyScalar(along)
   .addScaledVector(V(-1,.54,-.12).projectOnPlane(axis).normalize(),Math.sqrt(Math.max(0,a*a-along*along)))
  const dest=axis.multiplyScalar(reach).sub(joint)
  const upperQ=new T.Quaternion().setFromUnitVectors(upper.clone().normalize(),joint.normalize())
  const bladeQ=new T.Quaternion().setFromUnitVectors(fore.normalize(),dest.normalize())
  const sword=arm.quaternion.clone().multiply(elbow.quaternion).slerp(bladeQ,w)
  arm.quaternion.slerp(upperQ,w)
  elbow.quaternion.copy(arm.quaternion).invert().multiply(sword)
  return blade.localToWorld(point.clone())
 }
 function haul(u,worldTip){
  const motion=haulPose(u,root.worldToLocal(worldTip.clone()),torso,head,arm,idle,elbow,freeElbow,hair,lift)
  stance.solve(motion.d,motion.feet,lift)
  return torso.localToWorld(motion.point)
 }
 return {root,head,face,update,block,haul}

}
export function creatures(scene,data,grain,map){
 lightMap=map
 for(let m of [gold,horn,iron,hide,hide2,coal,fang,ox]){
  m.onBeforeCompile=sh=>{
   sh.uniforms.patina={value:grain}
   sh.vertexShader='varying vec3 vp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvp=position;')
   sh.fragmentShader='uniform sampler2D patina;varying vec3 vp;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=vp.xy+vp.z*vec2(.43,.86);
   float a=texture2D(patina,p*.54).g,b=texture2D(patina,p*.043).r;
   diffuseColor.rgb*=.376+.773*a+.438*b;
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.232*(a-.4),.29,.87);')
  }
 }
 const all=models(data),scales=scaleMap(),put=(parent,i)=>mesh(parent,all[i],tissue(i,grain,scales))
 return {dragon:tide(scene,put,grain,wing,shadow,glow),goblin:goblin(scene,put)}
}
