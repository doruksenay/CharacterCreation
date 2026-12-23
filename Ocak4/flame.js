import * as T from 'three'
import {V,group} from './forge.js'
// Camera-oriented flame sheets are anchored along the blade centreline, including curved imports.
export function bladeFire(parent,grain){
 const n=21,root=group(parent),g=new T.BufferGeometry(),pos=[],uv=[],sizes=[],ids=[],life=[],wind=[]
 for(let i=0;i<n;i++){
  let a=i*4
  for(const [x,y] of [[-1,0],[1,0],[-1,1],[1,1]]){
   pos.push(0,0,0);wind.push(0,0,0);uv.push(x,y);sizes.push(i/n,Math.sin(i*271.43)*.5+.5)
  }
  ids.push(a,a+1,a+2,a+1,a+3,a+2)
 }
 const attr=(key,arr,s)=>{const a=new T.Float32BufferAttribute(arr,s);g.setAttribute(key,a);return a}
 const points=attr('position',pos,3),gust=attr('gust',wind,3)
 attr('corner',uv,2);attr('seed',sizes,2);g.setIndex(ids)
 const mat=new T.ShaderMaterial({
  uniforms:{clock:{value:0},map:{value:grain}},
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`
  uniform float clock;
  attribute vec3 gust; attribute vec2 corner, seed;
  varying vec2 v; varying vec2 index;
  void main(){
   v=corner;index=seed;
   float age=sin(clock*8.2+seed.x*42.)*.5+.5;
   float h=(.261+seed.y*.142+.116*age)*(.94+.14*seed.x);
   float f=corner.y-.155;
   vec3 drift=(modelViewMatrix*vec4(gust*f,0.)).xyz;
   vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
   vec4 p=modelViewMatrix*vec4(position,1.);
   p.xyz+=h*f*up+drift;
   p.z+=.044;
   p.x+=corner.x*(.117+age*.035)+(.185+.12*sin(11.*seed.x+clock*5.))*f;
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`
  uniform float clock;uniform sampler2D map;
  varying vec2 v; varying vec2 index;
  void main(){
   vec2 a=vec2(v.x*.0065,(v.y-.967*clock)*.013)+vec2(index.x*.256,index.y*.182);
   vec2 b=texture2D(map,a).rg-.5;
   float n=texture2D(map,a*2.41+b*.005).r-.5;
   float x=v.x+.828*b.y*(v.y+.07)+.173*n+.071*sin(clock*17.+v.y*18.);
   float y=v.y-.164;
   float heat=(1.-length(vec2(x*1.94,y*(y<0.?6.2:1.56))))+.629*b.x+.407*n;
   float clip=smoothstep(.0,.13,v.y)*(1.-smoothstep(.68,1.,v.y))*(1.-smoothstep(.7,1.,abs(v.x)));
   vec3 c=vec3(.98,.018,.001)*smoothstep(.15,.72,heat)+vec3(.9,.245,.009)*smoothstep(.649,1.07,heat);
   c+=vec3(.692,.558,.15)*smoothstep(.944,1.215,heat);
   gl_FragColor=vec4(c,clip*.927);
  }`})
 const flame=new T.Mesh(g,mat);flame.renderOrder=7;flame.frustumCulled=false;root.add(flame)
 const lamp=new T.PointLight(0xff3011,0,2.12,1.77);parent.add(lamp)
 const count=110,particles=new T.BufferGeometry(),px=new T.Float32BufferAttribute(new Float32Array(count*3),3)
 particles.setAttribute('position',px)
 const dots=new T.Points(particles,new T.PointsMaterial({color:0xff6428,transparent:true,blending:T.AdditiveBlending,depthWrite:false,size:.009,opacity:.92,toneMapped:false}))
 dots.frustumCulled=false;dots.renderOrder=7;root.add(dots)
 const haloMat=new T.SpriteMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xff1a00,opacity:.283,toneMapped:false})
 const s=64,a=new Uint8Array(s*s*4)
 for(let y=0;y<s;y++)for(let x=0;x<s;x++){
  let i=(x+s*y)*4;a[i]=a[i+1]=a[i+2]=255;a[i+3]=255*Math.pow(Math.max(0,1-Math.hypot(x-32,y-32)/32),2.6)
 }
 const halo=new T.DataTexture(a,s,s);halo.magFilter=T.LinearFilter;halo.needsUpdate=true;haloMat.map=halo
 const glows=Array.from({length:7},()=>{let o=new T.Sprite(haloMat);o.scale.setScalar(.551);root.add(o);o.renderOrder=8;return o})
 let past=null,last=-1
 function update(active,source,t,custom){
  root.visible=active
  if(!active){lamp.intensity=0;past=null;return}
  mat.uniforms.clock.value=t
  const loc=[],change=[]
  for(let i=0;i<n;i++){
   const k=i/(n-1)
   const p=custom?.[i]?.clone()||V(0,.199+k*.612,0)
   p.multiplyScalar(4).applyMatrix4(source.matrix)
   loc.push(p)
   const velocity=past&&t>last&&t-last<.173?past[i].clone().sub(p).multiplyScalar(.027/(t-last)).clampLength(0,.319):V()
   change.push(velocity)
   if(!(i%3))glows[i/3].position.copy(p)
   for(let j=i*4;j<4*i+4;j++){
    points.setXYZ(j,p.x,p.y,p.z);gust.setXYZ(j,velocity.x,velocity.y,velocity.z)
   }
  }
  for(let i=0;i<count;i++){
   const k=i%n,r=(i*.6173+t*(1.108+.263*Math.sin(i)))%1
   let p=loc[k].clone().addScaledVector(change[k],r*1.78)
   px.setXYZ(i,p.x+(Math.sin(i*94.2+3*r)*.142+.136)*r,p.y+.519*r*r,p.z+.124*r*Math.cos(18*i+r*8))
  }
  lamp.position.copy(loc[10]);lamp.intensity=.738+.117*Math.sin(19*t)+.066*Math.sin(24*t)
  points.needsUpdate=gust.needsUpdate=px.needsUpdate=true
  last=t;past=loc
 }
 return update
}
