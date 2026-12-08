from pathlib import Path
import numpy as np
import trimesh
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.interpolate import PchipInterpolator
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
OUT=Path(__file__).parent
rng=np.random.default_rng(42)
N=512
y,x=np.mgrid[0:N,0:N]
h=np.zeros((N,N),np.float32)
for i in range(2200):
    cx,cy=rng.integers(0,N,2); a=rng.uniform(1.7,4.2); b=rng.uniform(1.5,3.8); ang=rng.uniform(0,np.pi)
    q=np.arange(-7,8); yy,xx=np.meshgrid(q,q,indexing='ij'); xxr=xx*np.cos(ang)+yy*np.sin(ang); yyr=-xx*np.sin(ang)+yy*np.cos(ang)
    rad=np.sqrt((xxr/a)**2+(yyr/b)**2)
    loop=np.exp(-((rad-1)/.32)**2)*rng.uniform(.5,1.0)
    yi=(cy+q)%N; xi=(cx+q)%N
    h[np.ix_(yi,xi)]=np.maximum(h[np.ix_(yi,xi)],loop)
h=gaussian_filter(h,.42,mode='wrap'); h+=rng.normal(0,.035,h.shape)
base=np.array([225,216,199]); fabric=np.clip(base[None,None,:]+(h-.38)[...,None]*24,0,255).astype('uint8')
def normal_map(h,strength):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength
    vec=np.stack([-dx,-dy,np.ones_like(h)],-1); vec/=np.linalg.norm(vec,axis=-1,keepdims=True)
    return Image.fromarray(np.uint8(np.clip((vec*.5+.5)*255,0,255)))
warp=2.4*np.sin(y*2*np.pi/N*2)+1.2*np.sin(y*2*np.pi/N*5+x*2*np.pi/N*3)
grain=np.sin((x+warp)*2*np.pi/N*42)+.45*np.sin((x+warp)*2*np.pi/N*93)
grain+=.6*gaussian_filter(rng.normal(size=(N,N)),(14,.8),mode='wrap')
wood=np.uint8(np.clip(np.array([106,76,51])[None,None,:]+grain[...,None]*np.array([8,6,4]),0,255))
FAB=PBRMaterial(name='Ivory_Boucle',baseColorTexture=Image.fromarray(fabric),normalTexture=normal_map(h,1.7),roughnessFactor=.93,metallicFactor=0)
WOOD=PBRMaterial(name='Tobacco_Oak_Satin',baseColorTexture=Image.fromarray(wood),normalTexture=normal_map(grain,.12),roughnessFactor=.43,metallicFactor=0)
def signedpow(t,p): return np.sign(t)*np.abs(t)**p
def sweep(rings, uv, mat):
    rings=rings.copy(); rings[:,-1]=rings[:,0]; n,k=rings.shape[:2]; vs=rings.reshape(-1,3).tolist(); us=uv.reshape(-1,2).tolist(); faces=[]
    for i in range(n-1):
        for j in range(k-1):
            a=i*k+j;b=a+k;faces.extend([(a,b,a+1),(a+1,b,b+1)])
    for i in [0,n-1]:
        ring=rings[i]; center=ring[:-1].mean(axis=0); _,_,basis=np.linalg.svd(ring[:-1]-center,full_matrices=False); capuv=(ring-center)@basis[:2].T*22+0.5
        off=len(vs);vs.extend(ring.tolist());us.extend(capuv.tolist());q=len(vs);vs.append(center.tolist());us.append([.5,.5])
        for j in range(k-1):
            a=off+j; faces.append((q,a,a+1) if i==0 else (q,a+1,a))
    m=trimesh.Trimesh(vertices=vs,faces=faces,process=False)
    if m.volume<0: m.invert()
    m.visual=TextureVisuals(uv=us,material=mat);return m
def rod2(points,radii,mat=WOOD):
    P=np.asarray(points); R=np.asarray(radii); t=np.linspace(0,2*np.pi,33); vs=[]; uv=[]; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    for i,p in enumerate(P):
        d=P[min(i+1,len(P)-1)]-P[max(0,i-1)];d/=np.linalg.norm(d); e=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);e/=np.linalg.norm(e);f=np.cross(d,e)
        vs.append(p+R[i]*(np.cos(t)[:,None]*e+np.sin(t)[:,None]*f));uv.append(np.column_stack([t/(2*np.pi),np.full(len(t),L[i]/.65)]))
    return sweep(np.array(vs),np.array(uv),mat)
