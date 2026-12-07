import bpy, math, pathlib, json, random
from mathutils import Vector
OUT=pathlib.Path('/tmp/forma-curtains'); OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.threads_mode='FIXED'; s.render.threads=4
s.frame_start=1; s.frame_end=130
# Reference-driven preset; distances in metres.
NICHE_WIDTH=.70
NICHE_DEPTH=.12
CEILING_Z=2.84
NICHE_BACK=-.36
FRONT=NICHE_BACK+NICHE_WIDTH
TOP=CEILING_Z+NICHE_DEPTH-.045
LED_POWER=65
s['niche_width_m']=NICHE_WIDTH; s['niche_depth_m']=NICHE_DEPTH; s['led_power_w']=LED_POWER
def solid(name,color,rough=.7):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=rough
    return m
def textile(name,color,sheer=False):
    m=solid(name,color,.79 if sheer else .83); n=m.node_tree.nodes; l=m.node_tree.links
    p=n.get('Principled BSDF')
    p.inputs['Sheen Weight'].default_value=.21 if sheer else .32
    p.inputs['Sheen Roughness'].default_value=.72
    uv=n.new('ShaderNodeTexCoord')
    def noise(scale,detail=2):
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale
        t.inputs['Detail'].default_value=detail
        l.new(uv.outputs['UV'],t.inputs['Vector']); return t
    w=[]
    for axis in ['X','Y']:
        a=n.new('ShaderNodeTexWave'); a.wave_type='BANDS'; a.bands_direction=axis
        a.inputs['Scale'].default_value=105 if not sheer else 145
        a.inputs['Distortion'].default_value=.35
        a.inputs['Detail Scale'].default_value=1.8
        l.new(uv.outputs['UV'],a.inputs['Vector']); w.append(a)
    mult=n.new('ShaderNodeMath'); mult.operation='MULTIPLY'
    l.new(w[0].outputs['Fac'],mult.inputs[0]); l.new(w[1].outputs['Fac'],mult.inputs[1])
    grain=noise(220,2)
    mix=n.new('ShaderNodeMixRGB'); mix.blend_type='MULTIPLY'; mix.inputs[0].default_value=.45
    l.new(mult.outputs[0],mix.inputs[1]); l.new(grain.outputs['Fac'],mix.inputs[2])
    ramp=n.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.12
    ramp.color_ramp.elements[0].color=tuple(v*.73 for v in color)+(1,)
    ramp.color_ramp.elements[1].position=.87
    ramp.color_ramp.elements[1].color=tuple(min(1,v*1.18) for v in color)+(1,)
    l.new(mix.outputs[0],ramp.inputs[0]); l.new(ramp.outputs[0],p.inputs['Base Color'])
    bump=n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.28 if sheer else .40
    bump.inputs['Distance'].default_value=.00016 if sheer else .00042
    l.new(mix.outputs[0],bump.inputs['Height']); l.new(bump.outputs[0],p.inputs['Normal'])
    tr=n.new('ShaderNodeBsdfTranslucent')
    tr.inputs['Color'].default_value=(*color,1)
    l.new(bump.outputs[0],tr.inputs['Normal'])
    diffuse=n.new('ShaderNodeMixShader'); diffuse.inputs[0].default_value=.48 if sheer else .045
    l.new(p.outputs[0],diffuse.inputs[1]); l.new(tr.outputs[0],diffuse.inputs[2])
    if sheer:
        transparent=n.new('ShaderNodeBsdfTransparent'); transparent.inputs[0].default_value=(.97,.96,.94,1)
        # Mean open area ~52%, fine yarn density modulation. Single surface, not double shell.
        openness=n.new('ShaderNodeMapRange'); openness.inputs['To Min'].default_value=.38; openness.inputs['To Max'].default_value=.68
        l.new(mult.outputs[0],openness.inputs['Value'])
        final=n.new('ShaderNodeMixShader'); l.new(openness.outputs[0],final.inputs[0])
        l.new(diffuse.outputs[0],final.inputs[1]); l.new(transparent.outputs[0],final.inputs[2])
        l.new(final.outputs[0],n.get('Material Output').inputs['Surface'])
    else: l.new(diffuse.outputs[0],n.get('Material Output').inputs['Surface'])
    return m
