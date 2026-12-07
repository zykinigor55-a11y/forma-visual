import bpy, math, pathlib, json, random, os, shutil, struct, numpy as np
from mathutils import Vector
OUT=pathlib.Path('/tmp/forma-curtains'); OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.threads_mode='FIXED'; s.render.threads=4
s.frame_start=1; s.frame_end=180
# Reference-driven preset; distances in metres.
NICHE_WIDTH=float(os.getenv('FORMA_NICHE_WIDTH','0.70'))
NICHE_DEPTH=float(os.getenv('FORMA_NICHE_DEPTH','0.18'))
CEILING_Z=float(os.getenv('FORMA_CEILING_HEIGHT','2.84'))
assert .56<=NICHE_WIDTH<=.95 and .12<=NICHE_DEPTH<=.30 and 2.3<=CEILING_Z<=3.8
NICHE_BACK=-.36
FRONT=NICHE_BACK+NICHE_WIDTH
TOP=CEILING_Z+NICHE_DEPTH-.045
FASCIA_BOTTOM=CEILING_Z-max(0.0,.18-NICHE_DEPTH)-.025
SHEER_Y=NICHE_BACK+.15
LINEN_Y=FRONT-.18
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
    p.inputs['Sheen Weight'].default_value=.18 if sheer else .43
    p.inputs['Sheen Roughness'].default_value=.78
    uv=n.new('ShaderNodeTexCoord')
    def noise(scale,detail=2):
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale
        t.inputs['Detail'].default_value=detail
        l.new(uv.outputs['UV'],t.inputs['Vector']); return t
    w=[]
    for axis in ['X','Y']:
        a=n.new('ShaderNodeTexWave'); a.wave_type='BANDS'; a.bands_direction=axis
        a.inputs['Scale'].default_value=175 if not sheer else 220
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
    ramp.color_ramp.elements[0].color=tuple(v*.88 for v in color)+(1,)
    ramp.color_ramp.elements[1].position=.87
    ramp.color_ramp.elements[1].color=tuple(min(1,v*1.08) for v in color)+(1,)
    l.new(mix.outputs[0],ramp.inputs[0]); l.new(ramp.outputs[0],p.inputs['Base Color'])
    bump=n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.18 if sheer else .23
    bump.inputs['Distance'].default_value=.00009 if sheer else .00019
    l.new(mix.outputs[0],bump.inputs['Height']); l.new(bump.outputs[0],p.inputs['Normal'])
    tr=n.new('ShaderNodeBsdfTranslucent')
    tr.inputs['Color'].default_value=(*color,1)
    l.new(bump.outputs[0],tr.inputs['Normal'])
    diffuse=n.new('ShaderNodeMixShader'); diffuse.inputs[0].default_value=.56 if sheer else .035
    l.new(p.outputs[0],diffuse.inputs[1]); l.new(tr.outputs[0],diffuse.inputs[2])
    if sheer:
        transparent=n.new('ShaderNodeBsdfTransparent'); transparent.inputs[0].default_value=(.97,.96,.94,1)
        # Mean open area ~52%, fine yarn density modulation. Single surface, not double shell.
        openness=n.new('ShaderNodeMapRange'); openness.inputs['To Min'].default_value=.48; openness.inputs['To Max'].default_value=.82
        l.new(mult.outputs[0],openness.inputs['Value'])
        final=n.new('ShaderNodeMixShader'); l.new(openness.outputs[0],final.inputs[0])
        l.new(diffuse.outputs[0],final.inputs[1]); l.new(transparent.outputs[0],final.inputs[2])
        l.new(final.outputs[0],n.get('Material Output').inputs['Surface'])
    else: l.new(diffuse.outputs[0],n.get('Material Output').inputs['Surface'])
    return m
