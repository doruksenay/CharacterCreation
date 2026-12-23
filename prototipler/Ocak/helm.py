head=part('H1_Helm')
head.rotation_euler.z=-.14
# Recessed vision slot, separate bevor and fluted crown
loft([(6.12,.309,.272,0,0),(6.77,.434,.419,0,-.05),(7.04,.399,.467,0,-.08),(7.34,.336,.291,0,-.046)],pitch,sub=3)
def helmet(x,y,z,a):
 return x,y-.069*max(0,cos(a))**16,z-.102*max(0,cos(a))**6
loft([(6.927,.459,.538,0,-.022),(7.083,.463,.532,0,-.015),(7.327,.419,.451,0,.014),(7.496,.292,.342,0,.052),(7.597,.055,.102,0,.056)],ash,'Skull',96,6,fn=helmet)
for z,r,m in [(6.936,.018,ridge),(6.966,.008,aged),(7.081,.007,coal)]:
 trim([helmet(.461*sin(i*tau/100),-.023-.54*cos(i*tau/100),z,i*tau/100) for i in range(101)],r,m,1)
for s in [-1,1]:
 def M(p):return mirror(p,s)
 for i in range(1,6):
  a=i*.259
  P=[helmet(w*sin(a)*s,y-d*cos(a),z,a) for w,d,y,z in [(.46,.537,-.022,7.005),(.468,.534,-.015,7.093),(.422,.458,.01,7.322),(.302,.354,.052,7.491),(.055,.102,.056,7.598)]]
  tube(P,[.003,.014,.021,.017,.002],ash,4,8)
 for i in range(6):
  a=.245+i*.246;rivet(helmet(.46*sin(a)*s,-.025-.542*cos(a),7.028,a),.019)
 # articulated side hinges and cheek deflectors
 poly(M([(.321,-.431,6.879),(.428,-.293,7.019),(.484,-.184,6.803),(.455,-.186,6.392),(.333,-.356,6.245),(.265,-.468,6.493)]),coal,.237,.015)
 for x,r,m in [(.441,.137,coal),(.475,.114,aged),(.493,.095,ash),(.528,.035,gold)]:
  disk((x*s,-.116,6.879),s*X,r,.038,m)
 # ridged horn
 ps=M([(.366,.011,7.175),(.536,.059,7.235),(.674,.165,7.323),(.772,.288,7.477),(.791,.371,7.67),(.75,.393,7.877),(.668,.352,8.028)])
 order=interp([(*p,w) for p,w in zip(ps,[.159,.146,.121,.097,.064,.031,.001])],8)
 tube(ps,[.155,.147,.119,.093,.064,.031,.001],horn,8,30,flute=.026)
 for i in range(2,39):
  a,c=order[i:i+2];w=a[-1]
  if i<9 or i%2==0:
   f=1.154 if i<9 else 1+rr(.01,.063)
   band(a[:3],c[:3],w*f,c[-1]*(f-.026),aged if i in (2,3,8,15) else (coal if i<9 else horn2),.002)
def jaw(a,t):
 k=cos(a);f=max(0,k)
 return V(((.354+.094*t)*sin(a),-.033-(.365+.149*t)*k-(.121+.086*t)*f**9,6.184+.641*t+.083*(1-f*f)-.061*f**9))
loft([(6.158,.332,.33,0,-.03),(6.68,.408,.455,0,-.029)],pitch,count=64)
rows=[[jaw(i*tau/112,j/12) for i in range(113)] for j in range(13)]
surface(rows,ash,'Bevor',.029,.006)
for t,r,m in [(1,.017,ridge),(.944,.007,coal),(.016,.019,ridge),(.072,.007,aged)]:
 trim([jaw(i*tau/128,t) for i in range(129)],r,m,1)
for s in [-1,1]:
 for i in range(6):
  a=s*(.203+i*.118);t0=.209+.032*i;t1=.81-.019*i
  def slot(angle,t):return jaw(angle,t)+V((sin(angle)*.029,-cos(angle)*.03,0))
  p=[slot(a,j/10*(t1-t0)+t0) for j in range(11)]
  tube(p,[.004]+[.020]*9+[.004],pitch,1,10,flat=.4,axis=X)
  trim([slot(a+s*.034,t) for t in [t0+.033,(t0+t1)/2,t1-.021]],.004,ridge)
 for i in range(4):rivet(jaw(s*(.21+.29*i),.126)-Y*.012,.016)
for s in [-1,1]:
 row=[]
 for x in [0,.024,.039]:
  row.append([(s*x*w,y+x*.63,z) for w,y,z in [(.24,-.525,6.13),(1,-.609,6.333),(.9,-.76,6.767),(1.37,-.649,6.854),(1,-.612,7.074),(.91,-.472,7.303),(.79,-.242,7.512),(.1,.056,7.627)]])
 surface(row,ridge,'Nasal ridge',.024,.005)
trim([(0,-.655,6.84),(0,-.634,7.04),(0,-.479,7.314),(0,-.247,7.513),(0,.023,7.626),(0,.34,7.513),(0,.479,7.226),(0,.532,6.914)],.024,aged,4)
# upstanding gorget
part('H2_Gorget')
for j in range(5):
 z=5.89+j*.106
 loft([(z,.716-j*.047,.558-j*.029,0,0),(z+.15,.612-j*.049,.499-j*.024,0,0)],iron,bev=.009)
 ring((0,0,z+.012),.716-j*.047,.559-j*.029,.012,aged if j%2==0 else ash)
