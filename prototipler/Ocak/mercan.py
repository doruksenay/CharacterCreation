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
