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
 K=96;R=12;theta=np.linspace(0,2*np.pi,2049);u0=np.sign(np.cos(theta))*np.abs(np.cos(theta))**(2/exponent);v0=np.sign(np.sin(theta))*np.abs(np.sin(theta))**(2/exponent)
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

def base(s,w,d,sy,fr,kind,seatth,seat_y,z0=0,integrated_rear=False):
 # Structural underside with four dedicated pads; hidden under the padded seat.
 deck_y=seat_y-seatth*.5-.004
 if kind=='wood' and integrated_rear:
  for i,x in enumerate(np.linspace(-w*.27,w*.27,5)):rounded(s,f'Longitudinal elastic belt {i}',.041,d*.75,.003,(x,deck_y-.006,z0),'webbing',.005)
  for i,z in enumerate(np.linspace(-d*.26,d*.26,4)):
   half=np.interp(z,[-d*.335,d*.335],[w*.355,.258]);rounded(s,f'Cross woven elastic belt {i}',2*half+.010,.036,.003,(0,deck_y-.0025,z0+z),'webbing',.005)
 elif kind=='wood':
  rounded(s,'Contoured laminated seat board',w*.81,d*.80,.013,(0,deck_y+.004,z0),fr,.065)
  rounded(s,'Recessed dust cover',w*.77,d*.74,.002,(0,deck_y-.004,z0),'deck',.05)
 elif kind=='metalwide':rounded(s,'Molded structural seat shell',w*.77,d*.75,.011,(0,deck_y+.006,z0),'deck',.075)
 else:rounded(s,'Shaped structural polyurethane seat pan',w*.86,d*.82,.011,(0,deck_y+.004,z0),'deck',.062)
 a={}
 for sx in [-1,1]:
  for sz in [-1,1]:
   x=sx*(.258 if kind=='wood' and integrated_rear and sz==1 else w*.355);z=z0+sz*d*.335;top=np.array([x,deck_y-.012,z]);a[sx,sz]=top
   padmat=fr if kind=='wood' and not integrated_rear else 'black';rounded(s,f'Leg {sx} {sz} | load distribution plate',.024 if kind=='wood' and integrated_rear else .043 if kind=='wood' else .039,.026 if kind=='wood' and integrated_rear else .044,.006,(x,deck_y-.010,z),padmat,.009)
   fx=sx*(.267 if kind=='wood' and integrated_rear and sz==1 else w*.46 if kind!='metalwide' else w*.52);fz=z0+sz*d*.47
   r0,r1=(.011,.020) if kind=='wood' else (.007,.012) if kind=='metal' else (.008,.013)
   if not (integrated_rear and (sz==-1 or kind=='wood')):tapered(s,f'Leg {sx} {sz} | tapered {fr}',[fx,.009,fz],top,r0,r1,fr,.62 if kind=='wood' else 1)
   beam(s,f'Glide {sx} {sz}',[fx,0,fz],[fx,.011,fz],r0*2.08,'rubber')
   beam(s,f'Concealed leg tenon {sx} {sz}',top-[0,.005,0],top+[0,.015,0],.014 if kind=='wood' else .010,'plycore' if kind=='wood' else 'zinc')
   for off in ([-.008,.008] if kind=='wood' and integrated_rear else [-.012,.012]):fastener(s,f'Leg fixing {sx} {sz} {off}',x+off,deck_y-.014,z)
 if kind=='wood' and integrated_rear:
  for sz in [-1,1]:
   rhs(s,f'Steel hollow RHS 20x10 transverse {sz}',a[-1,sz]+[0,.005,0],a[1,sz]+[0,.005,0])
  for sx in [-1,1]:
   rhs(s,f'Steel hollow RHS 20x10 lateral {sx}',a[sx,-1]+[0,.005,.010],a[sx,1]+[0,.005,-.010])
  for sx,sz in a:
   q=a[sx,sz];rounded(s,f'Steel corner mounting tab {sx} {sz}',.025,.025,.004,q+[0,.009,0],'black',.004)
 elif kind=='wood':
  for sz in [-1,1]:
   q=(a[-1,sz]+a[1,sz])/2;rounded(s,f'Timber apron cross {sz}',abs(a[1,sz][0]-a[-1,sz][0])+.025,.031,.034,q+[0,.003,0],fr,.008)
  for sx in [-1,1]:
   q=(a[sx,-1]+a[sx,1])/2;rounded(s,f'Timber apron side {sx}',.028,abs(a[sx,1][2]-a[sx,-1][2])+.025,.032,q+[0,.003,0],fr,.007)
  for sx,sz in a:
   q=a[sx,sz];beam(s,f'Corner brace {sx} {sz}',q+[-sx*.049,0,0],q+[0,0,-sz*.049],.018,fr,True);fastener(s,f'Corner block screw {sx} {sz}',q[0]-sx*.019,q[1]-.012,q[2]-sz*.019)
 elif kind=='metalwide':
  rounded(s,'Central stamped steel carrier',.22,.19,.012,(0,deck_y-.012,z0),'black',.04)
  for sx in [-1,1]:
   aa=a[sx,-1];bb=a[sx,1];tube(s,f'Bent steel seat bridge {sx}',[aa,aa+[0,.005,.024],(aa+bb)/2+[0,.009,0],bb+[0,.005,-.024],bb],.007,fr,'monotone')
  for sz in [-1,1]:beam(s,f'Cross saddle rib {sz}',a[-1,sz],a[1,sz],.012,fr)
 else:
  for sx in [-1,1]:beam(s,f'Steel seat subframe side {sx}',a[sx,-1],a[sx,1],.017,fr,True)
  for sz in [-1,1]:beam(s,f'Steel seat subframe transverse {sz}',a[-1,sz],a[1,sz],.017,fr,True)
  for key,top in a.items():beam(s,f'Internal gusset {key}',top+[-key[0]*.036,0,0],top+[0,0,-key[1]*.036],.012,fr,True)
 return a

