import os, math, sys
os.environ['NUMBA_NUM_THREADS']='5'
import numpy as np
from numba import njit,prange
from PIL import Image,ImageDraw,ImageFont
from build import D,build_model,ROOT,OUT

# median-split BVH of triangles, leaves contain up to 8 faces

def bvh(tri):
    mn=tri.min(axis=1);mx=tri.max(axis=1);cent=(mn+mx)*.5; nodes=[];order=[]
    def rec(ids):
        i=len(nodes);nodes.append(None);low=mn[ids].min(axis=0);high=mx[ids].max(axis=0)
        if len(ids)<=8:
            start=len(order);order.extend(ids);nodes[i]=(low,high,-1,-1,start,len(ids))
        else:
            ax=np.argmax(np.ptp(cent[ids],axis=0));sortedids=ids[np.argsort(cent[ids,ax],kind='stable')];mid=len(ids)//2;l=rec(sortedids[:mid]);r=rec(sortedids[mid:]);nodes[i]=(low,high,l,r,0,0)
        return i
    rec(np.arange(len(tri)));lo=np.array([v[0] for v in nodes]);hi=np.array([v[1] for v in nodes]);nd=np.array([v[2:] for v in nodes],np.int32);return lo,hi,nd,np.array(order)

@njit(inline='always')
def unit(a):return a/np.sqrt(np.dot(a,a)+1e-20)
@njit(inline='always')
def hit_box(o,d,lo,hi,best):
    t0=0.;t1=best
    for k in range(3):
        if abs(d[k])<1e-10:
            if o[k]<lo[k] or o[k]>hi[k]:return False
        else:
            a=(lo[k]-o[k])/d[k];b=(hi[k]-o[k])/d[k];t0=max(t0,min(a,b));t1=min(t1,max(a,b))
            if t1<t0:return False
    return True
@njit
def intersect(o,d,tri,nor,mid,lo,hi,nd,order):
    stack=np.empty(96,np.int32);stack[0]=0;sp=1;best=1e9;bid=-1;bu=0.;bv=0.
    while sp:
        sp-=1;node=stack[sp]
        if not hit_box(o,d,lo[node],hi[node],best):continue
        if nd[node,0]>=0:
            stack[sp]=nd[node,0];stack[sp+1]=nd[node,1];sp+=2
        else:
            for k in range(nd[node,2],nd[node,2]+nd[node,3]):
                j=order[k];v0=tri[j,0];e1=tri[j,1]-v0;e2=tri[j,2]-v0
                p=np.cross(d,e2);det=np.dot(e1,p)
                if abs(det)<1e-9:continue
                inv=1/det;s=o-v0;u=np.dot(s,p)*inv
                if u<0 or u>1:continue
                q=np.cross(s,e1);v=np.dot(d,q)*inv
                if v<0 or u+v>1:continue
                t=np.dot(e2,q)*inv
                if t>.0008 and t<best:best=t;bid=j;bu=u;bv=v
    if bid<0:return best,-1,np.zeros(3),np.zeros(3)
    ng=unit(np.cross(tri[bid,1]-tri[bid,0],tri[bid,2]-tri[bid,0]));n=unit(nor[bid,0]*(1-bu-bv)+nor[bid,1]*bu+nor[bid,2]*bv)
    if np.dot(n,ng)<0:n=-n
    return best,mid[bid],n,ng

@njit
def env(d):
    # large rectangular softboxes in angular space, with a bright narrow strip and broad fill.
    a=math.atan2(d[0],d[2]); y=d[1]
    v=.045+.12*max(y,0.)+.035*(.5+.5*math.cos(a*2))
    col=np.array([v*.88,v*.94,v*1.04])
    for center,aw,yc,yw,power in [(-1.22,.23,.18,.72,5.0),(1.72,.115,.25,.68,5.8),(.12,.85,.82,.22,2.1),(2.85,.48,.12,.58,1.3),(-.38,.065,.08,.52,1.2)]:
        da=math.atan2(math.sin(a-center),math.cos(a-center)); s=math.exp(-((da/aw)**6+((y-yc)/yw)**6));col+=s*power*np.array([1.,.96,.89])
    return col
@njit
def background(o,d,radius):
    # continuous dark studio cyclorama; floor contact shadow
    if d[1]<-1e-6:
        t=(-.025-o[1])/d[1]
        if t>0:
            p=o+t*d;r=np.sqrt(p[0]*p[0]+p[2]*p[2]);shadow=1.-.83*math.exp(-((r/(radius*.75+1e-6))**2)); halo=.038*math.exp(-((p[0]+radius*1.2)**2+(p[2]+radius*2.0)**2)/(radius*radius*14+1e-5));v=(.019+halo*.65)*shadow
            return np.array([v*.9,v*.95,v*1.06])
    v=.019+.012*max(0.,d[1]);return np.array([v*.9,v*.95,v*1.07])

