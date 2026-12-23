import bpy as b, math, os, sys, random, time
from mathutils import Vector as V, Matrix, Quaternion
from math import sin,cos,pi,sqrt,atan2,exp,radians as rad
b.ops.wm.read_factory_settings(use_empty=True)
scene=b.context.scene
R=random.Random(312)
rr=R.uniform
Z=V((0,0,1));X=V((1,0,0));Y=V((0,1,0))
tau=2*pi
def rgb(h):
 if type(h)!=str:return h
 return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))
def material(n,c,met=0,rough=.46,noise=0,grain=.12,emit=0):
 m=b.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;ns=nt.nodes;link=nt.links.new
 bs=ns.get('Principled BSDF');bs.location=(200,80)
 co=rgb(c);m.diffuse_color=(*co,1);bs.inputs['Base Color'].default_value=(*co,1);bs.inputs['Metallic'].default_value=met;bs.inputs['Roughness'].default_value=rough
 if noise:
  def node(k,x,y):
   p=ns.new('ShaderNode'+k);p.location=(x,y);return p
  coord=node('TexCoord',-950,200)
  n1=node('TexNoise',-710,280);n1.inputs['Scale'].default_value=noise;n1.inputs['Detail'].default_value=5;link(coord.outputs['Object'],n1.inputs['Vector'])
  col=node('ValToRGB',-330,320)
  for e,x,f in zip(col.color_ramp.elements,[.26,.74],[.31,1.58]):
   e.position=x;e.color=(*[k*f for k in co],1)
  link(n1.outputs[0],col.inputs[0]);link(col.outputs[0],bs.inputs['Base Color'])
  n2=node('TexNoise',-700,-90);n2.inputs['Scale'].default_value=125 if met else 175;n2.inputs['Detail'].default_value=3;link(coord.outputs['Object'],n2.inputs['Vector'])
  bump=node('Bump',-260,-90);bump.inputs['Strength'].default_value=grain;bump.inputs['Distance'].default_value=.017;link(n2.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
 if emit:
  bs.inputs['Emission Color'].default_value=(*co,1);bs.inputs['Emission Strength'].default_value=emit
 return m
gold=material('Gilt | high polish','c19c68',.87,.37,5,.11); edge=material('Electrum','d6bc91',.81,.32,8)
bronze=material('Dark bronze','8f542c',.83,.34,12);aged=material('Old gold','9a7147',.78,.32,10)
blue=material('Deep sea enamel','11343b',.69,.26,6,.11);sea=material('Cobalt steel','265058',.64,.29,5,.09)
iron=material('Gunmetal','363f45',.77,.43,6);black=material('Recess','101621',.45,.46)
leather=material('Oxhide','43251d',.04,.51,12,.4);hide=material('Harness','66392a',.03,.46,8,.35);thread=material('Sinew','bc9054',.16,.49)
cloth=material('Indigo linen','24243d',0,.72,4,.43);navy=material('Twilight silk','343451',.14,.53,6,.29)
gem=material('Tide crystal','1e6669',.34,.18,0,0,.09);light=material('Soul light','6cb5ad',.21,.14,0,0,.35);deep=material('Beryl','123d48',.46,.17,0,0,.29)
steel=material('Blade steel','afb5bc',.84,.215,9,.08);white=material('Keen edge','e2f2ff',.89,.14)
skin=material('Sun weathered','bd7351',0,.51,7,.18);blush=material('Nose & ears','b86548',0,.49,9,.18);crease=material('Creases','763420',0,.6)
skin.node_tree.nodes.get('Principled BSDF').inputs['Subsurface Weight'].default_value=.049
eyewhite=material('Sclera','eedac3',0,.24);iris=material('Amber','d0872f',.12,.2);pupil=material('Pupil','170e0a',0,.19);spark=material('Catchlight','ffe8ac',0,.1,0,0,1.4)
hair=[material('Copper locks '+str(i),c,.025,.43,8,.13) for i,c in enumerate(['522117','702b17','87351b','9d4421','ae5124','bd622d','db7731'])]
horn=material('Basalt horn','362726',.23,.37,11,.18);horn2=material('Horn scutes','55372a',.26,.39,12,.26)
stone=material('Volcanic slate','273039',.32,.52,3,.4);marble=material('Black marble','101e24',.44,.32,6,.2)
root=None
def group(name,par=None):
 ob=b.data.objects.new(name,None);scene.collection.objects.link(ob);ob.parent=par;return ob
hero=group('KOZSOY')
def part(name):
 global root
 root=group(name,hero)
 return root
def mesh(n,verts,faces,mat,smooth=True,bevel=0,ids=None):
 me=b.data.meshes.new(n);me.from_pydata(verts,[],faces);me.update()
 ob=b.data.objects.new(n,me);scene.collection.objects.link(ob);ob.parent=root
 for m in (mat if isinstance(mat,list) else [mat]):me.materials.append(m)
 if smooth:me.polygons.foreach_set('use_smooth',[True]*len(faces))
 if ids:me.polygons.foreach_set('material_index',ids)
 if bevel:
  md=ob.modifiers.new('Forged edges','BEVEL');md.width=bevel;md.segments=3;md.limit_method='ANGLE';md.harden_normals=True
 return ob
def interp(data,n=4):
 out=[]
 for i in range(len(data)-1):
  a,b,c,d=(data[max(0,min(len(data)-1,j))] for j in [i-1,i,i+1,i+2])
  for k in range(n):
   t=k/n
   out.append(tuple(y+.5*t*((z-x)+t*((2*x-5*y+4*z-w)+t*(-x+3*y-3*z+w))) for x,y,z,w in zip(a,b,c,d)))
 return out+[data[-1]]
def rings(n,rows,m,cap=True,smooth=True,bev=0,flip=False):
 N=len(rows[0]);L=len(rows);v=[p for r in rows for p in r];f=[]
 for j in range(L-1):
  for k in range(N):
   i=N*j+k;q=N*j+(k+1)%N;f.append((i,q,q+N,i+N))
 if cap:f.extend([tuple(reversed(range(N))),tuple(range(len(v)-N,len(v)))])
 if flip:f=[tuple(reversed(x)) for x in f]
 return mesh(n,v,f,m,smooth,bev)
def loft(data,m,n='Plate',count=48,sub=1,bev=0,fn=None):
 rows=[]
 for z,w,d,x,y in (interp(data,sub) if sub>1 else data):
  row=[]
  for i in range(count):
   a=tau*i/count;p=(x+w*sin(a),y-d*cos(a),z)
   row.append(fn(*p,a) if fn else p)
  rows.append(row)
 return rings(n,rows,m,bev=bev)
def oval(p,sz,m,rot=None,n=24,name='Detail'):
 q=V(p);w,d,h=sz;rows=[]
 for i in range(n//2+1):
  a=-pi/2+.001+i*(pi-.002)/(n//2)
  vs=[]
  for j in range(n):
   v=V((cos(a)*sin(j*tau/n)*w,-cos(a)*cos(j*tau/n)*d,sin(a)*h))
   vs.append(q+(rot@v if rot else v))
  rows.append(vs)
 return rings(name,rows,m)
def frames(path,axis=None):
 prev=None
 for j,p in enumerate(path):
  t=(path[min(len(path)-1,j+1)]-path[max(j-1,0)]).normalized()
  v=prev if prev!=None else (axis if axis!=None else (X if abs(t.x)<.85 else Y))
  u=(v-t*v.dot(t)).normalized()
  if u.length<.01:u=t.orthogonal().normalized()
  prev=u
  yield u,t.cross(u),t
def tube(points,r,m,sub=3,N=10,flat=1,axis=None,n='Trim',flute=0,bev=0):
 if type(r) not in [list,tuple]:r=[r]*len(points)
 vals=[(*p,x) for p,x in zip(points,r)];vals=interp(vals,sub) if sub>1 else vals
 path=[V(v[:3]) for v in vals];rows=[]
 for j,(u,v,t) in enumerate(frames(path,axis)):
  w=max(.00015,vals[j][-1])
  rows.append([path[j]+(u*cos(a)+v*sin(a)*flat)*w*(1+flute*cos(6*a)) for a in [k*tau/N for k in range(N)]])
 return rings(n,rows,m,bev=bev)
def ring(p,rx,ry,r,m,tilt=0,N=64):
 x,y,z=p
 return tube([(x+rx*sin(i*tau/N),y-ry*cos(i*tau/N),z+tilt*cos(i*tau/N)) for i in range(N+1)],r,m,1,10,axis=Z)
def poly(pts,m,depth=.04,bevel=.009,n='Carving'):
 pts=[V(p) for p in pts];v=pts+[p+Y*depth for p in pts];N=len(pts)
 order=list(range(N));area=sum(p.x*q.z-q.x*p.z for p,q in zip(pts,pts[1:]+pts[:1]))
 if area<0:order.reverse()
 faces=[order,[i+N for i in reversed(order)]]+[(j,i,i+N,j+N) for i,j in zip(order,order[1:]+order[:1])]
 return mesh(n,v,faces,m,False,bevel)
def diamond(p,w,h,scale=1):
 x,y,z=p
 for k,(f,d,m) in enumerate([(1.44,.0,bronze),(1.34,.024,gold),(1.13,.045,edge),(1.06,.056,black)]):
  poly([(x+w*f*u,y-d*scale,z+h*f*v) for u,v in [(0,1),(-1,0),(0,-1),(1,0)]],m,.054*scale,.009*scale)
 o=V((x,y-.067*scale,z));pts=[o+V((w*u,0,h*v)) for u,v in [(0,1),(-1,0),(0,-1),(1,0)]]
 pts+=[o+(p-o)*.55-Y*w*.46 for p in pts];pts+=[o-Y*w*.69]
 fs=[];ids=[]
 for i in range(4):
  j=(i+1)%4;fs.extend([(i,j,j+4,i+4),(i+4,j+4,8)]);ids.extend([[1,2,0,2][i],[0,0,2,1][i]])
 mesh('Cut crystal',pts,fs,[gem,light,deep],False,ids=ids)
def stud(p,r=.04,m=gold):
 oval(p,(r,r*.67,r),m,n=12)
def mirror(ps,s):return [(s*x,y,z) for x,y,z in ps]
def band(p,q,rad1,rad2,m,bev=.008):
 return tube([p,q],[rad1,rad2],m,1,40,bev=bev,n='Ferrule')
def along(a,b,t):return V(a).lerp(V(b),t)
import os
from pathlib import Path
ash=material('Ash steel','555958',.82,.405,8,.28)
ridge=material('Burnished ridges','92948d',.84,.316,7,.15)
coal=material('Fire blackened iron','2e3031',.8,.435,11,.32)
mail=material('Ring iron','494640',.76,.401,13,.11)
pitch=material('Soot','100f0d',0,.88,19)
red=material('Oxblood wool','551f17',0,.84,12,.41)
burlap=material('Linen cord','c1ae89',.04,.73,12,.46)
walnut=material('Walnut','532a16',0,.45,16,.28)
umber=material('Aged leather','36221b',0,.54,18,.35)
seam=material('Glove seams','785438',0,.65,16)
capeM=material('Mantle','292221',0,.82,7,.39)
silver=material('Scythe','979b9c',.83,.302,7,.13)
pelt=[material('Tundra '+str(i),k,0,.79,15,.22) for i,k in enumerate(('181614','201b17','2e2722','3f332b','544537','6b5b4c','847261','ac9782'))]
def trim(ps,r,m,sm=2,N=8):return tube(ps,r,m,sm,N)
def disk(p,axis,r,l,m):return band(V(p),V(p)+V(axis).normalized()*l,r,r,m,min(.006,l/3))
def surface(rows,m,n='Panel',th=.0,be=.0,flip=False):
 L=len(rows);N=len(rows[0]);f=[]
 for j in range(L-1):
  for i in range(N-1):
   k=j*N+i
   a=(k,k+1,k+1+N,k+N)
   f.append(tuple(reversed(a)) if flip else a)
 ob=mesh(n,sum(rows,[]),f,m)
 if th:
  mod=ob.modifiers.new('Plate gauge','SOLIDIFY');mod.thickness=th;mod.offset=0
 if be:
  mod=ob.modifiers.new('Rolled rim','BEVEL');mod.width=be;mod.segments=2;mod.limit_method='ANGLE'
 return ob
# Batched mesh construction for fur fibres, stitches and individual links
class Bundle:
 def __init__(self,mats):self.m=mats;self.verts=[];self.f=[];self.ids=[]
 def grid(self,rows,idx=0):
  n=len(rows[0]);l=len(rows);a=len(self.verts)
  self.verts.extend(p for row in rows for p in row)
  for j in range(l-1):
   for k in range(n):
    u=a+j*n+k;v=a+j*n+(k+1)%n;self.f.append((u,v,v+n,u+n));self.ids.append(idx)
 def strip(self,points,rads,idx=0,n=4):
  vs=list(map(V,points));rows=[]
  for j,(u,v,t) in enumerate(frames(vs)):
   rows.append([vs[j]+rads[j]*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n)])
  self.grid(rows,idx)
 def done(self,name):return mesh(name,self.verts,self.f,self.m,ids=self.ids)
def rivet(p,r=.026):
 x,y,z=p
 stud((x,y,z),r*1.14,coal);stud((x,y-r*.36,z),r*.79,aged)
def shape_group(k,sc,loc):
 k.scale=sc;k.location=loc
def plate(z1,z2,w,d,mat,x=0,y=0,fn=None):
 loft([(z1,w,d,x,y),(z2,w,d,x,y)],mat,count=64,bev=.008,fn=fn)
def buckle(p,w,h,ang=0):
 def trans(x,z):return V(p)+V((x*cos(ang)-z*sin(ang),0,x*sin(ang)+z*cos(ang)))
 trim([trans(i*w,j*h) for i,j in [(-1,-1),(-1,1),(1,1),(1,-1),(-1,-1)]],.024,aged,1,10)
 trim([trans(0,-h),trans(0,h)],.012,gold)
 trim([trans(0,.028),trans(w+.028,.028)],.015,gold)
def orient(o,axis):
 z=V(axis).normalized();x=V((0,-1,0)).cross(z).normalized()*-1;y=z.cross(x)
 o.rotation_euler=Matrix([x,y,z]).transposed().to_euler()
def build(file):exec((here/(file+'.py')).read_text(),globals())
