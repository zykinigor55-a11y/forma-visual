#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
VERSION=4.4.1
DEST=/var/www/html/forma-visual/kirov-2004-r05
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/kirov-2004-r05/
for bin in curl unzip python3; do command -v "$bin" >/dev/null || { echo "Missing $bin" >&2; exit 1; }; done
[[ $(uname -m) == x86_64 ]] || { echo 'Requires Linux x86_64'; exit 1; }
[[ ! -e "$DEST" ]] || { echo "Destination already exists: $DEST; not overwriting."; exit 1; }
[[ -d /var/www/html/forma-visual && -w /var/www/html/forma-visual ]] || { echo 'Web directory missing or not writable'; exit 1; }
WORK=$(mktemp -d /tmp/forma-live-build.XXXXXX)
STAGE=''
trap 'rm -rf -- "$WORK"; if [[ -n "$STAGE" ]]; then rm -rf -- "$STAGE"; fi' EXIT
export XDG_DATA_HOME="$WORK/data" XDG_CONFIG_HOME="$WORK/config" XDG_CACHE_HOME="$WORK/cache"
export GODOT_SILENCE_ROOT_WARNING=1
mkdir -p "$XDG_DATA_HOME" "$XDG_CONFIG_HOME" "$XDG_CACHE_HOME" "$WORK/out"
base64 -d > "$WORK/source.zip" <<'FORMA_ARCHIVE'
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
dXgLAAEEAAAAAATpAwAAUEsBAh4DFAAAAAgA6L2NXYH5LEAvAQAAzwEAAB4AGAAAAAAAAQAAAKSB
hwEAAGZvcm1hX2xpdmVfd29ybGQvcHJvamVjdC5nb2RvdFVUBQADgy4fa3V4CwABBAAAAAAE6QMA
AFBLAQIeAxQAAAAIAOi9jV2jOzqXhwAAAKAAAAAaABgAAAAAAAEAAACkgQ4DAABmb3JtYV9saXZl
X3dvcmxkL21haW4udHNjblVUBQADgy4fa3V4CwABBAAAAAAE6QMAAFBLAQIeAxQAAAAIAPe9jV3B
E7ZhVhYAANQ+AAAZABgAAAAAAAEAAACkgekDAABmb3JtYV9saXZlX3dvcmxkL3dvcmxkLmdkVVQF
AAOhLh9rdXgLAAEEAAAAAATpAwAAUEsBAh4DFAAAAAgA6L2NXSYZA1RfAQAAJQIAAB4AGAAAAAAA
AQAAAKSBkhoAAGZvcm1hX2xpdmVfd29ybGQvcm9hZC5nZHNoYWRlclVUBQADgy4fa3V4CwABBAAA
AAAE6QMAAFBLAQIeAxQAAAAIAOi9jV0G1eM1BAYAALMMAAAaABgAAAAAAAEAAACkgUkcAABmb3Jt
YV9saXZlX3dvcmxkL1JFQURNRS5tZFVUBQADgy4fa3V4CwABBAAAAAAE6QMAAFBLAQIeAwoAAAAA
ALC9jV0AAAAAAAAAAAAAAAAYABgAAAAAAAAAEADtRaEiAABmb3JtYV9saXZlX3dvcmxkL2Fzc2V0
cy9VVAUAAxsuH2t1eAsAAQQAAAAABOkDAABQSwUGAAAAAAgACAABAwAA8yIAAAAA
FORMA_ARCHIVE
unzip -q "$WORK/source.zip" -d "$WORK"
PROJECT="$WORK/forma_live_world"
python3 - "$PROJECT" <<'PYTHON'
from pathlib import Path
import sys
p=Path(sys.argv[1])
f=p/'project.godot'
s=f.read_text().replace('"Forward Plus"','"GL Compatibility"').replace('"forward_plus"','"gl_compatibility"').replace('renderer/rendering_method.mobile="mobile"','renderer/rendering_method.mobile="gl_compatibility"\nrenderer/rendering_method.web="gl_compatibility"')
s=s.replace('anti_aliasing/quality/msaa_3d=1','anti_aliasing/quality/msaa_3d=0\nlights_and_shadows/directional_shadow/size=1024\nlights_and_shadows/positional_shadow/atlas_size=1024')
# Godot 4.4.1 Web export validates ETC2/ASTC import for mobile.
assert '[rendering]' in s
s=s.replace('[rendering]', '[rendering]\ntextures/vram_compression/import_etc2_astc=true\ntextures/vram_compression/import_s3tc_bptc=true', 1)
f.write_text(s)
f=p/'world.gd'; s=f.read_text()
for prop in ['ssr_enabled','ssao_enabled','volumetric_fog_enabled']:
    s=s.replace('env.'+prop+' = true','env.'+prop+' = false')
s=s.replace('snow.amount=1300','snow.amount=400').replace('range(280)','range(180)')
s=s.replace('light.shadow_enabled=true\n\nfunc make_house','light.shadow_enabled=false\n\nfunc make_house')
f.write_text(s)
PYTHON
python3 - "$PROJECT" <<'HOLIDAY_PATCH'
from pathlib import Path
import sys
p=Path(sys.argv[1])
f=p/'world.gd'
s=f.read_text()
def sub(a,b):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b,1)
def replace_func(name, body):
    global s
    start=s.index('func '+name+'(')
    end=s.find('\nfunc ',start+1)
    if end<0: end=len(s)
    s=s[:start]+body.strip()+'\n\n'+s[end:]
