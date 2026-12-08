import os, json, struct, math, zipfile
import numpy as np
import trimesh
from scipy.interpolate import PchipInterpolator
from scipy.spatial import ConvexHull
from scipy.spatial.transform import Rotation
from pathlib import Path
ROOT=Path(__file__).resolve().parent; OUT=ROOT/'FORMA_GLASS_R03'; OUT.mkdir(exist_ok=True)
# dimensions cm, profile (radius, height) of the bowl outside, base-to-rim.
# name, kind, base radius, base top, bowl outside, wall, cut pattern, glass tint, default drink, fill fraction
D=[
('01 Aeria','wine',3.65,0.38,[(.33,10.6),(.72,11.0),(2.3,11.8),(3.8,14.4),(4.1,17.1),(3.65,19.5),(3.05,21.8)],.095,'none','clear','white',.40),
('02 Voluta','wine',4.05,.43,[(.38,10.9),(1.2,11.45),(3.4,12.4),(5.15,15.2),(5.02,17.4),(4.3,19.7),(3.62,23.2)],.11,'none','clear','red',.34),
('03 Élan','flute',3.35,.38,[(.31,9.3),(.77,9.85),(1.85,11.1),(2.65,14.5),(2.6,18.3),(2.22,22.0),(2.15,24.0)],.10,'none','clear','champagne',.72),
('04 Grand Cru','wine',4.4,.40,[(.36,9.9),(1.3,10.4),(3.6,11.4),(5.8,14.0),(5.65,16.0),(4.9,18.8),(3.95,21.8)],.11,'none','clear','red',.35),
('05 Ligne','tumbler',3.65,.0,[(3.65,0),(3.86,.22),(4.03,1.0),(4.03,8.8),(3.99,9.3)],.43,'rib24','clear','whiskyIce',.43),
('06 Soleil','wine',3.65,.55,[(.52,7.8),(1.0,8.2),(2.65,9.3),(3.75,11.4),(3.85,14.0),(3.55,17.5)],.34,'rays','clear','red',.41),
('07 Étoile','coupe',3.85,.56,[(.48,8.5),(1.65,9.0),(3.4,9.9),(4.9,11.5),(5.3,12.7)],.32,'diamond','clear','champagne',.69),
('08 Silice','wine',3.65,.42,[(.50,9.2),(1.6,9.7),(3.05,11.0),(4.1,13.4),(4.25,15.5),(3.65,20.0)],.13,'none','froststem','red',.39),
('09 Disc','coupe',3.15,1.8,[(.8,6.6),(1.5,6.95),(3.2,7.5),(4.55,8.4),(4.9,10.7)],.20,'none','smokebase','rose',.70),
('10 Obsidian','tumbler',3.72,0,[(3.72,0),(4.02,.35),(4.18,1.0),(4.35,5.1),(3.95,9.0),(3.91,9.2)],.29,'none','smoke','whiskyIce',.47),
('11 Plissé','coupe',2.45,.45,[(1.36,6.8),(2.2,7.1),(3.75,8.2),(4.55,10.6),(4.55,11.5)],.30,'rib32','clear','rose',.68),
('12 Axis','wine',2.45,.28,[(1.2,7.7),(2.08,8.25),(3.18,9.3),(3.25,13.9),(3.22,14.3)],.18,'none','clear','white',.51),
('13 Émeraude','tumbler',3.4,0,[(3.4,0),(3.75,.3),(3.94,1.0),(3.94,9.5),(3.89,9.8)],.44,'rib24','green','waterIce',.61),
('14 Cobalt','tumbler',3.15,0,[(3.15,0),(3.35,.24),(3.35,1.2),(3.65,1.5),(3.65,2.1),(3.93,2.45),(3.98,3.0),(3.98,9.6),(3.94,9.8)],.34,'facet12','blue','waterIce',.58),
('15 Prism','tumbler',3.25,0,[(3.25,0),(3.63,.32),(3.88,1.05),(4.08,6.4),(4.08,9.2),(4.01,9.4)],.45,'facet8','smokelight','whiskyIce',.43),
('16 Confetti','coupe',3.5,.4,[(.45,7.7),(1.55,8.2),(3.3,9.0),(4.6,10.8),(4.65,12.2)],.19,'none','amber','rose',.64),
('17 Serein','coupe',3.65,.33,[(.30,9.2),(.85,9.7),(2.55,10.1),(4.2,11.3),(4.95,12.55),(4.98,13.6)],.10,'none','clear','cocktail',.67),
('18 Metro','highball',3.1,0,[(3.1,0),(3.25,.25),(3.42,.8),(3.42,14.3),(3.38,14.6)],.16,'none','clear','waterIce',.67),
('19 Diamant','tumbler',3.5,0,[(3.5,0),(3.82,.3),(4.13,1.05),(4.16,9.7),(4.1,10)],.49,'diamond','clear','whiskyIce',.42),
('20 Cube','tumbler',3.45,0,[(3.45,0),(3.76,.23),(4.0,.75),(4.0,9.1),(3.95,9.35)],.32,'square','clear','whiskyIce',.43),
]
TINT={'clear':[.98,.99,1.0],'froststem':[.98,.99,1.0],'smokebase':[.98,.99,1.0],'smoke':[.46,.51,.56],'green':[.15,.62,.44],'blue':[.19,.43,.83],'smokelight':[.75,.78,.81],'amber':[.85,.64,.40]}
DRINK={ 'white':([.97,.91,.64],1.335,5.5), 'red':([.60,.075,.15],1.345,2.8), 'champagne':([.98,.91,.62],1.337,5.0), 'rose':([.91,.39,.45],1.338,4.0),'whiskyIce':([.84,.48,.13],1.36,4.0),'waterIce':([.98,.99,1.],1.333,40.),'cocktail':([.91,.54,.24],1.345,4.5),'water':([.98,.99,1.],1.333,40.) }

