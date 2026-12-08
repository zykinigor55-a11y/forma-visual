"""Parametric wall panels, Y up / Z out, metres. Python 3, numpy, trimesh, shapely, pillow."""
import argparse,json,struct,math
from pathlib import Path
import numpy as np,trimesh
from shapely.geometry import Polygon,box as rect
from PIL import Image
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
from generate import box
from pbr import merge_by_material
R=Path(__file__).parent

def material(name):
 def im(k):return Image.open(R/'textures'/f'{name}_{k}.png').copy()
 return PBRMaterial(name=name,baseColorTexture=im('base'),normalTexture=im('normal'),metallicRoughnessTexture=im('metalrough'),occlusionTexture=im('ao'),roughnessFactor=1,metallicFactor=1 if name=='aluminum' else 0,emissiveFactor=[1,.72,.36] if name=='led' else [0,0,0])

def prism(poly,z0,z1,bevel=.0007):
 # Convex sections; exact clipping at diagonal boundaries, real bevels and recessed channels.
 from shapely.geometry.polygon import orient
 poly=orient(poly,1); q=poly.buffer(-bevel,join_style=2) if bevel else poly
 if q.is_empty or q.geom_type!='Polygon' or len(q.exterior.coords)!=len(poly.exterior.coords):q=poly;bevel=0
 a=np.array(poly.exterior.coords[:-1]); b=np.array(orient(q,1).exterior.coords[:-1]); n=len(a)
 if bevel:
  # align corresponding vertices on inward offset ring
  b=np.roll(b,-np.argmin(np.linalg.norm(b-a[0],axis=1)),axis=0)
 v=np.vstack([np.c_[a,np.full(n,z0)],np.c_[a,np.full(n,z1-bevel)],np.c_[b,np.full(n,z1)]])
 faces=[]
 for i in range(1,n-1):faces.extend([(0,i+1,i),(2*n,2*n+i,2*n+i+1)])
 for j in range(n):
  k=(j+1)%n
  for l in (0,1):
   t=l*n;faces.extend([(t+j,t+k,t+n+k),(t+j,t+n+k,t+n+j)])
 m=trimesh.Trimesh(v,faces,process=False);m.update_faces(m.nondegenerate_faces());m.unmerge_vertices();return m

def glb_lights(data,lights):
 if not lights:return data
 _,_,_=struct.unpack_from('<III',data);length,_=struct.unpack_from('<II',data,12);doc=json.loads(data[20:20+length]);tail=data[20+length:];ext=doc.setdefault('extensions',{});ext['KHR_lights_punctual']={'lights':[]};doc.setdefault('extensionsUsed',[]).append('KHR_lights_punctual');nodes=doc.setdefault('nodes',[]);roots=doc['scenes'][doc.get('scene',0)]['nodes'];
 for i,L in enumerate(lights):
  ext['KHR_lights_punctual']['lights'].append({'type':'spot','color':L['color'],'intensity':L['intensity'],'range':.65,'spot':{'innerConeAngle':.55,'outerConeAngle':1.25},'name':f'LED_{i:02d}'})
  roots.append(len(nodes));nodes.append({'name':f'LED_{i:02d}','translation':L['position'],'rotation':L.get('rotation',[-math.sqrt(.5),0,0,math.sqrt(.5)]),'extensions':{'KHR_lights_punctual':{'light':i}}})
 raw=json.dumps(doc,separators=(',',':')).encode();raw+=b' '*(-len(raw)%4);return struct.pack('<III',0x46546c67,2,20+len(raw)+len(tail))+struct.pack('<II',len(raw),0x4e4f534a)+raw+tail

