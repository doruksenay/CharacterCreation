import {collar,groom,stubble} from './groom.js'
import {companion} from './feline.js'
import {profile,seam,waistband,linedBoot,cuff,bootSkin} from './fit.js'
import {makeBow,archerPose} from './archery.js'
import {makeShield} from './shield.js'
import {motion,wristAngle} from './combat.js'
import {socketLibrary} from './items.js'
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const diff=(a,b)=>a.clone().sub(b),scaled=(a,t)=>a.clone().multiplyScalar(t),move=(a,q,b)=>a.clone().applyQuaternion(q).add(b)
const rot=(x=0,y=0,z=0)=>Q().setFromEuler(new T.Euler(x,y,z,'YXZ')),align=(a,b)=>Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
function frame(y,z){
 y=y.clone().normalize()
 let x=V().crossVectors(y,z).normalize()
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,V().crossVectors(x,y)))
}
function palm(z,y){
 z=z.clone().normalize()
 let x=V().crossVectors(y,z).normalize()
 return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,V().crossVectors(z,x),z))
}
function hinge(a,b,u,l,pole){
 const n=diff(b,a),d=Math.max(.0001,n.length())
 n.divideScalar(d)
 const h=Math.min(u,(u*u+d*d-l*l)/(2*d))
 return a.clone().addScaledVector(n,h).addScaledVector(pole.projectOnPlane(n).normalize(),Math.sqrt(Math.max(.00002,u*u-h*h)))
}
export async function cast(scene,desc,data,grain,animal){
 const f=([i,n])=>new Float32Array(data,i,n),u=([i,n])=>new Uint8Array(data,i,n),idx=([i,n])=>new Uint16Array(data,i,n)
 const tex={}
 await Promise.all(Object.entries(desc.tex).map(async ([name,raw])=>{
  const blob=new Blob([u(raw)],{type:name.endsWith('.jpg')?'image/jpeg':'image/webp'}),url=URL.createObjectURL(blob)
  const t=await new T.TextureLoader().loadAsync(url);URL.revokeObjectURL(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;tex[name]=t
 }))
 return desc.humans.map(({rest,parts},sex)=>{
  const root=new T.Group(),face=new T.Group();scene.add(root);root.add(face);const mesh={},bones={},joints={}
  for(const [k,ps] of Object.entries(rest))joints[k]=ps.map(p=>V(...p))
  for(const k of desc.bones){const b=bones[k]=new T.Bone();b.name=k;root.add(b)}
  const skeleton=new T.Skeleton(Object.values(bones));skeleton.calculateInverses()
  const filters=[],mid={chest:desc.bones.indexOf('chest'),hips:desc.bones.indexOf('hips')}
  const y0=joints.spine05[0].y
  const neckline=collar(root),hairLayer=groom(face,sex)
  const waistBand=waistband(root,skeleton,sex,y0,mid)
  const restJ=Object.fromEntries(Object.entries(joints).map(([k,p])=>[k,p.map(v=>v.clone())]))
  for(const [name,w] of Object.entries(parts)){
   const g=new T.BufferGeometry(),a=(k,x,n)=>g.setAttribute(k,new T.BufferAttribute(x,n))
   a('position',f(w.p),3);a('normal',f(w.n),3);a('uv',f(w.uv),2)
   const index=idx(w.index);g.setIndex(new T.BufferAttribute(index.slice(),1))
   if(w.ao){let col=new Float32Array(w.ao[1]*3);f(w.ao).forEach((v,i)=>col.fill(v,3*i,3*i+3));a('color',col,3)}
   if(w.blink){g.morphAttributes.position=[new T.BufferAttribute(f(w.blink),3)];g.morphTargetsRelative=true}
   if(w.ids){a('skinIndex',u(w.ids),4);a('skinWeight',f(w.wt),4)}
   const eye=name==='eye',skin=name==='skin',hair=!w.ids&&!eye
   let m=new T.MeshStandardMaterial({map:tex[w.tex],vertexColors:!!w.ao,roughness:eye?.19:skin?.54:hair?.63:.81,side:skin?T.FrontSide:T.DoubleSide,alphaTest:hair?.35:0})
   m.name=name
   if(hair){m.alphaToCoverage=true;m.alphaTest=.23
    if(['brow','lash','beard','mustache'].includes(name)){m.transparent=true;m.depthWrite=false;m.alphaToCoverage=false;m.alphaTest=.027}
    if(['hair','alt'].includes(name)){
     m.bumpMap=m.map;m.bumpScale=.0021;m.roughness=.77
     m.onBeforeCompile=s=>{
      s.uniforms.strand={value:grain}
      s.fragmentShader='uniform sampler2D strand;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float hairR=texture2D(strand,vMapUv*vec2(4.2,.036)).r;
       diffuseColor.rgb*=.58+.85*hairR;`)
     }
    }
    m.color.set(({hair:0x79503d,alt:0x805439,brow:0x613928,lash:0x402a20,beard:0x865640,mustache:0x704630})[name]);m.shadowSide=T.DoubleSide}
   if(eye){
    m.emissiveMap=m.map;m.emissive.set(0xffeddb);m.emissiveIntensity=.115;m.roughness=.213;m.envMapIntensity=1.03
    m.map.center.set(.5,.5)
    m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 q=vMapUv-vec2(vMapUv.x+vMapUv.y>1.?.708:.292);
     float sheen=1.-smoothstep(.004,.012,length(q-vec2(-.039,.029)));
     float sheenB=1.-smoothstep(.002,.005,length(q-vec2(-.023,.039)));
     outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.212,.713,.075))),.44);
     outgoingLight+=vec3(1.74,1.58,1.34)*(sheen+sheenB*.82);
     #include <opaque_fragment>`)
    }
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++){let x=uv.getX(i),y=uv.getY(i),c=x+y>1?.708:.292
     uv.setXY(i,(x-c)*1.11+c,(y-c)*1.11+c)
    }
   }
   if(skin){
    m.color.set(sex?0xe6cdbc:0xc3b1a4);m.bumpMap=m.map;m.bumpScale=.00078
    m.onBeforeCompile=s=>{
     s.uniforms.micro={value:grain}
     s.uniforms.socket={value:joints['eye.L'][0]}
     s.vertexShader='varying vec3 alongSkin;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nalongSkin=position;')
     s.fragmentShader='uniform sampler2D micro;uniform vec3 socket;varying vec3 alongSkin;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 cheek=alongSkin-vec3(0.,socket.y,socket.z);
     float n=texture2D(micro,vMapUv*4.).r;
     vec2 d=vec2(cheek.x,cheek.y);
     float faceZone=smoothstep(-.065,-.006,cheek.z)*(1.-smoothstep(.049,.073,abs(d.x)));
     float ridge=1.-smoothstep(.004,.026,abs(cheek.y+.021));
     float redness=faceZone*ridge*.79;
     vec2 samplePos=d*265.+vec2(31.44,67.72);
     vec3 mark=texture2D(micro,(floor(samplePos)+.5)/512.).rgb;
     float speck=(1.-smoothstep(.016,.243,length(fract(samplePos)-mix(vec2(.21),vec2(.79),mark.gb))))*smoothstep(.775,.996,mark.r);
     float fleck=texture2D(micro,vMapUv*1.7).g;
     diffuseColor.rgb*=vec3(1.036,.99,.949)*(1.+(n-.5)*.129+(fleck-.5)*.077);
     diffuseColor.rgb*=mix(vec3(1.),vec3(1.032,.851,.808),redness);
     diffuseColor.rgb*=1.-vec3(.463,.66,.701)*speck*redness;
     diffuseColor.rgb*=1.-.937*smoothstep(.066,.083,cheek.y);
     vec2 orbit=(vec2(abs(d.x)-.032,d.y+.006))/vec2(.031,.019);
     float crease=abs(length(orbit)-.72+.046*fleck);
     float under=(1.-smoothstep(.002,.013,d.y))*faceZone;
     diffuseColor.rgb*=1.-vec3(.112,.21,.245)*under*exp(-.61*dot(orbit,orbit));
     diffuseColor.rgb*=1.-.113*under*(1.-smoothstep(.009,.082,crease));
     vec2 coords=alongSkin.xy+alongSkin.z*vec2(.83,.43);
     float pores=texture2D(micro,coords*4.92).g-.5;
     float spots=texture2D(micro,coords*.68).b-.5;
     diffuseColor.rgb*=1.+vec3(.084,.115,.143)*spots+.127*pores;
     float scarCoord=abs(d.x-.043+d.y*.445+.00041*(fleck-.5));
     float seg=smoothstep(-.036,-.024,d.y)*(1.-smoothstep(-.014,-.009,d.y))*faceZone;
     float line=(1.-smoothstep(.00012,.00071,scarCoord))*seg;
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.27,1.04,.99),line);
     `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=clamp(.39+n*.237-redness*.068+pores*.19,.32,.68);`)
    }
   }
   if(['shirt','short','pants'].includes(name)){
    m.bumpMap=m.map;m.bumpScale=.0015;m.color.set(({shirt:0x514b43,short:0x302d2a,pants:0x675954})[name])
    m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 weave=vMapUv*7340.;float thread=cos(weave.x+.48*sin(weave.y))*cos(weave.y)+.56*sin(.51*weave.y);
    float luma=dot(diffuseColor.rgb,vec3(.26,.52,.22));diffuseColor.rgb=vec3(.009,.007,.006)+luma*vec3(1.,.845,.74)*(1.+.155*thread*(1.-smoothstep(1.,6.,length(fwidth(weave)))));`)}
   }
   if(['shirt','skin','short','pants'].includes(name)){
    if(name!=='skin')seam(g,name,sex,y0,mid)
    const pos=g.attributes.position
    const ids=g.attributes.skinIndex.array.slice(),wt=g.attributes.skinWeight.array.slice(),orig=pos.array.slice(),chest=sex?1.364:1.483,knee=sex?.479:.55
    filters.push(st=>{
     pos.array.set(orig);g.attributes.skinIndex.array.set(ids);g.attributes.skinWeight.array.set(wt);g.attributes.skinIndex.needsUpdate=g.attributes.skinWeight.needsUpdate=true
     for(let i=0;i<pos.count;i++){
      let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
      if(st.race===1){
       const scale=.0+T.MathUtils.smoothstep(y,y0+.078,y0+.288)
       // Hand vertices share the joint offset, independently of their height.
       const limb=T.MathUtils.smoothstep(Math.abs(x),.207,.317)
       x+=.132*(scale+(1-scale)*limb)*T.MathUtils.clamp(x,-.343,.343);z*=1+.065*scale*(1-limb)
       if(name==='skin'&&y>chest+.037&&Math.abs(x)<.159){
        const k=.57*T.MathUtils.smoothstep(y,chest+.037,chest+.115)
        x*=1-k;z*=1-k
       }
       if(name==='pants'&&y<knee+.026){
        const side=x<0?'.R':'.L',a=restJ['lowerleg01'+side][0],b=restJ['foot'+side][0]
        const k=T.MathUtils.smoothstep(knee-y,-.026,.107)
        const cx=a.x+(b.x-a.x)*(a.y-y)/(a.y-b.y),cz=a.z+(b.z-a.z)*(a.y-y)/(a.y-b.y)
        const angle=Math.atan2(z-cz,x-cx),r=(sex?.063:.072)*(1-.14*T.MathUtils.smoothstep(knee-y,.09,.27))
        x+=(cx+r*Math.cos(angle)-x)*k;z+=(cz+1.119*r*Math.sin(angle)-z)*k
        if(y<knee-.113){
         const bone=desc.bones.indexOf('calf'+side)
         g.attributes.skinIndex.setXYZW(i,bone,0,0,0);g.attributes.skinWeight.setXYZW(i,1,0,0,0)
        }
        y=Math.max(y,knee-(sex?.196:.215))
       }
       pos.setXYZ(i,x,y,z)
      }
      if(name==='shirt'&&y<y0+.029){
       const shrink=1-.22*(1-T.MathUtils.smoothstep(y,y0-.035,y0+.025))
       x*=shrink;z*=shrink;pos.setXYZ(i,x,y,z)
      }
      if(st.chest&&(name==='shirt'||name==='skin')&&y>chest-.55&&y<chest+.068){
       let factor=(1-T.MathUtils.smoothstep(Math.abs(x),.136,.210))*(1-T.MathUtils.smoothstep(y,chest-.025,chest+.067))
       pos.setXYZ(i,x*(1-.16*factor),y,z*(1-.41*factor))
      }
      if(st.boots&&name==='pants'){
       const k=T.MathUtils.smoothstep(y,knee-.017,knee+.125)
       let x0=Math.sign(x)*(sex?.136:.162)
       pos.setXYZ(i,x0+(x-x0)*(.51+.49*k),y,.016+(z-.016)*(.51+.49*k))
      }
     }
     pos.needsUpdate=true
    })
   }
   const o=mesh[name]=w.ids?new T.SkinnedMesh(g,m):new T.Mesh(g,m)
   o.name=name;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;if(eye||name==='lash'||name==='brow')o.castShadow=false
   if(w.ids){root.add(o);o.bind(skeleton,new T.Matrix4())}else face.add(o)
   if(name==='hair'||name==='alt'){
    const strands=[],points=g.attributes.position,centre=joints.head[0].clone().add(V(0,.051,-.015))
    let seed=53
    const next=()=>((seed=Math.imul(1103515245,seed)+12345>>>0)/4294967296)
    for(let h=0;h<1330;h++){
     const start=V().fromBufferAttribute(points,Math.floor(next()*points.count)),off=diff(start,centre)
     if(off.y<-.081||off.length()<.086)continue
     let root=start.clone(),n=off.normalize()
     let tangent=V((next()-.5)*.6,-.51-next()*.48,-.5).projectOnPlane(n).normalize()
     const size=sex?.01+next()*.037:.005+next()*.018,fuzz=.0006+next()**3*(sex?.005:.003)
     for(let j=1;j<=6;j++){
      let t=j/6,q=start.clone().addScaledVector(tangent,size*t).addScaledVector(n,Math.sin(t*Math.PI)*fuzz-.014*t*t)
      strands.push(...root.toArray(),...q.toArray());root=q
     }
    }
    const fine=new T.BufferGeometry();fine.setAttribute('position',new T.Float32BufferAttribute(strands,3))
    const wisps=new T.LineSegments(fine,new T.LineBasicMaterial({color:0x291a14,transparent:true,opacity:.23,depthWrite:false}))
    o.add(wisps)
   }
   if(w.zone){
    let zones=u(w.zone)
    if(name==='skin'){
     zones=zones.slice()
     const p=g.attributes.position
     for(let i=0;i<zones.length;i++){
      let z=index[i*3],y=p.getY(z)
      if(zones[i]===1&&y>(sex?.693:.76)&&Math.abs(p.getX(z))<.26)zones[i]=6
      if(zones[i]===0&&y<y0+.025&&Math.abs(p.getX(z))<.243)zones[i]=6
     }
    }
    filters.push(st=>{
     let hide=[false,st.pants,st.boots||st.pants,st.helm||st.race===1,st.gloves,st.gloves,true]
     if(name==='pants')hide[2]=st.boots
     if(name==='skin'&&st.race===1)hide[2]=true
     let dst=new Uint16Array(index.length),n=0
     for(let i=0;i<zones.length;i++)if(!hide[zones[i]]){dst[n++]=index[3*i];dst[n++]=index[3*i+1];dst[n++]=index[3*i+2]}
     g.index.array.set(dst);g.index.needsUpdate=true;g.setDrawRange(0,n)
    })
   }
  }
  // Use the same articulated fingers for a relaxed leather glove and a free hand.
  const scruff=sex?null:stubble(face,mesh.skin.geometry)
  const handGeo=mesh.skin.geometry.clone(),zones=u(parts.skin.zone),orig=idx(parts.skin.index)
  let handMaterial=new T.MeshStandardMaterial({vertexColors:true,color:0x3b241c,roughness:.63})
  for(let i=0;i<2;i++){
   const geo=handGeo.clone();geo.setIndex(Array.from(orig).filter((_,k)=>zones[Math.floor(k/3)]===4+i))
   const o=mesh['mitten'+i]=new T.SkinnedMesh(geo,handMaterial);root.add(o);o.bind(skeleton,new T.Matrix4());o.frustumCulled=false;o.castShadow=o.receiveShadow=true
  }
  const update=st=>{
   root.visible=sex===st.sex;if(!root.visible)return
   const cat=st.race===1;species.set(st)
   neckline.visible=!st.chest&&!st.collar;hairLayer.visible=true
   waistBand.visible=true
   for(const [name,pts] of Object.entries(restJ))pts.forEach((p,i)=>{
    let a=joints[name][i];a.copy(p)
    if(cat&&/upperarm|lowerarm|wrist|finger/.test(name))a.x+=.132*T.MathUtils.clamp(p.x,-.343,.343)
   })
   face.visible=!st.helm&&!cat;mesh.hair.visible=!st.hair;mesh.alt.visible=!!st.hair
   if(mesh.mustache){mesh.mustache.visible=mesh.beard.visible=false;if(scruff)scruff.visible=!!st.beard}
   mesh.pants.visible=st.pants;mesh.short.visible=!st.pants
   mesh.mitten0.visible=st.gloves&&(st.weapon===2||st.weapon===3);mesh.mitten1.visible=st.gloves&&st.weapon!==3&&st.weapon!==0&&!(st.weapon===1&&st.shield)
   filters.forEach(fn=>fn(st))
   for(const k of ['mitten0','mitten1'])mesh[k].geometry.attributes.position.array.set(mesh.skin.geometry.attributes.position.array),mesh[k].geometry.attributes.position.needsUpdate=true
  }
  const species=companion({root,mesh},animal)
  return {root,mesh,bones,joints,face,update,species,waistBand,neckline}
 })
}
function at(o,q,p,orig=V(),sx=1,sy=sx,sz=sx){
 o.quaternion.copy(q);o.scale.set(sx,sy,sz);o.position.copy(orig).multiply(o.scale).applyQuaternion(q).negate().add(p)
}
export function equip(scene,gltf){
 let assets=gltf.scene.children[0].children.slice(),gear=new T.Group(),solo=new T.Group()
 scene.add(gear,solo)
 const find=k=>assets.find(o=>o.name.startsWith(k))
 const sword=find('W1'),reap=find('W2'),other=find('G1').clone()
 other.name='G2';assets.push(other)
 const single=[reap,sword].map(o=>{let a=o.clone();at(a,Q(),V(),V(),.25);solo.add(a);return a})
 for(let a of assets){
  if(/^A3/.test(a.name))continue
  if(/^M|^12/.test(a.name)){
   a.updateMatrix()
   a.traverse(o=>{if(o.isMesh)o.geometry.applyMatrix4(a.matrix)})
  }
  gear.add(a);a.rotation.set(0,0,0);a.position.set(0,0,0);a.scale.setScalar(.25)
  if(a.name.startsWith('A1')){
   const s=a.name.endsWith('-1')?-1:1
   let shoulder=V(s*1.091,5.873,0),el=V(s*1.328,4.69,.03),axis=diff(el,shoulder),n=axis.clone().normalize()
   a.traverse(o=>{if(!o.isMesh)return
    const g=o.geometry.clone(),p=g.attributes.position
    g.translate(...shoulder.clone().negate().toArray());g.applyQuaternion(align(n,Y))
    for(let i=0;i<p.count;i++){
     const taper=1.-T.MathUtils.smoothstep(p.getY(i),axis.length()*.932,axis.length()*1.084)
     p.setXYZ(i,p.getX(i)*taper,Math.min(axis.length()*.974,p.getY(i)),p.getZ(i)*taper)
    }
    o.geometry=g
   })
  }
  if(a.name.startsWith('L1')){
   const base=new T.Bone(),cap=new T.Bone(),hock=new T.Bone(),sk=new T.Skeleton([base,hock,cap]),parts=[]
   gear.add(base,hock,cap);a.userData.hock=hock;a.userData.cap=cap;a.userData.base=base
   a.traverse(o=>{if(o.isMesh)parts.push(o)})
   for(let o of parts){
    o.visible=false;if(o.material.name==='Mantle')continue
    const g=o.geometry.clone();g.scale(.25,.25,.25)
    let p=g.attributes.position,w=new Float32Array(4*p.count),ids=new Uint16Array(4*p.count)
    for(let i=0;i<p.count;i++){
     bootSkin(p.getY(i),ids,w,i*4)
    }
    g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4))
    let b=new T.SkinnedMesh(g,o.material);b.frustumCulled=false;b.bind(sk,new T.Matrix4());a.add(b)
   }
   linedBoot(a,sk);a.scale.setScalar(1)
  }
 }
 const bow=makeBow(scene),displayBow=makeBow(solo)
 displayBow.update({phase:{elapsed:-1,pull:0},q:Q(),hand:V(),fingers:V(0,.06,-.184),seat:V(-.028,.061,-.184),axis:Z})
 displayBow.root.rotation.y=-.9
 const shield=makeShield()
 shield.name='D1_Siper';gear.add(shield);assets.push(shield)
 const singleShield=shield.clone();solo.add(singleShield)
 const slot={D1:'shield',H1:'helm',H2:'chest',K1:'chest',K2:'belt',K3:'shoulder',K4:'collar',K5:'shoulder',K6:'skirt',M02:'chest',M03:'chest',M04:'belt',M05:'shoulder',M07:'skirt',A1:'arms',A2:'arms',L1:'boots',G1:'gloves',G2:'gloves','12':'cape'}
 function select(st){
  for(let a of gear.children){
   if(a.isBone)continue
   let name=a.name,id=name.match(/^([A-Z]?\d+)/)?.[0],on=!!st[slot[id]]
   if(id[0]==='K'&&st.armor&&id!=='K4'||id[0]==='M'&&!st.armor)on=false
   if(id==='G1'&&st.weapon>=2||id==='G2'&&!(st.weapon===3||st.weapon===0||st.weapon===1&&st.shield))on=false
   if(id==='D1')on=st.weapon===1&&st.shield
   if(id==='W1'||id==='W2')on=st.weapon===(id==='W1'?1:0)
   a.visible=on
  }
  single.forEach((o,i)=>o.visible=i===st.weapon)
  displayBow.root.visible=st.weapon===3
  singleShield.visible=st.weapon===1&&st.shield
  singleShield.position.set(.19,.36,0);singleShield.rotation.set(0,-.24,0)
  single[1].position.x=singleShield.visible?-.276:0
 }
 const kit={bow,displayBow,cuffs:[cuff(scene),cuff(scene)],select,gear,solo,find,slot,single,singleShield,shield};kit.items=socketLibrary(scene,kit);return kit
}
// Each frame solves a wrist target in the shaft coordinate frame, then places the elbow on a two-bone arc.
export function pose(actor,equipment,st,t,action,u){
 const {mesh,bones,face,joints}=actor,{find}=equipment
 const atBone=(key,origin,p,q)=>at(bones[key],q,p,origin)
 const j=(key,i=0)=>joints[key][i]
 const female=st.sex===1,sc=st.weapon===0,sw=st.weapon===1,off=sw&&st.shield,arch=st.weapon===3
 const fit=profile(st.sex,st.race),{F,cat,width,depth}=fit
 const anim=motion(st,action,u),feet=[],trail={}
 const {pos:[coil,duck,lean,step,sway,tilt],level:actionLevel,pulse,wind,lag}=anim
 let breath=Math.sin(t*1.58),shift=Math.sin(.77*t),blink=Math.max(0,1-Math.abs((t+1.53)%4.77-2.3)/.114)
 for(let o of [mesh.skin,mesh.lash,mesh.brow])o.morphTargetInfluences[0]=blink*.91
 let cut=action===1||action===4,block=action===2,dodge=action===3
 const base=j('spine05')
 const hip=base.clone().add(V(.021+.008*shift+sway*F,-.017-duck*.79+.002*breath-(cat?.049:0),-.019+step*F))
 const hq=rot(.018+lean*.21,(cat?-.225:-.156)+coil*.486+(anim.hipLead||0),.02+shift*.008+tilt*.37)
 const hipRest=p=>move(diff(p,base),hq,hip)
 const waist=V(0,base.y+.092,0),hingeP=hipRest(waist)
 const cq=rot((cat?.138:.025)+.009*breath+lean*.78,(sw?-.24:sc?-.13:-.12)+coil+.02*shift,-.049+.018*shift+tilt)
 const torso=p=>move(diff(p,waist),cq,hingeP)
 at(actor.neckline,cq,torso(V(0,female?1.355:1.483,female?-.026:.003)),V(),width,F,depth)
 atBone('hips',base,hip,hq);atBone('chest',waist,hingeP,cq)
 const neck=j('neck01'),nPos=torso(neck),nq=rot((cat?.245:.001)+lean*.4,.04+coil*.34,-.024+.017*shift)
 const head=j('head'),hPos=move(diff(head,neck),nq,nPos)
 if(cat)hPos.add(V(0,-.023,-.015).applyQuaternion(cq))
 let look=rot((cat?.047:.086)+.018*Math.sin(t*.94)+.019*actionLevel+.044*pulse,-.235+.065*Math.sin(t*.64)+coil*.238+.183*actionLevel+(anim.hipLead||0)*.737,.023+.019*shift+tilt*.43)
 atBone('neck',neck,nPos,nq);atBone('head',head,hPos,look);at(face,look,hPos,head)
 if(female&&!cat&&!st.helm){
  // Blend long hair from the head transform into the cloth frame down the back.
  const hair=st.hair?mesh.alt:mesh.hair,pos=hair.geometry.attributes.position
  const raw=hair.userData.rest??=pos.array.slice(),point=V(),world=V(),iq=look.clone().invert()
  const back=st.cape?.154:st.chest?.109:.051
  for(let i=0;i<pos.count;i++){
   point.fromArray(raw,i*3)
   const a=1-T.MathUtils.smoothstep(point.y,1.26,1.49)
   if(!a||point.z>-.033)continue
   world.copy(point);world.z-=a*(back+.024*wind)
   world.x+=(.012*Math.sin(2.44*t+point.y*4.1)+.086*lag)*a
   world.sub(waist).applyQuaternion(cq).add(hingeP).sub(hPos).applyQuaternion(iq).add(head)
   point.lerp(world,a)
   pos.setXYZ(i,point.x,point.y,point.z)
  }
  pos.needsUpdate=true
 }
 if(cat)actor.species.animate(st,t,hip,hq,hPos,look,actionLevel,blink,fit.headSize*.987,torso(V(0,head.y-.029,head.z+.064)),cq)
 const ref=(y)=>V(0,base.y+(y-.998)*F,female?-.008:.008)
 const armor=(key,y,wide=width,deep=depth,turn=cq)=>at(find(key),turn,torso(ref(y)),V(0,y*4,0),wide*.25,F*.25,deep*.25)
 for(let k of ['K1','M02','M03'])armor(k,1.19)
 for(let k of ['H2','K4'])armor(k,1.54,width,depth)
 armor('K5',1.48,width,depth)
 armor('12',1.47,width,depth,cq.clone().multiply(rot(.07+.029*Math.sin(1.94*t)-lean*.25+wind*.175,.048*shift-lag*2,.023*breath+lag)))
 for(let k of ['K2','K6','M04','M07']){
  let skirt=k==='K6'||k==='M07'
  let q=hq.clone().slerp(cq,skirt?.21:.54)
  if(skirt)q.multiply(rot(-.029-.241*wind,lag,.017*Math.sin(1.87*t)-lag*.7))
  at(find(k),q,hipRest(ref(1)),V(0,4,0),.262*fit.pelvis,F*.25,.274*(cat?1.034:1))
 }
 at(find('H1'),look,hPos,V(0,6.778,.072),.25*fit.headSize,.25*fit.headSize,.25*fit.headSize*(cat?1.15:1))
 let center,axis,toolQ,archery
 equipment.bow.root.visible=arch&&equipment.gear.visible
 if(arch){
  archery=archerPose(st,action,u,t,fit,hPos,torso(j('upperarm01.L')))
  axis=archery.up;center=archery.hand
 }
 const aim=path=>{
  const [x,y,z,yaw,elev,roll]=path
  const pt=V(x*F+.009*shift,base.y+(y-.998)*F-duck*.69+.007*breath-(cat?.041:0),z*F+step*F*.8+(cat?.076:0))
  return [pt,yaw,elev,roll]
 }
 const [defPos,syaw,spitch,sroll]=aim(anim.shield),defQ=rot(spitch,syaw,sroll)
 const defAxis=Y.clone().applyQuaternion(defQ)
 if(sw||sc){
  const [p,yaw,angle,roll]=aim(anim.tool),elev=angle+.015*breath
  center=p
  axis=V(Math.sin(yaw)*Math.cos(elev),Math.sin(elev),Math.cos(yaw)*Math.cos(elev))
  // Smooth local basis through a thrust pointing straight into the camera.
  toolQ=rot(Math.PI/2-elev,yaw,0).multiply(rot(0,roll,0))
 }
 const rightTurn=toolQ?.clone().multiply(rot(0,anim.roll??wristAngle(sc,action,u)))
 function solveGrip(s,a,upper,lower){
   let e,w,palmQ,handle=arch?(s<0?archery.fingers:archery.hand):off&&s>0?defPos.clone():center.clone().addScaledVector(axis,sc?s*.225:0)
   const up=off&&s>0?defAxis:axis
   let pole=V(s*.548,-.63,-.84).applyQuaternion(cq)
   if(arch)pole=s<0?V(-1,-.85+archery.phase.raise*1.18,-.809):V(.72,-.67,-.41)
   e=hinge(a,handle,upper,lower+.084,pole.clone())
   for(let i=0;i<4;i++){
    let forward=diff(handle,e).normalize()
    let projected=forward.clone().projectOnPlane(up).normalize()
    if(arch&&s<0)projected=Z.clone().lerp(projected,.61)
    if(off&&s>0)projected.lerp(Z.clone().applyQuaternion(defQ),.39)
    palmQ=s<0&&!arch?rightTurn:frame(up,projected)
    w=move(V(s*.013,0,-.076*F),palmQ,handle)
    e=hinge(a,w,upper,lower,pole.clone())
   }
   return {handle,e,w,palmQ}
 }
 // Project into the common reachable volume without changing grip spacing.
 if(center){
  for(let k=0;k<7;k++){
   for(let sign of (sc||off||arch?[-1,1]:[-1])){
    const side=sign<0?'.R':'.L',sh=j('upperarm01'+side),lc=j('lowerarm01'+side),a=torso(sh)
    const upper=sh.distanceTo(lc),lower=lc.distanceTo(j('wrist'+side))
    const {w}=solveGrip(sign,a,upper,lower),reach=diff(w,a),over=reach.length()-(upper+lower)*.961
    if(over>.00001){
      const correction=reach.normalize().multiplyScalar(-over)
      if(arch){
       archery.fingers.add(correction);archery.hand.add(correction);archery.seat.add(correction)
      }else (off&&sign===1?defPos:center).add(correction)
    }
   }
  }
  if(arch)equipment.bow.update(archery)
  else {
  at(find(sc?'W2':'W1'),toolQ,center,V(),.25)
  if(off)at(equipment.shield,defQ,defPos)
  trail.tip=center.clone().addScaledVector(axis,sc?.878:.826)
  trail.base=center.clone().addScaledVector(axis,sc?.408:.168)
  }
 }
 const grips=[]
 for(let s of [-1,1]){
  const side=s<0?'.R':'.L',p=k=>j(k+side)
  const H=p('upperleg01'),K=p('lowerleg01'),A=p('foot'),hipJ=hipRest(H)
  const [stepZ,lift,sideShift]=anim.foot(s),angle=s*.208+coil*.06+(s>0?.91:-.51)*sideShift
  const pad=V(((s<0?-.165:.152)*fit.stance+sideShift)*F,.001+lift*F,s*.09-.022+stepZ*F)
  let ankle=pad.clone().add(V(0,cat?.198*F:A.y+(st.boots?.018:0),cat?-.078*F:0))
  const thighLength=H.distanceTo(K),calfLength=K.distanceTo(A)*fit.lowerLeg
  const len=hipJ.distanceTo(ankle)
  if(len>thighLength+calfLength-.005){
   const d=ankle.clone().sub(hipJ);ankle.y=hipJ.y-Math.sqrt(Math.max(.001,(thighLength+calfLength-.005)**2-d.x*d.x-d.z*d.z))
  }
  const knee=hinge(hipJ,ankle,thighLength,calfLength,V(s*(cat?.34:.205)+coil*.085,0,1))
  const thighQ=align(diff(K,H),diff(knee,hipJ)),lowerQ=align(diff(A,K),diff(ankle,knee))
  atBone('thigh'+side,H,hipJ,thighQ)
  at(bones['calf'+side],lowerQ,knee,K,1,fit.lowerLeg,1)
  atBone('foot'+side,A,ankle,rot(0,angle))
  const boot=find('L1_Greave_'+s)
  at(boot.userData.base,rot(cat?.197:0,angle),pad.clone().add(V(0,cat?.039*F:0,cat?-.018:0)),V(0,.0055,0),F*fit.boot,F,F*fit.boot)
  const bend=boot.userData.hock
  if(cat)at(bend,rot(.076,angle),ankle.clone().lerp(pad.clone().lerp(knee,.415),.364),V(0,.215,.008),F*1.042,F,F*1.052)
  else {bend.position.copy(boot.userData.base.position);bend.quaternion.copy(boot.userData.base.quaternion);bend.scale.copy(boot.userData.base.scale)}
  at(boot.userData.cap,rot(.032,angle),knee,V(0,.5,.004),F)
  if(cat)actor.species.legs[s<0?0:1](pad,ankle,knee,angle,F,st.boots,st.pants)
  feet.push({pad,knee,ankle,angle})
  const sleeve=find('A1_Sleeve'+s)
  let shoulder=p('upperarm01'),el=p('lowerarm01'),wr=p('wrist')
  let upper=el.distanceTo(shoulder),lower=el.distanceTo(wr)
  const armed=arch||sc||sw&&(s<0||off)
  let a=torso(shoulder),e,w,handQ,handle,palmQ
  if(armed){
   ;({handle,e,w,palmQ}=solveGrip(s,a,upper,lower))
   grips.push(handle)
   let glove=find(s<0?'G1':'G2')
   at(glove,palmQ,handle,V(),s<0?.245*F:-.245*F,.245*F,.245*F)
   let from=palm(diff(p('finger3-1'),wr),diff(p('finger2-1'),p('finger5-1')))
   handQ=palmQ.clone().multiply(from.invert())
  }else{
   let open=st.shoulder?.117:.082
   const ready=sw?.454*wind+.546*(anim.guard||0):wind
   let free=V(s*(open+.011*shift)+.016,-(upper+lower-.048),.095+.016*breath)
   free.lerp(V(s*.014,-.088,.382),ready)
   if(st.weapon===2&&anim.punch){
    const punch=s<0?Math.max(anim.punch[0],anim.punch[2]):anim.punch[1]
    free.lerp(V(-s*.146,.023,upper+lower-.013),punch)
   }
   if(sw&&s===1)free.x+=(wind-(anim.guard||0))*.055
   if(free.length()>(upper+lower)*.978)free.setLength((upper+lower)*.978)
   w=move(free,cq,a)
   e=hinge(a,w,upper,lower,V(.29*s,-.23,-1).applyQuaternion(cq))
   let dir=diff(w,e).normalize().lerp(V(-s*.067,-1,.135),.52*(1-ready))
   const rest=palm(diff(p('finger3-1'),wr),diff(p('finger2-1'),p('finger5-1')))
   palmQ=palm(dir,V(.26*s,.81*ready,1-ready))
   handQ=palmQ.clone().multiply(rest.invert())
  }
  at(sleeve,align(Y,diff(e,a)),a,V(),.233*F,a.distanceTo(e)/1.21,.231*F)
  let uq=align(diff(el,shoulder),diff(e,a)),fq=align(diff(wr,el),diff(w,e))
  atBone('arm'+side,shoulder,a,uq);atBone('fore'+side,el,e,fq);atBone('hand'+side,wr,w,handQ)
  for(let i=1;i<=5;i++){
   let joint,desired
   for(let k=1;k<4;k++){
    const key='finger'+i+'-'+k+side,origin=j(key),bone=diff(j(key,1),origin)
    if(k===1){
     joint=move(diff(origin,wr),handQ,w)
     if(armed&&i>1)joint=move(V(s*.025,(3.48-i)*.020,.012),palmQ,handle)
    }
    if(armed){
     const targets=i>1?[[s*.006,0,.033],[-s*.026,0,.014],[-s*.021,0,-.018]]:[[0,.045,-.024],[-s*.03,.032,-.016],[-s*.033,.004,.002]]
     let target=V(...targets[k-1]);if(i>1)target.y=(3.48-i)*.020
     if(arch&&s<0&&i>1){
      let opening=archery.phase.recoil
      target.z+=opening*.031*k;target.x+=opening*s*.024
     }
     desired=move(target,palmQ,handle)
    }else{
     const bend=(.32+.095*(i-2)+.05*Math.sin(t*1.36))+(!sw?.63*wind:0)
     let d=i===1?V(-s*.51,.34,.61):V(-s*Math.sin(bend*(k-.43)),(3.45-i)*.065,Math.cos(bend*(k-.43)))
     desired=joint.clone().add(d.applyQuaternion(palmQ).setLength(bone.length()))
    }
    const q=align(bone.clone().applyQuaternion(handQ),diff(desired,joint)).multiply(handQ)
    atBone(key,origin,joint,q);joint=desired
   }
  }
  const origEl=V(s*.332,1.1725,.0075),origH=s<0?V(-.409,1.0275,.349):V(.357,.82825,.114)
  const old=diff(origH,origEl)
  const br=find('A2_Armour'+s)
  if(!br.userData.adapted){
   br.traverse(o=>{if(!o.isMesh)return
    o.geometry=o.geometry.clone();o.geometry.translate(...scaled(origEl,-4).toArray());o.geometry.applyQuaternion(align(old,Y))
   });br.userData.adapted=true
  }
  const axisFore=diff(w,e).normalize(),latch=equipment.cuffs[s<0?0:1]
  latch.visible=equipment.gear.visible&&(st.gloves||st.arms)
  const qFore=align(Y,axisFore)
  const qCuff=align(Y,armed?diff(handle,w).normalize():Z.clone().applyQuaternion(palmQ))
  at(latch,qFore.clone().slerp(qCuff,.46),w,V(),F*(st.gloves?1.05:.97),F,F*(st.gloves?1.05:.97))
  const sleeveEnd=s<0?.34816:.33046
  at(br,qFore,e,V(),.211*F,(e.distanceTo(w)-.006*F)/sleeveEnd*.25,.211*F)
  const pivot=torso(V(s*.226*width,ref(1.473).y,.002))
  const mantle=cq.clone().slerp(align(V(0,-1,0),diff(e,a)),.32)
  for(let id of ['K3_Mantle_','M05_Mantle_'])at(find(id+s),mantle,pivot,V(s*.904,5.892,0),.25*width,F*.25,depth*.25)
 }
 equipment.items.apply(st,fit,actor)
 return {fabric:{lag,wind,pulse},head:hPos,archery,center,grips,feet,trail,sh:off?defPos:null,hand:j('wrist.R').clone().applyQuaternion(bones['hand.R'].quaternion).add(bones['hand.R'].position)}
}