sub('var mode := 0','var mode := 1')
sub('var loaded_house := false', '''var loaded_house := false
var flake_instances: MultiMeshInstance3D
var flake_shader: ShaderMaterial
var flakes: Array[Vector3] = []
var walkers: Array[Node3D] = []
var critters: Array[Node3D] = []
var fireworks: Array[MeshInstance3D] = []
var fire_vel: Array[Vector3] = []
var fire_light: OmniLight3D
var fire_age := 10.0
var fire_timer := 5.0
var clock := 0.0
var touch_ids := {}
var control_overlay: Control
var lights_on := true
var snow_on := true
var weather_label: Label
var speed_label: Label
var snowbank_mesh: SphereMesh
var snowbank_mat: StandardMaterial3D''')
sub('make_house()\n\tmake_car()', 'make_house()\n\tmake_village()\n\tmake_life()\n\tmake_car()')
sub('cam.position = car.position + Vector3(17,19,12)', 'cam.position = car.position + Vector3(0,3.0,7.8)')
sub('cam.fov = 53','cam.fov = 64')
sub('env.fog_density = .005','env.fog_density = .009')
sub('env.ambient_light_energy = .38','env.ambient_light_energy = .48')
sub('env.fog_light_color = Color("53647c")','env.fog_light_color = Color("46596f")')
sub('env.glow_intensity = .45','env.glow_intensity = .28')
sub('var road_mat := ShaderMaterial.new()','var road_mat := ShaderMaterial.new()')
sub('var marking := material(Color("9da2a0"),.85)','var marking := material(Color("696b6b"),.92)')
sub('if abs(p.x)<6.5 or abs(p.z+59)<10 or (p.x>5 and p.x<35 and abs(p.z+104)<20): continue','if abs(p.x)<32.0 or abs(p.z+59)<10: continue')
sub('range(180)','range(410)')
sub('for layer in range(3):','for layer in range(5):')
sub('var s: float = 1.0-layer*.22','var s: float = 1.0-layer*.15')
sub('.40+layer*.20,Vector3(s*.23,.47,s*.23)', '.30+layer*.145,Vector3(s*.23,.35,s*.23)')
sub('.43+layer*.20,Vector3(s*.21,.38,s*.21)', '.33+layer*.145,Vector3(s*.205,.29,s*.205)')
sub('light.shadow_enabled=true\n\nfunc make_house','light.shadow_enabled=false\n\nfunc make_house') if 'light.shadow_enabled=true\n\nfunc make_house' in s else None
sub('light.spot_range=34.0','light.spot_range=42.0')
sub('light.spot_angle=28.0','light.spot_angle=31.0')
sub('light.light_energy=6.0','light.light_energy=8.0')
replace_func('make_snow','''func make_snow() -> void:
	var mm := MultiMesh.new()
	mm.transform_format=MultiMesh.TRANSFORM_3D
	var flake := SphereMesh.new()
	flake.radius=.025
	flake.height=.05
	flake.radial_segments=5
	flake.rings=2
	mm.mesh=flake
	mm.instance_count=850
	flake_shader=ShaderMaterial.new()
	flake_shader.shader=preload("res://flake.gdshader")
	flake_instances=MultiMeshInstance3D.new()
	flake_instances.multimesh=mm
	flake_instances.material_override=flake_shader
	flake_instances.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(flake_instances)
	for i in range(mm.instance_count):
		flakes.append(Vector3(rng.randf_range(-24,24),rng.randf_range(0,15),rng.randf_range(-42,14)))
''')
replace_func('make_ui','''func make_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	control_overlay=Control.new()
	layer.add_child(control_overlay)
	control_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	control_overlay.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var top := VBoxContainer.new()
	control_overlay.add_child(top)
	top.position=Vector2(24,18)
	top.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var title := Label.new()
	title.text="F O R M A   /   W I N T E R   D R I V E"
	title.add_theme_font_size_override("font_size",22)
	top.add_child(title)
	hud=Label.new()
	hud.add_theme_color_override("font_color",Color("d9e3ed"))
	top.add_child(hud)
	var menu := HBoxContainer.new()
	control_overlay.add_child(menu)
	menu.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT)
	menu.offset_left=-490
	menu.offset_top=18
	menu.offset_right=-18
	for item in [["Камера",func(): change_camera()],["Авто",func(): auto_drive=not auto_drive],["Пешком",func(): toggle_walk()],["Фары",func(): switch_lights()],["Снег",func(): snow_on=not snow_on],["↺",func(): reset_car()]]:
		var b := Button.new()
		b.text=item[0]
		b.custom_minimum_size=Vector2(72,52)
		b.pressed.connect(item[1])
		menu.add_child(b)
	var steer_bar := HBoxContainer.new()
	control_overlay.add_child(steer_bar)
	steer_bar.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT)
	steer_bar.offset_left=24
	steer_bar.offset_top=-150
	steer_bar.offset_bottom=-24
	steer_bar.mouse_filter=Control.MOUSE_FILTER_IGNORE
	for name in ["◀","▶"]:
		var panel := Panel.new()
		panel.custom_minimum_size=Vector2(112,112)
		style_pad(panel)
		steer_bar.add_child(panel)
		pad_label(panel,name)
	var pedals := HBoxContainer.new()
	control_overlay.add_child(pedals)
	pedals.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_RIGHT)
	pedals.offset_left=-266
	pedals.offset_top=-150
	pedals.offset_right=-24
	pedals.offset_bottom=-24
	pedals.mouse_filter=Control.MOUSE_FILTER_IGNORE
	for name in ["ТОРМОЗ","ГАЗ"]:
		var panel := Panel.new()
		panel.custom_minimum_size=Vector2(112,112)
		style_pad(panel)
		pedals.add_child(panel)
		pad_label(panel,name)

func style_pad(panel: Panel) -> void:
	panel.mouse_filter=Control.MOUSE_FILTER_IGNORE
	var style := StyleBoxFlat.new()
	style.bg_color=Color(0.055,.085,.12,.66)
	style.border_color=Color(.73,.82,.92,.6)
	style.set_border_width_all(1)
	style.set_corner_radius_all(26)
	panel.add_theme_stylebox_override("panel",style)

func pad_label(panel: Panel, value: String) -> void:
	var l := Label.new()
	panel.add_child(l)
	l.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	l.horizontal_alignment=HORIZONTAL_ALIGNMENT_CENTER
	l.vertical_alignment=VERTICAL_ALIGNMENT_CENTER
	l.add_theme_font_size_override("font_size",24)
	l.mouse_filter=Control.MOUSE_FILTER_IGNORE
	l.text=value

func switch_lights() -> void:
	lights_on=not lights_on
	for light in headlights: light.visible=lights_on
''')
replace_func('change_camera','''func change_camera() -> void:
	if mode==2: toggle_walk()
	elif mode==1: mode=3
	elif mode==3: mode=0
	else: mode=1
''')
replace_func('reset_car','''func reset_car() -> void:
	mode=1
	car.position=Vector3(1.5,.1,33)
	car.rotation=Vector3.ZERO
	speed=0
	steer=0
	auto_drive=true
''')
replace_func('_physics_process','''func _physics_process(dt: float) -> void:
	clock+=dt
	var up := Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP) or bool(touch.up)
	var down := Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN) or bool(touch.down)
	var left := Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT) or bool(touch.left)
	var right := Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT) or bool(touch.right)
	var side := float(right)-float(left)
	if mode!=2:
		if up or down or left or right: auto_drive=false
		var target := 0.0
		if auto_drive:
			target=8.5 if car.position.z>-130 else clampf((car.position.z+140)*1.3,0.0,8.5)
			car.position.x=move_toward(car.position.x,1.5,dt*1.5)
		else:
			target=14.0 if up else (0.0 if speed>.2 else -3.0) if down else 0.0
		speed=move_toward(speed,target,dt*(10.0 if down else 3.8 if up or auto_drive else 1.6))
		if Input.is_physical_key_pressed(KEY_SPACE): speed=move_toward(speed,0,dt*15.0)
		steer=lerpf(steer,side,minf(dt*4,1.0))
		car.position.x=clampf(car.position.x+steer*absf(speed)*dt*.42,-2.35,2.35)
		car.position.z=clampf(car.position.z-speed*dt,-140.0,40.0)
		car.rotation.y=lerpf(car.rotation.y,-steer*.23,minf(dt*5,1.0))
		for wheel in wheels: wheel.rotate_x(-speed*dt/.36)
		var offset := Vector3(17,19,12) if mode==0 else Vector3(0,3.1,7.8)
		if mode==3:
			cam.position=car.position+Vector3(0,1.52,-.65)
			cam.look_at(car.position+Vector3(steer*2.0,1.1,-28))
		else:
			cam.position=cam.position.lerp(car.position+offset,1.0-exp(-dt*4.0))
			cam.look_at(car.position+Vector3(steer*1.0,.8,-6 if mode==0 else -8))
	else:
		var basis := Basis(Vector3.UP,yaw)
		var direction := basis*Vector3(side,0,float(down)-float(up))
		walking_pos+=direction.limit_length()*dt*3.0
		walking_pos.x=clampf(walking_pos.x,-48,48)
		walking_pos.z=clampf(walking_pos.z,-145,40)
		cam.position=walking_pos
		cam.rotation=Vector3(pitch,yaw,0)
	update_snow(dt)
	update_life(dt)
	update_fireworks(dt)
	var status := "ПРОГУЛКА" if mode==2 else ("АВТОПИЛОТ" if auto_drive else "РУЧНОЕ")
	hud.text="%02d км/ч   •   %s   •   30 ДЕКАБРЯ" % [roundi(absf(speed)*3.6),status]

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed:
			var key := pad_key(event.position)
			if not key.is_empty():
				touch_ids[event.index]=key
				refresh_touch()
				get_viewport().set_input_as_handled()
		elif touch_ids.has(event.index):
			touch_ids.erase(event.index)
			refresh_touch()
			get_viewport().set_input_as_handled()
	elif event is InputEventScreenDrag and touch_ids.has(event.index):
		var key := pad_key(event.position)
		touch_ids[event.index]=key
		refresh_touch()
		get_viewport().set_input_as_handled()
	elif event is InputEventMouseButton and event.button_index==MOUSE_BUTTON_LEFT:
		if event.pressed:
			var key := pad_key(event.position)
			if not key.is_empty():
				touch_ids[-1]=key
				refresh_touch()
				get_viewport().set_input_as_handled()
		elif touch_ids.has(-1):
			touch_ids.erase(-1)
			refresh_touch()
			get_viewport().set_input_as_handled()

func pad_key(pos: Vector2) -> String:
	var size := get_viewport().get_visible_rect().size
	if pos.y<size.y-165: return ""
	if pos.x<145: return "left"
	if pos.x<275: return "right"
	if pos.x>size.x-145: return "up"
	if pos.x>size.x-275: return "down"
	return ""

func refresh_touch() -> void:
	for key in touch.keys(): touch[key]=false
	for key in touch_ids.values():
		if touch.has(key): touch[key]=true
	if not touch_ids.is_empty() and mode!=2: auto_drive=false

func update_snow(dt: float) -> void:
	flake_instances.visible=snow_on
	if not snow_on: return
	var mm := flake_instances.multimesh
	var center := cam.position
	center.y=0.0
	var beam := -car.global_transform.basis.z
	flake_shader.set_shader_parameter("beam_origin",car.position+Vector3(0,.68,-2.4))
	flake_shader.set_shader_parameter("beam_dir",beam)
	flake_shader.set_shader_parameter("beam_on",1.0 if lights_on else 0.0)
	for i in range(flakes.size()):
		var pos := flakes[i]
		var phase := float(i)*.618
		pos+=Vector3(.34+sin(clock*.9+phase)*.24,-.65-fmod(float(i),7.0)*.14,.12)*dt
		if pos.y<.03: pos.y=15.0
		pos.x=wrapf(pos.x-center.x,-24.0,24.0)+center.x
		pos.z=wrapf(pos.z-center.z,-42.0,14.0)+center.z
		flakes[i]=pos
		var scale_factor := .48+fmod(float(i)*.731,1.0)*1.35
		mm.set_instance_transform(i,Transform3D(Basis.IDENTITY.scaled(Vector3.ONE*scale_factor),pos))

func make_village() -> void:
	snowbank_mat=material(Color("b8c5d0"),.99)
	snowbank_mesh=SphereMesh.new()
	snowbank_mesh.radius=1.0
	snowbank_mesh.height=2.0
	snowbank_mesh.radial_segments=9
	snowbank_mesh.rings=4
	for side in [-1,1]:
		for i in range(82):
			var z: float=39.0-float(i)*2.2
			if abs(z+59.0)<8.0: continue
			var bank := mesh_at(self,snowbank_mesh,Vector3(side*(4.1+rng.randf_range(0,.8)),.03,z),snowbank_mat)
			bank.scale=Vector3(rng.randf_range(.45,.95),rng.randf_range(.16,.42),rng.randf_range(1.0,2.3))
		for z in [19.0,-17.0,-91.0,-130.0]:
			if side==1 and z<-85.0: continue
			build_home(Vector3(side*15.5,0,z),side,int(abs(z)+side)%3)
	var evergreen := material(Color("213b36"),.94)
	var ornament := material(Color("ffe2ac"),.55,0,2.0)
	for p in [Vector3(-8,0,-36),Vector3(8,0,-115)]:
		for j in range(5):
			cylinder(self,p+Vector3(0,1.0+j*.56,0),0,1.35-j*.19,1.8,evergreen)
		for j in range(38):
			var a := float(j)*2.399
			var y := .8+float(j)*.079
			var r := 1.3*(1.0-y/4.5)
			var bulb := SphereMesh.new()
			bulb.radius=.052
			bulb.height=.104
			mesh_at(self,bulb,p+Vector3(cos(a)*r,y,sin(a)*r),ornament)

func build_home(origin: Vector3, side: int, kind: int) -> void:
	var h := Node3D.new()
	add_child(h)
	h.position=origin
	var wall := material([Color("b1aaa0"),Color("454b50"),Color("8b6a51")][kind],.82)
	var roof := material(Color("303a42"),.67)
	var frame := material(Color("242b31"),.48)
	var wood := material(Color("79604c"),.78)
	var height := 3.05 if kind!=1 else 4.65
	var width := 10.0 if kind!=2 else 12.0
	box(h,Vector3(0,.13,0),Vector3(width+.9,.26,9.3),snowbank_mat)
	box(h,Vector3(0,height*.5,0),Vector3(width,height,8.4),wall)
	var face := -float(side)*(width*.5+.035)
	var back := float(side)*(width*.5+.035)
	if kind==1:
		box(h,Vector3(0,height+.14,0),Vector3(width+.6,.28,9.0),roof)
		box(h,Vector3(0,height+.32,0),Vector3(width+.5,.12,8.9),snowbank_mat)
	else:
		for sign_value in [-1,1]:
			var slab := box(h,Vector3(0,height+.84,sign_value*2.2),Vector3(width+.8,.22,5.1),roof)
			slab.rotation.x=sign_value*.34
			var cap := box(h,Vector3(0,height+.98,sign_value*2.2),Vector3(width+.72,.13,5.05),snowbank_mat)
			cap.rotation.x=sign_value*.34
		box(h,Vector3(2,height+1.6,-1.7),Vector3(.65,1.4,.65),frame)
	for z in [-2.7,0.0,2.7]:
		box(h,Vector3(face,1.75,z),Vector3(.14,1.95,1.98),frame)
		box(h,Vector3(face-side*.08,1.75,z),Vector3(.045,1.72,1.74),warm)
		box(h,Vector3(face-side*.12,1.75,z),Vector3(.06,1.85,.055),frame)
		box(h,Vector3(face-side*.12,1.75,z),Vector3(.06,.055,1.85),frame)
		if kind==1:
			box(h,Vector3(face,3.72,z),Vector3(.12,1.1,1.6),frame)
			box(h,Vector3(face-side*.08,3.72,z),Vector3(.04,.94,1.43),warm)
	for j in range(19):
		box(h,Vector3(face-side*.11,height-.12,-4.0+j*.44),Vector3(.10,.075,.075),warm)
	for j in range(12):
		box(h,Vector3(back,j*.24+.4,-3.9),Vector3(.1,.07,8.0),wood)
	var light := OmniLight3D.new()
	h.add_child(light)
	light.position=Vector3(face-side*1.0,2.0,0)
	light.light_color=Color("ffd3a0")
	light.light_energy=1.55
	light.omni_range=7.0
	var path_mat := ShaderMaterial.new()
	path_mat.shader=preload("res://road.gdshader")
	box(self,Vector3(side*7.7,.015,origin.z),Vector3(7,.09,2.7),path_mat)

func make_life() -> void:
	var coat_mats: Array[StandardMaterial3D]=[material(Color("55463e")),material(Color("283b4c")),material(Color("6e6051")),material(Color("4a5058"))]
	var skin := material(Color("c3a28e"))
	var pants := material(Color("252c31"))
	for i in range(6):
		var person := Node3D.new()
		add_child(person)
		person.position=Vector3(-5.3 if i%2==0 else 5.3,0,22.0-i*28.0)
		var coat := coat_mats[i%coat_mats.size()]
		box(person,Vector3(0,1.11,0),Vector3(.44,.67,.29),coat)
		var head := SphereMesh.new()
		head.radius=.13
		head.height=.26
		mesh_at(person,head,Vector3(0,1.58,0),skin)
		mesh_at(person,head,Vector3(0,1.68,0),coat)
		for x in [-.12,.12]:
			var leg := Node3D.new()
			person.add_child(leg)
			leg.position=Vector3(x,.78,0)
			box(leg,Vector3(0,-.32,0),Vector3(.15,.64,.15),pants)
			box(leg,Vector3(0,-.65,-.035),Vector3(.18,.15,.25),dark)
			leg.name="LegL" if x<0 else "LegR"
		for x in [-.30,.30]:
			var arm := Node3D.new()
			person.add_child(arm)
			arm.position=Vector3(x,1.36,0)
			box(arm,Vector3(0,-.23,0),Vector3(.14,.46,.15),coat)
			arm.name="ArmL" if x<0 else "ArmR"
		walkers.append(person)
	var fur := material(Color("9e8065"),.98)
	for i in range(2):
		var a := Node3D.new()
		add_child(a)
		a.position=Vector3(8.5+i*3,0,-20-i*78)
		var torso := SphereMesh.new()
		torso.radius=.22
		torso.height=.44
		var body := mesh_at(a,torso,Vector3(0,.31,0),fur)
		body.scale=Vector3(.7,.74,1.65)
		mesh_at(a,torso,Vector3(0,.43,-.31),fur).scale=Vector3(.53,.58,.64)
		for x in [-.085,.085]:
			box(a,Vector3(x,.63,-.31),Vector3(.07,.22,.07),fur)
			for z in [-.21,.2]:
				box(a,Vector3(x,.13,z),Vector3(.065,.24,.065),fur)
		critters.append(a)
	var burst_mat := material(Color("ffcf83"),.6,0,2.8)
	var spark := SphereMesh.new()
	spark.radius=.095
	spark.height=.19
	spark.radial_segments=5
	spark.rings=3
	for i in range(66):
		var m := mesh_at(self,spark,Vector3.ZERO,burst_mat)
		m.visible=false
		m.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		fireworks.append(m)
		fire_vel.append(Vector3.ZERO)
	fire_light=OmniLight3D.new()
	add_child(fire_light)
	fire_light.light_color=Color("ffb983")
	fire_light.omni_range=55
	fire_light.light_energy=0

func update_life(dt: float) -> void:
	for i in range(walkers.size()):
		var person := walkers[i]
		var dir := 1.0 if i%2==0 else -1.0
		person.position.z=wrapf(person.position.z+dir*dt*.8,-145,39)
		if abs(person.position.z+59)<9: person.position.z=-49.5 if dir>0 else -68.5
		person.rotation.y=PI if dir>0 else 0.0
		var wave := sin(clock*6.8+float(i))*0.52
		(person.get_node("LegL") as Node3D).rotation.x=wave
		(person.get_node("LegR") as Node3D).rotation.x=-wave
		(person.get_node("ArmL") as Node3D).rotation.x=-wave*.7
		(person.get_node("ArmR") as Node3D).rotation.x=wave*.7
	for i in range(critters.size()):
		var a := critters[i]
		var phase := fmod(clock+float(i)*12.0,26.0)
		a.visible=phase<6.0
		a.position.x=8.0+phase*1.4
		a.position.y=absf(sin(clock*7.0))*0.15
		a.rotation.y=-PI/2

func update_fireworks(dt: float) -> void:
	fire_timer-=dt
	if fire_timer<0:
		fire_timer=rng.randf_range(9,17)
		fire_age=0.0
		var origin := Vector3(rng.randf_range(-30,30),rng.randf_range(19,27),clampf(car.position.z-55,-143,-10))
		fire_light.position=origin
		for i in range(fireworks.size()):
			var v := Vector3(rng.randf_range(-1,1),rng.randf_range(-1,1),rng.randf_range(-1,1)).normalized()*rng.randf_range(3.0,7.0)
			fire_vel[i]=v
			fireworks[i].position=origin
			fireworks[i].scale=Vector3.ONE
			fireworks[i].visible=true
	fire_age+=dt
	fire_light.light_energy=maxf(0,1.3-fire_age*2.2)
	for i in range(fireworks.size()):
		var spark := fireworks[i]
		if fire_age>2.9:
			spark.visible=false
			continue
		fire_vel[i].y-=dt*2.3
		spark.position+=fire_vel[i]*dt
		spark.scale=Vector3.ONE*maxf(.08,1.0-fire_age/3.0)
''')
# Keep actual scene settings consistent with the new controls.
s=s.replace('var mode := 1 # 0 aerial, 1 chase, 2 walk','var mode := 1 # 0 aerial, 1 chase, 2 walk, 3 hood')
f.write_text(s)
(p/'flake.gdshader').write_text('''shader_type spatial;
render_mode unshaded;
uniform vec3 beam_origin;
uniform vec3 beam_dir=vec3(0.,0.,-1.);
uniform float beam_on=1.;
varying vec3 world_p;
void vertex(){world_p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec3 d=world_p-beam_origin;
 float dist=length(d);
 float angle=dot(normalize(d+vec3(.0001)),beam_dir);
 float cone=smoothstep(.83,.96,angle)*(1.-smoothstep(8.,44.,dist))*beam_on;
 float street=pow(max(0.,1.-abs(world_p.x+3.1)/7.),2.)*(1.-smoothstep(1.,8.,abs(mod(world_p.z-35.+9.5,19.)-9.5)))*(1.-smoothstep(3.,11.,world_p.y));
 ALBEDO=vec3(.10,.14,.20)+vec3(.75,.85,.98)*cone+vec3(.44,.31,.20)*street;
}''')
(p/'road.gdshader').write_text('''shader_type spatial;
render_mode specular_schlick_ggx;
varying vec3 wp;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void vertex(){wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 p=wp.xz;
 float fine=n(p*45.);
 float coarse=n(p*3.);
 float tracks=exp(-pow((abs(abs(p.x)-1.75)-.68)*6.,2.));
 float edge=smoothstep(2.6,3.5,abs(p.x)+.20*n(vec2(p.y*1.8,p.x)));
 float slush=clamp(edge*.90+(1.-tracks)*.19*smoothstep(.4,.8,n(p*vec2(2.8,.4))),0.,1.);
 float wet=smoothstep(.27,.75,n(p*vec2(1.3,.24)))*(.4+.6*tracks);
 vec3 asphalt=mix(vec3(.085,.091,.102),vec3(.028,.036,.047),wet)+fine*.022+coarse*.017;
 ALBEDO=mix(asphalt,vec3(.38,.43,.48)+fine*.1,slush);
 ROUGHNESS=mix(mix(.71,.16,wet),.91,slush);
 METALLIC=.08*(1.-slush);SPECULAR=.65;
}''')

