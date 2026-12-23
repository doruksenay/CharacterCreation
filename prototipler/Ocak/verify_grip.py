"""Cross sections through fingers. Read only the two final GLBs and their node transforms."""
import struct,json
from pathlib import Path
from scipy.spatial.transform import Rotation
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
import numpy as np
def glb(file):
 with file.open('rb') as f:
  f.seek(12);n=struct.unpack('<I',f.read(4))[0];f.read(4);d=json.loads(f.read(n));f.read(8);binary=f.read()
 def read(k):
  a=d['accessors'][k];v=d['bufferViews'][a['bufferView']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
  return np.frombuffer(binary,{5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']],offset=off,count=a['count']*(3 if a['type']=='VEC3' else 1)).reshape(-1,3)
 def transform(node):
  m=np.eye(4);m[:3,:3]=Rotation.from_quat(node.get('rotation',[0,0,0,1])).as_matrix()@np.diag(node.get('scale',[1,1,1]));m[:3,3]=node.get('translation',[0,0,0]);return m
 root=d['nodes'][d['scenes'][0]['nodes'][0]]
 def part(prefix):
  node=next(d['nodes'][i] for i in root['children'] if d['nodes'][i]['name'].startswith(prefix))
  child=d['nodes'][node['children'][0]]
  m=transform(root)@transform(node)@transform(child)
  tris=np.concatenate([read(p['attributes']['POSITION'])[read(p['indices'])] for p in d['meshes'][child['mesh']]['primitives']])
  return tris,m
 w,W=part('W');h,H=part('G1')
 assert np.allclose(W,H,atol=1.e-6)
 print(file.name,'axis coincidence verified')
 scale=np.linalg.norm(W[:3,1])
 def scene(t):
  s=rtcore_scene.EmbreeScene();geo=TriangleMesh(s,t.copy());return s,geo
 hand,mh=scene(h);weapon,mw=scene(w)
 a=np.arange(0,360)*np.pi/180
 dr=np.column_stack([np.cos(a),np.zeros(len(a)),np.sin(a)]).astype('f')
 for y in [.161,.052,-.055,-.151]:
  p=np.tile([0.,y,0.],(len(a),1)).astype('f')
  outer=weapon.run(p+dr*.098,-dr,query='DISTANCE')
  inside=hand.run(p,dr,query='DISTANCE')
  mask=(outer<.09)&(inside<.16)
  gap=(inside[mask]+outer[mask]-.098)*1000*scale
  assert len(gap)>230 and np.count_nonzero(abs(gap)<1)>120
  print('y %.1f mm: rays %d/360, within 1 mm %d, minimum %.2f mm, median %.2f mm, maximum %.2f mm'%(y*1000*scale,len(gap),np.count_nonzero(abs(gap)<1),gap.min(),np.median(gap),gap.max()))
for f in ['Kul.glb','Mercan.glb']:glb(Path(__file__).parent/f)
