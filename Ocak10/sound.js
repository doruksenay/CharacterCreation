// Reproducible mono synthesis shared by the browser and the offline render.
export const rate=48000
export function pulse(e,air=false){
 const samples=new Float32Array(Math.floor(rate*(air?.142:.531)))
 let seed=(23+e.j)*187,low=0,prev=0,wind=0
 const hard=e.kind!=='fist',pitch=e.kind==='shield'?109:e.kind==='hook'?128:161
 const chop=e.kind==='hook'&&e.dir[1]<-.48
 const amp=Math.min(1,Math.sqrt(e.J/29))
 const tau=2*Math.PI
 for(let i=0;i<samples.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const n=seed/2147483648-1,t=i/rate
  low+=.17*(n-low)
  wind+=.03*(low-wind)
  if(air){
   const x=t/.142
   samples[i]=(chop?.83:.57)*amp*(low-wind)*Math.sin(Math.PI*x)**1.7*x
   continue
  }
  const pop=(n-prev)*.232*Math.exp(-t*168)+low*Math.exp(-t*32)
  const thud=.61*Math.sin(tau*(61*t+1.6*(1-Math.exp(-t*50))))*Math.exp(-15*t)
  const ring=hard?.1*(Math.sin(tau*pitch*7.1*t)+.54*Math.sin(tau*pitch*11.3*t))*Math.exp(-t*13):0
  const body=chop?.33*Math.sin(tau*49*t)*Math.exp(-10*t):0
  const tail=Math.sin(tau*pitch*t)*Math.exp(-29*t)*.24
  const weight=e.heavy?.38*Math.sin(tau*(39*t+.58*(1-Math.exp(-26*t))))*Math.exp(-8*t)+
    .65*(low-wind)*Math.exp(-7*t)+.094*Math.sin(tau*439*t)*Math.exp(-10*t):0
  samples[i]=.89*Math.tanh(1.2*amp*(pop+thud+tail+ring+body+weight))*Math.min(1,t*1900)
  prev=n
 }
 return samples
}
export function stepSound(){
 const samples=new Float32Array(Math.floor(rate*.208))
 let n=0
 for(let i=0;i<samples.length;i++){
  const t=i/rate
  n+=.23*(Math.sin(i*i*233.51)-n)
  samples[i]=Math.min(1,t*461)*(.61*n+.14*Math.sin(355*t))*Math.exp(-t*21)
 }
 return samples
}
export function sound(){
 let ctx,on=true,key='',prior=0
 function wake(){
  if(!on||!window.AudioContext)return
  ctx??=new AudioContext()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function play(e,air,step=false){
  const pcm=step?stepSound():pulse(e,air)
  const clip=ctx.createBuffer(1,pcm.length,rate),src=ctx.createBufferSource()
  clip.copyToChannel(pcm,0);src.buffer=clip;src.connect(ctx.destination);src.start()
 }
 function sync(clock,paused){
  const t=clock.t
  if(key===clock.key&&t>prior&&t-prior<.15&&ctx?.state==='running'&&!paused&&on){
   for(const e of clock.row){
    if(e.heavy)for(let f of [-.117,.218,.384])if(prior<e.at+f&&t>=e.at+f)play(e,false,true)
    if(prior<e.at&&t>=e.at)play(e,false)
    else if(prior<e.at-.142&&t>=e.at-.142)play(e,true)
   }
  }
  prior=t;key=clock.key
 }
 return {sync,wake,toggle(){on=!on;wake();return on}}
}
