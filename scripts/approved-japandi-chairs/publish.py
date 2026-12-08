import json, hashlib, shutil, re
from pathlib import Path
import numpy as np
import trimesh as tm
from PIL import Image
BASE=Path('editor/assets/interior-chairs')
SRC=Path('scripts/approved-japandi-chairs')
expected={
'21_wishbone.glb':(33,147824,[569.4,768.3,489.4],'d6dec9989dcedef52f1278cc45607c91fd13f0a58c554d0daa5dd3ae6a32c16c','50a02e4762c1103d7421137ad6f17223f886f756ebbb44b434d684b7b7ef4bb5'),
'22_in_between.glb':(41,73548,[593.8,785.6,497.0],'5dfb84b3ad517055e93a3533ead7aff8e6773ee54d8473365b61d88cd0608ed7','af5d18197204ceb4681eb14d43e685bf372392e5ca53928517c8ca7c78033bb8'),
'23_cane_dining.glb':(40,149804,[436.0,786.0,505.6],'fc8070a03f58d7995a19a12093f28882e2a73a358e02e5de9a196a5402c188fd','b9c8d1c588dc3f9fb54c6d5d6c4f4996a5475cc19014eb4090251ffbe0222373'),
'24_betty.glb':(27,82160,[478.0,809.0,491.3],'958c81e1e2ff16ff21170b5f12f7b43b8f6e521f0e5af70ba1159b8d91cc02ff','4cd256ac277a67c35537ea6f17327d199c3e97c8fdbe3ce1896beaaa8440a2b2'),
'25_standard.glb':(34,60712,[439.8,810.2,495.1],'2548ace86273a22186f5c623ae1b1a692fa73b386423baa662e820a80f3b71de','b618f11ff39276ed046c04ea5be4858abe7849098cd19a107fd86f8281060894')}
def verify():
 dst=BASE/'japandi-approved-r5';dst.mkdir(parents=True,exist_ok=True);rows=[]
 for file,(parts,tris,dims,geometry,original) in expected.items():
  p=SRC/file;s=tm.load(p,force='scene')
  assert len(s.geometry)==parts and sum(len(g.faces) for g in s.geometry.values())==tris,p
  assert all(g.is_watertight for g in s.geometry.values()),p
  assert np.allclose(s.extents*1000,dims,atol=.11) and abs(s.bounds[0,1])<.00001,p
  ds=[hashlib.sha256(np.round(g.vertices*100000).astype('<i4').tobytes()+g.faces.astype('<i4').tobytes()).hexdigest() for g in s.geometry.values()]
  digest=hashlib.sha256(''.join(sorted(ds)).encode()).hexdigest();assert digest==geometry,(p,digest)
  actual=hashlib.sha256(p.read_bytes()).hexdigest();shutil.copy2(p,dst/file)
  rows.append(dict(file=file,parts=parts,triangles=tris,dimensions_mm=dims,geometry_sha256=digest,sha256=actual,original_sha256=original,byte_identical=actual==original))
  print(file,'verified geometry',actual==original,flush=True)
 (dst/'manifest.json').write_text(json.dumps(dict(collection='JAPANDI',version='R5',approved=True,models=rows),indent=2))