def oriented_fix(s,name,outer,inner):
 outer=np.array(outer);inner=np.array(inner);d=inner-outer;d/=np.linalg.norm(d)
 temp=tm.Scene();fastener(temp,name,0,0,0)
 transform=tm.geometry.align_vectors([0,1,0],d);transform[:3,3]=outer
 for k,g in temp.geometry.items():
  g=g.copy();g.apply_transform(transform);s.add_geometry(g,node_name=k,geom_name=k)
 beam(s,name+' | shank',outer+d*.001,inner,.004,'zinc')

def attach(s,a,fn,fr,th,wood=False,reach=.65,v=-.50):
 for sx in [-1,1]:
  start=a[sx,-1];target=np.array(fn(np.array(sx*reach),np.array(v)));mid=start*.42+target*.58
  if wood:
   beam(s,f'Timber back mortise block {sx}',start,start+[0,.035,-.005],.027,fr,True)
   tube(s,f'Hidden back bracket {sx}',[start+[0,.012,0],start+[0,.053,-.003],mid,target],.007,'black','monotone')
  else:
   tube(s,f'Internal steel back support {sx}',[start,start+[0,.038,-.007],mid,target],.008,fr,'monotone')
  beam(s,f'Internal back anchor {sx}',target-[0,.013,0],target+[0,.022,0],.014,'black',True)
  fastener(s,f'Back upright lower fixing {sx}',start[0],start[1]-.008,start[2])
 p=np.array([fn(np.array(u),np.array(v+.13)) for u in np.linspace(-reach,reach,15)])
 tube(s,'Internal curved back load distribution rail',p,.006,'black',False)

