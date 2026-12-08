from pathlib import Path
import numpy as np, trimesh as tm, json, math
O=Path(__file__).parent
exec((O/'helpers.py').read_text().split('scenes=[]')[0])
M.update({'natural':mat('Wood | light oiled oak',(188,154,109),0,.46,'wood'),'smoked':mat('Wood | smoked oak',(110,79,53),0,.46,'wood'),'beech':mat('Wood | warm beech',(172,134,91),0,.48,'wood'),'cord':mat('Seat | natural paper cord',(178,155,111),0,.86,'powder'),'cane':mat('Seat | natural rattan cane',(190,162,112),0,.67,'powder'),'linen':mat('Seat | flax webbing',(185,170,141),0,.86,'powder'),'felt':mat('Feet | dark felt',(51,47,43),0,.92),'zinc':mat('Hardware | zinc steel',(150,148,142),.75,.4)})
def sweep(s,name,pts,rx,rz,m,n=42,k=24,shape=1,hollow=False):
 p=np.array(pts,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];n=max(n,48);k=max(k,32);tt=np.linspace(0,t[-1],n);q=PchipInterpolator(t,p,axis=0)(tt);
 from scipy.ndimage import gaussian_filter1d
 sm=gaussian_filter1d(q,1.05,axis=0,mode="nearest"); blend=np.sin(np.linspace(0,np.pi,n))[:,None]**.45;q=q*(1-blend)+sm*blend;d=np.gradient(q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True)
 rx=np.interp(tt,t,np.broadcast_to(rx,(len(p),)));rz=np.interp(tt,t,np.broadcast_to(rz,(len(p),)));v=[];uv=[];f=[];last=None
 for inner in range(2 if hollow else 1):
  last=None
  for i,(c,a) in enumerate(zip(q,d)):
   ref=np.array([1.,0,0]) if last is None else last;u=ref-a*np.dot(ref,a)
   if np.linalg.norm(u)<1e-6:u=np.cross(a,[0,1,0])
   u/=np.linalg.norm(u);last=u;b=np.cross(a,u)
   for j in range(k):
    th=2*np.pi*j/k;co=np.cos(th);si=np.sin(th);v.append(c+(rx[i]-inner*.0014)*np.sign(co)*abs(co)**shape*u+(rz[i]-inner*.0014)*np.sign(si)*abs(si)**shape*b);uv.append([tt[i]/t[-1],j/k])
  for i in range(n-1):
   for j in range(k):a=inner*n*k+i*k+j;b=inner*n*k+i*k+(j+1)%k;f.extend([[a,b,b+k],[a,b+k,a+k]])
 if hollow:
  for i in [0,n-1]:
   for j in range(k):a=i*k+j;b=i*k+(j+1)%k;f.extend([[a,b,b+n*k],[a,b+n*k,a+n*k]])
 else:
  for j in range(1,k-1):f.extend([[0,j+1,j],[(n-1)*k,(n-1)*k+j,(n-1)*k+j+1]])
 g=mesh(v,f);g.fix_normals();return add(s,g,name,m,np.array(uv))
def leg(s,name,x,z,tx,tz,top,m,rt=.022,rb=.012,shape=1):
 sweep(s,name,[[x,.005,z],[x*.98,.08,z*.98],[(x+tx)/2,top*.53,(z+tz)/2],[tx,top,tz]],[rb,rb+.001,(rb+rt)/2,rt],[rb,rb+.001,(rb+rt)/2,rt],m,30,24,shape)
 beam(s,name+' | felt glide',[x,0,z],[x,.005,z],rb*1.9,'felt')
def rail(s,name,a,b,m,w=.032,h=.037):
 a=np.array(a);b=np.array(b);d=b-a;L=np.linalg.norm(d);d/=L;up=np.array([0.,1.,0.]);up-=d*np.dot(up,d);up/=np.linalg.norm(up);side=np.cross(d,up)
 k=32;theta=np.arange(k)*2*np.pi/k;cs=np.cos(theta);sn=np.sin(theta);ring=np.c_[w/2*np.sign(cs)*abs(cs)**.42,h/2*np.sign(sn)*abs(sn)**.42];V=[];UV=[];F=[]
 rings=[(0,.91),(.004,.956),(.012,.988),(.026,1),(.974,1),(.988,.988),(.996,.956),(1,.91)]
 for t,scale in rings:
  V.extend([a+(b-a)*t+scale*(x*side+y*up) for x,y in ring]);UV.extend([[t,j/k] for j in range(k)])
 for i in range(len(rings)-1):
  for j in range(k):q=i*k+j;r=i*k+(j+1)%k;F.extend([[q,r,r+k],[q,r+k,q+k]])
 q=(len(rings)-1)*k
 for j in range(1,k-1):F.extend([[0,j+1,j],[q,q+j,q+j+1]])
 g=mesh(V,F);g.fix_normals();return add(s,g,name,m,np.array(UV))
