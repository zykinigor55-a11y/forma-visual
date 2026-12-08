"""FORMA WALL STUDIO • parametric mesh generator. Units: metres, Y up, Z outward.
Run: python generate.py --id 25 --width 3.6 --height 2.7 --depth .05 --pitch .12 --gap .018 --rib .09
Dependencies: numpy, trimesh; optional rendering dependencies cv2 and numba.
"""
import argparse, json, os, math
from pathlib import Path
import numpy as np
import trimesh
from scipy.ndimage import map_coordinates
ROOT=Path(__file__).parent
MODELS=[
('Cotton','Гипс','soft_wave'),('Flame','Гипс','flame'),('Line','Гипс','flute'),('Arch','Гипс','arch'),('Optic','Гипс','optic'),('Dune','Гипс','dune'),
('Stone','Скала','rock'),('Travertine','Скала','travertine'),('Etretat','Скала','chalk'),('Sinai','Скала','rift'),('Basalt','Скала','basalt'),
('Oak sheets','Дерево','sheets'),('Round milling','Дерево','round_mill'),('Geometric milling','Дерево','geo_mill'),('Wood mosaic','Дерево','mosaic'),('Bookmatch','Дерево','bookmatch'),('Boiserie','Дерево','boiserie'),
('Topo plywood','Фанера','topo'),('Wave plywood','Фанера','plywave'),('Birch sheets','Фанера','plysheet'),('Perforated birch','Фанера','perforated'),
('Rectangular slats','Рейки','slats'),('Rounded slats','Рейки','round_slats'),('Parametric slats','Рейки','param_slats'),('Mixed width slats','Рейки','mixed_slats'),('LED slats','Рейки','led_slats'),
('Textile','Другие','textile'),('Leather','Другие','leather'),('Architectural concrete','Другие','concrete'),('Brushed bronze','Другие','bronze')]
COLORS={'gypsum':(220,216,205),'stone':(173,164,148),'travertine':(196,177,150),'chalk':(211,204,190),'rift':(165,153,138),'basalt':(65,67,65),'oak':(167,126,82),'walnut':(109,76,51),'birch':(205,174,128),'felt':(34,35,34),'textile':(157,146,131),'leather':(124,77,51),'concrete':(151,148,140),'bronze':(150,113,73),'led':(255,230,174),'aluminum':(49,51,53)}

def paint(m,mat,seed=1):
    p=m.vertices; x,y,z=p.T; rng=np.random.default_rng(seed); base=np.array(COLORS[mat],float)
    if mat in ('oak','walnut','birch'):
        q=x+0.006*np.sin(y*9)+.004*np.sin(y*21+x*12)
        n=.048*np.sin(q*170+2*np.sin(q*28))+.023*np.sin(q*320)+.075*np.sin(q*32+2*np.sin(y*1.6))+.015*np.sin(y*17+x*34)
        if mat=='birch':
            side=np.abs(m.vertex_normals[:,2])<.45
            n=np.where(side,.17*np.sin(z*2100)+.07*np.sin(z*4200),n)
    elif mat in ('stone','travertine','chalk','rift','basalt','concrete'):
        n=.075*smooth_noise(x*3,y*3,seed+21)+.013*np.sin(x*43+y*31)*np.cos(y*39-x*17)
        if mat=='travertine': n+=.045*np.sin(y*97+np.sin(x*12)*.5)
    elif mat=='bronze': n=.04*np.sin(x*780)+.025*np.sin(x*95)
    elif mat in ('textile','leather'): n=.035*np.sin(x*230)*np.sin(y*245)+.017*np.sin(y*97)
    else: n=.008*np.sin(x*163+y*143)
    m.visual.vertex_colors=np.column_stack([np.uint8(np.clip(base[None,:]*(1+n[:,None]),0,255)),np.full(len(p),255,np.uint8)])
    m.metadata['finish']=mat
    return m

def box(x,y,z,w,h,d,mat,seed=1):
    if mat not in ('felt','led'):
        # Real bevels, not normal-only rounded silhouette. 24 vertices, planar main faces.
        e=np.array([w,h,d])/2; r=min(.0011,min(e)*.25); points=[]
        for axis in range(3):
            for i in (-1,1):
                for j in (-1,1):
                    for k in (-1,1):
                        p=e*np.array([i,j,k]);p[[q for q in range(3) if q!=axis]]*=1-r/e[[q for q in range(3) if q!=axis]];points.append(p)
        m=trimesh.convex.convex_hull(np.array(points));m.unmerge_vertices()
    else:
        m=trimesh.creation.box(extents=[w,h,d]);m.unmerge_vertices()
    m.apply_translation([x,y,z]);return paint(m,mat,seed)

