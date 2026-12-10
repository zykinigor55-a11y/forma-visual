#!/usr/bin/env bash
set -Eeuo pipefail
export LC_ALL=C
exec 9>/run/lock/forma-interior-photo-n3.lock
flock -n 9 || { echo "Another interior update is running"; exit 1; }
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time
root=pathlib.Path(sys.argv[1]); ed=root/'editor'
names=['forma-interior-photo-n3.js','forma-house9950-render-r38-23.js','forma-house9950-review-r38.html','forma-interior-walk20-physical-daylight.html','forma-interior-walk20-1-daylight-quality.html','forma-interior-walk20-2-invisible-corners.html']
tag='6-hybrid-edges'
marker='FORMA HYBRID SKETCH R1'
old={name:(ed/name).read_text(encoding='utf-8') for name in names}
if marker in old[names[0]] and all(tag in old[n] for n in names[1:]):
 print('HYBRID SKETCH already installed');sys.exit(0)
if marker in old[names[0]]:raise SystemExit('Partial install detected; no changes')
def replace(s,a,b,n=None):
 count=s.count(a)
 if not count or n is not None and count!=n:raise SystemExit('Version conflict: '+a[:100]+' count='+str(count)+'; no changes')
 return s.replace(a,b)
s=old[names[0]]
s=replace(s,'// LIGHT SKETCH: direct lighting, cached standard materials, no live reflection passes.','// FORMA HYBRID SKETCH R1: neutral fill, direct light and bounded geometric outlines.',1)
s=replace(s,"owned.add(mirror);let shadowKey='',shadowInvalid=true;", """owned.add(mirror);let shadowKey='',shadowInvalid=true;
 const fill=new T.AmbientLight(0xffffff,1.65);
 const hemi=new T.HemisphereLight(0xffffff,0xe9e9e9,.85);
 const edgeGroup=new T.Group();edgeGroup.name='FORMA temporary sketch contours';
 const hardLine=new T.LineBasicMaterial({color:0x34383b,transparent:true,opacity:.48,depthWrite:false,depthTest:true,toneMapped:false});
 const softLine=new T.LineBasicMaterial({color:0x4e5053,transparent:true,opacity:.18,depthWrite:false,depthTest:true,toneMapped:false});
 const edgeCache=new WeakMap(),edgeOwned=new Set(),linePool=[];
 const frustum=new T.Frustum(),pv=new T.Matrix4(),center=new T.Vector3();
 const edgeBudget=()=>typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?140:260;
 function candidate(o,source,list,camera){
  if(!o.geometry?.attributes?.position||o.isInstancedMesh||o.isSkinnedMesh||o.isReflector||o.type==='Reflector'||o.geometry.morphAttributes?.position?.length)return;
  const ms=[].concat(source||[]);if(!ms.length||ms.every(m=>!m||m.visible===false||m.transparent&&m.opacity<.65||m.transmission>.2||m.isShaderMaterial))return;
  const words=[o.name,o.parent?.name,o.parent?.parent?.name,...ms.map(m=>m?.name)].join(' ');
  if(/HELPER|SHADOW|FLARE|IES|LIGHT_PROXY|CEILING_CONTACT|plant|leaf|leaves|grass|листв|растени|трава|сухоцвет/i.test(words))return;
  const soft=/fabric|curtain|voile|sofa|boucle|ткан|штор|тюль|диван|пуф|букле|подуш/i.test(words);
  const g=o.geometry,tri=(g.index?.count||g.attributes.position.count)/3;
  if(tri>18000||!frustum.intersectsObject(o))return;
  if(!g.boundingSphere)g.computeBoundingSphere();
  center.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
  const distance=Math.max(.15,center.distanceTo(camera.position));
  const size=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()/distance;
  if(size<.009)return;
  list.push({o,g,soft,score:size*(soft?.35:1)});
 }
 function contours(list){
  list.sort((a,b)=>b.score-a.score);let i=0,segments=0,newGeometries=0;
  for(const item of list){if(i>=edgeBudget()||segments>=65000)break;
   let pair=edgeCache.get(item.g);
   if(!pair){pair={};edgeCache.set(item.g,pair);}
   const key=item.soft?'soft':'hard';
   let geo=pair[key];
   if(!geo){if(newGeometries>=40||edgeOwned.size>=2500)continue;geo=new T.EdgesGeometry(item.g,item.soft?60:28);pair[key]=geo;edgeOwned.add(geo);newGeometries++;}
   const n=geo.attributes.position.count/2;if(!n||segments+n>65000)continue;
   let line=linePool[i];if(!line){line=new T.LineSegments(geo,hardLine);line.matrixAutoUpdate=false;line.renderOrder=8;linePool.push(line);}
   line.geometry=geo;line.material=item.soft?softLine:hardLine;line.matrix.copy(item.o.matrixWorld);line.matrixWorldNeedsUpdate=true;edgeGroup.add(line);segments+=n;i++;
  }
 }""",1)