@njit
def trace(o,d,tri,nor,mid,lo,hi,nd,order,mats,radius):
    throughput=np.ones(3); result=np.zeros(3); active=np.zeros(len(mats),np.int32)
    for bounce in range(26):
        t,mi,n,ng=intersect(o,d,tri,nor,mid,lo,hi,nd,order)
        if mi<0:
            result+=throughput*background(o,d,radius);break
        if d[1]<0:
            floor=(-.025-o[1])/d[1]
            if floor>0 and floor<t:
                result+=throughput*background(o,d,radius);break
        # absorption over actual path lengths for dielectric solids
        for m in range(len(mats)):
            if active[m]>0:
                for c in range(3):throughput[c]*=max(.001,mats[m,c])**(min(t,80.)/mats[m,4])
        if np.max(throughput)<.001:break
        front=np.dot(d,ng)<0
        # material changes along the stem: toggling by surface normal is robust even on shared material borders
        cur=1.; target=1.
        for m in range(len(mats)):
            if active[m]>0:cur=mats[m,3]
        if not front and active[mi]==0:cur=mats[mi,3]
        for m in range(len(mats)):
            if (m==mi and front) or (m!=mi and active[m]>0):target=mats[m,3]
        if np.dot(d,n)>0:n=-n
        cosi=max(.001,-np.dot(d,n));eta=cur/target;k=1.-eta*eta*(1.-cosi*cosi)
        r0=((cur-target)/(cur+target))**2;F=r0+(1-r0)*(1-cosi)**5
        reflected=unit(d+2*cosi*n)
        p=o+t*d
        if k<0:
            # total internal reflection: preserve path, with subtle environment contribution
            result+=throughput*.035*env(reflected);throughput*=.965;d=reflected;o=p+d*.002;continue
        rough=mats[mi,5]; refl=env(reflected)
        if rough>.1:refl=refl*(1-rough*.65)+np.array([.32,.34,.37])*rough*.65
        result+=throughput*F*refl
        throughput*=1-F
        if rough>.12: result+=throughput*.07*refl;throughput*=.93
        d=unit(eta*d+(eta*cosi-math.sqrt(k))*n)
        active[mi]=1 if front else 0
        o=p+d*.0025
    return result

@njit(parallel=True)
def render(W,H,cam,right,up,d,scale,cy,tri,nor,mid,lo,hi,nd,order,mats,radius):
    result=np.empty((H,W,3),np.float32)
    for y in prange(H):
        for x in range(W):
            col=np.zeros(3)
            # 2 samples diagonal for antialiasing
            for s in range(4):
                dx=.25+.5*(s%2);dy=.25+.5*(s//2)
                u=(x+dx-W*.5)*scale/H;v=(H*.5-y-dy)*scale/H
                o=cam+right*u+up*v
                col+=trace(o,d,tri,nor,mid,lo,hi,nd,order,mats,radius)
            col*=.25
            for c in range(3):
                # highlight compression, display gamma
                val=col[c]*1.3; val=val/(1.+val*.48);result[y,x,c]=min(1.,max(0.,val))**(1/2.2)
    return result

if __name__=='__main__':
    prev=OUT/'previews';prev.mkdir(exist_ok=True)
    for spec in D:
        idx=spec[0][:2]; p=prev/f'{idx}.png'
        if p.exists():continue
        meshes,_,meta=build_model(spec); ts=[];ns=[];mi=[];mats=[]
        for name,m,material,mask in meshes:
            f=m.faces if mask is None else m.faces[mask];ts.append(m.vertices[f]);ns.append(m.vertex_normals[f]);mi.append(np.full(len(f),len(mats),np.int32));e=material['extras'];mats.append(e['tint']+[e['ior'],e['distanceCm'],e['roughness']])
        tri=np.ascontiguousarray(np.concatenate(ts));nor=np.ascontiguousarray(np.concatenate(ns));mid=np.concatenate(mi);mats=np.array(mats,np.float64);lo,hi,nd,order=bvh(tri)
        height=meta['heightM']*100;rad=meta['widthM']*50; scale=max(height*1.23,rad*2*1.38);target=np.array([0,height*.48,0.]);d=unit(np.array([-.34,-.29,-1.]));cam=target-d*75;right=unit(np.cross(d,np.array([0.,1.,0.])));up=unit(np.cross(right,d));img=render(300,330,cam,right,up,d,scale,height*.48,tri,nor,mid,lo,hi,nd,order,mats,rad)
        Image.fromarray(np.uint8(img*255+.5)).save(p);print('render',idx,flush=True)