def card(p,out):
 import vtk
 from vtk.util.numpy_support import numpy_to_vtk,numpy_to_vtkIdTypeArray
 s=tm.load(p,force='scene');ren=vtk.vtkRenderer();ren.SetBackground(.16,.17,.18);ren.SetAmbient(.34,.34,.34)
 for node in s.graph.nodes_geometry:
  transform,gn=s.graph[node];g=s.geometry[gn].copy();g.apply_transform(transform)
  pts=vtk.vtkPoints();pts.SetData(numpy_to_vtk(np.asarray(g.vertices),deep=True));cells=vtk.vtkCellArray();f=np.asarray(g.faces,dtype=np.int64);cells.SetCells(len(f),numpy_to_vtkIdTypeArray(np.c_[np.full(len(f),3),f].ravel(),deep=True));pd=vtk.vtkPolyData();pd.SetPoints(pts);pd.SetPolys(cells);pd.GetPointData().SetNormals(numpy_to_vtk(np.asarray(g.vertex_normals),deep=True));uv=getattr(g.visual,'uv',None)
  if uv is not None:pd.GetPointData().SetTCoords(numpy_to_vtk(np.asarray(uv),deep=True))
  mapper=vtk.vtkPolyDataMapper();mapper.SetInputData(pd);a=vtk.vtkActor();a.SetMapper(mapper);m=g.visual.material;prop=a.GetProperty();prop.SetInterpolationToPhong();prop.SetAmbient(.26);prop.SetDiffuse(.66);prop.SetSpecular(.4 if (m.metallicFactor or 0)>.5 else .19);prop.SetSpecularPower(25)
  c=np.array(m.baseColorFactor if m.baseColorFactor is not None else [255]*4)[:3]/255;prop.SetColor(*c)
  if m.baseColorTexture is not None and uv is not None:
   im=np.asarray(m.baseColorTexture.convert('RGB'))[::-1].copy();h,w,_=im.shape;vi=vtk.vtkImageData();vi.SetDimensions(w,h,1);vi.GetPointData().SetScalars(numpy_to_vtk(im.reshape(-1,3),deep=True));tex=vtk.vtkTexture();tex.SetInputData(vi);tex.InterpolateOn();a.SetTexture(tex)
  ren.AddActor(a)
 floor=vtk.vtkPlaneSource();floor.SetOrigin(-4,-.002,-4);floor.SetPoint1(4,-.002,-4);floor.SetPoint2(-4,-.002,4);mp=vtk.vtkPolyDataMapper();mp.SetInputConnection(floor.GetOutputPort());ac=vtk.vtkActor();ac.SetMapper(mp);ac.GetProperty().SetColor(.22,.23,.24);ren.AddActor(ac)
 for pos,intensity in [((2,3,2),.80),((-2,2,1),.55),((0,2,-3),.52)]:
  l=vtk.vtkLight();l.SetPosition(*pos);l.SetFocalPoint(0,.45,0);l.SetIntensity(intensity);ren.AddLight(l)
 cam=ren.GetActiveCamera();cam.SetPosition(1.35,1.08,1.8);cam.SetFocalPoint(0,float(s.extents[1]/2),0);cam.SetViewUp(0,1,0);cam.ParallelProjectionOn();cam.SetParallelScale(max(.55,float(s.extents[1])*.64));ren.ResetCameraClippingRange()
 win=vtk.vtkRenderWindow();win.SetOffScreenRendering(1);win.AddRenderer(ren);win.SetSize(540,600);win.SetMultiSamples(4);win.Render();w2i=vtk.vtkWindowToImageFilter();w2i.SetInput(win);w2i.Update();wr=vtk.vtkPNGWriter();tmp=out.with_suffix('.png');wr.SetFileName(str(tmp));wr.SetInputConnection(w2i.GetOutputPort());wr.Write();win.Finalize()
 im=Image.open(tmp).convert('RGB');im.save(out,quality=88,method=6);tmp.unlink()
