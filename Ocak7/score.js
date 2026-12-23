// Time in seconds. Overlaps retain both phases, including their tangents, for IK and footwork.
const sat=x=>Math.min(1,Math.max(0,x))
const S=(x,a,b)=>{x=sat((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)}
const span=(x,a,b,c,d)=>S(x,a,b)*(1-S(x,c,d))
export const duration=weapon=>weapon===3?7.01:6.56
const melee=[
 // in, out, action, start / end along that action
 [0,1.62,2,0,.827],[1.31,2.46,3,.091,.924],
 [2.12,4.08,4,.06,.963],[3.72,6.56,1,.035,1]
]
const shots=[[0,2.24,1,0,1],[2.24,3.72,3,0,1],[3.72,7.01,4,0,1]]
function clip(c,x){let [i,e,action,start,end]=c;return {action,u:start+(end-start)*sat((x-i)/(e-i))}}
export function score(weapon,progress){
 const bow=weapon===3,x=duration(weapon)*progress,clips=bow?shots:melee
 let i=0
 while(i+1<clips.length&&x>=clips[i][1])i++
 let next=clips[i+1],a=clip(clips[i],x),b=null,blend=0
 if(next&&x>next[0]){b=clip(next,x);blend=S(x,next[0],clips[i][1])}
 const current=blend>.5?b:a
 // Leave the attack line on the free foot, follow with the rear foot, drive back through the guard.
 const contact=bow?0:span(x,.01,.47,6.16,6.56)
 const evade=bow?0:span(x,1.36,1.918,2.16,2.916)
 const sidestep=bow?0:span(x,1.456,2.041,2.177,2.745)
 const pivot=bow?0:span(x,3.418,3.842,4.11,4.617)
 const finisher=bow?0:span(x,5.49,5.981,6.045,6.53)
 const name=bow?(x<2.24?'İlk atış':x<3.72?'Geri sıçrama':'Çift atış'):
 x<1.39?'Çifte blok':x<2.32?'Yana kaçış':x<3.17?'Gardı kır':x<3.91?'Tepeden kesiş':x<5.61?'Çapraz seri':'Bitiriş'
 return {x,a,b,blend,contact,evade,sidestep,pivot,finisher,name,...current}
}
// Goblin keys include separate wind-up, strike, follow-through and recovery. No position jumps between clips.
export function attackPose(t,hits){
 let w=0,s=0,f=0
 for(let h of hits){
  const k=t-h
  w=Math.max(w,span(k,-.457,-.198,-.184,-.015))
  s=Math.max(s,span(k,-.193,-.009,.028,.219))
  f=Math.max(f,span(k,.036,.191,.226,.454))
 }
 return [w*(1-s),s,f*(1-w)]
}
