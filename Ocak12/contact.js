// World-space rest volumes for this staged encounter. These are deliberately
// simple envelopes, not the triangles of a fully simulated opponent.
export const contactKey=(s,act)=>[s.sex,s.race,s.weapon,act].join('/')
export const opponentX=w=>w===2?.366:w===0?.792:.636
export function bodyVolumes(w){
 const x=opponentX(w)
 return [[x-.186,1.264,.08,.189],[x-.092,1.055,.055,.257],[x-.064,.816,.043,.227]]
}
