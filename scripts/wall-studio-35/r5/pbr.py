import numpy as np, trimesh, cv2
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
from generate import COLORS
ROOT=Path(__file__).parent
COLORS={**COLORS,'plyedge':(186,150,106),'oak_slat':(167,126,82),'walnut_slat':(109,76,51),'birch_slat':(205,174,128)}
ROUGH={'gypsum':.83,'stone':.88,'travertine':.83,'chalk':.91,'rift':.87,'basalt':.83,'oak':.39,'walnut':.42,'birch':.52,'plyedge':.67,'felt':.96,'textile':.88,'leather':.51,'concrete':.86,'bronze':.32,'led':.29,'aluminum':.37,'oak_slat':.43,'walnut_slat':.44,'birch_slat':.48}
SCALE={'oak':np.array([.95,2.4]),'walnut':np.array([.95,2.4]),'birch':np.array([.95,2.4]),'plyedge':.16,'bronze':.32,'textile':.16,'leather':.22,'gypsum':.35,'stone':.55,'travertine':.55,'chalk':.55,'rift':.55,'basalt':.55,'concrete':.55,'felt':.16,'led':.5,'aluminum':.32,'oak_slat':np.array([.60,3.8]),'walnut_slat':np.array([.60,3.8]),'birch_slat':np.array([.60,3.8])}
MATS={}
def noise(rng,n,shape):
 a=rng.standard_normal(shape).astype('float32');return cv2.resize(a,(n,n),interpolation=cv2.INTER_CUBIC)
