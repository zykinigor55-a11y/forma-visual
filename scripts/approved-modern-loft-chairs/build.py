from pathlib import Path
import numpy as np, trimesh as tm, math,json
from PIL import Image
O=Path(__file__).parent
exec((O/'helpers.py').read_text().split('scenes=[]')[0])
# Fine, repeatable textile maps with weave relief; no photographic baked highlights.
def textile(name,col,velvet=False):
 n=512; y,x=np.mgrid[0:n,0:n]/n; rng=np.random.default_rng(16); noise=rng.normal(size=(n,n)); low=gaussian_filter(noise,5);low/=low.std();
 warp=np.cos(x*2*np.pi*128); weft=np.cos(y*2*np.pi*128); interlace=np.cos(x*np.pi*128)*np.cos(y*np.pi*128)
 h=(.19*warp*(.72+.28*interlace)+.19*weft*(.72-.28*interlace)+.035*noise) if not velvet else .095*noise+.035*low
 rgb=np.clip(np.array(col)[None,None,:]*(1+.10*h+.018*low[...,None] if False else 1+.14*h[...,None]+.009*low[...,None]),0,255).astype('uint8')
 dy,dx=np.gradient(h); normal=np.stack([-dx*1.1,-dy*1.1,np.ones_like(h)],-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
 return tm.visual.material.PBRMaterial(name=name,baseColorFactor=[255]*4,baseColorTexture=Image.fromarray(rgb),normalTexture=Image.fromarray(((normal+1)*127.5).astype('uint8')),roughnessFactor=.85 if not velvet else .73,metallicFactor=0)
M.update({'linen':textile('Upholstery | ivory woven linen',(204,190,169)), 'moss':textile('Upholstery | muted olive weave',(108,116,91)), 'taupe':mat('Upholstery | warm taupe leather',(139,115,98),0,.53,'leather'), 'velvet':textile('Upholstery | deep sage velvet',(76,100,86),True),'oat':textile('Upholstery | oatmeal wool',(193,178,151)), 'ash':mat('Frame | natural ash',(176,139,92),0,.47,'wood'),'alum':mat('Frame | satin bronze aluminum',(106,99,89),.82,.36,'steel'),'gold':mat('Frame | muted brushed brass',(143,117,77),.8,.4,'steel'),'ivorywelt':mat('Seam | ivory thread',(170,155,136),0,.88),'mosswelt':mat('Seam | olive thread',(76,83,64),0,.88),'taupewelt':mat('Seam | taupe thread',(106,85,69),0,.88),'greenwelt':mat('Seam | sage thread',(57,75,64),0,.88),'oatwelt':mat('Seam | oat thread',(157,141,119),0,.88),'webbing':textile('Seat | woven elastic webbing',(65,60,55)), 'plycore':mat('Seat | laminated beech structure',(156,117,77),0,.55,'wood'), 'deck':mat('Seat | black dust cover',(45,43,41),0,.88),'zinc':mat('Hardware | zinc plated steel',(142,144,145),.8,.35)})

def leather_material():
 n=512;rng=np.random.default_rng(77);g=rng.normal(size=(n,n));grain=gaussian_filter(g,.85);grain/=grain.std();low=gaussian_filter(g,19);low/=low.std();h=.20*np.tanh(grain)+.025*low
 rgb=np.clip(np.array([139,115,98])[None,None,:]*(1+.023*np.tanh(grain[...,None])+.012*low[...,None]),0,255).astype('uint8')
 dy,dx=np.gradient(h);normal=np.stack([-dx*.45,-dy*.45,np.ones_like(h)],-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
 return tm.visual.material.PBRMaterial(name='Upholstery | fine grain taupe leather',baseColorFactor=[255]*4,baseColorTexture=Image.fromarray(rgb),normalTexture=Image.fromarray(((normal+1)*127.5).astype('uint8')),roughnessFactor=.48,metallicFactor=0)
M['taupe']=leather_material()

def loop(s,name,pts,r,m,closed=True):
 p=np.array(pts,float);K=10;V=[];UV=[];F=[];N=len(p)
 t=np.roll(p,-1,axis=0)-np.roll(p,1,axis=0) if closed else np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);last=None
 for i,(q,d) in enumerate(zip(p,t)):
  ref=np.array([0.,1.,0.]) if last is None else last;n=ref-d*np.dot(ref,d)
  if np.linalg.norm(n)<1e-6:n=np.cross(d,[1,0,0])
  n/=np.linalg.norm(n);last=n;b=np.cross(d,n)
  for j in range(K):a=j*2*np.pi/K;V.append(q+r*(np.cos(a)*n+np.sin(a)*b));UV.append([i/N,j/K])
 for i in range(N if closed else N-1):
  for j in range(K):a=i*K+j;b=i*K+(j+1)%K;c=((i+1)%N)*K+(j+1)%K;d=((i+1)%N)*K+j;F.extend([[a,b,c],[a,c,d]])
 if not closed:
  for j in range(1,K-1):F.extend([[0,j+1,j],[(N-1)*K,(N-1)*K+j,(N-1)*K+j+1]])
 g=mesh(V,F);g.fix_normals();return add(s,g,name,m,np.array(UV))

def patch(s,name,fn,matname,th=.05,exponent=3.5,seam=None,front_bulge=1.,back_bulge=.75):
 # A smooth closed upholstered solid, independent front and rear surfaces, continuous rounded rim.
 K=96;R=9;theta=np.linspace(0,2*np.pi,2049);u0=np.sign(np.cos(theta))*np.abs(np.cos(theta))**(2/exponent);v0=np.sign(np.sin(theta))*np.abs(np.sin(theta))**(2/exponent)
 arc=np.r_[0,np.cumsum(np.hypot(np.diff(u0),np.diff(v0)))];sample=np.linspace(0,arc[-1],K,endpoint=False);u=np.interp(sample,arc,u0);v=np.interp(sample,arc,v0)
 def evaluate(u,v):
  p=np.array(fn(u,v));du=np.array(fn(u+.0001,v))-np.array(fn(u-.0001,v));dv=np.array(fn(u,v+.0001))-np.array(fn(u,v-.0001));n=np.cross(du,dv);n/=np.linalg.norm(n,axis=-1,keepdims=True);return p,(-n if name.startswith("Seat |") else n)
 V=[];F=[];UV=[];rings=[]
 p,n=evaluate(np.array(0.),np.array(0.));V.append(p-n*th*.5*back_bulge);UV.append([.5,.5]);
 # profile maintains thickness across the face and wraps continuously around the perimeter.
 profiles=[(float(r),-.5*back_bulge*(1-.15*r*r)) for r in np.linspace(.035,.90,R)] + [( .90+.10*np.sin(a),-.425*back_bulge*np.cos(a)) for a in np.linspace(.12,np.pi/2,9)] + [(.90+.10*np.sin(a),.43925*front_bulge*np.cos(a)) for a in np.linspace(np.pi/2-.17,0,9)] + [(float(r),.5*front_bulge*(1-.15*r*r)) for r in np.linspace(.87,.035,R)]
 for r,d in profiles:
  p,n=evaluate(u*r,v*r);idx=len(V);V.extend(p+n*th*d);UV.extend(np.c_[.5+u*r*.5,.5+v*r*.5]);rings.append(np.arange(idx,idx+K))
 for j in range(K):F.append([0,rings[0][j],rings[0][(j+1)%K]])
 for a,b in zip(rings,rings[1:]):
  for j in range(K):k=(j+1)%K;F.extend([[a[j],a[k],b[k]],[a[j],b[k],b[j]]])
 p,n=evaluate(np.array(0.),np.array(0.));i=len(V);V.append(p+n*th*.5*front_bulge);UV.append([.5,.5]);
 for j in range(K):F.append([i,rings[-1][(j+1)%K],rings[-1][j]])
 g=mesh(V,F);g.fix_normals();add(s,g,name,matname,np.asarray(UV))
 if seam:
  p,n=evaluate(u*1.001,v*1.001);loop(s,name+' | tailored perimeter welt',p,.00065,seam)
  pp,nn=evaluate(u*.966,v*.966);pp=pp+nn*(th*.43925*front_bulge*np.sqrt(1-.66**2)+.00013)
  path=np.vstack([pp,pp[0]]); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];pieces=[]
  for a in np.arange(0,t[-1]-.0028,.0065):
   x=np.array([np.interp(a,t,path[:,k]) for k in range(3)]);y=np.array([np.interp(a+.0028,t,path[:,k]) for k in range(3)]);d=y-x;L=np.linalg.norm(d)
   if L<1e-6:continue
   st=tm.creation.cylinder(radius=.00026,height=L,sections=5);st.apply_transform(tm.geometry.align_vectors([0,0,1],d/L));st.apply_translation((x+y)/2);pieces.append(st)
  if pieces:add(s,tm.util.concatenate(pieces),name+' | discrete top stitches',seam)
 return g

