import bpy as b
from pathlib import Path
scene=b.context.scene
hero=b.data.objects['KOZSOY']
groups=list(hero.children)
for o in hero.children_recursive:o.hide_viewport=False;o.hide_render=False
for m in b.data.materials:
 if m.use_nodes:
  for l in list(m.node_tree.links):
   if l.to_socket.name in ('Normal','Base Color','Roughness'):m.node_tree.links.remove(l)
def select(objs):
 b.ops.object.select_all(action='DESELECT')
 for obj in objs:obj.select_set(True)
 b.context.view_layer.objects.active=objs[0]
for group in groups:
 objs=list(group.children)
 select(objs)
 b.ops.object.convert(target='MESH')
 b.ops.object.join()
 obj=b.context.object;obj.name=group.name+' mesh'
 print(obj.name,len(obj.data.polygons),flush=True)
hero.scale=(.25,.25,.25)
select([hero]+list(hero.children_recursive))
b.ops.export_scene.gltf(filepath='/tmp/arsenal.glb',use_selection=True,export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_texcoords=False,export_yup=True)
