part('K1_Ash')
def cusp(x,y,z,a):
 return (x,y-.056*max(0,cos(a))**18,z-.149*max(0,cos(a))**6)
loft([(3.413,.623,.436,0,0),(3.943,.694,.478,0,0),(4.496,.625,.476,0,0),(5.192,.816,.594,0,0),(5.81,.938,.546,0,0),(6.072,.601,.392,0,0)],pitch,sub=5)
for i in range(4):
 z=4.021+.191*i;w=.73+.041*i;d=.535+.041*i
 loft([(z,w+.032,d+.031,0,0),(z+.086,w,d,0,0),(z+.279,w+.024,d+.031,0,0)],ash if i%2 else iron,sub=3,fn=cusp)
 plate(z+.008,z+.039,w+.032,d+.035,ridge,fn=cusp)
 for s in [-1,1]:
  for a in [.667,1.109]:
   rivet(cusp(s*(w+.019)*sin(a),-(d+.025)*cos(a),z+.083,a),.024)
loft([(4.77,.859,.658,0,0),(4.983,.922,.702,0,0),(5.342,.961,.719,0,0),(5.572,.961,.674,0,0),(5.884,.86,.541,0,0),(6.06,.625,.457,0,0)],ash,'Fluted breast',72,5,fn=cusp)
for i in range(3):
 plate(4.777+i*.048,4.801+i*.048,.884+i*.009,.677+i*.009,[ridge,coal,aged][i],fn=cusp)
for s in [-1,1]:
 def M(points):return mirror(points,s)
 for i in range(6):
  a=.142*i+.083
  ps=[cusp(w*sin(a*f)*s,-d*cos(a*f),z,a*f) for z,w,d,f in [(4.836,.905,.701,.55),(5.127,.957,.721,1),(5.407,.963,.718,1.13),(5.705,.93,.63,1.18),(5.945,.748,.538,1.32)]]
  tube(ps,[.005,.012,.022,.018,.002],ridge if i in [0,5] else ash,6,10)
 # leather straps from collar
 trim(M([(.83,-.341,5.946),(.827,-.487,5.665),(.791,-.441,5.32),(.692,-.428,4.881)]),.084,umber,4,10)
 for j in range(4):rivet((s*.804,-.553,5.67-.112*j),.021)
# baldric
path=[(-.649,-.382,4.373),(-.494,-.566,4.635),(-.314,-.732,4.883),(-.11,-.809,5.103),(.134,-.793,5.358),(.42,-.689,5.643),(.726,-.44,5.906),(.891,-.194,6.111),(.924,.261,6.102),(.756,.487,5.756),(.291,.712,5.2),(-.478,.574,4.647),(-.65,.361,4.321)]
path=list(map(V,interp(path,5)))
ax=V((.694,0,-.721))
rows=[[p+ax*(j*.106) for j in [-1,1]] for p in path]
surface(rows,umber,'Baldric',.061,.012)
for s in [-1,1]:
 trim([p+ax*.104*s for p in path],.014,hide,1)
 for j in range(2,29):
  pt=path[j]+ax*.078*s-.036*Y
  trim([pt,pt+(path[j+1]-path[j])*.57],.005,seam,1,5)
buckle((.127,-.865,5.353),.118,.156,-.795)
for j in [7,9,12,14]:rivet(path[j]-Y*.038,.02)
part('K2_Harness')
def slope(x,y,z,a):return x,y,z-.165*sin(a)
loft([(3.835,.752,.607,0,0),(4.169,.764,.603,0,0)],umber,bev=.019,fn=slope)
for i in [-1,1]:
 plate(3.986+.14*i,4.023+.14*i,.764,.618,hide,fn=slope)
 for j in range(-15,16):
  a=.091*j;t=a+.056
  trim([slope(.765*sin(k),-.61*cos(k),3.991+.104*i,k) for k in [a,t]],.006,seam,1,6)
buckle((-.141,-.668,4.028),.196,.137,-.192)
for a in [-1.19,-.82,.312,.529,.811,1.372,1.809,2.311,2.722,3.57,4.27]:
 x=.769*sin(a);y=-.632*cos(a);z=4-.162*sin(a)
 trim([(x,y,z-.173),(x*1.018,y*1.018,z),(x,y,z+.172)],.057,leather,3)
 for i in [-1,1]:stud((x*1.071,y*1.088,z+i*.095),.021,aged)
# pouch
for i in [0,1]:
 x=.504+i*.233;y=-.574+i*.121;z=3.447+.093*i
 loft([(z,.111,.081,x,y),(z+.037,.161,.105,x,y),(z+.374,.139,.096,x,y)],hide,bev=.023)
 loft([(z+.22,.159,.122,x,y),(z+.414,.148,.119,x,y)],leather,bev=.023)
 trim([(x,y-.115,z+.108),(x,y-.127,z+.29),(x,y-.119,z+.403)],.049,umber)
 rivet((x,y-.183,z+.209))
