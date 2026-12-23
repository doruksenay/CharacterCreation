from playwright.sync_api import sync_playwright
import json
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 a=b.new_page();a.set_content(Path('Atolye.html').read_text())
 model=a.evaluate('''()=>{
 const out=[]
 for(let i=0;i<3;i++){
 race(i);body.updateMatrixWorld(true);sword.updateMatrixWorld(true)
 let bones=new Map([[body,'hips'],[torso,'chest'],[head,'head']])
 for(let k=0;k<2;k++){
 let s=k?'_l':'_r',a=arms[k],f=a.children[1],l=legs[k]
 bones.set(a,'arm'+s);bones.set(f,'forearm'+s);bones.set(f.children[3],'hand'+s);bones.set(l,'thigh'+s);bones.set(l.children[1],'shin'+s)
 }
 let data={bones:[],parts:[]}
 for(let [o,n] of bones){
 data.bones.push([n,bones.get(o.parent),o.getWorldPosition(new T.Vector3).toArray()])
 o.children.forEach((m,j)=>{
 if(!m.isMesh)return
 let cat=o===head?'Face':o===torso&&j>=3&&m.material!==skin?'Armor':arms.includes(o)&&j>1?'Pads':'Body'
 let g=m.geometry.clone().applyMatrix4(m.matrixWorld)
 data.parts.push([n,cat,m.material.color.getHexString(),Array.from(g.attributes.position.array),g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,k)=>k),o===head&&j===1])
 })
 }
 if(!i)for(let m of sword.children){
 let g=m.geometry.clone().applyMatrix4(m.matrix)
 data.parts.push(['','Gelgit',m.material.color.getHexString(),Array.from(g.attributes.position.array),g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,k)=>k),false])
 }
 out.push(data)
 }
 return out
}''')
 Path('shapes.json').write_text(json.dumps(model))
