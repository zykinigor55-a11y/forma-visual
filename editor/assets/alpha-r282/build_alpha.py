import numpy as np, trimesh as tm, math, argparse, os
from pathlib import Path
from PIL import Image
from functools import lru_cache
from shapely.geometry import Polygon, box as rect
from shapely import constrained_delaunay_triangles
def triangulate(poly): return constrained_delaunay_triangles(poly).geoms

# All dimensions in metres. Z is up. +Y is the glazed entrance.
COL={'roof':(66,71,74,255),'seam':(42,47,50,255),'edge':(37,42,44,255),'frame':(32,36,37,255),'seal':(19,22,23,255),'glass':(180,198,206,27),'glass_edge':(96,123,126,150),'spacer':(92,97,96,255),'thermal':(44,45,43,255),'insulation':(199,183,141,255),'membrane':(77,81,80,255),'sheathing':(137,112,83,255),'concrete':(112,111,105,255),'wall':(53,58,58,255),'wood':(160,131,99,255),'timber':(184,158,124,255),'floor':(181,156,125,255),'base':(42,43,43,255),'sofa':(125,120,105,255),'rug':(185,178,162,255),'metal':(55,56,55,255),'earth':(218,215,207,255)}
WOOD_COLORS={'natural':(184,158,124,255),'thermo':(135,99,69,255),'smoked':(91,70,53,255),'grey':(143,140,132,255),'graphite':(53,58,58,255),'black':(34,35,35,255)}
COL.update({'lining':(191,164,129,255),'cushion':(200,191,173,255),'counter':(102,105,99,255),'cabinet':(107,117,99,255),'ceramic':(89,86,80,255),'stove':(32,34,35,255),'fireglass':(48,39,33,255),'flame':(204,107,39,255),'bedding':(224,215,198,255),'oak':(167,133,98,255)})
def set_colors(facade='graphite',lining='natural',deck='natural'):
 for key,color in [('wall',WOOD_COLORS[facade]),('lining',WOOD_COLORS[lining]),('floor',WOOD_COLORS[lining]),('wood',WOOD_COLORS[deck])]:
  COL[key]=color
  for i,delta in enumerate([-5,2,-2,5,0]):COL[key+str(i)]=tuple(max(0,min(255,x+delta)) for x in color[:3])+(255,)
set_colors()
# Procedural material textures, independently recolorable.
COL.update({'sofa':(142,140,126,255),'cushion':(201,193,177,255),'oak':(155,119,78,255),'ceramic':(72,73,70,255),'bedding':(222,216,204,255),'log':(115,79,49,255),'logend':(174,142,98,255),'leaf':(86,100,72,255)})
def kind(c):
 if c.startswith(('wall','lining','floor','wood')) or c in ('oak','timber','sheathing','log','logend'):return 'wood'
 if c in ('sofa','cushion','rug','bedding'):return 'cloth'
 return None
@lru_cache(maxsize=64)
def tex(c):
 if not kind(c):return None
 n=512;rng=np.random.default_rng(sum(ord(x) for x in c)+279);y,x=np.mgrid[0:n,0:n]/n
 def noise(h,w):
  a=Image.fromarray(np.uint8(rng.random((h,w))*255));return np.asarray(a.resize((n,n),Image.Resampling.BICUBIC))/255-.5
 if kind(c)=='wood':
  bend=.006*np.sin(y*12)+.004*np.sin(y*31+x*10)+.003*np.sin(y*55+x*14)
  grain=.028*np.sin((x+bend)*2*np.pi*36)+.022*np.sin((x+bend)*2*np.pi*83)+.013*np.sin((x+bend)*2*np.pi*139)+noise(12,155)*.075+noise(4,17)*.075+noise(65,180)*.05
 else:grain=.025*np.sin(x*2*np.pi*168)+.025*np.sin(y*2*np.pi*168)+noise(128,128)*.10+noise(12,12)*.035
 rgb=np.array(COL[c][:3],dtype=float);return Image.fromarray(np.uint8(np.clip(rgb[None,None,:]*(1+grain[:,:,None]),0,255)))
@lru_cache(maxsize=64)
def mat(c):
 t=tex(c);metal=.55 if c in ('roof','seam','edge','frame','metal','stove') else .0
 rough=.30 if c in ('roof','seam','frame','metal') else .12 if c=='glass' else .76 if kind(c) else .52
 return tm.visual.material.PBRMaterial(name=c,baseColorFactor=(255,255,255,255) if t else COL[c],baseColorTexture=t,metallicFactor=metal,roughnessFactor=rough,alphaMode='BLEND' if c in ('glass','glass_edge') else 'OPAQUE',doubleSided=True)
def uv_coords(m,c,n):
 v=m.vertices
 if c.startswith(('wall','lining')) and 'roof' not in n:return v[:,[0,2]]/[.45,1.8]
 if 'roof_lining' in n:return v[:,[1,2]]/[.45,1.8]
 if 'deck' in n or 'step' in n:return v[:,[1,0]]/[.45,1.8]
 if c.startswith('floor') or c in ('rug','bedding','cushion','sofa'):return v[:,[0,1]]/[.5,1.3]
 return np.column_stack(((v[:,0]+v[:,1]*.31)/.5,(v[:,2]+v[:,1]*.7)/1.8))
def rounded_box(extents,r):
 e=np.array(extents)/2;r=min(r,min(e)*.75);pts=[]
 for sx in (-1,1):
  for sy in (-1,1):
   for sz in (-1,1):
    sign=np.array([sx,sy,sz]);center=sign*(e-r)
    for a in np.linspace(0,np.pi/2,5):
     for b in np.linspace(0,np.pi/2,5):pts.append(center+sign*r*np.array([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)]))
 return tm.convex.convex_hull(np.array(pts))
