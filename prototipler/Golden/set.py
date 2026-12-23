root=group('Vault')
lit=material('Ring flame','ffad45',.27,.24,0,0,2.25)
coal=material('Embers','ff6416',0,.4,0,0,4.9)
pale=material('Stars','ffd896',0,.4,0,0,3.65)
# stage
loft([(-.43,20,20,0,0),(-.271,20,20,0,0)],marble,count=96)
loft([(-.354,4.2,4.2,0,0),(-.135,4.176,4.176,0,0),(-.098,3.969,3.969,0,0),(.04,3.892,3.892,0,0)],stone,count=128,bev=.012)
for r,z,m,w in [(4.168,-.155,gold,.035),(3.968,-.085,bronze,.024),(3.872,.032,gold,.025),(3.666,.041,aged,.014),(3.534,.043,gold,.011),(2.954,.043,bronze,.023),(2.87,.046,gold,.013),(2.32,.043,bronze,.011),(2.11,.043,aged,.008)]:
 ring((0,0,z),r,r,w,m,N=160)
for j in range(32):
 a=tau*j/32;polypts=[(u*sin(a+v),-u*cos(a+v),.047) for u,v in [(3.52,0),(3.23,.079),(2.972,0),(3.23,-.079),(3.52,0)]]
 tube(polypts,.014,aged,1,6)
 tube([(k*sin(a),-k*cos(a),.046) for k in [3.12,3.382]],.015,gold,1)
# behind, hall
loft([(-2,30,30,0,0),(15,30,30,0,0)],stone,count=72)
for i in range(22):
 a=i*tau/22+pi/22;x=11*sin(a);y=11*cos(a)
 if y<0:continue
 loft([(-.29,.9,.89,x,y),(1.28,.896,.886,x,y),(1.55,.746,.736,x,y),(1.86,.524,.533,x,y),(12,.53,.539,x,y)],iron,count=16,bev=.035)
 for z in [1.23,1.65,7.8,8.09]:ring((x,y,z),.831 if z<2 else .564,.834 if z<2 else .561,.045,aged)
 for h in [-1,1]:
  u=x+.47*sin(-a+h*.465);v=y-.469*cos(-a+h*.465)
  band((u,v,1.901),(u,v,7.77),.033,.033,lit)
cx=1.028;cy=4.36;cz=4.207
def orbit(a,w,y=cy):return (cx+w*sin(a),y,cz+w*cos(a))
for w,r,m in [(3.725,.069,bronze),(3.613,.016,lit),(3.388,.016,aged),(3.334,.035,aged),(3.257,.013,lit)]:
 tube([orbit(i*tau/192,w) for i in range(193)],r,m,1,12,axis=Y)
for i in range(96):
 a=i*tau/96
 if i%6==0:
  tube([orbit(a+k,w) for k,w in [(0,3.845),(.056,3.487),(0,3.052),(-.056,3.487),(0,3.845)]],.024,aged,1)
  stud(orbit(a,3.485),.054,lit)
 else:tube([orbit(a,3.409),orbit(a,3.527 if i%2 else 3.598)],.012,aged,1)
for i in range(264):
 ang=rr(0,tau);z=rr(.05,8.6);x=rr(-5.7,5.7);y=rr(1.83,9.31)
 p=V((x,y,z));tube([p,p+V((rr(-.016,.016),0,rr(.009,.043)))],rr(.002,.012),R.choice([lit,coal,pale]),1,5)
