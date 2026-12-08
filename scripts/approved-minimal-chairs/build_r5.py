import numpy as np, trimesh as tm
from scipy.interpolate import CubicSpline, PchipInterpolator
from pathlib import Path
import json
O=Path(__file__).parent
exec((O/'helpers.py').read_text().split('scenes=[]')[0])
M.update({'ivory':mat('Shell | warm ivory polypropylene',(224,222,213),0,.54), 'natural_oak':mat('Base | natural oak veneer',(192,157,113),0,.47,'wood'),'mount':mat('Hardware | black polymer spacer',(37,37,35),0,.65),'zinc':mat('Hardware | zinc plated steel',(150,153,155),.75,.36)})
s=tm.Scene(); K=128; R=44; th=.009
ang=np.arange(K)*2*np.pi/K; c=np.cos(ang); sn=np.sin(ang); phi=np.arccos(c)
rimY=CubicSpline(np.deg2rad([0,24,44,62,82,102,125,150,180]),[.460,.466,.491,.550,.608,.663,.722,.766,.785],bc_type=((1,0),(1,0)))(phi)
xrim=.290*sn*(1-.09*np.maximum(c,0))
zrim=-.001+.253*c
A=[[0,.449,0]]; uv=[[.5,.5]]
for j in range(1,R+1):
 r=j/R; p=.91*np.sin(r*np.pi/2)+.09*r
 Y=.449+(rimY-.449)*r**3.25 + .003*r*r*(1-r)
 X=p*xrim; Z=p*zrim + .018*r*(1-r)*np.maximum(-c,0)
 A.extend(np.c_[X,Y,Z]);uv.extend(np.c_[.5+X/.60,.5+Z/.53])
A=np.array(A);uv=np.array(uv);F=[]
for k in range(K):F.append([0,1+(k+1)%K,1+k])
for j in range(R-1):
 for k in range(K):
  a=1+j*K+k;b=1+j*K+(k+1)%K;F.extend([[a,b,b+K],[a,b+K,a+K]])
F=np.array(F);m=mesh(A,F);m.fix_normals();n=m.vertex_normals.copy()
if n[0,1]<0:n=-n
L=len(A); V=list(A+n*th/2)+list(A-n*th/2); UV=list(uv)+list(uv); faces=list(F)+list(F[:,::-1]+L)
B=np.arange(L-K,L); border=A[B];N=n[B];tan=np.roll(border,-1,axis=0)-np.roll(border,1,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True);out=np.cross(tan,N);out/=np.linalg.norm(out,axis=1,keepdims=True)
if np.dot(out[0],[0,0,1])<0:out=-out
prev=B
for a in np.linspace(0,np.pi,9)[1:]:
 if a>np.pi-1e-6:cur=B+L
 else:
  cur=np.arange(len(V),len(V)+K);V.extend(border+th/2*(np.cos(a)*N+np.sin(a)*out));UV.extend(uv[B])
 for k in range(K):j=(k+1)%K;faces.extend([[prev[k],prev[j],cur[j]],[prev[k],cur[j],cur[k]]])
 prev=cur
g=mesh(V,faces);g.fix_normals();add(s,g,'One-piece molded shell | 9 mm rounded edge','ivory',np.array(UV));
def rail(name,pts):
 pts=np.array(pts);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];tt=np.linspace(0,t[-1],96);p=PchipInterpolator(t,pts,axis=0)(tt);d=np.gradient(p,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);vs=[];f=[];uv=[];Q=24
 for i,(q,e) in enumerate(zip(p,d)):
  u=np.array([1.,0,0]);u-=e*np.dot(u,e);u/=np.linalg.norm(u);v=np.cross(e,u);r=min(i/(len(p)-1),(len(p)-1-i)/(len(p)-1));w=np.interp(r,[0,.12,.35,.5],[.010,.013,.017,.017]);h=np.interp(r,[0,.14,.35,.5],[.013,.018,.020,.020]);
  for k in range(Q):
   a=k*2*np.pi/Q;co=np.cos(a);si=np.sin(a);vs.append(q+u*w*np.sign(co)*abs(co)**.46+v*h*np.sign(si)*abs(si)**.46);uv.append([tt[i]/t[-1],k/Q])
 for i in range(len(p)-1):
  for k in range(Q):a=i*Q+k;b=i*Q+(k+1)%Q;f.extend([[a,b,b+Q],[a,b+Q,a+Q]])
 for k in range(1,Q-1):f.extend([[0,k+1,k],[(len(p)-1)*Q,(len(p)-1)*Q+k,(len(p)-1)*Q+k+1]])
 g=mesh(vs,f);g.fix_normals();add(s,g,name,'natural_oak',np.array(uv));return g
for side in [-1,1]:
 rail(f'Continuous bent plywood side frame {side}',[[side*.225,.015,.213],[side*.203,.15,.175],[side*.167,.335,.123],[side*.158,.398,.105],[side*.156,.416,.077],[side*.155,.420,.026],[side*.155,.420,-.056],[side*.157,.411,-.092],[side*.165,.379,-.120],[side*.186,.23,-.163],[side*.223,.015,-.229]])
 for z in [.213,-.229]:
  x=side*(.225 if z>0 else .223);rounded(s,f'Floor glide {side} {z}',.022,.028,.007,(x,.004,z),'rubber',.005)
for z in [.060,-.065]:
 rounded(s,f'Concealed transverse timber tie {z}',.302,.040,.026,(0,.416,z),'natural_oak',.010)
 for side in [-1,1]:
  x=side*.128; surf=A-n*th/2; idx=np.argmin((surf[:,0]-x)**2+(surf[:,2]-z)**2);p=surf[idx];
  h=p[1]-.429; assert h>.002, (p,h)
  rounded(s,f'Polymer mounting pad {side} {z}',.042,.035,h,(p[0],.429+h/2,p[2]),'mount',.008)
  beam(s,f'Concealed metal insert {side} {z}',[p[0],.430,p[2]],[p[0],p[1]-.002,p[2]],.012,'zinc')
  beam(s,f'Underside screw head {side} {z}',[p[0],.400,p[2]],[p[0],.404,p[2]],.010,'zinc')
s.apply_translation([0,-s.bounds[0,1],0]);path=O/'26_aac_shell_R5.glb';path.write_bytes(s.export(file_type='glb'));r=tm.load(path,force='scene');info={'dimensions_mm':(r.extents*1000).round(1).tolist(),'triangles':sum(len(q.faces) for q in r.geometry.values()),'parts':len(r.geometry),'shell_watertight':bool(g.is_watertight),'shell_thickness_mm':9,'floor_y':float(r.bounds[0,1])};print(info);(O/'manifest_r5.json').write_text(json.dumps(info,indent=2))