def make(kind,w=3.6,h=2.7,module=.6,depth=.115,gap=.004,pitch=.035,groove=.004,cut=.010,finish='oak',seed=18,led=True,kelvin=3000,power=12,overrides=None):
 if not(.3<=w<=8 and .3<=h<=4 and .2<=module<=1.2 and .025<=depth<=.2 and .001<=gap<=.015 and .015<=pitch<=.1 and .001<=groove<pitch*.65 and .001<=cut<=.012 and 2200<=kelvin<=6500 and 0<=power<=30):raise ValueError('Parameters outside supported range')
 overrides=overrides or {};rng=np.random.default_rng(seed);scene=trimesh.Scene(); mats={n:material(n) for n in (finish+'_slat','aluminum','led','felt')}; lights=[]; strips=[]
 def add(m,name,mat,origin=(0,0),rotate=False,offset=(0,0)):
  # Face-local planar projection; one uninterrupted veneer region per module. No wrap seam.
  v=m.vertices; n=m.vertex_normals; ax=np.argmax(np.abs(n),axis=1);u=v[:,0]-origin[0];vv=v[:,1]-origin[1];uv=np.c_[u,vv];uv[ax==0]=np.c_[v[:,2],vv][ax==0];uv[ax==1]=np.c_[u,v[:,2]][ax==1]
  if rotate:uv=uv[:,::-1]
  uv=uv/np.array([2.0,3.0])+.5+np.array(offset)*.08; m.visual=TextureVisuals(uv=uv,material=mats[mat]);scene.add_geometry(m,geom_name=name,node_name=name)
 def slab(name,x,y,z,ww,hh,dd,mat,rot=False,offset=(0,0)):
  add(box(x,y,z,ww,hh,dd,'oak' if mat.endswith('_slat') else mat),name,mat,(x,y),rot,offset)
 wood=finish+'_slat'; slab('back',0,0,.006,w,h,.012,'felt'); cols=math.ceil(w/module);rows=math.ceil(h/module); cw=w/cols;ch=h/rows
 if gap>=min(cw,ch)*.1:raise ValueError('Gap too large')
 if kind=='blocks':
  # Mixed 1x1, 2x1 and 1x2 modules on a modular lattice; avoid checkerboard repetition.
  cells=np.full((rows,cols),-1,int);blocks=[]
  for j in range(rows):
   for i in range(cols):
    if cells[j,i]>=0:continue
    options=[(1,1)]
    if i+1<cols and cells[j,i+1]<0:options.append((2,1))
    if j+1<rows and cells[j+1,i]<0:options.append((1,2))
    sx,sy=options[int(rng.integers(len(options)))];idx=len(blocks);cells[j:j+sy,i:i+sx]=idx
    cfg=overrides.get(str(idx),{});lev=float(np.clip(cfg.get('level',rng.choice([.12,.42,.72,1.])),.08,1.))
    x=-w/2+(i+sx/2)*cw;y=-h/2+(j+sy/2)*ch;top=.024+depth*lev
    blocks.append(dict(x=x,y=y,top=top,i=i,j=j,sx=sx,sy=sy,config=cfg));slab(f'block_{idx}',x,y,(.012+top)/2,sx*cw-gap,sy*ch-gap,top-.012,wood,bool(cfg.get('horizontal',rng.integers(0,2))),rng.uniform(-1,1,2))
  for idx,B in enumerate(blocks):
   if not led or power<=0 or not B['config'].get('led',True):continue
   i,j,sx,sy,top=[B[k] for k in ('i','j','sx','sy','top')]
   # Light strips only at selected higher-to-lower adjacent edges; no visible front-facing tape.
   for axis,side in [('h',-1),('h',1),('v',-1),('v',1)]:
    if axis=='h':neighbor=j-1 if side<0 else j+sy; count=sx;limit=rows
    else:neighbor=i-1 if side<0 else i+sx;count=sy;limit=cols
    if not 0<=neighbor<limit:continue
    for k in range(count):
     other=int(cells[neighbor,i+k] if axis=='h' else cells[j+k,neighbor]);low=blocks[other]['top'];diff=top-low
     if diff<.033 or rng.random()>.64:continue
     # Adjacent edges are independent; concealed behind front lip, diffuser points toward recess.
     ln=(cw if axis=='h' else ch)-gap-.030;zz=top-.027
     x=-w/2+(i+k+.5)*cw if axis=='h' else -w/2+(i+(sx if side>0 else 0))*cw-side*(gap/2+.003)
     y=-h/2+(j+(sy if side>0 else 0))*ch-side*(gap/2+.003) if axis=='h' else -h/2+(j+k+.5)*ch
     if ln<.05:continue
     tag=f'{idx}_{axis}_{side}_{k}';slab('profile_'+tag,x,y,zz,ln if axis=='h' else .006,.006 if axis=='h' else ln,.010,'aluminum');slab('diffuser_'+tag,x+(side*.003 if axis=='v' else 0),y+(side*.003 if axis=='h' else 0),zz,ln if axis=='h' else .002,.002 if axis=='h' else ln,.006,'led')
     strips.append(dict(x=float(x),y=float(y),z=float(zz),length=float(ln),belowZ=float(low),power=power,kelvin=kelvin,axis=axis,side=side))
     t=np.clip((kelvin-2200)/4300,0,1);color=[1.,float(.59+.36*t),float(.27+.73*t)]
     # Two directional spots approximate line lighting. Quaternion rotates -Z into adjacent module.
     rot=[side*math.sqrt(.5),0,0,math.sqrt(.5)] if axis=='h' else [0,-side*math.sqrt(.5),0,math.sqrt(.5)]
     for u in (-.25,.25):lights.append(dict(position=[float(x+(u*ln if axis=='h' else side*.006)),float(y+(side*.006 if axis=='h' else u*ln)),float(zz)],color=color,intensity=float(power*ln*2.5),rotation=rot))
 elif kind=='milled':
  for j in range(rows):
   for i in range(cols):
    x=-w/2+(i+.5)*cw;y=-h/2+(j+.5)*ch;idx=j*cols+i;ww=cw-gap;hh=ch-gap;off=rng.uniform(-1,1,2);z0=.024;z1=z0+cut
    slab(f'substrate_{idx}',x,y,.018,ww,hh,.012,wood,False,off)
    a,b=x-ww/2,y-hh/2;c,d=x+ww/2,y+hh/2
    if (i+3*j)%8 in (0,):
     add(prism(rect(a,b,c,d),z0,z1),f'plain_{idx}',wood,(x,y),bool(j%2),off);continue
    if (i//2+j//2)%2: parts=[Polygon([(a,b),(c,b),(a,d)]),Polygon([(c,b),(c,d),(a,d)])]
    else:parts=[Polygon([(a,b),(c,b),(c,d)]),Polygon([(a,b),(c,d),(a,d)])]
    if (i+2*j)%5==2: parts=[rect(a,b,c,d)]
    for k,tri in enumerate(parts):
     tri=tri.buffer(-groove*.24,join_style=2);horizontal=(i//2+j//2+k)%2==0;lo,hi=(b,d) if horizontal else (a,c);n=math.ceil((hi-lo)/pitch)
     for m in range(n):
      l=lo+m*pitch+groove/2;r=min(hi,lo+(m+1)*pitch-groove/2)
      if r<=l:continue
      shape=tri.intersection(rect(a-1,l,c+1,r) if horizontal else rect(l,b-1,r,d+1));
      if shape.is_empty or shape.geom_type!='Polygon' or shape.area<1e-6:continue
      add(prism(shape,z0,z1,min(.00045,cut*.22)),f'cut_{idx}_{k}_{m}',wood,(x,y),False,off)
 else:raise ValueError(kind)
 out=merge_by_material(scene);return out,lights,strips

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--kind',choices=['blocks','milled'],required=True)
 for key,default in dict(width=3.6,height=2.7,module=.6,depth=.115,gap=.004,pitch=.035,groove=.004,cut=.010,power=12).items():p.add_argument('--'+key,type=float,default=default)
 p.add_argument('--finish',choices=['oak','walnut','birch'],default='oak');p.add_argument('--seed',type=int,default=18);p.add_argument('--kelvin',type=int,default=3000);p.add_argument('--overrides',type=Path);p.add_argument('--no-led',action='store_true');p.add_argument('--out',type=Path);a=p.parse_args();out=a.out or R/'models'/('31_blocks_led.glb' if a.kind=='blocks' else '32_cnc_milled.glb');out.parent.mkdir(parents=True,exist_ok=True);scene,lights,strips=make(a.kind,a.width,a.height,a.module,a.depth,a.gap,a.pitch,a.groove,a.cut,a.finish,a.seed,not a.no_led,a.kelvin,a.power,json.loads(a.overrides.read_text()) if a.overrides else None);out.write_bytes(glb_lights(scene.export(file_type='glb'),lights));out.with_suffix('.json').write_text(json.dumps({'params':{k:v for k,v in vars(a).items() if k not in ('out','overrides')},'strips':strips,'triangles':sum(len(m.faces) for m in scene.geometry.values()),'meshes':len(scene.geometry),'lights':len(lights)},indent=2));print(out, out.stat().st_size,flush=True)
if __name__=='__main__':main()
