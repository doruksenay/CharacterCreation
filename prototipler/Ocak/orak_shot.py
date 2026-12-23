import bpy as b,os
from mathutils import Vector as V,Matrix
from math import radians as rad
scene=b.context.scene
scythe=next(g for g in b.data.objects['KOZSOY'].children if g.name.startswith('W2'))
for o in b.data.objects:
 if o.type=='MESH':o.hide_render=o.parent!=scythe
 if o.type=='LIGHT':o.hide_render=True
scythe.location=(0,-.29,0)
scythe.rotation_euler=(Matrix.Rotation(rad(57),3,'Y')@Matrix.Rotation(rad(180),3,'Z')).to_euler()
b.ops.mesh.primitive_cube_add(size=2,location=(0,.6,0))
back=b.context.object;back.scale=(7,.4,5)
back.data.materials.append(b.data.materials['Black rock'])
def light(pos,col,power,size):
 l=b.data.lights.new('Reflector','AREA');l.energy=power;l.color=col;l.shape='RECTANGLE';l.size=size;l.size_y=1.9
 o=b.data.objects.new('Lamp',l);scene.collection.objects.link(o);o.location=pos
 o.rotation_euler=(-V(pos)).to_track_quat('-Z','Y').to_euler()
light((1,-1.91,5.2),(1,.86,.72),718,6)
light((-3,-4.6,-1.3),(.69,.81,1),281,3.3)
light((6,-2,-2),(1,.94,.893),462,1.3)
cam=b.data.objects['Grip'];cam.data.dof.use_dof=False;cam.data.type='ORTHO';cam.data.ortho_scale=7.615;cam.location=(.488,-10,.136)
cam.rotation_euler=(rad(90),0,0);scene.camera=cam
scene.render.resolution_x=1140;scene.render.resolution_y=836;scene.cycles.samples=14
scene.render.filepath='/tmp/flook5.png'
b.ops.render.render(write_still=True)