class House:
 def __init__(self,w,d,r):
  self.w,self.d,self.r=w,d,r;self.e=.65;self.half=w/2+.22;self.peak=self.e+r;self.front=d/2+.05;self.scene=tm.Scene();self.meshes=[]
 def add(self,m,c,n):
  m.metadata['part']=n;m.visual=tm.visual.TextureVisuals(uv=uv_coords(m,c,n),material=mat(c));self.scene.add_geometry(m,node_name=f'{n}_{len(self.meshes)}');self.meshes.append((m,c));return m
 def box(self,xyz,center,c,n):
  if min(xyz)<=0:return
  r=.065 if n in ('seat_cushion','back_cushion','sofa_arm','sofa_base','sofa_back','loft_mattress','loft_pillow','loft_duvet') else .018 if n in ('dining_seat','dining_back','kitchen_front','kitchen_countertop','stair_tread','living_rug') else 0
  m=rounded_box(xyz,r) if r else tm.creation.box(extents=xyz);m.apply_translation(center);return self.add(m,c,n)
 def beam(self,a,b,width,depth,c,n):
  a,b=np.array(a),np.array(b);v=b-a;L=np.linalg.norm(v)
  if L<1e-6:return
  m=tm.creation.box(extents=[width,depth,L]);m.apply_transform(tm.geometry.align_vectors([0,0,1],v/L));m.apply_translation((a+b)/2);return self.add(m,c,n)
 def panel(self,poly,y,t,c,n):
  if not poly.is_valid:poly=poly.buffer(0)
  if poly.is_empty or poly.area<1e-6:return
  if poly.geom_type in ('MultiPolygon','GeometryCollection'):
   for p in poly.geoms:self.panel(p,y,t,c,n)
   return
  if poly.geom_type!='Polygon':return
  vs=[];fs=[]
  def tri(a,b,c):
   k=len(vs);vs.extend([a,b,c]);fs.append([k,k+1,k+2])
  for tr in triangulate(poly):
   if not poly.covers(tr):continue
   p=list(tr.exterior.coords)[:3]
   tri(*[(x,y,z) for x,z in p]);tri(*[(x,y-t,z) for x,z in p[::-1]])
  for ring in [poly.exterior,*poly.interiors]:
   pts=list(ring.coords)
   for a,b in zip(pts,pts[1:]):
    ax,az=a;bx,bz=b;tri((ax,y,az),(bx,y,bz),(bx,y-t,bz));tri((ax,y,az),(bx,y-t,bz),(ax,y-t,az))
  if fs:self.add(tm.Trimesh(vertices=vs,faces=fs,process=False),c,n)
 def roofpanel(self,poly,side,c,n,offset=0,thickness=.0):
  if poly.is_empty:return
  if poly.geom_type in ('MultiPolygon','GeometryCollection'):
   for v in poly.geoms:self.roofpanel(v,side,c,n,offset,thickness)
   return
  if poly.geom_type!='Polygon':return
  vs=[];fs=[];L=math.hypot(self.half,self.r)
  def conv(p,off=0):u,v=p;return (side*self.half*(1-u/L),v,self.e+self.r*u/L+offset+off)
  def tri(a,b,c):fs.append([len(vs),len(vs)+1,len(vs)+2]);vs.extend([a,b,c])
  for tr in triangulate(poly):
   if not poly.covers(tr):continue
   coords=list(tr.exterior.coords)[:3];tri(*[conv(v) for v in coords])
   if thickness:tri(*[conv(v,-thickness) for v in coords[::-1]])
  if thickness:
   for ring in [poly.exterior,*poly.interiors]:
    for a,b in zip(ring.coords,list(ring.coords)[1:]):tri(conv(a),conv(b),conv(b,-thickness));tri(conv(a),conv(b,-thickness),conv(a,-thickness))
  if fs:self.add(tm.Trimesh(vertices=vs,faces=fs,process=False),c,n)
 def folded(self,profile,a,b,c,n):
  vs=[];fs=[]
  for (x,z),(xx,zz) in zip(profile,profile[1:]):
   k=len(vs);vs.extend([(x,a,z),(xx,a,zz),(xx,b,zz),(x,b,z)]);fs.extend([(k,k+1,k+2),(k,k+2,k+3)])
  if fs:self.add(tm.Trimesh(vertices=vs,faces=fs,process=False),c,n)
 def profiled_strip(self,poly,side,y0,y1,z0,z1,part='standing_profiled_sheet',color='roof',blend=None):
  if poly.is_empty:return
  if hasattr(poly,'geoms'):
   for item in poly.geoms:self.profiled_strip(item,side,y0,y1,z0,z1,part,color,blend)
   return
  if poly.geom_type!='Polygon':return
  L=math.hypot(self.half,self.r);vs=[];fs=[]
  for tr in triangulate(poly):
   if not poly.covers(tr.representative_point()):continue
   k=len(vs)
   for u,v in list(tr.exterior.coords)[:3]:
    z=z0+(z1-z0)*(v-y0)/(y1-y0)
    if blend:
     u0,u1,end=blend;q=(u-u0)/(u1-u0);z=z*(1-q)+end*q
    vs.append((side*self.half*(1-u/L),v,self.e+self.r*u/L+z))
   a,b,c=map(np.array,vs[-3:]);fs.append((k,k+1,k+2) if np.cross(b-a,c-a)[2]>0 else (k,k+2,k+1))
  if fs:self.add(tm.Trimesh(vertices=vs,faces=fs,process=False),color,part)
 def rod(self,a,b,r,c,n):
  a,b=np.array(a),np.array(b);v=b-a;length=np.linalg.norm(v)
  if length<1e-6:return
  m=tm.creation.cylinder(radius=r,height=length,sections=12);m.apply_transform(tm.geometry.align_vectors([0,0,1],v/length));m.apply_translation((a+b)/2);self.add(m,c,n)
 def cylinder(self,r,h,center,c,n,sections=32):
  if h<=0:return
  m=tm.creation.cylinder(radius=r,height=h,sections=sections);m.apply_translation(center);return self.add(m,c,n)
 def build(self):
  w,d,r,H,e,p,f=self.w,self.d,self.r,self.half,self.e,self.peak,self.front
  # Actual aperture outlines, clearances to roof, structural floor and front gable.
  wall=Polygon([(-H,.49),(H,.49),(0,p-.13)])
  gb=e+r*.35;gt=p-.34;gh=H*(p-.13-gb)/(p-.13-.49)-.20
  door_top=min(gb-.20,2.85);dw=min(w*.76,2*(H*(p-.13-door_top)/(p-.13-.49)-.17));db=.49+.02
  door=rect(-dw/2,db,dw/2,door_top);gable=Polygon([(-gh,gb),(gh,gb),(0,gt)])
  # Wall cassettes with matching aperture cutouts through every layer.
  cl=wall.difference(door.union(gable))
  for yy,th,mat,tag in [(f-.023,.004,'edge','front_backing'),(f-.050,.015,'sheathing','front_sheathing'),(f-.065,.145,'insulation','front_insulated_wall')]:
   self.panel(cl,yy,th,mat,tag)
  for yy,th,mat,tag in [(-f+.024,.004,'edge','rear_backing'),(-f+.065,.015,'sheathing','rear_sheathing'),(-f+.210,.145,'insulation','rear_insulated_wall')]:
   # rear wall layers progress toward interior, as y increases
   self.panel(wall,yy,th,mat,tag)
  # Separate 20 mm cladding boards clipped to real apertures.
  for i,x in enumerate(np.arange(-H,H,.125)):
   strip=rect(x+.0025,.49,min(x+.1225,H),p)
   tone='wall'+str(i%5)
   self.panel(cl.intersection(strip),f,.020,tone,'front_cladding_board')
   self.panel(wall.intersection(strip),-f+.020,.020,tone,'rear_cladding_board')
   self.panel(cl.intersection(strip),f-.225,.014,'lining'+str(i%5),'front_inner_board')
   self.panel(wall.intersection(strip),-f+.239,.014,'lining'+str(i%5),'rear_inner_board')
  from shapely.ops import unary_union
  # Separate profile cross-sections, 6/14/4/14/6 IGU (44 mm nominal).
  # The geometry is a generic visual assembly, not an ALUTECH-certified section.
  def unit(cell,y,tag):
   pane=cell.buffer(-.012,join_style=2)
   if pane.is_empty or pane.area<.002:return
   gasket=cell.difference(pane)
   self.panel(gasket,y+.010,.012,'seal',tag+'_external_gasket')
   self.panel(gasket,y-.048,.012,'seal',tag+'_internal_gasket')
   edge=pane.difference(pane.buffer(-.012,join_style=2))
   # Distinct physical glass sheets and sealed inter-pane cavities.
   for off,th in [(0,.006),(.020,.004),(.038,.006)]:self.panel(pane,y-off,th,'glass',tag+'_pane')
   for off,th in [(.006,.014),(.024,.014)]:self.panel(edge,y-off,th,'spacer',tag+'_spacer')
   self.panel(cell.difference(cell.buffer(-.005,join_style=2)),y-.012,.036,'seal',tag+'_edge_seal')
  def profile(outline,inside,y,tag):
   ring=outline.difference(inside)
   self.panel(ring,y,.030,'frame',tag+'_outer_aluminium')
   self.panel(ring,y-.030,.024,'thermal',tag+'_thermal_break')
   self.panel(ring,y-.054,.050,'frame',tag+'_inner_aluminium')
  # A continuous dark installation joint and deep reveal eliminate bright gaps.
  def opening(aperture,tag):
   clear=aperture.buffer(-.014,join_style=2)
   self.panel(aperture.difference(clear),f-.024,.190,'seal',tag+'_installation_joint')
   inner=clear.buffer(-.063,join_style=2)
   profile(clear,inner,f-.067,tag+'_outer_frame')
   return inner
  n=max(2,2*math.ceil(dw/3.1));xs=[-dw/2+i*dw/n for i in range(1,n)]
  # Sliding leaves have independent perimeter extrusions, a rebate and two tracks.
  inner=opening(door,'sliding');bx0,bz0,bx1,bz1=inner.bounds
  span=(bx1-bx0)/n
  for i in range(n):
   x0=bx0+i*span+.002;x1=bx0+(i+1)*span-.002
   leaf=rect(x0,bz0+.002,x1,bz1-.002);clear=leaf.buffer(-.042,join_style=2)
   y=f-.075-(.020 if i in (n//2-1,n//2) else 0)
   profile(leaf,clear,y,'sliding_leaf');unit(clear,y-.011,'sliding_igu')
  for y in [f-.082,f-.115]:self.box((dw-.15,.012,.014),(0,y,db+.025),'metal','sliding_track')
  for x in [-.062,.062]:self.box((.021,.045,.18),(x,f-.041,min(1.43,door_top-.25)),'metal','handle')
  self.box((dw,.16,.045),(0,f-.015,db-.008),'edge','threshold')
  # Gable is a clipped grid with independent insulating units, not a glass sheet.
  inner=opening(gable,'gable');bars=[]
  cols=max(2,2*math.ceil(gh/1.45));rows=max(2,math.ceil((gt-gb)/1.5))
  for x in np.linspace(-gh,gh,cols+1)[1:-1]:bars.append(rect(x-.027,0,x+.027,p+1))
  for z in np.linspace(gb,gt,rows+1)[1:-1]:bars.append(rect(-H,z-.027,H,z+.027))
  grid=unary_union(bars);solid=inner.intersection(grid)
  self.panel(solid,f-.067,.030,'frame','gable_mullion_outer');self.panel(solid,f-.097,.024,'thermal','gable_mullion_thermal');self.panel(solid,f-.121,.050,'frame','gable_mullion_inner')
  cells=inner.difference(grid)
  for cell in (cells.geoms if hasattr(cells,'geoms') else [cells]):
   if cell.area>.004:unit(cell,f-.088,'gable_igu')
  # Front and rear end-wall visual framing: studs are clipped against real
  # openings. Headers and sill members support the glazing perimeter.
  for face_y,opaque,tag in [(f-.075,cl,'front_gable_stud'),(-f+.195,wall,'rear_gable_stud')]:
   for x in np.linspace(-H+.16,H-.16,max(3,math.ceil((2*H-.32)/.62)+1)):
    self.panel(opaque.intersection(rect(x-.032,.49,x+.032,p)),face_y,.115,'timber',tag)
   self.panel(opaque.intersection(rect(-H,.49,H,.56)),face_y,.115,'timber',tag+'_sill')
  for zz in [door_top,gb-.09]:
   self.panel(cl.intersection(rect(-dw/2-.10,zz,dw/2+.10,zz+.09)),f-.075,.115,'timber','gable_header_timber')
  # Roof framing bays at constant maximum visual pitch. Skylights fit BETWEEN rafters.
  L=math.hypot(H,r);D=d/2+.22;pitch=.47
  rafters=np.linspace(-d/2+.15,d/2-.15,max(3,math.ceil((d-.30)/.88)+1));holes=[]
  gaps=len(rafters)-1;bay_ids=sorted(set([max(0,min(gaps-1,int(gaps*.30))),max(0,min(gaps-1,int(gaps*.68)))]))
  for j in bay_ids:
   v=(rafters[j]+rafters[j+1])/2;ww=min(.60,(rafters[j+1]-rafters[j])-.20)
   if ww<.22:continue
   for u in [L*.23,L*.55]:holes.append(rect(u,v-ww/2,u+min(1.35,L*.20),v+ww/2))
  domain=rect(0,-D,L,D)
  stove_enabled=w>=5.5 and d>=6
  sx=min(1.65,w*.22);sy=0.;chimney_cut=Polygon()
  if stove_enabled:
   sy=min([(a+b)/2 for a,b in zip(rafters,rafters[1:])],key=lambda y:abs(y-d*.29))
   bay=min(b-a for a,b in zip(rafters,rafters[1:]));clear=min(.48,bay-.16)
   u=L*(1-sx/H);du=.27*L/H
   chimney_cut=rect(u-du,sy-clear/2,u+du,sy+clear/2)
   if not domain.contains(chimney_cut):stove_enabled=False;chimney_cut=Polygon()

  for side in [-1,1]:
   cuts=unary_union(holes) if side==-1 else chimney_cut;surf=domain.difference(cuts)
   # All layers share the identical real rooflight opening. Offsets measured
   # vertically for this visualization; no claim of specified thermal performance.
   for off,mat,tag in [(-.020,'membrane','roof_membrane'),(-.055,'sheathing','roof_sheathing'),(-.110,'membrane','roof_ventilation_lower')]:
    self.roofpanel(surf,side,mat,tag,off,{'standing_seam':.002,'roof_membrane':.002,'roof_sheathing':.018,'roof_ventilation_lower':.002,'roof_insulation_inner':.008,'roof_interior_finish':.015}[tag])
   self.roofpanel(surf,side,'lining','roof_lining_backing',-.330,.004)
   for k,v in enumerate(np.arange(-D,D,.135)):
    self.roofpanel(surf.intersection(rect(.04,v+.002,L-.04,min(v+.132,D))),side,'lining'+str(k%5),'roof_lining_board',-.335,.014)
   for ya,yb in zip(rafters,rafters[1:]):
    cavity=surf.intersection(rect(.12,ya+.065,L-.13,yb-.065))
    self.roofpanel(cavity,side,'insulation','roof_insulation_bay',-.11,.19)
   # MP-20R: 137.5 mm pitch, 18 mm normal height, 35 mm crest.
   k=L/H;period=.1375;profile=[(0,0),(.03375,0),(.05125,.018),(.08625,.018),(.10375,0),(.1375,0)]
   trimmed=unary_union([rect(q.bounds[0]-.045,q.bounds[1]-.035,q.bounds[2]+.045,q.bounds[3]+.035) for q in holes]) if side==-1 else chimney_cut
   metal_domain=domain.difference(trimmed);segments=[]
   for y in np.arange(-D,D,period):
    for (a,za),(b,zb) in zip(profile,profile[1:]):
     if y+a<D:
      segments.append((y+a,y+b,za,zb))
      self.profiled_strip(metal_domain.intersection(rect(.008,y+a,L-.025,min(y+b,D))),side,y+a,y+b,(.004+za)*k,(.004+zb)*k)
   for end in [-1,1]:
    yy=end*D;u0=.02;u1=L-.035
    self.roofpanel(rect(u0,min(yy,yy-end*.13),u1,max(yy,yy-end*.13)),side,'edge','verge_metal_top',.030*k,.001)
    v=[(side*H*(1-u/L),yy+end*.002,e+r*u/L+z) for u,z in [(u0,.030*k),(u1,.030*k),(u1,-.28),(u0,-.28)]]
    self.add(tm.Trimesh(vertices=v,faces=[(0,1,2),(0,2,3)],process=False),'edge','verge_metal_fascia')
    self.roofpanel(rect(u0,min(yy,yy-end*.025),u1,max(yy,yy-end*.025)),side,'edge','verge_return_hem',-.28,.001)
   ex=side*H;self.folded([(ex-side*.10,e+.10*r/H-.009*k),(ex,e-.009*k),(ex+side*.018,e-.047),(ex+side*.008,e-.065)],-D,D,'roof','eave_metal_drip')
   def pt(u,y,z=0):return(side*H*(1-u/L),y,e+r*u/L+z)
   for y in [-D+.04,D-.04]:self.beam(pt(0,y,-.16),pt(L,y,-.16),.075,.23,'edge','verge_substructure')
   self.roofpanel(rect(.008,-D,.14,D),side,'edge','eave_substructure',-.065,.19)
   if side==-1:
    for hole in holes:
     u0,v0,u1,v1=hole.bounds;clear=hole.buffer(-.067,join_style=2)
     self.roofpanel(hole.difference(clear),side,'frame','rooflight_frame',.071*k,.070*k)
     pane=clear.buffer(-.009,join_style=2)
     self.roofpanel(clear.difference(pane),side,'seal','rooflight_glazing_seal',.062*k,.016*k)
     for off,th in [(.056,.006),(.036,.004),(.018,.006)]:self.roofpanel(pane,side,'glass','rooflight_pane',off*k,th*k)
     # Trimmed headers and trimmers are parallel to the slope and fully below
     # the outer membrane; their section never pokes through the metal sheet.
     for a,b in [(u0-.105,u0),(u1,u1+.105)]:self.roofpanel(rect(a,v0-.065,b,v1+.065),side,'timber','rooflight_header',-.11,.19)
     for a,b in [(v0-.065,v0),(v1,v1+.065)]:self.roofpanel(rect(u0,a,u1,b),side,'timber','rooflight_trimmer',-.11,.19)
     # Continuous closed metal reveal along the exact aperture boundary.
     corners=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]
     def fold(a,b,low,high,tag,color='roof'):
      vs=[pt(*a,low*k),pt(*b,low*k),pt(*b,high*k),pt(*a,high*k)]
      self.add(tm.Trimesh(vertices=vs,faces=[(0,1,2),(0,2,3)],process=False),color,tag)
     for a,b in zip(corners,corners[1:]+corners[:1]):fold(a,b,-.35/k,.071,'rooflight_closed_reveal','frame')
     ext=.095;bottom=.16;top=.135;vL,vR=v0-ext,v1+ext
     for a,b in [(vL,v0),(v1,vR)]:
      self.roofpanel(rect(u0-.018,a,u1+.08,b),side,'roof','rooflight_side_gutter',.023*k,.001*k)
      outer=a if a<v0 else b;inner=b if a<v0 else a
      fold((u0-.018,inner),(u1+.08,inner),.023,.071,'rooflight_side_upstand')
      fold((u0-.018,outer),(u1+.08,outer),.023,.025,'rooflight_side_hem')
     self.roofpanel(rect(u1,vL,u1+top,vR),side,'roof','rooflight_head_flashing',.024*k,.001*k)
     fold((u1,v0),(u1,v1),.024,.071,'rooflight_head_upstand')
     apron_start=u0-bottom
     for ya,yb,za,zb in segments:
      a=max(ya,vL);b=min(yb,vR)
      if b-a<1e-7:continue
      for t0,t1 in zip(np.linspace(apron_start,u0,7)[:-1],np.linspace(apron_start,u0,7)[1:]):
       self.profiled_strip(rect(t0,a,t1,b),side,ya,yb,(.0052+za)*k,(.0052+zb)*k,'rooflight_profiled_apron','roof',(apron_start,u0,.048*k))
      # Thin hem matches the wave without crossing the sheet.
      def wav(v):return (.0052+za+(zb-za)*(v-ya)/(yb-ya))*k
      q0=pt(apron_start,a,wav(a));q1=pt(apron_start,b,wav(b))
      q2=pt(apron_start,b,wav(b)-.0008*k);q3=pt(apron_start,a,wav(a)-.0008*k)
      self.add(tm.Trimesh(vertices=[q0,q1,q2,q3],faces=[(0,1,2),(0,2,3)],process=False),'roof','rooflight_apron_toe_hem')
     fold((u0,v0),(u0,v1),.048,.071,'rooflight_sill_fold')
  cap=.19;zwing=p-cap*r/H+.035*L/H;ztop=p+.035*L/H
  ridge_section=[(-cap,zwing-.018),(-cap,zwing),(-.018,ztop),(0,ztop+.008),(.018,ztop),(cap,zwing),(cap,zwing-.018)]
  for a in np.arange(-D,D,1.9):self.folded(ridge_section,a,min(a+1.94,D),'edge','ridge_folded_cap')
  for y in [-D,D]:
   pts=[(x,y,z) for x,z in ridge_section[1:-1]]+[(cap,y,zwing-.035),(0,y,p-.005),(-cap,y,zwing-.035)]
   self.add(tm.Trimesh(vertices=pts,faces=[(0,1,6),(0,6,7),(1,2,6),(2,3,6),(3,4,5),(3,5,6)],process=False),'edge','ridge_end_closure')
  self.beam((0,-d/2,p-.27),(0,d/2,p-.27),.16,.22,'timber','ridge_timber')
  for y in rafters:
   for side in [-1,1]:
    foot=w/2-.16;fz=e+r*(1-foot/H)-.24
    self.beam((side*foot,y,fz),(0,y,p-.24),.12,.24,'timber','rafter')
    if fz>.49:self.box((.16,.13,fz-.46),(side*foot,y,(fz+.46)/2),'timber','rafter_bearing_block')
    self.box((.17,.17,.025),(side*foot,y,.49),'metal','rafter_base_connector')
   self.box((w-.18,.10,.20),(0,y,.40),'timber','floor_tie')
  # Low internal perimeter plinth encloses the bearing blocks at floor level.
  for side in [-1,1]:
   x=side*(w/2-.24);top=e+r*(1-abs(x)/H)-.24
   if top>.55:self.box((.13,d-.46,top-.548),(x,0,(top+.548)/2),'lining','internal_eave_plinth')
  # Platform, terrace and fixed physical board width.
  for i,x in enumerate(np.arange(-w/2+.20,w/2-.20,.16)):
   ww=min(.156,w/2-.20-x)
   if ww>.003:self.box((ww,d-.40,.055),(x+ww/2,0,.52),'floor'+str(i%5),'finished_floor_board')
  self.box((w-.14,d-.12,.022),(0,0,.475),'sheathing','floor_subfloor')
  self.box((w-.14,d-.12,.018),(0,0,.295),'sheathing','floor_bottom')
  for x in [-w/2+.10,w/2-.10]:self.box((.14,d-.1,.20),(x,0,.385),'timber','floor_rim')
  for y in [-d/2+.10,d/2-.10]:self.box((w-.18,.14,.20),(0,y,.385),'timber','floor_rim')
  for y in np.linspace(-d/2+.23,d/2-.23,max(2,math.ceil((d-.46)/.6)+1)):
   if min(abs(y-v) for v in rafters)>.095:self.box((w-.32,.065,.18),(0,y,.385),'timber','floor_joist')
  for x in np.linspace(-w/2+.2,w/2-.2,max(2,math.ceil(w/2.2)+1)):
   self.box((.18,d-.12,.12),(x,0,.235),'base','foundation_beam')
   for y in np.linspace(-d/2+.25,d/2-.25,max(2,math.ceil(d/2.4)+1)):
    self.box((.26,.26,.12),(x,y,.06),'concrete','support_foot');self.box((.16,.16,.12),(x,y,.15),'base','support_post')
  dep=max(1.6,min(2.5,d*.23));tw=w+.44;y0=d/2+.065;end=y0+dep;deck_top=.51
  count=math.ceil(dep/.145);bp=dep/count
  for i in range(count):self.box((tw,bp-.006,.032),(0,y0+(i+.5)*bp,deck_top-.016),'wood'+str(i%5),'deck_board')
  for y in [y0+.07,end-.07]:self.box((tw-.045,.10,.17),(0,y,deck_top-.117),'wood','deck_rim_beam')
  for x in [-tw/2+.04,tw/2-.04]:self.box((.065,dep,.17),(x,y0+dep/2,deck_top-.117),'wood','deck_side_rim')
  for x in np.linspace(-tw/2+.10,tw/2-.10,max(2,math.ceil(tw/.48)+1)):self.box((.065,dep-.15,.14),(x,y0+dep/2,deck_top-.102),'timber','deck_joist')
  for y in [y0+.20,end-.21]:
   self.box((tw-.18,.14,.12),(0,y,.27),'wood','deck_bearer')
   for x in np.linspace(-tw/2+.24,tw/2-.24,max(2,math.ceil(tw/2)+1)):
    self.box((.25,.25,.10),(x,y,.05),'concrete','deck_pier');self.box((.13,.13,.11),(x,y,.155),'base','deck_support');self.box((.18,.18,.018),(x,y,.216),'metal','deck_support_cap')
  self.box((tw,.026,.188),(0,end-.013,deck_top-.125),'wood','fascia')
  stair_w=min(1.45,tw*.40);stair_sx=-tw/2+stair_w/2+.16;going=.32;rise=deck_top/3
  for i in range(2):
   level=deck_top-(i+1)*rise;cy=end+(i+.5)*going
   for j in range(2):self.box((stair_w,.157,.038),(stair_sx,cy+(j-.5)*.16,level-.019),'wood'+str(j),'step_tread')
   self.box((stair_w-.06,.032,rise-.038),(stair_sx,cy+going/2-.016,level-rise/2-.019),'wood','step_riser')
   for x in [stair_sx-stair_w*.39,stair_sx+stair_w*.39]:self.box((.10,.29,max(.035,level-.10)),(x,cy,(level+.024)/2),'timber','step_support_frame')
  for x in [stair_sx-stair_w*.39,stair_sx+stair_w*.39]:self.box((.19,.25,.08),(x,end+going*1.5,.04),'concrete','step_footing')
  # Partial loft, with clearance measured inside roof envelope.
  mz=min(3.0,e+r*.47);mw=2*(H*(1-(mz+.94-e)/r)-.20)
  # Provide a straight stair only if its run and roof clearance fit.
  rise_floor=mz+.07-.548;steps=max(1,math.ceil(rise_floor/.185));run=(steps-1)*.25
  if mw>=1.65 and d>4.5 and d*.61-.70>=run:
   md=d*.39;yy=-d/2+.35+md/2;self.box((mw,md,.14),(0,yy,mz),'timber','loft');rail_y=yy+md/2
   for by in np.linspace(yy-md/2+.08,yy+md/2-.08,max(2,math.ceil(md/.6)+1)):self.box((mw,.07,.18),(0,by,mz-.14),'timber','loft_joist')
   for x in [-mw/2+.10,mw/2-.10]:
    self.box((.13,md,.20),(x,yy,mz-.19),'timber','loft_ledger')
    for y in [yy-md/2+.14,yy+md/2-.14]:self.box((.12,.12,mz-.34-.548),(x,y,(mz-.34+.548)/2),'timber','loft_post')
   if mw>=1.9 and md>=2.4:
    bed_y=yy-md/2+1.12;bed_z=mz+.07
    self.box((1.45,2.0,.13),(0,bed_y,bed_z+.065),'oak','loft_bed_base');self.box((1.43,1.98,.17),(0,bed_y,bed_z+.215),'bedding','loft_mattress');self.box((1.40,1.43,.045),(0,bed_y+.24,bed_z+.322),'cushion','loft_duvet')
    for px in [-.35,.35]:self.box((.58,.40,.11),(px,bed_y-.69,bed_z+.35),'bedding','loft_pillow')
   stair_w=.85;stair_x=0.;stair_top=mz+.07;step_h=rise_floor/steps
   for i in range(1,steps):
    y=rail_y+(steps-i-.5)*.25;z=.548+i*step_h
    self.box((stair_w,.25,.045),(stair_x,y,z-.0225),'timber','stair_tread')
   for x in [-.36,.36]:
    self.beam((x,rail_y+run+.125,.51),(x,rail_y,stair_top-.14),.055,.16,'metal','stair_stringer')
    self.beam((x,rail_y+(steps-1-.5)*.25,.548+step_h+.90),(x,rail_y,stair_top+.90),.045,.045,'oak','stair_handrail')
    for i in range(1,steps):
     sy2=rail_y+(steps-i-.5)*.25;zz=.548+i*step_h
     self.box((.022,.022,.90),(x,sy2,zz+.45),'metal','stair_baluster')
     self.box((.10,.13,.02),(x,sy2,zz-.055),'metal','stair_tread_bracket')
   for x0,x1 in [(-mw/2,-stair_w/2),(stair_w/2,mw/2)]:
    if x1-x0>.05:
     self.box((x1-x0,.05,.05),((x0+x1)/2,rail_y,mz+.95),'metal','rail')
     for x in np.linspace(x0+.025,x1-.025,max(2,math.ceil((x1-x0)/.115)+1)):self.box((.033,.033,.88),(x,rail_y,mz+.49),'metal','baluster')
  if w>=6.5 and d>=7:
   ly=d*.30;lx=-min(1.55,w*.21)
   self.box((1.90,1.42,.022),(lx,ly,.56),'rug','living_rug')
   self.box((2.02,.86,.27),(lx,ly-.35,.72),'sofa','sofa_base')
   self.box((2.02,.19,.53),(lx,ly-.69,.99),'sofa','sofa_back')
   for i in [-1,0,1]:
    self.box((.58,.65,.14),(lx+i*.59,ly-.29,.90),'cushion','seat_cushion')
    self.box((.56,.14,.38),(lx+i*.59,ly-.60,1.12),'cushion','back_cushion')
   for x in [lx-.94,lx+.94]:self.box((.14,.86,.40),(x,ly-.35,.91),'sofa','sofa_arm')
   self.cylinder(.36,.055,(lx,ly+.55,.96),'oak','coffee_table');self.cylinder(.065,.38,(lx,ly+.55,.76),'metal','coffee_table_leg');self.cylinder(.25,.025,(lx,ly+.55,.57),'metal','coffee_table_base')
   self.box((.23,.16,.035),(lx+.12,ly+.55,1.005),'bedding','book');self.cylinder(.045,.09,(lx-.12,ly+.55,1.035),'ceramic','cup')
   for xx in [lx-.82,lx+.82]:
    for yy in [ly-.64,ly-.08]:self.cylinder(.035,.075,(xx,yy,.58),'metal','sofa_foot')
   for xx,angle in [(lx-.64,-.18),(lx+.64,.18)]:
    m=rounded_box((.38,.13,.36),.065);m.apply_transform(tm.transformations.rotation_matrix(angle,[0,1,0]));m.apply_translation((xx,ly-.48,1.13));self.add(m,'sofa','accent_pillow')
   self.cylinder(.075,.19,(lx+.14,ly+.56,1.09),'ceramic','table_vase')
   for j in range(5):
    a=j*2.4;self.beam((lx+.14,ly+.56,1.15),(lx+.14+.12*math.cos(a),ly+.56+.12*math.sin(a),1.37),.012,.012,'leaf','vase_stem')
  if w>=6 and d>=7:
   ky=-d/2+.63 if w<7.5 or d<9 else -d/2+2.10
   for i in range(4):
    x=-1.05+i*.70;self.box((.694,.60,.82),(x,ky,.96),'cabinet','kitchen_carcass');self.box((.685,.025,.66),(x,ky+.313,1.02),'cabinet','kitchen_front');self.box((.22,.025,.022),(x,ky+.334,1.29),'metal','kitchen_pull')
   self.box((2.83,.64,.04),(0,ky,1.40),'counter','kitchen_countertop');self.box((.47,.40,.018),(-.95,ky,1.428),'metal','sink_rim');self.box((.35,.27,.016),(-.95,ky,1.440),'ceramic','sink_bowl');self.cylinder(.018,.24,(-.95,ky-.21,1.55),'metal','tap');self.beam((-.95,ky-.21,1.66),(-.95,ky-.05,1.66),.025,.025,'metal','tap_spout');self.box((.49,.47,.02),(1.0,ky,1.429),'stove','cooktop');self.box((.57,.026,.51),(.35,ky+.341,1.04),'stove','oven_face');self.box((.49,.014,.34),(.35,ky+.359,1.00),'fireglass','oven_glass');self.box((.44,.036,.027),(.35,ky+.377,1.25),'metal','oven_handle')
   for x in [.88,1.12]:
    for y in [ky-.10,ky+.10]:self.cylinder(.085,.008,(x,y,1.444),'metal','cooktop_zone')
  if w>=7.5 and d>=9:
   py=-d/2+1.72;bh=2.15;xb=1.30;xl=-1.42
   self.box((xb-xl,.10,bh),((xl+xb)/2,py,.548+bh/2),'lining','bathroom_front_partition')
   self.box((.10,1.45,bh),(xl,py-.76,.548+bh/2),'lining','bathroom_left_partition')
   ylo=py-1.45;yhi=py;dy0=ylo+.24;dy1=dy0+.79
   for a,b in [(ylo,dy0),(dy1,yhi)]:self.box((.10,b-a,bh),(xb,(a+b)/2,.548+bh/2),'lining','bathroom_side_partition')
   self.box((.10,dy1-dy0,.13),(xb,(dy0+dy1)/2,.548+bh-.065),'lining','bathroom_door_header')
   for y in [dy0+.023,dy1-.023]:self.box((.125,.046,2.02),(xb,y,.548+1.01),'oak','interior_door_jamb')
   self.box((.125,dy1-dy0,.046),(xb,(dy0+dy1)/2,2.545),'oak','interior_door_head')
   self.box((.042,dy1-dy0-.052,1.965),(xb+.012,(dy0+dy1)/2,1.542),'oak','interior_door_leaf')
   self.rod((xb+.04,dy1-.105,1.58),(xb+.10,dy1-.105,1.58),.012,'metal','interior_door_handle_stem');self.rod((xb+.10,dy1-.105,1.58),(xb+.10,dy1-.235,1.58),.012,'metal','interior_door_lever')
   self.box((.82,.82,.06),(-.72,py-.93,.58),'ceramic','bathroom_shower_tray');self.box((.012,.78,1.85),(-.28,py-.93,1.51),'glass','bathroom_shower_screen')
   self.box((.48,.65,.38),(.62,py-1.02,.76),'bedding','bathroom_wc');self.box((.40,.17,.42),(.62,py-1.30,1.08),'bedding','bathroom_cistern')
   self.box((2.72,.028,.52),(0,ky-.33,1.68),'ceramic','kitchen_backsplash')
   self.box((2.78,.52,.085),(0,ky-.02,.59),'stove','kitchen_toekick')
   self.box((2.15,.22,.038),(-.22,ky-.22,1.99),'oak','kitchen_open_shelf')
   for x in [-.93,-.62,.28]:self.cylinder(.048,.12,(x,ky-.20,2.07),'bedding','kitchen_cup')
  if w>=7 and d>=8:
   tx=min(1.5,w*.20);ty=-d*.19
   self.cylinder(.48,.045,(tx,ty,1.29),'oak','dining_table');self.cylinder(.065,.70,(tx,ty,.91),'metal','dining_pedestal');self.cylinder(.29,.035,(tx,ty,.575),'metal','dining_base')
   for sign in [-1,1]:
    yy=ty+sign*.73;self.box((.43,.43,.075),(tx,yy,1.01),'cushion','dining_seat');self.box((.43,.07,.37),(tx,yy+sign*.18,1.24),'oak','dining_back')
    for xx in [tx-.16,tx+.16]:
     for y in [yy-.16,yy+.16]:self.box((.035,.035,.43),(xx,y,.77),'metal','dining_leg')
  if stove_enabled:
   # Visual appliance only; fire clearances require project-specific design.
   self.box((.94,.98,.035),(sx,sy,.567),'ceramic','stove_hearth');self.cylinder(.26,.86,(sx,sy,1.055),'stove','stove_body');self.cylinder(.275,.055,(sx,sy,1.51),'stove','stove_top')
   self.box((.30,.034,.39),(sx,sy+.245,1.05),'edge','stove_door_frame');self.box((.25,.036,.34),(sx,sy+.266,1.05),'fireglass','stove_door_glass');self.box((.023,.047,.18),(sx+.16,sy+.28,1.05),'metal','stove_handle');self.box((.12,.009,.08),(sx,sy+.286,1.02),'flame','stove_fire_visual');self.cylinder(.28,.025,(sx,sy,.646),'edge','stove_base_ring');self.cylinder(.265,.024,(sx,sy,1.54),'edge','stove_top_ring')
   if w>=7 and d>=8:
    xx=sx-.66;yy=sy-.28;self.box((.43,.34,.035),(xx,yy,.57),'metal','log_tray')
    for j in range(3):
     for k in range(3-j):
      x=xx+(k-(2-j)/2)*.12;z=.63+j*.10;m=tm.creation.cylinder(radius=.052,height=.30,sections=12);m.apply_transform(tm.transformations.rotation_matrix(math.pi/2,[1,0,0]));m.apply_translation((x,yy,z));self.add(m,'log','firewood')
      m=tm.creation.cylinder(radius=.049,height=.004,sections=16);m.apply_transform(tm.transformations.rotation_matrix(math.pi/2,[1,0,0]));m.apply_translation((x,yy+.152,z));self.add(m,'logend','firewood_end')
   roof_z=e+r*(1-sx/H);flue_top=p+.75
   self.cylinder(.075,roof_z-1.54-.37,(sx,sy,(roof_z-.37+1.54)/2),'stove','stove_single_flue');self.cylinder(.13,flue_top-roof_z+.44,(sx,sy,(flue_top+roof_z-.44)/2),'stove','stove_insulated_flue')
   u=L*(1-sx/H);pipe_hole=Polygon([(u+.137*L/H*math.cos(t),sy+.137*math.sin(t)) for t in np.linspace(0,2*math.pi,65)]);collar=chimney_cut.buffer(.12,join_style=2).difference(pipe_hole);self.roofpanel(collar,1,'edge','chimney_flashing',.045,.04);self.cylinder(.19,.035,(sx,sy,flue_top+.08),'edge','chimney_cap')
   for a in [0,2*math.pi/3,4*math.pi/3]:self.cylinder(.009,.10,(sx+.107*math.cos(a),sy+.107*math.sin(a),flue_top+.035),'edge','chimney_cap_support')
   for z in np.arange(roof_z+.20,flue_top-.12,1.0):self.cylinder(.137,.045,(sx,sy,z),'metal','chimney_socket_band')
   self.cylinder(.166,.045,(sx,sy,roof_z+.22),'edge','chimney_storm_collar')
   if flue_top-roof_z>1.2:
    cz=flue_top-.36;self.cylinder(.145,.065,(sx,sy,cz),'metal','chimney_guy_clamp')
    near=sorted(rafters,key=lambda y:abs(y-sy))
    for x,y in [(max(.22,sx-.95),near[0]),(min(H-.30,sx+.85),near[1]),(max(.22,sx-.65),min(rafters,key=lambda y:abs(y-(sy-1.6))))]:
     az=e+r*(1-x/H)+.065;self.box((.115,.12,.028),(x,y,az),'metal','chimney_guy_anchor');self.rod((sx,sy,cz),(x,y,az+.035),.005,'metal','chimney_guy_cable')
     a=np.array([sx,sy,cz]);b=np.array([x,y,az+.035]);self.rod(b+(a-b)*.12,b+(a-b)*.20,.010,'metal','chimney_turnbuckle')
  if d>=6:
   for yy in [d*.20,d*.36]:
    z=min(3.35,p-.95);self.cylinder(.009,max(.08,p-.38-z),(0,yy,(p-.38+z)/2),'metal','pendant_cord');self.cylinder(.16,.18,(0,yy,z-.09),'ceramic','pendant_shade');self.cylinder(.135,.012,(0,yy,z-.185),'bedding','pendant_diffuser')
  return self

def render(h,out):
 import vtk
 from vtk.util.numpy_support import numpy_to_vtk,numpy_to_vtkIdTypeArray
 ren=vtk.vtkRenderer();ren.SetBackground(.91,.92,.92);ren.SetBackground2(.73,.77,.80);ren.GradientBackgroundOn()
 rw=vtk.vtkRenderWindow();rw.SetOffScreenRendering(1);rw.SetSize(1300,900);rw.SetMultiSamples(0);rw.AddRenderer(ren)
 actors=[]
 batches={}
 for m,c in h.meshes:
  part=m.metadata.get('part','');hide=(part.startswith(('front_','rear_','cladding_','gable_','sliding_','rooflight_','standing_','roof_','seam_','verge','eave','ridge','finished_floor','floor_subfloor','floor_bottom','deck_board','fascia')) and not part.startswith(('rooflight_header','rooflight_trimmer','ridge_timber','front_gable_stud','rear_gable_stud','gable_header_timber')))
  batches.setdefault((c,hide),[]).append(m)
 for (c,hide),ms in batches.items():
  uv=np.vstack([mm.visual.uv for mm in ms]);m=tm.util.concatenate(ms);m.metadata['part']='roof_hidden' if hide else 'visible'
  if c=='glass' and 'glass' not in COL:continue
  pts=vtk.vtkPoints();pts.SetData(numpy_to_vtk(np.asarray(m.vertices,dtype=np.float32),deep=True));cells=vtk.vtkCellArray();f=np.asarray(m.faces,dtype=np.int64);cells.SetCells(len(f),numpy_to_vtkIdTypeArray(np.column_stack([np.full(len(f),3),f]).ravel(),deep=True));pd=vtk.vtkPolyData();pd.SetPoints(pts);pd.SetPolys(cells);tc=numpy_to_vtk(np.asarray(uv,dtype=np.float32),deep=True);tc.SetNumberOfComponents(2);pd.GetPointData().SetTCoords(tc);norm=vtk.vtkPolyDataNormals();norm.SetInputData(pd);norm.ConsistencyOn();norm.AutoOrientNormalsOn();norm.SplittingOn();norm.SetFeatureAngle(35);mapper=vtk.vtkPolyDataMapper();mapper.SetInputConnection(norm.GetOutputPort());a=vtk.vtkActor();a.SetMapper(mapper);pr=a.GetProperty();pr.SetColor(*(np.array(COL[c][:3])/255));pr.SetAmbient(.37);pr.SetDiffuse(.72);pr.SetSpecular(.58 if c=='glass' else .32 if c in ('roof','seam','frame','metal') else .08);pr.SetSpecularPower(75 if c=='glass' else 35);pr.SetOpacity(COL[c][3]/255);pr.SetInterpolationToPhong();
  ti=tex(c)
  if ti is not None:
   im=vtk.vtkImageData();im.SetDimensions(ti.width,ti.height,1);sc=numpy_to_vtk(np.ascontiguousarray(np.asarray(ti)[::-1]).reshape(-1,3),deep=True);sc.SetNumberOfComponents(3);im.GetPointData().SetScalars(sc);tx=vtk.vtkTexture();tx.SetInputData(im);tx.InterpolateOn();tx.MipmapOn();tx.RepeatOn();a.SetTexture(tx);pr.SetColor(1,1,1)
  ren.AddActor(a);actors.append((a,m.metadata.get('part',''),c))
 plane=vtk.vtkPlaneSource();plane.SetOrigin(-100,-100,-.015);plane.SetPoint1(100,-100,-.015);plane.SetPoint2(-100,100,-.015);mapper=vtk.vtkPolyDataMapper();mapper.SetInputConnection(plane.GetOutputPort());a=vtk.vtkActor();a.SetMapper(mapper);a.GetProperty().SetColor(.78,.78,.75);ren.AddActor(a)
 ren.SetUseDepthPeeling(1);ren.SetMaximumNumberOfPeels(16);ren.SetOcclusionRatio(.08);rw.SetAlphaBitPlanes(1);ren.SetUseSSAO(True);ren.SetSSAORadius(.20);ren.SetSSAOBias(.025);ren.SetSSAOKernelSize(24);ren.SetSSAOBlur(True);ren.SetUseFXAA(True)
 ren.AutomaticLightCreationOff()
 for pos,power in [((-8,11,15),1.0),((10,5,8),.52),((0,-10,12),.40)]:
  light=vtk.vtkLight();light.SetLightTypeToSceneLight();light.SetPosition(*pos);light.SetFocalPoint(0,0,2);light.SetIntensity(power);ren.AddLight(light)
 cam=ren.GetActiveCamera();cam.SetViewUp(0,0,1);cam.SetViewAngle(36)
 w,d,p=h.w,h.d,h.peak
 views=[('01_front', (0,d*2.1,p*.56),(0,d*.20,p*.48)),('02_corner',(w*1.95,d*1.72,p*.80),(0,d*.08,p*.42)),('03_roof',(-w*2.00,d*1.55,p*1.13),(0,d*.06,p*.42)),('04_window',(w*.15,d*.5+4.4,2.0),(0,d*.5,2.1)),('05_structure',(w*1.7,d*1.55,p*1.1),(0,0,p*.42)),('06_window_detail',(.55,d*.5+1.6,1.6),(0,d*.5,1.5)),('07_interior',(w*.15,d/2-.40,1.82),(-w*.11,-d*.24,1.73)),('08_stove',(-.60,d*.46,1.82),(min(1.65,w*.22),d*.29,1.35)),('10_living',(.1,-d*.07,1.82),(-w*.12,d*.42,1.28)),('09_rear',(w*1.5,-d*1.6,p*.65),(0,0,p*.42))]
 views=[v for v in views if v[0] in ('03_roof',)]
 views.append(('15_eave_detail',(-h.half-2.0,h.d*.26+1.6,2.1),(-h.half+.11,h.d*.26,.70)))
 rooflights=[m for m,c in h.meshes if m.metadata.get('part')=='rooflight_frame']
 if rooflights:
  x,y,z=rooflights[0].bounds.mean(axis=0)
  views.append(('14_rooflight_detail',(x-3.1,y+1.6,z+2.6),(x,y,z)))
 for name,pos,target in views:
  for actor,part,c in actors:
   hide=name=='05_structure' and (part.startswith(('front_','rear_','cladding_','gable_','sliding_','rooflight_','standing_','roof_','seam_','verge','eave','ridge','finished_floor','floor_subfloor','floor_bottom','deck_board','fascia')) and not part.startswith(('rooflight_header','rooflight_trimmer','ridge_timber','front_gable_stud','rear_gable_stud','gable_header_timber')))
   actor.SetVisibility(not hide)
  cam.SetViewAngle(72 if name in ('07_interior','08_stove','10_living','11_kitchen') else 36);cam.SetPosition(*pos);cam.SetFocalPoint(*target);ren.ResetCameraClippingRange();rw.Render();filt=vtk.vtkWindowToImageFilter();filt.SetInput(rw);filt.Update();wr=vtk.vtkPNGWriter();wr.SetFileName(str(out/(name+'.png')));wr.SetInputConnection(filt.GetOutputPort());wr.Write()

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--width',type=float,default=7.5);p.add_argument('--length',type=float,default=9.5);p.add_argument('--rise',type=float,default=5.93);p.add_argument('--out',default=str(Path(__file__).parent));p.add_argument('--no-render',action='store_true');p.add_argument('--facade',choices=WOOD_COLORS,default='graphite');p.add_argument('--lining',choices=WOOD_COLORS,default='natural');p.add_argument('--deck',choices=WOOD_COLORS,default='natural');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
 if not(4<=a.width<=16 and 4<=a.length<=24 and 4.2<=a.rise<=8):p.error('preview range: width 4–16, length 4–24, rise 4.2–8 m')
 set_colors(a.facade,a.lining,a.deck);tex.cache_clear();mat.cache_clear()
 h=House(a.width,a.length,a.rise).build();
 # Material/part batches retain every board as separate mesh geometry but limit draw calls.
 batches={}
 for m,c in h.meshes:batches.setdefault((m.metadata['part'],c),[]).append(m)
 export=tm.Scene()
 for (part,c),ms in batches.items():
  uv=np.vstack([m.visual.uv for m in ms]);m=tm.util.concatenate(ms);m.visual=tm.visual.TextureVisuals(uv=uv,material=mat(c));export.add_geometry(m,node_name=part+'_'+c)
 (out/'ALFA_R282.glb').write_bytes(export.export(file_type='glb'));print('batches',len(batches),flush=True);print('meshes',len(h.meshes),'bounds',h.scene.bounds,flush=True)
 if not a.no_render:render(h,out)
