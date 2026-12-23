import * as T from 'three'
const {smoothstep,lerp}=T.MathUtils
// All body, garment and attachment dimensions come from this profile. Units are metres.
export function profile(sex,race){
 const F=sex?.91:1,cat=race===1
 return {F,cat,width:(sex?.86:.986)*(cat?1.132:1),depth:(sex?.94:.995)*(cat?1.085:1),pelvis:(sex?.98:1)*(cat?1.035:1),headSize:cat?(sex?1.055:1.116):.976,arm:cat?1.116:1,boot:cat?1.17:1,stance:cat?1.21:1,lowerLeg:cat?.835:1}
}
function ellipse(female,y){
 const t=smoothstep(y,-.058,.156)
 return {rx:lerp(.199,female?.137:.146,t),rz:lerp(.142,.104,t),cz:lerp(female?-.012:.002,female?.014:.024,t)}
}
function weights(geo,i,waist,mid){
 geo.attributes.skinIndex.setXYZW(i,mid.hips,mid.chest,0,0)
 let q=smoothstep(waist,.073,.27)
 geo.attributes.skinWeight.setXYZW(i,1-q,q,0,0)
}
export function seam(g,k,sex,y0,mid){
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i),y=p.getY(i)-y0
  if(k!=='shirt'&&z<-.048&&y<.02){z-=.017*Math.exp(-(x*x/.0012+(y+.062)**2/.005));p.setZ(i,z)}
  if(y<-.17||y>.235||Math.abs(x)>.238)continue
  const shirt=k==='shirt'
  const amount=shirt?1-smoothstep(y,.146,.234):smoothstep(y,-.114,.048)
  if(!amount)continue
  if(!shirt)y=Math.min(.112,y)
  const {rx,rz,cz}=ellipse(sex,y)
  const r=Math.hypot(x/rx,(z-cz)/rz)
  if(r<.19)continue
  const tuck=shirt?lerp(.925,1,smoothstep(y,.065,.134)):lerp(.987,1.015,smoothstep(y,.016,.095))
  const f=lerp(1,tuck/r,amount)
  p.setXYZ(i,x*f,y0+y,cz+(z-cz)*f)
  if(y>.025&&y<.163)weights(g,i,y,mid)
 }
 g.computeVertexNormals()
}
export function waistband(root,skeleton,sex,y0,mid){
 // A continuous turned seam overlaps the two garment meshes, including their open upper edges.
 const p=[],uv=[],ind=[],col=[]
 const ring=[[.043,.956],[.048,1.032],[.052,1.044],[.057,1.038],[.06,1.046],[.064,1.034],[.094,1.043],[.1,1.055],[.104,1.05],[.115,1.056],[.122,1.032],[.126,.946],[.114,.865],[.086,.831]]
 const n=84
 ring.forEach(([y,r],j)=>{
  for(let i=0;i<=n;i++){
   const a=i*2*Math.PI/n,{rx,rz,cz}=ellipse(sex,y),idx=j*(n+1)+i
   p.push(Math.sin(a)*rx*r,y+y0,Math.cos(a)*rz*r+cz);uv.push(i/n,y)
   const c=new T.Color(j===4||j===7?0x83593c:0x382c25);col.push(c.r,c.g,c.b)
   if(j&&i)ind.push(idx-n-2,idx-n-1,idx,idx-n-2,idx,idx-1)
  }
 })
 const g=new T.BufferGeometry();g.setIndex(ind);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(4*p.length/3),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(new Float32Array(4*p.length/3),4))
 for(let i=0;i<p.length/3;i++)weights(g,i,p[i*3+1]-y0,mid)
 g.computeVertexNormals()
 const belt=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide}))
 belt.frustumCulled=false;belt.castShadow=belt.receiveShadow=true
 root.add(belt);belt.bind(skeleton,new T.Matrix4());return belt
}
export function linedBoot(parent,skeleton){
 // Close the open space between the plated front and the straps behind the knee.
 const rows=[[.123,.048],[.168,.051],[.215,.052],[.251,.054],[.28,.057],[.32,.069],[.36,.074],[.403,.072],[.426,.071],[.451,.069],[.49,.064],[.518,.068],[.533,.071],[.544,.068],[.546,.049],[.531,.046]]
 const g=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),30)
 const p=g.attributes.position,ids=new Uint16Array(4*p.count),wt=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
  let y=p.getY(i)
  p.setZ(i,p.getZ(i)*1.043-.006)
  const k=smoothstep(y,.103,.467)
  bootSkin(y,ids,wt,i*4)
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(ids,4));g.setAttribute('skinWeight',new T.BufferAttribute(wt,4))
 const m=new T.MeshStandardMaterial({color:0x352722,roughness:.684,side:T.DoubleSide})
 m.name='Greave lining'
 const o=new T.SkinnedMesh(g,m);o.frustumCulled=false;o.castShadow=o.receiveShadow=true
 parent.add(o);o.bind(skeleton,new T.Matrix4())
}
// A shared three-joint greave skeleton follows foot, hock and knee on every boot.
export function bootSkin(y,ids,weights,i){
 const a=T.MathUtils.smoothstep(y,.055,.153),b=T.MathUtils.smoothstep(y,.158,.227)
 weights[i]=1-a;weights[i+1]=a*(1-b);weights[i+2]=b
 ids[i+1]=1;ids[i+2]=2
}
export function cuff(root){
 const o=new T.Group();root.add(o)
 const leather=new T.MeshStandardMaterial({color:0x382623,roughness:.72}),wire=new T.MeshStandardMaterial({color:0xaf773a,roughness:.45,metalness:.74})
 const rows=[[.022,-.039],[.033,-.031],[.038,-.022],[.039,-.012],[.041,.002],[.041,.019],[.039,.027],[.039,.025],[.032,.036],[.021,.041],[0,.042]]
 let a=new T.Mesh(new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),32),leather);o.add(a)
 for(let y of [-.016,.006,.017]){
  let b=new T.Mesh(new T.TorusGeometry(y<0?.0394:.041,.0019,6,30),wire);b.rotation.x=1.5708;b.position.y=y;o.add(b)
 }
 for(const c of o.children)c.castShadow=c.receiveShadow=true
 return o
}