linen=textile('Natural taupe linen',(.34,.25,.17))
voile=textile('Ivory woven sheer',(.80,.77,.72),True)
white=solid('Warm white plaster',(.79,.78,.75))
wood=solid('Natural oak',(.30,.19,.105),.40)
n=wood.node_tree.nodes; l=wood.node_tree.links; p=n.get('Principled BSDF')
tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeVectorMath'); mp.operation='MULTIPLY'; mp.inputs[1].default_value=(2,90,12)
l.new(tc.outputs['Generated'],mp.inputs[0])
t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=3.8; t.inputs['Detail'].default_value=4
l.new(mp.outputs[0],t.inputs[0])
r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.15,.085,.039,1); r.color_ramp.elements[1].color=(.43,.30,.17,1)
l.new(t.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color'])
bump=n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.30; bump.inputs['Distance'].default_value=.00065
l.new(t.outputs['Fac'],bump.inputs['Height']); l.new(bump.outputs[0],p.inputs['Normal'])
metal=solid('Dark rail',(.09,.085,.08),.4)
def box(name,loc,dim,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=name; o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(mat); return o
floor=box('Collision floor',(0,2.8,-.057),(6,7,.11),wood); floor.modifiers.new('Floor collision','COLLISION')
floor.collision.thickness_outer=.003
# Long oak boards, thin joints above a continuous collision surface.
rng=random.Random(15)
for j in range(30):
    y=-.36+j*.207
    if j%2:
        for x,w in [(-2.25,1.5),(.25,3.5),(2.5,1)]:
            box('Oak plank',(x,y,-.007),(w-.003,.204,.012),wood)
    else:
        for x,w in [(-1.5,3),(1.5,3)]:
            box('Oak plank',(x,y,-.007),(w-.003,.204,.012),wood)
# One continuous recessed strip, no exposed rod and no overlap between ceiling and cloth.
for x in [-2.68,2.68]:
    box('Window reveal',(x,-.45,1.5),(.64,.18,3),white)
box('Window header',(0,-.45,2.94),(4.72,.18,.12),white)
box('Ceiling field',(0,(FRONT+6)/2,CEILING_Z+.12),(6,6-FRONT,.24),white)
box('Recess soffit',(0,(NICHE_BACK+FRONT)/2,CEILING_Z+NICHE_DEPTH+.08),(6,NICHE_WIDTH,.16),white)
box('Recess rear',(0,-.49,CEILING_Z+.10),(6,.26,.20),white)
for x in [-2.96,2.96]: box('Side wall',(x,2.65,1.5),(.08,6.4,3),white)
for x in [-2.34,0,2.34]: box('Window frame',(x,-.48,1.45),(.04,.07,2.84),metal)
for z in [.035,2.82]: box('Window horizontal frame',(0,-.48,z),(4.72,.07,.04),metal)
for y in [-.19,.10]: box('Concealed rail',(0,y,TOP+.024),(5.15,.029,.025),metal)
# Outdoor geometry only for daylight/shadow transmission test.
ground=solid('Garden ground',(.15,.21,.095))
leafmats=[solid('Muted leaf '+str(i),v) for i,v in enumerate([(.09,.16,.045),(.17,.24,.075),(.23,.29,.10)])]
box('Garden ground',(0,-5,-.10),(24,15,.18),ground)
bark=solid('Bark',(.12,.078,.045))
for x,y,h in [(-2.7,-3.8,5.0),(.1,-4.4,5.8),(2.7,-4.8,4.9)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=.085,depth=h,location=(x,y,h/2))
    bpy.context.object.data.materials.append(bark)
    for i in range(30):
        z=rng.uniform(1.5,h); xx=x+rng.uniform(-1.25,1.25); yy=y+rng.uniform(-.8,.8)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=rng.uniform(.13,.38),location=(xx,yy,z))
        o=bpy.context.object; o.scale=(1.5,1.0,.55); o.data.materials.append(leafmats[i%3])
def curtain(name,x0,x1,y,mat,sheer,phase):
    nx,ny=(96,100) if sheer else (64,100)
    width=x1-x0; center=(x0+x1)*.5; height=TOP+(.045 if not sheer else -.012)
    lift=.075
    # Rest fabric is wider than the track; only upper edge is gathered over time.
    fullness=1.12 if sheer else 1.16
    free=width*fullness
    waves=13 if sheer else 4.2
    verts=[]; faces=[]
    for j in range(ny+1):
        v=j/ny
        for i in range(nx+1):
            u=i/nx
            angle=2*math.pi*(u*waves+.075*math.sin(u*15+phase))
            amp=(.062 if sheer else .099)*(1+.19*math.sin(u*17+phase))*(1-.19*v)
            yy=y+amp*math.cos(angle+.43*v*math.sin(u*14+phase))+.027*v*math.sin(u*11+phase)
            verts.append((center+free*(u-.5),yy,TOP+lift-height*v+.008*v*math.sin(u*17+phase)))
    for j in range(ny):
        for i in range(nx):
            a=j*(nx+1)+i; faces.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    o=bpy.data.objects.new(name,me); s.collection.objects.link(o); o.data.materials.append(mat)
    hem=mat.copy(); hem.name=name+' sewn hem'
    hp=hem.node_tree.nodes.get('Principled BSDF')
    cc=hp.inputs['Base Color'].default_value[:]; hp.inputs['Base Color'].default_value=tuple(v*.93 for v in cc[:3])+(1,)
    o.data.materials.append(hem)
    uv=me.uv_layers.new(name='Fabric physical UV')
    for poly in me.polygons:
        poly.use_smooth=True
        j,i=divmod(poly.index,nx)
        if i==0 or i==nx-1 or j>=ny-2: poly.material_index=1
        for li in poly.loop_indices:
            vi=me.loops[li].vertex_index; row,col=divmod(vi,nx+1)
            uv.data[li].uv=(col/nx*free,row/ny*height)
    o.shape_key_add(name='Rest fabric')
    gather=o.shape_key_add(name='Gather on rail')
    for i in range(nx+1):
        u=i/nx; angle=2*math.pi*(u*waves+.075*math.sin(u*15+phase))
        gather.data[i].co.x=center+width*(u-.5)
        gather.data[i].co.y=y+(.067 if sheer else .105)*math.cos(angle)
        gather.data[i].co.z=TOP
    gather.value=0; gather.keyframe_insert(data_path='value',frame=1)
    gather.value=1; gather.keyframe_insert(data_path='value',frame=55)
    g=o.vertex_groups.new(name='Rail pins'); g.add(list(range(nx+1)),1,'REPLACE')
    c=o.modifiers.new('Blender gathered cloth simulation','CLOTH'); c.settings.vertex_group_mass=g.name; c.settings.quality=7
    c.settings.mass=.045 if sheer else .17
    c.settings.tension_stiffness=25; c.settings.compression_stiffness=18; c.settings.shear_stiffness=12
    c.settings.bending_stiffness=.035 if sheer else .18
    c.settings.air_damping=3
    c.collision_settings.use_self_collision=True; c.collision_settings.self_distance_min=.003
    c.collision_settings.distance_min=.004
    c.point_cache.frame_start=1; c.point_cache.frame_end=130
    return o
obs=[curtain('Mandatory sheer',-2.42,2.42,-.19,voile,True,.8),curtain('Linen left',-2.58,-1.40,.10,linen,False,1.5),curtain('Linen right',1.40,2.58,.10,linen,False,3.1)]
def snapshot(o):
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=ev.to_mesh(); pts=[v.co.copy() for v in me.vertices]; ev.to_mesh_clear(); return pts
s.frame_set(1); initial=[snapshot(o) for o in obs]
for f in range(2,131):
    s.frame_set(f); bpy.context.view_layer.update()
    if f%20==0: print('Cloth frame',f,flush=True)
proof={}; baked=[]
dg=bpy.context.evaluated_depsgraph_get()
for o,old in zip(obs,initial):
    new=snapshot(o); delta=max((a-b).length for a,b in zip(old,new))
    # Measure free cloth separately from animated pinned edge.
    nx=96 if o.name=='Mandatory sheer' else 64
    free_delta=max((a-b).length for a,b in zip(old[nx+1:],new[nx+1:]))
    if not math.isfinite(delta) or free_delta<1e-5: raise RuntimeError('Cloth did not deform '+o.name)
    proof[o.name]={'max_displacement_m':delta,'free_cloth_displacement_m':free_delta}
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    baked.append((o,me))
for o,me in baked:
    name=o.name; bpy.data.objects.remove(o,do_unlink=True)
    ob=bpy.data.objects.new(name,me); s.collection.objects.link(ob)
    sub=ob.modifiers.new('Smooth fabric','SUBSURF'); sub.levels=1; sub.render_levels=1
    if name!='Mandatory sheer':
        thick=ob.modifiers.new('Fabric thickness','SOLIDIFY'); thick.thickness=.0008
    print(name, 'floor minimum', min(v.co.z for v in me.vertices), flush=True)
def area(name,loc,target,power,size,color=(1,1,1),size_y=None):
    d=bpy.data.lights.new(name,'AREA'); d.energy=power; d.color=color
    if size_y: d.shape='RECTANGLE'; d.size=size; d.size_y=size_y
    else: d.shape='DISK'; d.size=size
    o=bpy.data.objects.new(name,d); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler(); return o
day=area('Diffuse sky at window',(0,-1.6,2.1),(0,2,1.4),95,4.4,(.94,.97,1),2.8)
sun_data=bpy.data.lights.new('Directional sunlight','SUN'); sun_data.energy=2.0; sun_data.angle=.035; sun_data.color=(1,.91,.78)
sun=bpy.data.objects.new('Directional sunlight',sun_data); s.collection.objects.link(sun); sun.rotation_euler=Vector((.37,1,-.53)).to_track_quat('-Z','Y').to_euler()
fill=area('Room bounce',(0,4.8,2.65),(0,0,1.5),65,4)
led=area('Hidden warm LED',(0,FRONT-.035,CEILING_Z+.012),(0,.10,1.1),LED_POWER,5.1,(1,.72,.45),.022)
world=bpy.data.worlds.new('World'); s.world=world; world.use_nodes=True; world.node_tree.nodes.get('Background').inputs[0].default_value=(.48,.60,.78,1); world.node_tree.nodes.get('Background').inputs[1].default_value=.22
camd=bpy.data.cameras.new('Camera'); cam=bpy.data.objects.new('Camera',camd); s.collection.objects.link(cam); s.camera=cam
def camera(loc,target,lens):
    cam.location=loc; cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler(); camd.lens=lens
camera((1.25,5.6,1.42),(0,.0,1.45),35)
s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=192; s.cycles.adaptive_threshold=.018; s.cycles.transparent_max_bounces=16; s.cycles.use_denoising=False
s.render.resolution_x=1200; s.render.resolution_y=900; s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'; s.view_settings.view_transform='AgX'
led.hide_render=True
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'curtains.blend'))
def render(name):
    s.render.filepath=str(OUT/name); bpy.ops.render.render(write_still=True)
render('01-day.png')
day.hide_render=True; sun.hide_render=True; led.hide_render=False; fill.data.energy=18; world.node_tree.nodes.get('Background').inputs[1].default_value=.025
render('02-night.png')
day.hide_render=False; sun.hide_render=False; led.hide_render=True; fill.data.energy=65; world.node_tree.nodes.get('Background').inputs[1].default_value=.22
camera((-1.25,1.75,.90),(-1.83,.10,.72),48)
render('03-detail.png')
(OUT/'proof.json').write_text(json.dumps({'blender':bpy.app.version_string,'engine':s.render.engine,'frame':130,'max_displacement_m':proof},indent=2))
print('VERIFIED CURTAIN RENDERS',proof,flush=True)
