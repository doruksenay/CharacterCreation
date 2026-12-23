import numpy as np
from scipy.spatial.transform import Rotation as R
import sys
def read(f):
 lines=open(f).read().split('MOTION')
 data=np.loadtxt(lines[1].strip().splitlines()[2:])
 joint={}; o={};rot={};i=0;stack=[]
 for x in lines[0].strip().splitlines():
  row=x.strip().split()
  if not row:continue
  if row[0] in ['ROOT','JOINT','End']: name=row[1] if row[0]!='End' else '_end'
  if row[0]=='{':stack.append(name)
  if row[0]=='}':stack.pop()
  if row[0]=='OFFSET':off=np.array(row[1:],float)*.0254
  if row[0]=='CHANNELS':
   n=int(row[1]); d=data[:,i:i+n]; i+=n
   q=R.from_euler(''.join(a[0] for a in row[-3:]),d[:,-3:],degrees=True)
   if len(stack)==1:joint[name]=d[:,:3]*.0254;rot[name]=q
   else:
    p=stack[-2];joint[name]=joint[p]+rot[p].apply(off);rot[name]=rot[p]*q
 return joint,rot
# The T-pose lets us express all linear distances relative to hip height.
# Convert the second vertical swing to actor-local coordinates in metres.
from scipy.ndimage import gaussian_filter1d
import json
joint,rotation=read('02_07.bvh')
align=R.from_euler('y',.145)
scale=.98/joint['Hips'][0,1]
j={k:align.apply(v)*scale for k,v in joint.items()}
mid=.5*(j['LeftHand']+j['RightHand'])-j['Hips']
shaft=j['LeftHand']-j['RightHand']
ang=np.arctan2(shaft[:,1],shaft[:,2])
cant=np.arcsin(shaft[:,0]/np.linalg.norm(shaft,axis=1))
def angles(name):
 return (align*rotation[name]).as_euler('YXZ')
a=np.column_stack([mid,ang,cant,j['Hips']-j['Hips'][337],angles('Hips'),angles('Spine1'),angles('Head')])
clip=gaussian_filter1d(a[240:531],1.65,axis=0)
json.dump(dict(start=240,fps=120,clip=clip.round(6).tolist()),open('cmu.json','w'),separators=(',',':'))