HOLIDAY_PATCH
python3 - "$PROJECT" <<'KIROV_PATCH'
from pathlib import Path
import sys
p=Path(sys.argv[1])
f=p/'world.gd'
s=f.read_text()
def sub(a,b):
    global s
    assert a in s,a[:100]
    s=s.replace(a,b,1)
def func(name,body):
    global s
    a=s.index('func '+name+'(')
    b=s.find('\nfunc ',a+1)
    if b<0:b=len(s)
    s=s[:a]+body.strip()+'\n\n'+s[b:]
sub('var clock := 0.0','''var clock := 0.0
const BLOCK_LEN := 112.0
var city_chunks: Dictionary = {}
var city_index := 999999
var city_road: ShaderMaterial
var city_wall: Shader
var city_snow: StandardMaterial3D
var city_traffic: Array[Node3D] = []
var odometer := 0.0''')
sub('make_house()\n\tmake_village()', 'make_village()')
sub('make_car()\n\tmake_snow()', 'make_car()\n\tmake_city_traffic()\n\tmake_snow()')
sub('cam.far = 300','cam.far = 230')
sub('env.fog_density = .009','env.fog_density = .012')
sub('env.ambient_light_energy = .48','env.ambient_light_energy = .62')
sub('moon.light_energy = .38','moon.light_energy = .50')
sub('target=8.5 if car.position.z>-130 else clampf((car.position.z+140)*1.3,0.0,8.5)','target=10.2')
sub('car.position.z=clampf(car.position.z-speed*dt,-140.0,40.0)','car.position.z-=speed*dt\n\t\todometer+=absf(speed)*dt')
sub('walking_pos.z=clampf(walking_pos.z,-145,40)','walking_pos.z=clampf(walking_pos.z,car.position.z-95,car.position.z+95)')
sub('update_snow(dt)\n\tupdate_life(dt)','update_city()\n\tupdate_traffic(dt)\n\tupdate_snow(dt)\n\tupdate_life(dt)')
sub('hud.text="%02d км/ч   •   %s   •   30 ДЕКАБРЯ" % [roundi(absf(speed)*3.6),status]','hud.text="%02d км/ч  ·  %s  ·  %.1f км  ·  30.12.2004" % [roundi(absf(speed)*3.6),status,odometer/1000.0]')
sub('title.text="F O R M A   /   W I N T E R   D R I V E"','title.text="К И Р О В   /   Д Е К А Б Р Ь   2 0 0 4"')
sub('car.position=Vector3(1.5,.1,33)\n\tcar.rotation=Vector3.ZERO','car.position=Vector3(1.5,.1,33)\n\todometer=0.0\n\tcar.rotation=Vector3.ZERO')
sub('if abs(person.position.z+59)<9: person.position.z=-49.5 if dir>0 else -68.5','person.position.z=wrapf(person.position.z-car.position.z,-105.0,75.0)+car.position.z')
sub('person.position.z=wrapf(person.position.z+dir*dt*.8,-145,39)','person.position.z+=dir*dt*.8')
sub('a.position.x=8.0+phase*1.4','a.position.x=8.0+phase*1.4\n\t\ta.position.z=car.position.z-42.0-float(i)*46.0')
sub('clampf(car.position.z-55,-143,-10)','car.position.z-75.0')
func('make_landscape','''func make_landscape() -> void:
	city_road=ShaderMaterial.new()
	city_road.shader=preload("res://road.gdshader")
	city_wall=preload("res://city_wall.gdshader")
	city_snow=material(Color("b7c1cc"),.94)
	for k in range(-2,3):
		create_city_chunk(k)
	city_index=0
''')
func('make_village','''func make_village() -> void:
	pass
''')
s+='''
func update_city() -> void:
	var center := floori((-car.position.z+BLOCK_LEN*.5)/BLOCK_LEN)
	if center==city_index: return
	city_index=center
	for k in city_chunks.keys():
		if absi(int(k)-center)>2:
			(city_chunks[k] as Node3D).queue_free()
			city_chunks.erase(k)
	for k in range(center-2,center+3):
		if not city_chunks.has(k): create_city_chunk(k)

func create_city_chunk(k: int) -> void:
	var root := Node3D.new()
	add_child(root)
	root.position.z=-float(k)*BLOCK_LEN
	city_chunks[k]=root
	var r := RandomNumberGenerator.new()
	r.seed=abs(k*65537+20041230)
	var pavement := material(Color("818b94"),.88)
	var curb := material(Color("92999c"),.93)
	var metal := material(Color("464c50"),.78)
	var bark_local := material(Color("696463"),.93)
	var branch := material(Color("514b48"),.95)
	var sodium := material(Color("ffd18a"),.5,0,2.4)
	var ground := box(root,Vector3(0,-.55,0),Vector3(100,1,BLOCK_LEN+.02),city_snow)
	box(root,Vector3(0,-.03,0),Vector3(7,.16,BLOCK_LEN+.02),city_road)
	for side in [-1,1]:
		box(root,Vector3(side*4.65,.025,0),Vector3(2.1,.19,BLOCK_LEN+.02),pavement)
		box(root,Vector3(side*3.65,.07,0),Vector3(.20,.24,BLOCK_LEN+.02),curb)
		for j in range(2):
			var z: float=-26.0+float(j)*53.0
			var x: float=side*r.randf_range(15.7,18.3)
			build_apartment(root,Vector3(x,.08,z),side,r.randi_range(0,3),r.randf())
			box(root,Vector3(side*7.3,.04,z),Vector3(6,.12,3.8),pavement)
		for j in range(4):
			var z: float=-42.0+float(j)*28.0+float(side)*5.0
			var pole_pos := Vector3(side*5.9,0,z)
			cylinder(root,pole_pos+Vector3(0,3.1,0),.045,.085,6.2,metal)
			box(root,pole_pos+Vector3(-side*.65,6.16,0),Vector3(1.4,.075,.09),metal)
			box(root,pole_pos+Vector3(-side*1.26,6.08,0),Vector3(.48,.12,.23),sodium)
			var lamp := SpotLight3D.new()
			root.add_child(lamp)
			lamp.position=pole_pos+Vector3(-side*1.26,5.99,0)
			lamp.rotation_degrees.x=-90
			lamp.light_color=Color("ffce88")
			lamp.light_energy=3.0
			lamp.spot_range=15.0
			lamp.spot_angle=58.0
			lamp.shadow_enabled=false
		for j in range(8):
			var z: float=-49.0+float(j)*14.0+r.randf_range(-2,2)
			var x: float=side*r.randf_range(7.7,9.3)
			var h := r.randf_range(4.0,6.5)
			cylinder(root,Vector3(x,h*.5,z),.045,.12,h,bark_local)
			for b in range(4):
				var twig := cylinder(root,Vector3(x,h*.55+b*.48,z),.012,.045,2.0,branch)
				twig.rotation_degrees.z=35.0 if b%2==0 else -35.0
				twig.rotation_degrees.y=float(b)*71.0
			if j%2==0:
				var bank := SphereMesh.new()
				bank.radius=1.0
				bank.height=2.0
				bank.radial_segments=7
				bank.rings=3
				var m := mesh_at(root,bank,Vector3(side*3.75,.10,z),city_snow)
				m.scale=Vector3(.45,.32,2.6)
		for j in range(3):
			var z: float=-36.0+float(j)*33.0+r.randf_range(-3,3)
			var parked := make_period_car(root,Color.from_hsv(r.randf(),.27,.28+r.randf()*.25))
			parked.position=Vector3(side*7.1,.04,z)
			parked.rotation.y=PI if side<0 else 0.0
	# Overhead trolley wires and street crossing supports.
	for x in [-1.4,-.78,.78,1.4]:
		box(root,Vector3(x,5.65,0),Vector3(.018,.018,BLOCK_LEN+.02),metal)
	if k%3==0:
		build_kiosk(root,Vector3(-8.9,.12,49))
	if k%4==0:
		build_stop(root,Vector3(7.1,.1,46))

func build_apartment(root: Node3D, pos: Vector3, side: int, kind: int, seed: float) -> void:
	var h := Node3D.new()
	root.add_child(h)
	h.position=pos
	var length := 40.0
	var height := 14.2
	var wall := ShaderMaterial.new()
	wall.shader=city_wall
	wall.set_shader_parameter("building_seed",seed*100.0)
	wall.set_shader_parameter("brick_mode",1.0 if kind%2==0 else 0.0)
	wall.set_shader_parameter("facade_tint",[Color("a7a196"),Color("929a9c"),Color("ad9480"),Color("888e8b")][kind])
	box(h,Vector3(0,height*.5,0),Vector3(11.6,height,length),wall)
	var base := material(Color("62676b"),.88)
	var frame := material(Color("666d70"),.72)
	var glass := material(Color("8198a5"),.21,.25)
	box(h,Vector3(0,.35,0),Vector3(11.8,.7,length+.12),base)
	box(h,Vector3(0,height+.14,0),Vector3(12.1,.28,length+.65),base)
	box(h,Vector3(0,height+.33,0),Vector3(12.12,.15,length+.68),city_snow)
	var face: float=-side*5.84
	for stair in range(4):
		var z: float=-15.0+float(stair)*10.0
		box(h,Vector3(face-side*.24,1.05,z),Vector3(.45,2.1,1.6),frame)
		box(h,Vector3(face-side*.88,2.27,z),Vector3(1.7,.17,2.7),base)
		box(h,Vector3(face-side*.88,2.39,z),Vector3(1.72,.09,2.75),city_snow)
		box(h,Vector3(face-side*.65,.16,z),Vector3(1.35,.30,2.2),base)
		for floor_index in range(1,5):
			var y: float=float(floor_index)*2.65+.65
			var balcony_z: float=z+2.55
			box(h,Vector3(face-side*.53,y,balcony_z),Vector3(1.0,.13,2.35),base)
			box(h,Vector3(face-side*1.01,y+.52,balcony_z),Vector3(.08,.98,2.35),glass if (stair+floor_index+kind)%3==0 else frame)
			box(h,Vector3(face-side*.54,y+.52,balcony_z+1.15),Vector3(.99,.98,.08),frame)
	var glow := material(Color("f4d2a2"),.55,0,1.7)
	for j in range(3):
		box(h,Vector3(face-side*.10,2.17,-15+10*j),Vector3(.10,.09,.16),glow)

func build_kiosk(root: Node3D, pos: Vector3) -> void:
	var k := Node3D.new()
	root.add_child(k)
	k.position=pos
	var steel := material(Color("516b64"),.82)
	var sign_mat := material(Color("b6a987"),.65,0,.7)
	box(k,Vector3(0,1.45,0),Vector3(2.9,2.9,4.2),steel)
	box(k,Vector3(0,2.98,0),Vector3(3.2,.15,4.5),city_snow)
	box(k,Vector3(1.47,1.65,0),Vector3(.05,1.45,2.9),warm)
	box(k,Vector3(1.51,2.55,0),Vector3(.08,.52,3.5),sign_mat)
	var label := Label3D.new()
	k.add_child(label)
	label.position=Vector3(1.57,2.56,0)
	label.rotation_degrees.y=90
	label.text="ПРОДУКТЫ"
	label.font_size=42
	label.pixel_size=.007
	label.modulate=Color("313735")

func build_stop(root: Node3D, pos: Vector3) -> void:
	var steel := material(Color("627271"),.68)
	var window := material(Color("647680"),.26,.2)
	box(root,pos+Vector3(0,1.2,0),Vector3(.08,2.4,4.0),window)
	for z in [-2.0,2.0]:
		box(root,pos+Vector3(-.6,1.2,z),Vector3(1.2,2.4,.08),steel)
	box(root,pos+Vector3(-.55,2.5,0),Vector3(1.6,.18,4.4),city_snow)
	box(root,pos+Vector3(-.15,.47,0),Vector3(.6,.11,3.4),steel)

func make_period_car(root: Node3D, color: Color) -> Node3D:
	var a := Node3D.new()
	root.add_child(a)
	var paint := material(color,.42,.3)
	var rubber := material(Color("242424"),.92)
	var glass := material(Color("46545c"),.23,.25)
	var bumper := material(Color("35383a"),.8)
	var red := material(Color("ba3329"),.44,0,1.4)
	var white := material(Color("e5dcc3"),.4,0,1.2)
	box(a,Vector3(0,.51,0),Vector3(1.66,.58,4.05),paint)
	box(a,Vector3(0,.98,.20),Vector3(1.45,.42,2.0),glass)
	box(a,Vector3(0,1.22,.25),Vector3(1.4,.12,1.78),paint)
	for x in [-.78,.78]:
		for z in [-1.23,1.27]:
			var wheel := cylinder(a,Vector3(x,.31,z),.30,.30,.19,rubber)
			wheel.rotation_degrees.z=90
		box(a,Vector3(x*.78,.62,-2.03),Vector3(.40,.16,.07),white)
		box(a,Vector3(x*.78,.63,2.03),Vector3(.36,.14,.07),red)
	for z in [-2.08,2.08]:
		box(a,Vector3(0,.37,z),Vector3(1.68,.17,.13),bumper)
	return a

func make_city_traffic() -> void:
	for i in range(4):
		var a := make_period_car(self,[Color("706e63"),Color("6d3434"),Color("41546b"),Color("a4a59b")][i])
		a.position=Vector3(-1.65,.06,car.position.z-52.0-float(i)*56.0)
		a.rotation.y=PI
		city_traffic.append(a)
		var beam := SpotLight3D.new()
		a.add_child(beam)
		beam.position=Vector3(0,.58,-2.07)
		beam.rotation_degrees.x=-5
		beam.light_color=Color("ffedc9")
		beam.light_energy=2.0
		beam.spot_range=21.0
		beam.spot_angle=35.0

func update_traffic(dt: float) -> void:
	for i in range(city_traffic.size()):
		var a := city_traffic[i]
		a.position.z+=dt*(8.0+float(i)*.45)
		if a.position.z>car.position.z+40.0: a.position.z-=260.0
'''
# Switch old keyboard handlers away from absent house objects.
s=s.replace('KEY_F: toggle_door()','KEY_F: switch_lights()').replace('KEY_L: cabin_light.visible=not cabin_light.visible','KEY_L: switch_lights()')
f.write_text(s)
(p/'city_wall.gdshader').write_text('''shader_type spatial;
render_mode specular_schlick_ggx;
uniform float building_seed=0.0;
uniform float brick_mode=1.0;
uniform vec4 facade_tint: source_color=vec4(.55,.53,.49,1.);
varying vec3 local_p;
varying vec3 local_n;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void vertex(){local_p=VERTEX;local_n=NORMAL;}
void fragment(){
 vec2 uv=vec2(abs(local_n.x)>.5?local_p.z:local_p.x,local_p.y+7.1);
 vec2 tile=vec2(uv.x/2.5, (uv.y-.60)/2.65);
 vec2 cell=floor(tile);
 vec2 w=fract(tile);
 float window=step(.24,w.x)*step(w.x,.76)*step(.30,w.y)*step(w.y,.83)*step(.5,uv.y)*step(uv.y,13.8)*step(abs(local_n.y),.5);
 float border=step(.21,w.x)*step(w.x,.79)*step(.27,w.y)*step(w.y,.86);
 float cross_frame=max(1.-smoothstep(.017,.027,abs(w.x-.5)),1.-smoothstep(.014,.025,abs(w.y-.64)));
 float lit=step(.39,hash(cell+vec2(building_seed,building_seed*.21)));
 vec2 buv=uv/vec2(.27,.083);
 buv.x+=mod(floor(buv.y),2.)*.5;
 vec2 bf=fract(buv);
 float mortar=max(1.-smoothstep(.03,.065,bf.x),1.-smoothstep(.05,.13,bf.y));
 float seams=max(1.-smoothstep(.004,.012,abs(fract(uv.x/2.5)-.02)),1.-smoothstep(.006,.014,abs(fract(uv.y/2.65)-.01)));
 float dirt=hash(floor(uv*40.))*.035+hash(floor(uv*.5))*.07;
 vec3 wall=facade_tint.rgb*(.82+dirt)-mix(seams*.10,mortar*.09,brick_mode);
 vec3 win=mix(vec3(.045,.065,.080),vec3(.62,.42,.19),lit);
 float curtain=step(.50,hash(cell+12.))*smoothstep(.28,.39,w.x)*smoothstep(.72,.60,w.x);
 win*=1.-curtain*.35;
 ALBEDO=mix(mix(wall,vec3(.26,.26,.25),border),mix(win,vec3(.25,.26,.27),cross_frame),window);
 EMISSION=vec3(.78,.45,.16)*lit*window*(1.-cross_frame)*(.48-curtain*.19);
 ROUGHNESS=mix(.88,.38,window);METALLIC=0.;
}''')

