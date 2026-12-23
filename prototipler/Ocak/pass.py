# Material response. Scuffed coating and exposed base metal on the ridges
for mat in [ash,iron,ridge,coal,aged,bronze,gold,blue,sea,silver,steel,leather,umber,hide,walnut,capeM,red,navy,cloth]:
 nt=mat.node_tree;ns=nt.nodes;link=nt.links.new;bs=ns.get('Principled BSDF')
 def node(k,x=0,y=0):
  n=ns.new('ShaderNode'+k);n.location=(x,y);return n
 def calc(op,l,r):
  n=node('Math',-233,430);n.operation=op
  for s,t in zip(n.inputs,[l,r]):
   if isinstance(t,(float,int)):s.default_value=t
   else:link(t,s)
  return n.outputs[0]
 tex=node('TexCoord',-1450,0)
 def noise(f,stretch,details):
  scale=node('VectorMath',-1290,340);scale.operation='MULTIPLY';scale.inputs[1].default_value=stretch;link(tex.outputs['Object'],scale.inputs[0])
  noise=node('TexNoise',-1070,350);noise.inputs['Scale'].default_value=f;noise.inputs['Detail'].default_value=details;noise.inputs['Roughness'].default_value=.666;link(scale.outputs[0],noise.inputs[0]);return noise.outputs[0]
 metal=bs.inputs['Metallic'].default_value>.3
 dirt=noise(16,(1,1,1),6)
 ro=calc('ADD',calc('MULTIPLY',calc('SUBTRACT',dirt,.5),.89),bs.inputs['Roughness'].default_value+.039)
 if metal:
  brush=noise(18,(.92,1.44,13.79),2.7)
  scrape=calc('MAXIMUM',calc('GREATER_THAN',brush,.765),calc('GREATER_THAN',noise(24,(8.11,.76,.96),2.6),.796))
  colors=node('MixRGB',-199,690);link(scrape,colors.inputs[0]);colors.inputs[2].default_value=(.526,.474,.391,1)
  link(bs.inputs['Base Color'].links[0].from_socket,colors.inputs[1]);link(colors.outputs[0],bs.inputs['Base Color'])
  ro=calc('SUBTRACT',ro,calc('MULTIPLY',scrape,.19))
  bump=node('Bump',-174,-459);bump.inputs['Strength'].default_value=.386;bump.inputs['Distance'].default_value=.008;bump.invert=True
  link(calc('ADD',calc('MULTIPLY',brush,.341),scrape),bump.inputs['Height']);link(bs.inputs['Normal'].links[0].from_socket,bump.inputs['Normal']);link(bump.outputs[0],bs.inputs['Normal'])
 link(ro,bs.inputs['Roughness'])
