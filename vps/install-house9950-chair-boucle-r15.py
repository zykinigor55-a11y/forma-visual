#!/usr/bin/env python3
"""Build a no-charge House9950 test scene using the actual dining-chair material.
Never changes production HTML, lighting, original JS, or prompts.
"""
from pathlib import Path
import re, subprocess, os, tempfile, hashlib

root=Path('/var/www/html/forma-visual/editor')
page=root/'forma-house9950-review-r38.html'
fabric=root/'forma-dining-oak-house-r2.js'
h=page.read_text()
s=fabric.read_text()
def once(s,a,b):
    if s.count(a)!=1:
        raise RuntimeError('Unexpected source: '+a[:120])
    return s.replace(a,b,1)

a=s.index('function sofaBoucle(')
b=s.index('G.FormaDiningOak=',a)
f=s[a:b]
# The existing function identifies the sofa's green upholstery meshes. Reuse
# that selection, but do not use its grayscale remap as our final material.
old='return {changed,skipped};'
new="""
const upholstery=new Set(converted.values());
const targets=[];
root.traverse(o=>{if(o.isMesh&&upholstery.has(o.material))targets.push(o)});
const state=window.__forma9950ChairFabricCheck={
 status:'waiting',targets:targets.length,applied:0
};
let attempts=0;
function exactChairFabric(){
 let scene=root;
 while(scene.parent)scene=scene.parent;
 scene.updateMatrixWorld(true);
 const samples=[];
 scene.traverse(o=>{
  if(!o.isMesh||o.userData.formaBoucleRevision!==6)return;
  if(!/Seat_Boucle|Backrest_Boucle/i.test(o.name))return;
  const m=o.material;
  if(!m||Array.isArray(m)||!m.map||!m.normalMap||!m.roughnessMap)return;
  if(!m.map.image||!m.normalMap.image||!m.roughnessMap.image)return;
  const d=density(o);
  if(d>0)samples.push({mesh:o,d});
 });
 if(!samples.length){
  if(++attempts<240){setTimeout(exactChairFabric,250);return}
  state.status='missing-chair';
  console.error('FORMA: exact chair material not found; no fallback');
  return;
 }
 if(!targets.length){state.status='missing-sofa';return}
 // Prefer a dining chair seat, not a generic white textile.
 const source=samples.find(x=>/Seat_Boucle/i.test(x.mesh.name))||samples[0];
 const cm=source.mesh.material;
 const mat=cm.clone();
 mat.color.set(0x5b6042);
 mat.name='FORMA - Leman olive - actual dining chair boucle';
 mat.userData={...cm.userData,formaColor:'#5B6042'};
 // Same map objects, repeat, normal strength, roughness and sheen.
 // Match the source chair's UV density in physical world units.
 const prepared=[];
 for(const o of targets){
  const d=density(o);
  if(!(d>0)){state.status='invalid-uv';return}
  const geom=o.geometry.clone(),uv=geom.attributes.uv;
  const factor=source.d/d;
  if(!Number.isFinite(factor)||factor<=0){state.status='invalid-uv';return}
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*factor,uv.getY(i)*factor);
  uv.needsUpdate=true;
  geom.deleteAttribute('tangent');
  prepared.push({o,geom});
 }
 for(const item of prepared){item.o.geometry=item.geom;item.o.material=mat}
 mat.needsUpdate=true;
 state.applied=prepared.length;
 state.source=source.mesh.name;
 state.sameMaps=mat.map===cm.map&&mat.normalMap===cm.normalMap&&mat.roughnessMap===cm.roughnessMap;
 state.status=state.sameMaps&&state.applied===state.targets?'ready':'error';
 console.info('FORMA exact chair fabric check',state);
}
setTimeout(exactChairFabric,250);
return {changed,skipped};
"""
f=once(f,old,new)
t=s[:a]+f+s[b:]
# Build a test-only renderer with the existing capture() and no paid run path.
pat=r'forma-house9950-render-r38-\d+\.js(?:\?v=[^"\'\s<>]+)?'
ms=list(re.finditer(pat,h))
if len(ms)!=1: raise RuntimeError('Original render module not identified; stop')
render=root/ms[0].group().split('?')[0]
r=render.read_text()
test_run="""async function run(){
 if(busy)return;
 const check=window.__forma9950ChairFabricCheck;
 if(!check||check.status!=='ready'||!check.sameMaps||check.applied!==check.targets){
  info.textContent='Материал стула ещё не подтверждён: '+(check?.status||'waiting')+'. Платный запрос заблокирован.';
  return;
 }
 if(getPlan()||getDiorama()){
  info.textContent='Для проверки ткани откройте обычный интерьер.';
  return;
 }
 try{
  const s={aspect:q(menu,'[data-aspect]').value,file:'png'};
  controls?.update();
  const image=capture(s);
  await show(image,'БЕСПЛАТНЫЙ ИСХОДНИК BANANA','WebGL · материал со стула · '+check.applied+' деталей · без запроса AI','png');
  menu.hidden=true;
 }catch(e){info.textContent='Не удалось захватить исходник: '+e.message}
}
async function paidRunDisabledInTest(){"""
r=once(r,'async function run(){',test_run)
r=once(r,"q(menu,'[data-run]').onclick=run;",
       "q(menu,'[data-run]').onclick=run;q(menu,'[data-run]').textContent='Бесплатный исходник';")
testfabric='forma-dining-chair-exact-boucle-r15.js'
testrender='forma-house9950-capture-only-r15.js'
testpage='forma-house9950-boucle-verify-r15.html'
h,n=re.subn(r'forma-dining-oak-house-r2\.js(?:\?v=[^"\'\s<>]+)?',testfabric+'?v=15',h)
if n!=1: raise RuntimeError('Original furniture import not identified; stop')
h,n=re.subn(pat,testrender+'?v=15',h)
if n!=1: raise RuntimeError('Original render import not identified; stop')
# Check syntax before publishing any file.
subprocess.run(['node','--check'],input=t,text=True,check=True)
subprocess.run(['node','--input-type=module','--check'],input=r,text=True,check=True)
def write_atomic(p,value):
    raw=value.encode('utf-8')
    if p.exists():
        if p.read_bytes()==raw:return
        raise RuntimeError('Test file already exists with different contents: '+p.name)
    fd,tmp=tempfile.mkstemp(dir=root,prefix='.boucle-')
    try:
        with os.fdopen(fd,'wb') as out:out.write(raw)
        os.chmod(tmp,0o644)
        os.replace(tmp,p)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
before={p:hashlib.sha256(p.read_bytes()).hexdigest() for p in (page,fabric,render)}
for name,value in [(testfabric,t),(testrender,r),(testpage,h)]:
    p=root/name
    if p.exists() and p.read_bytes()!=value.encode('utf-8'):
        raise RuntimeError('Test file exists with different content: '+name)
for name,value in [(testfabric,t),(testrender,r),(testpage,h)]:
    write_atomic(root/name,value)
assert all(hashlib.sha256(p.read_bytes()).hexdigest()==v for p,v in before.items())
print('CHAIR BOUCLE R15 TEST INSTALLED')
print('PRODUCTION FILES UNCHANGED')
print('TEST RENDER BUTTON: FREE WEBGL CAPTURE ONLY')
print('NO PAID REQUESTS')
print('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+testpage+'?v=15')
