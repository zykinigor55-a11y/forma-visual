import pathlib, numpy as np, trimesh as tm, math,json
from scipy.interpolate import CubicSpline, PchipInterpolator
O=pathlib.Path(__file__).parent
exec((O/'helpers.py').read_text().split('scenes=[]')[0]); O=pathlib.Path(__file__).parent
M.update({k:mat(k,c,metal,r,kind) for k,c,metal,r,kind in [('ivory polymer',(214,209,196),0,.58,None),('olive fiber',(111,122,103),0,.74,None),('sand polymer',(173,150,129),0,.55,None),('graphite polymer',(84,87,88),0,.51,None),('natural oak',(184,150,112),0,.48,'wood'),('mount black',(40,40,39),.25,.48,None),('zinc',(155,158,160),.85,.35,None),('walnut veneer',(116,79,53),0,.46,'wood'),('chrome',(185,186,188),.95,.22,None),('paint steel',(41,43,44),.6,.42,None)]})
P={
27:([[.215,.462,.171,.002,-.027],[.187,.457,.219,.016,-.010],[.105,.449,.237,.030,0],[.0,.445,.239,.045,.009],[-.110,.455,.224,.063,.029],[-.180,.483,.206,.066,.059],[-.222,.536,.194,.041,.070],[-.245,.613,.204,.014,.075],[-.267,.714,.218,-.002,.063],[-.275,.783,.205,-.015,.042],[-.276,.807,.168,-.030,.028]],.008,'olive fiber','natural oak'),
28:([[.211,.460,.170,.003,-.025],[.185,.459,.209,.009,-.007],[.095,.451,.222,.017,0],[0,.448,.222,.019,.004],[-.110,.455,.212,.025,.013],[-.182,.481,.197,.028,.026],[-.216,.535,.186,.018,.036],[-.242,.622,.193,.002,.037],[-.263,.722,.207,-.006,.030],[-.268,.791,.203,-.012,.025],[-.268,.811,.166,-.024,.018]],.007,'sand polymer','oak'),
29:([[.219,.453,.179,.006,-.028],[.188,.465,.229,.013,-.012],[.107,.457,.245,.023,0],[.018,.449,.239,.026,.004],[-.100,.449,.209,.027,.014],[-.166,.472,.158,.028,.031],[-.208,.511,.123,.021,.042],[-.231,.565,.119,.006,.054],[-.252,.622,.150,-.007,.068],[-.266,.687,.211,-.014,.078],[-.272,.754,.246,-.020,.069],[-.272,.806,.213,-.032,.049]],.010,'walnut veneer','chrome'),
30:([[.214,.453,.165,.005,-.032],[.185,.461,.214,.011,-.014],[.100,.450,.233,.018,0],[.0,.446,.235,.026,.006],[-.110,.451,.213,.031,.024],[-.177,.477,.178,.034,.045],[-.216,.520,.160,.024,.062],[-.239,.585,.166,.008,.069],[-.264,.681,.201,-.010,.068],[-.275,.762,.222,-.023,.050],[-.275,.800,.176,-.035,.035]],.008,'graphite polymer','paint steel')}