def periodic(a, band=80):
 a=a.copy(); n=a.shape[0]; b=min(band,n//4)
 t=(.5+.5*np.cos(np.linspace(0,np.pi,b)))
 for axis in (0,1):
  q=np.swapaxes(a,0,axis); left=q[:b].copy();right=q[-b:][::-1].copy();mid=(left+right)*.5
  weight=t.reshape((b,)+(1,)*(q.ndim-1));q[:b]=left*(1-weight)+mid*weight;q[-b:]=(right*(1-weight)+mid*weight)[::-1]
 return a

def texture(mat,n=512):
 rng=np.random.default_rng(list(COLORS).index(mat)+116); y,x=np.mgrid[0:n,0:n]/n
 low=noise(rng,n,(8,8)); med=noise(rng,n,(37,37)); fine=noise(rng,n,(170,170)); grain=rng.standard_normal((n,n)); base=np.array(COLORS[mat],float)
 if mat in ('oak','walnut','birch','oak_slat','walnut_slat','birch_slat'):
  # Nonuniform annual growth rings, irregular fibre spacing, pores and asymmetric cathedral grain.
  warp=.035*noise(rng,n,(5,5))+.008*noise(rng,n,(11,8));u=x+warp
  for cx,cy,r in [(0.23,.38,.085),(.77,.78,.055)]:
   dx=x-cx;dy=(y-cy)*.34;rr=dx*dx+dy*dy;u+=.085*dx*np.exp(-rr/(r*r))/r
  u+=.055*np.sin(y*3.1+1.3*x)+.035*np.sin(y*6.2+x*7)
  bands=noise(rng,n,(3,46));phase=2*np.pi*(u*11+1.0*bands+.7*np.sin(u*11));ring=np.sin(phase)
  fibre=noise(rng,n,(9,210));pores=np.maximum(0,-fibre-1.0)**2;streak=noise(rng,n,(5,70));rays=noise(rng,n,(170,24))
  variation=.038*ring+.056*streak+.048*bands-.038*pores+.012*rays+.014*fine+.035*low
  ht=.035*ring+.09*pores+.025*fibre+.014*fine
 elif mat=='plyedge':
  q=y*45+.06*low; bands=np.sin(2*np.pi*q);variation=.13*bands-.08*np.maximum(0,bands)**9+.045*noise(rng,n,(140,9));ht=.14*bands+.03*fine
 elif mat in ('bronze','aluminum'):
  streak=noise(rng,n,(5,260));variation=.045*streak+.035*low+.012*grain;ht=.08*streak+.02*fine
 elif mat in ('textile','felt'):
  weave=np.sin(x*2*np.pi*76)*np.sin(y*2*np.pi*76);variation=.065*weave+.035*fine+.025*low;ht=.45*weave+.08*fine
 elif mat=='leather':
  cells=np.abs(noise(rng,n,(100,100)));variation=.055*low+.035*fine-.055*cells;ht=.28*cells+.03*grain
 elif mat=='gypsum':variation=.008*low+.008*fine;ht=.045*fine+.025*grain
 elif mat=='led':variation=0*x;ht=0*x
 else:
  pores=np.maximum(0,-fine-1.0)**2;variation=.040*low+.018*med+.008*fine-.012*pores;ht=.12*med+.15*fine-.20*pores
  if mat=='travertine':
   layer=np.sin(2*np.pi*(y*12+.23*low));variation+=.07*layer;ht+=.12*layer
  if mat=='basalt':variation*=.7
 if mat.endswith('_slat'):
  variation=periodic(variation);ht=periodic(ht);med=periodic(med);fine=periodic(fine)
 rgb=np.clip(base*(1+variation[:,:,None]),0,255).astype('uint8');dy,dx=np.gradient(ht);strength=.85 if mat in ('stone','chalk','rift','basalt','concrete','travertine') else 1.4 if mat in ('leather','textile','felt') else .6
 normal=np.stack([-dx*strength,dy*strength,np.ones_like(dx)],axis=-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True);normal=np.uint8(np.clip((normal*.5+.5)*255,0,255))
 rough=np.clip(ROUGH[mat]+.035*med+.02*fine,.1,1);mr=np.uint8(np.stack([np.ones_like(rough)*255,rough*255,np.ones_like(rough)*(225 if mat in ('bronze','aluminum') else 0)],axis=-1));ao=np.uint8(np.clip(255-18*np.maximum(0,-ht),0,255))
 maps=[Image.fromarray(rgb),Image.fromarray(normal),Image.fromarray(mr),Image.fromarray(ao).convert('RGB')];
 for name,im in zip(('base','normal','metalrough','ao'),maps):im.save(ROOT/'textures'/f'{mat}_{name}.png')
 return PBRMaterial(name=mat,baseColorFactor=[255,255,255,255],baseColorTexture=maps[0],normalTexture=maps[1],metallicRoughnessTexture=maps[2],occlusionTexture=maps[3],roughnessFactor=1.,metallicFactor=1. if mat in ('bronze','aluminum') else 0.,emissiveFactor=[1,.72,.36] if mat=='led' else [0,0,0])
def init():
 for mat in COLORS:MATS[mat]=texture(mat,1024 if mat in ('oak','walnut','birch') or mat.endswith('_slat') else 512)
def prepare(scene):
 out=trimesh.Scene();
 for name,mesh in scene.geometry.items():
  mat=mesh.metadata.get('finish','gypsum');v=np.asarray(mesh.vertices);f=np.asarray(mesh.faces);fn=mesh.face_normals
  # Separate cut edges and front faces; preserve smooth normals on curved faces, no interpolation across joints.
  # side classification uses physical boundary for field faces; for beveled boxes use face normal.
  axis=np.argmax(np.abs(fn),axis=1);z=v[f][:,:,2];flatZ=np.ptp(z,axis=1)<1e-8
  groups=np.where((axis==2)|((~flatZ)&(np.abs(fn[:,2])>.015)),2,axis)
  for ax in (0,1,2):
   ff=f[groups==ax];
   if not len(ff):continue
   ix,inv=np.unique(ff,return_inverse=True);vv=v[ix];sub=trimesh.Trimesh(vv,inv.reshape(-1,3),process=False);sm='plyedge' if mat=='birch' and ax!=2 else mat
   slat=name.startswith(('slats_','round_slats_','param_slats_','mixed_slats_','led_slats_','plywave_')) and mat in ('oak','walnut','birch') and sm!='plyedge'
   if slat:sm=mat+'_slat'
   if ax==2:uv=vv[:,[0,1]].copy()
   elif ax==0:uv=vv[:,[2,1]] if sm!='plyedge' else vv[:,[1,2]]
   else:uv=vv[:,[0,2]]
   uv=uv/SCALE[sm] if not isinstance(SCALE[sm],np.ndarray) or ax==2 or slat else uv/np.array([.95,2.4]);
   if slat:
    idx=int(name.rsplit('_',1)[1]); rng=np.random.default_rng(idx*61+137); uv[:,0]+=rng.uniform(0,1);uv[:,1]+=rng.uniform(0,1)
   if name.startswith('bookmatch') and ax==2 and mat=='walnut':
    idx=int(name.rsplit('_',1)[1])-1;center=(vv[:,0].max()+vv[:,0].min())*.5;uv[:,0]=(vv[:,0]-center)/.95*(-1 if idx%2 else 1)+(idx//2%2)*.28
   elif name.startswith('mosaic') and ax==2 and mat=='oak':
    idx=int(name.rsplit('_',1)[1]);uv[:,0]+=((idx*0.61803398875)%1);uv[:,1]+=((idx*.381966)%1)
   sub.visual=TextureVisuals(uv=uv,material=MATS[sm]);out.add_geometry(sub,node_name=f'{name}_{ax}',geom_name=f'{name}_{ax}')
 return out

def merge_by_material(scene):
 groups={}
 for mesh in scene.geometry.values():groups.setdefault(mesh.visual.material.name,[]).append(mesh)
 out=trimesh.Scene()
 for name,parts in groups.items():
  vs=[];fs=[];uv=[];normals=[];offset=0
  for m in parts:
   vs.append(np.asarray(m.vertices));fs.append(np.asarray(m.faces)+offset);uv.append(m.visual.uv);normals.append(m.vertex_normals);offset+=len(m.vertices)
  m=trimesh.Trimesh(np.concatenate(vs),np.concatenate(fs),vertex_normals=np.concatenate(normals),process=False);m.visual=TextureVisuals(uv=np.concatenate(uv),material=parts[0].visual.material);out.add_geometry(m,node_name=name,geom_name=name)
 return out