def seat(s,w,d,y,th,m,seam,shape=3.2,z0=0):
 def fn(u,v):
  u,v=np.broadcast_arrays(u,v);return np.stack([u*w/2*(1+.035*v),y+.008*u*u+.005*v*v-.008*v-.006*(1-u*u)*(1-v*v)+.0008*np.cos(5*u)*np.cos(4*v)*(1-u*u)*(1-v*v),z0+v*d/2],axis=-1)
 # cross product is -Y so front/back factors inverted; cushion centered for actual underside.
 return patch(s,'Seat | sculpted padded cushion',fn,m,th,shape,seam,1,1)

def back(s,w,h,y,z,wrap,th,m,seam,angle=0.1,shape=3.5,taper=.0,drop=.0,arc=None):
 def fn(u,v):
  u,v=np.broadcast_arrays(u,v);width=1+taper*v; yy=y+v*h/2-drop*(np.abs(u)**2)*(v*.35+.65)
  if arc is None:
   xx=w/2*u*width; zz=z+wrap*u*u-angle*(yy-y)+.007*(1-u*u)*np.exp(-((v+.3)/.45)**2)
  else:
   a=u*arc;xx=w/2*np.sin(a)/np.sin(arc)*width;zz=z+wrap*(1-np.cos(a))/(1-np.cos(arc))-angle*(yy-y)+.006*(1-u*u)*np.exp(-((v+.3)/.45)**2)
  return np.stack([xx,yy,zz],axis=-1)
 return patch(s,'Back | contoured padded shell' if m!='ash' else 'Back | continuous bent ash plywood',fn,m,th,shape,seam),fn