# shoulder bands
for s in [-1,1]:
 part('K3_Mantle_'+str(s))
 def cur(x,y,z,a):
  return x,y,z+.067*cos(2*a)+.039*s*sin(a)
 for i in range(4):
  x=(1.266-.048*i)*s;z=5.247+.182*i;r=.371+i*.04+.043*(s>0);d=r+.02
  loft([(z,r,d,x,0),(z+.039,r+.008,d+.008,x,0),(z+.224,r-.071,d-.03,x-.046*s,0),(z+.282,r-.181,d-.141,x-.079*s,0)],iron if i%2 else ash,'Lame',52,3,fn=cur)
  plate(z,z+.033,r+.018,d+.021,ridge,x,0,cur)
  plate(z+.056,z+.069,r+.014,d+.01,aged,x,0,cur)
  for a in [-1.106,-.596,.536,1.069]:rivet(cur(x+r*sin(a),-d*cos(a),z+.106,a),.025)
 loft([(5.98,.554,.564,s*1.086,0),(6.201,.499,.521,s*1.047,0),(6.331,.335,.435,s*.996,0),(6.372,.081,.171,s*.93,0)],ash,'Pauldron',64,4,fn=cur)
 plate(5.974,6.016,.562,.572,aged,s*1.086,0,cur)
# oxblood scarf
part('K4_Wool')
for j in range(5):
 z=5.937+j*.082
 def ripple(x,y,z,a):
  return x,y,z-.121*cos(a)+.036*sin(3*a+j*.717)
 loft([(z,.73-j*.051,.576-j*.015,0,0),(z+.062,.742-j*.051,.593-j*.015,0,0),(z+.138,.638-j*.041,.554-j*.018,0,0)],red,count=72,sub=3,fn=ripple)
# mantle hair clumps, rooted in collar and pointing down on shoulders
part('K5_Pelt')
fur=Bundle(pelt)
for s in [-1,1]:
 oval((s*.674,.123,6.206),(.599,.54,.332),pelt[1],Quaternion(Y,.18*s))
 for j in range(510):
  a=rr(-.79,2.71);u=rr(0,1);x=.721+.455*sin(a);y=.044-.44*cos(a)
  base=V((s*(x-.137+.102*u),y*.799,6.386+.095*sin(a*1.96+.6)-u*.264+rr(-.05,.048)))
  outward=V((s*(.236+.165*sin(a)),-.327*cos(a),.142-.289*u))
  sideways=V((rr(-.058,.057),rr(-.052,.058),rr(-.083,.077)))
  end=base+outward+sideways-Z*rr(.135,.335);end.x+=s*.116
  mid=base+outward*.846+V((0,0,rr(.054,.143)));idx=R.choice([1,2,3,3,4,4,5,6])
  ps=[base,base.lerp(mid,.59)+Z*.041,mid,mid.lerp(end,.5)+Z*.059,end]
  fur.strip(ps,[.047,.049,.039,.021,.0002],idx,5)
  for k in range(6):
   vec=V((rr(-.076,.076),rr(-.103,.103),rr(-.044,.04)))
   fur.strip([p+vec+sideways*t*.242 for t,p in enumerate(ps)],[.005,.005,.004,.002,.0003],min(7,idx+R.choice([-1,0,1,2])),3)
fur.done('Wolf pelt')
# split skirt, chainmail trim
part('K6_Skirts')
def fald(a,t):
 r=.724+.219*t+(.021+.038*t)*sin(15*a+.67*t)
 z=3.994-t*(1.134+.069*cos(6*a)+.19*(1-cos(a)))
 return (r*sin(a),-(r*.816)*cos(a),z)
rings('Gambeson',[[fald(a*tau/108,1-j/12) for a in range(108)] for j in range(13)],capeM,False)
links=Bundle([mail,ash,iron])
for j in range(12):
 for k in range(86):
  a=(k+(j%2)*.5)*tau/86
  x,y,z=fald(a,.586+j*.039);center=V((x*1.017,y*1.017,z))
  u=V((cos(a),sin(a),0));v=V((sin(a),-cos(a),0))
  ps=[center+.039*cos(t)*u+.036*sin(t)*(Z+v*(.491*(-1)**j)) for t in (i*tau/9 for i in range(10))]
  links.strip(ps,[.0088]*10,R.choice([0,0,1,2]),5)
links.done('Hauberk')
for s in [-1,1]:
 for i in range(4):
  x=(.662+.051*i)*s;z=3.529-.195*i;w=.317;d=.426
  def bend(x,y,z,a):return x,y,z+.121*s*sin(a)
  loft([(z,w,d,x,-.051),(z+.083,w,d,x,-.051),(z+.361,.291,.391,x-.042*s,-.035)],ash if i%2==0 else iron,'Tasset',40,2,bev=.012,fn=bend)
  plate(z,z+.031,w+.009,d+.013,ridge,x,-.051,bend)
  for j in [-.63,.59]:rivet((x+w*sin(j),-.051-d*cos(j),z+.072+.121*s*sin(j)),.027)
def rag(f,t):
 return (.064+.241*f+.192*sin(t*3.77)-.064*t,-.635-.203*t+.035*sin(5*f+1.094*t),3.92-t*(2.221+.042*sin(26*f)+.031*cos(13*f)-.486*abs(f+.183)))
rows=[[rag(i/32-1,1-j/27) for i in range(65)] for j in range(28)]
surface(rows,red,'Sash',.009)
for s in [-1,1]:
 trim([rag(.913*s,t/29) for t in range(30)],.008,aged,1)
for i in range(30):
 x=i/15-1
 trim([rag(x,.99),rag(x,1.009),rag(x,rr(1.02,1.071))],[.008,.007,.001],red,1,4)