def sample_profile(points,step=.20):
    p=np.asarray(points,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
    f=PchipInterpolator(s,p,axis=0); ss=np.unique(np.r_[np.linspace(0,s[-1],max(3,int(s[-1]/step)+1)),s]); return f(ss)

def radius_modifier(pattern,t,y,lo,hi):
    u=(y-lo)/(hi-lo); fade=min(1.,max(0.,u*9),max(0.,(1-u)*10))
    if pattern.startswith('rib'):
        k=int(pattern[3:]); return -.23*fade*(.5+.5*np.cos(k*t))**2
    if pattern=='rays': return -.22*fade*(.5+.5*np.cos(18*t + 1.4*np.sin(u*math.pi)))**3
    if pattern=='diamond': return -.36*fade*np.maximum(np.maximum(0.,1.-np.abs(np.sin(6*t+u*2.6*math.pi))*2.8),np.maximum(0.,1.-np.abs(np.sin(6*t-u*2.6*math.pi))*2.8))
    if pattern.startswith('facet'):
        k=int(pattern[5:]); a=(t+np.pi/k)%(2*np.pi/k)-np.pi/k; return -(1-np.cos(np.pi/k)/np.cos(a))*3.8*fade
    if pattern=='square':
        a=(t+np.pi/4)%(np.pi/2)-np.pi/4; return -.30*fade*(.5+.5*np.cos(4*t))**1.4
    return 0.

def lathe(profile, n=96, pattern='none', pat_range=(0,1), outer_indices=None, cut_limit=1.):
    verts=[]; rings=[]
    for i,(r,y) in enumerate(profile):
        if r<1e-6:
            rings.append([len(verts)]); verts.append([0,y,0]); continue
        ids=[]
        for j in range(n):
            t=j*2*np.pi/n; rr=r
            if outer_indices is not None and i in outer_indices: rr=max(.04,r+max(-cut_limit,radius_modifier(pattern,t,y,*pat_range)))
            ids.append(len(verts)); verts.append([rr*np.cos(t),y,rr*np.sin(t)])
        rings.append(ids)
    faces=[]
    for a,b in zip(rings[:-1],rings[1:]):
        for j in range(n):
            k=(j+1)%n
            if len(a)==1 and len(b)>1: faces.append([a[0],b[j],b[k]])
            elif len(b)==1 and len(a)>1: faces.append([a[j],b[0],a[k]])
            elif len(a)>1 and len(b)>1: faces.extend([[a[j],b[j],b[k]],[a[j],b[k],a[k]]])
    m=trimesh.Trimesh(vertices=verts,faces=faces,process=False)
    return m

def mat(name,tint,ior=1.46,rough=.045,dist=100.,trans=1.,metal=0.):
    return {'name':name,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1],'metallicFactor':metal,'roughnessFactor':rough},'doubleSided':True,'extensions':{'KHR_materials_transmission':{'transmissionFactor':trans},'KHR_materials_ior':{'ior':ior},'KHR_materials_volume':{'thicknessFactor':.006,'attenuationDistance':dist/100.,'attenuationColor':tint}},'extras':{'tint':tint,'distanceCm':dist,'ior':ior,'roughness':rough}}

