# Cedar V14 editorial source scene; run with Blender --background --python this.py
import bpy, math, random, json, os
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi
R=random.Random(2315)
ROOT=Path.cwd()
AS=ROOT/'editor/assets/landscape-models'
OUT=Path(os.environ.get('CEDAR_OUTPUT','output/cedar-editorial-15')); OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.unit_settings.system='METRIC'
def coll(name):
 c=bpy.data.collections.new(name);S.collection.children.link(c);return c
HOUSE=coll('01 | Cedar V14 original')
GARDEN=coll('02 | One continuous garden')
TREES=coll('03 | Mature woodland instances')
FURN=coll('04 | Garden furniture')
DETAIL=coll('05 | Proposed snow guards and two rain chains - inspect')
LIFE=coll('06 | Lifestyle placeholders - replace or refine in Banana')
CAM=coll('07 | Editorial cameras')
def move(o,c):
 for old in list(o.users_collection):old.objects.unlink(o)
 c.objects.link(o);return o
def mat(n,rgb):
 m=bpy.data.materials.new(n);m.diffuse_color=(*rgb,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*rgb,1);return m
grass=mat('Mixed lawn - muted olive',(.24,.31,.16)); stone=mat('Warm grey natural stone',(.45,.44,.40)); gravel=mat('Mineral gravel',(.38,.37,.33)); dark=mat('Graphite metal',(.075,.085,.09)); copper=mat('Dark aged copper',(.20,.13,.09)); water=mat('Pond water - neutral source',(.12,.22,.21)); bark=mat('Oak bark',(.24,.18,.13)); moss=mat('Subdued moss',(.23,.29,.12)); fur=mat('Squirrel russet',(.45,.22,.095)); cream=mat('Linen',(.7,.66,.57)); coat=mat('Stone cashmere',(.48,.43,.35)); skin=mat('Skin proxy',(.56,.36,.25)); tire=mat('Tire',(.025,.025,.025)); glass=mat('Car glazing',(.12,.17,.19))
def box(n,p,d,m,c=GARDEN,bevel=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=move(bpy.context.object,c);o.name=n;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bevel:mod=o.modifiers.new('Soft manufactured edge','BEVEL');mod.width=bevel;mod.segments=3
 return o
def ell(n,p,sc,m,c=GARDEN):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,location=p);o=move(bpy.context.object,c);o.name=n;o.scale=sc;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def rod(n,a,b,r,m,c=DETAIL):
 a,b=Vector(a),Vector(b);v=b-a
 bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=v.length,location=(a+b)/2);o=move(bpy.context.object,c);o.name=n;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();o.data.materials.append(m);return o
def bbox(objs):
 pts=[o.matrix_world@Vector(v) for o in objs if o.type=='MESH' for v in o.bound_box]
 if not pts:raise RuntimeError('No meshes')
 return Vector(tuple(min(v[i] for v in pts) for i in range(3))),Vector(tuple(max(v[i] for v in pts) for i in range(3)))
def load(file):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(AS/file));bpy.context.view_layer.update();return list(set(bpy.data.objects)-before)
house=load('cedar-house-v14-web.glb');lo,hi=bbox(house);offset=Vector(((lo.x+hi.x)/2,(lo.y+hi.y)/2,lo.z))
for o in house:
 if o.parent not in house:o.location-=offset
 move(o,HOUSE)
bpy.context.view_layer.update();lo,hi=bbox(house);w,d,h=hi-lo
if not (5<w<40 and 5<d<40 and 3<h<25):raise RuntimeError(f'Unexpected house dimensions {w,d,h}')
S['House source']='cedar-house-v14-web.glb; original geometry preserved, translation only'
S['Review']='Front assumed -Y per FORMA glTF conversion. Proposed snow guards and extra chains are separate editable geometry; inspect attachment and actual existing hardware before production.'
def hit(x,y):
 ok,p,n,i,o,mt=S.ray_cast(bpy.context.evaluated_depsgraph_get(),Vector((x,y,h+10)),Vector((0,0,-1)))
 return (p,n,o) if ok else None
