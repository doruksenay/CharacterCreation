sword=fit(part('W1_Gelgit'))
grip()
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
for o in list(sword.children):
 if o.name.startswith(("Ferrule","Binding")) and min(v.co.z for v in o.data.vertices)>=-.336 and max(v.co.z for v in o.data.vertices)<=.336:continue
 for v in o.data.vertices:
  p=v.co
  p.x*=-.888;p.z=-p.z+(.203 if p.z<0 else .0)
band((0,0,.337),(0,0,.556),.079,.091,aged)
ring((0,0,.402),.092,.092,.011,gold)
scythe=fit(part('W2_Tirpan'))
grip()
for a,c in [(-2.296,-.332),(.332,3.209)]:band((0,0,a),(0,0,c),.064,.066,walnut)
for a,c in [(-1.61,-.33),(.329,1.874),(2.577,3.171)]:
 band((0,0,a),(0,0,c),.067,.067,umber)
 wrap(a,c-.092,.077,burlap if a<2 else umber,round((c-a)*10),-1)
for z,r,d,mat in [(-2.288,.092,.124,iron),(-2.184,.087,.094,aged),(-1.669,.082,.056,aged),(1.896,.081,.074,aged),(2.492,.086,.091,iron),(2.572,.087,.059,aged),(3.06,.107,.191,iron),(3.201,.128,.217,ash),(3.376,.11,.099,coal)]:
 band((0,0,z),(0,0,z+d),r,r-.003,mat)
 for a in [z,z+d]:ring((0,0,a),r,r,.008,ridge)
# Hooked heel and spear spike
def forged(outline,depth=.112):
 poly([(x,-depth*.5,z) for x,z in outline],ash,depth,.008)
forged([(-.076,-2.23),(.076,-2.23),(.28,-2.657),(.144,-2.853),(-.448,-3.08),(.07,-2.624)])
for f in [-1,1]:
 poly([(-.04,f*.066,-2.244),(.19,f*.066,-2.642),(-.429,f*.066,-3.071),(.074,f*.066,-2.62)],silver,.006,.003)
 trim([(0,f*.077,-2.222),(.18,f*.077,-2.634),(-.421,f*.077,-3.059)],[.017,.013,.001],white,1)
# Steel sickle blade bent to a deep hook. Inner bevel, fuller and spine.
profile=[(.044,3.327,.086,.069),(.343,3.271,.076,.072),(.603,3.187,.101,.063),(.694,3.147,.148,.062),(.96,2.992,.142,.052),(1.212,2.731,.13,.044),(1.407,2.431,.094,.032),(1.548,2.035,.055,.017),(1.579,1.658,.001,.001)]
curve=interp(profile,7)
for f in [-1,1]:
 sections=[]
 for i,(x,z,w,t) in enumerate(curve):
  q=V((x,0,z));v=V((curve[min(len(curve)-1,i+1)][0]-curve[max(0,i-1)][0],0,curve[min(len(curve)-1,i+1)][1]-curve[max(0,i-1)][1])).normalized()
  normal=v.cross(Y)
  sections.append([V((-1,1,1))* (q+normal*(w*k)+Y*(t*d*f)) for k,d in [(-1,0),(-.6,.77),(-.23,.94),(-.018,.74),(.23,1),(.77,.81),(1,0)]])
 for i,m in enumerate([white,silver,coal,iron,silver,ridge]):
  surface([a[i:i+2] for a in sections],m,'Moon bevel',flip=f==1)
 trim([r[4] for r in sections[2:]],.0045,ridge,1,5)
forged([(0,3.299),(.25,3.428),(.648,3.352),(.955,3.508),(.759,3.263),(.708,3.047),(.55,3.241),(.155,3.21)])
for f in [-1,1]:
 trim([(.16,.064*f,3.352),(.63,.064*f,3.299),(.907,.064*f,3.473)],[.022,.037,.001],silver,1)
 trim([(.648,f*.064,3.3),(.703,f*.064,3.067)],[.037,.001],white,1)
for z,r,h in [(3.412,.09,.12),(3.529,.151,.34)]:band((0,0,z),(0,0,z+h),r,.002 if h>.2 else .123,ridge)
loft([(3.446,.071,.066,0,0),(3.558,.173,.133,0,0),(3.911,.001,.001,0,0)],silver,count=4,bev=.002)
for f in [-1,1]:
 disk((0,.09*f,3.314),Y*f,.139,.071,coal);disk((0,.153*f,3.314),Y*f,.104,.031,aged)
 disk((0,.182*f,3.314),Y*f,.078,.021,iron)
 stud((0,.204*f,3.314),.038,ridge)
