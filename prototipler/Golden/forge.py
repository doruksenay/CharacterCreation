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
  for e,x,f in zip(col.color_ramp.elements,[.26,.74],[.56,1.38]):
   e.position=x;e.color=(*[k*f for k in co],1)
  link(n1.outputs[0],col.inputs[0]);link(col.outputs[0],bs.inputs['Base Color'])
  n2=node('TexNoise',-700,-90);n2.inputs['Scale'].default_value=125 if met else 175;n2.inputs['Detail'].default_value=3;link(coord.outputs['Object'],n2.inputs['Vector'])
  bump=node('Bump',-260,-90);bump.inputs['Strength'].default_value=grain;bump.inputs['Distance'].default_value=.009;link(n2.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
 if emit:
  bs.inputs['Emission Color'].default_value=(*co,1);bs.inputs['Emission Strength'].default_value=emit
 return m
gold=material('Gilt | high polish','e5af59',.87,.25,5,.11); edge=material('Electrum','ffdb8b',.82,.22,8)
bronze=material('Dark bronze','8f542c',.83,.34,12);aged=material('Old gold','bf7d39',.78,.32,10)
blue=material('Deep sea enamel','14515c',.69,.26,6,.11);sea=material('Cobalt steel','247582',.64,.29,5,.09)
iron=material('Gunmetal','243643',.77,.33,6);black=material('Recess','101621',.45,.46)
leather=material('Oxhide','43251d',.04,.51,12,.4);hide=material('Harness','66392a',.03,.46,8,.35);thread=material('Sinew','bc9054',.16,.49)
cloth=material('Indigo linen','24243d',0,.72,4,.43);navy=material('Twilight silk','343451',.14,.53,6,.29)
gem=material('Tide crystal','0bb4bc',.34,.18,0,0,.58);light=material('Soul light','68fffa',.21,.14,0,0,2.4);deep=material('Beryl','00777e',.46,.17,0,0,.29)
steel=material('Blade steel','accedb',.84,.215,9,.08);white=material('Keen edge','e2f2ff',.89,.14)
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
head=part('01   /   Thane')
def faceform(x,y,z,a):
 u=abs(x)
 def bump(cx,cz,w,h):return exp(-((u-cx)/w)**2-((z-cz)/h)**2)
 off=.102*bump(.273,5.54,.177,.103)-.082*bump(.312,5.36,.27,.136)-.111*bump(.207,5.695,.23,.091)-.071*bump(.0,5.52,.094,.208)-.044*bump(.18,5.071,.21,.138)
 return x,y+max(0,cos(a))*off,z
profile=[(4.62,.34,.35,0,.02),(4.75,.565,.5,0,0),(5.03,.658,.577,0,-.028),(5.31,.677,.62,0,.0),(5.57,.668,.65,0,.016),(5.79,.681,.654,0,.034),(6.05,.582,.57,0,.082),(6.22,.34,.388,0,.11),(6.27,.065,.07,0,.125)]
loft(profile,skin,'Face',128,13,fn=faceform)
oval((0,.025,4.62),(.557,.492,.66),skin)
loft([(5.125,.045,.053,0,-.737),(5.15,.107,.077,0,-.79),(5.196,.156,.114,0,-.815),(5.266,.183,.137,0,-.808),(5.36,.143,.118,0,-.76),(5.575,.101,.078,0,-.678),(5.755,.078,.04,0,-.637)],blush,'Nose',52,6)
def lock(pts,rrs,idx=3,k=3,axis=X,flat=.68):
 tube(pts,rrs,hair[idx],4,18,flat,axis,n='Lock',flute=.068)
 a=interp([(*p,w) for p,w in zip(pts,rrs)],4);path=[V(p[:3]) for p in a];fr=list(frames(path,axis))
 for j in range(k):
  off=-pi/2+(j-(k-1)*.5)*2.45/k+rr(-.16,.16);ang=rr(-.21,.21)
  streak=[];w=[]
  for l,(u,v,t) in enumerate(fr):
   f=l/(len(a)-1);q=off+sin(pi*f)*ang;wi=max(.0001,a[l][-1])
   if v.y>0:q=-q
   streak.append(path[l]+(u*cos(q)+v*sin(q)*flat)*wi*1.012)
   w.append(max(.0002,wi*rr(.026,.061)*sin(pi*f)))
  tube(streak,w,hair[min(6,max(0,idx+R.choice([-2,-1,1,2])))],1,5,n='Strand')
for s in [-1,1]:
 def M(p):return mirror(p,s)
 oval((s*.144,-.764,5.211),(.099,.092,.081),blush,n=30)
 oval((s*.144,-.843,5.184),(.049,.013,.026),crease,Quaternion(Y,-s*.27))
 tube(M([(.22,-.708,5.24),(.225,-.719,5.19),(.27,-.68,5.13),(.36,-.63,5.064)]),[.004,.024,.021,.003],skin)
 # eyes shaped by lids
 x=.261*s
 oval((x,-.536,5.536),(.164,.125,.107),eyewhite,n=40)
 oval((x,-.656,5.534),(.067,.015,.069),pupil,n=32)
 oval((x,-.663,5.535),(.055,.014,.061),iris,n=28)
 oval((x,-.675,5.538),(.027,.009,.034),pupil)
 stud((x-.018,-.683,5.56),.011,spark)
 for upper in [True,False]:
  rows=[]
  for j in range(9):
   f=j/8;row=[]
   for k in range(41):
    t=k/40;a=pi*t;xx=.096+.337*t
    z=5.511+.044*t+sin(a)*(.053 if upper else -.043)
    yy=-.627-.046*sin(a)+.063*t**3
    z2=5.664+.072*t if upper else 5.343+.053*t
    y2=-.734+.168*t*t if upper else -.715+.148*t*t
    row.append((xx*s,yy*(1-f)+f*y2-.016*sin(pi*f),z*(1-f)+z2*f))
   rows.append(row)
  mesh('Lid',sum(rows,[]),[tuple(([i,i+1,i+42,i+41] if (s>0)==upper else [i+41,i+42,i+1,i])) for i in range(328) if i%41<40],skin)
  tube(rows[0],.009 if upper else .006,hair[0] if upper else blush,1,8)
 tube(M([(.114,-.668,5.436),(.24,-.68,5.414),(.389,-.627,5.453),(.46,-.55,5.521)]),[.002,.009,.006,.001],crease)
 tube(M([(.08,-.692,5.638),(.193,-.705,5.685),(.388,-.627,5.724),(.52,-.509,5.734)]),[.068,.104,.087,.023],skin,5,20)
 for i in range(7):
  z=i*.012;lock(M([(.043+rr(0,.04),-.755,5.596+z),(.183,-.795,5.622+z),(.36,-.725,5.681+z),(.51,-.567,5.691+z),(.59,-.431,5.738+z)]),[.003,.032,.036,.021,.001],R.choice([0,1,1,2,3]),1,Z)
 tube(M([(.046,-.743,5.694),(.066,-.689,5.778),(.143,-.61,5.852)]),[.007,.025,.001],skin)
 # ears
 oval((s*.672,.007,5.338),(.163,.123,.243),blush,Quaternion(Y,.48*s))
 oval((s*.737,-.089,5.357),(.071,.033,.131),crease,Quaternion(Y,.48*s))
 tube(M([(.668,-.09,5.20),(.773,-.115,5.34),(.813,-.069,5.526),(.733,-.054,5.56),(.60,-.09,5.45)]),[.021,.036,.04,.051,.002],skin)
 tube([(s*(.728+.072*sin(i*tau/32)),-.138,5.147+.113*cos(i*tau/32)) for i in range(33)],.018,gold,1)
 # horns
 hp=M([(.49,.092,5.846),(.732,.09,5.99),(.878,.075,6.145),(.949,.045,6.349),(.937,.009,6.502),(.837,-.061,6.633),(.729,-.096,6.694)])
 widths=[.216,.198,.166,.138,.093,.047,.001]
 tube(hp,widths,horn,6,36,1,None,n='Onyx horn',flute=.034)
 samples=interp([(*p,w) for p,w in zip(hp,widths)],8)
 for j in range(4,41,2):
  a,c=samples[j:j+2]
  band(a[:3],c[:3],a[3]*1.059,c[3]*1.012,horn2 if j%6==0 else horn,.004)
 for j in [4,6,7,8,15]:
  a,c=samples[j:j+2];band(a[:3],c[:3],a[3]*1.104,c[3]*1.095,gold if j!=7 else aged,.004)
 # beard foundation
 oval((s*.292,-.436,4.936),(.342,.237,.392),hair[1])
 for i in range(17):
  t=i/16;ang=.22+1.35*t;y=-.65*cos(ang)-.025
  z=5.085+.4*t**2+rr(-.041,.048)
  lock(M([(.618*sin(ang),y,z),(.716*sin(ang),y-.074,z-.223),(.78*sin(ang)+.05,y-.18,z-.426),(.718*sin(ang)+.109,y-.257,z-.689),(.876*sin(ang),y-.31,z-rr(.77,1.09))]),[.019,.102,.121,.081,.002],R.choice([1,2,2,3,4]),4)
oval((0,-.508,4.696),(.545,.362,.532),hair[1])
for i in range(25):
 f=(i-12)/12;y=-.69+f*f*.193
 lock([(.48*f,y,4.968+rr(-.04,.083)),(.539*f,y-.173,4.767),(.553*f+.036,y-.183,4.51),(.469*f-.027,y-.18,4.264+f*f*.098),(.316*f+.051,y-.15,3.976+f*f*.269+rr(-.12,.124))],[.023,.097,.108,.079,.001],R.choice([2,2,3,3,4,5]),4)
tube([(-.24,-.792,5.014),(0,-.831,5.043),(.24,-.792,5.014)],[.018,.052,.018],crease,4,16)
tube([(-.17,-.833,5.003),(0,-.853,4.981),(.17,-.833,5.003)],[.009,.042,.009],blush,4,16)
for s in [-1,1]:
 def M(p):return mirror(p,s)
 for i in range(8):
  a=i*.011
  lock(M([(.019,-.816,5.12+a*.5),(.169,-.922,5.055+a),(.339,-.89,4.969+a),(.522,-.796,4.884+a),(.717,-.656,4.963+a),(.78,-.608,5.08+a)]),[.012,.052,.062,.059,.036,.001],R.choice([2,3,3,4,5]),2,Z)
 for i in range(5):
  x=.375+.028*i
  lock(M([(x+.172,-.382,5.429),(x+.223,-.456,5.137),(x+.185,-.628,4.896),(x+.116,-.758,4.675),(x+.056,-.803,4.566)]),[.009,.058,.105,.089,.017],R.choice([1,2,3,4]),3)
 for j in range(3):
  ps=[]
  for i in range(23):
   a=i*pi/5.5+j*tau/3;t=i/22
   ps.append((s*(.436+.104*t+.084*sin(a)),-.814-.065*cos(2*a)-.096*t,4.613-t*.681))
  tube(ps,.051,hair[2+j],2,12,flute=.049)
 for z,x,y in [(4.594,.445,-.827),(3.928,.54,-.917)]:
  band((x*s,y,z-.067),(x*s,y,z+.067),.119,.134,aged)
  for f in [-1,1]:ring((x*s,y,z+f*.054),.13,.13,.012,edge)
  stud((x*s,y-.13,z),.022,gem)
 for j in range(5):
  lock(M([(.543,-.91,3.91),(.536+j*.007,-.943,3.80),(.43+j*.049,-.965,3.661+rr(-.04,.049))]),[.032,.064,.001],R.choice([2,3,4]),2)
oval((0,.255,5.565),(.71,.605,.788),hair[0],n=40)
for i in range(44):
 a=i*tau/44;f=abs(sin(a/2))
 lock([(.35*sin(a),.134-.489*cos(a),6.08),(.55*sin(a),.054-.568*cos(a),5.986+.223*(1-f)),(.697*sin(a),.101-.574*cos(a),5.664+.616*(1-f)),(.776*sin(a),.368-.439*cos(a),5.18+.957*(1-f)),(.86*sin(a),.608-.295*cos(a),4.347+1.656*(1-f))],[.011,.099,.132,.134,.001],R.choice([1,2,2,3,4]),3)
for i in range(15):
 f=(i-7)/7
 lock([(.507*f,-.523+f*f*.227,6.074-.108*f*f+rr(-.032,.027)),(.561*f,-.431+f*f*.144,6.244-f*f*.148),(.567*f,.066,6.406-f*f*.201),(.566*f,.554,6.289-f*f*.229),(.577*f,.806,5.884)],[.012,.085,.121,.106,.001],R.choice([1,2,3,4]),3)
for s in [-1,1]:
 for i in range(14):
  t=i/13
  lock(mirror([(.119+.413*t,-.683+.25*t**2,5.166+.188*t),(.201+.396*t,-.745+.21*t*t,5.06+.129*t),(.36+.329*t,-.733+.156*t*t,4.958+.075*t),(.536+.198*t,-.712+.051*t,4.861+.07*t)],s),[.004,.056,.063,.001],R.choice([1,2,3,3]),2,Z)
 for j in range(3):
  tube(mirror([(.459,-.568,5.52),(.526,-.451,5.51-j*.03),(.567,-.369,5.53-j*.054)],s),[.001,.006,.0002],crease)
 for i in range(14):
  t=i/13
  lock(mirror([(.48*t,-.547+.161*t*t,6.056-.103*t*t+rr(-.016,.016)),(.141*t+.182,-.552+.018*t,6.108+t*.06),(.354+.19*t,-.424,6.17-.117*t),(.636,-.224,5.959-.094*t),(.682,-.099,5.625)],s),[.002,.043,.067,.038,.001],R.choice([1,2,3,3,4]),2,Z)
# torso
part('02   /   Harness')
loft([(1.859,.83,.552,0,0),(2.64,.846,.572,0,0),(3.024,.864,.591,0,0),(3.64,1.086,.691,0,0),(4.201,1.218,.68,0,0),(4.414,1.04,.59,0,0),(4.63,.5,.44,0,0)],leather,sub=4)
def flare(x,y,z,a):return x,y,z-.19*max(0,cos(a))**8
for i in range(3):
 z=2.885+i*.213;w=.908+i*.076;d=.645+i*.042
 loft([(z,w,d,0,0),(z+.083,w+.006,d+.008,0,0),(z+.362,w+.051,d+.024,0,0)],blue if i%2==0 else iron,bev=.022,fn=flare)
 loft([(z,w+.015,d+.018,0,0),(z+.051,w+.019,d+.019,0,0)],gold,bev=.008,fn=flare)
part('03   /   Mercan')
breast=[(3.249,1.044,.738,0,0),(3.474,1.153,.776,0,0),(3.772,1.248,.832,0,0),(4.084,1.272,.813,0,0),(4.37,1.159,.695,0,0),(4.54,.934,.566,0,0),(4.61,.549,.467,0,0)]
loft(breast,blue,'Cuirass',80,5,fn=flare)
def front(x,z,off=.0):
 a=next((i for i in range(len(breast)-1) if breast[i+1][0]>=z),len(breast)-2)
 aa,bb=breast[a:a+2];u=max(0,min(1,(z-aa[0])/(bb[0]-aa[0])))
 w=aa[1]*(1-u)+bb[1]*u;d=aa[2]*(1-u)+bb[2]*u
 return (x,-d*sqrt(max(.01,1-(x/w)**2))-off,z)
def lines(points,r,mat,s,offset=.038):
 pts=interp([(s*x,z,sz) for (x,z),sz in zip(points,r)],6)
 tube([front(x,z,offset) for x,z,w in pts],[w for x,z,w in pts],mat,1,12,flat=.69,axis=Z)
for s in [-1,1]:
 for pts,width in [
 ([(.0,3.064),(.176,3.269),(.506,3.47),(.815,3.531),(1.079,3.451)], [.032,.087,.066,.051,.005]),
 ([(.109,3.527),(.31,3.728),(.69,3.84),(.94,4.047),(1.002,4.203)], [.019,.069,.065,.049,.001]),
 ([(.281,3.704),(.526,3.951),(.813,4.091),(.947,4.325)],[.011,.054,.048,.002]),
 ([(.397,3.506),(.679,3.645),(.842,3.652),(.935,3.762)],[.006,.033,.022,.001]),
 ([(.399,4.148),(.681,4.249),(.765,4.369),(.744,4.521)],[.001,.034,.043,.012])]:
  lines(pts,[w*1.29 for w in width],bronze,s,.027);lines(pts,width,gold,s,.054);lines(pts,[w*.215 for w in width],edge,s,.09)
 for i in range(9):
  x=s*(.37+i*.082)
  stud(front(x,3.598+.08*sin(i*.43),.035),.014,edge)
diamond((0,-.894,3.641),.219,.336)
# waist
part('04   /   Lion belt')
loft([(2.422,.972,.687,0,0),(2.742,.946,.701,0,0),(2.846,.929,.692,0,0)],hide,bev=.029)
for z in (2.446,2.785):
 ring((0,0,z),.963,.705,.023,aged)
 for i in range(-15,15):
  a=i*.091;t=a+.052
  tube([(.972*sin(k),-.716*cos(k),z+(.048 if z<2.6 else -.048)) for k in [a,t]],.009,thread,1,6)
for s in [-1,1]:
 for a in [.389,.785,1.32,2.05,2.738]:
  x=.959*sin(a)*s;y=-.707*cos(a)
  tube([(x,y,2.392),(x*1.026,y*1.026,2.6),(x*.97,y,2.837)],.079,leather,4,12,.52,axis=V((cos(a),s*sin(a),0)))
  for z in [2.482,2.737]:stud((x*1.055,y*1.075,z),.031,aged)
diamond((0,-.791,2.601),.247,.252)
# shoulder armor
for s in [-1,1]:
 part('05   /   Mantle '+str(s))
 def M(p):return mirror(p,s)
 def curve(x,y,z,a):
  return x,y,z+.142*cos(a*2)+.085*s*sin(a)
 oval((s*1.235,0,4.076),(.559,.544,.633),leather)
 for i in range(3):
  x=(1.465-.083*i)*s;z=3.704+.268*i;w=.59+.036*i;d=.596+.047*i
  loft([(z,w,d,x,0),(z+.065,w,d,x,0),(z+.33,w*.859,d*.81,x-.056*s,0),(z+.437,w*.617,d*.645,x-.138*s,0)],blue if i!=1 else iron,'Lames',64,2,bev=.014,fn=curve)
  for dz,th,bm in [(.0,.069,gold),(.079,.019,bronze),(.108,.015,edge)]:
   loft([(z+dz,w+.016,d+.016,x,0),(z+dz+th,w+.018,d+.016,x,0)],bm,count=64,bev=.007,fn=curve)
  for a in [-.94,-.66,-.415,.415,.66,.94]:
   stud((x+w*1.01*sin(a),-d*1.015*cos(a),z+.16+.142*cos(2*a)+.085*s*sin(a)),.029,aged)
 loft([(4.402,.655,.687,1.284*s,0),(4.528,.624,.666,1.254*s,0),(4.728,.515,.544,1.171*s,0),(4.826,.268,.41,1.069*s,0),(4.86,.086,.207,.966*s,0)],sea,'Aegis',72,4)
 for f in [-1,1]:
  def rim(points,rs,m):
   p=[(x*s,y*f,z) for x,y,z in points];tube(p,rs,m,5,18,flat=.73,axis=Z)
  rim([(.82,-.277,4.55),(1.02,-.467,4.483),(1.263,-.701,4.39),(1.589,-.663,4.503),(1.868,-.486,4.693),(1.99,-.291,4.943)],[.015,.083,.096,.071,.058,.001],gold)
  rim([(1.273,-.684,4.385),(1.463,-.67,4.612),(1.696,-.535,4.678),(1.875,-.365,4.795)],[.016,.063,.042,.002],aged)
  rim([(.947,-.311,4.959),(1.028,-.486,4.721),(1.143,-.649,4.534),(1.319,-.702,4.399)],[.007,.046,.037,.004],gold)
  rim([(.806,-.218,4.939),(.968,-.411,4.869),(1.304,-.54,4.781),(1.607,-.471,4.793),(1.815,-.309,4.956)],[.009,.056,.054,.032,.001],gold)
 for j in range(5):
  x=1.576+.043*j
  tube(M([(x,-.047,4.615),(x+.145,-.121,4.67),(x+.246,-.054,4.804+j*.034),(x+.279,-.011,5.126+j*.034)]),[.16,.142,.077,.001],blue if j!=4 else gold,4,16,axis=Y,flat=.486)
 diamond((1.331*s,-.704,4.315),.105,.154,.62)
# boots
part('06   /   Marchers')
for s in [-1,1]:
 x=.68*s;y=.108*s
 loft([(.196,.321,.347,x,y),(.58,.325,.354,x,y),(1.03,.389,.446,x,y),(1.23,.367,.378,x,y),(1.57,.413,.433,.641*s,0),(2.19,.481,.449,.516*s,0),(2.45,.408,.421,.472*s,0)],leather,'Boot',40,4)
 for z,w,d,h,mat in [(.045,.393,.639,.128,black),(.161,.389,.631,.051,aged),(.208,.379,.624,.22,hide)]:
  loft([(z,w,d,x,y-.173),(z+h*.53,w,d,x,y-.173),(z+h,w*.92,d*.91,x,y-.138)],mat,bev=.021)
 for i in range(3):
  z=.265+.088*i
  loft([(z,.372-.012*i,.475-.049*i,x,y-.303+.092*i),(z+.07,.364-.011*i,.465-.039*i,x,y-.256+.092*i),(z+.153,.306-.01*i,.329,x,y-.208+.089*i)],iron,bev=.016)
  ring((x,y-.303+.092*i,z+.015),.37-.012*i,.475-.049*i,.013,aged)
 for z,w,d in [(.55,.35,.374),(.807,.383,.426),(1.25,.423,.435)]:
  loft([(z,w,d,x,y),(z+.128,w,d,x,y)],hide,bev=.018)
  for u in [.015,.108]:ring((x,y,z+u),w,d,.009,thread)
  diamond((x+s*.142,y-d,z+.065),.045,.042,.31)
 poly([(x+a,y+v,z) for a,v,z in [(-.261,-.377,1.29),(0,-.542,1.505),(.261,-.377,1.29),(.198,-.399,.761),(0,-.476,.574),(-.198,-.399,.761)]],blue,.138,.024)
 for f in [-1,1]:
  tube([(x,y-.537,1.491),(x+f*.249,y-.396,1.29),(x+f*.199,y-.42,.76),(x,y-.479,.576)],[.035,.027,.022,.012],gold,1)
 diamond((x,y-.546,1.221),.08,.111,.49)
# fabric
part('07   /   Regalia')
def skirt(u,t):
 a=u;fall=1.135+.21*cos(3*a)+.088*sin(4*a)+.414*(1-cos(a))*.5
 r=(.028+.036*t)*sin(14*a+t*.9)+.016*sin(28*a+t)
 return ((.937+.291*t+r)*sin(a),-(.716+.137*t+r)*cos(a),2.495-fall*t)
rows=[[skirt(i*tau/192,1-j/21) for i in range(192)] for j in range(22)]
rings('Pleated linen',rows,cloth,False)
for t in [.938,.985]:tube([skirt(i*tau/200,t) for i in range(201)],.012,aged,1,7)
def tab(u,t):
 return (.338*u*(1+.17*t)+.078*sin(t*3.7),-.789-.213*t-.044*sin(u*4.37+1.3*t)-.018*cos(u*8.2),2.459-t*(1.694-.305*abs(u)))
rows=[[tab(k/14-1,1-j/20) for k in range(29)] for j in range(21)]
mesh('Banner',sum(rows,[]),[(i,i+1,i+30,i+29) for i in range(580) if i%29!=28],navy)
def stitch(ps,w,m):
 pts=[]
 for a,c in zip(ps,ps[1:]):
  for k in range(10):
   p=tab(a[0]+(c[0]-a[0])*k/10,a[1]+(c[1]-a[1])*k/10)
   pts.append(V(p)-Y*.006)
 tube(pts,w,m,1,7)
for s in [-1,1]:
 for k in [.97,.887]:
  stitch([(k*s,.015),(k*s,k*.49),(k*s,k),(0,k)],.019 if k>.9 else .007,gold)
 stitch([(0,.465),(.54*s,.724),(0,.928),(.133*s,.711),(0,.596)],.012,gold)
 stitch([(0,.648),(.274*s,.723),(0,.823)],.009,edge)
 for i in range(3):
  x=(.811+.081*i)*s;z=2.021-i*.262
  def bend(x,y,z,a):return x,y,z+.194*s*sin(a)
  loft([(z,.396,.584,x,-.073),(z+.079,.398,.582,x,-.073),(z+.354,.313,.491,x-.042*s,-.069)],blue if i!=1 else iron,'Tasset',52,2,bev=.018,fn=bend)
  loft([(z,.411,.602,x,-.073),(z+.062,.409,.598,x,-.073)],gold,bev=.011,fn=bend)
  for j in [-.56,0,.56]:stud((x+.393*sin(j),-.079-.589*cos(j),z+.114+.194*s*sin(j)),.027,aged)
# arms and hands
handpos=V((-1.899,-.834,2.164));down=V((-.49,-.596,-.636)).normalized()
for s in [-1,1]:
 part('08   /   Arms '+str(s))
 a=V((1.439*s,0,4.029));e=V((1.725*s,-.175,3.104));h=handpos if s<0 else V((1.851,-.488,1.932))
 v=(h-e).normalized();w=h-v*.294
 tube([a,along(a,e,.33),along(a,e,.663),e,along(e,w,.316),w],[.39,.418,.355,.293,.352,.238],skin,5,36)
 oval(along(a,e,.551)+V((0,-.136,.083)),(.316,.256,.436),skin,Quaternion(Y,-s*.186))
 oval(e,(.311,.313,.339),skin)
 tube([w,h],[.195,.228],leather,1,28)
 part('09   /   Vambrace '+str(s))
 band(e,w,.368,.248,leather)
 for t in [.0,.118,.24,.36,.48,.6,.72,.84,.96]:
  r=.375-.118*t;p=along(e,w,t)
  band(p,p+v*.088,r,r-.008,hide if t in [.118,.48,.84] else leather)
 for t in [.045,.16,.872,.98]:
  p=along(e,w,t);r=.395-.123*t
  band(p,p+v*.043,r,r-.006,gold if t in [.16,.872] else bronze)
 pts=[]
 for off,t in [(0,-.135),(-.211,.161),(-.153,.783),(0,1.036),(.153,.783),(.211,.161)]:
  pos=along(e,w,t);pts.append(pos+V((off,-(.383-.103*t-abs(off)*.308),.094 if s<0 else .03)))
 poly(pts,blue,.125,.018)
 for j in range(6):tube([pts[j],pts[(j+1)%6]],.024,gold,1)
 p=along(e,w,.368)
 diamond((p.x,p.y-.356,p.z+.057),.095,.154,.49)
 part('10   /   Grip '+str(s))
 rot=down.to_track_quat('Z','Y') if s<0 else Quaternion(Y,.22)
 # gloved fist
 oval(h,(.252,.214,.288),hide,rot,28)
 for j in range(4):
  t=(j-1.5)*.112;ctr=h+(down*t if s<0 else V((t,-.033,0)))
  if s<0:
   n=V((.405,-.793,.399)).normalized()
   side=down.cross(n).normalized()
   p=[ctr+n*.033+side*.189,ctr+n*.176+side*.188,ctr+n*.203+side*.01,ctr+n*.12-side*.121,ctr-side*.12]
  else:p=[ctr+V((0,-.109,.093)),ctr+V((0,-.208,-.024)),ctr+V((0,-.164,-.143)),ctr+V((0,0,-.188)),ctr+V((0,.028,-.088))]
  tube(p,[.089,.083,.077,.072,.051],hide,5,16)
  oval(p[1],(.073,.069,.081),bronze,n=16)
 if s<0:tube([h+V((.109,.003,.108)),h+V((.211,-.068,.026)),h+V((.24,-.183,-.042)),h+V((.088,-.202,-.11))],[.115,.103,.088,.061],leather,4,18)
 else:tube([h+V((-.143,.018,.155)),h+V((-.218,-.087,.096)),h+V((-.181,-.212,.021)),h+V((-.062,-.229,-.04))],[.11,.095,.083,.067],leather,4,18)
# sword with grip at pivot
sw=part('11   /   GELGIT')
sw.location=handpos
axis=-down;normal=V((.317,-1,.12));tang=axis.cross(normal).normalized();norm=tang.cross(axis)
sw.rotation_euler=Matrix([tang,-norm,axis]).transposed().to_euler()
band((0,0,-.386),(0,0,.363),.089,.095,leather)
for j in range(16):ring((0,0,-.323+.043*j),.095,.095,.012,iron if j%4 else aged,.022)
for a in [.343,-.369]:
 band((0,0,a-.056),(0,0,a+.05),.117,.103,gold)
 ring((0,0,a),.118,.118,.012,edge)
diamond((0,-.05,.509),.132,.144,.74)
loft([(.375,.075,.071,0,0),(.497,.196,.112,0,0),(.687,.002,.001,0,0)],aged,count=4,bev=.009)
for s in [-1,1]:
 def M(p):return mirror(p,s)
 poly(M([(.0,-.067,-.138),(.158,-.067,-.274),(.326,-.067,-.287),(.458,-.067,-.235),(.599,-.067,-.084),(.551,-.067,-.318),(.454,-.067,-.407),(.322,-.067,-.418),(.175,-.067,-.485),(0,-.067,-.718)]),gold,.134,.023)
 for f in [-1,1]:
  def wing(p,r,m):tube([(s*x,f*.078,z) for x,z in p],r,m,4,12,axis=Z,flat=.52)
  wing([(.082,-.388),(.188,-.304),(.417,-.285),(.582,-.128)],[.036,.057,.043,.003],edge)
  wing([(.087,-.527),(.176,-.398),(.388,-.368),(.491,-.341)],[.018,.029,.026,.002],bronze)
  wing([(.093,-.536),(.194,-.426),(.341,-.419),(.418,-.394)],[.003,.029,.016,.002],edge)
  wing([(.097,-.59),(.201,-.496),(.351,-.476),(.411,-.448)],[.007,.031,.022,.001],aged)
diamond((0,-.089,-.376),.141,.207,.9)
cross=[(-.456,.217),(-.61,.157),(-.772,.207),(-.869,.17),(-1.568,.133),(-2.455,.096),(-2.792,.064),(-3.123,.001)]
for s in [-1,1]:
 for f in [-1,1]:
  for l,h,m in [(0,.42,iron),(.42,.814,steel),(.814,1,white)]:
   strips=[]
   for z,w in cross:
    strips.extend([(s*w*k,f*w*{0:.366,.42:.303,.814:.147,1:0}[k],z) for k in (l,h)])
   mesh('Fuller',strips,[(i,i+1,i+3,i+2) if s*f>0 else (i+2,i+3,i+1,i) for i in range(0,len(strips)-2,2)],m,False)
for f in [-1,1]:
 tube([(0,f*w*.369,z) for z,w in cross[1:-1]],[.019,.024,.021,.017,.012,.001],light,1,8)
 for z,w in [(-1.26,.086),(-2.141,.062)]:
  for s in [-1,1]:
   tube([(0,.06*f,z+.163),(s*w,.059*f,z),(0,.053*f,z-.154)],[.014,.019,.008],gem,1)
# windblown cape
part('12   /   Stormweave')
def cape(a,t):
 w=1.246+.462*t*t
 x=a*w+.613*t*t+.203*sin(t*4)
 y=.416+1.033*t+.498*t*t+.123*sin(15*a+4*t)*(.62+.88*t)+.194*cos(4*a+2*t)
 z=4.48-.16*a*a-t*(3.99-.213*sin(a*7)-.44*a*a-.135*sin(a*14+t))
 return (x,y,z)
rows=[[cape(k/45-1,1-i/50) for k in range(91)] for i in range(51)]
mesh('Cape',sum(rows,[]),[(i,i+1,i+92,i+91) for i in range(4550) if i%91!=90],navy)
for t in [.944,.966,.99]:tube([cape(k/55-1,t) for k in range(111)],.014,gold,1,8)
for s in [-1,1]:
 for a in [1,.94]:tube([cape(a*s,k/80) for k in range(81)],.019,aged,1,8)
head.rotation_euler.z=-.157