// The coordinates here are in the boot's bind space, spindle +Y, toe +Z.
// The entire shaft is a single rigid segment. Only the short leather gussets
// at the ankle and (on digitigrade feet) the hock blend adjacent segments.
export function placeGreave(boot,pad,ankle,knee,yaw,fit,pitch=0){
 const {base,hock,cap}=boot.userData,{cat,F}=fit
 const toe=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw))
 const rise=new T.Vector3(0,1,0)
 function segment(bone,low,high,lo,hi,radial){
  const up=high.clone().sub(low),height=up.length()
  up.normalize()
  const lateral=new T.Vector3().crossVectors(up,toe).normalize()
  const front=new T.Vector3().crossVectors(lateral,up)
  bone.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(lateral,up,front))
  bone.scale.set(radial,height/(hi-lo),radial)
  bone.position.copy(low).addScaledVector(up,-lo*bone.scale.y).addScaledVector(front,-.004*radial)
 }
 base.quaternion.setFromEuler(new T.Euler(pitch,yaw,0,"YXZ"))
 base.scale.set(F*fit.boot,F,F*fit.boot)
 base.position.copy(pad).sub(new T.Vector3(0,.0055*F,.004*base.scale.z).applyQuaternion(base.quaternion))
 const atHock=cat?.189:.100
 segment(cap,ankle,knee,atHock,.5,F*(cat?1.075:1))
 if(cat)segment(hock,pad.clone().addScaledVector(rise,.087*F),ankle,.092,atHock,F*1.101)
 else {
  hock.position.copy(cap.position);hock.quaternion.copy(cap.quaternion);hock.scale.copy(cap.scale)
 }
}