linen=textile('Natural taupe linen',(.55,.43,.31))
voile=textile('Ivory woven sheer',(.88,.86,.81),True)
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
box('Continuous niche fascia',(0,FRONT+.026,(CEILING_Z+NICHE_DEPTH+FASCIA_BOTTOM)/2),(6,.052,CEILING_Z+NICHE_DEPTH-FASCIA_BOTTOM),white)
box('Recess soffit',(0,(NICHE_BACK+FRONT)/2,CEILING_Z+NICHE_DEPTH+.08),(6,NICHE_WIDTH,.16),white)
box('Recess rear',(0,-.49,CEILING_Z+.10),(6,.26,.20),white)
for x in [-2.96,2.96]: box('Side wall',(x,2.65,1.5),(.08,6.4,3),white)
for x in [-2.34,0,2.34]: box('Window frame',(x,-.48,1.45),(.04,.07,2.84),metal)
for z in [.035,2.82]: box('Window horizontal frame',(0,-.48,z),(4.72,.07,.04),metal)
for y in [SHEER_Y,LINEN_Y]: box('Concealed rail',(0,y,TOP+.024),(5.15,.029,.025),metal)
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
    width=x1-x0; center=(x0+x1)*.5
    nx=max(72,round(width*(46 if sheer else 66))); ny=128
    height=TOP+(.055 if not sheer else -.012)
    lift=.085
    # Round, broad asymmetric folds. Rest shape is sewn with genuine extra arc length,
    # then upper edge is gathered and lowered into the final track during Cloth.
    rest_width=width*1.13
    waves=max(3,round(width/(.34 if sheer else .29)))
    amp0=.080 if sheer else .125
    def profile(u,v,spread):
        ang=2*math.pi*(u*waves+.07*math.sin(u*15+phase)+.021*math.sin(u*39+phase))
        ang+=.20*v*math.sin(u*12+phase)+.14*v*v*math.sin(u*25+phase)
        amp=amp0*(1+.13*math.sin(u*17+phase)+.08*math.cos(u*31+phase))*(1-.12*v)
        flare=.015*math.sin(u*13+phase)*v*v
        yy=y+amp*(math.cos(ang)+.12*math.cos(2*ang+.4))+flare
        xx=center+spread*(u-.5)+.016*v*math.sin(ang+.55)
        return xx,yy
    verts=[]; faces=[]; arc=[0.0]
    for i in range(1,nx+1):
        p=profile((i-1)/nx,0,rest_width); q=profile(i/nx,0,rest_width)
        arc.append(arc[-1]+math.dist(p,q))
    for j in range(ny+1):
        v=j/ny
        for i in range(nx+1):
            u=i/nx; xx,yy=profile(u,v,rest_width)
            verts.append((xx,yy,TOP+lift-height*v+.003*v*math.sin(u*19+phase)))
    for j in range(ny):
        for i in range(nx):
            a=j*(nx+1)+i; faces.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    o=bpy.data.objects.new(name,me); s.collection.objects.link(o); o.data.materials.append(mat)
    o['sheet_width_m']=arc[-1]; o['installed_width_m']=width; o['fullness']=arc[-1]/width
    o['floor_allowance_m']=.055 if not sheer else -.012
    o['nx']=nx; o['ny']=ny; o['phase']=phase; o['track_y']=y
    # Actual physical UV length from the rest fabric, rather than projected width.
    uv=me.uv_layers.new(name='Fabric physical UV')
    for poly in me.polygons:
        poly.use_smooth=True
        for li in poly.loop_indices:
            vi=me.loops[li].vertex_index; row,col=divmod(vi,nx+1)
            uv.data[li].uv=(arc[col],row/ny*height)
    o.shape_key_add(name='Rest fabric')
    gather=o.shape_key_add(name='Gather on rail')
    for i in range(nx+1):
        u=i/nx; xx,yy=profile(u,0,width)
        gather.data[i].co=(xx,yy,TOP)
    gather.value=0; gather.keyframe_insert(data_path='value',frame=1)
    gather.value=1; gather.keyframe_insert(data_path='value',frame=70)
    g=o.vertex_groups.new(name='Rail pins'); g.add(list(range(nx+1)),1,'REPLACE')
    c=o.modifiers.new('Blender gathered cloth simulation','CLOTH'); c.settings.vertex_group_mass=g.name; c.settings.quality=8
    c.settings.mass=.055 if sheer else .19
    c.settings.tension_stiffness=30; c.settings.compression_stiffness=22; c.settings.shear_stiffness=14
    c.settings.bending_stiffness=.055 if sheer else .30
    c.settings.air_damping=4
    c.collision_settings.use_self_collision=True; c.collision_settings.self_distance_min=.0025
    c.collision_settings.distance_min=.004
    c.point_cache.frame_start=1; c.point_cache.frame_end=180
    return o
obs=[curtain('Mandatory sheer',-2.42,2.42,SHEER_Y,voile,True,.8),curtain('Linen left',-2.58,-1.40,LINEN_Y,linen,False,1.5),curtain('Linen right',1.40,2.58,LINEN_Y,linen,False,3.1)]
# Collision plane is exactly below visible board surface, with contact allowance.
def snapshot(o):
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=ev.to_mesh(); pts=[v.co.copy() for v in me.vertices]; ev.to_mesh_clear(); return pts
s.frame_set(1); initial=[snapshot(o) for o in obs]
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'cloth-source.blend'))
for f in range(2,181):
    s.frame_set(f); bpy.context.view_layer.update()
    if f%30==0: print('Cloth frame',f,flush=True)
