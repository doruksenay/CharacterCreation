// Offline contact refinement. A small spatial hash keeps the 240 Hz segment
// queries local even for the high resolution face. The segment endpoints
// are expressed in the two successive local frames of the moving mesh.
import {Ray,Vector3,Triangle,Box3,Matrix3} from 'three'
const v=()=>new Vector3()
export function faceSweep(mesh){
 const g=mesh.geometry,indices=g.index.array,xyz=g.attributes.position
 const vertices=Array.from({length:xyz.count},(_,i)=>v().fromBufferAttribute(xyz,i))
 const cells=new Map(),bounds=new Box3().setFromPoints(vertices)
 const cell=x=>Math.floor(x/.012)
 function visit(box,callback){
  const a=box.min,b=box.max
  for(let x=cell(a.x);x<=cell(b.x);x++)
   for(let y=cell(a.y);y<=cell(b.y);y++)
    for(let z=cell(a.z);z<=cell(b.z);z++)callback((x*256+y)*256+z)
 }
 for(let i=0;i<indices.length;i+=3){
  const tri=new Triangle(vertices[indices[i]],vertices[indices[i+1]],vertices[indices[i+2]])
  visit(new Box3().setFromPoints([tri.a,tri.b,tri.c]),k=>{
    if(!cells.has(k))cells.set(k,[])
    cells.get(k).push(tri)
  })
 }
 const box=new Box3(),ray=new Ray(),hit=v()
 return (a,b)=>{
  box.setFromPoints([a,b])
  if(!box.intersectsBox(bounds))return
  const len=a.distanceTo(b)
  if(len<1e-9)return
  ray.origin.copy(a);ray.direction.subVectors(b,a).normalize()
  let tau=Infinity,tri
  visit(box,k=>{
   for(const f of cells.get(k)??[]){
    if(!ray.intersectTriangle(f.a,f.b,f.c,false,hit))continue
    const q=hit.distanceTo(a)/len
    if(q<=1&&q<tau){tau=q;tri=f}
   }
  })
  if(tri){
   const normal=tri.getNormal(v()).applyNormalMatrix(new Matrix3().getNormalMatrix(mesh.matrixWorld))
   return {tau,normal}
  }
 }
}
