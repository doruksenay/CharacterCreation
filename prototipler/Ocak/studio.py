def look(o,t):o.rotation_euler=(V(t)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(pos,c,pow,size,t=(0,0,4.6),h=0):
 l=b.data.lights.new('Softbox','AREA');o=b.data.objects.new('Softbox',l);scene.collection.objects.link(o);o.location=pos
 l.shape='RECTANGLE' if h else 'DISK';l.energy=pow;l.size=size;l.color=rgb(c);look(o,t)
 if h:l.size_y=h
 return o
lamp((-4,-5,9.4),'ffecd5',714,3.85,h=4.6)
lamp((4.6,-3,5.4),'abc7da',341,2.7,h=6)
lamp((2.74,2.76,8.21),'ffe2b9',2440,2.7)
lamp((-4.8,2.6,5.51),'bbd7f7',1520,1.4,h=5)
lamp((1,-3,1.3),'ffc589',72,3.6)
world=b.data.worlds.new('Overcast');scene.world=world;world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.112,.137,.165,1)
scene.render.engine='CYCLES';scene.cycles.use_denoising=False;scene.cycles.max_bounces=3
scene.cycles.diffuse_bounces=1;scene.cycles.glossy_bounces=2;scene.cycles.sample_clamp_indirect=3
scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
def camera(name,pos,t,lens):
 cam=b.data.cameras.new(name);cam.lens=lens;o=b.data.objects.new(name,cam);scene.collection.objects.link(o);o.location=pos;look(o,t);return o
cams=[camera('Ash',(-3.88,-20,4.75),(-1.09,0,4.01),76),camera('Sword',(-4.38,-18.86,4.81),(-.729,0,4.013),72),camera('Visor',(-3.47,-7.74,6.41),(0,-.08,6.48),73),camera('Grip',(-3.224,-5.971,4.789),(-1.51,-1.387,4.147),78),camera('Field',(-3.9,-14,5.4),(-1.055,-.32,5.655),67)]
for ii,cam in enumerate(cams):
 cam.data.dof.use_dof=True;cam.data.dof.focus_distance=(cam.location-V([(-.55,-.774,4.172),(-.55,-.774,4.172),(0,-.563,6.98),(-1.65,-1.477,4.073),(-.558,-.627,5.622)][ii])).length;cam.data.dof.aperture_fstop=[.517,.517,1.19,1.734,.62][ii]
def show(i):
 alt=i==1 or os.environ.get('SET','')=='M'
 blade=i in (1,3)
 for o in hero.children:
  h=(o.name.startswith('W1') and not blade) or (o.name.startswith('W2') and blade) or (o.name.startswith('M') and not alt) or (o.name.startswith('K') and alt)
  if h:o.hide_render=True;o.hide_viewport=True
  else:o.hide_render=False;o.hide_viewport=False
  for child in o.children:child.hide_render=h;child.hide_viewport=h
 scene.camera=cams[i]
 scene.render.resolution_y=int(os.getenv('SIZE','660'));scene.render.resolution_x=int(scene.render.resolution_y*[.87,.807,.94,1.23,1.30][i]);scene.cycles.samples=int(os.getenv('SS','4'))
show(0)
if os.getenv('SAVE'):
 b.ops.wm.save_as_mainfile(filepath=str(here/'Ocak.blend'),compress=True)
for i in os.environ.get('SHOTS','0').split(','):
 if i=='-':break
 show(int(i));scene.render.filepath=os.environ.get('PREF','/tmp/trylook')+i+'.png'
 b.ops.render.render(write_still=True)