# Sample roof surfaces before adding ground/trees. Only high sloping source faces qualify.
roof=[]
for sy in [-1,1]:
 for j in range(1,21):
  x=lo.x+w*j/21
  candidates=[]
  for k in range(1,20):
   y=sy*(d/2-k*d/48)
   q=hit(x,y)
   if q and q[0].z>h*.35 and .35<q[1].z<.995:candidates.append(q[0])
  if candidates:roof.append((sy,j,candidates[0]))
# Tubular snow guards: short runs following sampled eave slope, on actual roof hits.
runs=[]
for sy in [-1,1]:
 row=[(j,p) for s,j,p in roof if s==sy]
 for (j,a),(k,b) in zip(row,row[1:]):
  if k-j!=1 or abs(a.z-b.z)>.30 or abs(a.y-b.y)>.35:continue
  for z in [.13,.25]:rod('Proposed graphite snow guard rail',a+Vector((0,0,z)),b+Vector((0,0,z)),.022,dark)
  rod('Proposed snow guard bracket',a,a+Vector((0,0,.25)),.027,dark)
  runs.append([list(a),list(b)])
# Two candidate chain locations at ends of front lower eave; inspect existing chains in source.
front=[(j,p) for sy,j,p in roof if sy==-1]
chains=[]
if len(front)>=2:
 for idx,(j,p) in enumerate([front[0],front[-1]],1):
  x,y,z=p; y-=.13
  rod('Candidate chain '+str(idx)+' gutter outlet', (x,y,z+.03),(x,y,z-.12),.046,dark)
  for k in range(max(1,int((z-.24)/.105))):
   bpy.ops.mesh.primitive_torus_add(major_segments=12,minor_segments=6,location=(x,y,z-.17-k*.105),major_radius=.038,minor_radius=.007,rotation=(pi/2,0,(k%2)*pi/2));o=move(bpy.context.object,DETAIL);o.name=f'Candidate chain {idx} link {k:02}';o.scale=(.78,1.42,1);o.data.materials.append(copper)
  chains.append([x,y,z])
box('Site lawn',(0,0,-.17),(100,100,.32),grass)
# stepping stones and driveway, preserve one coherent site across all cameras
for i in range(16):
 y=-d/2-1.0-i*.91;box(f'Entry slab {i+1}',(-2.0,y,.018),(1.6,.68,.09),stone,bevel=.015)
for i in range(14):box(f'Side garden slab {i+1}',(w/2+2.6,-d/2+i*.99,.018),(1.22,.72,.09),stone,bevel=.015)
box('Driveway arrival court',(w/2+5.3,-d/2-8,-.012),(5.5,12,.12),gravel,bevel=.1)
def disk(n,x,y,rx,ry,z,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=1,depth=.05,location=(x,y,z));o=move(bpy.context.object,GARDEN);o.name=n;o.scale=(rx,ry,1);o.data.materials.append(m);return o
pond=(-w/2-6.2,1.8)
disk('Natural pond gravel shoreline',*pond,5.1,3.8,.025,gravel)
disk('Still pond surface',*pond,4.55,3.35,.055,water)
fire=(w/2+6,d/2+4)
disk('Garden lounge terrace',*fire,3.8,3.3,.03,gravel)
cache={}
def instance(file,n,x,y,height,c=TREES,z=0,rot=None):
 if file not in cache:
  obs=load(file);a,b=bbox(obs);prototype=bpy.data.collections.new('ASSET '+file);prototype.instance_offset=((a.x+b.x)/2,(a.y+b.y)/2,a.z)
  for o in obs:move(o,prototype)
  cache[file]=(prototype,b.z-a.z)
 proto,ht=cache[file]
 if ht<=0:raise RuntimeError(file)
 o=bpy.data.objects.new(n,None);c.objects.link(o);o.instance_type='COLLECTION';o.instance_collection=proto;o.location=(x,y,z);o.scale=(height/ht,)*3;o.rotation_euler.z=R.uniform(0,2*pi) if rot is None else rot;return o
