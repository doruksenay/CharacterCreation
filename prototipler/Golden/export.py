import bpy as b
from mathutils import Matrix,Vector
scene=b.context.scene
hero=b.data.objects['KOZSOY']
groups=list(hero.children)
for m in b.data.materials:
 if m.use_nodes:
  for l in list(m.node_tree.links):
   if l.to_socket.name in ('Normal','Base Color'):m.node_tree.links.remove(l)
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
def out(name):
 b.ops.export_scene.gltf(filepath='/workspace/Golden/'+name+'.glb',use_selection=True,export_format='GLB',export_animations=False,export_cameras=False,export_lights=False,export_texcoords=False,export_yup=True)
out('Kozsoy')
s=next(g for g in groups if g.name.startswith('11'))
s.parent=None;s.location=Vector((0,0,0));s.rotation_euler=(0,0,0);s.scale=(.25,.25,.25);select([s]+list(s.children))
out('Gelgit')
