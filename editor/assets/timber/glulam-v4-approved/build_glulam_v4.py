import numpy as np, trimesh
from shapely.geometry import Polygon, box
from shapely.ops import triangulate
from pathlib import Path
D=Path('/mnt/data'); W=.24; H=.20; P=.203; N=12
src=trimesh.load(D/'forma_glulam_corner_v3_oak.glb',force='scene',process=False)
mats={m.visual.material.name:m.visual.material for m in src.geometry.values()}
materials=[mats[f'Oiled oak V3 {i+1}'] for i in range(5)]
z=np.array([-.120,-.108,-.090,-.078,-.052,-.040,-.025,.025,.040,.052,.078,.090,.108,.120]);
top=np.array([.088,.100,.100,.114,.114,.100,.100,.100,.100,.114,.114,.100,.100,.088]);
bot=top-.200;bot[0]=bot[-1]=-.088;bot[6:8]=-.100
profile=Polygon(list(zip(z,bot))+list(zip(z[::-1],top[::-1])))
assert profile.is_valid
neck=profile.intersection(box(-.13,-.05,.13,.05))
def beam(a,b,variant,axis,yc):
 V=[];F=[];UV=[]
 def tri(t,desired=None):
  t=np.array(t,dtype=float); n=np.cross(t[1]-t[0],t[2]-t[0]);norm=np.linalg.norm(n)
  if norm<1e-12:return
  if desired is not None and n@desired<0:t=t[[0,2,1]];n=-n
  n/=norm
  if abs(n[0])>.88:
   u=.75+.249*np.clip((t[:,2]+W/2)/W,0,1);v=.5+.499*np.clip((t[:,1]+H/2)/H,0,1)
  elif abs(n[2])>=abs(n[1]):
   u=.001+.748*np.clip((t[:,0]-a)/(b-a),0,1);v=.501+.498*np.clip((t[:,1]+H/2)/H,0,1)
  else:
   u=.001+.748*np.clip((t[:,0]-a)/(b-a),0,1);v=.001+.498*np.clip((t[:,2]+W/2)/W,0,1)
  i=len(V);V.extend(t);F.append([i,i+1,i+2]);UV.extend(np.c_[u,v])
 def cap(poly,x,sign):
  if poly.is_empty:return
  if poly.geom_type!='Polygon':
   for p in poly.geoms:cap(p,x,sign)
   return
  for t in triangulate(poly):
   if not poly.covers(t):continue
   c=np.array(t.exterior.coords[:3]);tri(np.c_[np.full(3,x),c[:,1],c[:,0]],[sign,0,0])
 def sweep(poly,x0,x1):
  c=np.array(poly.exterior.coords)
  if not poly.exterior.is_ccw:c=c[::-1]
  for p,q in zip(c,c[1:]):
   dz,dy=q-p;out=[0,-dz,dy]
   A=[x0,p[1],p[0]];B=[x1,p[1],p[0]];C=[x1,q[1],q[0]];E=[x0,q[1],q[0]]
   tri([A,B,C],out);tri([A,C,E],out)
 for p,x0,x1 in [(profile,a,-.12),(neck,-.12,.12),(profile,.12,b)]:sweep(p,x0,x1)
 cap(profile,a,-1);cap(profile,b,1);cap(profile.difference(neck),-.12,1);cap(profile.difference(neck),.12,-1)
 m=trimesh.Trimesh(vertices=V,faces=F,process=False);m.visual=trimesh.visual.texture.TextureVisuals(uv=UV,material=materials[variant]);
 if axis=='z':m.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[0,1,0]))
 m.apply_translation([0,yc,0]);return m
s=trimesh.Scene()
for i in range(N):
 for axis,L in [('x',2.35),('z',2.05)]:
  yc=H/2+i*P+.025+(P/2 if axis=='z' else 0)
  s.add_geometry(beam(-.38,L,(2*i+(axis=='z'))%5,axis,yc),node_name=f'Course_{i+1:02}_{axis}_profiled')
# Recessed seal follows the exact double-tongue seam, leaving the outer V bevel visible.
sealmat=trimesh.visual.material.PBRMaterial(name='Recessed dark timber joint seal',baseColorFactor=[.25,.16,.085,1.],metallicFactor=0,roughnessFactor=1.)
def seal(a,b,axis,yc):
 vv=[];ff=[]
 for j in range(1,len(z)-2):
  k=j+1; u,v=z[j],z[k]; t0,t1=top[j],top[k]
  # six faces of a narrow sloped strip segment; dark recessed visible seam.
  q=np.array([[a,t0,u],[b,t0,u],[b,t1,v],[a,t1,v],[a,t0+.003,u],[b,t0+.003,u],[b,t1+.003,v],[a,t1+.003,v]])
  n=len(vv);vv.extend(q);ff.extend(np.array([[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[3,7,6],[3,6,2],[0,4,7],[0,7,3],[1,2,6],[1,6,5]])+n)
 m=trimesh.Trimesh(vertices=vv,faces=ff,process=False);m.visual=trimesh.visual.texture.TextureVisuals(uv=np.zeros((len(vv),2)),material=sealmat)
 if axis=='z':m.apply_transform(trimesh.transformations.rotation_matrix(np.pi/2,[0,1,0]))
 m.apply_translation([0,yc,0]);return m
for i in range(N-1):
 for axis,L in [('x',2.35),('z',2.05)]:
  yc=H/2+i*P+.025+(P/2 if axis=='z' else 0)
  for k,(a,b) in enumerate([(-.377,-.12),(.12,L-.003)]):
   s.add_geometry(seal(a,b,axis,yc),node_name=f'Seal_{i:02}_{axis}_{k}')
s.metadata.update({'version':'FORMA TIMBER V4','nominal_section_mm':[240,200],'pitch_mm':203,'bevel_mm':12,'visual_joint_mm':3,'note':'visual model only; not engineered construction detail'})
p=D/'forma_glulam_corner_v4_oak.glb';p.write_bytes(s.export(file_type='glb'));print(p,p.stat().st_size,len(s.geometry));
ck=trimesh.load(p,force='scene',process=False);print('Reload:',len(ck.geometry),'triangles:',sum(len(m.faces) for m in ck.geometry.values()),'PBR normals',all(m.visual.material.normalTexture is not None for m in ck.geometry.values()))
