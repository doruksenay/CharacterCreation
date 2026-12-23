"""Build the Vaşra head and its short fur from an implicit surface in millimetres.
Run with numpy, scipy, scikit-image and fast-simplification."""
import numpy as np,fast_simplification as fs
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
import struct
rng=np.random.default_rng(8312)
def blend(a,b,r):
 h=np.maximum(r-abs(a-b),0)/r
 return np.minimum(a,b)-h*h*r*.25
def unit(d):
 return d/np.maximum(1e-6,np.linalg.norm(d,axis=-1,keepdims=True))
def field(x,y,z):
 x=abs(x)
 def ell(cx,cy,cz,a,b,c,roll=0,yaw=0,tilt=0):
  X=x-cx;Y=y-cy;Z=z-cz
  if roll:X,Y=X*np.cos(roll)+Y*np.sin(roll),Y*np.cos(roll)-X*np.sin(roll)
  if yaw:X,Z=X*np.cos(yaw)+Z*np.sin(yaw),Z*np.cos(yaw)-X*np.sin(yaw)
  if tilt:Y,Z=Y*np.cos(tilt)+Z*np.sin(tilt),Z*np.cos(tilt)-Y*np.sin(tilt)
  return (np.sqrt((X/a)**2+(Y/b)**2+(Z/c)**2)-1)*min(a,b,c)
 h=ell(0,32,4,107,114,106)
 # The jaw, occipital ridge, sternomastoid and shoulder ruff share one isosurface.
 h=blend(h,ell(0,-71,-40,91,145,88,0,0,.467),39)
 h=blend(h,ell(0,-151,-88,102,129,91,0,0,.325),23)
 h=blend(h,ell(0,-224,-115,145,68,115,0,0,.11),29)
 h=blend(h,ell(62,-147,-65,38,113,53,.21,0,.503),17)
 h=blend(h,ell(0,-132,-7,68,126,49,0,0,.406),27)
 h=blend(h,ell(0,-93,51,43,80,32,0,0,.593),21)
 h=blend(h,ell(0,-179,-20,61,114,48,0,0,.34),12)
 h=blend(h,ell(0,65,45,99,79,77),22)
 h=blend(h,ell(0,-20,47,86,61,75),17)
 h=blend(h,ell(77,4,59,37,54,52,-.56,-.58),21)
 h=blend(h,ell(79,-14,31,50,30,55,-.6,-.5),15)
 h=blend(h,ell(51,68,96,49,24,32,.39,-.28),15)
 h=blend(h,ell(0,21,123,26,66,26,0,0,-.56),11)
 h=blend(h,ell(0,-51,112,43,28,49),14)
 h=blend(h,ell(0,-31,114,58,31,41),11)
 h=blend(h,ell(23,-22,145,32,30,33,-.39,-.31),8)
 h=blend(h,ell(0,-1,154,26,23,30),8)
 # slant the sockets, leave a lid around the eyes
 h=-blend(-h,ell(46,43,121,22.9,10.4,27,.327,-.27),5)
 # mouth line and philtrum
 h=-blend(-h,ell(20,-46+.10*x,155,33,2.7,24,.06,-.58),2)
 h=-blend(-h,ell(0,-26,178,2.5,17,6),2)
 # tapered ears with inset pinnae
 a=np.clip((y-74)/137,0,1);outside=x-(72+53*a**.83)
 ear=np.sqrt(outside**2+(z-13+14*a+outside*.29)**2*2.7)-46*(1-a**1.32)-2
 ear=np.maximum(ear,np.maximum(68-y,y-212))
 cavity=np.sqrt((outside+3)**2+(z-38+14*a+outside*.29)**2*2.8)-36*(1-a**1.34)-.5
 ear=-blend(-ear,np.maximum(cavity,103-y),4)
 h=blend(h,ear,12)
 return h