def ice_mesh(center,size,seed):
    # Rounded cube made of convex hull of sampled rounded-box surface.
    rng=np.random.default_rng(seed); points=[]; half=np.asarray(size)/2; rad=min(half)*rng.uniform(.13,.25)
    for a in range(3):
        for sign in [-1,1]:
            for i in np.linspace(-1,1,7):
                for j in np.linspace(-1,1,7):
                    q=np.zeros(3); q[a]=sign; q[(a+1)%3]=i; q[(a+2)%3]=j
                    c=q*half; inner=np.clip(c,-half+rad,half-rad); delta=c-inner; p=inner+delta/np.linalg.norm(delta)*rad; points.append(p)
    points=np.unique(np.round(points,5),axis=0); points=points*(1+rng.uniform(-.075,.075,(len(points),1))); points[:,0]+=points[:,1]*.10; hull=ConvexHull(points); f=hull.simplices.copy(); v=points
    for i,face in enumerate(f):
        a,b,c=v[face]
        if np.dot(np.cross(b-a,c-a), (a+b+c)/3)<0:f[i]=face[::-1]
    rot=Rotation.from_euler('xyz',rng.uniform(-20,20,3),degrees=True).as_matrix(); v=v@rot.T+center
    return trimesh.Trimesh(vertices=v,faces=f,process=False)