def apron(a,b,w=.025,h=.034):
    a,b=np.asarray(a),np.asarray(b);d=b-a;L=np.linalg.norm(d);d/=L;e=np.cross(d,[0,0,1]);e/=np.linalg.norm(e);f=np.cross(e,d);t=np.linspace(0,2*np.pi,33); V=[]; UV=[]
    for s,k in [(0,.87),(.003,1),(L-.003,1),(L,.87)]:
        V.append(a+d*s+k*(w/2*signedpow(np.cos(t),.46)[:,None]*e+h/2*signedpow(np.sin(t),.46)[:,None]*f)); UV.append(np.column_stack([t/(2*np.pi),np.full(len(t),s/.55)]))
    return sweep(np.array(V),np.array(UV),WOOD)
WOOD.baseColorFactor=[255,255,255,255]; FAB.baseColorFactor=[255,255,255,255]
WOOD.normalTexture=None
WOOD.baseColorTexture=Image.fromarray(np.uint8(np.clip(np.array([112,80,66])[None,None,:]+grain[...,None]*np.array([9,6,4]),0,255)))
WOOD.roughnessFactor=.52
rrng=np.random.default_rng(59); N=512; yy,xx=np.mgrid[:N,:N]; relief=np.zeros((N,N),np.float32)
for i in range(650):
    cx,cy=rrng.integers(0,N,2); a,b=rrng.uniform(4.0,8.0),rrng.uniform(3.0,6.0); phi=rrng.uniform(0,np.pi); q=np.arange(-13,14); v,u=np.meshgrid(q,q,indexing='ij'); U=u*np.cos(phi)+v*np.sin(phi); V=-u*np.sin(phi)+v*np.cos(phi)
    rho=np.sqrt((U/a)**2+(V/b)**2); loop=np.exp(-((rho-1)/.32)**2)*rrng.uniform(.55,1.0); loop*=.92+.08*np.cos(np.arctan2(V,U)*12)
    iy=(cy+q)%N;ix=(cx+q)%N; relief[np.ix_(iy,ix)]=np.maximum(relief[np.ix_(iy,ix)],loop)
weave=.09*(np.sin(xx*2*np.pi/7)+np.sin(yy*2*np.pi/7)); relief=gaussian_filter(relief,.65,mode='wrap')+weave*.35
color=np.array([225,220,210])+((relief-.22)*37)[...,None]+rrng.normal(0,1.8,(N,N,1))
FAB.baseColorTexture=Image.fromarray(np.uint8(np.clip(color,0,255))); FAB.normalTexture=normal_map(relief,2.1); FAB.roughnessFactor=.91
def seat3(h,base=False):
    t=np.linspace(0,2*np.pi,57); vs=[];uv=[]
    profile=[(-.088,.77),(-.086,.84),(-.079,.85),(-.076,.83)] if base else [(-.079,.94),(-.075,.98),(-.064,1),(-.045,1.008),(-.026,.985),(-.010,.91),(.002,.77),(.009,.58),(.013,.32),(.0148,.11),(.015,.015)]
    z=np.array([a for a,b in profile]);r=np.array([b for a,b in profile]);zz=np.unique(np.r_[np.linspace(z[0],z[-1],20 if not base else 5),z]); rr=PchipInterpolator(z,r)(zz)
    meridian=np.r_[0,np.cumsum(np.hypot(np.diff(zz[::-1]),.248*np.diff(rr[::-1])))][::-1]+.248*rr[-1]
    for i,(a,b) in enumerate(zip(zz,rr)):
        X=.247*b*signedpow(np.cos(t),.78);Y=.250*b*signedpow(np.sin(t),.84)-.015
        vs.append(np.column_stack([X,Y,np.full_like(t,h+a)]));uv.append(np.column_stack([X*22+.5,Y*22+.5]) if base else np.column_stack([meridian[i]*signedpow(np.cos(t),.78)*22+.5,meridian[i]*signedpow(np.sin(t),.84)*22+.5]))
    return sweep(np.array(vs),np.array(uv),WOOD if base else FAB)