proof={}; baked=[]; assets=[]
dg=bpy.context.evaluated_depsgraph_get()
for o,old in zip(obs,initial):
    new=snapshot(o); nx=int(o['nx']); ny=int(o['ny'])
    free_delta=max((a-b).length for a,b in zip(old[nx+1:],new[nx+1:]))
    if not math.isfinite(free_delta) or free_delta<1e-5: raise RuntimeError('Cloth did not deform '+o.name)
    hem=new[ny*(nx+1):]
    proof[o.name]={'free_cloth_displacement_m':free_delta,'vertices':len(new),'fullness':float(o['fullness']),
                  'hem_min_z_m':min(v.z for v in hem),'hem_max_z_m':max(v.z for v in hem),
                  'depth_mid_m':max(v.y for v in new[(ny//2)*(nx+1):(ny//2+1)*(nx+1)])-min(v.y for v in new[(ny//2)*(nx+1):(ny//2+1)*(nx+1)]),
                  'top_inside_niche':all(NICHE_BACK<v.y<FRONT and v.z>FASCIA_BOTTOM for v in new[:nx+1])}
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg)
    baked.append((o,me,dict(o.items())))
for o,me,props in baked:
    name=o.name; bpy.data.objects.remove(o,do_unlink=True)
    ob=bpy.data.objects.new(name,me); s.collection.objects.link(ob)
    for k,v in props.items(): ob[k]=v
    sub=ob.modifiers.new('Smooth fabric','SUBSURF'); sub.levels=1; sub.render_levels=1
    if name!='Mandatory sheer':
        thick=ob.modifiers.new('Fabric thickness','SOLIDIFY'); thick.thickness=.00085
    assets.append(ob)
    print(name,proof[name],flush=True)
def area(name,loc,target,power,size,color=(1,1,1),size_y=None):
    d=bpy.data.lights.new(name,'AREA'); d.energy=power; d.color=color
    if size_y: d.shape='RECTANGLE'; d.size=size; d.size_y=size_y
    else: d.shape='DISK'; d.size=size
    o=bpy.data.objects.new(name,d); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler(); return o
day=area('Diffuse sky at window',(0,-1.6,2.1),(0,2,1.4),95,4.4,(.94,.97,1),2.8)
sun_data=bpy.data.lights.new('Directional sunlight','SUN'); sun_data.energy=2.0; sun_data.angle=.035; sun_data.color=(1,.91,.78)
sun=bpy.data.objects.new('Directional sunlight',sun_data); s.collection.objects.link(sun); sun.rotation_euler=Vector((.37,1,-.53)).to_track_quat('-Z','Y').to_euler()
fill=area('Room bounce',(0,4.8,2.65),(0,0,1.5),145,4)
led=area('Hidden warm LED',(0,FRONT-.055,FASCIA_BOTTOM+.055),(0,LINEN_Y,1.1),LED_POWER,5.1,(1,.72,.45),.022)
world=bpy.data.worlds.new('World'); s.world=world; world.use_nodes=True; world.node_tree.nodes.get('Background').inputs[0].default_value=(.48,.60,.78,1); world.node_tree.nodes.get('Background').inputs[1].default_value=.22
camd=bpy.data.cameras.new('Camera'); cam=bpy.data.objects.new('Camera',camd); s.collection.objects.link(cam); s.camera=cam
def camera(loc,target,lens):
    cam.location=loc; cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler(); camd.lens=lens
camera((1.25,5.6,1.42),(0,.0,1.45),35)
s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=192; s.cycles.adaptive_threshold=.018; s.cycles.transparent_max_bounces=16; s.cycles.use_denoising=False
s.render.resolution_x=1200; s.render.resolution_y=900; s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'; s.view_settings.view_transform='AgX'
led.hide_render=True
# Keep a physically shaded native Blender scene, and separate browser materials.
s['led_enabled']=False
s['reference_target']='Natural linen and voile, concealed continuous pocket, slight floor break'
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'curtains-v5.blend'))
# Generate seamless PBR fabric maps analytically; no scene rendering.
# A 0.05 m tile, physical yarn scale, alpha openings for voile.
N=512
u=(np.arange(N,dtype=np.float32)+.5)/N
x,y=np.meshgrid(u,u)
def image_tex(name,rgba,noncolor=False):
    im=bpy.data.images.new(name,width=N,height=N,alpha=True)
    if noncolor: im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(np.asarray(rgba,dtype=np.float32).reshape(-1))
    im.filepath_raw=str(OUT/(name+'.png')); im.file_format='PNG'; im.save(); im.pack()
    return im
