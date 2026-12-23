"""Report world-space dimensions for the two exported models, using their glTF transforms."""
import json,struct,numpy as np
from scipy.spatial.transform import Rotation
from pathlib import Path
for src in sorted(Path(__file__).parent.glob('*.glb')):
 with src.open('rb') as f:
  f.seek(12);length,tag=struct.unpack('<2I',f.read(8));d=json.loads(f.read(length));f.read(8);buf=f.read()
 tris=0;data=[]
 def check(i,m):
  global tris
  n=d['nodes'][i];a=np.eye(4);a[:3,:3]=Rotation.from_quat(n.get('rotation',[0,0,0,1])).as_matrix()@np.diag(n.get('scale',[1,1,1]));a[:3,3]=n.get('translation',[0,0,0]);m=m@a
  if 'mesh' in n:
   vertices=[]
   for p in d['meshes'][n['mesh']]['primitives']:
    tris+=d['accessors'][p['indices']]['count']//3
    acc=d['accessors'][p['attributes']['POSITION']];v=d['bufferViews'][acc['bufferView']]
    assert acc['componentType']==5126 and 'byteStride' not in v
    pts=np.frombuffer(buf,dtype='<f4',offset=v.get('byteOffset',0)+acc.get('byteOffset',0),count=3*acc['count']).reshape(-1,3)
    vertices.append(pts@m[:3,:3].T+m[:3,3])
   pt=np.vstack(vertices);data.append(pt)
   print(n['name'],np.round(pt.min(0),4),np.round(pt.max(0),4))
  for k in n.get('children',[]):check(k,m)
 for i in d['scenes'][0]['nodes']:check(i,np.eye(4))
 print(src.name, 'triangles',tris,'dimensions (m)',np.ptp(np.vstack(data),axis=0))