def build_model(spec, lod=False):
    name,kind,base,bt,outer,wall,pat,tint,drink,frac=spec
    stem=kind in ['wine','coupe','flute']; outer=np.array(outer,float); lo=outer[0,1]; hi=outer[-1,1]
    if stem:
        if name.startswith('09'): sp=[(0,0),(base*.85,0),(base,.09),(base,.30),(base*.94,bt),(1.05,bt),(1.03,lo-.2),(outer[0,0],lo)]
        elif name.startswith('11'): sp=[(0,0),(base*.96,0),(base,.15),(base,.35),(1.44,.55),(1.36,lo)]
        elif name.startswith('12'): sp=[(0,0),(base*.97,0),(base,.12),(base,bt),(1.20,.40),(1.20,lo)]
        else: sp=[(0,0),(base*.90,0),(base,.10),(base,.23),(base*.94,bt),(base*.37,bt+.13),(.44,bt+.31),(.26 if tint!='froststem' else .45,bt+.78),(.24 if tint!='froststem' else .43,lo-.62),(outer[0,0],lo)]
        prefix=sample_profile(sp,.70 if lod else .43)[:-1]
    else: prefix=np.array([[0,0],[outer[0,0]*.85,0]])
    out=sample_profile(outer,.70 if lod else (.24 if pat in ('diamond','rays') else .30))
    # interpolate radius for inside along height; near bottom leave solid heel.
    miny=lo+(.38 if stem else (1.55 if kind=='tumbler' else .85)); inner_top=hi-.045
    # monotonic outer y, use unique
    orad=PchipInterpolator(outer[:,1],outer[:,0]); ys=np.unique(np.r_[np.linspace(miny,inner_top,max(8,int((inner_top-miny)/(.68 if lod else .39)))),outer[(outer[:,1]>miny)&(outer[:,1]<inner_top),1]])
    ri=np.maximum(.12,orad(ys)-wall); inside=np.column_stack([ri,ys])
    # bevel lip, continuous surface, no coincident rings
    rim_r=outer[-1,0]; ir=float(ri[-1]); lip=np.array([[(rim_r+ir)/2+(rim_r-ir)/2*np.cos(a),hi+min(.045,wall*.45)*np.sin(a)] for a in np.linspace(0,np.pi,7)[1:]])
    innerbottom=np.array([[max(.07,ri[0]*.65),miny-.08],[0,miny-.08]])
    prof=np.vstack([prefix,out,lip,inside[::-1],innerbottom]); outer_ids=set(range(len(prefix),len(prefix)+len(out)))
    n=(96 if pat=='rib32' else 72 if pat in ('rib24','diamond','rays') else 40) if lod else (160 if pat=='rib32' else 144 if pat in ('rib24','diamond','rays') else 96)
    glass=lathe(prof,n,pat,(lo,hi),outer_ids,max(.01,wall-.07))
    # liquid solid with small air separation from inside; fill surface and subtle meniscus
    top=miny+frac*(inner_top-miny); bottom=miny+.04
    ly=np.linspace(bottom,top,max(6,int((top-bottom)/.28))); lr=np.maximum(.07,orad(ly)-wall-.012)
    lp=np.vstack([[[0,bottom],[lr[0]*.72,bottom]],np.column_stack([lr,ly]),[[lr[-1]*.994,top+.022],[lr[-1]*.98,top+.010],[lr[-1]*.94,top-.008],[0,top-.008]]]); liquid=lathe(lp,64)
    gt=TINT[tint]; gm=mat('glass',gt,1.52 if pat!='none' else 1.49,.012,2.4 if tint not in ['clear','froststem','smokebase'] else 150); gm['extensions']['KHR_materials_volume']['thicknessFactor']=wall/100; gm['doubleSided']=False
    # separate stem/base material via splitting mesh faces into non-overlapping primitives (render and glTF)
    meshes=[]
    if tint in ('froststem','smokebase'):
        f=glass.faces; cy=glass.vertices[f][:,:,1].mean(axis=1); split=lo-.40 if tint=='froststem' else 2.0
        mask=cy<split
        # keep shared vertex normals via explicit subset of faces, original vertices; later export compact
        base_mat=mat('glass_stem', [.80,.83,.86] if tint=='froststem' else [.28,.32,.36],1.46,.24 if tint=='froststem' else .06,8 if tint=='smokebase' else 65)
        meshes.append(('Glass',glass,gm,~mask)); meshes.append(('GlassAccent',glass,base_mat,mask))
    else: meshes.append(('Glass',glass,gm,None))
    col,ior,dist=DRINK[drink]; lm=mat('liquid',col,ior,.012,dist); lm['extensions']['KHR_materials_volume']['thicknessFactor']=max(.012,float(max(outer[:,0]))*2/100*.55); meshes.append(('Liquid',liquid,lm,None))
    # Extras for ice and bubbles generated for every model, fitted to actual bowl volume.
    # Ice positions based on interior radius and available vertical space; smaller for flute/coupe.
    rr=float(orad(top)-wall); maxice=min(rr*.78,(inner_top-miny)*.36,2.55)
    rng=np.random.default_rng(int(name[:2])); ice_count=2 if kind in ('tumbler','highball') else 1
    ice=[]; inclusions=[]
    for j in range(ice_count):
        s=max(.65,maxice*(.95 if j==0 else .84)); x=(-.40 if j==0 else .49)*rr if ice_count>1 else .08*rr; z=(.13 if j==0 else -.10)*rr
        y=min(inner_top-s*.65,top+s*.04+j*s*.13); y=max(bottom+s*.72,y)
        ice.append(ice_mesh([x,y,z],[s,s*.93,s*.91],int(name[:2])*9+j))
        for k in range(7):
            air=trimesh.creation.icosphere(subdivisions=1,radius=s*rng.uniform(.012,.038)); air.apply_scale([1.,rng.uniform(.8,2.),1.]); air.apply_translation(np.array([x,y,z])+rng.uniform(-.23,.23,3)*s); inclusions.append(air)
    icem=trimesh.util.concatenate(ice); ice_tuple=('Ice',icem,mat('ice',[.93,.97,.99],1.309,.065,17.),None)
    air_tuple=('IceInclusions',trimesh.util.concatenate(inclusions),mat('ice_air',[1,1,1],1.0003,.018,100.),None)
    bubbles=[]
    for j in range(30):
        by=rng.uniform(bottom+.18,max(bottom+.19,top-.12)); br=float(orad(by)-wall)*.68; a=rng.uniform(0,2*np.pi); r=np.sqrt(rng.uniform())*br
        m=trimesh.creation.icosphere(subdivisions=1,radius=rng.uniform(.028,.075)); m.apply_translation([r*np.cos(a),by,r*np.sin(a)]); bubbles.append(m)
    bubble_tuple=('Bubbles',trimesh.util.concatenate(bubbles),mat('bubbles',[.99,.99,1],1.0,.06,100),None)
    defaults=meshes.copy(); extras=[]
    if drink.endswith('Ice'):defaults.extend([ice_tuple,air_tuple]);extras.append(bubble_tuple)
    elif drink=='champagne':defaults.append(bubble_tuple);extras.extend([ice_tuple,air_tuple])
    else:extras.extend([ice_tuple,air_tuple,bubble_tuple])
    return defaults,extras,{'id':name[:2],'name':name[3:],'category':kind,'heightM':round((hi+.05)/100,4),'widthM':round(max(base,max(outer[:,0]))*2/100,4),'defaultFill':drink,'fillOptions':['empty','water','waterIce','white','red','rose','champagne','whisky','whiskyIce','cocktail'],'model':f'{name[:2]}.glb','extras':f'{name[:2]}-extras.glb','liquidLevel':frac,'interiorProfile':[[round(float(y)/100,6),round(float(r)/100,6)] for r,y in inside], 'floorM':round(float(miny)/100,6),'rimM':round(float(inner_top)/100,6),'wallM':wall/100,'glassTint':tint,'preview':f'previews/{name[:2]}.png','lodModel':f'{name[:2]}-lod.glb','anchor':[0,0,0],'defaultIce':ice_count if drink.endswith('Ice') else 0,'capacityMl':round(float(np.trapezoid(np.pi*ri**2,ys))), 'materialRevision':'R03'}