origin=np.array([-168,-309,-259])
step=2
x,y,z=[a.astype('f') for a in np.ogrid[-168:170:2,-309:237:2,-259:204:2]]
volume=gaussian_filter(field(x,y,z),.69)
v,f,_,_=marching_cubes(volume,0,gradient_direction='ascent')
v,f=fs.simplify(v*step+origin,f,target_count=59200)
# triangle winding
if (np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])*v[f[:,0]]).sum()<0:f=f[:,::-1]
n=np.zeros(v.shape);e=np.eye(3)*1.4
for i in range(3):n[:,i]=field(*(v+e[i]).T)-field(*(v-e[i]).T)
n=unit(n)
def smooth(k):return np.clip(k,0,1)**2*(3-2*np.clip(k,0,1))
def coat(v):
 x,y,z=v.T;x=abs(x)
 x=x+.67*np.sin(y*.38+z*.5)+.51*np.cos(z*1.23+y*1.1)
 y=y+1.31*np.sin(x*.21+z*.11)+.6*np.sin(z*.44)
 def disk(a,b,c,r,s,t):return ((x-a)/r)**2+((y-b)/s)**2+((z-c)/t)**2
 def mix(mask,col):
  m=np.expand_dims(np.clip(mask,0,1),1);p[:]=p*(1-m)+m*np.asarray(col)
 p=np.tile([176.,116.,63.],(len(x),1))
 mix(smooth((x-45)/62)*.8,[127,84,56])
 mix(smooth((84-z)/118)*.82,[96,69,50])
 mix(smooth((-y-13)/60),[200,173,134])
 mix(smooth((x-69)/41)*smooth((35-y)/69),[210,182,135])
 mix(smooth((1.25-disk(0,-37,155,63,46,53))*2.4),[244,222,180])
 mix(smooth((1.13-disk(50,42,118,36,33,43))*2.9),[237,201,140])
 a=y-42-(x-46)*.249
 eye=np.sqrt(((x-46)/28)**2+(a/13)**2+((z-113)/49)**2)
 mix(smooth((1.26-eye)*3.45),[33,24,20])
 mix(smooth((4.4-abs(x-23+.45*(y-31)))/2)*smooth((38-y)/10)*smooth((y+10)/16)*smooth((z-94)/19),[56,37,26])
 # forehead and cheeks
 for i in range(4):
  curve=5+15*i+(y-87)*(.22+i*.096)+3.6*np.cos(y*.092+i)+np.maximum(0,96-z)*.11
  width=(5.5-i*.34)*(1-((y-117+i*4)/49)**2)
  mix(smooth((width-abs(x-curve)+1.2)/2.1)*smooth((z-40)/53)*smooth((y-61)/18),[55,36,25])
 for i in range(4):
  curve=35-18*i+.14*(x-80)+8*np.cos(z*.06+i*.8)+np.maximum(0,92-z)*.19
  mix(smooth((6-abs(y-curve))/3)*smooth((x-48-i*2)/32)*smooth((z+57)/44),[51,33,25])
 # Faint rosettes transition into a ringed mantle and a pale bib.
 neck=smooth((-y+27)/113)
 arc=z-.39*y
 pepper=.47*np.sin(.165*y+.136*z+.052*x)+.13*np.sin(.422*x+.871*y)
 band=np.cos(.12*y-.053*z+1.416*np.sin(.078*x)+pepper)+.3*np.cos(.196*z+.106*y)
 mix(neck*.88,[145,104,68])
 mix(neck*smooth((.37-band)*1.12)*smooth((92-arc)/85),[55,39,28])
 mix(neck*smooth((.994-band)*.69)*.081,[217,194,149])
 mix(smooth((arc-49)/69)*smooth((85-x)/56)*smooth((-y+16)/57),[220,200,162])
 mix(smooth((x-22)/32)*smooth((76-z)/47)*smooth((z+146)/79)*smooth((y+52)/24)*smooth((106-y)/63)*smooth((.8-band)*.91),[63,40,24])
 mix(smooth((y-12)/46)*smooth((128-y)/38)*smooth((-z-12)/52)*smooth((.314-band)*1.58),[60,38,23])
 # ear rims and back patches
 ear=smooth((y-82)/29)*smooth((x-54)/21)*smooth((61-z)/27)
 mix(ear,[45,30,24])
 mix(ear*smooth((z-6+(x-95)*.31)/9)*smooth((31-abs(x-80-.39*(y-90))-(y-104)*.21)/7),[136,81,68])
 mix(ear*smooth((-z-3)/10)*smooth((1-disk(100,145,-14,19,29,23))*3),[233,214,174])
 mix(smooth((3.5-abs(y+46-.1*x))/2.6)*smooth((z-129)/10)*smooth((51-x)/9),[28,18,17])
 mix(smooth((3.3-x)/3)*smooth((z-164)/6)*smooth((-y-8)/9),[47,29,22])
 mix(smooth((1.14-disk(0,-1,178,23,13,17))*3),[50,29,25])
 return p