def join(s,name,p,m,r=.006,axis=[0,1,0]):
 p=np.array(p);a=np.array(axis);beam(s,name,p-a*.010,p+a*.010,2*r,m)
def panel(s,name,fn,th,m,nu=51,nv=39):
 u=np.linspace(-1,1,nu);v=np.linspace(-1,1,nv);U,V=np.meshgrid(u,v,indexing='ij');a=U.copy();b=V.copy();a*=1-.09*np.maximum(0,(np.abs(V)-.78)/.22)**2;b*=1-.09*np.maximum(0,(np.abs(U)-.78)/.22)**2
 P=fn(a,b);du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);N=np.cross(du,dv);N/=np.linalg.norm(N,axis=-1,keepdims=True);L=nu*nv;verts=np.concatenate([(P+N*th/2).reshape(-1,3),(P-N*th/2).reshape(-1,3)]);uv=np.tile(np.c_[((U+1)/2).ravel(),((V+1)/2).ravel()],(2,1));F=[]
 for off in [0,L]:
  for i in range(nu-1):
   for j in range(nv-1):q=off+i*nv+j;F.extend([[q,q+nv,q+nv+1],[q,q+nv+1,q+1]])
 B=list(range(nv))+[i*nv+nv-1 for i in range(1,nu)]+[(nu-1)*nv+j for j in range(nv-2,-1,-1)]+[i*nv for i in range(nu-2,0,-1)]
 base=P.reshape(-1,3)[B];norm=N.reshape(-1,3)[B];tan=np.roll(base,-1,axis=0)-np.roll(base,1,axis=0);tan/=np.linalg.norm(tan,axis=1,keepdims=True)
 out=np.cross(tan,norm);out/=np.linalg.norm(out,axis=1,keepdims=True)
 if np.sum(out*(base-P[nu//2,nv//2]),axis=1).mean()<0:out=-out
 verts=list(verts);uv=list(uv);prev=B;radius=min(.002,th*.30)
 for theta in np.linspace(0,np.pi,11)[1:]:
  if theta>np.pi-1e-6:cur=[q+L for q in B]
  else:
   cur=list(range(len(verts),len(verts)+len(B)));verts.extend(base+norm*(th/2*np.cos(theta))+out*(radius*np.sin(theta)));uv.extend([uv[q] for q in B])
  for i in range(len(B)):
   j=(i+1)%len(B);F.extend([[prev[i],prev[j],cur[j]],[prev[i],cur[j],cur[i]]])
  prev=cur
 g=mesh(verts,F);g.fix_normals();return add(s,g,name,m,np.array(uv))

def seatpanel(s,w,d,y,m):return panel(s,'Seat | molded veneer',lambda u,v:np.stack([w/2*u*(1+.035*v),y+.012*u*u+.008*v*v+.010*v,d/2*v],-1),.012,m)
def backpanel(s,w,h,y,z,m):return panel(s,'Back | curved veneer',lambda u,v:np.stack([w/2*u*(1+.035*v),y+h/2*v,z+.043*u*u-.015*v],-1),.012,m)
def frame(s,w,d,y,m,rt=.021,back_top=None,style=1,stretcher=False):
 for sx in [-1,1]:
  x=sx*w/2;fx=sx*(w/2+.025);fz=d/2+.022
  leg(s,f'Front turned leg {sx}',fx,fz,x,d/2,y,m,rt,.012,style)
  if back_top:
   bx,by,bz=back_top;sweep(s,f'Continuous rear leg and back upright {sx}',[[fx,.005,-fz],[sx*(w/2+.015),.20,-d/2-.012],[x,y,-d/2],[sx*bx,by,bz]],[.013,.018,rt,.018],[.013,.018,rt,.019],m,42,24,style);beam(s,f'Rear glide {sx}',[fx,0,-fz],[fx,.005,-fz],.024,'felt')
  else:leg(s,f'Rear turned leg {sx}',fx,-fz,x,-d/2,y,m,rt,.012,style)
  rail(s,f'Side apron {sx}',[x,y-.018,-d/2],[x,y-.018,d/2],m,.027,.039)
  if stretcher:beam(s,f'Side stretcher {sx}',[sx*(w/2+.014),.19,-d/2-.012],[sx*(w/2+.014),.19,d/2+.012],.020,m)
 for sz in [-1,1]:rail(s,f'Cross apron {sz}',[-w/2,y-.018,sz*d/2],[w/2,y-.018,sz*d/2],m,.029,.039)
 for sx in [-1,1]:
  for sz in [-1,1]:
   p=np.array([sx*w/2,y-.017,sz*d/2]);join(s,f'Concealed dowel {sx} {sz}',p+[-sx*.017,0,0],m,.005,[1,0,0]);join(s,f'Concealed dowel transverse {sx} {sz}',p+[0,0,-sz*.016],m,.005,[0,0,1])
 if stretcher:beam(s,'Front stretcher',[-w/2,.22,d/2],[w/2,.22,d/2],.021,m)
def ribbons(s,name,paths,m,width,th,vertical=False):
 parts=[]
 K=12 if m=='cord' else 8 if m=='linen' else 4
 for p in paths:
  p=np.array(p);V=[];F=[];axis=np.gradient(p,axis=0);axis/=np.linalg.norm(axis,axis=1,keepdims=True);n=np.array([0,0,1.] if vertical else [0,1.,0]);
  for c,d in zip(p,axis):
   b=np.cross(d,n); b=np.cross(d,[1.,0,0]) if np.linalg.norm(b)<1e-8 else b; b/=np.linalg.norm(b);a=np.cross(b,d)
   if K>4:
    power=1 if m=='cord' else .43
    for t in np.arange(K)*2*np.pi/K:
     co,si=np.cos(t),np.sin(t);V.append(c+b*width/2*np.sign(co)*abs(co)**power+a*th/2*np.sign(si)*abs(si)**power)
   else:V.extend([c+b*width/2+a*th/2,c-b*width/2+a*th/2,c-b*width/2-a*th/2,c+b*width/2-a*th/2])
  for j in range(len(p)-1):
   for k in range(K):aa=j*K+k;bb=j*K+(k+1)%K;F.extend([[aa,bb,bb+K],[aa,bb+K,aa+K]])
  for j in range(1,K-1):F.extend([[0,j+1,j],[len(V)-K,len(V)-K+j,len(V)-K+j+1]])
  g=mesh(V,F);g.fix_normals();parts.append(g)
 add(s,tm.util.concatenate(parts),name,m)
def weave(s,w,d,y,z,m,nx,nz,width,th,vertical=False):
 paths=[];xs=np.linspace(-w/2,w/2,nx);zs=np.linspace(-d/2,d/2,nz);tt=np.linspace(-d/2,d/2,(nz-1)*3+1);uu=np.linspace(-w/2,w/2,(nx-1)*3+1)
 def p(x,v,off):return [x,y+v,z+.024*(x/(w/2))**2+off] if vertical else [x,y-.007*(1-(x/(w/2))**2)*(1-(v/(d/2))**2)+off,z+v]
 for i,x in enumerate(xs):paths.append([p(x,v,th*.62*np.cos(np.pi*(j/3+i))) for j,v in enumerate(tt)])
 for j,v in enumerate(zs):paths.append([p(x,v,-th*.62*np.cos(np.pi*(i/3+j))) for i,x in enumerate(uu)])
 ribbons(s,'Back woven strands' if vertical else 'Seat woven strands',paths,m,width,th,vertical)
def cane_weave(s,w,d,y,z,vertical=False):
 # Four families of woven strips, paired orthogonal strands plus diagonal interlaces.
 from shapely.geometry import LineString,box
 pitch=.018 if not vertical else .017; hw=w/2; hd=d/2;rect=box(-hw,-hd,hw,hd)
 for index,angle in enumerate([0,np.pi/2,np.pi/4,-np.pi/4]):
  a=np.array([np.cos(angle),np.sin(angle)]);b=np.array([-a[1],a[0]]);paths=[];maxoff=abs(b[0])*hw+abs(b[1])*hd
  offsets=np.arange(-maxoff,maxoff+pitch,pitch)
  for j,off in enumerate(offsets):
   for delta in ([-.0021,.0021] if index<2 else [0.]):
    p0=b*(off+delta)-a*2;p1=b*(off+delta)+a*2;l=rect.intersection(LineString([p0,p1]));
    if l.geom_type!='LineString' or l.length<.008:continue
    v0,v1=np.array(l.coords[0]),np.array(l.coords[-1]);t=np.linspace(0,1,max(4,int(l.length/.005)));path=[]
    for q in t:
     x,v=v0*(1-q)+v1*q;lift=.0010*np.cos(2*np.pi*(q*l.length/pitch+j*.5))+(.001 if index>=2 else -.0006)
     if vertical:path.append([x,y+v,z+.024*(x/hw)**2+lift])
     else:path.append([x,y-.006*(1-(x/hw)**2)*(1-(v/hd)**2)+lift,z+v])
    paths.append(path)
  if paths:ribbons(s,('Back' if vertical else 'Seat')+f' | cane weave family {index+1}',paths,'cane',.0028 if index<2 else .0033,.0013,vertical)
def webbing(s,w,d,y):
 # Each strip spans the seat and wraps over the rounded apron on both ends.
 for axis,span,cross in [(0,w,d),(1,d,w)]:
  n=12;paths=[]
  for j,c in enumerate(np.linspace(-cross/2+.016,cross/2-.016,n)):
   p=[];h=span/2
   for t,yy in [(-h+.015,y-.042),(-h-.009,y-.042),(-h-.018,y-.028),(-h-.018,y-.009),(-h-.010,y+.001)]:p.append((t,yy))
   for k,t in enumerate(np.linspace(-h,h,73)):p.append((t,y-.006*(1-(t/h)**2)+.0018*np.cos(np.pi*(k/6+j+axis))))
   for t,yy in [(h+.010,y+.001),(h+.018,y-.009),(h+.018,y-.028),(h+.009,y-.042),(h-.015,y-.042)]:p.append((t,yy))
   q=np.array(p);ar=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];q=PchipInterpolator(ar,q,axis=0)(np.linspace(0,ar[-1],145));paths.append([[t,yy,c] if axis==0 else [c,yy,t] for t,yy in q])
  ribbons(s,f'Seat | continuous linen strips direction {axis}',paths,'linen',.028,.0024)
def cord(s,w,d,y):
 paths=[];n=47
 for k in range(n):
  r=1-(k+.5)/n;X=w/2*r;Z=d/2*r;h=y-.013*(1-r*r)
  for a,b in [((-X,-Z),(X,-Z)),((X,-Z),(X,Z)),((X,Z),(-X,Z)),((-X,Z),(-X,-Z))]:paths.append([[a[0]*(1-t)+b[0]*t,h-.0015*np.sin(np.pi*t),a[1]*(1-t)+b[1]*t] for t in np.linspace(0,1,13)])
 ribbons(s,'Seat | four-field paper cord weave',paths,'cord',min(w,d)/(2*n)*.98,.0039)
 for sz in [-1,1]:
  paths=[[[x,y+.002,sz*(d/2-.008)],[x,y+.001,sz*(d/2+.010)],[x,y-.009,sz*(d/2+.017)],[x,y-.023,sz*(d/2+.010)],[x,y-.027,sz*(d/2-.006)]] for x in np.linspace(-w/2+.008,w/2-.008,70)]
  ribbons(s,f'Cord front-rear rail wraps {sz}',paths,'cord',.0048,.003)
 for sx in [-1,1]:
  paths=[[[sx*(w/2-.008),y+.002,z],[sx*(w/2+.010),y+.001,z],[sx*(w/2+.017),y-.009,z],[sx*(w/2+.010),y-.023,z],[sx*(w/2-.006),y-.027,z]] for z in np.linspace(-d/2+.008,d/2-.008,64)]
  ribbons(s,f'Cord side rail wraps {sx}',paths,'cord',.0048,.003)
def y_splat(s,m):
 from skimage.measure import marching_cubes
 from scipy.ndimage import gaussian_filter
 spacing=.002;lo=np.array([-.150,.390,-.263]);hi=np.array([.150,.780,-.175]);xx,yy,zz=np.meshgrid(*[np.arange(a,b+spacing,spacing) for a,b in zip(lo,hi)],indexing='ij',sparse=True)
 fld=np.full((xx.shape[0],yy.shape[1],zz.shape[2]),10.,dtype=np.float32)
 branches=[([0,0,0],[.419,.49,.603],[-.198,-.221,-.244],[.018,.018,.021]),([0.,-.032,-.073,-.118],[.592,.629,.675,.744],[-.243,-.241,-.227,-.211],[.020,.018,.020,.017]),([0.,.032,.073,.118],[.592,.629,.675,.744],[-.243,-.241,-.227,-.211],[.020,.018,.020,.017])]
 for bx,by,bz,br in branches:
  pp=np.c_[bx,by,bz];t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pp,axis=0),axis=1))];ts=np.linspace(0,t[-1],20);q=PchipInterpolator(t,pp,axis=0)(ts);rad=np.interp(ts,t,br);part=np.full_like(fld,10.)
  for i in range(len(q)-1):
   a,b=q[i:i+2];dx,dy,dz=b-a;u=np.clip(((xx-a[0])*dx+(yy-a[1])*dy)/(dx*dx+dy*dy),0,1);r=rad[i]+(rad[i+1]-rad[i])*u
   v=(np.sqrt(((xx-a[0]-u*dx)**2+(yy-a[1]-u*dy)**2)/(r*r)+((zz-a[2]-u*dz)/.0095)**2)-1)*.0095
   part=np.minimum(part,v)
  k=.0035;h=np.maximum(k-np.abs(fld-part),0)/k;fld=np.minimum(fld,part)-h*h*k*.25
 fld=gaussian_filter(fld,.72);v,f,_,_=marching_cubes(fld,0,spacing=(spacing,)*3);g=mesh(v+lo,f);g.fix_normals();tm.smoothing.filter_taubin(g,lamb=.45,nu=.48,iterations=5);uv=np.c_[(g.vertices[:,1]-.40)/.38,(g.vertices[:,0]+.15)/.30];add(s,g,'Continuous sculpted Y back splat',m,uv)
