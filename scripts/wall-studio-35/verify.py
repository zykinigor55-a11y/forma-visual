import json,hashlib,struct,shutil,sys
from pathlib import Path
import numpy as np,trimesh
R=Path(__file__).resolve().parent
MAPS=('baseColorTexture','normalTexture','metallicRoughnessTexture','occlusionTexture')
def sha(x):return hashlib.sha256(x).hexdigest()
def signature(p):
 b=p.read_bytes(); magic,ver,n=struct.unpack_from('<III',b);assert magic==0x46546c67 and ver==2 and n==len(b),p
 js=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]]);s=trimesh.load(p,force='scene',process=False);items=[]
 for m in s.geometry.values():
  mat=m.visual.material;v=np.round(np.concatenate([m.vertices,m.visual.uv],axis=1)[m.faces]*100000).astype('<i4');idx=np.lexsort(tuple(v[:,:,j] for j in reversed(range(v.shape[2]))),axis=-1);v=np.take_along_axis(v,idx[:,:,None],axis=1).reshape(len(v),-1);v=v[np.lexsort(v.T[::-1])];
  tex={k:sha(np.asarray(getattr(mat,k)).tobytes()) if getattr(mat,k) is not None else None for k in MAPS}
  items.append({'name':mat.name,'triangles':len(v),'geometry_uv':sha(v.tobytes()),'textures':tex})
 lights=js.get('extensions',{}).get('KHR_lights_punctual',{}).get('lights',[])
 nodes=[{k:n[k] for k in ['translation','rotation','extensions'] if k in n} for n in js.get('nodes',[]) if 'KHR_lights_punctual' in n.get('extensions',{})]
 return {'sha256':sha(b),'parts':sorted(items,key=lambda x:(x['name'],x['geometry_uv'])),'lights':lights,'light_nodes':nodes}
if __name__=='__main__':
 if len(sys.argv)>1 and sys.argv[1]=='record':
  src=Path(sys.argv[2]); data={p.name:signature(p) for p in sorted(src.glob('*.glb'))};assert len(data)==35;(R/'approval.json').write_text(json.dumps(data,ensure_ascii=False,indent=2));sys.exit()
 approval=json.loads((R/'approval.json').read_text()); dst=Path(sys.argv[1]);dst.mkdir(parents=True,exist_ok=True);results=[]
 for name,want in approval.items():
  p=R/'out'/name;got=signature(p); exact=got.pop('sha256');orig=want.pop('sha256');assert got==want,(name,'geometry, UV, PBR textures or lights mismatch');results.append({'file':name,'sha256':exact,'original_sha256':orig,'byte_identical':exact==orig});print(name,'verified', 'byte identical' if exact==orig else 'geometry/UV/PBR/light verified',flush=True)
 assert len(results)==35
 for a in results:shutil.copyfile(R/'out'/a['file'],dst/a['file'])
 (dst.parent/'verification.json').write_text(json.dumps({'models':results,'count':len(results)},indent=2))