s=replace(s,'c.name=m.name;c.color.copy(m.color);c.metalness=metal;', 'c.name=m.name;c.color.copy(m.color);c.metalness=reflection?metal:Math.min(metal,.35);',1)
s=replace(s,'c.envMapIntensity=reflection?(metal>.25?.75:.22):0;', 'c.envMapIntensity=reflection?(metal>.25?1.05:.25):0;',1)
s=replace(s,'const swaps=[],lightStates=[],skip=new Set(skipLights);let h=', 'const tone=renderer.toneMapping,exposure=renderer.toneMappingExposure;const swaps=[],lightStates=[],edgeCandidates=[],skip=new Set(skipLights);let h=',1)
s=replace(s,'scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);\n   const mix=', 'scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);\n   const mix=',1)
s=replace(s,'if(o.isLight){lightStates.push([o,o.visible,o.castShadow,o.shadow?.autoUpdate]);if(skip.has(o))o.visible=false;if(o!==sun)o.castShadow=false;else if(o.shadow)o.shadow.autoUpdate=false;return;}',"""if(o.isLight){lightStates.push([o,o.visible,o.castShadow,o.shadow?.autoUpdate,o.intensity]);if(skip.has(o)||o.isAmbientLight||o.isHemisphereLight)o.visible=false;
      if(o===sun){o.intensity=Math.min(o.intensity,1.25);if(o.shadow)o.shadow.autoUpdate=false;}
      else {o.castShadow=false;if(o.isPointLight||o.isSpotLight||o.isRectAreaLight)o.intensity*=.32;else if(o.isDirectionalLight)o.intensity*=.35;}
      return;}""",1)
s=replace(s,'const original=o.material,source=originals?.get(o)||original;', 'const original=o.material,source=originals?.get(o)||original;candidate(o,source,edgeCandidates,camera);',1)
s=replace(s,'scene.environment=null;renderer.render(scene,camera);rendered=true;',"""scene.environment=null;renderer.toneMapping=T.NeutralToneMapping??T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
    scene.add(fill,hemi);contours(edgeCandidates);scene.add(edgeGroup);
    renderer.render(scene,camera);rendered=true;""",1)
s=replace(s,'for(const [o,visible,cast,auto] of lightStates){o.visible=visible;o.castShadow=cast;if(o.shadow)o.shadow.autoUpdate=auto;}',"""scene.remove(fill,hemi,edgeGroup);edgeGroup.clear();
    renderer.toneMapping=tone;renderer.toneMappingExposure=exposure;
    for(const [o,visible,cast,auto,intensity] of lightStates){o.visible=visible;o.castShadow=cast;o.intensity=intensity;if(o.shadow)o.shadow.autoUpdate=auto;}""",1)
s=replace(s,'dispose(){for(const m of owned)m.dispose();owned.clear();}', 'dispose(){scene.remove(fill,hemi,edgeGroup);edgeGroup.clear();for(const m of owned)m.dispose();owned.clear();for(const g of edgeOwned)g.dispose();edgeOwned.clear();hardLine.dispose();softLine.dispose();linePool.length=0;}',1)
# Use exactly the live files as the base; preserve all VPS-specific import and MIME repairs.
stage={names[0]:s}
for name in names[1:]:
 s=old[name]
 s=replace(s,'v=5-light-sketch','v='+tag)
 if name==names[2]:
  s=replace(s,'houseSketchMode=true','houseSketchMode=new URLSearchParams(location.search).get(\'sketch\')===\'1\'',1)
  s=replace(s,'v=3836-light-sketch','v=3837-hybrid-edges',1)
  s=replace(s,"houseSketchButton.textContent='Световой скетч';","houseSketchButton.textContent=houseSketchMode?'Hybrid Sketch':'Реалистичный 3D';houseSketchButton.title='Переключить режим просмотра';",1)
  s=replace(s,"houseSketchMode?'Световой скетч':'Реалистичный 3D'","houseSketchMode?'Hybrid Sketch':'Реалистичный 3D'",1)
 elif name.endswith('.html'):
  s=replace(s,'labSketchMode=!!labSketch','labSketchMode=!!labSketch&&new URLSearchParams(location.search).get(\'sketch\')===\'1\'',1)
  s=replace(s,"labSketchMode?'Световой скетч':'Реалистичный 3D'","labSketchMode?'Hybrid Sketch':'Реалистичный 3D'")
 stage[name]=s
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for name,s in stage.items():
  scripts=[('module',s)] if name.endswith('.js') else re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)
  for i,(attrs,code) in enumerate(scripts):
   if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
   p=d/(name+str(i)+('.mjs' if 'module' in attrs else '.cjs'));p.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(p)],check=True)
  print('SYNTAX OK',name,flush=True)
 backup=root.parent.parent/'backups'/('interior-hybrid-r1-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False)
 for name in names:shutil.copy2(ed/name,backup/name)
 try:
  for name,s in stage.items():
   p=ed/name;t=p.with_name(name+'.hybrid-new');t.write_text(s,encoding='utf-8');os.chmod(t,0o644);os.replace(t,p)
  for name in names:
   url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+name+'?verify='+str(time.time_ns())
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'FORMA deployment','Cache-Control':'no-cache'}),timeout=30) as r:live=r.read().decode('utf-8')
   if (marker if name==names[0] else tag) not in live:raise RuntimeError('Live check failed: '+name)
 except BaseException:
  for name in names:shutil.copy2(backup/name,ed/name)
  print('ROLLED BACK',flush=True);raise
 print('FORMA HYBRID SKETCH R1 INSTALLED; backup:',backup)
PY
