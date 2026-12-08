"""Parametric full-height gypsum ribs. Metres; XY wall, +Z relief."""
import argparse, json, math, hashlib
from pathlib import Path
import numpy as np, trimesh
from generate import paint, box
from pbr import MATS,texture,prepare,merge_by_material
ROOT=Path(__file__).parent
VARIANTS=[(33,'gypsum_rect','Гипсовые прямоугольные рейки','Rectangular gypsum',.042,.016,.028),(34,'gypsum_round','Гипсовые полукруглые рейки','Rounded gypsum',.048,.012,.024),(35,'gypsum_trap','Гипсовые трапециевидные рейки','Faceted gypsum',.065,.017,.032)]
def profile(kind,rib,d):
 if kind=='gypsum_round':
  t=np.linspace(0,np.pi,33);return [(-rib/2,0),(rib/2,0)]+[(float(rib/2*np.cos(q)),float(d*np.sin(q))) for q in t[1:-1]]
 if kind=='gypsum_trap':return [(-rib/2,0),(rib/2,0),(rib*.32,d*.82),(rib*.26,d),(-rib*.26,d),(-rib*.32,d*.82)]
 b=min(.0015,rib/8,d/8);return [(-rib/2,0),(rib/2,0),(rib/2,d-b),(rib/2-b,d),(-rib/2+b,d),(-rib/2,d-b)]
def make(kind,w,h,rib,gap,d):
 if min(w,h,rib,d)<=0 or gap<0 or rib>w:raise ValueError('Invalid dimensions')
 n=max(1,int((w+gap+1e-10)/(rib+gap))); total=n*rib+(n-1)*gap; s=trimesh.Scene();s.add_geometry(box(0,0,.006,w,h,.012,'gypsum'),geom_name='base');p=np.array(profile(kind,rib,d));k=len(p)
 for i in range(n):
  x=-total/2+rib/2+i*(rib+gap);v=np.array([[a+x,y,b+.012] for y in [-h/2,h/2] for a,b in p]);f=[]
  for j in range(k):
   t=(j+1)%k;f.extend([(j,t,t+k),(j,t+k,j+k)])
  for j in range(1,k-1):f.extend([(0,j+1,j),(k,k+j,k+j+1)])
  m=trimesh.Trimesh(v,np.array(f),process=False);m.fix_normals();m.unmerge_vertices() if kind!='gypsum_round' else None;s.add_geometry(paint(m,'gypsum'),geom_name=f'{kind}_{i:04d}')
 return s
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--width',type=float,default=2.4);p.add_argument('--height',type=float,default=2.4);p.add_argument('--rib',type=float);p.add_argument('--gap',type=float);p.add_argument('--depth',type=float);p.add_argument('--id',type=int,choices=[33,34,35]);p.add_argument('--out',type=Path,default=Path('/mnt/data/FORMA_WALL_RELEASE/editor/assets/wall-studio'));a=p.parse_args();MATS['gypsum']=texture('gypsum');manifest=[]
 for id,k,title,name,r,g,d in VARIANTS:
  if a.id and id!=a.id:continue
  r=a.rib if a.rib is not None else r;g=a.gap if a.gap is not None else g;d=a.depth if a.depth is not None else d;s=merge_by_material(prepare(make(k,a.width,a.height,r,g,d)));stem=f'{id}_{k}';f=a.out/'models'/f'{stem}.glb';s.export(f,include_normals=True);render(f).save(a.out/'renders'/f'{stem}.jpg',quality=94);manifest.append(dict(id=id,kind=k,title=title,name=name,group='Гипс',revision='R6',file=f.name,model='models/'+f.name,preview=f'renders/{stem}.jpg',triangles=sum(len(m.faces) for m in s.geometry.values()),bounds=s.bounds.tolist(),draw_calls=len(s.geometry),params=dict(width=a.width,height=a.height,rib=r,gap=g,depth=d),sha256=hashlib.sha256(f.read_bytes()).hexdigest()));print(id,flush=True)
 (a.out/'gypsum_addon.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