def field(w,h,fn,mat,depth=.05,nx=112,ny=112,mask=None):
    x=np.linspace(-w/2,w/2,nx+1);y=np.linspace(-h/2,h/2,ny+1); X,Y=np.meshgrid(x,y);Z=.012+depth*np.clip(fn(X,Y),0,1.5)
    v=np.c_[X.ravel(),Y.ravel(),Z.ravel()];v=np.vstack([v,np.c_[X.ravel(),Y.ravel(),np.zeros(X.size)]])
    idx=np.arange(X.size).reshape(X.shape);a=idx[:-1,:-1].ravel();b=idx[:-1,1:].ravel();c=idx[1:,1:].ravel();d=idx[1:,:-1].ravel()
    if mask is not None:
        keep=mask((X[:-1,:-1]+X[1:,1:])/2,(Y[:-1,:-1]+Y[1:,1:])/2).ravel();a,b,c,d=[k[keep] for k in (a,b,c,d)]
    f=np.vstack([np.c_[a,b,c],np.c_[a,c,d]]);N=X.size; fb=f[:,::-1]+N
    edges=np.vstack([np.c_[a,b],np.c_[b,c],np.c_[c,d],np.c_[d,a]]); _,inv,count=np.unique(np.sort(edges,axis=1),axis=0,return_inverse=True,return_counts=True);e=edges[count[inv]==1];u,t=e.T;side=np.vstack([np.c_[t,u,u+N],np.c_[t,u+N,t+N]])
    m=trimesh.Trimesh(v,np.vstack([f,fb,side]),process=False);m.remove_unreferenced_vertices();return paint(m,mat)

def smooth_noise(X,Y,seed=3):
    rng=np.random.default_rng(seed);v=np.zeros_like(X);a=.75
    for step in (2.,.85,.38,.17,.08):
        xx=X/step;yy=Y/step;xx=xx-xx.min()+2;yy=yy-yy.min()+2
        grid=rng.uniform(-1,1,(int(yy.max())+5,int(xx.max())+5))
        v+=a*map_coordinates(grid,[yy,xx],order=1,mode='nearest');a*=.47
    return v

