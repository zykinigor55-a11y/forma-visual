import bpy, math, pathlib, json
from mathutils import Vector
OUT=pathlib.Path('/tmp/forma-curtains'); OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.threads_mode='FIXED'; s.render.threads=4
s.frame_start=1; s.frame_end=110
def solid(name,color,rough=.7):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1); p.inputs['Roughness'].default_value=rough
    return m
def textile(name,color,sheer=False):
    m=solid(name,color,.82 if sheer else .86); n=m.node_tree.nodes; l=m.node_tree.links
    p=n.get('Principled BSDF'); p.inputs['Sheen Weight'].default_value=.28 if sheer else .38
    uv=n.new('ShaderNodeTexCoord')
    w=[]
    for axis in ['X','Y']:
        a=n.new('ShaderNodeTexWave'); a.wave_type='BANDS'; a.bands_direction=axis
        a.inputs['Scale'].default_value=260; a.inputs['Distortion'].default_value=.13
        l.new(uv.outputs['UV'],a.inputs['Vector']); w.append(a)
    mult=n.new('ShaderNodeMath'); mult.operation='MULTIPLY'
    l.new(w[0].outputs['Color'],mult.inputs[0]); l.new(w[1].outputs['Color'],mult.inputs[1])
    bump=n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.18; bump.inputs['Distance'].default_value=.00025
    l.new(mult.outputs[0],bump.inputs['Height']); l.new(bump.outputs[0],p.inputs['Normal'])
    if sheer:
        tr=n.new('ShaderNodeBsdfTranslucent'); tr.inputs['Color'].default_value=(*color,1)
        mix=n.new('ShaderNodeMixShader'); mix.inputs[0].default_value=.40
        l.new(p.outputs[0],mix.inputs[1]); l.new(tr.outputs[0],mix.inputs[2])
        transparent=n.new('ShaderNodeBsdfTransparent'); mix2=n.new('ShaderNodeMixShader'); mix2.inputs[0].default_value=.36
        l.new(mix.outputs[0],mix2.inputs[1]); l.new(transparent.outputs[0],mix2.inputs[2]); l.new(mix2.outputs[0],n.get('Material Output').inputs['Surface'])
    return m
linen=textile('Linen procedural weave',(.52,.43,.34)); voile=textile('Voile diffuse transmission',(.86,.83,.77),True)
white=solid('Warm white plaster',(.78,.77,.74)); wood=solid('Oak floor',(.28,.19,.12),.48)
metal=solid('Dark rail',(.09,.085,.08),.4)
def box(name,loc,dim,mat):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.name=name; o.dimensions=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(mat); return o
floor=box('Floor',(0,1.2,-.055),(6,6,.1),wood); floor.modifiers.new('Floor collision','COLLISION')
# window wall opening with opaque surround
box('Wall left',(-2.25,-.45,1.5),(1.5,.18,3),white); box('Wall right',(2.25,-.45,1.5),(1.5,.18,3),white)
box('Window head',(0,-.45,2.92),(3,.18,.16),white)
box('Ceiling front',(0,3.12,2.94),(6,4.84,.12),white)
box('Side wall right',(3,2.2,1.5),(.12,5.5,3),white)
box('Side wall left',(-3,2.2,1.5),(.12,5.5,3),white)
box('Recess back',(0,-.29,3.06),(6,.35,.12),white)
box('Recess top',(0,.24,3.06),(6,.95,.12),white)
for x in [-1.48,0,1.48]: box('Window vertical frame',(x,-.48,1.48),(.045,.08,2.85),metal)
for z in [.08,2.82]: box('Window horizontal frame',(0,-.48,z),(3,.08,.045),metal)
for y in [.06,.45]: box('Concealed rail',(0,y,2.975),(3.5,.035,.035),metal)
def curtain(name,x0,x1,y,mat,sheer,phase):
    nx,ny=(96,100) if sheer else (64,100)
    width=x1-x0; center=(x0+x1)*.5; height=2.965
    # Rest fabric is wider than the track; only upper edge is gathered over time.
    fullness=1.40 if sheer else 1.38
    free=width*fullness
    waves=10 if sheer else 4.5
    verts=[]; faces=[]
    for j in range(ny+1):
        v=j/ny
        for i in range(nx+1):
            u=i/nx
            angle=2*math.pi*(u*waves+.075*math.sin(u*15+phase))
            amp=(.028 if sheer else .045)*(1+.18*math.sin(u*17+phase))
            yy=y+amp*math.cos(angle+.28*v*math.sin(u*14+phase))+.015*v*math.sin(u*11+phase)
            verts.append((center+free*(u-.5),yy,2.958-height*v+.006*v*math.sin(u*17+phase)))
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
        gather.data[i].co.y=y+(.06 if sheer else .085)*math.cos(angle)
    gather.value=0; gather.keyframe_insert(data_path='value',frame=1)
    gather.value=1; gather.keyframe_insert(data_path='value',frame=48)
    g=o.vertex_groups.new(name='Rail pins'); g.add(list(range(nx+1)),1,'REPLACE')
    c=o.modifiers.new('Blender gathered cloth simulation','CLOTH'); c.settings.vertex_group_mass=g.name; c.settings.quality=7
    c.settings.mass=.045 if sheer else .17
    c.settings.tension_stiffness=25; c.settings.compression_stiffness=18; c.settings.shear_stiffness=12
    c.settings.bending_stiffness=.035 if sheer else .18
    c.settings.air_damping=3
    c.collision_settings.use_self_collision=True; c.collision_settings.self_distance_min=.003
    c.collision_settings.distance_min=.004
    c.point_cache.frame_start=1; c.point_cache.frame_end=110
    return o