def center(a,z,d):
    return np.array([.258*np.sin(a),d-.158*(1-np.cos(a)),z-.010*(abs(a)/1.44)**2])
def normal(a):
    n=np.array([.158*np.sin(a),.258*np.cos(a),0]);return n/np.linalg.norm(n)
def back3(h,top,d,core=False):
    half=.1056; z=top-half; end=1.29 if core else 1.44
    theta=np.linspace(-end,end,33 if core else 73);t=np.linspace(0,2*np.pi,41 if not core else 21); V=[];UV=[]
    for a in theta:
        c=center(a,z,d); edge=np.clip((1.44-abs(a))/.31,0,1);sc=np.sqrt(1-(1-edge)**2);sc=max(sc,.055)
        thick=.006 if core else .040*(1+.13*np.cos(a)+.11*np.exp(-((abs(a)-1.04)/.28)**2)); ht=half*.75 if core else half*(1-.055*(abs(a)/1.44)**2)
        zoff=ht*sc*signedpow(np.sin(t),.68)
        radial=thick*sc*signedpow(np.cos(t),.83)
        if not core:
            radial=radial + np.minimum(radial,0)*(.28+.05*np.cos(a))
            zoff=zoff+np.minimum(zoff,0)*(.035+.045*np.cos(a))
        ring=c+radial[:,None]*normal(a)+zoff[:,None]*np.array([0,.15,1])
        V.append(ring);UV.append(np.column_stack([np.full_like(t,(a+1.44)/2.88*12),t/(2*np.pi)*10]))
    cc=np.array([center(a,z,d) for a in theta]); uu=np.r_[0,np.cumsum(np.linalg.norm(np.diff(cc,axis=0),axis=1))]*22
    ref=np.array(V)[len(V)//2]; vv=np.r_[0,np.cumsum(np.linalg.norm(np.diff(ref,axis=0),axis=1))]*22
    UV=np.array([np.column_stack([np.full_like(t,u),vv]) for u in uu])
    return sweep(np.array(V),np.array(UV),WOOD if core else FAB)
def rail_center(a,z,d):
    e=np.clip((1.44-abs(a))/.36,0,1); sc=np.sqrt(1-(1-e)**2)
    q=center(a,z,d)+normal(a)*(.043*sc+.004);q[2]=z-.027;return q
def bent_rail(z,d):
    theta=np.linspace(-1.38,1.38,161);t=np.linspace(0,2*np.pi,49);V=[];UV=[]
    C=np.array([rail_center(a,z,d) for a in theta]);length=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    for i,a in enumerate(theta):
        tangent=C[min(i+1,len(C)-1)]-C[max(i-1,0)];tangent/=np.linalg.norm(tangent); n=np.array([-tangent[1],tangent[0],0]);n/=np.linalg.norm(n)
        dist=min(length[i],length[-1]-length[i]); rr=.014*max(.12,np.sqrt(max(0,1-(1-min(dist/.016,1))**2)))
        V.append(C[i]+rr*(np.cos(t)[:,None]*n+np.sin(t)[:,None]*np.array([0,0,1])))
        UV.append(np.column_stack([t/(2*np.pi),np.full(len(t),length[i]/.65)]))
    return sweep(np.array(V),np.array(UV),WOOD)
PAD=PBRMaterial(name='Warm_Brown_Floor_Glide',baseColorFactor=[89,66,50,255],roughnessFactor=.65,metallicFactor=0)
def leg_with_flat_end(A,B):
    v=B-A; d=v/np.linalg.norm(v); e=np.cross(d,[0,1,0]); e/=np.linalg.norm(e); f=np.cross(d,e)
    t=np.linspace(0,2*np.pi,33); rings=[]; uv=[]
    for z,rad in [(.004,.011),(.0055,.0125),(.009,.013)]:
        c=A+v*(z/v[2]); eh=e.copy();eh[2]=0;eh/=np.linalg.norm(eh);fh=np.cross([0,0,1.],eh); ring=c+rad*(np.cos(t)[:,None]*eh+np.sin(t)[:,None]*fh)
        rings.append(ring);uv.append(np.column_stack([t/(2*np.pi),np.full_like(t,z/.65)]))
    for frac,rad in [(max(.03,.018/v[2]),.013),(.45,.016),(.82,.018),(.98,.017),(1.,.016)]:
        c=A+v*frac; ring=c+rad*(np.cos(t)[:,None]*e+np.sin(t)[:,None]*f)
        rings.append(ring);uv.append(np.column_stack([t/(2*np.pi),np.full_like(t,np.linalg.norm(v)*frac/.65)]))
    return sweep(np.array(rings),np.array(uv),WOOD)
def glide(x,y):
    t=np.linspace(0,2*np.pi,33); rings=[]; uv=[]
    for z,r in [(0,.0084),(.0006,.009),(.0035,.009),(.0042,.0087)]:
        rings.append(np.column_stack([x+r*np.cos(t),y+r*np.sin(t),np.full_like(t,z)]));uv.append(np.column_stack([t/(2*np.pi),np.full_like(t,z/.0042)]))
    return sweep(np.array(rings),np.array(uv),PAD)
def build3(h,top,dep,stool):
    S=trimesh.Scene();add=lambda n,m:S.add_geometry(m,geom_name=n,node_name=n)
    d=dep/2-.055;z=top-.1056;az=h-.101
    add('Seat_Boucle',seat3(h));add('Seat_Plywood_Support',seat3(h,True));add('Backrest_Boucle_Continuous_Arc',back3(h,top,d));add('Backrest_Inner_Bent_Plywood',back3(h,top,d,True));add('Backrest_Continuous_External_Bentwood_Rail',bent_rail(z,d))
    legs={}
    for s in [-1,1]:
        lab='L' if s<0 else 'R'
        for front in [True,False]:
            if front: A=np.array([s*.223,-.253,0.]);B=np.array([s*.180,-.170,h-.077])
            else: A=np.array([s*.237,dep/2-.018,0.]);B=rail_center(s*.92,z,d);B[2]-=.003
            v=B-A; f=np.array([A+v*t for t in [.0,.012,.03,.45,.82,.98,1.]])
            m=rod2(f,[.010,.012,.013,.016,.018,.017,.016]);vv=m.vertices.copy();vv[:,2]=np.maximum(vv[:,2],0);m.vertices=vv
            old_m=m
            add(('FrontLeg_' if front else 'RearStile_')+lab,old_m)
            legs[s,front]=(A,B)
    def at(s,front,zz):
        A,B=legs[s,front]; return A+(B-A)*(zz-A[2])/(B[2]-A[2])
    for s in [-1,1]:add('DiagonalSeatApron_'+str(s),apron(at(s,True,az),at(-s,False,az),.028,.042))
    if stool:
        fz=.225;rz=.246
        for name,front,zz in [('FrontFootrest',True,fz),('RearStretcher',False,rz)]:add(name,rod2([at(-1,front,zz),at(1,front,zz)],[.014,.014]))
        for s in [-1,1]:add('SideStretcher_'+str(s),rod2([at(s,True,fz),at(s,False,rz)],[.012,.012]))
    b=S.bounds; ext=b[1]-b[0]; M=np.eye(4); M[0,0]=.58/ext[0];M[1,1]=dep/ext[1]; M[:2,3]=-M[:2,:2]@((b[0,:2]+b[1,:2])/2)
    for (side,front),(A,B) in legs.items():
        label=('FrontLeg_' if front else 'RearStile_')+('L' if side<0 else 'R')
        S.geometry[label]=leg_with_flat_end(A,B)
    S.apply_transform(M)
    for (side,front),(A,B) in legs.items():
        c=A+(B-A)*(.004/(B[2]-A[2])); c=trimesh.transform_points([c],M)[0]
        label=('Front' if front else 'Rear')+('_L' if side<0 else '_R')
        add('FloorGlide_'+label,glide(c[0],c[1]))
    S.apply_transform(trimesh.transformations.rotation_matrix(-np.pi/2,[1,0,0]));return S
if __name__=='__main__':
    for n,h,t,d,st in [('dining',.47,.80,.575,False),('counter',.65,.92,.55,True)]:
        s=build3(h,t,d,st)
        p=OUT/f'oleandro_{n}_r6.glb';p.write_bytes(s.export(file_type='glb'))