def shell(s,profile,th,material):
 p=np.array(profile);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p[:,:2],axis=0),axis=1))];t/=t[-1]; T=np.linspace(0,1,73); U=np.linspace(-1,1,49)
 tt,uu=np.meshgrid(T,U,indexing='ij');a=.045;b=.13;end=np.maximum(0,(np.abs(uu)-(1-b))/b);shift=a*(1-np.sqrt(np.maximum(0,1-end**2)));tt=tt*(1-2*shift)+shift
 q=PchipInterpolator(t,p,axis=0)(tt);z,y,w,lift,sweep=np.moveaxis(q,-1,0)
 if material=='ivory polymer':
  rim_y=CubicSpline(t,p[:,1]+p[:,3],bc_type='natural')(tt);rim_z=CubicSpline(t,p[:,0]+p[:,4],bc_type='natural')(tt);lift=rim_y-y;sweep=rim_z-z
 A=np.zeros((len(T),len(U),3)); A[:,:,0]=w*uu; A[:,:,1]=y+lift*(.25*uu**2+.75*uu**4); A[:,:,2]=z+sweep*uu**2
 from scipy.ndimage import gaussian_filter1d
 A=gaussian_filter1d(A,2.0 if material=="ivory polymer" else 1.05,axis=0,mode="nearest"); A=gaussian_filter1d(A,.65,axis=1,mode="nearest")
 du=np.gradient(A,axis=1);dt=np.gradient(A,axis=0);N=np.cross(dt,du);N/=np.linalg.norm(N,axis=2,keepdims=True)
 if N[0,len(U)//2,1]<0:N=-N
 K=len(U);L=len(T)*K; B=list(range(K))+[j*K+K-1 for j in range(1,len(T))]+[(len(T)-1)*K+k for k in range(K-2,-1,-1)]+[j*K for j in range(len(T)-2,0,-1)]
 A0=A.reshape(-1,3);N0=N.reshape(-1,3);V=list(A0+N0*th/2)+list(A0-N0*th/2);UV=[[u,t] for t in T for u in (U+1)/2]*2;F=[]
 for b in [0,L]:
  for j in range(len(T)-1):
   for k in range(K-1):a=b+j*K+k;F.extend([[a,a+1,a+K+1],[a,a+K+1,a+K]])
 border=A0[B];norm=N0[B];tan=np.roll(border,-1,axis=0)-np.roll(border,1,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True);out=np.cross(tan,norm);out/=np.linalg.norm(out,axis=1,keepdims=True)
 if out[len(U)//2,2]<0:out=-out
 prev=B; edge_faces=[]
 for angle in np.linspace(0,np.pi,7)[1:]:
  if angle>np.pi-1e-6:cur=[a+L for a in B]
  else:
   cur=list(range(len(V),len(V)+len(B)));V.extend(border+th/2*(np.cos(angle)*norm+np.sin(angle)*out));UV.extend([UV[a] for a in B])
  for j in range(len(B)):
   k=(j+1)%len(B);edge_faces.extend([[prev[j],prev[k],cur[k]],[prev[j],cur[k],cur[j]]])
  prev=cur
 F+=edge_faces;g=mesh(V,F);g.fix_normals();add(s,g,'Continuous molded shell with integral radius',material,np.asarray(UV))
 if material=='walnut veneer':
  for n,a in enumerate(np.linspace(-.65,.65,3)):
   curve=border+th/2*(a*norm+np.sqrt(1-a*a)*out)
   tube(s,f'Ply lamination {n+1}',curve[::3],.00016,'ply',False,True)
 def anchor(x,z):
  a=(A-N*th/2)[:len(T)//2];i=np.unravel_index(np.argmin((a[:,:,0]-x)**2+(a[:,:,2]-z)**2),a.shape[:2]);return a[i].copy()
 return anchor,g

def rod(s,name,a,b,r,m,sections=32):
 a,b=np.array(a),np.array(b);d=b-a;g=tm.creation.cylinder(radius=r,height=np.linalg.norm(d),sections=sections);g.apply_transform(tm.geometry.align_vectors([0,0,1],d/np.linalg.norm(d)));g.apply_translation((a+b)/2);return add(s,g,name,m)
def disk(s,name,c,r,h,m):
 c=np.array(c);return rod(s,name,c+[0,-h/2,0],c+[0,h/2,0],r,m)
def screw(s,name,c):
 c=np.array(c);disk(s,name+' | washer',c,.0047,.0014,'zinc');disk(s,name+' | recessed head',c+[0,-.0012,0],.0036,.002,'zinc');beam(s,name+' | socket',c+[0,-.0024,0],c+[0,-.0031,0],.0024,'mount black',True)
def foot(s,name,x,z,r=.012):
 rod(s,name,[x,0,z],[x,.012,z],r,'rubber')
def taper(s,name,pts,radii,m,flat=False):
 pts=np.array(pts);k=32;V=[];UV=[];F=[];axis=np.gradient(pts,axis=0);axis/=np.linalg.norm(axis,axis=1,keepdims=True)
 for i,(p,d,r) in enumerate(zip(pts,axis,radii)):
  u=np.cross(d,[1,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u)
  for j in range(k):
   a=2*np.pi*j/k;v0=np.cos(a);v1=np.sin(a);v0=np.sign(v0)*abs(v0)**(.65 if flat else 1);v1=np.sign(v1)*abs(v1)**(.65 if flat else 1);V.append(p+r*(v0*u*(.68 if flat else 1)+v1*v));UV.append([i/(len(pts)-1),j/k])
 for i in range(len(pts)-1):
  for j in range(k):a=i*k+j;b=i*k+(j+1)%k;F.extend([[a,b,b+k],[a,b+k,a+k]])
 for j in range(1,k-1):F.extend([[0,j+1,j],[(len(pts)-1)*k,(len(pts)-1)*k+j,(len(pts)-1)*k+j+1]])
 g=mesh(V,F);g.fix_normals();add(s,g,name,m,np.asarray(UV))
def flange(s,name,a,r=.024,material='mount black',h=.009):
 x,y,z=a;disk(s,name+' | flange',(x,y-h/2,z),r,h,material);return np.array([x,y-h,z])
def wooden_leg(s,name,top,footxz,m,flat=False):
 x,z=footxz;bottom=np.array([x,.011,z]);d=top-bottom;tt=np.linspace(0,1,17);pts=bottom+tt[:,None]*d;pts[:,0]+=np.sign(x)*(.009 if flat else 0)*np.sin(tt*np.pi);r=np.interp(tt,[0,.08,.72,1],[.012,.013,.018,.021 if flat else .017]);taper(s,name,pts,r,m,flat);foot(s,name+' | glide',x,z,.012)

meta=[]
for i,(profile,th,m,fr) in P.items():
 s=tm.Scene();anchor,g=shell(s,profile,th,m);A={}
 for sx in [-1,1]:
  for sz in [-1,1]:
   a=anchor(sx*(.121 if i==26 else .140 if i in (27,28) else .108 if i==29 else .161),sz*(.106 if i!=29 else .095));A[sx,sz]=a
 if i==27:
  for sx in [-1,1]:
   for sz in [-1,1]:
    p=A[sx,sz];base=flange(s,f'Fiber socket {sx} {sz}',p,.023,'mount black',.008);rod(s,'Threaded tenon',base,base-[0,.029,0],.009,'zinc');rod(s,'Oak mounting sleeve',base,base-[0,.026,0],.017,fr);wooden_leg(s,f'Solid oak leg {sx} {sz}',base-[0,.026,0],(sx*.210,sz*.211),fr)
    screw(s,'Recessed fixing',base+np.array([sx*.014,0,0]))
  for sz in [-1,1]:beam(s,f'Oak cross member {sz}',A[-1,sz]-[0,.035,0],A[1,sz]-[0,.035,0],.022,fr,True)
 elif i==28:
  for sx in [-1,1]:
   for sz in [-1,1]:
    p=A[sx,sz];base=flange(s,f'Integrated colored connector {sx} {sz}',p,.024,m,.007);end=base-[0,.035,0];taper(s,'Molded cup transition',[end,base-[0,.021,0],base],[.016,.020,.023],m);rod(s,'Concealed threaded pin',end,end-[0,.008,0],.009,'zinc');wooden_leg(s,f'Oak leg {sx} {sz}',end,(sx*.211,sz*.214),fr)
 elif i==29:
  center=anchor(0,0);base=flange(s,'Central stamped steel carrier',center,.096,'mount black',.011)
  for sx in [-1,1]:
   for sz in [-1,1]:
    p=A[sx,sz];q=flange(s,f'Shell fixing pad {sx} {sz}',p,.019,'mount black',.008);screw(s,'Carrier mounting screw',q);end=q-[0,.013,0];beam(s,'Radial support bracket',base,end,.022,'mount black',True);x=sx*.230;z=sz*.222;pts=[end,end+[sx*.018,-.015,sz*.015],[end[0]+(x-end[0])*.48,.25,end[2]+(z-end[2])*.48],[x,.011,z]];tube(s,f'Chromed bent leg {sx} {sz}',pts,.0075,fr,'monotone');foot(s,'Nylon glide',x,z,.009)
 else:
  for sx in [-1,1]:
   a,b=A[sx,-1],A[sx,1];a=flange(s,f'Rear saddle {sx}',a,.019,'mount black',.010);b=flange(s,f'Front saddle {sx}',b,.019,'mount black',.010);x=sx*.237;pts=[a,a+[sx*.024,-.011,-.016],[x,.375,-.17],[x,.055,-.215],[x,.014,-.194],[x,.014,-.155],[x,.014,.155],[x,.014,.194],[x,.055,.215],[x,.375,.17],b+[sx*.024,-.011,.016],b];tube(s,f'Continuous thin steel runner {sx}',pts,.0065,fr,'monotone')
   for z in [-.135,.135]:
    rounded(s,'Nylon runner glide',.022,.038,.011,(x,.0058,z),'rubber',.007)
   screw(s,'Rear saddle screw',a+np.array([0,0,.011]));screw(s,'Front saddle screw',b+np.array([0,0,-.011]))
  for sz in [-1,1]:beam(s,'Seat transverse brace',A[-1,sz]-[0,.016,0],A[1,sz]-[0,.016,0],.012,fr,True)
 s.apply_translation([0,-s.bounds[0,1],0]);n={26:'aac_shell',27:'fiber',28:'form',29:'series_seven',30:'catifa_sled'}[i];p=O/f'{i}_{n}.glb';p.write_bytes(s.export(file_type='glb'));r=tm.load(p,force='scene');meta.append(dict(file=p.name,triangles=sum(len(q.faces) for q in r.geometry.values()),parts=len(r.geometry),dimensions_m=np.round(r.extents,3).tolist(),min_y=round(float(r.bounds[0,1]),6),closed_shell=bool(g.is_watertight)));print(meta[-1],flush=True)
(O/'manifest_r4.json').write_text(json.dumps(meta,indent=2))