def maps(sheer):
    key='voile' if sheer else 'linen'
    yarn=63 if sheer else 46
    X=2*np.pi*(yarn*x+.08*np.sin(2*np.pi*7*y))
    Y=2*np.pi*(yarn*y+.07*np.sin(2*np.pi*5*x))
    a=(.5+.5*np.cos(X))**2; b=(.5+.5*np.cos(Y))**2
    height=.55*np.maximum(a,b)+.35*a*b
    slub=.025*np.sin(2*np.pi*(13*x+3*y))+.017*np.sin(2*np.pi*(23*x-11*y))
    base=np.array([.88,.86,.81] if sheer else [.55,.43,.31],dtype=np.float32)
    shade=np.clip(.91+.13*height+slub,0,1.1)
    rgb=np.clip(shade[...,None]*base,0,1)
    alpha=np.clip(.12+.75*np.maximum(a,b),.12,.9) if sheer else np.ones_like(a)
    col=image_tex(key+'-basecolor',np.dstack((rgb,alpha)))
    dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.9
    dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.9
    z=np.ones_like(dx); norm=np.sqrt(dx*dx+dy*dy+z*z)
    normal=image_tex(key+'-normal',np.dstack((.5-.5*dx/norm,.5-.5*dy/norm,.5+.5*z/norm,z)),True)
    rough=np.clip((.78 if sheer else .83)+.05*(height-.5),0,1)
    roughim=image_tex(key+'-roughness',np.dstack((rough,rough,rough,z)),True)
    return col,normal,roughim
def webmat(sheer):
    name='Voile WebGL' if sheer else 'Linen WebGL'
    m=solid(name,(.88,.86,.81) if sheer else (.55,.43,.31),.82)
    n=m.node_tree.nodes; l=m.node_tree.links; p=n.get('Principled BSDF')
    col,norm,rough=maps(sheer)
    for im,slot in [(col,'Base Color'),(rough,'Roughness')]:
        t=n.new('ShaderNodeTexImage'); t.image=im; l.new(t.outputs['Color'],p.inputs[slot])
        if sheer and slot=='Base Color':
            l.new(t.outputs['Alpha'],p.inputs['Alpha']); m.blend_method='BLEND'; m.use_backface_culling=False
    t=n.new('ShaderNodeTexImage'); t.image=norm
    nm=n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=.35; l.new(t.outputs['Color'],nm.inputs['Color']); l.new(nm.outputs[0],p.inputs['Normal'])
    return m
web={False:webmat(False),True:webmat(True)}
# Resample structured simulated cloth without regenerating folds.
# Web meshes are single sided geometry with double sided shading.
# Nonuniform rows retain more detail near hem and heading.
def choose_rows(n,m):
    t=np.linspace(0,1,m+1)
    # Mild density bias at ends, so puddling and heading survive.
    t=.5*(1-np.cos(np.pi*t))*.36+t*.64
    return t*n