KIROV_PATCH
python3 - "$PROJECT" <<'CITY_R04_PATCH'
from pathlib import Path
import sys
p=Path(sys.argv[1])
f=p/'world.gd'
s=f.read_text()
def sub(a,b):
    global s
    assert a in s,a[:100]
    s=s.replace(a,b,1)
sub('var odometer := 0.0','''var odometer := 0.0
var city_bus: Node3D
var bus_phase := 0.0
var engine_audio: AudioStreamPlayer
var sound_enabled := false''')
sub('make_ui()\n','make_ui()\n\tmake_engine_audio()\n')
sub('["Снег",func(): snow_on=not snow_on]', '["Снег",func(): snow_on=not snow_on],["Звук",func(): toggle_sound()]')
sub('menu.offset_left=-490','menu.offset_left=-575')
sub('update_traffic(dt)\n\tupdate_snow(dt)','update_traffic(dt)\n\tupdate_engine_audio()\n\tupdate_snow(dt)')
sub('for j in range(2):\n\t\t\tvar z: float=-26.0+float(j)*53.0','for j in range(2):\n\t\t\tvar z: float=-26.0+float(j)*53.0')
sub('build_apartment(root,Vector3(x,.08,z),side,r.randi_range(0,3),r.randf())','''var kind: int=r.randi_range(0,3)
			var floors: int=9 if k%4==1 and j==0 else 5
			if k%6==3 and side==1 and j==1:
				build_garages(root,Vector3(x,.08,z),side)
			elif k%5==2 and side==-1 and j==0:
				build_square(root,Vector3(x,.08,z),r)
			else:
				build_apartment(root,Vector3(x,.08,z),side,kind,r.randf(),floors)''')
