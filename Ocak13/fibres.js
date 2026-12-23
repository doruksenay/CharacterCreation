// Hair follows the local surface even when the shoulder or jaw is rotated.
// Tangents control the broad sheen. Vertex normals describe the underlying
// volume rather than the (arbitrary) plane of an individual tapered ribbon.
import * as T from 'three'
const unit=(x,y,z)=>new T.Vector3(x,y,z)
const smooth=T.MathUtils.smoothstep
function randomFor(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
}
function strands(name){
 const pos=[],normal=[],tint=[],axis=[],faces=[],trimmed=[],distant=[]
 function add(root,n,t,colour,len,radius,rise,bend,curl,phase,steps=5,crop=0){
  const d=t.clone().normalize(),b=unit().crossVectors(n,d).normalize()
  const start=pos.length/3
  // At field distance retain every root, middle and tip. No random
  // thinning between frames, so density stays stable through the arc.
  if(name!=='Ash pelt'&&name!=='Brows'){
   const mid=start+2*Math.round(steps*.5),tip=start+steps*2
   distant.push(start,start+1,mid,mid,start+1,mid+1,mid,mid+1,tip)
  }
  const f=unit(),m=unit(),q=unit(),w=unit()
  const arc=Math.PI
  for(let j=0;j<=steps;j++){
   const u=j/steps,u2=u*u
   const a=arc*u,noise=phase+u*6.1
   m.copy(root).addScaledVector(d,u*len)
    .addScaledVector(n,-radius*.31+(2*u-u2)*rise+Math.sin(a)*len*.074)
    .addScaledVector(b,u2*bend+Math.sin(noise)*curl*u)
   f.copy(d).multiplyScalar(len).addScaledVector(n,(2-2*u)*rise+arc*Math.cos(a)*len*.074)
    .addScaledVector(b,2*u*bend+curl*(Math.sin(noise)+6.1*u*Math.cos(noise))).normalize()
   w.crossVectors(n,f).normalize().applyAxisAngle(f,.37*Math.sin(phase+u))
   const shade=(.29+.71*smooth(u,0,.72))*(1+.092*u)
   for(const side of [-1,1]){
    q.copy(m).addScaledVector(w,side*radius*(1-u2)*(.24+.82*Math.sin(a*.81)))
    pos.push(q.x,q.y,q.z)
    if(crop){
     // A true cropped cut on the same follicles. Shorter at the temples.
     q.sub(root).multiplyScalar(crop).add(root).addScaledVector(n,.023*u)
     trimmed.push(q.x,q.y,q.z)
    }
    q.copy(n).addScaledVector(b,.112*side).addScaledVector(d,Math.sin(a)*.33).normalize()
    normal.push(q.x,q.y,q.z)
    tint.push(colour.r*shade,colour.g*shade,colour.b*shade)
    axis.push(f.x,f.y,f.z)
   }
   const i=start+j*2
   if(j){faces.push(i-2,i-1,i);if(j<steps)faces.push(i-1,i+1,i)}
  }
 }
 function done(parent){
  const g=new T.BufferGeometry()
  for(const [key,arr] of [['position',pos],['normal',normal],['color',tint],['flow',axis]])
   g.setAttribute(key,new T.Float32BufferAttribute(arr,3))
  g.setIndex(faces.concat(distant))
  g.setDrawRange(0,faces.length)
  if(trimmed.length)g.morphAttributes.position=[new T.Float32BufferAttribute(trimmed,3)]
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91,side:T.DoubleSide,envMapIntensity:.33})
  mat.name='Keratin'
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec3 flow; varying vec3 fiberT;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nfiberT=normalize(normalMatrix*flow);')
   s.fragmentShader='varying vec3 fiberT;\n'+s.fragmentShader
    .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
    .replace('#include <opaque_fragment>',`
     vec3 line=normalize(fiberT);
     vec3 eye=normalize(vViewPosition);
     vec3 dr=normalize(vec3(-.35,.74,.58)+eye);
     float h=dot(line,dr)+.13;
     float shine=exp(-h*h*14.)*(.17+.83*max(0.,normal.y));
     vec3 diffuse=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
     // Keep grazing fibres within the same exposure range as their roots.
     vec3 cap=diffuseColor.rgb*2.36;
     outgoingLight=diffuseColor.rgb*(.46+shine*.44)+min(diffuse*.7,cap)
       +vec3(.026,.023,.021)*shine*smoothstep(.003,.043,diffuseColor.r);
     #include <opaque_fragment>`)
  }
  const mesh=new T.Mesh(g,mat)
  mesh.name=name; mesh.receiveShadow=true;mesh.castShadow=false
  if(distant.length){
   const full=faces.length,low=distant.length,origin=unit(),cameraPos=unit()
   mesh.onBeforeRender=(renderer,scene,camera)=>{
    origin.setFromMatrixPosition(mesh.matrixWorld)
    cameraPos.setFromMatrixPosition(camera.matrixWorld)
    const far=origin.distanceToSquared(cameraPos)>6.25
    g.setDrawRange(far?full:0,far?low:full)
   }
  }
  parent.add(mesh)
  return mesh
 }
 return {add,done}
}
// Uniform, repeatable barycentric roots on the three-dimensional surface.
function scatterSurface(g,density,rng,plant){
 const p=g.attributes.position,n=g.attributes.normal,I=g.index?.array
 const A=unit(),B=unit(),C=unit(),a=unit(),b=unit(),c=unit(),P=unit(),N=unit()
 for(let i=0;i<(I?I.length:p.count);i+=3){
  const l=I?I[i]:i,m=I?I[i+1]:i+1,h=I?I[i+2]:i+2
  A.fromBufferAttribute(p,l);B.fromBufferAttribute(p,m).sub(A);C.fromBufferAttribute(p,h).sub(A)
  const count=Math.floor(.5*density*N.crossVectors(B,C).length()+rng())
  if(!count)continue
  a.fromBufferAttribute(n,l);b.fromBufferAttribute(n,m).sub(a);c.fromBufferAttribute(n,h).sub(a)
  for(let j=0;j<count;j++){
   let u=rng(),v=rng()
   if(u+v>1){u=1-u;v=1-v}
   P.copy(A).addScaledVector(B,u).addScaledVector(C,v)
   N.copy(a).addScaledVector(b,u).addScaledVector(c,v).normalize()
   plant(P,N)
  }
 }
}
export function dressPelt(kit){
 const old=kit.find('K5')
 old.clear()
 // The old collar stayed in chest space as the plates pivoted. Each pelt
 // is now clipped to the back and crown of its own moving steel shell.
 for(const sign of [-1,1]){
  const mount=kit.find('K3_Mantle_'+sign),rng=randomFor(117+sign)
  const prev=mount.getObjectByName('Ash pelt')
  if(prev){prev.removeFromParent();prev.geometry.dispose();prev.material.dispose()}
  let source
  mount.traverse(o=>{if(o.isMesh&&o.material.name==='Ash steel')source=o.geometry})
  const pile=strands('Ash pelt')
  scatterSurface(source,2020,rng,(p,n)=>{
   const {x,y,z}=p,X=Math.abs(x)
   if(y<6.064||n.y<-.28||X<.698||z>.22+.22*(X-1.1)+.05*Math.sin(19*x))return
   const lock=Math.sin(25*x+6*y+5*z)+.37*Math.sin(66*x-5*z)
   const shape=smooth(X,.66,.99)*smooth(.36-z,0,.39)
   const d=unit(sign*(.59+.18*lock),-.52+.08*rng(),-.97+.18*rng()).projectOnPlane(n).normalize()
   const c=new T.Color(0x443733).lerp(new T.Color(0xa28b72),rng()**5*.362).multiplyScalar((.42+.45*rng())*(.91+.18*lock))
   const len=(.13+.186*shape)*(.59+.47*rng()+.13*lock)
   pile.add(p,n,d,c,len,.0026+.004*rng(),.023+.031*shape,.034*lock,.009,rng()*6.28,4)
  })
  pile.done(mount)
 }
}
// Coordinates below use the adapted head scan, before its transform to metres.
// A common coverage field allows the skin underneath fine hairs to carry
// colour at play distance, where the individual strands become subpixel.
function coverage(p){
 const {x,y,z}=p,X=Math.abs(x)
 const S=smooth
 const temple=.12+1.98*S(z,-1.61,-.14)-.55*S(z,.31,.73)
  +.83*S(z,.73,1.25)+.56*S(z,1.26,1.81)
 const hairline=temple+.065*Math.sin(4*x+.3)*S(z,1,1.62)-.13*Math.exp(-7*x*x)+.028*Math.sin(17*x+3*z)
 const scalp=S(y-hairline,-.138,.132)*(1-S(X,1.584,1.681))
 const moustache=S(y+.20*X,.52,.628)*(1-S(y+.26*X,.728,.842))*(1-S(X,.591,.726))*S(z,1.68,1.92)
  *(.71+.29*S(X,.002,.126))
 const upper=.41+.64*S(X,.495,1.49)+.15*S(X,1.1,1.48)+.016*Math.cos(13*X)
 const fringe=1-S(y-upper,-.245,.225)
 const sides=S(X,1.12,1.47)*S(z,.537,.718)*(1-S(z,.95,1.26))*(1-S(y,1.69,2.09))
 const under=.228-.075*S(X,.148,.36)+.399*S(X,.32,.589)
 const mouth=Math.max(1-S(y-under,-.15,.121),S(X,.473,.685))
 const jaw=(1-S(X,1.393,1.494))*S(y+.234*X,-.793,-.593)*S(z+.38*X,.824,1.184)
 const chin=Math.max(sides,fringe*mouth*jaw)
 return [scalp,chin,moustache]
}
export function coiffure(root,geo){
 const rng=randomFor(1154),locks=strands('Swept hair'),whiskers=strands('Beard and moustache'),brows=strands('Brows')
 const p=geo.attributes.position,mask=[]
 for(let i=0;i<p.count;i++)mask.push(...coverage(unit().fromBufferAttribute(p,i)))
 geo.setAttribute('roots',new T.Float32BufferAttribute(mask,3))
 const S=smooth,sin=Math.sin,cos=Math.cos
 // Correlated strand lengths form locks. The side and nape taper into
 // short hair while the longer crown follows a swept, off-centre part.
 scatterSurface(geo,1790,rng,(P,N)=>{
  const {x,y,z}=P,X=Math.abs(x),side=Math.sign(x)
  const [hair,cheek,lip]=coverage(P)
  if(hair&&rng()<hair**.73*.474){
   const top=S(y,2.15,3.49),front=S(z,-.4,1.65),lift=S(y,2.33,3.08)*front
   const part=S(x,.79,1.01)
   const phase=x*15.3+6.1*z-3*y+1.43*sin(5*y+z*2.5)
   const wave=.6*sin(phase)+.29*sin(11*z+17*y)+.11*cos(phase*2)
   const fly=rng()<.022
   const amt=(.26+.74*hair)*(.76+.25*rng()+.157*wave)*(fly?1.21:1)
   const len=(.169+.58*top+.32*lift)*amt
   const sweep=-1.13+.254*sin(5*y+z)+1.77*part+.173*wave
   const d=unit(sweep*top+.062*wave,.25+front*.61-.78*(1-front),-1.26-.17*wave).projectOnPlane(N).normalize()
   if(d.lengthSq()<.5)return
   const color=new T.Color(0x392a22).lerp(new T.Color(0x72563e),rng()<.012?.64:.162*rng())
    .multiplyScalar((.39+.55*rng())*(1+.265*wave))
   const r=(.0031+.0050*rng())*(.42+.58*hair)*(fly?.44:1)
   locks.add(P,N,d,color,len,r,(.022+top*.122+.071*lift)*amt,(.147*wave+.17*top)*len,.013*len,6.28*rng(),top>.29?7:4,.23+.056*top)
  }
  if(z>1.58&&y>1.74&&y<2.18&&X>.235&&X<1.037){
   const brow=1.93+.141*(X-.603)-.12*((X-.61)/.36)**2
   if(Math.abs(y-brow)<.046+.033*rng()){
    const d=unit(side,.39-.95*S(X,.26,.82),.05).projectOnPlane(N).normalize()
    brows.add(P,N,d,new T.Color(0x452a1f).multiplyScalar(.38+rng()*.61),.071+.067*rng(),.0041,.018,-.015*side,.002,rng()*6,3)
   }
  }
  const lipHair=lip>cheek
  if(rng()>Math.max(lip,cheek)**.69||N.z<-.38||N.y>.74)return
  const a=lipHair?lip:cheek,chin=(1-S(X,.33,1.291))*(1-S(y,-.064,.41))
  const sideburn=S(y,.79,1.49)
  const cluster=.51*sin(27*x-6*y+12*z)+.21*cos(33*y+3*x)+.28*sin(61*x+13*y)
  const fly=rng()<.017,fluff=fly?1.19:1
  const amt=(.69+.33*rng()+.089*cluster)*fluff*(.084+.916*a)
  let d=lipHair?unit(side*(.201+S(X,0,.31)*.91),-.87-.41*X+.07*cluster,.27)
   :unit(-x*(.307-.184*chin)+.138*cluster,-1,.093+.12*cluster)
  d.normalize()
  const len=amt*(lipHair?.227:(.21+.127*chin-.068*sideburn))
  const pick=rng(),ash=pick<.019
  const col=new T.Color(0x49332a).lerp(new T.Color(0xa19079),ash?.49:rng()**3*.17)
   .multiplyScalar((.55+.69*rng())*(.92+.29*cluster))
  const r=(.0037+.0031*rng())*(fly||ash?.47:1)*(.31+.69*a)
  const rise=amt*(lipHair?.053:.085+.033*chin-.047*sideburn)
  whiskers.add(P,N,d,col,len,r,rise,(.202*cluster+.086*(rng()-.5))*len,(lipHair?.009:.027)*len,rng()*6.28,5)
 })
 brows.done(root)
 return [locks.done(root),whiskers.done(root)]
}