def sampled_grid(original,cols,rows):
    nx=int(original['nx']); ny=int(original['ny'])
    data=original.data
    xyz=np.array([v.co[:] for v in data.vertices],dtype=np.float64).reshape(ny+1,nx+1,3)
    uv=np.zeros((ny+1,nx+1,2),dtype=np.float64)
    for p in data.polygons:
        for li in p.loop_indices:
            row,col=divmod(data.loops[li].vertex_index,nx+1)
            uv[row,col]=data.uv_layers.active.data[li].uv[:]
    xx=np.linspace(0,nx,cols+1); yy=choose_rows(ny,rows)
    def sample(values,xx,yy):
        x0=np.floor(xx).astype(int); y0=np.floor(yy).astype(int)
        x1=np.minimum(x0+1,nx); y1=np.minimum(y0+1,ny)
        dx=(xx-x0)[None,:,None]; dy=(yy-y0)[:,None,None]
        aa=values[y0[:,None],x0[None,:]]*(1-dx)+values[y0[:,None],x1[None,:]]*dx
        bb=values[y1[:,None],x0[None,:]]*(1-dx)+values[y1[:,None],x1[None,:]]*dx
        return aa*(1-dy)+bb*dy
    pos=sample(xyz,xx,yy)
    uvpos=sample(uv,xx,yy)*20
    # Compare the resampled surface to the source using the original grid parametrization.
    ix=np.interp(np.arange(nx+1),xx,np.arange(cols+1))
    iy=np.interp(np.arange(ny+1),yy,np.arange(rows+1))
    x0=np.floor(ix).astype(int); y0=np.floor(iy).astype(int)
    x1=np.minimum(x0+1,cols); y1=np.minimum(y0+1,rows)
    dx=(ix-x0)[None,:,None]; dy=(iy-y0)[:,None,None]
    approx=(pos[y0[:,None],x0[None,:]]*(1-dx)+pos[y0[:,None],x1[None,:]]*dx)*(1-dy)+(pos[y1[:,None],x0[None,:]]*(1-dx)+pos[y1[:,None],x1[None,:]]*dx)*dy
    error=np.linalg.norm(xyz-approx,axis=2)
    faces=[]
    for j in range(rows):
        for i in range(cols):
            k=j*(cols+1)+i
            faces.append((k,k+1,k+cols+2,k+cols+1))
    me=bpy.data.meshes.new(original.name+' sampled cloth')
    me.from_pydata(pos.reshape(-1,3).tolist(),[],faces); me.update()
    uvout=me.uv_layers.new(name='Fabric physical UV')
    flat=uvpos.reshape(-1,2)
    for p in me.polygons:
        p.use_smooth=True
        for li in p.loop_indices: uvout.data[li].uv=flat[me.loops[li].vertex_index]
    ob=bpy.data.objects.new(original.name,me); s.collection.objects.link(ob)
    me.materials.append(web[original.name=='Mandatory sheer'])
    return ob,{'triangles':len(faces)*2,'rms_surface_error_mm':float(np.sqrt(np.mean(error**2))*1000),'p95_surface_error_mm':float(np.percentile(error,95)*1000),'max_surface_error_mm':float(np.max(error)*1000)}
lods={}
for lod,grid in enumerate([(192,64,64),(144,44,48),(112,30,40)]):
    bpy.ops.object.select_all(action='DESELECT'); copies=[]; report={}
    sheer_cols,rows,linen_cols=grid
    for original in assets:
        ob,stats=sampled_grid(original,sheer_cols if original.name=='Mandatory sheer' else linen_cols,rows)
        ob.name=original.name+' LOD'+str(lod)
        copies.append(ob); report[original.name]=stats
        ob.select_set(True)
    bpy.context.view_layer.objects.active=copies[0]
    target=OUT/f'curtains-lod{lod}.glb'
    bpy.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True,export_apply=True)
    with target.open('rb') as stream:
        assert stream.read(4)==b'glTF'
        version,total=struct.unpack('<II',stream.read(8))
        length,chunk=struct.unpack('<II',stream.read(8))
        doc=json.loads(stream.read(length))
    assert version==2 and total==target.stat().st_size
    tris=sum(doc['accessors'][p['indices']]['count']//3 for mesh in doc['meshes'] for p in mesh['primitives'])
    assert len(doc['meshes'])==3 and tris==sum(v['triangles'] for v in report.values())
    assert any(m.get('alphaMode')=='BLEND' for m in doc['materials'])
    lods[str(lod)]={'bytes':target.stat().st_size,'triangles':tris,'panels':report}
    for ob in copies:
        me=ob.data; bpy.data.objects.remove(ob,do_unlink=True); bpy.data.meshes.remove(me)
assert lods['2']['triangles']<=12000
# Include the unintegrated adapter for the existing editor.
shutil.copyfile('curtain-web/forma-curtains-v5.mjs',OUT/'forma-curtains-v5.mjs')
(OUT/'README.txt').write_text('FORMA CURTAINS V5\nNative Blender scene and cloth source, plus three sampled GLB levels. No render performed.\nThe JS adapter takes THREE and GLTFLoader, and provides approximate interactive deformation, rod, blind slats, LED and ceiling opening hooks. Host must implement actual ceiling cut/restore and initialize RectAreaLightUniformsLib. Translucency is an approximation; no live cloth or physical shadow transmission in WebGL.\n')
(OUT/'proof.json').write_text(json.dumps({'blender':bpy.app.version_string,'frame':180,'geometry':proof,'lods':lods,
    'niche_width_m':NICHE_WIDTH,'niche_depth_m':NICHE_DEPTH,'fascia_bottom_m':FASCIA_BOTTOM,
    'rendered':False,'exports':[f'curtains-lod{i}.glb' for i in range(3)]},indent=2))
print('VERIFIED CLOTH V5',json.dumps(lods),flush=True)