def beetle_base(s):
 for sx in [-1,1]:
  for sz in [-1,1]:
   x=sx*.272;z=.02+sz*.230; top=np.array([sx*.167,.397,.02+sz*.145]);p=np.array([x,.009,z]);mid=top+[sx*.012,-.020,sz*.019]
   pts=np.array([p,p*.65+mid*.35,p*.25+mid*.75,mid,top,top+[-sx*.027,0,0]])
   t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];tt=np.linspace(0,t[-1],52);q=PchipInterpolator(t,pts,axis=0)(tt);tang=np.gradient(q,axis=0);tang/=np.linalg.norm(tang,axis=1,keepdims=True);V=[];UV=[];F=[];K=24
   for j,(c,dv) in enumerate(zip(q,tang)):
    u=np.cross(dv,[0,0,1.]);u/=np.linalg.norm(u);v=np.cross(dv,u);r=np.interp(tt[j]/t[-1],[0,.75,1],[.007,.010,.010]);
    for k in range(K):
     angle=2*np.pi*k/K;V.append(c+r*(np.cos(angle)*u+np.sin(angle)*v));UV.append([tt[j]/t[-1],k/K])
   for j in range(len(q)-1):
    for k in range(K):aa=j*K+k;bb=j*K+(k+1)%K;F.extend([[aa,bb,bb+K],[aa,bb+K,aa+K]])
   for k in range(1,K-1):F.extend([[0,k+1,k],[(len(q)-1)*K,(len(q)-1)*K+k,(len(q)-1)*K+k+1]])
   g=mesh(V,F);g.fix_normals();add(s,g,f'Continuous tapered bent steel leg {sx} {sz}','black',np.array(UV))
   beam(s,f'Floor glide {sx} {sz}',[x,0,z],[x,.010,z],.016,'rubber')
  tube(s,f'Longitudinal carrier {sx}',[[sx*.140,.397,-.125],[sx*.124,.400,-.090],[sx*.124,.400,.13],[sx*.140,.397,.165]],.008,'black','monotone')
 for sz in [-1,1]:
  z=.02+sz*.103;rounded(s,f'Flat transverse mounting rail {sz}',.274,.027,.005,(0,.403,z),'black',.004)
  for sx in [-1,1]:
   x=sx*.108;beam(s,f'Threaded insert in shell {sx} {sz}',[x,.407,z],[x,.424,z],.012,'zinc');fastener(s,f'Base mounting screw {sx} {sz}',x,.4005,z)
 rounded(s,'Rigid shell | seat underside',.399,.377,.010,(0,.411,.020),'moss',.080,.003)
 # Two concealed seat-to-back tongues, following the rear shell contour.
 for sx in [-1,1]:
  x=sx*.095
  tube(s,f'Concealed seat-back support {sx}',[[x,.411,-.105],[x,.425,-.151],[x,.455,-.164],[x,.493,-.174],[x,.531,-.188]],.007,'black','monotone')
  rounded(s,f'Embedded back anchoring tab {sx}',.033,.013,.055,(x,.535,-.191),'black',.005)



scenes=[]
# Sophie: generous enclosing low arms, open timber undercarriage.
s=tm.Scene();seat(s,.520,.485,.449,.080,'linen','ivorywelt',3.4,.015);a=base(s,.52,.485,.45,'walnut','wood',.080,.449,.015);g,f=back(s,.565,.338,.646,-.236,.272,.059,'linen','ivorywelt',.19,4.0,-.055,.132,1.40);attach(s,a,f,'walnut',.059,True,.61,-.58);scenes.append(('16_sophie',s))
# Beetle: rounded carapace, slim conical metal base; separate upholstered shells.
s=tm.Scene();seat(s,.522,.495,.443,.052,'moss','mosswelt',2.55,.02);beetle_base(s);g,f=back(s,.490,.420,.655,-.238,.080,.054,'moss','mosswelt',.30,2.7,-.15,.016);scenes.append(('17_beetle',s))
# Feel Good: low, horizontal leather wing, slim satin aluminum leg structure.
s=tm.Scene();seat(s,.505,.465,.445,.069,'taupe','taupewelt',3.9,.015);a=base(s,.505,.465,.445,'alum','metal',.069,.445,.015);g,f=back(s,.529,.282,.650,-.231,.250,.049,'taupe','taupewelt',.19,3.8,.018,.080,1.30);attach(s,a,f,'alum',.049,False,.70,-.64);scenes.append(('18_feel_good',s))
# Holly: continuous rear steel tubes, no secondary sticks through seat.
s=tm.Scene();seat(s,.474,.450,.444,.064,'velvet','greenwelt',3.0,.018);a=base(s,.474,.450,.444,'gold','metal',.064,.444,.018,True);g,f=back(s,.520,.292,.697,-.230,.165,.068,'velvet','greenwelt',.18,3.3,-.03,.057,1.06)
for sx in [-1,1]:
 start=a[sx,-1];fx=sx*.474*.46;fz=.018-.450*.47
 low=np.array(f(np.array(sx*.70),np.array(-.66)));high=np.array(f(np.array(sx*.67),np.array(-.15)))
 low[2]-=.021;high[2]-=.024
 joint=np.array([sx*.19,start[1],-.175]);pts=[[fx,.009,fz],[sx*.198,.22,-.189],joint,[sx*.183,.53,-.17],low,high]
 beam(s,f'Rear seat welded bracket {sx}',start,joint,.018,'gold');tube(s,f'Continuous rear bent tube {sx}',pts,.009,'gold','monotone');fastener(s,f'Rear tube flange fixing {sx}',start[0],start[1]-.008,start[2])
 for k,q in enumerate([low,high]):
  inside=q+[-sx*.016,0,.009];beam(s,f'Back internal threaded block {sx} {k}',q,inside,.013,'black',True);oriented_fix(s,f'Back lateral socket screw {sx} {k}',q+[sx*.008,0,0],q+[-sx*.010,0,0])
