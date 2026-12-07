import os, json, subprocess, threading, pathlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT=pathlib.Path('/tmp/forma-lab')
ROOT.mkdir(exist_ok=True)
state={'stage':'starting','blender_verified':False,'cloth_verified':False}
lock=threading.Lock()
SCRIPT=r'''
import bpy, math, json, pathlib
from mathutils import Vector
out=pathlib.Path('/tmp/forma-lab')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.threads_mode='FIXED'
scene.render.threads=1
scene.frame_start=1
scene.frame_end=18
nx,ny=24,32
verts=[]; faces=[]
for j in range(ny+1):
    for i in range(nx+1):
        u=i/nx; v=j/ny
        verts.append(((u-.5)*1.1,.085*math.sin(u*math.pi*8)+.006*math.sin(u*29+v*7),2.2-v*1.8))
for j in range(ny):
    for i in range(nx):
        a=j*(nx+1)+i
        faces.append((a,a+1,a+nx+2,a+nx+1))
mesh=bpy.data.meshes.new('Cloth test grid')
mesh.from_pydata(verts,[],faces); mesh.update()
ob=bpy.data.objects.new('Linen cloth test',mesh)
scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active=ob; ob.select_set(True)
pin=ob.vertex_groups.new(name='Top edge')
pin.add(list(range(nx+1)),1.0,'REPLACE')
cloth=ob.modifiers.new('Real Blender Cloth','CLOTH')
cloth.settings.vertex_group_mass=pin.name
cloth.settings.quality=4
cloth.settings.mass=.24
cloth.settings.tension_stiffness=15
cloth.settings.compression_stiffness=15
cloth.settings.shear_stiffness=8
cloth.settings.bending_stiffness=.35
cloth.collision_settings.use_self_collision=True
cloth.collision_settings.self_distance_min=.004
cloth.point_cache.frame_start=1
cloth.point_cache.frame_end=18
mat=bpy.data.materials.new('Linen test material')
mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Base Color'].default_value=(.56,.44,.33,1)
bs.inputs['Roughness'].default_value=.85
if 'Sheen Weight' in bs.inputs: bs.inputs['Sheen Weight'].default_value=.25
elif 'Sheen' in bs.inputs: bs.inputs['Sheen'].default_value=.25
ob.data.materials.append(mat)
for p in mesh.polygons: p.use_smooth=True
def coords():
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m=ev.to_mesh()
    result=[v.co.copy() for v in m.vertices]
    ev.to_mesh_clear()
    return result
scene.frame_set(1); start=coords()
for f in range(2,19):
    scene.frame_set(f)
    bpy.context.view_layer.update()
end=coords()
delta=max((a-b).length for a,b in zip(start,end))
if not math.isfinite(delta) or delta<1e-5: raise RuntimeError('Cloth mesh did not deform')
bpy.ops.object.modifier_apply(modifier=cloth.name)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'cloth-test.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'cloth-test.glb'),export_format='GLB',use_selection=True)
(out/'proof.json').write_text(json.dumps({'blender':bpy.app.version_string,'modifier':'CLOTH','frame':18,'vertices':len(end),'max_displacement_m':delta}))
'''
def test():
    try:
        ver=subprocess.run(['blender','--version'],capture_output=True,text=True,timeout=40,check=True).stdout.splitlines()[0]
        with lock: state.update(stage='cloth_test',blender_verified=True,version=ver)
        print(ver,flush=True)
        path=ROOT/'test.py'; path.write_text(SCRIPT)
        p=subprocess.run(['blender','-b','-t','1','--python-exit-code','1','--python',str(path)],capture_output=True,text=True,timeout=180)
        print(p.stdout[-6000:],p.stderr[-3000:],flush=True)
        if p.returncode: raise RuntimeError('Blender exit code '+str(p.returncode))
        proof=json.loads((ROOT/'proof.json').read_text())
        for n in ('cloth-test.blend','cloth-test.glb'):
            if (ROOT/n).stat().st_size<100: raise RuntimeError('Missing export '+n)
        with lock: state.update(stage='ready',cloth_verified=True,proof=proof,artifacts=['/cloth-test.blend','/cloth-test.glb','/proof.json'])
        print('VERIFIED CLOTH '+json.dumps(proof),flush=True)
    except Exception as e:
        with lock: state.update(stage='failed',error=str(e))
        print('TEST FAILED '+repr(e),flush=True)
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path in ('/','/health','/status'):
            with lock: body=json.dumps(state).encode()
            self.send_response(200); self.send_header('Content-Type','application/json')
        elif self.path in ('/cloth-test.blend','/cloth-test.glb','/proof.json') and state.get('cloth_verified'):
            p=ROOT/self.path[1:]
            body=p.read_bytes()
            self.send_response(200); self.send_header('Content-Type','application/json' if p.suffix=='.json' else 'application/octet-stream')
        else:
            self.send_error(404); return
        self.send_header('Content-Length',str(len(body))); self.end_headers(); self.wfile.write(body)
threading.Thread(target=test,daemon=True).start()
ThreadingHTTPServer(('0.0.0.0',int(os.environ.get('PORT','10000'))),Handler).serve_forever()
