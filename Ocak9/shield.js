import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// The grip midpoint is the item origin. The face normal is +Z.
export function makeShield(){
 const root=new T.Group(),group=new Map()
 const V=(...a)=>new T.Vector3(...a),tau=Math.PI*2
 const dark='2c353c',iron='676862',steel='90908a',gilt='c69250',light='e3b873',rim='49301d',wood='533523',leather='39271d',enamel='1e4649',turquoise='139387'
 const point=(a,r,z)=>V(Math.sin(a)*r,Math.cos(a)*r,z)
 function add(g,name,p=V(),q=new T.Quaternion()){
  g.applyQuaternion(q);g.translate(...p.toArray());g.deleteAttribute('uv')
  if(!group.has(name))group.set(name,[])
  group.get(name).push(g.index?g.toNonIndexed():g)
 }
 const axis=(a,b)=>new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 const rod=(a,b,r,m,n=16)=>add(new T.CylinderGeometry(r,r,a.distanceTo(b),n),m,a.clone().lerp(b,.5),axis(a,b))
 const loop=(r,w,z,m)=>add(new T.TorusGeometry(r,w,8,88),m,V(0,0,z))
 const stud=(pos,r,m)=>add(new T.SphereGeometry(r,9,7),m,pos)
 // Revolved profiles follow a convex face over the planked back.
 function profile(m,pairs){
  const geo=new T.LatheGeometry(pairs.map(a=>new T.Vector2(...a)),96)
  geo.rotateX(Math.PI/2);add(geo,m)
 }
 function relief(m,pts,z,b=.002,d=.004){
  const shape=new T.Shape(pts.map(p=>new T.Vector2(p.x,p.y)))
  add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2}),m,V(0,0,z))
 }
 for(let j=-5;j<=5;j++){
  const pts=[],x0=j*.051
  for(let s of [-1,1])for(let i=-4;i<=4;i++){
   const x=x0+i*s*.00623;pts.push(V(x,s*Math.sqrt(Math.max(.0001,.287**2-x*x)),0))
  }
  relief(j%2?wood:leather,pts,.104,.00059,.018)
  for(let s of [-1,1])if(Math.abs(j)<5)stud(V(x0,.135*s,.102),.0057,iron)
 }
 profile(enamel,[[.002,.123],[.286,.123],[.286,.135],[.222,.146],[.13,.152],[.002,.161]])
 profile(dark,[[.271,.099],[.296,.099],[.301,.117],[.298,.14],[.291,.152],[.262,.152],[.255,.143],[.257,.11],[.271,.099]])
 profile(iron,[[.093,.152],[.125,.154],[.119,.165],[.093,.166]])
 for(let [r,w,z,c] of [[.296,.004,.138,iron],[.29,.003,.152,gilt],[.268,.002,.154,gilt],[.257,.004,.147,light],[.244,.0014,.145,gilt],[.126,.003,.157,gilt],[.104,.006,.166,light],[.092,.004,.171,rim],[.29,.004,.098,rim]])loop(r,w,z,c)
 for(let j=0;j<48;j++){
  const a=j*tau/48
  stud(point(a,.279,.151),.0066,j%3===0?light:steel)
  if(j%2===0)stud(point(a,.116,.164),.0033,gilt)
  if(j%6===0)continue
  relief(j%3===0?gilt:iron,[point(a-.048,.232),point(a,.206),point(a+.049,.232),point(a,.222)],.147,.00065,.001)
 }
 for(let j=0;j<8;j++){
  const a=j*tau/8,long=j%2===0,h=long?.257:.201
  const diamond=(w,start,stop)=>[point(a,start),point(a-w,.146),point(a,stop),point(a+w,.146)]
  relief(rim,diamond(.193,.079,h+.005),.155,.0032,.005)
  relief(gilt,diamond(.165,.085,h),.162,.0021,.003)
  relief(dark,diamond(.101,.108,h-.022),.168,.0012,.002)
  relief(light,[point(a,.117),point(a+.056,.145),point(a,h-.031)],.173,.0009,.002)
  for(let side of [-1,1]){
   const f=a+side*.215
   relief(iron,[point(f,.132),point(f+side*.116,.174),point(f+side*.094,.203),point(f+side*.053,.18)],.148,.001,.002)
  }
 }
 const dome=new T.SphereGeometry(.088,48,24);dome.scale(1,1,.69);add(dome,iron,V(0,0,.162))
 loop(.068,.0029,.201,gilt);loop(.044,.004,.216,rim)
 add(new T.OctahedronGeometry(.045).scale(1,1,.49),turquoise,V(0,0,.224))
 for(let s of [-1,1]){
  // A backed iron handgrip, held close to the shield. The palm faces
  // its recessed leather pad with clearance for the armoured knuckles.
  rod(V(-.205,s*.127,.096),V(.205,s*.127,.096),.012,dark)
  relief(rim,[V(-.078,s*.157),V(-.092,s*.114),V(0,s*.083),V(.092,s*.114),V(.078,s*.157)],.082,.003,.009)
  for(let x of [-.184,-.063,.063,.184])stud(V(x,s*.128,.08),.007,gilt)

  rod(V(0,s*.071,0),V(0,s*.121,.091),.016,iron)
  for(let x of [-1,1])rod(V(0,s*.071,.005),V(x*.041,s*.125,.085),.008,rim)
  rod(V(0,s*.063,0),V(0,s*.078,0),.023,gilt)
 }
 profile(leather,[[.001,.103],[.121,.103],[.126,.093],[.114,.077],[.03,.073],[.001,.075]])
 loop(.112,.003,.076,rim)
 loop(.254,.007,.099,rim)
 for(let i=0;i<28;i++)stud(point(i*tau/28,.254,.092),.004,iron)
 rod(V(0,-.07,0),V(0,.07,0),.018,leather)
 for(let y=-.071;y<=.071;y+=.013)rod(V(0,y,0),V(0,y+.005,0),.019,wood)
 for(const [c,list] of group){
  const metal=![wood,leather,turquoise].includes(c),m=new T.MeshStandardMaterial({color:parseInt(c,16),roughness:c===enamel?.44:metal?.325:.71,metalness:metal?.78:.08,side:T.DoubleSide})
  m.name=c===enamel?'Shield enamel':'Siper '+c
  const g=mergeGeometries(list),o=new T.Mesh(g,m)
  o.castShadow=o.receiveShadow=true;root.add(o)
 }
 return root
}