pine='pine-mature-cc0.glb';spruce='spruce-mature-cc0.glb';oak='oak-mature-cc0.glb';birch='birch-mature-cc0.glb';fern='fern-dryopteris-filix-mas-forma-original.glb';shrub='shrub-03.glb'
# Large right-edge foreground tree. Receding woodland stays outside architecture.
hero_oak=(8.8,-d/2-12.5)
instance(oak,'Hero moss oak',*hero_oak,22)
instance(spruce,'Left frame spruce',-11,-d/2-11,19)
for k in range(54):
 side=k%4
 if side==0:x,y=R.uniform(-34,34),R.uniform(d/2+7,35)
 elif side==1:x,y=R.uniform(-34,-w/2-10),R.uniform(-20,26)
 elif side==2:x,y=R.uniform(w/2+12,36),R.uniform(-17,28)
 else:x,y=R.uniform(-33,33),R.uniform(30,46)
 instance(R.choice([pine,spruce,birch,oak]),f'Woodland {k:02}',x,y,R.uniform(14,24))
for side in [-1,1]:
 for i in range(10):
  x=side*(w/2+1.6+R.uniform(0,2));y=-d/2+1+i*d/10
  instance(shrub,f'Understory {side} {i}',x,y,R.uniform(.65,1.1))
for k in range(27):
 t=k*2*pi/27+R.uniform(-.06,.06);x=pond[0]+5.0*cos(t);y=pond[1]+3.7*sin(t)
 if k%3==0:instance('rock-moss.glb',f'Shore stone {k}',x,y,R.uniform(.18,.48),GARDEN)
 else:instance(fern,f'Fern {k}',x,y,R.uniform(.35,.8),GARDEN)
for i in range(13):
 side=(-1)**i;x=side*(3.4+R.uniform(0,2));y=-d/2-2-i*.78
 instance(shrub,f'Entry shrub {i}',x,y,R.uniform(.45,.75))
# Reuse existing furniture assets; placement in open garden lounge is independent of house geometry.
for i in range(4):
 t=i*pi/2
 instance('gallinera-chair.glb',f'Teak garden chair {i+1}',fire[0]+1.65*cos(t),fire[1]+1.65*sin(t),.86,FURN,z=.06,rot=t+pi)
instance('fire-pit.glb','Garden fire bowl',*fire,.58,FURN,z=.06)
# veranda seating at a source-derived platform height; keep proposed placement reviewable.
vx=w/2-2.0;vy=-d/2+1.5
instance('gallinera-chair.glb','Veranda chair A',vx,vy,.86,FURN,z=.36,rot=pi)
instance('gallinera-chair.glb','Veranda chair B',vx-1.65,vy,.86,FURN,z=.36,rot=pi)
instance('gallinera-table.glb','Veranda low table',vx-.8,vy-.9,.43,FURN,z=.36)
# Low-detail silhouette guides, not claimed as licensed production scans.
def human(n,x,y,reach=False):
 z=0.1
 ell(n+' head',(x,y,z+1.66),(.105,.10,.135),skin,LIFE)
 ell(n+' coat',(x,y,z+1.29),(.22,.15,.32),coat,LIFE)
 for side in [-1,1]:
  rod(n+' leg',(x+side*.105,y,z+1.02),(x+side*.15,y+side*.12,z+.19),.075,dark,LIFE)
  ell(n+' shoe',(x+side*.15,y+side*.12-.06,z+.075),(.085,.15,.065),tire,LIFE)
  rod(n+' arm',(x+side*.20,y,z+1.49),(x+side*(.42 if reach else .25),y-.12,z+(1.24 if reach else .93)),.065,coat,LIFE)
human('Walking resident - proxy',-1.0,-d/2-7)
cx=w/2+5.4;cy=-d/2-8.5
box('Graphite SUV - proxy body',(cx,cy,.80),(2.05,4.75,.92),dark,LIFE,.20)
box('SUV passenger cabin',(cx,cy+.2,1.49),(1.79,2.77,.67),glass,LIFE,.14)
box('SUV roof',(cx,cy+.25,1.84),(1.84,2.67,.11),dark,LIFE,.05)
for a in [-1,1]:
 for b in [-1,1]:
  rod('SUV tire',(cx+a*.87,cy+b*1.42,.42),(cx+a*1.09,cy+b*1.42,.42),.41,tire,LIFE)