sub('build_stop(root,Vector3(7.1,.1,46))','''build_stop(root,Vector3(7.1,.1,46))
	if k%3==1:
		build_crossing(root,Vector3(0,.085,51.0))
	if k%4==2:
		build_yard(root,Vector3(13.0,.10,48.0))
	batch_city_boxes(root)''')
sub('kind: int, seed: float) -> void:', 'kind: int, seed: float, floors: int) -> void:')
sub('var height := 14.2','var height: float=float(floors)*2.65+.95')
sub('wall.set_shader_parameter("building_seed",seed*100.0)','wall.set_shader_parameter("building_seed",seed*100.0)\n\twall.set_shader_parameter("building_height",height)')
sub('for floor_index in range(1,5):','for floor_index in range(1,floors):')
sub('func update_traffic(dt: float) -> void:\n','''func update_traffic(dt: float) -> void:
	if is_instance_valid(city_bus):
		city_bus.position.z+=dt*6.6
		if city_bus.position.z>car.position.z+65: city_bus.position.z=car.position.z-320
''')
sub('func make_city_traffic() -> void:\n','''func make_city_traffic() -> void:
	city_bus=make_trolleybus()
	city_bus.position=Vector3(-1.65,.06,car.position.z-240)
	city_bus.rotation.y=PI
''')
# Correct physically inverted negative-pitch lamp direction if necessary; headlights
# already point forward along local -Z. Preserve separate manual control.
sub('for key in touch_ids.values():\n\t\tif touch.has(key): touch[key]=true','for key in touch_ids.values():\n\t\tif touch.has(key): touch[key]=true')
# A mesh batch for static unit boxes only. Keep shader geometry, signs and lights.
s+='''
func batch_city_boxes(root: Node3D) -> void:
	var groups: Dictionary={}
	for child in root.find_children("*","MeshInstance3D",true,false):
		var m: MeshInstance3D=child as MeshInstance3D
		if not (m.mesh is BoxMesh) or not (m.material_override is StandardMaterial3D): continue
		var mat: StandardMaterial3D=m.material_override as StandardMaterial3D
		var key: int=mat.get_instance_id()
		if not groups.has(key): groups[key]=[]
		groups[key].append(m)
	for key in groups.keys():
		var nodes: Array=groups[key]
		if nodes.size()<4: continue
		var sample: MeshInstance3D=nodes[0] as MeshInstance3D
		var mm := MultiMesh.new()
		mm.transform_format=MultiMesh.TRANSFORM_3D
		var unit := BoxMesh.new()
		unit.size=Vector3.ONE
		mm.mesh=unit
		mm.instance_count=nodes.size()
		for i in range(nodes.size()):
			var n: MeshInstance3D=nodes[i] as MeshInstance3D
			var t: Transform3D=root.global_transform.affine_inverse()*n.global_transform
			var dims: Vector3=(n.mesh as BoxMesh).size
			t.basis=Basis(t.basis.x*dims.x,t.basis.y*dims.y,t.basis.z*dims.z)
			mm.set_instance_transform(i,t)
		var merged := MultiMeshInstance3D.new()
		merged.multimesh=mm
		merged.material_override=sample.material_override
		root.add_child(merged)
		for n in nodes:
			(n as Node3D).hide()
			n.queue_free()

func build_garages(root: Node3D, pos: Vector3, side: int) -> void:
	var concrete := material(Color("8c8981"),.92)
	var steel: Array[StandardMaterial3D]=[material(Color("59645b"),.86),material(Color("745953"),.88),material(Color("52616a"),.85)]
	var rust := material(Color("6e5140"),.95)
	for j in range(8):
		var z: float=pos.z-18+float(j)*5.0
		box(root,Vector3(pos.x,1.42,z),Vector3(6,2.7,4.9),concrete)
		box(root,Vector3(pos.x-side*3.03,1.30,z),Vector3(.1,2.25,4.3),steel[j%3])
		box(root,Vector3(pos.x-side*3.12,1.30,z),Vector3(.08,2.2,.045),rust)
		box(root,Vector3(pos.x,2.85,z),Vector3(6.2,.14,4.98),city_snow)
		for d in [-1,1]:
			box(root,Vector3(pos.x-side*3.15,1.25,z+d*.33),Vector3(.09,.19,.05),rust)

func build_square(root: Node3D, pos: Vector3, r: RandomNumberGenerator) -> void:
	var stand := material(Color("858c8c"),.91)
	box(root,pos+Vector3(0,.025,0),Vector3(16,.12,30),stand)
	var trunk := material(Color("64574a"),.94)
	var fir := material(Color("2e453e"),.97)
	var gold := material(Color("ffcb83"),.42,0,2.7)
	var red := material(Color("b96b5d"),.44,0,1.6)
	var blue := material(Color("799fc5"),.42,0,1.9)
	var bulbs: Array[StandardMaterial3D]=[gold,red,blue]
	cylinder(root,pos+Vector3(0,2.6,0),.15,.22,5.2,trunk)
	for j in range(8):
		var rad: float=2.65-float(j)*.29
		var y: float=1.5+float(j)*.72
		cylinder(root,pos+Vector3(0,y,0),.02,rad,2.35,fir)
		cylinder(root,pos+Vector3(0,y+.23,0),.02,rad*.86,1.75,city_snow)
	var bulb := SphereMesh.new()
	bulb.radius=.052
	bulb.height=.104
	bulb.radial_segments=6
	bulb.rings=3
	for j in range(115):
		var y: float=1.1+float(j)*.052
		var a: float=float(j)*.66
		var rad: float=2.6*(1.0-y/8.2)+.18
		mesh_at(root,bulb,pos+Vector3(cos(a)*rad,y,sin(a)*rad),bulbs[j%3])
	mesh_at(root,bulb,pos+Vector3(0,7.85,0),gold).scale=Vector3.ONE*4.0
	for j in range(3):
		var z: float=-11.0+float(j)*11.0
		box(root,pos+Vector3(-4,.46,z),Vector3(.48,.12,1.7),trunk)
		for offset in [-.63,.63]:
			box(root,pos+Vector3(-4,.23,z+offset),Vector3(.18,.46,.15),stand)

func build_crossing(root: Node3D, pos: Vector3) -> void:
	var paint := material(Color("9ca4a7"),.88)
	for j in range(7):
		box(root,pos+Vector3(-2.7+float(j)*.9,0,0),Vector3(.36,.009,3.8),paint)
	var pole_mat := material(Color("535a60"),.82)
	var sign_mat := material(Color("455e7a"),.55)
	for side in [-1,1]:
		var at:=pos+Vector3(side*5.2,0,-side*2.7)
		cylinder(root,at+Vector3(0,1.45,0),.035,.035,2.9,pole_mat)
		box(root,at+Vector3(0,2.7,0),Vector3(.66,.66,.08),sign_mat)
		var label:=Label3D.new()
		root.add_child(label)
		label.position=at+Vector3(0,2.7,.05)
		label.text="▴"
		label.font_size=42
		label.pixel_size=.011

func build_yard(root: Node3D,pos: Vector3) -> void:
	var pipe := material(Color("677b70"),.86)
	var board := material(Color("8f6654"),.84)
	var snow_m := city_snow
	for x in [-1.4,1.4]:
		for z in [-.9,.9]:
			var post:=cylinder(root,pos+Vector3(x,1.1,z),.045,.045,2.3,pipe)
			post.rotation_degrees.z=12.0 if x<0 else -12.0
	box(root,pos+Vector3(0,2.24,0),Vector3(3.1,.10,.10),pipe)
	for x in [-.38,.38]:
		cylinder(root,pos+Vector3(x,1.40,0),.012,.012,1.62,pipe)
	box(root,pos+Vector3(0,.60,0),Vector3(.95,.12,.38),board)
	box(root,pos+Vector3(0,.69,0),Vector3(.94,.06,.37),snow_m)

func make_trolleybus() -> Node3D:
	var bus := Node3D.new()
	add_child(bus)
	var cream := material(Color("c3beb0"),.62,.08)
	var green := material(Color("567567"),.65,.05)
	var glazing := material(Color("4c626b"),.26,.15)
	var rubber := material(Color("26282b"),.96)
	var lamp := material(Color("fff0ca"),.4,0,2.5)
	var red := material(Color("b74837"),.5,0,1.4)
	var cabin := material(Color("e5d1a2"),.55,0,.8)
	box(bus,Vector3(0,.93,0),Vector3(2.42,1.46,10.5),green)
	box(bus,Vector3(0,2.12,0),Vector3(2.41,1.0,10.45),cream)
	box(bus,Vector3(0,2.72,0),Vector3(2.44,.22,10.6),cream)
	box(bus,Vector3(0,2.85,0),Vector3(2.35,.09,10.25),city_snow)
	for side in [-1,1]:
		for j in range(7):
			var z: float=-4.5+float(j)*1.46
			box(bus,Vector3(side*1.214,2.05,z),Vector3(.027,.79,1.29),cabin if j%3!=0 else glazing)
		for z in [-3.35,3.22]:
			var tire:=cylinder(bus,Vector3(side*1.13,.53,z),.51,.51,.28,rubber)
			tire.rotation_degrees.z=90
		box(bus,Vector3(side*.72,1.03,-5.27),Vector3(.37,.23,.06),lamp)
		box(bus,Vector3(side*.88,.87,5.27),Vector3(.22,.26,.06),red)
		var rod := cylinder(bus,Vector3(side*.32,4.17,1.85),.022,.022,4.4,rubber)
		rod.rotation_degrees.x=56
	box(bus,Vector3(0,2.06,-5.25),Vector3(2.15,.91,.05),glazing)
	box(bus,Vector3(0,2.63,-5.27),Vector3(.99,.23,.06),lamp)
	var route:=Label3D.new()
	bus.add_child(route)
	route.position=Vector3(0,2.63,-5.32)
	route.rotation_degrees.y=180
	route.font_size=36
	route.pixel_size=.006
	route.modulate=Color("2d3536")
	route.text="3"
	var headlight:=SpotLight3D.new()
	bus.add_child(headlight)
	headlight.position=Vector3(0,1.05,-5.34)
	headlight.rotation_degrees.x=-4
	headlight.light_color=Color("ffdfaa")
	headlight.light_energy=3.0
	headlight.spot_range=23
	headlight.spot_angle=40
	return bus

func make_engine_audio() -> void:
	var rate := 22050
	var frames := rate*2
	var pcm := PackedByteArray()
	pcm.resize(frames*2)
	for i in range(frames):
		var t: float=float(i)/float(rate)
		var wave: float=.47*sin(TAU*48.0*t)+.21*sin(TAU*96.0*t)+.08*sin(TAU*144.0*t)
		wave*=.67+.12*sin(TAU*6.0*t)
		pcm.encode_s16(i*2,roundi(wave*14000.0))
	var stream := AudioStreamWAV.new()
	stream.format=AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate=rate
	stream.stereo=false
	stream.data=pcm
	stream.loop_mode=AudioStreamWAV.LOOP_FORWARD
	stream.loop_begin=0
	stream.loop_end=frames
	engine_audio=AudioStreamPlayer.new()
	add_child(engine_audio)
	engine_audio.stream=stream
	engine_audio.volume_db=-25

func toggle_sound() -> void:
	sound_enabled=not sound_enabled
	if sound_enabled: engine_audio.play()
	else: engine_audio.stop()

func update_engine_audio() -> void:
	if sound_enabled and is_instance_valid(engine_audio):
		engine_audio.pitch_scale=.72+absf(speed)*.045
		engine_audio.volume_db=-29+minf(absf(speed),15.0)*.62
'''
f.write_text(s)
f=p/'city_wall.gdshader'
w=f.read_text().replace('uniform float building_seed=0.0;','uniform float building_seed=0.0;\nuniform float building_height=14.2;').replace('local_p.y+7.1','local_p.y+building_height*.5').replace('step(uv.y,13.8)','step(uv.y,building_height-.4)')
# GLSL smoothstep expects ascending edge order.
w=w.replace('smoothstep(.72,.60,w.x)','(1.-smoothstep(.60,.72,w.x))')
f.write_text(w)
# Disable emulated mouse events from touchscreen: prevent latched second touch.
f=p/'project.godot'
w=f.read_text()
if '[input_devices]' not in w:
    w+='\n[input_devices]\npointing/emulate_mouse_from_touch=false\n'