scenes=[]
s=tm.Scene();m='natural';frame(s,.445,.397,.443,m,.019,(.230,.728,-.120),1,True);cord(s,.425,.377,.453)
a=np.linspace(-1.45,1.45,17);pts=np.c_[.265*np.sin(a),.748-.025*(np.abs(a)/1.45)**2,-.235+.225*(1-np.cos(a))];sweep(s,'Steam-bent continuous horseshoe top rail',pts,.022,.020,m,72,28,.8)
y_splat(s,m)
join(s,'Y splat concealed lower tenon',[0,.429,-.198],m,.010,[0,1,0])
for sx in [-1,1]:
 join(s,f'Top rail concealed upright tenon {sx}',[sx*.230,.728,-.120],m,.008,[0,1,0])
scenes.append(('21_wishbone',s))
s=tm.Scene();m='smoked';frame(s,.431,.402,.451,m,.022,None,1,False);seatpanel(s,.480,.450,.451,m)
a=np.linspace(-1.60,1.60,21);pts=np.c_[.276*np.sin(a),.767-.041*(abs(a)/1.6)**2,-.241+.242*(1-np.cos(a))];sweep(s,'Turned bent top rail',pts,.021,.018,m,72,28,.7)
panel(s,'Center form-pressed back splat',lambda u,v:np.stack([u*(.052+.017*(v+1)/2),.598+.160*v,-.202-.040*(v+1)/2+.008*u*u],-1),.013,m)
for sx in [-1,1]:
 panel(s,f'Form-pressed side wing {sx}',lambda u,v:np.stack([sx*(.183+.061*(v+1)/2)+u*(.037+.007*v),.596+.147*v,-.177+.072*(v+1)/2+.024*u*sx],-1),.012,m)
 for x in [sx*.047,sx*.177]:join(s,'Rear veneer concealed dowel',[x,.432,-.201 if abs(x)<.1 else -.177],m,.005,[0,1,0])
