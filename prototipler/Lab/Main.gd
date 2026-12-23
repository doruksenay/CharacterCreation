extends Node3D
const SWORD=preload("res://Gelgit.glb")
var heroes=[]
var players=[]
var swords=[]
var rigs=[]
var clips=["Idle","Walk","Slash"]
var step=0
var jaw=0.0
func _ready():
 var cam=Camera3D.new()
 add_child(cam)
 cam.position=Vector3(0,1.27,5.28)
 cam.look_at(Vector3(-0.12,0.98,0))
 cam.fov=30
 var env=Environment.new()
 env.ambient_light_source=Environment.AMBIENT_SOURCE_COLOR
 env.ambient_light_color=Color(0.8,0.9,1)
 env.ambient_light_energy=0.7
 cam.environment=env
 var light=DirectionalLight3D.new()
 add_child(light)
 light.rotation_degrees=Vector3(-34,32,0)
 light.light_energy=1.4
 for n in ["Insan","Ayelfi","Kozsoy"]:
  var hero=load("res://"+n+".glb").instantiate()
  add_child(hero)
  hero.position.x=(heroes.size()-1)*1.43
  heroes.append(hero)
  var rig=hero.find_children("*","Skeleton3D")[0]
  rigs.append(rig)
  var hook=BoneAttachment3D.new()
  rig.add_child(hook)
  hook.bone_name="hand_r"
  var sword=SWORD.instantiate()
  hook.add_child(sword)
  sword.rotation=Vector3(1.86 if n=="Kozsoy" else 2.51,0,-0.44)
  swords.append(sword)
  var player=hero.find_children("*","AnimationPlayer")[0]
  players.append(player)
  print(n, " bones=",rig.get_bone_count()," clips=",player.get_animation_list())
  if n=="Insan": hero.print_tree_pretty()
  for clip in clips: player.get_animation(clip).loop_mode=Animation.LOOP_LINEAR
  player.play(clips[step])
 var hint=Label.new()
 add_child(hint)
 hint.position=Vector2(48,44)
 hint.text="K I Y I   M U H A F I Z L A R I     /     3 beden   •   1 kılıç\n\nBoşluk   Hareket        K   Kılıç        O   Omuz        Ç   Çene        ← →   Döndür"
 hint.add_theme_font_size_override("font_size",19)
 if "--test" in OS.get_cmdline_user_args(): await verify()
func _process(delta):
 for hero in heroes: hero.rotate_y(Input.get_axis("ui_left","ui_right")*delta*1.9)
func jaw_set(value):
 for h in heroes:
  var mesh=h.find_child("Face")
  mesh.set_blend_shape_value(0,value)
  assert(is_equal_approx(mesh.get_blend_shape_value(0),value))
func _unhandled_key_input(e):
 if not e.pressed or e.echo: return
 if e.keycode==KEY_SPACE:
  step=(step+1)%3
  for p in players:p.play(clips[step],0.16)
 if e.keycode==KEY_K:
  for s in swords:s.visible=not s.visible
 if e.keycode==KEY_O:
  for h in heroes:
   var m=h.find_child("Pads")
   m.visible=not m.visible
 if e.unicode in [231,199,74,106]:
  jaw=1.0-jaw
  jaw_set(jaw)
func verify():
 var err=0.0
 var count=0
 var heights=[10.,10.,10.]
 var min_z=[10.,10.,10.]
 var max_z=[-10.,-10.,-10.]
 await get_tree().process_frame
 for value in [0.,0.5,1.]:jaw_set(value)
 for clip in clips:
  for p in players:
   p.play(clip)
   p.pause()
  for j in range(41):
   for p in players:p.seek(p.current_animation_length*j/41.0,true)
   await get_tree().process_frame
   for i in 3:
    var rig=rigs[i]
    var idx=rig.find_bone("hand_r")
    assert(idx>=0)
    var target=rig.global_transform*rig.get_bone_global_pose(idx)
    err=max(err,target.origin.distance_to(swords[i].global_position))
    var tip=swords[i].global_transform*Vector3(0,.905,0)
    heights[i]=min(heights[i],tip.y)
    min_z[i]=min(min_z[i],tip.z)
    max_z[i]=max(max_z[i],tip.z)
    count+=1
 print("tip min y ",heights," tip min z ",min_z," tip max z ",max_z)
 print("SAMPLES ",count," max offset (m) ",err)
 get_tree().quit(0 if err<0.001 and heights.min()>0.02 and count==369 and max_z.min()>0.9 else 1)