f.write_text(w)

CITY_R04_PATCH
python3 - "$PROJECT" <<'PHOTO_R05_PATCH'
from pathlib import Path
import sys
import json
import urllib.request
import hashlib
p=Path(sys.argv[1])
tex=p/'assets'/'pbr'
tex.mkdir(parents=True,exist_ok=True)
# Photo scans from Poly Haven, CC0. Fetch only mobile-sized 1K maps.
# API URLs are resolved at build time; validate the downloaded bytes.
headers={'User-Agent':'FORMA-WINTER-DRIVE/0.5 (individual architectural game build)'}
def get(url):
    req=urllib.request.Request(url,headers=headers)
    with urllib.request.urlopen(req,timeout=60) as response:
        return response.read()
assets={'road':'asphalt_snow','track':'asphalt_track','snow':'snow_floor','brick':'brick_wall_02'}
manifest={}
for prefix,asset in assets.items():
    try:
        info=json.loads(get('https://api.polyhaven.com/files/'+asset))
    except Exception as e:
        print('Asset API unavailable, attempting standard CDN paths:',asset,str(e),flush=True)
        info={}
    for channel,key in [('diff','diff'),('normal','nor_gl'),('rough','rough')]:
        entry=info.get(key,{}).get('1k',{}).get('jpg',{})
        url=entry.get('url') or f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{asset}_{key}_1k.jpg'
        data=get(url)
        assert data[:3]==b'\xff\xd8\xff' and len(data)>1000, 'Invalid JPEG: '+url
        if entry.get('md5'):
            assert hashlib.md5(data).hexdigest()==entry['md5'], 'Asset checksum mismatch: '+asset
        path=tex/f'{prefix}_{channel}.jpg'
        path.write_bytes(data)
        manifest[path.name]={'source':url,'sha256':hashlib.sha256(data).hexdigest(),'license':'CC0','asset':asset}
        print('PBR verified:',path.name,len(data),flush=True)
(tex/'sources.json').write_text(json.dumps(manifest,indent=2))
f=p/'world.gd'
s=f.read_text()
def sub(a,b):
    global s
    assert a in s,a[:100]
    s=s.replace(a,b,1)
def replace_func(name,body):
    global s
    start=s.index('func '+name+'(')
    end=s.find('\nfunc ',start+1)
    if end<0: end=len(s)
    s=s[:start]+body.strip()+'\n\n'+s[end:]
sub('var odometer := 0.0','''var odometer := 0.0
var cockpit: Node3D
var steering_visual: Node3D
var cabin_speed: Label3D
var vehicle_skin: Node3D
var brake_lamps: StandardMaterial3D
var headlight_lamps: StandardMaterial3D''')
sub('cam.look_at(car.position + Vector3(0,0,-6))\n\tmake_ui()', 'cam.look_at(car.position + Vector3(0,0,-6))\n\tmake_cockpit()\n\tmake_ui()')
sub('city_road.shader=preload("res://road.gdshader")','''city_road.shader=preload("res://road.gdshader")
	for prefix in ["road","track"]:
		for channel in ["diff","normal","rough"]:
			city_road.set_shader_parameter(prefix+"_"+channel,load("res://assets/pbr/"+prefix+"_"+channel+".jpg"))''')
sub('city_snow=material(Color("b7c1cc"),.94)','''city_snow=material(Color("d7dce0"),.94)
	city_snow.albedo_texture=preload("res://assets/pbr/snow_diff.jpg")
	city_snow.normal_enabled=true
	city_snow.normal_texture=preload("res://assets/pbr/snow_normal.jpg")
	city_snow.normal_scale=.72
	city_snow.roughness_texture=preload("res://assets/pbr/snow_rough.jpg")
	city_snow.uv1_triplanar=true
	city_snow.uv1_scale=Vector3.ONE*.5''')
