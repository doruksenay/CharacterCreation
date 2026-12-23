"""Bake contact shadowing to vertex colours for the real-time assets."""
import numpy as np,json,sys,struct,copy
from pathlib import Path
from scipy.spatial.transform import Rotation
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
rdir=Path(__file__).parent
def load(path):
 with open(path,'rb') as f:
  f.seek(12);n=struct.unpack('<I',f.read(4))[0];f.read(4);d=json.loads(f.read(n));f.read(8);raw=f.read()
 return d,raw
d,raw=load('/tmp/arsenal.glb')
def val(a):
 x=d['accessors'][a];v=d['bufferViews'][x['bufferView']];assert 'byteStride' not in v
 return np.frombuffer(raw,{5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[x['componentType']],offset=v.get('byteOffset',0)+x.get('byteOffset',0),count=x['count']*(3 if x['type']=='VEC3' else 1)).reshape(-1,3)
info=[];nodes=d['nodes']
def visit(i,p,group=''):
 o=nodes[i];m=np.eye(4);m[:3,:3]=Rotation.from_quat(o.get('rotation',[0,0,0,1])).as_matrix()@np.diag(o.get('scale',[1,1,1]));m[:3,3]=o.get('translation',[0,0,0]);m=p@m
 if 'mesh' in o:
  for prim in d['meshes'][o['mesh']]['primitives']:
   attr=prim['attributes'];x=val(attr['POSITION']);no=val(attr['NORMAL']);idx=val(prim['indices'])
   pos=(x@m[:3,:3].T+m[:3,3]).astype('f')
   normal=no@np.linalg.inv(m[:3,:3]);normal=(normal/(np.linalg.norm(normal,axis=1)[:,None]+1e-8)).astype('f')
   info.append((group,pos,normal,idx.astype(np.int32),prim))
 for j in o.get('children',[]):visit(j,m,o['name'])
base=nodes[d['scenes'][0]['nodes'][0]]
visit(d['scenes'][0]['nodes'][0],np.eye(4))
print('Geometry',len(info),sum(len(x[1]) for x in info),sum(len(x[3]) for x in info),flush=True)
blob=bytearray(raw)
def add(arr,prim):
 while len(blob)%4:blob.append(0)
 d['bufferViews'].append(dict(buffer=0,byteOffset=len(blob),byteLength=arr.nbytes,target=34962));blob.extend(arr.tobytes())
 prim['attributes']['COLOR_0']=len(d['accessors'])
 d['accessors'].append({'type':'VEC4','count':len(arr),'componentType':5121,'normalized':True,'bufferView':len(d['bufferViews'])-1})
for mode in ['C','K','M','W1','W2']:
 def kind(g):return g[:2] if g.startswith('W') else (g[0] if g[0] in 'KM' else 'C')
 sel=[s for s in info if kind(s[0])==mode]
 if not sel:continue
 active=sel if mode=='C' or mode[0]=='W' else sel+[s for s in info if kind(s[0])=='C']
 world=rtcore_scene.EmbreeScene()
 model=TriangleMesh(world,np.concatenate([p[tri] for _,p,no,tri,pr in active]))
 x=np.concatenate([q[1] for q in sel]);no=np.concatenate([q[2] for q in sel]);pts=x+no*.00047;ao=np.zeros(len(x),'f');rays=14
 for j in range(rays):
  u=1-2*(j+.5)/rays;v=np.sqrt(1-u*u);vec=np.array([u,v*np.cos(2.39996*j),v*np.sin(2.39996*j)],'f')
  dr=vec+no
  dist=world.run(pts,dr,query='DISTANCE')*np.linalg.norm(dr,axis=1)
  ao+=np.clip(1.-dist/.086,0,1)
 fac=.345+.655*(1-ao/rays)**1.44
 fac=fac*(.94+.039*np.sin(72*x[:,2]+np.sin(139*x[:,1]))*np.cos(x[:,0]*78)+.014*np.sin(322*x[:,1]+97*x[:,0]))
 rgba=np.full((len(pts),4),255,'u1');rgba[:,:3]=(255*np.clip(fac,0,1)[:,None]).astype('u1')
 f=0
 for g,pos,n,idx,p in sel:
  add(rgba[f:f+len(pos)],p);f+=len(pos)
 print(mode,len(x),fac.mean(),flush=True)
def save(path,doc,bin):
 while len(bin)%4:bin.append(0)
 doc['buffers']=[dict(byteLength=len(bin))]
 txt=json.dumps(doc,separators=(',',':')).encode();txt+=b' '*(-len(txt)%4)
 Path(path).write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(txt)+len(bin),len(txt),0x4e4f534a)+txt+struct.pack('<II',len(bin),0x004e4942)+bin)
save('/tmp/packed.glb',d,blob)
def subset(f,allow,solo=False):
 doc=copy.deepcopy(d);used=[i for i in base['children'] if allow(nodes[i]['name'])]
 ids=[d['scenes'][0]['nodes'][0]]+used+[i for g in used for i in nodes[g].get('children',[])]
 doc['nodes']=[doc['nodes'][i] for i in ids];doc['scenes'][0]['nodes']=[0]
 binary=bytearray();meshes=[];acc=[];views=[];mats=[]
 for o in doc['nodes']:
  if solo and o.get('name')==base['name']:o['name']=f
  if solo and 'children' in o and o!=doc['nodes'][0]:o.pop('translation',None);o.pop('rotation',None)
  if 'children' in o:o['children']=[ids.index(i) for i in o['children'] if i in ids]
  if 'mesh' in o:
   m=doc['meshes'][o['mesh']];o['mesh']=len(meshes);meshes.append(m)
   for p in m['primitives']:
    mat=doc['materials'][p['material']]
    if mat not in mats:mats.append(mat)
    p['material']=mats.index(mat)
    for data,keys in [(p,['indices']),(p['attributes'],list(p['attributes']))]:
     for key in keys:
      a=copy.deepcopy(d['accessors'][data[key]]);data[key]=len(acc);acc.append(a)
      v=d['bufferViews'][a['bufferView']].copy();a['bufferView']=len(views);views.append(v)
      while len(binary)%4:binary.append(0)
      start=v.get('byteOffset',0);v['byteOffset']=len(binary);binary.extend(blob[start:start+v['byteLength']])
 doc.update(meshes=meshes,materials=mats,accessors=acc,bufferViews=views)
 save(rdir/(f+'.glb'),doc,binary)
subset('Orak',lambda g:g.startswith('W2'),True)
subset('Gelgit',lambda g:g.startswith('W1'),True)
subset('Kul',lambda g:not g.startswith(('M','W1')))
subset('Mercan',lambda g:not g.startswith(('K','W2')))
