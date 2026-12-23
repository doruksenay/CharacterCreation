import {strict as assert} from 'node:assert'
import {impactClock,describe,retime,spring,impulse} from './dynamics.js'
import {timeOf} from './archery.js'
import {duration} from './score.js'
import tracks from './tracks.json' with {type:'json'}
import {pulse} from './sound.js'
let samples=0,hits=0,maxRate=0,peak=0
assert.equal(impulse(-.1,3),0)
assert.equal(impulse(0,3),0)
for(const [key,events] of Object.entries(tracks)){
 const [sex,race,weapon,act]=key.split('/').map(Number),s={sex,race,weapon,shield:weapon===1}
 const row=events.map(describe)
 const len=act===5?duration(weapon):timeOf(s,act)
 assert.equal(row.length,(act===1?3:act===4?2:5)-(act!==1&&weapon===2?1:0))
 for(const stop of [true,false]){
  let last=0
  const n=Math.ceil(len*480)
  for(let j=0;j<=n;j++){
   const t=len*j/n,x=retime(t,row,stop)
   assert(x>=last-1e-10&&x<=len)
   maxRate=Math.max(maxRate,(x-last)*n/len)
   last=x;samples++
  }
  assert.equal(last,len)
 }
 for(const e of row){
  hits++
  assert(e.vn>0&&e.vn<=e.speed+.00001)
  assert(e.at-.225>0&&e.at+.251<len)
  assert(Math.abs((e.at-retime(e.at-.000001,row))*1e6-e.gain)<.0001)
  const travel=(retime(e.at+e.hold*.9,row)-e.at)*e.speed
  assert(travel>0&&travel<=.03801)
  const before=impactClock(s,5,act,(e.at-.0001)/len)
  const actual=impactClock(s,5,act,(e.at+.0001)/len)
  assert.notEqual(before.event?.at,e.at)
  assert.equal(actual.event.at,e.at)
  assert(actual.body>0&&actual.head===0&&actual.arms===0)
  assert.equal(impactClock({...s,classic:true},5,act,e.at/len).event,null)
  assert.equal(impactClock(s,0,act,e.at/len).event,null)
  if(e.kind==='shield')assert.equal(impactClock({...s,shield:false},5,act,(e.at+.01)/len).event,null)
  assert(spring(.06,e.J)>0&&spring(.46,e.J)<0&&spring(-.01,e.J)===0)
  for(const item of pulse(e))peak=Math.max(peak,Math.abs(item))
 }
}
assert(maxRate<1.9&&peak<1)
console.log({samples,hits,maxRate,peak})
console.table(tracks['0/0/0/1'].map(describe).map(({at,speed,vn,J,hold})=>({at,speed,vn,J,hold})))