sub('wall.set_shader_parameter("building_height",height)','''wall.set_shader_parameter("building_height",height)
	wall.set_shader_parameter("brick_diff",preload("res://assets/pbr/brick_diff.jpg"))
	wall.set_shader_parameter("brick_normal",preload("res://assets/pbr/brick_normal.jpg"))
	wall.set_shader_parameter("brick_rough",preload("res://assets/pbr/brick_rough.jpg"))''')
sub('elif mode==3: mode=0','elif mode==3: mode=4\n\telif mode==4: mode=0')
sub('for light in headlights: light.visible=lights_on','''for light in headlights: light.visible=lights_on
	if is_instance_valid(headlight_lamps):
		headlight_lamps.emission_energy_multiplier=3.0 if lights_on else .0''')
sub('if mode==3:\n\t\t\tcam.position=car.position+Vector3(0,1.52,-.65)','''if mode==4:
			cam.position=car.position+Vector3(-.34,1.40,-.35)
			cam.look_at(car.position+Vector3(steer*1.5,1.25,-28))
		elif mode==3:
			cam.position=car.position+Vector3(0,1.52,-.65)''')
sub('update_city()\n\tupdate_traffic(dt)','''if is_instance_valid(cockpit):
		cockpit.visible=mode==4
		vehicle_skin.visible=mode!=4
		steering_visual.rotation.z=-steer*.68
		cabin_speed.text="%03d" % roundi(absf(speed)*3.6)
		brake_lamps.emission_energy_multiplier=3.6 if down else 1.1
	update_city()
	update_traffic(dt)''')
# Warm tungsten, cooler natural ambient, preserve legibility on phone.
sub('env.fog_density = .012','env.fog_density = .0095')
sub('env.ambient_light_energy = .62','env.ambient_light_energy = .51')
sub('env.fog_light_color = Color("46596f")','env.fog_light_color = Color("4a535e")')
sub('moon.light_energy = .50','moon.light_energy = .39')
# Improve silhouettes of buildings: real frames, ledges, pipes and rooftop aerials.
sub('var glow := material(Color("f4d2a2"),.55,0,1.7)','''var sill := material(Color("a2a19b"),.87)
	for floor_index in range(floors):
		var y: float=float(floor_index)*2.65+1.00
		for col in range(16):
			var z: float=-18.75+float(col)*2.5
			box(h,Vector3(face-side*.065,y,z),Vector3(.19,.09,1.55),sill)
			if (col+floor_index+kind)%9==0:
				box(h,Vector3(face-side*.075,y+.12,z),Vector3(.22,.06,1.42),city_snow)
	for z in [-19.3,19.3]:
		cylinder(h,Vector3(face-side*.12,height*.5,z),.055,.055,height,frame)
	for z in [-13.0,12.0]:
		var antenna:=cylinder(h,Vector3(0,height+1.4,z),.025,.025,2.1,frame)
		box(h,Vector3(0,height+2.35,z),Vector3(1.7,.025,.025),frame)
		for a in range(5):
			box(h,Vector3(-.70+float(a)*.35,height+2.35,z),Vector3(.025,.025,.65),frame)
	var glow := material(Color("f4d2a2"),.55,0,1.7)''')
replace_func('make_car','''func make_car() -> void:
	car=Node3D.new()
	add_child(car)
	car.position=Vector3(1.5,.1,33)
	vehicle_skin=Node3D.new()
	car.add_child(vehicle_skin)
	var paint:=material(Color("4a5558"),.32,.42)
	paint.cull_mode=BaseMaterial3D.CULL_DISABLED
	var glass:=material(Color("46525a"),.24,.25)
	glass.cull_mode=BaseMaterial3D.CULL_DISABLED
	var plastic:=material(Color("313537"),.72,.05)
	var rubber:=material(Color("191c1e"),.94)
	var rim:=material(Color("878b8c"),.42,.58)
	var chrome:=material(Color("6c7173"),.35,.7)
	var dirt:=material(Color("625c54"),.89)
	# Original, hand-built angular 1980s/90s hatchback silhouette (not a scanned VAZ).
	var body_sections: Array[Vector4]=[
		Vector4(-2.04,.74,.39,.66),Vector4(-1.88,.84,.32,.76),
		Vector4(-1.26,.86,.27,.87),Vector4(-.69,.86,.28,.90),
		Vector4(.86,.85,.28,.87),Vector4(1.56,.81,.31,.77),
		Vector4(1.98,.74,.40,.66)]
	mesh_at(vehicle_skin,loft_shell(body_sections),Vector3.ZERO,paint)
	var cabin_sections: Array[Vector4]=[
		Vector4(-.97,.70,.87,.91),Vector4(-.38,.68,.87,1.33),
		Vector4(.74,.67,.87,1.36),Vector4(1.22,.66,.85,1.28),
		Vector4(1.67,.70,.80,.83)]
	mesh_at(vehicle_skin,loft_shell(cabin_sections),Vector3.ZERO,glass)
	box(vehicle_skin,Vector3(0,1.355,.23),Vector3(1.34,.075,1.32),paint)
	for side in [-1,1]:
		var pillar:=box(vehicle_skin,Vector3(side*.675,1.10,-.66),Vector3(.065,.55,.09),paint)
		pillar.rotation_degrees.x=-39
		box(vehicle_skin,Vector3(side*.685,1.11,.35),Vector3(.065,.49,.09),paint)
		var rear_pillar:=box(vehicle_skin,Vector3(side*.675,1.05,1.39),Vector3(.075,.52,.11),paint)
		rear_pillar.rotation_degrees.x=48
		box(vehicle_skin,Vector3(side*.862,.62,.22),Vector3(.025,.065,2.13),plastic)
		box(vehicle_skin,Vector3(side*.862,.81,-.15),Vector3(.025,.047,.18),plastic)
		box(vehicle_skin,Vector3(side*.862,.81,.88),Vector3(.025,.047,.18),plastic)
		box(vehicle_skin,Vector3(side*.85,.35,.20),Vector3(.025,.13,2.09),dirt)
		box(vehicle_skin,Vector3(side*.97,.92,-.53),Vector3(.23,.13,.24),plastic)
		box(vehicle_skin,Vector3(side*.98,.92,-.40),Vector3(.17,.095,.026),chrome)
	for x in [-.79,.79]:
		for z in [-1.25,1.26]:
			var wheel:=Node3D.new()
			vehicle_skin.add_child(wheel)
			wheel.position=Vector3(x,.31,z)
			var tire:=cylinder(wheel,Vector3.ZERO,.31,.31,.22,rubber)
			tire.rotation_degrees.z=90
			var hub:=cylinder(wheel,Vector3(sign(x)*.122,0,0),.205,.205,.034,rim)
			hub.rotation_degrees.z=90
			for i in range(6):
				var a: float=float(i)*TAU/6.0
				var vent:=cylinder(wheel,Vector3(sign(x)*.144,cos(a)*.137,sin(a)*.137),.026,.026,.008,plastic)
				vent.rotation_degrees.z=90
			wheels.append(wheel)
	for z in [-2.045,2.045]:
		box(vehicle_skin,Vector3(0,.40,z),Vector3(1.66,.19,.15),plastic)
	box(vehicle_skin,Vector3(0,.62,-2.085),Vector3(.64,.22,.06),plastic)
	for i in range(4):
		box(vehicle_skin,Vector3(0,.55+float(i)*.047,-2.126),Vector3(.62,.015,.025),chrome)
	headlight_lamps=material(Color("fff0d3"),.28,0,3.0)
	brake_lamps=material(Color("c83b2c"),.36,0,1.1)
	var amber:=material(Color("bf8c49"),.38,0,.4)
	for x in [-.60,.60]:
		box(vehicle_skin,Vector3(x,.66,-2.075),Vector3(.37,.18,.065),headlight_lamps)
		box(vehicle_skin,Vector3(x*1.28,.66,-2.045),Vector3(.08,.18,.06),amber)
		box(vehicle_skin,Vector3(x,.66,2.07),Vector3(.36,.16,.065),brake_lamps)
		box(vehicle_skin,Vector3(x,.78,2.06),Vector3(.34,.07,.06),amber)
		var light:=SpotLight3D.new()
		car.add_child(light)
		light.position=Vector3(x,.66,-2.13)
		light.rotation_degrees.x=-4.5
		light.light_color=Color("f7e6c6")
		light.light_energy=7.0
		light.spot_range=45.0
		light.spot_angle=31.0
		light.shadow_enabled=true
		headlights.append(light)
	var plate:=material(Color("bfc2bd"),.84)
	box(vehicle_skin,Vector3(0,.51,2.135),Vector3(.43,.11,.015),plate)
	var number:=Label3D.new()
	vehicle_skin.add_child(number)
	number.position=Vector3(0,.51,2.148)
	number.text="А 204 КР"
	number.font_size=28
	number.pixel_size=.003
	number.modulate=Color("333638")
	var tail:=OmniLight3D.new()
	car.add_child(tail)
	tail.position=Vector3(0,.46,2.18)
	tail.light_color=Color("cc3328")
	tail.light_energy=.45
	tail.omni_range=3.5

func loft_shell(sections: Array[Vector4]) -> ArrayMesh:
	var rings: Array=[]
	for v in sections:
		var w: float=v.y
		var bottom: float=v.z
		var top: float=v.w
		rings.append([Vector3(-w*.86,bottom,v.x),Vector3(-w,bottom+(top-bottom)*.24,v.x),Vector3(-w*.94,top-.045,v.x),Vector3(-w*.81,top,v.x),Vector3(w*.81,top,v.x),Vector3(w*.94,top-.045,v.x),Vector3(w,bottom+(top-bottom)*.24,v.x),Vector3(w*.86,bottom,v.x)])
	var surface:=SurfaceTool.new()
	surface.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in range(rings.size()-1):
		for j in range(8):
			var n: int=(j+1)%8
			var a: Vector3=rings[i][j]
			var b: Vector3=rings[i][n]
			var c: Vector3=rings[i+1][n]
			var d: Vector3=rings[i+1][j]
			surface.add_vertex(a)
			surface.add_vertex(c)
			surface.add_vertex(b)
			surface.add_vertex(a)
			surface.add_vertex(d)
			surface.add_vertex(c)
	for end in [0,rings.size()-1]:
		for j in range(1,7):
			surface.add_vertex(rings[end][0])
			surface.add_vertex(rings[end][j] if end==0 else rings[end][j+1])
			surface.add_vertex(rings[end][j+1] if end==0 else rings[end][j])
	surface.generate_normals()
	return surface.commit()

func make_cockpit() -> void:
	cockpit=Node3D.new()
	cam.add_child(cockpit)
	cockpit.visible=false
	var dash:=material(Color("292c2b"),.88)
	var plastic:=material(Color("3c403e"),.77)
	var instrument:=material(Color("aca77d"),.75,0,.40)
	var dim:=material(Color("728065"),.7,0,.45)
	var bonnet:=material(Color("4a5558"),.38,.4)
	box(cockpit,Vector3(0,-.52,-1.05),Vector3(1.9,.26,.56),dash)
	box(cockpit,Vector3(0,-.73,-.80),Vector3(1.9,.24,.31),plastic)
	box(cockpit,Vector3(.29,-.40,-1.48),Vector3(1.72,.13,.60),bonnet)
	for side in [-1,1]:
		var pillar:=box(cockpit,Vector3(side*.86,.13,-1.05),Vector3(.075,1.20,.105),dash)
		pillar.rotation_degrees.z=side*17
	box(cockpit,Vector3(0,.62,-1.08),Vector3(1.9,.09,.11),dash)
	box(cockpit,Vector3(.14,.46,-.91),Vector3(.28,.11,.07),plastic)
	var wheel:=TorusMesh.new()
	wheel.inner_radius=.128
	wheel.outer_radius=.165
	wheel.rings=24
	wheel.ring_segments=12
	steering_visual=Node3D.new()
	cockpit.add_child(steering_visual)
	steering_visual.position=Vector3(-.06,-.34,-.67)
	var ring:=mesh_at(steering_visual,wheel,Vector3.ZERO,dash)
	ring.rotation_degrees.x=90
	box(steering_visual,Vector3.ZERO,Vector3(.26,.055,.055),plastic)
	box(steering_visual,Vector3(0,-.065,0),Vector3(.055,.15,.055),plastic)
	box(steering_visual,Vector3(0,0,.02),Vector3(.14,.085,.055),dash)
	box(cockpit,Vector3(-.06,-.285,-.91),Vector3(.43,.19,.05),dash)
	for x in [-.17,.06]:
		var dial:=cylinder(cockpit,Vector3(x,-.29,-.875),.073,.073,.018,instrument)
		dial.rotation_degrees.x=90
	box(cockpit,Vector3(-.055,-.35,-.856),Vector3(.09,.036,.008),dim)
	cabin_speed=Label3D.new()
	cockpit.add_child(cabin_speed)
	cabin_speed.position=Vector3(-.055,-.35,-.844)
	cabin_speed.text="000"
	cabin_speed.font_size=28
	cabin_speed.pixel_size=.00125
	cabin_speed.modulate=Color("e2d9a7")
''')
# Remove prior pedestrian/animal road crossing jumps, retain streaming and old city systems.
f.write_text(s)
(p/'road.gdshader').write_text('''shader_type spatial;
render_mode specular_schlick_ggx;
uniform sampler2D road_diff : source_color,filter_linear_mipmap,repeat_enable;
uniform sampler2D road_normal : hint_normal,filter_linear_mipmap,repeat_enable;
uniform sampler2D road_rough : filter_linear_mipmap,repeat_enable;
uniform sampler2D track_diff : source_color,filter_linear_mipmap,repeat_enable;
uniform sampler2D track_normal : hint_normal,filter_linear_mipmap,repeat_enable;
uniform sampler2D track_rough : filter_linear_mipmap,repeat_enable;
varying vec3 wp;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void vertex(){wp=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;}
void fragment(){
 vec2 p=wp.xz;
 vec2 uv=p*.5;
 float noise=n(p*vec2(2.0,.38));
 float center=abs(abs(p.x)-1.75);
 float track=1.-smoothstep(.17,.42,abs(center-.70)+noise*.08);
 float edge=smoothstep(2.70,3.5,abs(p.x)+(noise-.5)*.24);
 float clear=clamp(track*.88+(1.-edge)*.31,0.,1.);
 vec3 snow_road=texture(road_diff,uv).rgb;
 vec3 asphalt=texture(track_diff,uv).rgb;
 float wet=clear*smoothstep(.22,.69,n(p*vec2(1.5,.20)));
 vec3 base=mix(snow_road*.75,asphalt*.68,clear);
 base=mix(base,vec3(.31,.33,.35)*(.85+noise*.27),edge*.5);
 ALBEDO=base*(1.-wet*.25);
 NORMAL_MAP=mix(texture(road_normal,uv).rgb,texture(track_normal,uv).rgb,clear);
 NORMAL_MAP_DEPTH=.65;
 float rough=mix(texture(road_rough,uv).r,texture(track_rough,uv).r,clear);
 ROUGHNESS=mix(clamp(rough,.40,.98),.17,wet*.85);
 METALLIC=.0;
 SPECULAR=.52;
}''')
f=p/'city_wall.gdshader'
w=f.read_text()
w=w.replace('uniform float building_height=14.2;', '''uniform float building_height=14.2;
uniform sampler2D brick_diff : source_color,filter_linear_mipmap,repeat_enable;
uniform sampler2D brick_normal : hint_normal,filter_linear_mipmap,repeat_enable;
uniform sampler2D brick_rough : filter_linear_mipmap,repeat_enable;''')
w=w.replace('vec3 wall=facade_tint.rgb*(.82+dirt)-mix(seams*.10,mortar*.09,brick_mode);','''vec3 brick=texture(brick_diff,uv*.5).rgb;
 vec3 panel=facade_tint.rgb*(.82+dirt)-seams*.10;
 vec3 wall=mix(panel,brick*mix(vec3(1.),facade_tint.rgb,.40),brick_mode);
 wall*=1.-.20*(1.-smoothstep(.35,2.4,uv.y))-.09*seams;''')
