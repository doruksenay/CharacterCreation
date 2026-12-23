root=group('Black Pass')
# backdrop
sky=material('Stormfront','787977')
nt=sky.node_tree;ns=nt.nodes;link=nt.links.new
coord=ns.new('ShaderNodeTexCoord');c=ns.new('ShaderNodeTexNoise');c.inputs['Scale'].default_value=4.41;c.inputs['Detail'].default_value=7
link(coord.outputs['Generated'],c.inputs[0])
ramp=ns.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position=.23;ramp.color_ramp.elements[0].color=(.041,.057,.071,1)
ramp.color_ramp.elements[1].position=.734;ramp.color_ramp.elements[1].color=(.993,.874,.726,1)
t=ramp.color_ramp.elements.new(.473);t.color=(.277,.328,.365,1)
em=ns.new('ShaderNodeEmission');link(c.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],em.inputs[0]);link(em.outputs[0],ns.get('Material Output').inputs[0])
sky.cycles.emission_sampling='NONE'
mesh('Sky',[(-72,31,-21),(71,31,-21),(71,31,33),(-72,31,33)],[(0,1,2,3)],sky,False)
slate=material('Black rock','252629',.17,.8,6,.54)
dust=material('Basalt','494947',.21,.667,11,.66)
scoria=material('Ember','ff6f24',0,.4,0,0,4.9)
scoria.cycles.emission_sampling='NONE'
fog=material('Mountain','4e5152',0,.81,4)
def rock(x,y,z,w,d,h,m):
 N=8;rows=[]
 a=rr(.18,.37)
 for j,t in enumerate([-.87,.14,.72,1]):
  row=[]
  for i in range(N):
   f=rr(.71,1.04)*(1 if j<3 else .59)
   row.append((x+sin(i*tau/N+a)*w*f,y+cos(i*tau/N+a)*d*f,z+(t+rr(-.18,.15))*h))
  rows.append(row)
 rings('Basalt',rows,m,smooth=False,flip=True)
mesh('Earth',[(-25,-26,-.042),(25,-26,-.042),(25,24,-.042),(-25,24,-.042)],[(0,1,2,3)],slate,False)
for i in range(64):
 x=rr(-24,33);y=rr(12,22);w=rr(1.35,3.6);h=rr(1.5,3.5)+min(7,abs(x-1.78)*.789)
 rock(x,y,-1,w,2.25,h,fog)
for i in range(38):
 x=rr(-13,13);y=rr(5,11)
 rock(x,y,-1,rr(.71,1.6),1.235,rr(1.53,2.451)+max(0,abs(x+1)-3)*.772,slate)
for i in range(228):
 x=rr(-6,6);y=rr(-4,5.5);w=rr(.046,.75)
 rock(x,y,-.13,w,w*.87,max(.126,rr(.161,.367)*(abs(x)*.59)),R.choice([slate,dust]))
for i in range(240):
 x=rr(-6,6);y=rr(-3,4.78)
 rock(x,y,0,.084,.07,rr(.017,.076),R.choice([slate,dust]))
for x,y in [(-5.65,5.9),(5.74,5.1),(4.465,4.714)]:
 loft([(-.7,.085,.085,x,y),(8.9,.055,.055,x,y)],walnut,bev=.017)
 rows=[]
 for j in range(28):
  row=[]
  for i in range(20):
   f=i/19;t=j/27
   row.append((x+f*1.197+t*.4,y+.17*sin(f*8+2*t)+t*.37,8.73-t*(4.975+sin(f*6)*.18+rr(-.24,.24)*t**14)))
  rows.append(row)
 surface(rows,red,'Pennon')
for j in range(186):
 x=rr(-6,6);z=rr(.02,7.6)*(rr(.05,1) if j%3 else 1);y=rr(.46,8)
 p=V((x,y,z));trim([p,p+V((rr(.002,.061),0,rr(.018,.086)))],rr(.004,.014),scoria,1,5)