def tapered(s,name,a,b,r0,r1,m,squareness=1):
 a,b=np.array(a),np.array(b);d=b-a;d/=np.linalg.norm(d);u=np.cross(d,[0,0,1]);u/=np.linalg.norm(u);v=np.cross(d,u);K=32;V=[];F=[];UV=[]
 for t in np.linspace(0,1,13):
  q=a+(b-a)*t;r=r0+(r1-r0)*t**.8
  for k in range(K):ang=k*2*np.pi/K;co=np.cos(ang);si=np.sin(ang);V.append(q+r*(np.sign(co)*abs(co)**squareness*u+np.sign(si)*abs(si)**squareness*v));UV.append([t,k/K])
 for j in range(12):
  for k in range(K):a0=j*K+k;b0=j*K+(k+1)%K;F.extend([[a0,b0,b0+K],[a0,b0+K,a0+K]])
 for k in range(1,K-1):F.extend([[0,k+1,k],[12*K,12*K+k,12*K+k+1]])
 g=mesh(V,F);g.fix_normals();return add(s,g,name,m,np.array(UV))
def fastener(s,name,x,y,z):
 def annular(name,rout,rin,depth,cy,hexinner=False):
  K=24;V=[];F=[];a=np.arange(K)*2*np.pi/K
  for r,dy,inner in [(rout,-depth/2,False),(rout,depth/2,False),(rin,depth/2,True),(rin,-depth/2,True)]:
   rr=r/np.cos((a+np.pi/6)%(np.pi/3)-np.pi/6) if inner and hexinner else np.full(K,r)
   V.extend(np.c_[x+rr*np.cos(a),np.full(K,cy+dy),z+rr*np.sin(a)])
  for j in range(4):
   for k in range(K):a0=j*K+k;b0=j*K+(k+1)%K;c0=((j+1)%4)*K+(k+1)%K;d0=((j+1)%4)*K+k;F.extend([[a0,b0,c0],[a0,c0,d0]])
  g=mesh(V,F);g.fix_normals();add(s,g,name,'zinc')
 annular(name+' | washer',.006,.0025,.0012,y-.0006)
 annular(name+' | recessed hex socket',.0044,.00165,.0025,y-.00245,True)
 beam(s,name+' | socket bottom',[x,y-.0018,z],[x,y-.0008,z],.005,'zinc')

def rhs(s,name,a,b,m='black'):
 a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross([0,1,0],d);u/=np.linalg.norm(u);v=np.cross(d,u)
 V=[];F=[];outer=outline(.020,.010,.0015,6);inner=outline(.0176,.0076,.0005,6);K=len(outer)
 for pos,ring in [(a,outer),(b,outer),(b,inner),(a,inner)]:
  V.extend([pos+x*u+y*v for x,y in ring])
 for i in range(4):
  for j in range(K):
   k=(j+1)%K;aa=i*K+j;bb=i*K+k;cc=((i+1)%4)*K+k;dd=((i+1)%4)*K+j;F.extend([[aa,bb,cc],[aa,cc,dd]])
 g=mesh(V,F);g.fix_normals();return add(s,g,name,m)

# Original geometry inspired by catalog silhouettes; not factory CAD.
M.update({'indigo':mat('Wood | indigo dyed ash',(50,65,75),0,.53,'wood'),'darkoak':mat('Wood | fumed oak',(101,71,48),0,.40,'wood'),'umber':mat('Leather | umber',(135,86,52),0,.58,'leather'),'saddle':mat('Leather | saddle brown',(155,102,62),0,.54,'leather'),'storm':mat('Leather | storm black',(42,40,38),0,.48,'leather'),'ochrethread':mat('Seam | saddle thread',(174,129,83),0,.85),'darkthread':mat('Seam | black thread',(61,57,51),0,.83),'cast':mat('Frame | black cast iron',(65,62,60),.62,.64,'powder')})

def bend(s,name,pts,r=.009,m='black'):
 return tube(s,name,pts,r,m,'monotone')
def cap(s,name,a,b,r=.010,m='rubber'):
 return beam(s,name,a,b,2*r,m)
def shaft(s,name,a,b,r=.004,m='zinc'):
 return beam(s,name,a,b,2*r,m)
