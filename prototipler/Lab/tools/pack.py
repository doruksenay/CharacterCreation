import numpy as np,math,json,struct
from pathlib import Path
def make(src,name):
 weapon=name=='Gelgit'
 d=dict(asset=dict(version="2.0",generator="Kiyi Lab"),nodes=[],scene=0,scenes=[dict(nodes=[])],meshes=[],accessors=[],bufferViews=[],materials=[dict(name='Pigment',pbrMetallicRoughness=dict(metallicFactor=.18,roughnessFactor=.64))])
 buf=bytearray()
 def acc(data,kind,typ=5126):
  a=np.array(data,{5126:'<f4',5123:'<u2',5125:'<u4'}[typ])
  i=len(d['accessors'])
  d['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes))
  buf.extend(a.tobytes());buf.extend(bytes(-len(buf)%4))
  entry=dict(bufferView=i,componentType=typ,count=len(a),type=kind)
  if typ==5126 and kind!='MAT4':entry.update(min=a.reshape(len(a),-1).min(0).tolist(),max=a.reshape(len(a),-1).max(0).tolist())
  d['accessors'].append(entry);return i
 def node(n,parent=None,**kw):
  i=len(d['nodes']);d['nodes'].append(dict(name=n,**kw))
  (d['scenes'][0]['nodes'] if parent is None else d['nodes'][parent].setdefault('children',[])).append(i);return i
 joints={};rest={None:np.zeros(3)};bind=[]
 if not weapon:
  for n,p,pos in src['bones']:
   rest[n]=np.array(pos)
   if n=='chest':rest[n][1]+=.19
   joints[n]=node(n,joints.get(p),translation=(rest[n]-rest[p]).tolist())
   mat=np.eye(4);mat[:3,3]=-rest[n];bind.append(mat.T.flatten())
  d['skins']=[dict(name='Coast',joints=list(joints.values()),inverseBindMatrices=acc(bind,'MAT4'),skeleton=0)]
 for cat in (['Gelgit'] if weapon else ['Body','Face','Armor','Pads']):
  xyz=[];colors=[];ids=[];weights=[];morph=[]
  for n,k,c,pos,indices,jaw in src['parts']:
   if k!=cat:continue
   rgb=(np.array(list(bytes.fromhex(c)))/255)**2.2
   a=np.array(pos).reshape(-1,3)[indices].reshape(-1,3,3)
   a=a[np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)>1e-10].reshape(-1,3)
   xyz.extend(a);colors.extend([rgb]*len(a))
   if weapon:continue
   for x,y,z in a:
    w=float(np.clip((y-rest['hips'][1]-.125)/.2,0,1)) if n=='chest' else 1.
    ids.append([joints[n] if w else 0,0,0,0]);weights.append([w,1-w,0.,0.])
    morph.append([x*.24 if jaw else 0,0,0])
  a=np.array(xyz).reshape(-1,3,3);norm=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);norm/=np.linalg.norm(norm,axis=1)[:,None]
  attr=dict(POSITION=acc(xyz,'VEC3'),NORMAL=acc(norm.repeat(3,axis=0),'VEC3'),COLOR_0=acc(colors,'VEC3'))
  if not weapon:attr.update(JOINTS_0=acc(ids,'VEC4',5123),WEIGHTS_0=acc(weights,'VEC4'))
  prim=dict(attributes=attr,material=0);mesh=dict(name=cat,primitives=[prim])
  if cat=='Face':
   mesh.update(weights=[0],extras=dict(targetNames=['JawWidth']));prim['targets']=[dict(POSITION=acc(morph,'VEC3'))]
  node(cat,mesh=len(d['meshes']),**({} if weapon else dict(skin=0)));d['meshes'].append(mesh)
 if not weapon:
  d['animations']=[]
  for label,span in [('Idle',2.4),('Walk',1.),('Slash',1.2)]:
   anim=dict(name=label,channels=[],samplers=[]);d['animations'].append(anim)
   ts=np.linspace(0,span,41);inp=acc(ts,'SCALAR')
   for n in ['chest','arm_r','arm_l','thigh_r','thigh_l','shin_r','shin_l','forearm_r']:
    arr=[];s=-1 if n.endswith('_r') else 1
    for t in ts/span:
     a=np.sin(t*2*np.pi);w=a if label=='Walk' else 0
     u=np.interp(t,[0,.32,.39,.58,.74,1],[0,1,1,.25,.08,0]) if label=='Slash' else 0
     z=x=y=0
     if n=='chest':y=.12*w-.87*u;x=.025*a
     elif n.startswith('arm'):z=s*(.225+.027*a);x=s*.42*w-(2.22 if s==-1 else .4)*u
     elif n.startswith('thigh'):x=-s*.4*w
     elif n.startswith('shin'):x=.45*max(0,-s*w)
     else:x=-.33*u
     sx,sy,sz=np.sin(np.array([x,y,z])/2);cx,cy,cz=np.cos(np.array([x,y,z])/2)
     arr.append([sx*cy*cz-cx*sy*sz,cx*sy*cz+sx*cy*sz,cx*cy*sz-sx*sy*cz,cx*cy*cz+sx*sy*sz])
    anim['channels'].append(dict(sampler=len(anim['samplers']),target=dict(node=joints[n],path='rotation')))
    anim['samplers'].append(dict(input=inp,output=acc(arr,'VEC4')))
 d['buffers']=[dict(byteLength=len(buf))]
 raw=json.dumps(d,separators=(',',':')).encode();raw+=b' '*(-len(raw)%4)
 Path('Lab/'+name+'.glb').write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(raw)+len(buf),len(raw),0x4e4f534a)+raw+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
data=json.loads(Path('shapes.json').read_text())
for src,n in zip(data,['Insan','Ayelfi','Kozsoy']):make(src,n)
make(data[0],'Gelgit')