color=coat(v)
color*=rng.uniform(.938,1.063,size=(len(v),1))
def write(h,v,n,col,f):
 h.write(struct.pack('<II',len(v),len(f)*3))
 for a,d in [(v*.001,'<f4'),(n,'<f4'),(np.clip(col,0,255),'u1'),(f,'<u4')]:
  h.write(np.array(a,dtype=d).tobytes())
  h.write(bytes(-h.tell()%4))
h=open('vasra.bin','wb')
write(h,v,n,color,f)
verts=v[f];area=np.linalg.norm(np.cross(verts[:,1]-verts[:,0],verts[:,2]-verts[:,0]),axis=1)
s=rng.choice(len(f),132000,p=area/area.sum());alpha=rng.dirichlet([1,1,1],len(s))
q=(verts[s]*alpha[:,:,None]).sum(axis=1);norm=unit((n[f[s]]*alpha[:,:,None]).sum(axis=1))
x,y,z=q.T
retain=~(((abs(x)<24)&(y<12)&(z>167))|((z>92)&(np.abs(abs(x)-46)<24)&(np.abs(y-43-.24*(abs(x)-46))<11))|((y< -35)&(z>148)&(abs(x)<50)))
q=q[retain];norm=norm[retain];x,y,z=q.T;num=len(x)
ear=np.clip((y-106)/30,0,1)*np.clip((abs(x)-54)/20,0,1)
ruff=smooth((abs(x)-59)/35)*smooth((46-y)/39)
ruff*=smooth((y+186)/106)
mane=smooth((-y+29)/102)
length=(6+ruff*36+ear*8+np.clip((y-184)/28,0,1)*24+smooth((-y-42)/33)*14+16*mane)*rng.uniform(.48,1.29,num)
d=np.stack([x*.007, -.73-mane*1.63+np.clip((y-36)/52,0,1)*1.55+ear*1.8,-.87+ear*.73-mane*.39],axis=1)
d=unit(d-norm*(d*norm).sum(1)[:,None]+norm*.28+rng.normal(0,.126,d.shape))
w=unit(np.cross(d,norm+rng.normal(0,.33,d.shape)))*rng.uniform(.26,1.13,(num,1))
tip=q+d*length[:,None]
vf=np.stack([q-w-norm*.31,q+w-norm*.31,tip],1).reshape(-1,3)
nf=np.repeat(unit(norm*.86+d*.14+rng.normal(0,.09,d.shape)),3,axis=0)
cf=coat(q)*rng.uniform(.72,1.25,(num,1))
cf=np.repeat(cf,3,axis=0);cf[2::3]*=1.13
ids=np.arange(3*num).reshape(-1,3)
flip=(np.cross(w,d)*norm).sum(1)<0
ids[flip]=ids[flip,::-1]
write(h,vf,nf,cf,ids)
h.close()
