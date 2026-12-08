from pathlib import Path
import hashlib,json,shutil
import numpy as np
import trimesh
import vtk
from vtk.util.numpy_support import numpy_to_vtk
from PIL import Image
root=Path(__file__).parent
dst=Path('editor/assets/interior-chairs/oleandro-approved-r6')
dst.mkdir(parents=True,exist_ok=True)
models=[
 dict(id='oleandro-dining-r6',name='OLEANDRO · обеденный',file='oleandro_dining_r6.glb',preview='oleandro_dining_r6.webp',dimensions_mm=[580,800,575],triangles=30120,parts=15,geometry_sha256='aab535859101e0ef94a46c040e3361cb16261e3944d42a422efb3a878ed789f0',sha256='c7d2c6356e4cc83f9d8de8aec7364d9d383f60ada7a50f9c72040b34e0e9a374',seat_height_mm=485),
 dict(id='oleandro-counter-r6',name='OLEANDRO · полубарный',file='oleandro_counter_r6.glb',preview='oleandro_counter_r6.webp',dimensions_mm=[580,920,550],triangles=30632,parts=19,geometry_sha256='26fdae18981d97e7a5c4649c05eb43fa31393d94aebe002ead8850c4ac9be13d',sha256='793c1188f325d8211fff5b12fedcffa2f1ccdeb1d69e1a8d0aeff34682bf3462',seat_height_mm=665)]
expected={('Ivory_Boucle','baseColorTexture'):'e6e456a42ca420ffe2d4a53d000bcc1b10222a5fbcd92e210ef9be5364b58123',('Ivory_Boucle','normalTexture'):'e77c172a3f44a69a89dcfa94f754032f23c87128756a13d95311ab2b9726f98c',('Tobacco_Oak_Satin','baseColorTexture'):'b6a6c7b69bfe9c16561216cddc3cb03548176a0371275834078abca7bac36bd6'}
def sha(b):return hashlib.sha256(b).hexdigest()
for a in models:
    p=root/a['file'];s=trimesh.load(p,force='scene')
    assert len(s.geometry)==a['parts'] and sum(len(m.faces) for m in s.geometry.values())==a['triangles'],p
    assert np.allclose(s.extents*1000,a['dimensions_mm'],atol=.11) and abs(s.bounds[0,1])<.00001,p
    ds=[]
    for m in s.geometry.values():
        ds.append(sha(np.round(m.vertices*100000).astype('<i4').tobytes()+m.faces.astype('<i4').tobytes()))
        w=m.copy();w.merge_vertices(merge_tex=True,merge_norm=True,digits_vertex=7);w.remove_unreferenced_vertices()
        assert w.is_volume and np.all(w.nondegenerate_faces()),p
    digest=sha(''.join(sorted(ds)).encode());assert digest==a['geometry_sha256'],(p,digest)
    mats={m.visual.material.name:m.visual.material for m in s.geometry.values()}
    for (n,k),h in expected.items():assert sha(np.asarray(getattr(mats[n],k)).tobytes())==h,(p,n,k)
    a['rebuilt_sha256']=sha(p.read_bytes());a['byte_identical']=a['rebuilt_sha256']==a['sha256']
    shutil.copyfile(p,dst/p.name)
    print(p,'verified geometry and texture pixels; byte identical:',a['byte_identical'],flush=True)
