import bpy as b,os
from pathlib import Path
scene=b.context.scene;hero=b.data.objects['KOZSOY']
cams=[b.data.objects[n] for n in ['Ash','Sword','Visor','Grip','Field']]
for o in b.data.objects:
 if o.name=='Earth':o.location.z=.063
 if o.name.startswith('Basalt') and o.type=='MESH':
  m=o.modifiers.new('Fractured edges','BEVEL');m.width=.026;m.segments=2
for a in ['Ember','Stormfront']:
 b.data.materials[a].cycles.emission_sampling='NONE'
for m in b.data.materials:
 if not m.use_nodes:continue
 bs=m.node_tree.nodes.get('Principled BSDF')
 if not bs or bs.inputs['Metallic'].default_value<.45:continue
 nt=m.node_tree;link=nt.links.new
 src=bs.inputs['Base Color']
 if not src.links:continue
 geo=nt.nodes.new('ShaderNodeNewGeometry');curve=nt.nodes.new('ShaderNodeValToRGB')
 curve.color_ramp.elements[0].position=.33;curve.color_ramp.elements[0].color=(.116,.081,.047,1)
 curve.color_ramp.elements[1].position=.62;curve.color_ramp.elements[1].color=(1.39,1.37,1.31,1)
 mid=curve.color_ramp.elements.new(.506);mid.color=(.86,.85,.846,1)
 link(geo.outputs['Pointiness'],curve.inputs[0])
 combine=nt.nodes.new('ShaderNodeMixRGB');combine.blend_type='MULTIPLY';combine.inputs[0].default_value=.846
 link(src.links[0].from_socket,combine.inputs[1]);link(curve.outputs[0],combine.inputs[2]);link(combine.outputs[0],src)
for s,cam in enumerate(cams):
 cam.data.dof.aperture_fstop=[.735,.702,1.23,2,.93][s]
def frame(i):
 for o in hero.children:
  h=(o.name.startswith('W1') and i not in (1,3)) or (o.name.startswith('W2') and i in (1,3)) or (o.name.startswith('M') and i!=1) or (o.name.startswith('K') and i==1)
  for child in [o,*o.children]:child.hide_render=h;child.hide_viewport=h
 scene.camera=cams[i];height=[1310,1120,895,850,1020][i]
 scene.render.resolution_y=height;scene.render.resolution_x=int(height*[.87,.807,.94,1.23,1.3][i]);scene.cycles.samples=[14,12,12,12,15][i]
 scene.render.filepath='/tmp/flook'+str(i)+'.png'
frame(0)
b.context.preferences.filepaths.save_version=0
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).parent/'Sahne.blend'),compress=True)
for i in os.getenv('ORDER','4301'):
 frame(int(i))
 b.ops.render.render(write_still=True)