for sx in [-1,1]:
 for sz in [-1,1]:rounded(s,'Concealed seat mounting block',.040,.041,.018,(sx*.184,.440,sz*.17),m,.008)
for sx in [-1,1]:
 join(s,'Concealed wing-to-top tenon',[sx*.244,.741,-.105],m,.008,[0,1,0])
 join(s,'Concealed wing-to-seat tenon',[sx*.183,.446,-.177],m,.006,[0,1,0])
 for sz in [-1,1]:join(s,'Underside seat screw',[sx*.184,.431,sz*.17],'zinc',.004,[0,1,0])
scenes.append(('22_in_between',s))
s=tm.Scene();m='beech';frame(s,.360,.416,.456,m,.025,(.172,.777,-.245),.60,False);cane_weave(s,.360,.416,.456,0)
for yy in [.600,.770]:sweep(s,'Bent back cross rail',[[x,yy,-.245+.025*(x/.175)**2] for x in np.linspace(-.175,.175,11)],.014,.016,m,42,24,.65)
cane_weave(s,.342,.166,.684,-.245,True)
for sx in [-1,1]:
 sweep(s,'Back cane edge spline',[[sx*.171,.601,-.220],[sx*.171,.685,-.220],[sx*.171,.767,-.220]],.006,.0045,m,32,24,.85)
 for yy in [.600,.770]:join(s,'Back cross rail concealed tenon',[sx*.171,yy,-.220],m,.006,[1,0,0])
