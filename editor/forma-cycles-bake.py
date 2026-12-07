"""FORMA Cycles bridge v1. Run:
blender -b -t 8 --python forma-cycles-bake.py -- scene.json lightmaps.json
Optional --samples 800 --ppm 75 --gpu --hdri path.hdr
Exports neutral scalar irradiance, sky diffuse direct+indirect and sun indirect.
Direct sun remains dynamic in FORMA. No display tone mapping applied.
"""
import argparse, json, math, sys
import bpy
import numpy as np
from mathutils import Vector

def args():
    p=argparse.ArgumentParser()
    p.add_argument("scene"); p.add_argument("output")
    p.add_argument("--samples",type=int,default=800)
    p.add_argument("--ppm",type=int,default=75)
    p.add_argument("--gpu",action="store_true")
    p.add_argument("--hdri")
    return p.parse_args(sys.argv[sys.argv.index("--")+1:])

def coord(p): return (p[0],-p[2],p[1])
def tri_key(v): return tuple(sorted(tuple(round(float(x),5) for x in p) for p in v))
def faces(a,stride): 
    for i in range(0,len(a),stride):
        yield [a[i+j:i+j+3] for j in (0,3,6)]
def uv(p,c):
    x,z,sx,sz=c["rect"][:4]
    if c["side"].startswith("wall-"):
        dx,dz=sx-x,sz-z
        return (( (p[0]-x)*dx+(p[2]-z)*dz )/(dx*dx+dz*dz), p[1]/c["rect"][4])
    return ((p[0]-x)/sx,(p[2]-z)/sz)
def material(name,rho):
    m=bpy.data.materials.new(name);m.use_nodes=True
    nodes=m.node_tree.nodes; nodes.clear()
    d=nodes.new("ShaderNodeBsdfDiffuse"); d.inputs["Color"].default_value=(rho,rho,rho,1)
    out=nodes.new("ShaderNodeOutputMaterial");m.node_tree.links.new(d.outputs[0],out.inputs[0])
    return m