for a in models:
    rw=vtk.vtkRenderWindow();rw.SetOffScreenRendering(1);rw.SetSize(720,800);rw.SetMultiSamples(4)
    im=vtk.vtkGLTFImporter();im.SetFileName(str(dst/a['file']));im.SetRenderWindow(rw);im.Update()
    r=im.GetRenderer();r.SetBackground(.91,.90,.88);r.AutomaticLightCreationOff();r.RemoveAllLights()
    for pos,intensity in [((-3,5,4),.90),((4,3,2),.48),((0,4,-4),.65),((0,1.8,5),.55)]:
        l=vtk.vtkLight();l.SetLightTypeToSceneLight();l.SetPosition(*pos);l.SetFocalPoint(0,.45,0);l.SetColor(1,1,1);l.SetIntensity(intensity*3.1);r.AddLight(l)
    acts=r.GetActors();assert acts.GetNumberOfItems()>=a['parts'];acts.InitTraversal()
    for i in range(acts.GetNumberOfItems()):
        o=acts.GetNextActor();p=o.GetProperty();p.SetInterpolationToPBR();p.SetAmbient(.26);p.SetDiffuse(.78)
    pl=vtk.vtkPlaneSource();pl.SetOrigin(-8,-.0003,-8);pl.SetPoint1(-8,-.0003,8);pl.SetPoint2(8,-.0003,-8);pl.Update()
    mp=vtk.vtkPolyDataMapper();mp.SetInputConnection(pl.GetOutputPort());o=vtk.vtkActor();o.SetMapper(mp);o.GetProperty().SetColor(.83,.81,.78);o.GetProperty().SetAmbient(.6);o.GetProperty().SetDiffuse(.38);r.AddActor(o)
    r.SetUseSSAO(True);r.SetSSAORadius(.14);r.SetSSAOBias(.003);r.SetSSAOKernelSize(48);r.SetSSAOBlur(True)
    cam=r.GetActiveCamera();h=a['dimensions_mm'][1]/1000;cam.ParallelProjectionOn();cam.SetParallelScale(.59 if h<.9 else .66);cam.SetViewUp(0,1,0);cam.SetPosition(2.4,1.45,3.8);cam.SetFocalPoint(0,h*.49,0)
    r.ResetCameraClippingRange();rw.Render();w=vtk.vtkWindowToImageFilter();w.SetInput(rw);w.SetInputBufferTypeToRGB();w.ReadFrontBufferOff();w.Update()
    p=vtk.vtkPNGWriter();p.SetFileName(str(dst/'temp.png'));p.SetInputConnection(w.GetOutputPort());p.Write();rw.Finalize()
    card=Image.open(dst/'temp.png').convert('RGB');assert np.asarray(card).std()>8,'Empty preview'
    card.save(dst/a['preview'],quality=91);(dst/'temp.png').unlink()
