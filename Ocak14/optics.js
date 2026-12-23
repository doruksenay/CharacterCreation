// Linear HDR capture, depth-weighted lens blur, contact shading, soft highlight bloom.
// All passes sample the real scene. No pre-rendered plates are composited over the models.
import * as T from 'three'
export function optics(renderer){
 const high=renderer.extensions.has('EXT_color_buffer_float')
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const film=new T.WebGLRenderTarget(1,1,{type:high?T.HalfFloatType:T.UnsignedByteType,depthTexture:depth,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true,samples:0})
 const screen=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const d=new T.Vector2(),view=new T.Vector2()
 const lens=new T.ShaderMaterial({
  depthWrite:false,depthTest:false,toneMapped:false,
  uniforms:{frame:{value:film.texture},depth:{value:depth},xy:{value:d},range:{value:view},focal:{value:1},strength:{value:1},fade:{value:1}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
  uniform sampler2D frame;
  uniform sampler2D depth;
  uniform float focal, strength,fade;
  uniform vec2 xy,range;
  varying vec2 q;
  float zAt(vec2 u){
   float n=range.x,f=range.y;return n*f/(f-texture2D(depth,u).r*(f-n));
  }
  float white(vec3 v){return dot(v,vec3(.2126,.7152,.0722));}
  float hash(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
  vec3 expose(vec3 x){
    x*=vec3(.997,.975,.96);
    x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
    x=pow(max(x,vec3(.0)),vec3(1.047,1.032,1.014));
    return mix(vec3(white(x)),x,1.081)+vec3(.0015,.0031,.005);
  }
  void main(){
   float z=zAt(q),rel=z/focal;
   float noise=hash(gl_FragCoord.xy);
   float coc=clamp(abs(1.-1./max(.011,rel))-.063,0.,1.);
   float radius=min(12.,coc*strength*25.)*min(1.,.00123/xy.y);
   vec2 travel=vec2(cos(6.283*noise),sin(6.283*noise));
   vec3 s=texture2D(frame,q).rgb;
   vec3 lens=s;float sum=1.,occ=0.;
   for(int k=0;k<14;k++){
    travel=mat2(-.73739,.67549,-.67549,-.73739)*travel;
    float f=(float(k)+.43)/14.;
    vec2 tap=xy*travel;
    float dz=(z-zAt(q+tap*(1.77+24.*f*f)))/z;
    float shadow=smoothstep(.002+.0019*f,.011+.02*f,dz)*(1.-smoothstep(.033,.15,dz));
    occ+=shadow;
    if(radius>.49){
     vec2 uv=q+tap*sqrt(f)*radius;
     float filterW=smoothstep(.49,.864,zAt(uv)/z);
     lens+=textureLod(frame,uv,clamp(log2(max(1.,radius*.264)),0.,1.87)).rgb*filterW;sum+=filterW;
    }
   }
   lens/=sum;
   float dark=1.-min(.61,occ*.071)*(1.-smoothstep(.51,2.4,white(lens)));
   vec3 c=lens*dark;
   vec3 glow=vec3(0.);
   for(int i=2;i<=6;i++){
    vec3 light=textureLod(frame,q,float(i)).rgb;
    glow+=light*smoothstep(.21,1.48,max(light.b,max(light.r,light.g)))*.066;
   }
   c+=glow;
   float vig=smoothstep(.23,.771,length(q-.5));
   c*=1.-.422*vig;
   c=expose(c*.651);
   vec3 srgb=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
   gl_FragColor=vec4((srgb+vec3(.011*(noise-.5)))*fade,1.);
  }`
 })
 const plate=new T.Mesh(new T.PlaneGeometry(2,2),lens)
 plate.frustumCulled=false;screen.add(plate)
 const tmp=new T.Vector3()
 return function capture(world,c,ctrl,idx,fast,focus){
  if(fast&&!window.__lens){renderer.render(world,c);return}
  renderer.getDrawingBufferSize(d)
  // Strand widths can be smaller than one output pixel. For portrait
  // inspection, integrate extra samples before exposure and bloom.
  // Cap the render target on dense displays and keep combat at native size.
  const portrait=idx===1&&!fast
  const scale=portrait?Math.max(1,Math.min(2,Math.sqrt(3350000/(d.x*d.y)))):1
  const w=Math.round(d.x*scale),h=Math.round(d.y*scale)
  if(film.width!==w||film.height!==h)film.setSize(w,h)
  d.set(1/d.x,1/d.y);view.set(c.near,c.far)
  tmp.copy(focus||ctrl.target);tmp.applyMatrix4(c.matrixWorldInverse)
  lens.uniforms.focal.value=Math.max(.16,-tmp.z)
  lens.uniforms.strength.value=[.524,.571,.572,.63,.195,.654,.677,.537,.212][idx]||.4
  renderer.setRenderTarget(film)
  renderer.render(world,c)
  renderer.setRenderTarget(null)
  renderer.render(screen,camera)
 }
}