def write_glb(path,meshes):
    data=bytearray(); views=[]; acc=[]; mats=[]; glmeshes=[]; nodes=[]
    def accessor(a,typ,component,target):
        while len(data)%4:data.append(0)
        off=len(data); data.extend(a.tobytes()); v=len(views);views.append({'buffer':0,'byteOffset':off,'byteLength':a.nbytes,'target':target}); d={'bufferView':v,'componentType':component,'count':len(a),'type':typ}
        if typ=='VEC3' and target==34962:d.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
        acc.append(d);return len(acc)-1
    for name,m,material,mask in meshes:
        faces=m.faces if mask is None else m.faces[mask]; ids,ind=np.unique(faces.ravel(),return_inverse=True); pos=(m.vertices[ids]/100).astype('<f4'); normal=m.vertex_normals[ids].astype('<f4'); idx=ind.astype('<u2') if len(ids)<65536 else ind.astype('<u4');
        a=accessor(pos,'VEC3',5126,34962); b=accessor(normal,'VEC3',5126,34962); c=accessor(idx,'SCALAR',5123 if idx.itemsize==2 else 5125,34963); mi=len(mats);mats.append(material); glmeshes.append({'name':name,'primitives':[{'attributes':{'POSITION':a,'NORMAL':b},'indices':c,'material':mi}]});nodes.append({'name':name,'mesh':len(glmeshes)-1})
    gltf={'asset':{'version':'2.0','generator':'FORMA GLASS parametric mesh builder'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':glmeshes,'materials':mats,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(data)}],'extensionsUsed':['KHR_materials_transmission','KHR_materials_ior','KHR_materials_volume']}
    js=json.dumps(gltf,separators=(',',':'),ensure_ascii=False).encode();js+=b' ' *((-len(js))%4);data+=b'\0'*((-len(data))%4); total=12+8+len(js)+8+len(data)
    path.write_bytes(struct.pack('<4sII',b'glTF',2,total)+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(data),b'BIN\0')+data)

if __name__=='__main__':
    manifest=[]
    for d in D:
        meshes,extras,meta=build_model(d);write_glb(OUT/meta['model'],meshes);write_glb(OUT/meta['extras'],extras)
        lodmesh,_,_=build_model(d,True);write_glb(OUT/meta['lodModel'],lodmesh);meta['lodTriangles']=sum(len(m.faces) if mask is None else int(mask.sum()) for _,m,_,mask in lodmesh);meta['triangles']=sum(len(m.faces) if mask is None else int(mask.sum()) for _,m,_,mask in meshes);manifest.append(meta)
        print(meta['name'],meta['triangles'], flush=True)
    (OUT/'catalog.json').write_text(json.dumps({'version':'3.0','units':'meters','items':manifest},ensure_ascii=False,indent=2))