human('Resident at SUV - proxy',cx-1.45,cy+.15,True)
# animal guides close to foreground, same persistent scene.
sq=(hero_oak[0]-.45,hero_oak[1]-.65,1.9)
ell('Squirrel torso proxy',sq,(.095,.075,.15),fur,LIFE);ell('Squirrel head proxy',(sq[0],sq[1]-.02,sq[2]+.16),(.07,.066,.073),fur,LIFE);ell('Squirrel tail proxy',(sq[0]+.13,sq[1]+.06,sq[2]+.08),(.075,.08,.23),fur,LIFE)
bird=(-6.8,-d/2-5.2,1.25)
rod('Bird perch',(-7.3,bird[1]+.02,1.23),(-6.3,bird[1]+.02,1.23),.022,bark,GARDEN)
ell('Songbird body proxy',bird,(.08,.14,.08),cream,LIFE);ell('Songbird head proxy',(bird[0],bird[1]-.11,bird[2]+.045),(.053,.06,.053),dark,LIFE)
# Camera names and consistent source coordinates, no focal blur in technical source.
shots=[
('01_Hero','Главный фасад', (2.5,-d/2-18,1.65),(0,-1,3.5),28,'summer sunny','Front hero; clear facade, right oak and left conifer frame.'),
('02_Terrace','Три четверти / терраса',(w/2+10,-d/2-14,1.72),(0,-1,3.6),32,'summer sunny','Terrace and original joinery; furniture stays fixed.'),
('03_Rear','Задний фасад',(w/2+11,d/2+10,1.75),(0,1,3.3),32,'summer sunny','Rear garden, deep woodland, no empty horizon.'),
('04_Drone','Дрон',(-w/2-10,-d/2-14,19),(0,0,1.5),28,'summer sunny','One site plan, layered mature woodland, pond and paths.'),
('05_Walk','Человек на дорожке',(-5,-d/2-13,1.55),(-1,-d/2-5,2.5),43,'summer sunny','Resident walking toward house, natural human scale.'),
('06_Arrival','Автомобиль',(cx+4,cy-5,1.45),(cx-2,cy+3,1.9),43,'summer sunny','One graphite SUV, resident approaching driver door; architectural subject in context.'),
('07_Veranda','Мебель веранды',(vx+3,vy-4,1.55),(vx-.9,vy,1.5),42,'summer sunny','Teak chairs, oatmeal linen, discreet coffee and book.'),
('08_Pond','Дом через воду',(pond[0]-3.4,pond[1]-3.0,.62),(-2,0,3.0),29,'summer sunny','Low waterline, natural stone, ferns, subtle reflection.'),
('09_Joinery','Рубленый угол',(-w/2-3,-d/2-4,1.8),(-w/2+.6,-d/2+.7,2.6),55,'summer sunny','Close-up actual angled zalyski, broad bevels and rounded log ends.'),
('10_Squirrel','Белка на дубе',(sq[0]-1.5,sq[1]-2.2,sq[2]+.15),sq,100,'summer sunny','Natural red squirrel against deeply fissured mossy oak, recognizable house in soft background if visible.'),
('11_Bird','Птичка на ветке',(bird[0]-1.0,bird[1]-2.2,1.43),bird,100,'summer sunny','Natural small songbird with plausible scale and soft garden/house background.'),
('12_Garden','Зона отдыха',(fire[0]+4.2,fire[1]+3.1,1.5),(fire[0]-1,fire[1]-1,1.6),35,'summer sunny','Teak lounge chairs and restrained stone fire bowl, rear residence beyond.'),
('13_WinterHero','Зима / фасад',(2.5,-d/2-18,1.65),(0,-1,3.5),28,'winter overcast','Same camera as 01; realistic settled snow, existing paths partly cleared, no falling snow.'),
('14_WinterTerrace','Зима / терраса',(w/2+10,-d/2-14,1.72),(0,-1,3.6),32,'winter sunny','Same camera as 02; cold clean sunlight, snow guards and chains remain.'),
('15_BlueHour','Синий час',(2.5,-d/2-18,1.65),(0,-1,3.5),28,'summer blue hour','Same camera as 01; natural blue twilight, warm light only behind existing windows.')
]
common='ONE CONSISTENT CEDAR RESIDENCE, architectural editorial photograph. Use the supplied frame as exact geometry and composition reference. Preserve every individual solid hand-hewn two-sided cedar lafet log, varying natural diameter, wide diagonal carved zalyski at crossed saddle-notch corners and above/below windows, original broad bevels and curved shoulders, never squared or glued timber. Honey-amber matte cedar with natural longitudinal grain; graphite metal roof tiles, original black trim and window frames, dark natural slate base and chimney, original railings and posts. Retain all visible existing snow guards and dark copper interlocking oval rain chains with short connected gutter outlets; no relocation or added architectural elements. Keep identical site layout, exact path stones, mature tree positions, moss oak, pond, outdoor furniture and graphite SUV where visible across the series; do not move or add objects, do not obscure the facade. Preserve exact lens and crop. Transform neutral technical source into natural high-end architectural photography: subdued greens, realistic directional light and reflected fill, depth, contact shadows, no CGI plastic, no excessive saturation or HDR. Photorealistically refine the explicitly marked people, vehicle and wildlife silhouettes without moving or enlarging them. Never invent rain for sunny scenes. If roof hardware or joinery is ambiguous, preserve source rather than invent geometry.'
meta=[]
for i,(id,name,p,t,lens,season,brief) in enumerate(shots,1):
 data=bpy.data.cameras.new(id);c=bpy.data.objects.new(id,data);CAM.objects.link(c);c.location=p;c.rotation_euler=(Vector(t)-c.location).to_track_quat('-Z','Y').to_euler();data.lens=lens;data.sensor_width=36;data.dof.use_dof=False;c['Weather for Banana']=season;c['Composition']=brief
 marker=S.timeline_markers.new(id,frame=i);marker.camera=c
 meta.append({'frame':i,'camera':id,'name':name,'location':list(p),'target':list(t),'lens_mm':lens,'weather':season,'prompt':common+' Shot: '+brief+' Weather: '+season+'. No new design decisions. Use this same material and landscape continuity brief for all frames.'})
 if i==1:S.camera=c