names={16:'Sophie',17:'Beetle',18:'Feel Good',19:'Holly',20:'Héra',21:'Wishbone',22:'In Between',23:'C-Chair',24:'Betty',25:'Standard',26:'AAC',27:'Fiber',28:'Form',29:'Series Seven',30:'Catifa'}
def publish():
 catalog=[]
 for folder,group,version in [('minimal-approved','MINIMAL','R4/R5'),('premium-approved-r7','PREMIUM SOFT','R7'),('japandi-approved-r5','JAPANDI','R5')]:
  path=BASE/folder
  manifest=json.loads((path/'manifest.json').read_text())
  for p in sorted(path.glob('*.glb')):
   idx=int(p.stem.split('_')[0]);s=tm.load(p,force='scene');w,h,d=map(float,s.extents)
   assert abs(s.bounds[0,1])<.0001 and all(.25<x<1.5 for x in [w,h,d])
   key='forma-chair-'+str(idx);preview=p.with_suffix('.webp');card(p,preview)
   row=dict(key=key,name=names[idx],width=w,length=d,height=h,type='chair',file=key+'.glb',model=folder+'/'+p.name,preview=folder+'/'+preview.name,collection=group,version=('R5' if idx==26 else 'R4') if group=='MINIMAL' else version,triangles=sum(len(g.faces) for g in s.geometry.values()))
   catalog.append(row);print('CARD',key,flush=True)
 assert sorted(int(r['key'].split('-')[-1]) for r in catalog)==list(range(16,31))
 (BASE/'approved-catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2))
 html=Path('editor/forma-interior-lab.html');s=html.read_text()
 if 'const FORMA_APPROVED_CHAIRS=' in s:raise RuntimeError('Already integrated; refusing duplicate patch')
 def rep(a,b):
  nonlocal s
  if s.count(a)!=1:raise RuntimeError('Editor patch anchor missing or ambiguous: '+a[:120]+' '+str(s.count(a)))
  s=s.replace(a,b,1)
 rep('id="diningCatalog">Обеденные столы</button>','id="diningCatalog">Обеденные столы</button><button data-san-category="chair">Стулья · 15</button>')
 rep('<option value="dining">Обеденные столы · 10</option>','<option value="dining">Обеденные столы · 10</option><option value="chair">Стулья · 15</option>')
 rep('SAN.push(...DINING);','SAN.push(...DINING);\nconst FORMA_APPROVED_CHAIRS='+json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+';\nconst FORMA_CHAIR_BASE="assets/interior-chairs/";\nconst formaChairFiles=new Map(FORMA_APPROVED_CHAIRS.map(a=>[a.file,a]));\nSAN.push(...FORMA_APPROVED_CHAIRS);')
 rep('async function sanHas(key){','async function sanHas(key){if(formaChairFiles.has(key))return true;')
 rep('async function sanGet(key){','async function sanGet(key){if(formaChairFiles.has(key)){const r=await fetch(FORMA_CHAIR_BASE+formaChairFiles.get(key).model);if(!r.ok)throw Error("GLB HTTP "+r.status);const b=await r.arrayBuffer(),v=new DataView(b);if(b.byteLength<20||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==b.byteLength)throw Error("Повреждённый GLB");return b;}')
 rep("'botanicalpot','botanicalvase','radiator'].includes(a.type)","'botanicalpot','botanicalvase','radiator','chair'].includes(a.type)")
 rep("if(f==='radiator'){$('assetCatalogTitle')","if(f==='chair'){$('assetCatalogTitle').textContent='FORMA · СТУЛЬЯ';$('sanStatus').textContent='15 утверждённых GLB · MINIMAL / PREMIUM SOFT / JAPANDI · автоматическая загрузка';$('sanImport').hidden=true;}if(f==='radiator'){$('assetCatalogTitle')")
 rep("if(a.type==='radiator'){formaRadiatorCard(c,a);g.append(c);continue}","if(a.type==='chair'){formaChairCard(c,a);g.append(c);continue}if(a.type==='radiator'){formaRadiatorCard(c,a);g.append(c);continue}")
 rep('function sanCards(){', '''function formaChairCard(c,a){const im=document.createElement('img');im.src=FORMA_CHAIR_BASE+a.preview;im.alt=a.name;im.loading='lazy';im.style.cssText='width:100%;aspect-ratio:4/3;object-fit:contain;background:#292b2e;border-radius:8px';const h=document.createElement('h4');h.textContent=a.name;const meta=document.createElement('small');meta.textContent=a.collection+' · '+a.version+' · '+[a.width,a.length,a.height].map(n=>Math.round(n*1000)).join(' × ')+' мм';const view=document.createElement('button'),place=document.createElement('button');view.textContent='Открыть 3D';place.textContent='Установить на пол';const load=async next=>{view.disabled=place.disabled=true;try{await sanGet(a.file);sanReady.add(a.key);next()}catch(e){$('sanStatus').textContent='Ошибка загрузки: '+e.message}finally{view.disabled=place.disabled=false}};view.onclick=()=>load(()=>sanShow(a));place.onclick=()=>load(()=>{$('sanDialog').close();sanActive=a;choose('sanitary');msg('Укажите положение: '+a.name)});c.append(im,h,meta,view,place)}
function sanCards(){''')
 rep("['dining','shower','mbb','mbb-built','mbb-preset','floorlamp'].includes(a.type)","['dining','shower','mbb','mbb-built','mbb-preset','floorlamp','chair'].includes(a.type)")
 rep("if(def.type==='dining'||def.type==='textile'||window.FormaSofaFabrics.sofa(def))","if(def.type==='dining'||def.type==='chair'||def.type==='textile'||window.FormaSofaFabrics.sofa(def))")
 rep('function sanDraw(a){',"""function sanDraw(a){if(a.type==='chair'){const p=screen(a.a),w=a.width*scale,d=a.length*scale;cx.save();cx.translate(p.x,p.y);cx.rotate((a.rotation||0)*Math.PI/180);cx.fillStyle=a.id===archSelected?'#d9ba86':'#c3b5a1';cx.strokeStyle='#766957';cx.lineWidth=1;cx.beginPath();cx.roundRect(-w*.43,-d*.30,w*.86,d*.80,Math.min(w,d)*.12);cx.fill();cx.stroke();cx.beginPath();cx.roundRect(-w/2,-d/2,w,d*.19,Math.min(w,d)*.06);cx.fill();cx.stroke();cx.restore();return}""")
 html.write_text(s)
 print('15 APPROVED CHAIR MODELS READY',flush=True)
if __name__=='__main__':
 import sys
 (verify if sys.argv[1]=='verify' else publish)()