scenes.append(('19_holly',s))
# Hera: sculpted uninterrupted rear ash legs and curved thin plywood band, joints on exterior.
s=tm.Scene();seat(s,.477,.444,.441,.067,'oat','oatwelt',3.1,.020);a=base(s,.477,.444,.441,'ash','wood',.067,.441,.020,True);g,f=back(s,.555,.154,.666,-.240,.342,.006,'ash',None,.12,4.5,-.025,.080,1.46)
for sx in [-1,1]:
 start=a[sx,-1];u=sx*.71;v0=-.90;target=np.array(f(np.array(u),np.array(v0)));du=f(np.array(u+.001),np.array(v0))-f(np.array(u-.001),np.array(v0));dv=f(np.array(u),np.array(v0+.001))-f(np.array(u),np.array(v0-.001));normal=np.cross(du,dv);normal/=np.linalg.norm(normal);target-=normal*.003
 joint=np.array([sx*.205,start[1],-.17]);pts=np.array([[sx*.477*.46,.009,.020-.444*.47],[sx*.208,.21,-.19],joint,[sx*.222,.49,-.14],[target[0],target[1]-.025,target[2]-.012],target]);beam(s,f'Steel rear seat mounting lug {sx}',start,joint,.016,'black',True);
 # continuous curved solid wood sweep; separate tenon, no exposed front fasteners
 tt=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; t=np.linspace(0,tt[-1],45);q=PchipInterpolator(tt,pts,axis=0)(t);d=np.gradient(q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);V=[];F=[];UV=[];K=32
 for i,(p,dv) in enumerate(zip(q,d)):
  u=np.array([1.,0,0]);u-=dv*np.dot(u,dv);u/=np.linalg.norm(u);v=np.cross(dv,u);r=np.interp(t[i]/tt[-1],[0,.5,.75,1],[.011,.019,.015,.0065])
  for k in range(K):
   ang=k*2*np.pi/K;co=np.cos(ang);si=np.sin(ang);V.append(p+r*(np.sign(co)*abs(co)**.63*u+np.sign(si)*abs(si)**.63*v));UV.append([t[i]/tt[-1],k/K])
 for i in range(len(q)-1):
  for k in range(K):aa=i*K+k;bb=i*K+(k+1)%K;F.extend([[aa,bb,bb+K],[aa,bb+K,aa+K]])
 for k in range(1,K-1):F.extend([[0,k+1,k],[(len(q)-1)*K,(len(q)-1)*K+k,(len(q)-1)*K+k+1]])
 rr=mesh(V,F);rr.fix_normals();add(s,rr,f'Continuous sculpted ash rear leg {sx}','ash',np.array(UV));fastener(s,f'Concealed timber connector {sx}',start[0],start[1]-.008,start[2])
for sx in [-1,1]:
 start=a[sx,1];target=np.array(f(np.array(sx*.94),np.array(-.55)));q=target.copy();q[1]-=.007
 tapered(s,f'Continuous solid ash front leg and arm support {sx}',[sx*.267,.009,.020+.444*.47],q,.012,.011,'ash',.70)
 beam(s,f'Concealed arm tip tenon {sx}',q,target,.010,'ash');beam(s,f'Steel front seat attachment tab {sx}',start, np.array([sx*.260,start[1],start[2]]),.016,'black',True)
scenes.append(('20_hera',s))
meta=[]
for name,s in scenes:
 s.apply_translation([0,-s.bounds[0,1],0]);
 p=O/(name+'.glb');p.write_bytes(s.export(file_type='glb'));r=tm.load(p,force='scene');info=dict(file=p.name,dimensions_mm=np.round(r.extents*1000,1).tolist(),parts=len(r.geometry),triangles=sum(len(g.faces) for g in r.geometry.values()),watertight=sum(g.is_watertight for g in r.geometry.values()),floor_y=float(r.bounds[0,1]));meta.append(info);print(info,flush=True)
(O/'manifest.json').write_text(json.dumps(meta,indent=2))
