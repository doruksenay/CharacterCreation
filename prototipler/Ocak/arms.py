handpos=V((-1.636,-1.396,4.11));shaft=V((-.422,-.139,.896)).normalized()
def fit(g):
 orient(g,shaft);g.location=handpos
 return g
def wrap(z1,z2,r,m,n,direction=1):
 rows=[]
 for i in range(n*22+1):
  t=i/(n*22);a=direction*tau*n*t;z=z1+(z2-z1)*t
  rows.append([(k*sin(a),-k*cos(a),z+u*(z2-z1)/n) for k,u in [(r-.005,0),(r,.08),(r,.913),(r-.004,1.021)]])
 surface(rows,m,'Binding',.003,0)
def grip():
 band((0,0,-.334),(0,0,.335),.066,.066,umber)
 wrap(-.308,.265,.070,hide,12)
 for z in [-.327,.327]:
  band((0,0,z-.018),(0,0,z+.018),.081,.081,aged)
for s in [-1,1]:
 a=V((s*1.091,0,5.873));e=V((1.328*s,-.03,4.69));h=handpos if s<0 else V((1.428,-.456,3.313))
 v=(h-e).normalized();w=h-v*(.303 if s<0 else .308)
 part('A1_Sleeve'+str(s))
 tube([a,along(a,e,.36),along(a,e,.75),e,along(e,w,.26),w],[.332,.328,.26,.239,.261,.168],capeM,5,30)
 for i in range(9):
  p=along(a,e,.48+.062*i);d=.317-i*.0083
  tube([p-Z*.063,p+V((0,rr(-.02,.02),.011)),p+Z*.069],[d*.87,d,d*.98],capeM,3,24)
 for t in [.605,.788,.971]:
  p=along(a,e,t);u=(e-a).normalized()
  band(p,p+u*.053,.329-(t-.6)*.157,.324-(t-.6)*.157,leather)
 part('A2_Armour'+str(s))
 oval(e,(.291,.284,.296),coal)
 for i,(t,t2,r1,r2) in enumerate([(0,.25,.321,.296),(.23,.756,.311,.232),(.744,.93,.247,.199),(.92,1.083,.211,.213)]):
  p,q=along(e,w,t),along(e,w,t2)
  band(p,q,r1,r2,ash if i%2 else coal)
  band(p,p+v*.033,r1+.012,r1+.012,ridge)
  band(q-v*.019,q,r2+.007,r2+.01,aged)
 for t,r in [(.34,.31),(.648,.263),(.866,.231)]:
  p=along(e,w,t);band(p,p+v*.077,r,r-.01,umber)
  band(p+v*.033,p+v*.049,r+.003,r,bronze)
  for f in [-1,1]:stud(p+f*X*r+v*.042,.026,aged)
 tube([w,h-v*.208,h-v*.123],[.166,.18,.152],umber,3,24)
 if s>0:
  part('A3_Free')
  oval(h+Z*.064,(.186,.167,.263),umber,Quaternion(Y,-.23))
  for i in range(4):
   x=h.x+(i-1.5)*.089;z=h.z+.011*abs(i-1)
   pts=[(x,h.y-.061,z+.04),(x,h.y-.139,z-.037),(x-.024,h.y-.121,z-.165),(x-.058,h.y-.055,z-.225),(x-.087,h.y+.018,z-.206)]
   tube(pts,[.057,.054,.047,.046,.034],leather,3,14)
   for j in range(1,3):oval(pts[j],(.049,.063,.058),ash,n=14)
  tube([h+V((-.065,-.04,.124)),h+V((-.161,-.084,.072)),h+V((-.193,-.122,-.035)),h+V((-.165,-.158,-.109))],[.084,.073,.062,.046],leather,4,16)
  oval(h+V((.127,-.065,.105)),(.096,.122,.167),coal,Quaternion(Y,-.15))
right=fit(part('G1_Grip'))
# Local Z is the shared handle axis. Glove faces follow the contact cylinder.
oval((-.032,.179,.012),(.169,.106,.23),umber,n=32)
oval((-.066,.257,-.012),(.149,.067,.187),coal,n=24)
for j,(z,size) in enumerate([(.161,.055),(.052,.056),(-.055,.052),(-.151,.045)]):
 def path(ang,r):return V((r*sin(ang),-r*cos(ang),z+.007*sin(ang+.7)))
 a=[-2.86,-2.474,-2.152,-1.78,-1.29,-.88,-.46,-.05,.42,.92,1.38,1.78,2.111]
 pathpts=[path(x,.069+size+k) for x,k in zip(a,[.062,.051,.026,.007,.0,0,0,0,0,0,0,0,0])]
 tube(pathpts,[size*x for x in (1.24,1.19,1.09,1.049,1,1,1,1,1,1,.976,.94,.72)],umber,3,16,axis=Z)
 for start,end in [(-2.478,-1.376),(-1.27,-.249),(-.164,.727),(.82,1.524)]:
  rows=[]
  for k in range(10):
   u=k/9;ang=start+u*(end-start)
   rows.append([path(ang,.069+size*(1.749+.39*cos(i*pi/10))+.021*max(0,-ang-1.42))+Z*(size*.86*sin(i*pi/10)) for i in range(-5,6)])
  surface(rows,ash if j%2 else iron,'Finger lame',.009,.0019)
  trim(rows[-1],.004,ridge,1,6)
 stud(path(-1.778,.069+size*2.16),.014,aged)
# thumb opposite curled index
tube([(.064,.204,.082),(.143,.123,.15),(.165,.009,.193),(.13,-.107,.17),(.059,-.193,.115),(-.043,-.198,.066)],[.094,.088,.078,.07,.062,.047],hide,4,18)
tube([(.183,.071,.169),(.193,.011,.196),(.171,-.095,.193)],[.065,.063,.047],coal,4,14)
tube([(.138,-.137,.19),(.085,-.203,.148),(.012,-.221,.106)],[.057,.054,.04],ash,4,14)
stud((.118,-.212,.163),.016,aged)
oval((-.031,-.22,.078),(.054,.04,.043),iron,Quaternion(Y,-.42),20)
