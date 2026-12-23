import os
def look(o,where):o.rotation_euler=(V(where)-o.location).to_track_quat('-Z','Y').to_euler()
def lamp(pos,c,pow,size,t=(0,0,3.7),shape='DISK'):
 l=b.data.lights.new('Studio','AREA');o=b.data.objects.new('Softbox',l);scene.collection.objects.link(o);o.location=pos
 l.shape=shape;l.energy=pow;l.size=size;l.color=rgb(c);look(o,t);return o
lamp((-4.7,-5.3,9.4),'ffdfbe',857,4.3)
lamp((4.7,-2.9,6.5),'9cdffe',444,3.15)
lamp((2.4,2.9,8.21),'ffe4ae',1650,2.53)
lamp((-4,1.6,4.8),'6ad4ff',670,2.1)
lamp((0,-3,1),'ffbf90',69,3.4)
world=b.data.worlds.new('Velvet');scene.world=world;world.use_nodes=True;world.node_tree.nodes.get('Background').inputs[0].default_value=(.024,.039,.052,1)
scene.render.engine='CYCLES';scene.cycles.samples=int(os.environ.get('SAMPLES','5'));scene.cycles.use_denoising=False;scene.cycles.max_bounces=5
scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
def camera(name,pos,t,lens):
 cam=b.data.cameras.new(name);cam.lens=lens;o=b.data.objects.new(name,cam);scene.collection.objects.link(o);o.location=pos;look(o,t);return o
cams=[camera('Portrait',(-2.65,-6.86,5.57),(0,-.27,5.13),64),camera('Guardian',(-4.5,-18.3,4.63),(-.363,-.206,3.18),78),camera('Regalia',(-4.65,-10.2,4.9),(0,-.22,4.04),59)]
for i,c in enumerate(cams):
 c.data.dof.use_dof=True;c.data.dof.focus_distance=(c.location-V((0,-.64,[5.52,3.4,4.4][i]))).length;c.data.dof.aperture_fstop=[.53,.44,.48][i]
if os.environ.get("SAVE"):
 scene.camera=cams[1];scene.render.resolution_x=1500;scene.render.resolution_y=1900;scene.cycles.samples=64;b.ops.wm.save_as_mainfile(filepath="/workspace/Golden/Kozsoy.blend",compress=True);scene.cycles.samples=int(os.environ.get("SAMPLES",5))
for i in os.environ.get('CAMS','0').split(','):
 i=int(i);scene.camera=cams[i]
 h=int(os.environ.get('SIZE',540));scene.render.resolution_y=h;scene.render.resolution_x=int(h*[1,.79,1.14][i])
 scene.render.filepath=os.environ.get('DEST','/tmp/look')+str(i)+'.png'
 b.ops.render.render(write_still=True)
