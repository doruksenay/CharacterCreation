import * as T from 'three'
import {V,pi,sin,cos,material,group,mesh,orb,panel,tube,batch} from './forge.js'
const gold=material(0x96603b,.74,.364),iron=material(0x48505a,.85,.44),fang=material(0xcab080,.1,.41)
const black=material(0x120d0e),hide=material(0x41281f),hide2=material(0x68402e),ox=material(0x59201a)
const coal=material(0x211820,.24,.429),horn=material(0x654c40,.38,.474),muzzle=material(0x571713,.08,.35)
const pupil=material(0x160d0b,.16,.17),fire=material(0xff7119,.17,.2)
fire.emissive.setRGB(2,.315,.007)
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
 const m=material(green?0x788146:0x514646,green?.035:.246,green?.616:.526)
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
    float bump=(speck*.009+f1.x*.002+tiles.x*.012+foggy*.011);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.206,.062,.033),ao.g*.783);
    diffuseColor.rgb*=vec3(.98,1.01,.88)+foggy*.46+speck*.32+(f1.g-.5)*.21+tiles.g*.097;
    diffuseColor.rgb*=1.-.44*smoothstep(.78,.953,f1.x);`:`
    float bump=.161*tiles.x+.039*tiles.g+.021*f1.g+.03*speck;
    vec3 maroon=vec3(.247,.038,.016), basalt=vec3(.053,.047,.052);
    diffuseColor.rgb=mix(basalt,maroon,smoothstep(.091,.672,ao.g*.47+foggy*.84+tiles.g*.267));
    diffuseColor.rgb*=.157+tiles.x*.78+tiles.g*.326+speck*.268+(f1.r-.5)*.25;
    diffuseColor.rgb+=vec3(.093,.082,.06)*smoothstep(.839,.994,tiles.x)*(.75+foggy);`}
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
   draw(ox,path,20,5)
  }
 }
 const elbow=new T.CatmullRomCurve3(knots.slice(2).reverse().map(a=>V(...a)))
 panel(limb,leather,25,16,(t,u)=>ribs.at(-1).getPoint(t).lerp(elbow.getPoint(t),u))
 batch(limb);limb.scale.x=sign
 return limb
}
function dragon(scene,put,grain){
 const root=group(scene),body=group(root),skull=group(body,0,3.58,3.454),jaw=group(skull),wings=[]
 const skin=put(body,4),head=put(skull,0)
 put(jaw,1)
 const web=material(0x72221b,.094,.765)
 web.emissive.set(0x130200)
 web.onBeforeCompile=s=>{
  s.uniforms.grain={value:grain}
  s.vertexShader="varying vec3 texP;\n"+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntexP=position;')
  s.fragmentShader="varying vec3 texP; uniform sampler2D grain;\n"+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uvw=texP.xy+texP.z*vec2(.32,.58);
   float a=texture2D(grain,uvw*.018).g,b=texture2D(grain,uvw*.23).g;
   float pleats=sin(67.*atan(texP.x-3.31,texP.y-3.45)+a*.85);
   diffuseColor.rgb*=.32+.45*a+.13*b+.13*pleats;
   totalEmissiveRadiance+=vec3(.148,.015,.003)*a*(.4+.56*pleats)*smoothstep(1.,5.,texP.x);
  `)
 }

 // Inside of the mouth, separated at the jaw hinge
 orb(skull,black,0,-.319,.913,.409,.117,.797)
 orb(skull,muzzle,0,-.347,.377,.414,.201,.478)
 orb(jaw,muzzle,0,-.429,.914,.311,.123,.773).rotation.x=.117
 orb(jaw,ox,0,-.399,1.205,.219,.111,.375).rotation.x=.102
 const breath=glow(skull,0,-.484,1.3,1.3,0xff4209,.7)
 const throat=orb(skull,muzzle,0,-.468,.548,.248,.101,.307)
 for(const s of [-1,1]){
  wings.push(wing(body,s,web))
  const spike=(color,a,b,c,d)=>tube(skull,color,[a,b,c,d].map(([x,...rest])=>[s*x,...rest]),30,16,.199)
  spike(horn,[.396,.404,-.193,.306],[.731,.741,-.768,.261],[1.06,.962,-1.393,.134],[1.257,1.361,-1.829,.004])
  spike(coal,[.599,.154,-.399,.221],[.967,.257,-.855,.183],[1.29,.432,-1.171,.093],[1.455,.741,-1.542,.003])
  for(let i=0;i<5;i++){
   let y=-.346+i*.162,z=.143-.061*i,x=.644+.068*sin(i)
   spike(i%2?horn:coal,[x,y,z,.161],[x+.231,y+.014,z-.209,.141],[x+.418,y-.025+.027*i,z-.496,.082],[x+.612,y+.091*i-.174,z-.878,.003])
  }
  spike(coal,[.172,.199,.742,.135],[.438,.305,.501,.16],[.706,.458,.174,.137],[.962,.585,-.183,.015])
  spike(horn,[.203,.32,.671,.053],[.455,.448,.397,.067],[.683,.545,.13,.048],[.911,.611,-.155,.005])
  spike(horn,[.101,.023,1.551,.068],[.105,.173,1.491,.049],[.106,.241,1.433,.036],[.099,.307,1.325,.001])
  orb(skull,black,.341*s,.044,1.624,.064,.052,.079).rotation.y=.667*s
  const eye=group(skull,s*.538,.09,.521);eye.rotation.y=s*.62;eye.rotation.z=.265*s
  orb(eye,black,0,0,0,.155,.102,.127)
  orb(eye,fire,0,.009,.026,.127,.068,.119)
  orb(eye,pupil,0,.009,.144,.016,.064,.012)
  glow(eye,0,0,.172,.475,0xff4a0a,.66)
  for(let i=0;i<12;i++){
   let t=i/11,z=.445+1.246*t,x=.439-.109*t-.174*t**11,y=-.269-.137*t
   let r=i===9?.066:.027+.009*sin(i*3)+.014*t,h=r*3.4
   if(i===9)h+=.054
   tube(skull,fang,[[x*s,y+.047,z,r],[(x+.016)*s,y-h*.444,z+.028,r*.721],[x*s,y-h,z-.043,.003]],10)
   tube(jaw,fang,[[x*s*.854,y-.127,z-.044,r*.867],[x*s*.91,y-.095+h*.384,z-.008,r*.47],[x*s*.957,y-.077+h*.537,z-.02,.003]],9)
  }
  for(let j=0;j<4;j++){
   const x=.061+j*.085
   tube(skull,fang,[[x*s,-.301,1.732-j*j*.012,.036],[x*s,-.437,1.76-j*j*.012,.026],[x*s,-.529,1.711-j*j*.012,.001]],9)
   tube(jaw,horn,[[x*s,-.598,1.452-j*.092,.091],[(x+.034)*s,-.795,1.393-j*.093,.066],[(x+.109)*s,-.973,1.212-j*.127,.002]],11)
  }
  for(let rear=0;rear<=1;rear++)for(let j=0;j<4;j++){
   const x=rear?1.627+j*.153:1.829+j*.185,z=rear?-2.217:2.252
   tube(body,horn,[[x*s,.212,z,.108],[(x+(j-1.5)*.032)*s,.177,z+.201,.081],[(x+(j-1.5)*.084)*s,.041,z+.354,.003]],15,12,.115)
  }
  for(let j=0;j<10;j++){
   let x=.542+sin(j*.349)*.832,y=4.177-.095*j+.281*sin(j*.41),z=1.923-j*.34
   tube(body,coal,[[s*x,y-.415,z,.225],[s*(x+.271),y+.232,z-.22,.147],[s*(x+.589),y+.523,z-.526,.001]],12,12,.094)
  }
  for(let j=0;j<7;j++){
   const k=j/6,x=1.275+.683*k,y=2.976-k*1.498,z=.846-k*.474
   tube(body,horn,[[s*x,y,z,.172],[s*(x+.323),y+.195,z-.266,.151],[s*(x+.51),y+.338,z-.533,.004]],14,10,.182)
  }
 }
 const tail=group(body,0,2.19,-3.08)
 tube(tail,coal,[[0,0,0,1.1],[-.29,-.719,-1.701,.879],[-1.794,-1.441,-3.704,.699],[-4.359,-1.76,-3.47,.532],[-6.01,-1.753,-1.081,.333],[-6.879,-1.793,1.032,.152],[-6.36,-1.11,2.951,.009]],101,25,.1)
 for(let i=0;i<17;i++){
  const t=i/16,z=3.097-t*6.107,y=4.271-1.021*t+.409*sin(t*pi)+.214*cos(2*pi*t)
  tube(body,horn,[[0,y-.416,z,.25],[0,y+.164,z-.119,.19],[0,y+.393+.24*sin(t*7),z-.344,.089],[0,y+.614+.303*sin(t*7),z-.729,.004]],18,14,.174)
 }
 for(let j=0;j<4;j++){
  const z=.856-j*.334,y=.26+.129*j
  tube(skull,horn,[[0,y-.08,z,.157],[0,y+.159,z-.118,.109],[0,y+.33,z-.321,.01]],12,11,.14)
 }
 batch(body);batch(skull);batch(jaw)
 shadow(root,0,-.282,11.42,10.79)
 for(let s of [-1,1]){shadow(root,s*2.08,1.915,2.47,2.149);shadow(root,s*1.88,-2.573,2.251,2.281)}
 function update(t,roar,hurt){
  const wave=sin(t*1.327)
  body.scale.y=1+.014*wave+.023*roar
  skull.rotation.set(.248+.045*wave-.314*roar-.19*hurt,.115*sin(.63*t)-.12*roar+.251*hurt,.054*sin(.857*t)-hurt*.152,'YXZ')
  skull.position.y=3.534+.386*roar+.092*wave+.2*hurt
  skull.position.z=3.475+.078*cos(t*1.61)+.189*roar-.32*hurt
  jaw.rotation.x=.102+.044*sin(2.61*t)+.429*roar+.114*hurt
  jaw.position.z=-.151*jaw.rotation.x
  breath.material.opacity=.158+.563*roar+.107*sin(t*17)
  throat.material.emissive.setRGB(.54*roar,.035*roar,.006*roar)
  wings.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(-.035+.055*sin(t*1.09-.4)-.237*roar);a.rotation.x=.035*sin(t*.94)+.142*roar})
  tail.rotation.y=.145*sin(t*.816)
 }
 return {root,skull,update}
}
function goblin(scene,put){
 const root=group(scene),torso=group(root),head=group(torso,0,1.269,.168),arm=group(torso,-.243,1.049,-.016)
 const skin=put(root,3),face=put(head,2)
 // Shoulder, spine, planted feet. Weights fade across the shoulder and pelvis.
 const g=skin.geometry,p=g.attributes.position,ids=[],wt=[],sm=T.MathUtils.smoothstep
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),w=sm(y,.321,.722),r=sm(-x,.172,.295)
  ids.push(0,1,2,0);wt.push(1-w,w*(1-r),r*w,0)
 }
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4))
 const b1=new T.Bone(),b2=new T.Bone(),b3=new T.Bone()
 root.add(b1);torso.add(b2);arm.add(b3);b3.position.copy(arm.position).multiplyScalar(-1)
 root.remove(skin)
 const warrior=new T.SkinnedMesh(g,skin.material);root.add(warrior)
 warrior.bind(new T.Skeleton([b1,b2,b3],[1,2,3].map(()=>new T.Matrix4())),new T.Matrix4())
 warrior.castShadow=warrior.receiveShadow=true;warrior.frustumCulled=false
 const blade=group(arm,.243,-1.049,.016),eyes=[]
 function ring(o,m,x,y,z,r,d){return mesh(o,new T.TorusGeometry(r,d,9,27),m,x,y,z)}
 function belt(o,m,x,y,z,w,h,d){
  const a=mesh(o,new T.CylinderGeometry(1,1,h,36),m,x,y,z);a.scale.set(w,1,d);return a
 }
 for(let side of [-1,1]){
  const s=side
  orb(head,black,s*.057,.013,.103,.036,.022,.025).rotation.z=s*.26
  const eye=orb(head,fire,s*.055,.012,.109,.029,.015,.024)
  eye.rotation.z=s*.317;eyes.push(eye)
  orb(head,pupil,s*.053,.013,.132,.0068,.0099,.004)
  orb(head,black,s*.028,-.039,.166,.009,.0058,.007)
  tube(head,black,[[s*.026,.015,.129,.004],[s*.049,.028,.132,.005],[s*.082,.034,.109,.001]],9)
  tube(head,fang,[[s*.055,-.122,.144,.013],[s*.058,-.091,.166,.009],[s*.062,-.06,.154,.0006]],12,12)
  for(let j=0;j<3;j++)tube(head,fang,[[s*(.009+j*.014),-.112,.157-j*.003,.005],[s*(.012+j*.014),-.101,.158-j*.003,.001]],5)
  for(let j=0;j<2;j++)ring(head,gold,s*(.189+.034*j),.004+.033*j,-.063-.018*j,.024,.0044).rotation.y=s*.443
  for(let i=0;i<4;i++){
   let x=s*(.268+.033*i)
   tube(torso,horn,[[x,.044,.201-.01*i,.015],[x,.021,.251-.01*i,.001]],7)
  }
  for(let i=0;i<4;i++){
   const hand=s<0?blade:torso
   belt(hand,i%2?hide2:hide,.396*s,.611+.042*i,.165-.043*i,.082,.045,.087).rotation.x=-.704
  }
  for(let j=0;j<3;j++)belt(torso,j===1?hide2:hide,s*(.301-.009*j),.121+.038*j,.019,.071,.034,.076)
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
 // Weathered salvaged half-pauldron, overlapping leather skirt and brass harness.
 for(let i=0;i<3;i++){
  orb(torso,i===2?hide:iron,.253+i*.019,1.082-.055*i,-.017,.159,.098,.158)
  let lip=ring(torso,gold,.253+i*.019,1.067-.054*i,-.017,.159,.006);lip.rotation.x=pi/2
 }
 for(let j=0;j<4;j++){
  let x=.231+.045*j
  tube(torso,horn,[[x,1.128,.031,.031],[x+.015*j,1.211-.008*j,.051,.023],[x+.035*j,1.285-.017*j,.071,.002]],10,9,.15)
 }
 for(let i=0;i<14;i++){
  const fn=(t,u)=>{
   const a=(i-.588+t*1.145)*2*pi/14,r=.217+.122*u
   return V(r*sin(a),.695-(.199+.072*sin(i*13)+.048*sin(t*pi)+.148*(i===0))*u,(-.008+.043*u)+cos(a)*r*.793)
  }
  panel(torso,i%3?hide:ox,6,6,fn)
  tube(torso,hide2,[0,.5,1].map(k=>[...fn(.04,k).toArray(),.005]),6)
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
  orb(blade,hide,-.295,.983-.056*j,.009,.128,.141-j*.02,.142)
  belt(blade,gold,-.296,.967-j*.055,.008,.131,.011,.144).rotation.z=-.394
 }
 for(let j=0;j<4;j++)orb(blade,gold,-.295+.115*sin(j),.981-.053*sin(j),.009+.139*cos(j),.009)
 batch(torso);batch(blade);batch(hair)
 shadow(root,0,0,2.494,1.88)
 for(let s of [-1,1])shadow(root,s*.311,.082,.524,.752)
 function update(t,slash,hurt){
  const base=sin(2.269*t)
  torso.rotation.set(.084+.029*base+.29*slash-.268*hurt,.122*cos(1.571*t)+.681*slash-.38*hurt,-.037-.17*slash)
  torso.position.set(0,.649,0).sub(V(0,.649,0).applyQuaternion(torso.quaternion))
  head.rotation.set(-.084+.048*sin(t*1.84)-.234*hurt,-.159*sin(t*1.373)-.323*slash,.071*cos(t*.91))
  hair.rotation.x=.088*sin(3*t)-.33*hurt
  for(let eye of eyes)eye.scale.y=1-.87*Math.max(0,1-Math.abs((t+1)%3.79-1.79)/.099)
  arm.rotation.set(-.314+.074*sin(t*1.95)-1.48*slash,.051+.637*slash,-.174-.086*sin(t)-.473*slash)
 }
 return {root,head,update}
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
 return {dragon:dragon(scene,put,grain),goblin:goblin(scene,put)}
}