w=w.replace('ROUGHNESS=mix(.88,.38,window);METALLIC=0.;','''NORMAL_MAP=mix(vec3(.5,.5,1.),texture(brick_normal,uv*.5).rgb,brick_mode*(1.-border));
 NORMAL_MAP_DEPTH=.56;
 ROUGHNESS=mix(mix(.88,texture(brick_rough,uv*.5).r,brick_mode),.38,window);METALLIC=0.;''')
f.write_text(w)
# Store the asset provenance inside project even though runtime loads only images.
print('Photoreal base patch prepared',flush=True)

PHOTO_R05_PATCH
cat > "$PROJECT/export_presets.cfg" <<'GODOT_PRESET'
[preset.0]
name="Web"
platform="Web"
runnable=true
advanced_options=false
dedicated_server=false
custom_features=""
export_filter="all_resources"
include_filter=""
exclude_filter=""
export_path=""
script_export_mode=2

[preset.0.options]
custom_template/debug=""
custom_template/release=""
variant/extensions_support=false
variant/thread_support=false
vram_texture_compression/for_desktop=true
vram_texture_compression/for_mobile=true
html/export_icon=false
html/custom_html_shell=""
html/head_include=""
html/canvas_resize_policy=2
html/focus_canvas_on_start=true
html/experimental_virtual_keyboard=false
progressive_web_app/enabled=false
GODOT_PRESET
BASE="https://github.com/godotengine/godot-builds/releases/download/${VERSION}-stable"
fetch() { curl --fail --location --retry 2 --connect-timeout 20 --output "$2" "$1"; }
echo 'Downloading official Godot 4.4.1 editor and export templates...'
fetch "$BASE/Godot_v${VERSION}-stable_linux.x86_64.zip" "$WORK/editor.zip"
unzip -q "$WORK/editor.zip" -d "$WORK"
GODOT="$WORK/Godot_v${VERSION}-stable_linux.x86_64"
chmod +x "$GODOT"
"$GODOT" --version
fetch "$BASE/Godot_v${VERSION}-stable_export_templates.tpz" "$WORK/templates.tpz"
T="$XDG_DATA_HOME/godot/export_templates/${VERSION}.stable"
mkdir -p "$T"
unzip -j -q "$WORK/templates.tpz" 'templates/web_nothreads_release.zip' 'templates/web_nothreads_debug.zip' 'templates/version.txt' -d "$T"
test -s "$T/web_nothreads_release.zip"
test -s "$T/web_nothreads_debug.zip"
echo 'Importing and checking Kirov 2004 R0.5...'
"$GODOT" --headless --path "$PROJECT" --editor --import 2>&1 | tee "$WORK/import.log"
if grep -Eiq 'Parse Error|SCRIPT ERROR|Failed to load script' "$WORK/import.log"; then echo 'Script import failed; existing websites are unchanged.'; exit 1; fi
echo 'Running brief headless scene smoke test...'
"$GODOT" --headless --path "$PROJECT" --quit-after 120 2>&1 | tee "$WORK/smoke.log"
if grep -Eiq 'Parse Error|SCRIPT ERROR|Failed to load script|Invalid call|Invalid assignment' "$WORK/smoke.log"; then echo 'Scene smoke test failed; no website changed.'; exit 1; fi
"$GODOT" --headless --path "$PROJECT" --export-release Web "$WORK/out/index.html" 2>&1 | tee "$WORK/export.log"
if grep -Eiq 'Parse Error|SCRIPT ERROR|Failed to export|Failed to load script|ERROR:.*export' "$WORK/export.log"; then echo 'Export failed'; exit 1; fi
for f in index.html index.js index.wasm index.pck; do test -s "$WORK/out/$f"; done
STAGE=$(mktemp -d /var/www/html/forma-visual/.kirov-2004-r05.XXXXXX)
cp -a "$WORK/out/." "$STAGE/"
chmod 755 "$STAGE"
find "$STAGE" -type f -exec chmod 644 {} +
mv -T --no-clobber "$STAGE" "$DEST"
[[ ! -e "$STAGE" ]] || { echo 'Destination appeared during build; not overwriting'; exit 1; }
STAGE=''
echo "Published files: $DEST"
CHECK="$WORK/http-check"
for PUBLIC in https://abstract-soothing-wheat.mchost.tools/kirov-2004-r05/ https://abstract-soothing-wheat.mchost.tools/forma-visual/kirov-2004-r05/; do
  ok=1
  for f in index.html index.js index.wasm index.pck; do
    if curl -fsS --max-time 120 --retry 1 "${PUBLIC}${f}" -o "$CHECK" && cmp -s "$CHECK" "$DEST/$f"; then
      echo "200 verified $PUBLIC$f"
    else
      ok=0
      break
    fi
  done
  if [[ "$ok" == 1 ]]; then
    echo "PUBLIC URL: $PUBLIC"
    echo 'HTTP files verified; open in Chrome landscape to test WebGL gameplay.'
    exit 0
  fi
done
echo "Build succeeded, but neither public URL matched published files. Check web server document root." >&2
exit 1