S.frame_start=1;S.frame_end=15;S.frame_set(1)
S.render.resolution_x=1920;S.render.resolution_y=1080;S.render.resolution_percentage=100
S.render.engine='BLENDER_WORKBENCH'
sh=S.display.shading;sh.light='FLAT';sh.color_type='MATERIAL';sh.show_shadows=False;sh.show_cavity=False;sh.show_specular_highlight=False;sh.show_object_outline=True;sh.background_type='WORLD'
S.world=bpy.data.worlds.new('Neutral world');S.world.color=(.72,.72,.72)
for area in bpy.context.screen.areas if bpy.context.screen else []:
 if area.type=='VIEW_3D':
  a=area.spaces.active;a.shading.type='SOLID';a.shading.light='FLAT';a.shading.color_type='MATERIAL';a.shading.show_shadows=False;a.shading.show_cavity=False;a.region_3d.view_perspective='CAMERA'
S['Season variants']='Same geometry for frames 13-15; snow and blue hour are prompt-only photographic variants, not independent house models.'
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Cedar_Editorial_15.blend'))
(OUT/'camera_prompts.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf-8')
(OUT/'BANANA_15_prompts.txt').write_text('\n\n'.join(f"{a['frame']:02} {a['name']} — {a['lens_mm']} mm\n{a['prompt']}" for a in meta),encoding='utf-8')
(OUT/'QA.json').write_text(json.dumps({'house_meshes':sum(o.type=='MESH' for o in house),'house_dimensions_m':[w,d,h],'camera_count':len(meta),'snow_guard_runs':len(runs),'candidate_chain_positions':chains,'notes':['Front assumed -Y, inspect source orientation.','Snow guard runs and two chains are proposals, check source gutters and overlaps.','Lifestyle objects are silhouette proxies; no production vehicle/animal scans.','Veranda furniture position is provisional.','Winter and blue hour are prompt-only, source remains neutral.']},ensure_ascii=False,indent=2),encoding='utf-8')
print('CEDAR BUILD OK',OUT)
