import bpy as b,os
sc=b.context.scene
for m in b.data.materials:
 if hasattr(m,'cycles'):m.cycles.emission_sampling='NONE'
sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=2;sc.cycles.sample_clamp_indirect=2
sc.render.threads_mode='FIXED';sc.render.threads=4
for k in os.environ.get('SHOTS','1,0,2').split(','):
 i=int(k);sc.camera=b.data.objects[['Portrait','Guardian','Regalia'][i]]
 sc.cycles.samples=int(os.getenv('SAMPLES',[14,16,12][i]));sc.camera.data.dof.aperture_fstop=[.89,.8,.86][i]
 sc.render.resolution_y=int(os.getenv('SIZE',[1060,1500,1040][i]))
 sc.render.resolution_x=int(sc.render.resolution_y*[1,.79,1.14][i])
 sc.render.filepath='/tmp/HQlook'+k+'.png'
 b.ops.render.render(write_still=True)