def mesh(name,ts,mat,chart=None):
    vs=[];fs=[]
    for tri in ts:
        i=len(vs);vs.extend(coord(p) for p in tri);fs.append((i,i+1,i+2))
    g=bpy.data.meshes.new(name);g.from_pydata(vs,[],fs);g.update()
    o=bpy.data.objects.new(name,g);bpy.context.collection.objects.link(o);g.materials.append(mat)
    if chart:
        layer=g.uv_layers.new(name="FORMA_BAKE")
        for poly in g.polygons:
            for li in poly.loop_indices:
                vi=g.loops[li].vertex_index; p=ts[vi//3][vi%3]
                layer.data[li].uv=uv(p,chart)
    return o
def bake(o,w,h,mode):
    bpy.ops.object.select_all(action="DESELECT");o.select_set(True);bpy.context.view_layer.objects.active=o
    m=o.data.materials[0];nodes=m.node_tree.nodes
    image=bpy.data.images.new("FORMA_"+mode,width=w,height=h,alpha=False,float_buffer=True)
    image.colorspace_settings.name="Non-Color"
    node=nodes.new("ShaderNodeTexImage");node.image=image;nodes.active=node
    sc=bpy.context.scene;sc.render.bake.use_clear=True;sc.render.bake.margin=8
    sc.render.bake.use_pass_color=False;sc.render.bake.use_pass_direct=(mode=="sky");sc.render.bake.use_pass_indirect=True
    bpy.ops.object.bake(type="DIFFUSE")
    a=np.empty(w*h*4,np.float32);image.pixels.foreach_get(a)
    a=a.reshape(-1,4)[:,:3] @ np.array([.2126,.7152,.0722],np.float32)
    nodes.remove(node);bpy.data.images.remove(image)
    return np.maximum(0,np.nan_to_num(a,nan=0,posinf=0,neginf=0))
def main():
    a=args();data=json.load(open(a.scene,encoding="utf-8"))
    assert data["format"]=="forma-cycles-scene-v1"
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine="CYCLES";sc.cycles.samples=a.samples;sc.cycles.max_bounces=8;sc.cycles.diffuse_bounces=8
    # Ubuntu's Blender package has no OpenImageDenoise device. Do not abort the bake implicitly.
    sc.cycles.use_denoising=False
    for layer in sc.view_layers:
        layer.cycles.use_denoising=False
    sc.cycles.device="CPU"
    print("FORMA device",sc.cycles.device,"denoise",sc.cycles.use_denoising,flush=True)
    if a.gpu:
        prefs=bpy.context.preferences.addons["cycles"].preferences
        for backend in ("OPTIX","CUDA","HIP","METAL","ONEAPI"):
            try:
                prefs.compute_device_type=backend;prefs.get_devices()
                gpu=[d for d in prefs.devices if d.type!="CPU"]
                if gpu:
                    for d in prefs.devices:d.use=d.type!="CPU"
                    sc.cycles.device="GPU";break
            except Exception: pass
        if sc.cycles.device!="GPU":raise RuntimeError("GPU requested but unavailable")
    # Reuse exact receiver triangles; remove coincident blockers to prevent self-occlusion.
    occupied=set();receivers=[]
    for c in data["charts"]:
        n=Vector(c["normal"]); ts=[]
        for tri in faces(c["vertices"],9):
            p,q,r=map(Vector,tri);cross=(q-p).cross(r-p)
            if cross.length<1e-9 or cross.normalized().dot(n)<.6:continue
            k=tri_key(tri)
            if k in occupied:continue
            occupied.add(k);ts.append(tri)
        if not ts:raise RuntimeError("No receiver triangles: "+c["side"])
        rho=.84 if c["side"]!="floor" else .40
        o=mesh(c["side"],ts,material(c["side"],rho),c)
        x,z,sx,sz=c["rect"][:4]
        length=math.hypot(sx-x,sz-z) if c["side"].startswith("wall-") else sx
        height=c["rect"][4] if c["side"].startswith("wall-") else sz
        w=max(16,math.ceil(length*a.ppm));h=max(16,math.ceil(height*a.ppm))
        receivers.append((c,o,w,h))
    buckets={}
    for i,tri in enumerate(faces(data["triangles"],10)):
        if tri_key(tri) in occupied:continue
        rho=round(max(.06,min(.88,data["triangles"][i*10+9]))*20)/20
        buckets.setdefault(rho,[]).append(tri)
    for rho,ts in buckets.items():mesh("blockers",ts,material("diffuse_"+str(rho),rho))
    sc.world=bpy.data.worlds.new("Sky");sc.world.use_nodes=True
    nodes=sc.world.node_tree.nodes;bg=nodes.get("Background")
    bg.inputs["Color"].default_value=(1,1,1,1);bg.inputs["Strength"].default_value=1
    if a.hdri:
        env=nodes.new("ShaderNodeTexEnvironment");env.image=bpy.data.images.load(a.hdri)
        sc.world.node_tree.links.new(env.outputs["Color"],bg.inputs["Color"])
    sd=bpy.data.lights.new("Sun","SUN");sd.energy=0;sd.angle=math.radians(.53)
    so=bpy.data.objects.new("Sun",sd);bpy.context.collection.objects.link(so)
    so.rotation_euler=(-Vector(coord(data["sun"]))).to_track_quat("-Z","Y").to_euler()
    maps=[]
    for c,o,w,h in receivers:
        print("FORMA bake",c["side"],w,h,flush=True)
        bg.inputs["Strength"].default_value=1;sd.energy=0
        sky=bake(o,w,h,"sky")
        bg.inputs["Strength"].default_value=0;sd.energy=1
        sun=bake(o,w,h,"sun")
        print("FORMA irradiance",c["side"],"sky max",float(sky.max()),"sun max",float(sun.max()),flush=True)
        # Diffuse pass is color-free, stored in the same irradiance convention as the browser shader.
        values=np.stack([sky*math.pi,np.ones_like(sky),sun*math.pi],axis=1)
        maps.append(dict(key=c["key"],side=c["side"],rect=c["rect"],width=w,height=h,covered=w*h,data=values.reshape(-1).tolist()))
    if not any(any(v>0 for v in m["data"][::3]) for m in maps):
        raise RuntimeError("All sky irradiance maps are black; refusing publication")
    out=dict(format="forma-cycles-maps-v1",signature=data["signature"],samples=a.samples,ppm=a.ppm,bounces=8,maps=maps)
    with open(a.output,"w",encoding="utf-8") as f:json.dump(out,f,separators=(",",":"),allow_nan=False)
    print("FORMA CYCLES DONE",len(maps),flush=True)
if __name__=="__main__":main()
