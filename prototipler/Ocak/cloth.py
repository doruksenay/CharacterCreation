# windblown cape
part('12   /   Stormweave')
def cape(a,t):
 w=1.246+.462*t*t
 x=a*w+.613*t*t+.203*sin(t*4)
 y=.416+1.033*t+.498*t*t+.123*sin(15*a+4*t)*(.62+.88*t)+.194*cos(4*a+2*t)
 z=4.48-.16*a*a-t*(3.99-.213*sin(a*7)-.44*a*a-.135*sin(a*14+t))
 return (x,y,z)
rows=[[cape(k/45-1,1-i/50) for k in range(91)] for i in range(51)]
mesh('Cape',sum(rows,[]),[(i,i+1,i+92,i+91) for i in range(4550) if i%91!=90],capeM)
for t in [.944,.966,.99]:tube([cape(k/55-1,t) for k in range(111)],.011,bronze,1,8)
for s in [-1,1]:
 for a in [1,.94]:tube([cape(a*s,k/80) for k in range(81)],.019,aged,1,8)