def screwaxis(s,name,p,d,head='brass',r=.0048):
 p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d)
 # Closed annular head with a recessed central socket.
 K=24;V=[];F=[];u=np.cross(d,[0,1,0]) if abs(d[1])<.95 else np.cross(d,[1,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u)
 for radius,z,hexagon in [(r,0,False),(r,.002,False),(.0017,.002,True),(.0017,0,True)]:
  for k in range(K):
   t=k*2*np.pi/K;rr=radius/(np.cos((t+np.pi/6)%(np.pi/3)-np.pi/6)) if hexagon else radius;V.append(p+d*z+rr*(np.cos(t)*u+np.sin(t)*v))
 for i in range(4):
  for k in range(K):
   a=i*K+k;b=i*K+(k+1)%K;c=((i+1)%4)*K+(k+1)%K;e=((i+1)%4)*K+k;F.extend([[a,b,c],[a,c,e]])
 g=mesh(V,F);g.fix_normals();add(s,g,name+' | socket head',head);shaft(s,name+' | threaded body',p-d*.009,p+d*.0005,.0029,'zinc')
def board(s,w,d,y,m,z0=0,th=.017,shape=3.0):
 def fn(u,v):
  u,v=np.broadcast_arrays(u,v);return np.stack([u*w/2*(1+.045*v),y+.009*u*u+.005*v*v-.008*v,z0+v*d/2],axis=-1)
 return patch(s,'Seat | solid sculpted timber',fn,m,th,shape,None,1,1)
def wing(s,w,y,z,m,h=.15,wrap=.045,th=.022,drop=.027,shape=3.3,tip=0):
 def fn(u,v):
  u,v=np.broadcast_arrays(u,v);yy=y+v*h/2*(1-.38*np.abs(u)**2)+tip*u*u-drop*(1-u*u)*(1-v)/2;return np.stack([w/2*u*(1+.035*v),yy,z+wrap*u*u-.14*(yy-y)],axis=-1)
 return patch(s,'Back | shaped timber wing',fn,m,th,shape,None,1,1),fn

def seatframe(s,x,z,y,m='black',r=.008):
 for sx in [-1,1]:bend(s,f'Longitudinal carrier {sx}',[[sx*x,y,-z],[sx*x,y,z]],r,m)
 for sz in [-1,1]:bend(s,f'Transverse carrier {sz}',[[-x,y,sz*z],[x,y,sz*z]],r,m)
def mount(s,x,z,y,w=.035,d=.038):
 rounded(s,'Welded steel mounting tab',w,d,.008,(x,y,z),'black',.006)
 for offset in [-.010,.010]:
  screwaxis(s,'Underside seat screw',[x+offset,y-.004,z],[0,-1,0],'zinc',.0038)
def legtip(s,p,q,brass=False,r=.009):
 p,q=np.array(p,float),np.array(q,float);d=q-p;d/=np.linalg.norm(d)
 if brass:shaft(s,'Brass ferrule',p+d*.005,p+d*.075,r+.0008,'brass')
 shaft(s,'Floor glide',p,p+d*.008,r+.0004,'rubber')
def finish(s,filename,reference):
 target={'06_overdyed':[.500,.860,.560],'07_akron':[.600,.720,.600],'08_dayton':[.520,.770,.530],'10_dragonfly':[.620,.800,.580]}.get(filename)
 if target is not None:
  scale=np.array(target)/s.extents;T=np.eye(4);T[:3,:3]=np.diag(scale);s.apply_transform(T)
 s.apply_translation([0,-s.bounds[0,1],0]);p=O/(filename+'.glb');p.write_bytes(s.export(file_type='glb'));r=tm.load(p,force='scene');info=dict(file=p.name,reference=reference,dimensions_mm=np.round(r.extents*1000,1).tolist(),parts=len(r.geometry),triangles=sum(len(g.faces) for g in r.geometry.values()),watertight=sum(g.is_watertight for g in r.geometry.values()),floor_y=float(r.bounds[0,1]));meta.append(info);print(info,flush=True)
def cast_node(s,name,segments,m='cast'):
 from skimage.measure import marching_cubes
 from scipy.ndimage import gaussian_filter
 pts=np.array([p for a,b,ra,rb in segments for p in (a,b)]);pad=max(max(ra,rb) for a,b,ra,rb in segments)+.008;lo=pts.min(0)-pad;hi=pts.max(0)+pad;step=.0028
 xyz=np.meshgrid(*[np.arange(a,b+step,step) for a,b in zip(lo,hi)],indexing='ij',sparse=True);field=None
 for a,b,ra,rb in segments:
  a,b=np.array(a),np.array(b);d=b-a;t=np.clip(sum((xyz[i]-a[i])*d[i] for i in range(3))/np.dot(d,d),0,1);val=np.sqrt(sum((xyz[i]-a[i]-t*d[i])**2 for i in range(3)))-(ra+(rb-ra)*t)
  if field is None:field=val
  else:
   k=.006;h=np.maximum(k-np.abs(field-val),0)/k;field=np.minimum(field,val)-h*h*k*.25
 verts,faces,_,_=marching_cubes(gaussian_filter(field,.85),0,spacing=(step,)*3);g=mesh(verts+lo,faces);g.fix_normals();tm.smoothing.filter_taubin(g,lamb=.45,nu=.48,iterations=7);add(s,g,name,m)
def rounded_back(s,w,h,y,z,m,th=.014):
 def fn(u,v):
  u,v=np.broadcast_arrays(u,v);yy=y+h/2*v+.010*u*u;return np.stack([w/2*u*(1-.025*v*v),yy,z+.022*u*u-.30*(yy-y)],axis=-1)
 return patch(s,'Back | formed ash plywood',fn,m,th,5.5,None,1,1),fn

def smoothrod(s,name,pts,r=.009,m='black'):
 from scipy.interpolate import CubicSpline
 p=np.array(pts,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
 q=CubicSpline(t,p,axis=0,bc_type='natural')(np.linspace(0,t[-1],max(16,int(t[-1]/.009))))
 d=np.gradient(q,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)
 V=[];F=[];UV=[];K=24;last=None
 for i,(c,a) in enumerate(zip(q,d)):
  ref=np.array([1.,0,0]) if last is None else last;u=ref-a*np.dot(ref,a)
  if np.linalg.norm(u)<1e-6:u=np.cross(a,[0,1,0])
  u/=np.linalg.norm(u);last=u;v=np.cross(a,u)
  for k in range(K):
   ang=2*np.pi*k/K;V.append(c+r*(np.cos(ang)*u+np.sin(ang)*v));UV.append([i/(len(q)-1),k/K])
 for i in range(len(q)-1):
  for k in range(K):a=i*K+k;b=i*K+(k+1)%K;F.extend([[a,b,b+K],[a,b+K,a+K]])
 for k in range(1,K-1):F.extend([[0,k+1,k],[(len(q)-1)*K,(len(q)-1)*K+k,(len(q)-1)*K+k+1]])
 g=mesh(V,F);g.fix_normals();return add(s,g,name,m,np.asarray(UV))
def socket_ring(s,name,p,d,length,r,material='brass'):
 p=np.asarray(p);d=np.asarray(d);d=d/np.linalg.norm(d)
 g=tm.creation.annulus(r_min=r-.0015,r_max=r,height=length,sections=32)
 g.apply_transform(tm.geometry.align_vectors([0,0,1],d));g.apply_translation(p+d*length/2);return add(s,g,name,material)
def wing_shaped(s,w,h,y,z,m,th=.022):
 def fn(u,v):
  u,v=np.broadcast_arrays(u,v); yy=y+h/2*v+.025*u*u*(1-v)/2
  xx=w/2*u*(.88+.12*v);zz=z+.037*u*u-.20*(yy-y)
  return np.stack([xx,yy,zz],axis=-1)
 return patch(s,'Back | carved solid oak wing',fn,m,th,4.0,None,1,1),fn
def underside(s,g,x,z):
 tri=g.triangles; a=tri[:,0]; b=tri[:,1]-a; c=tri[:,2]-a; det=b[:,0]*c[:,2]-b[:,2]*c[:,0]; ok=np.abs(det)>1e-12; a,b,c,det=a[ok],b[ok],c[ok],det[ok]; u=((x-a[:,0])*c[:,2]-(z-a[:,2])*c[:,0])/det; v=(b[:,0]*(z-a[:,2])-b[:,2]*(x-a[:,0]))/det; ok=(u>=-1e-8)&(v>=-1e-8)&(u+v<=1+1e-8); yy=a[:,1]+u*b[:,1]+v*c[:,1]
 if not ok.any():raise RuntimeError(('No seat at attachment',x,z))
 return float(yy[ok].min())
def seat_tab(s,g,x,z,carrier_y,name,w=.024,d=.030):
 y=underside(s,g,x,z);lo=carrier_y-.003;hi=max(y+.002,lo+.004)
 rounded(s,name+' | fitted steel tab',w,d,hi-lo,(x,(lo+hi)/2,z),'black',.004)
 screwaxis(s,name+' | recessed seat fixing',[x,lo-.001,z],[0,-1,0],'zinc',.004)
 shaft(s,name+' | concealed threaded insert',[x,lo+.004,z],[x,y+.006,z],.0029,'zinc')

def premium_map(name,col,kind,rough,metallic=0):
 from scipy.ndimage import gaussian_filter,distance_transform_edt
 n=512;rng=np.random.default_rng(126);y,x=np.mgrid[0:n,0:n]/n;noise=rng.normal(size=(n,n));fine=gaussian_filter(noise,.65,mode='wrap');fine/=fine.std();low=gaussian_filter(noise,17,mode='wrap');low/=low.std()
 if kind=='leather':
  cells=np.ones((n,n),bool);ids=rng.integers(0,n,(2100,2));cells[ids[:,0],ids[:,1]]=False;dist=distance_transform_edt(np.tile(cells,(3,3)))[n:2*n,n:2*n];pore=np.exp(-dist**2/1.5);h=.065*fine-.32*pore+.018*low;val=1+.010*fine+.013*low-.016*pore;strength=.7
 elif kind=='wood':
  drift=gaussian_filter(noise,(7,45),mode='wrap');drift/=drift.std();phase=2*np.pi*(y*19+.56*np.sin(2*np.pi*x)+.24*np.sin(4*np.pi*x+2*np.pi*y)+.16*drift);rings=np.sin(phase);pores=np.maximum(np.sin(phase*3+.4),0)**12;h=.12*rings-.10*pores+.012*fine;val=1+.032*rings-.022*pores+.027*drift;strength=.55
 else:
  h=.06*fine;val=1+.012*fine;strength=.4
 rgb=np.clip(np.array(col)[None,None,:]*val[...,None],0,255).astype('uint8');dy,dx=np.gradient(h);norm=np.stack([-dx*strength,-dy*strength,np.ones_like(h)],-1);norm/=np.linalg.norm(norm,axis=-1,keepdims=True)
 return tm.visual.material.PBRMaterial(name=name,baseColorFactor=[255]*4,baseColorTexture=Image.fromarray(rgb),normalTexture=Image.fromarray(((norm+1)*127.5).astype('uint8')),roughnessFactor=rough,metallicFactor=metallic)
M.update({'umber':premium_map('Leather | umber full grain',(135,86,52),'leather',.43),'saddle':premium_map('Leather | saddle full grain',(155,102,62),'leather',.43),'storm':premium_map('Leather | storm black full grain',(42,40,38),'leather',.44),'darkoak':premium_map('Wood | oiled fumed oak',(101,71,48),'wood',.38),'indigo':premium_map('Wood | indigo dyed ash',(50,65,75),'wood',.45),'black':premium_map('Frame | satin black coated steel',(48,46,44),'metal',.38,.35),'cast':premium_map('Frame | fine cast iron',(57,54,52),'metal',.50,.65),'brass':premium_map('Hardware | satin antique brass',(179,131,61),'metal',.31,.86)})

meta=[]
# 06. Overdyed: folded rod hairpins, separate bent plywood surfaces.
s=tm.Scene();pan=board(s,.420,.410,.453,'indigo',.022,.014,5.0);g,f=rounded_back(s,.386,.224,.740,-.267,'indigo',.014)
seatframe(s,.155,.145,.431,r=.0075)
for sx in [-1,1]:
 for sz in [-1,1]:
  # U-shaped rod, 2 anchor ends, single rounded ground bend
  a=[sx*.145,.431,sz*.130];b=[sx*.171,.439,sz*.145];foot=[sx*.227,.012,sz*.263]
  bend(s,f'Continuous bent hairpin {sx} {sz}',[a,[sx*.162,.30,sz*.167],[sx*.210,.048,sz*.248],[foot[0]-.008*sx,.015,foot[2]],[foot[0]+.009*sx,.015,foot[2]],[sx*.234,.043,sz*.248],[sx*.204,.30,sz*.170],b],.0065)
  seat_tab(s,pan,sx*.158,sz*.137,.439,f'Hairpin twin end welded plate {sx} {sz}',.053,.043);cap(s,'Hairpin floor protector',[foot[0],.003,foot[2]],[foot[0],.016,foot[2]],.012)
 for zz in [-.10,.10]:pass
 q0=np.array(f(np.array(sx*.20),np.array(-.70)));q1=np.array(f(np.array(sx*.20),np.array(.02)))
 rear=q0+[0,0,-.010]
 smoothrod(s,f'Continuous rear upright and fixing rail {sx}',[[sx*.155,.431,-.145],[sx*.100,.505,-.209],[rear[0],.59,rear[2]+.016],rear,q1+[0,0,-.010]],.0065)
 for q in [q0,q1]:screwaxis(s,'Plywood back fixing',q+[0,0,-.014],[0,0,-1],'black',.0044)
finish(s,'06_overdyed','Moroso / Diesel Overdyed Side Chair')
s=tm.Scene(); pan=board(s,.444,.416,.415,'darkoak',.018,.012,3.2);seat(s,.488,.459,.455,.069,'umber','ochrethread',3.2,.018)
for sz in [-1,1]:
 smoothrod(s,'Seat crossmember '+str(sz),[[-.205,.400,sz*.105],[0,.400,sz*.105],[.205,.400,sz*.105]],.009)
 for sx in [-1,1]:seat_tab(s,pan,sx*.135,sz*.105,.406,f'Seat attachment {sx} {sz}')
for sx in [-1,1]:
 hub=np.array([sx*.222,.400,.053]); arm=np.array([sx*.232,.447,.104]);front=np.array([sx*.233,.366,.103]);rear=np.array([sx*.234,.368,-.017]);inner=np.array([sx*.192,.400,.045]);
 cast_node(s,f'Cast iron three-way junction {sx}',[(hub,arm,.0155,.0118),(hub,front,.0155,.0118),(hub,rear,.0155,.0118),(hub,inner,.014,.0095)],'cast')
 for label,p,port in [('front',np.array([sx*.280,.005,.275]),front),('rear',np.array([sx*.278,.005,-.275]),rear)]:
  d=(p-port)/np.linalg.norm(p-port); start=port+d*.003
  tapered(s,f'{label} steel leg {sx}',p+[0,.008,0],start,.009,.011,'black');legtip(s,p,port,False,.0095)
  socket_ring(s,f'Brazed brass collar {label} {sx}',port+d*.007,d,.007,.0121)
 smoothrod(s,f'Longitudinal carrier {sx}',[[sx*.205,.400,-.105],[sx*.201,.400,-.036],inner,[sx*.205,.400,.105]],.009)
pts=[[-.232,.447,.104],[-.261,.489,.144],[-.278,.532,.151],[-.275,.567,.125],[-.252,.588,.074],[-.222,.615,-.026],[-.186,.656,-.148],[-.169,.687,-.223],[-.110,.695,-.255],[0,.696,-.266],[.110,.695,-.255],[.169,.687,-.223],[.186,.656,-.148],[.222,.615,-.026],[.252,.588,.074],[.275,.567,.125],[.278,.532,.151],[.261,.489,.144],[.232,.447,.104]]
smoothrod(s,'Continuous curved arm and rear hoop',pts,.0105)
for sx in [-1,1]:
 p=np.array([sx*.232,.447,.104]);d=np.array([sx*.029,.042,.040]);d/=np.linalg.norm(d);socket_ring(s,f'Arm braze collar {sx}',p+d*.006,d,.007,.0119)
g,f=wing_shaped(s,.337,.108,.681,-.246,'darkoak',.022)
for sx in [-1,1]:
 q=np.array(f(np.array(sx*.50),np.array(-.40)));target=q+[0,0,-.013]
 smoothrod(s,f'Continuous rear support {sx}',[[sx*.205,.400,-.105],[sx*.150,.401,-.145],[sx*.105,.406,-.211],[sx*.086,.420,-.249],[sx*.083,.451,-.260],[sx*.083,.54,-.267],target],.0075)
 shaft(s,f'Back support contact pad {sx}',target+[0,0,-.009],q+[0,0,-.004],.010,'cast')
 screwaxis(s,f'Back support recessed screw {sx}',target+[0,0,-.010],[0,0,-1],'black',.0042)
 q2=np.array(f(np.array(sx*.76),np.array(.47)))
 hp=np.array(pts);ht=np.r_[0,np.cumsum(np.linalg.norm(np.diff(hp,axis=0),axis=1))];from scipy.interpolate import CubicSpline
 axis=CubicSpline(ht,hp,axis=0,bc_type='natural')(np.linspace(0,ht[-1],700));nearest=axis[np.argmin(np.linalg.norm(axis-q2,axis=1))]
 shaft(s,f'Upper hoop mounting spacer {sx}',nearest,q2+[0,0,-.003],.007,'cast')
finish(s,'07_akron','District Eight Akron — R6')
s=tm.Scene();pan=board(s,.458,.439,.440,'darkoak',.018,.020,4.0);seat(s,.424,.403,.463,.038,'saddle','ochrethread',3.7,.019)
for sx in [-1,1]:
 smoothrod(s,f'Seat longitudinal support {sx}',[[sx*.169,.419,-.145],[sx*.169,.419,0],[sx*.169,.419,.148]],.008)
 for sz in [-1,1]:
  p=np.array([sx*.249,.004,sz*.246]);q=np.array([sx*.169,.419,sz*.148]);d=(q-p)/np.linalg.norm(q-p);start=p+d*.008;transition=p+d*.075
  smoothrod(s,f'Continuous leg {sx} {sz}',[transition,p*.53+q*.47,q+[sx*.018,-.033,sz*.012],q,q+[-sx*.027,0,0]],.009)
  shaft(s,f'Brass foot ferrule {sx} {sz}',start,transition,.0098,'brass');shaft(s,f'Foot glide {sx} {sz}',p,start,.0098,'rubber')
  seat_tab(s,pan,sx*.150,sz*.125,.421,f'Oak seat attachment {sx} {sz}')
for sz in [-1,1]:smoothrod(s,f'Under-seat crossmember {sz}',[[-.169,.419,sz*.145],[0,.419,sz*.145],[.169,.419,sz*.145]],.008)
g,f=wing_shaped(s,.397,.115,.716,-.247,'darkoak',.025)
for sx in [-1,1]:
 x=sx*.024;q=np.array(f(np.array(sx*.13),np.array(-.79)))
 rear_bottom=underside(s,pan,x,-.171)
 rounded(s,f'Oak rear receiving boss {sx}',.029,.045,.020,(x,rear_bottom-.007,-.173),'darkoak',.006)
 rounded(s,f'Welded spring carrier bridge {sx}',.024,.059,.007,(x,.421,-.168),'black',.004)
 shaft(s,f'Concealed spring receiving sleeve {sx}',[x,rear_bottom-.010,-.151],[x,rear_bottom-.010,-.176],.009,'black')
 start=[x,rear_bottom-.010,-.151];target=q+[0,.004,-.004]
 smoothrod(s,f'Continuous twin spring support {sx}',[start,[x,rear_bottom-.010,-.192],[x,rear_bottom-.015,-.211],[x,rear_bottom-.025,-.228],[x,rear_bottom-.028,-.244],[x,rear_bottom-.020,-.255],[x,rear_bottom-.010,-.260],[x,.476,-.253],[x,.558,-.242],target],.0075)
 shaft(s,f'Embedded backrest ferrule {sx}',q+[0,-.006,-.007],q+[0,.012,-.003],.008,'black')
 screwaxis(s,f'Recessed underside retaining screw {sx}',[x,rear_bottom-.023,-.163],[0,-1,0],'black',.004)
finish(s,'08_dayton','District Eight Dayton — R6')
s=tm.Scene();pan=board(s,.472,.425,.443,'darkoak',.020,.025,3.2);seat(s,.441,.394,.474,.036,'umber','ochrethread',3.2,.020);seatframe(s,.183,.143,.423,r=.0085)
g,f=wing_shaped(s,.454,.158,.707,-.239,'darkoak',.023)
for sx in [-1,1]:
 p=np.array([sx*.245,.004,-.254]);q=np.array(f(np.array(sx*.51),np.array(.10)))
 smoothrod(s,f'Continuous rear steel post {sx}',[p+[0,.006,0],[sx*.222,.21,-.217],[sx*.183,.423,-.143],[sx*.165,.60,-.190],q+[0,.015,-.020]],.0095);legtip(s,p,q,False,.010)
 shaft(s,'Rear brass post cap',q+[0,.015,-.020],q+[0,.030,-.020],.0096,'brass')
 shaft(s,'Rear backrest steel saddle',q+[0,0,-.027],q+[0,0,-.009],.013,'black')
 a=np.array([sx*.230,.004,.230]);b=np.array([sx*.190,.451,.149]);bend(s,f'Front steel post {sx}',[a+[0,.006,0],b],.010);legtip(s,a,b,False,.010)
 shaft(s,'Brass upper cap',b,b+[0,.012,0],.0103,'brass');bend(s,'Side low stretcher',[[sx*.214,.255,-.203],[sx*.209,.255,.185]],.0065)
 for z in [-.125,.125]:seat_tab(s,pan,sx*.168,z,.427,f'Oak mounting saddle {sx} {z}')
 screwaxis(s,'Visible brass back fixing',q+[0,0,.013],[0,0,1],'brass',.0053)
bend(s,'Front transverse welded stretcher',[[-.215,.255,.190],[.215,.255,.190]],.0065)
finish(s,'09_kink','District Eight Kink')
# 10. Dragonfly: wing-shaped leather back, continuous rear tubes and minimal frame.
s=tm.Scene();pan=board(s,.475,.419,.429,'deck',.025,.012,3.0);seat(s,.516,.466,.460,.066,'storm','darkthread',2.8,.025);seatframe(s,.208,.148,.422,r=.0085)
# Wing tips rise relative to centre, with concave back face.
def dragon(u,v):
 u,v=np.broadcast_arrays(u,v);yy=.714+.044*v*(.78+.60*u*u)+.053*u*u;return np.stack([.262*u*(1+.035*v),yy,-.233+.096*u*u-.16*(yy-.714)],axis=-1)
patch(s,'Back | upholstered dragonfly wing',dragon,'storm',.045,3.6,'darkthread',1,1)
for sx in [-1,1]:
 p=np.array([sx*.280,.005,-.274]);q=np.array(dragon(np.array(sx*.72),np.array(-.38)));rear=q+[0,.012,-.041]
 smoothrod(s,f'Continuous curved rear upright {sx}',[p+[0,.006,0],[sx*.259,.20,-.231],[sx*.208,.422,-.148],[sx*.191,.57,-.178],rear],.009);legtip(s,p,q,False,.0095)
 a=np.array([sx*.274,.005,.244]);b=np.array([sx*.217,.422,.155]);bend(s,f'Front tapered steel support {sx}',[a+[0,.006,0],b],.010);legtip(s,a,b,False,.0105)
 bend(s,'Side shell support',[b,[sx*.206,.422,.010],[sx*.208,.422,-.148]],.009)
 for z in [-.125,.125]:seat_tab(s,pan,sx*.186,z,.428,f'Concealed seat carrier {sx} {z}')
 shaft(s,'Short welded backrest standoff',rear+[0,-.012,0],q+[0,0,-.010],.007,'black')
 rounded(s,'Concealed back insert',.025,.012,.027,tuple(q+[0,0,-.010]),'black',.005)
 screwaxis(s,'Back support screw',rear+[0,-.012,-.008],[0,0,-1],'black',.004)
finish(s,'10_dragonfly','District Eight Dragonfly')

(O/'manifest.json').write_text(json.dumps(meta,indent=2))
