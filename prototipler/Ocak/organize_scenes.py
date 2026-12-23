"""Make all four combinations available as selectable native Blender scenes."""
import bpy as b
from pathlib import Path
from mathutils import Vector
base=b.context.scene
base.name='01  |  Kül ve Orak'
hero=b.data.objects['KOZSOY']
shared=b.data.collections.new('00  |  Ortak')
holder={k:b.data.collections.new(n) for k,n in [('M','Mercan zırhı'),('K','Kül Nöbeti zırhı'),('W1','Gelgit'),('W2','Orak')]}
lookup={}
for o in hero.children:
 c=next((v for k,v in holder.items() if o.name.startswith(k)),shared)
 for m in [o,*o.children]:
  lookup[m.name]=c
for o in list(base.collection.objects):
 collection=lookup.get(o.name,shared);collection.objects.link(o)
 base.collection.objects.unlink(o);o.hide_render=False;o.hide_viewport=False
def configure(scene,armor,weapon):
 for col in (shared,holder[armor],holder[weapon]):scene.collection.children.link(col)
 scene.camera=b.data.objects['Ash' if weapon=='W2' else 'Sword']
 scene.render.resolution_x=1200 if weapon=='W2' else 1100
 scene.render.resolution_y=1380;scene.cycles.samples=40
 scene.unit_settings.scale_length=.25
 scene.render.filepath='//render/'+armor+'-'+weapon+'.png'
configure(base,'K','W2')
for title,arm,weapon in [('02  |  Kül ve Gelgit','K','W1'),('03  |  Mercan ve Orak','M','W2'),('04  |  Mercan ve Gelgit','M','W1')]:
 scene=base.copy();scene.name=title
 for group in list(scene.collection.children):scene.collection.children.unlink(group)
 configure(scene,arm,weapon)
for screen in b.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active
   sp.region_3d.view_location=Vector((-.8,-.45,4.06));sp.region_3d.view_distance=13
   sp.region_3d.view_rotation=base.camera.rotation_euler.to_quaternion()
   sp.shading.color_type='MATERIAL';sp.shading.show_cavity=True;sp.overlay.show_overlays=False
for scene in b.data.scenes:
 print(scene.name,len(scene.objects),scene.camera.name,flush=True)
 assert len(scene.collection.children)==3
 assert (any(o.name.startswith('W1') for o in scene.objects))!=(any(o.name.startswith('W2') for o in scene.objects))
 assert (any(o.name.startswith('K1_') for o in scene.objects))!=(any(o.name.startswith('M03_') for o in scene.objects))
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).parent/'Gecit.blend'),compress=True)