obs=[curtain('Mandatory sheer',-1.48,1.48,.06,voile,True,.8),curtain('Linen left',-1.78,-.82,.45,linen,False,1.5),curtain('Linen right',.82,1.78,.45,linen,False,3.1)]
def snapshot(o):
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=ev.to_mesh(); pts=[v.co.copy() for v in me.vertices]; ev.to_mesh_clear(); return pts
s.frame_set(1); initial=[snapshot(o) for o in obs]
for f in range(2,111):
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
    thick=ob.modifiers.new('Fabric thickness','SOLIDIFY'); thick.thickness=.00035 if name=='Mandatory sheer' else .0011
def area(name,loc,target,power,size,color=(1,1,1),size_y=None):
    d=bpy.data.lights.new(name,'AREA'); d.energy=power; d.color=color
    if size_y: d.shape='RECTANGLE'; d.size=size; d.size_y=size_y
    else: d.shape='DISK'; d.size=size
    o=bpy.data.objects.new(name,d); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler(); return o
day=area('Window daylight',(0,-2,1.65),(0,2,1.4),360,3.2,(1,.94,.85),2.8)
fill=area('Room bounce',(0,3.8,2.7),(0,0,1.5),210,3)
led=area('Hidden warm LED',(0,.63,2.88),(0,.35,1.0),75,3.4,(1,.64,.33),.025)
world=bpy.data.worlds.new('World'); s.world=world; world.use_nodes=True; world.node_tree.nodes.get('Background').inputs[0].default_value=(.48,.60,.78,1); world.node_tree.nodes.get('Background').inputs[1].default_value=.22
camd=bpy.data.cameras.new('Camera'); cam=bpy.data.objects.new('Camera',camd); s.collection.objects.link(cam); s.camera=cam
def camera(loc,target,lens):
    cam.location=loc; cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler(); camd.lens=lens
camera((1.25,5.65,1.58),(0,.1,1.47),43)
s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=192; s.cycles.use_denoising=False
s.render.resolution_x=1000; s.render.resolution_y=800; s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'; s.view_settings.view_transform='AgX'
led.hide_render=True
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'curtains.blend'))
def render(name):
    s.render.filepath=str(OUT/name); bpy.ops.render.render(write_still=True)
render('01-day.png')
day.hide_render=True; led.hide_render=False; fill.data.energy=25; world.node_tree.nodes.get('Background').inputs[1].default_value=.025
render('02-night.png')
day.hide_render=False; led.hide_render=True; fill.data.energy=80; world.node_tree.nodes.get('Background').inputs[1].default_value=.22
camera((-.72,2.05,1.55),(-1.05,.35,1.45),55)
render('03-detail.png')
(OUT/'proof.json').write_text(json.dumps({'blender':bpy.app.version_string,'engine':s.render.engine,'frame':110,'max_displacement_m':proof},indent=2))
print('VERIFIED CURTAIN RENDERS',proof,flush=True)