(dst/'manifest.json').write_text(json.dumps(dict(collection='OLEANDRO',version='R6',approved=True,units='m',axis='Y-up',models=models,verification='Geometry at 10 micrometer precision and texture pixel hashes verified; reconstruction from photos, not manufacturer CAD'),ensure_ascii=False,indent=2))
# Guard every editor patch. Existing catalog content is not overwritten.
html=Path('editor/forma-interior-lab.html');s=html.read_text()
if 'FORMA_OLEANDRO_R6' not in s:
    def rep(a,b):
        global s
        assert s.count(a)==1,('missing/ambiguous editor anchor',a[:120],s.count(a))
        s=s.replace(a,b,1)
    rows=[dict(key=a['id'],name=a['name'],file=a['file'],preview=a['preview'],width=a['dimensions_mm'][0]/1000,height=a['dimensions_mm'][1]/1000,length=a['dimensions_mm'][2]/1000,type='chair',seatHeight=a['seat_height_mm']/1000) for a in models]
    rep('SAN.push(...DINING);','SAN.push(...DINING);\nconst FORMA_OLEANDRO_R6='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\nconst FORMA_OLEANDRO_BASE="assets/interior-chairs/oleandro-approved-r6/";\nSAN.push(...FORMA_OLEANDRO_R6);\n')
    rep('id="diningCatalog">Обеденные столы</button>','id="diningCatalog">Обеденные столы</button><button data-san-category="chair">Стулья · OLEANDRO · 2</button>')
    rep('<option value="dining">Обеденные столы · 10</option>','<option value="dining">Обеденные столы · 10</option><option value="chair">Стулья · OLEANDRO · 2</option>')
    rep('async function sanHas(key){','async function sanHas(key){if(FORMA_OLEANDRO_R6.some(a=>a.file===key))return true;')
    rep('async function sanGet(key){','async function sanGet(key){if(FORMA_OLEANDRO_R6.some(a=>a.file===key)){const r=await fetch(FORMA_OLEANDRO_BASE+key);if(!r.ok)throw Error("GLB HTTP "+r.status);return r.arrayBuffer()}')
    rep("['dining','mbb','mbb-built','mbb-preset','textile','glassware','electronics','floorlamp','books','botanicalpot','botanicalvase','radiator'].includes(a.type)","['dining','mbb','mbb-built','mbb-preset','textile','glassware','electronics','floorlamp','books','botanicalpot','botanicalvase','radiator','chair'].includes(a.type)")
    rep("if(f==='radiator'){$('assetCatalogTitle')","if(f==='chair'){$('assetCatalogTitle').textContent='FORMA · OLEANDRO R6';$('sanStatus').textContent='2 утверждённые GLB · молочное букле и табачный дуб · установка на пол';$('sanImport').hidden=true;}if(f==='radiator'){$('assetCatalogTitle')")
    card="""function formaOleandroCard(c,a){const im=document.createElement('img');im.src=FORMA_OLEANDRO_BASE+a.preview;im.alt=a.name;im.loading='lazy';im.style.cssText='width:100%;aspect-ratio:4/4.4;object-fit:contain;background:#e6e2dc;border-radius:8px';const h=document.createElement('h4');h.textContent=a.name;const meta=document.createElement('small');meta.textContent=[a.width,a.length,a.height].map(n=>Math.round(n*1000)).join(' × ')+' мм · букле / дуб';const view=document.createElement('button'),place=document.createElement('button');view.textContent='Открыть 3D';place.textContent='Установить на пол';const load=async next=>{view.disabled=place.disabled=true;try{await sanGet(a.file);sanReady.add(a.key);next()}catch(e){$('sanStatus').textContent=e.message}finally{view.disabled=place.disabled=false}};view.onclick=()=>load(()=>sanShow(a));place.onclick=()=>load(()=>{$('sanDialog').close();sanActive=a;choose('sanitary');msg('Укажите положение на полу: '+a.name)});c.append(im,h,meta,view,place)}
"""
    rep('function sanCards(){',card+'function sanCards(){')
    rep("c.className='sanCard';if(a.type==='radiator')","c.className='sanCard';if(a.type==='chair'){formaOleandroCard(c,a);g.append(c);continue}if(a.type==='radiator')")
    rep("['dining','shower','mbb','mbb-built','mbb-preset','floorlamp'].includes(a.type)?0","['dining','shower','mbb','mbb-built','mbb-preset','floorlamp','chair'].includes(a.type)?0")
    rep('function sanDraw(a){',"""function sanDraw(a){if(a.type==='chair'){const p=screen(a.a),w=a.width*scale,d=a.length*scale;cx.save();cx.translate(p.x,p.y);cx.rotate((a.rotation||0)*Math.PI/180);cx.fillStyle=a.id===archSelected?'#d9ba86':'#c3b5a1';cx.strokeStyle='#766957';cx.lineWidth=1;cx.beginPath();cx.roundRect(-w*.43,-d*.30,w*.86,d*.80,Math.min(w,d)*.14);cx.fill();cx.stroke();cx.beginPath();cx.roundRect(-w/2,-d/2,w,d*.19,Math.min(w,d)*.08);cx.fill();cx.stroke();cx.restore();return}""")
    rep('</body></html>',"""<script>if(new URLSearchParams(location.search).get('chairs')==='oleandro'){window.addEventListener('load',()=>{document.querySelector('[data-san-category="chair"]')?.click()},{once:true})}</script></body></html>""")
    html.write_text(s)
print('Verified R6 and generated separate catalog cards',flush=True)
