import numpy as np, trimesh as tm, math, json, os
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.interpolate import splprep,splev,PchipInterpolator
from shapely.geometry import Polygon, Point
from shapely.ops import triangulate
from pathlib import Path
O=Path(__file__).parent; rng=np.random.default_rng(42); N=256
Y,X=np.mgrid[0:N,0:N]/N

def texture(kind, color):
 n=rng.normal(size=(N,N)); broad=gaussian_filter(n,12); broad/=max(broad.std(),1e-5); fine=gaussian_filter(n,.6); fine/=fine.std()
 if kind=='wood':
  phase=2*np.pi*(Y*35+.36*np.sin(X*5+Y*3)+.09*np.sin(X*21+Y*12)+.035*broad)
  h=.35*np.sin(phase)+.18*np.sin(phase*2.7)+.10*fine; val=1+.075*h+.035*broad
 elif kind=='leather':
  grain=np.abs(gaussian_filter(n,1.3)); h=grain/grain.std()*.18+.22*fine; val=1+.04*fine+.055*broad+.035*np.sin(34*X+12*np.sin(Y*13))*np.sin(Y*28)
 elif kind=='steel':
  h=.15*fine+.25*np.sin(Y*950+3*np.sin(X*11)); val=1+.035*fine+.045*broad
 else: h=.22*fine; val=1+.07*fine+.025*broad
 c=np.clip(np.array(color)[None,None,:]*val[...,None],0,255).astype('uint8'); dy,dx=np.gradient(h); normal=np.stack([-dx*.45,-dy*.45,np.ones_like(h)],-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
 return Image.fromarray(c),Image.fromarray(((normal+1)*127.5).astype('uint8'))

def mat(name,col,metal=0,rough=.5,kind=None):
 kw={};
 if kind:
  a,b=texture(kind,col);kw=dict(baseColorTexture=a,normalTexture=b);col=(255,255,255)
 return tm.visual.material.PBRMaterial(name=name,baseColorFactor=[*col,255],metallicFactor=metal,roughnessFactor=rough,**kw)
M={'black':mat('Frame | black powder-coated steel',(49,47,45),.65,.53,'powder'),'steel':mat('Frame | brushed aged steel',(115,105,95),.83,.39,'steel'),'silver':mat('Frame | satin stainless steel',(168,169,168),.92,.30,'steel'),'oak':mat('Wood | smoked oak veneer',(95,57,34),0,.42,'wood'),'walnut':mat('Wood | walnut veneer',(113,66,39),0,.38,'wood'),'ply':mat('Wood | exposed plywood edge',(174,123,73),0,.48,'wood'),'cognac':mat('Upholstery | cognac leather',(141,71,35),0,.54,'leather'),'charcoal':mat('Upholstery | charcoal leather',(61,53,48),0,.58,'leather'),'thread':mat('Detail | warm contrast thread',(174,128,84),0,.8),'brass':mat('Hardware | antique brass',(179,131,61),.83,.36),'rubber':mat('Feet | rubber',(30,29,28),0,.87),'screw':mat('Hardware | dark steel',(56,53,51),.8,.38)}

def add(s,g,name,m,uv=None):
 if uv is None:
  v=g.vertices; a=np.ptp(v,axis=0); idx=np.argsort(a)[-2:]; uv=(v[:,idx]-v[:,idx].min(0))/np.maximum(a[idx],1e-8)
 g.visual=tm.visual.TextureVisuals(uv=uv,material=M[m]); s.add_geometry(g,node_name=name,geom_name=name);return g

def mesh(v,f): return tm.Trimesh(vertices=np.array(v),faces=np.array(f),process=False)
def outline(w,d,r,n=12):
 a=[]
 for cx,cz,start in [(w/2-r,d/2-r,0),(-w/2+r,d/2-r,90),(-w/2+r,-d/2+r,180),(w/2-r,-d/2+r,270)]:
  for t in np.linspace(start,start+90,n,endpoint=False)*np.pi/180: a.append([cx+r*np.cos(t),cz+r*np.sin(t)])
 return np.array(a)

def rounded(s,name,w,d,h,center,m,r=.045,curve=0,back=False,tilt=0):
 p=outline(w,d,min(r,w*.45,d*.45),24); k=len(p); v=[];uv=[]; f=[]
 rings=[(.001,-.5),(.55,-.5),(.87,-.5),(.96,-.44),(1,-.28),(1,0),(1,.28),(.96,.44),(.87,.5),(.55,.53),(.001,.55)]
 for sc,yy in rings:
  for x,z in p*sc:
   y=yy*h+curve*((x/(w/2))**2 + .45*(z/(d/2))**2)
   v.append([x,y,z]);uv.append([x/w+.5,z/d+.5])
 for j in range(len(rings)-1):
  for i in range(k):
   a=j*k+i;b=j*k+(i+1)%k;c=b+k;e=a+k;f.extend([[a,b,c],[a,c,e]])
 f.extend([[0,i+1,i] for i in range(1,k-1)]);q=(len(rings)-1)*k;f.extend([[q,q+i,q+i+1] for i in range(1,k-1)])
 g=mesh(v,f);g.fix_normals()
 if back:g.apply_transform(tm.transformations.rotation_matrix(math.pi/2+tilt,[1,0,0]))
 g.apply_translation(center);return add(s,g,name,m,np.array(uv))

def beam(s,name,a,b,w,m,rect=False,taper=1):
 a=np.array(a);b=np.array(b);d=b-a; L=np.linalg.norm(d)
 if rect:
  v=[]; f=[]; p=outline(w,w,w*.11,5); K=len(p)
  for y,k in [(-L/2,taper),(L/2,1)]:
   for x,z in p*k:v.append([x,y,z])
  for i in range(K):
   j=(i+1)%K;f.extend([[i,j,j+K],[i,j+K,i+K]])
  for i in range(1,K-1):f.extend([[0,i+1,i],[K,K+i,K+i+1]])
  g=mesh(v,f);g.fix_normals();g.apply_transform(tm.geometry.align_vectors([0,1,0],d/L))
 else:
  g=tm.creation.cylinder(radius=w/2,height=L,sections=18);g.apply_transform(tm.geometry.align_vectors([0,0,1],d/L))
 g.apply_translation((a+b)/2);return add(s,g,name,m)

def tube(s,name,pts,r,m,smooth=True,closed=False):
 p=np.array(pts,float)
 if closed and np.linalg.norm(p[0]-p[-1])>1e-8:p=np.vstack([p,p[0]])
 if smooth=="monotone":
  t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];p=PchipInterpolator(t,p,axis=0)(np.linspace(0,t[-1],len(p)*12))
 elif smooth:
  try:
   tck,_=splprep(p.T,s=0,k=min(3,len(p)-1),per=closed);p=np.array(splev(np.linspace(0,1,max(24,len(p)*7)),tck)).T
  except: pass
 t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);v=[];uv=[];f=[];K=16; last=None
 for i,(c,d) in enumerate(zip(p,t)):
  ref=np.array([0,1,0]) if last is None else last
  n=ref-d*np.dot(ref,d)
  if np.linalg.norm(n)<1e-5:n=np.cross(d,[1,0,0])
  n/=np.linalg.norm(n);last=n;b=np.cross(d,n)
  for j in range(K):
   a=2*np.pi*j/K;v.append(c+r*(np.cos(a)*n+np.sin(a)*b));uv.append([i/(len(p)-1),j/K])
 for i in range(len(p)-1):
  for j in range(K):a=i*K+j;b=i*K+(j+1)%K;f.extend([[a,b,b+K],[a,b+K,a+K]])
 if not closed:
  f.extend([[0,j+1,j] for j in range(1,K-1)]);q=(len(p)-1)*K;f.extend([[q,q+j,q+j+1] for j in range(1,K-1)])
 g=mesh(v,f);g.fix_normals();return add(s,g,name,m,np.array(uv))