def make_model(id,w=2.4,h=2.4,depth=None,pitch=None,gap=.012,rib=.035,seed=12,finish=None):
    name,group,kind=MODELS[id-1];rng=np.random.default_rng(seed);D=depth if depth is not None else (.19 if group=='Скала' else .065 if group=='Фанера' else .045);P=pitch or (.24 if group=='Гипс' else .3 if group=='Скала' else .22);meshes=[]
    def f(fn,mat,nx=112,ny=112,mask=None):meshes.append(field(w,h,fn,finish or mat,D,nx,ny,mask))
    def b(x,y,z,ww,hh,dd,mat):meshes.append(box(x,y,z,ww,hh,dd,(finish if mat not in ('felt','led') else None) or mat,seed))
    s=lambda x: (1+np.cos(x))/2
    if kind=='soft_wave': f(lambda x,y:.12+.88*s(2*np.pi*(y/P+.21*np.sin(x*3.1)+.09*np.sin(x*6.7)))**1.45,'gypsum')
    elif kind=='flame': f(lambda x,y:.08+.92*s(2*np.pi*(x/P+.28*np.sin(y*4+x*2)+.12*np.sin(y*9)))**2.5,'gypsum')
    elif kind=='flute': f(lambda x,y:.08+.92*np.sqrt(np.maximum(0,1-(2*((x/P+.5)%1)-1)**2)),'gypsum',180,60)
    elif kind=='arch':
        def ar(x,y):
            xx=((x+P/2)%P)-P/2; yy=((y+P)% (2*P))-P; r=np.sqrt(xx**2+np.maximum(yy,0)**2);return .1+.9*s(r/P*4*np.pi)**3
        f(ar,'gypsum',160,160)
    elif kind=='optic': f(lambda x,y:.08+.92*np.minimum(1,2*np.abs((x/P+.5)%1-.5)+2*np.abs((y/P+.5)%1-.5))/1.0,'gypsum',144,144)
    elif kind=='dune': f(lambda x,y:.13+.83*s(2*np.pi*(y/(P*1.35)+.25*np.sin(x*3)+.15*np.sin(x*5+y*2)))**1.3,'gypsum')
    elif kind in ('rock','travertine','chalk','rift','basalt'):
        def rf(x,y):
            n=smooth_noise(x/P,y/P,seed); fine=smooth_noise(x/P*3.1,y/P*3.1,seed+7); ridges=np.abs(smooth_noise(x/P*.82,y/P*.82,seed+17))
            if kind=='rock':v=.54+n*.90+.10*fine+.24*ridges-.19*np.exp(-np.abs(n+.15*fine)*25)
            elif kind=='travertine':v=.40+n*.32+.32*s(y/P*2*np.pi+3.0*n+.35*fine)**3+.07*fine
            elif kind=='chalk':v=.57+n*.78+.12*fine+.14*s((y+.14*x)/P*2*np.pi+4*n)**2
            elif kind=='rift':v=.68+n*.61+.12*fine-.42*np.exp(-np.abs(np.sin(x/P*1.7+y/P*.6+4*n+.4*fine))*14)
            else:v=.45+np.floor((n+.7)*8)/12+.12*fine-.15*np.exp(-np.abs(n)*18)
            return np.clip(v,.05,1.1)
        f(rf,{'rock':'stone','travertine':'travertine','chalk':'chalk','rift':'rift','basalt':'basalt'}[kind],216,216)
    elif kind in ('sheets','bookmatch','plysheet','concrete','bronze','textile','leather'):
        mat={'sheets':'oak','bookmatch':'walnut','plysheet':'birch','concrete':'concrete','bronze':'bronze','textile':'textile','leather':'leather'}[kind];cols=max(1,round(w/(pitch or (.6 if kind not in ('textile','leather') else .48))));rows=max(1,round(h/(pitch or (1.2 if kind in ('sheets','bookmatch','plysheet','bronze') else .6))));cw=w/cols;ch=h/rows
        meshes.append(box(0,0,.005,w,h,.01,'felt'))
        for j in range(rows):
            for i in range(cols):
                xx=-w/2+(i+.5)*cw;yy=-h/2+(j+.5)*ch;ww=max(.001,cw-gap);hh=max(.001,ch-gap)
                if kind in ('textile','leather'):
                    m=field(ww,hh,lambda x,y: .08+.92*(np.maximum(0,np.cos(np.pi*x/ww)*np.cos(np.pi*y/hh)))**.25,finish or mat,D,20,20);m.apply_translation([xx,yy,.008]);meshes.append(m)
                elif kind=='plysheet':
                    for k in range(7):meshes.append(box(xx,yy,.01+(k+.5)*D/7,ww,hh,D/7,'birch'))
                else:
                    m=box(xx,yy,.01+D/2,ww,hh,D,finish or mat); # mirrored grain and controlled board variation
                    if kind=='bookmatch':
                        p=m.vertices;u=(p[:,0]-xx)*(-1 if i%2 else 1);grain=.065*np.sin(140*u+2*np.sin(p[:,1]*2)+i//2)+.09*np.sin(30*u+1.6*np.sin(p[:,1]*1.7)+i//2);co=np.array(COLORS[finish or mat]);m.visual.vertex_colors=np.c_[np.clip(co*(1+grain[:,None]),0,255).astype('uint8'),np.full(len(p),255,'uint8')]
                    else:
                        col=m.visual.vertex_colors.copy();col[:,:3]=np.clip(col[:,:3].astype(float)*rng.uniform(.91,1.08),0,255);m.visual.vertex_colors=col
                    meshes.append(m)
    elif kind=='round_mill':f(lambda x,y:.08+.92*np.sqrt(np.maximum(0,1-(2*((x/(pitch or .115)+.5)%1)-1)**2)),'oak',200,70)
    elif kind=='geo_mill':f(lambda x,y:.1+.9*np.abs(np.sin(np.pi*x/P)*np.sin(np.pi*(y/P+x/P*.45)))**.55,'walnut',150,150)
    elif kind=='mosaic':
        meshes.append(box(0,0,.006,w,h,.012,'felt'));cols=max(1,round(w/(pitch or .24)));rows=max(1,round(h/(pitch or .12)));cw=w/cols;ch=h/rows
        for j in range(rows):
            for i in range(cols):
                d=D*rng.uniform(.25,1.5);m=box(-w/2+(i+.5)*cw,-h/2+(j+.5)*ch,.012+d/2,cw-gap*.4,ch-gap*.4,d,finish or 'oak');col=m.visual.vertex_colors.copy();col[:,:3]=np.clip(col[:,:3].astype(float)*rng.uniform(.75,1.16),0,255);m.visual.vertex_colors=col;meshes.append(m)
    elif kind=='boiserie':
        b(0,0,.008,w,h,.016,'oak');cols=max(1,round(w/(pitch or .8)));cw=w/cols;rw=.035
        for i in range(cols):
            xx=-w/2+(i+.5)*cw;hh=h-.16;ww=cw-.12
            for dx in [-ww/2,ww/2]:b(xx+dx,0,.016+D/2,rw,hh,D,'oak')
            for dy in [-hh/2,hh/2]:b(xx,dy,.016+D/2,ww,rw,D,'oak')
    elif kind=='topo':
        f(lambda x,y:np.floor(np.clip(.5+.32*np.sin(x*4+y*1.8)+.19*np.sin(y*7-x*2),0,1)*9)/9,'birch',180,180)
    elif kind in ('plywave','slats','round_slats','param_slats','mixed_slats','led_slats'):
        if w<=0 or h<=0 or rib<=0 or gap<0: raise ValueError('Positive dimensions required')
        meshes.append(box(0,0,.005,w,h,.01,'felt'))
        widths=[]; used=0.; i=0
        while True:
            ww=(pitch or .065)*.40 if kind=='plywave' else rib*([.65,1.4,1,1.8][i%4] if kind=='mixed_slats' else 1)
            gg=max(.002,(pitch or .065)-ww) if kind=='plywave' else gap
            if used+ww>w+1e-8: break
            widths.append((ww,gg));used+=ww+gg;i+=1
        if not widths: widths=[(min(rib,w),gap)]
        total=sum(v[0]+v[1] for v in widths)-widths[-1][1];x=-total/2
        for i,(ww,gg) in enumerate(widths):
            xx=x+ww/2
            if kind in ('plywave','param_slats'):
                m=field(ww,h,lambda X,Y: .18+(.80 if kind=='param_slats' else 1.12)*s(Y*4.3+xx*3.1+1.3*np.sin(xx*2.7)),'birch' if kind=='plywave' else finish or 'oak',D*(3 if kind=='plywave' else 2),6,max(100,int(h/.018)));m.apply_translation([xx,0,.010]);meshes.append(m)
            elif kind=='round_slats':
                m=field(ww,h,lambda X,Y:.12+.88*np.sqrt(np.maximum(0,1-(X/(ww/2))**2)),finish or 'oak',D,32,8);m.apply_translation([xx,0,.010]);meshes.append(m)
            else:
                b(xx,0,.01+D/2,ww,h,D,'walnut' if kind=='led_slats' else 'oak')
                if kind=='led_slats' and i%7==3 and i<len(widths)-1 and gg>=.008:
                    cx=x+ww+gg/2; channel=min(gg*.80,.013); dz=.01+D*.66
                    meshes.append(box(cx,0,dz-.004,channel,h,.008,'aluminum'))
                    for sign in (-1,1):meshes.append(box(cx+sign*(channel/2-.00075),0,dz+.0005,.0015,h,.008,'aluminum'))
                    meshes.append(box(cx,0,dz+.002,channel-.003,h,.003,'led'))
            x+=ww+gg
    elif kind=='perforated':
        p=pitch or .115; f(lambda x,y:np.full_like(x,.6),'birch',max(80,int(w/p*12)),max(80,int(h/p*12)),mask=lambda x,y:(((x+p/2)%p-p/2)**2+((y+p/2)%p-p/2)**2)>(p*.23)**2)
    scene=trimesh.Scene();
    for i,m in enumerate(meshes):scene.add_geometry(m,node_name=f'{kind}_{i:04d}',geom_name=f'{kind}_{i:04d}')
    return scene

def main():
    a=argparse.ArgumentParser();a.add_argument('--id',type=int);a.add_argument('--width',type=float,default=2.4);a.add_argument('--height',type=float,default=2.4);a.add_argument('--depth',type=float);a.add_argument('--pitch',type=float);a.add_argument('--gap',type=float,default=.012);a.add_argument('--rib',type=float,default=.035);a.add_argument('--seed',type=int,default=12);a.add_argument('--finish',choices=list(COLORS));a.add_argument('--out',type=Path,default=ROOT/'models');p=a.parse_args();p.out.mkdir(parents=True,exist_ok=True);data=[]
    from pbr import init,prepare,merge_by_material
    init()
    for i in ([p.id] if p.id else range(1,31)):
        s=make_model(i,p.width,p.height,p.depth,p.pitch,p.gap,p.rib,p.seed,p.finish);name,group,kind=MODELS[i-1];file=f'{i:02d}_{kind}.glb';s=merge_by_material(prepare(s));s.export(p.out/file,include_normals=True);data.append(dict(id=i,name=name,group=group,kind=kind,file=file,triangles=sum(len(m.faces) for m in s.geometry.values()),bounds=s.bounds.tolist()));print(i,name,data[-1]['triangles'],flush=True)
    (p.out/('manifest.json' if not p.id else f'manifest_{p.id:02d}.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':main()
