// Propagate folds from the collar to the hem in rest space. Identical waves affect the brass
// border and the cast shadow. Pose and clock are the only inputs so scrubbing is reversible.
import * as T from 'three'
export function drape(cloak){
 const weather=new T.Vector4()
 const wave=`
 uniform vec4 gust;
 vec3 clothPoint(vec3 p){
  float d=1.-smoothstep(.04,5.67,p.y);
  float w=gust.x*3.21-4.6*d;
  float billow=.143*sin(w+.72*p.x)+.056*cos(2.47*w-p.x*2.1);
  float sweep=.096*sin(.794*w)+gust.y*(2.43+.481*d);
  float drag=.187*gust.z+.314*gust.w;
  float ripple=(.077+.084*gust.z)*sin(6.7*p.x+d*2.62+.834*w);
  p.z+=d*(billow-drag+ripple);
  p.x+=d*sweep;
  p.y+=d*(.16*abs(sweep)+.13*drag+.031*cos(4.72*p.x+w));
  return p;
 }
 `
 function patch(shader,lit){
  shader.uniforms.gust={value:weather}
  shader.vertexShader=wave+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed = clothPoint(position);')
  if(lit)shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vec3 b=clothPoint(position),t=normalize(cross(objectNormal,abs(objectNormal.x)<.88?vec3(1.,0.,0.):vec3(0.,1.,0.)));
   vec3 h=cross(objectNormal,t);
   vec3 du=clothPoint(position+t*.016)-b,dv=clothPoint(position+h*.016)-b;
   objectNormal=normalize(cross(du,dv));`)
 }
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 depth.onBeforeCompile=s=>patch(s,false)
 cloak.traverse(o=>{
  if(!o.isMesh)return
  const source=o.material,m=o.material=source.clone()
  m.onBeforeCompile=s=>{source.onBeforeCompile(s);patch(s,true)}
  m.customProgramCacheKey=()=>'cloth/'+source.customProgramCacheKey()
  o.customDepthMaterial=depth
 })
 return (t,m)=>weather.set(t,m.lag,m.wind,m.pulse)
}