for sz in [-1,1]:sweep(s,'Seat cane edge spline',[[-.180,.457,sz*.208],[0,.457,sz*.208],[.180,.457,sz*.208]],.006,.0045,m,36,24,.85)
for sx in [-1,1]:sweep(s,'Seat cane edge spline',[[sx*.180,.457,-.208],[sx*.180,.457,0],[sx*.180,.457,.208]],.006,.0045,m,36,24,.85)
scenes.append(('23_cane_dining',s))
s=tm.Scene();m='natural';frame(s,.402,.399,.468,m,.019,(.193,.794,-.239),.52,False);webbing(s,.402,.399,.473);backpanel(s,.420,.117,.748,-.237,m)
for sx in [-1,1]:
 join(s,f'Back concealed dowel {sx}',[sx*.188,.748,-.218],m,.006,[0,0,1])
 join(s,f'Back second concealed dowel {sx}',[sx*.188,.766,-.221],m,.005,[0,0,1])
scenes.append(('24_betty',s))
s=tm.Scene();m='black';seatpanel(s,.425,.415,.452,'natural');backpanel(s,.397,.190,.713,-.224,'natural')
for sx in [-1,1]:
 x=sx*.181;leg(s,f'Front steel tubular leg {sx}',sx*.193,.207,x,.170,.437,m,.011,.011,1)
 sweep(s,f'Folded hollow rear steel section {sx}',[[sx*.197,.005,-.255],[sx*.191,.22,-.218],[x,.425,-.202],[x,.49,-.245],[x,.58,-.252],[x,.784,-.246]],[.011,.017,.023,.019,.013,.009],[.014,.035,.048,.033,.021,.010],m,45,24,.62,True)
 beam(s,'Rear glide',[sx*.197,0,-.255],[sx*.197,.005,-.255],.024,'felt');rail(s,'Seat side support',[x,.439,-.174],[x,.439,.170],m,.023,.023)
 for y in [.670,.755]:
  u=x/(.397/2);v=(y-.713)/(.190/2);surface=-.224+.043*u*u-.015*v;rear=surface-.006
  rounded(s,'Rear steel back mounting saddle',.022,abs(rear+.248)+.004,.022,(x,y,(rear-.248)/2),'black',.004)
  beam(s,'Concealed back fixing shank',[x,y,-.251],[x,y,surface-.001],.007,'zinc')
  beam(s,'Rear fixing head',[x,y,-.255],[x,y,-.251],.009,'zinc')
for z in [-.174,.170]:rail(s,'Steel transverse support',[-.181,.440,z],[.181,.440,z],m,.022,.022)
for sx in [-1,1]:
 for z in [-.14,.14]:join(s,'Seat fixing screw',[sx*.14,.429,z],'zinc',.004)
for sx in [-1,1]:
 for sz in [-1,1]:rounded(s,'Welded seat support tab',.037,.033,.018,(sx*.181,.450,sz*.167),'black',.006)
scenes.append(('25_standard',s))
meta=[]
for n,s in scenes:
 s.apply_translation([0,-s.bounds[0,1],0]);p=O/(n+'.glb');p.write_bytes(s.export(file_type='glb'));r=tm.load(p,force='scene');info=dict(file=p.name,dimensions_mm=np.round(r.extents*1000,1).tolist(),parts=len(r.geometry),triangles=sum(len(g.faces) for g in r.geometry.values()),watertight=sum(g.is_watertight for g in r.geometry.values()),floor_y=float(r.bounds[0,1]));meta.append(info);print(info,flush=True)
(O/'manifest.json').write_text(json.dumps(meta,indent=2))
