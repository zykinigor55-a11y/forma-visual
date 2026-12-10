#!/usr/bin/env bash
set -Eeuo pipefail
exec 9>/run/lock/forma-exterior-hybrid.lock
flock -n 9 || exit 1
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time,json
root=pathlib.Path(sys.argv[1]);p=root/'editor/forma-landscape-projects-r5.html';raw=p.with_name('forma-photo-raw-r1.js')
s=p.read_text();r=raw.read_text();marker='FORMA DELAWARE FLAT SKETCH R10'
if marker in s and marker in r:print('Already installed');sys.exit(0)
if marker in s or marker in r:raise SystemExit('Partial install; no changes')
if 'FORMA DELAWARE PROMPT AUDIT R9' not in s:raise SystemExit('R9 required; no changes')
def once(t,a,b):
 if t.count(a)!=1:raise SystemExit('Version conflict: '+a[:110]+'; no changes')
 return t.replace(a,b,1)
a=s.index('function delawareSimpleRenderR5(){');b=s.index('function openRenderMenuR75(',a);menu=s[a:b]
menu=once(menu,'<option value="beauty" selected>A · Beauty</option>','<option value="sketch" selected>Sketch · цвет и контуры, без теней</option><option value="beauty">A · Beauty</option>')
menu=once(menu,"rawSource:card.querySelector('[data-del-source]').value,delawarePromptR7:'locked'","rawSource:card.querySelector('[data-del-source]').value==='sketch'?'diffuse':card.querySelector('[data-del-source]').value,delawareSketchR10:card.querySelector('[data-del-source]').value==='sketch',delawarePromptR7:'locked'")
menu=menu.replace('Nano Banana 3 · Locked Photo R6','Nano Banana 3 · Exterior Sketch R10')
s=s[:a]+menu+s[b:]
s=once(s,"rawSource:['normal','beauty','diffuse','ao'].includes(settings?.rawSource)?settings.rawSource:'beauty',delawarePromptR7:'locked'","rawSource:['normal','beauty','diffuse','ao'].includes(settings?.rawSource)?settings.rawSource:'diffuse',delawareSketchR10:settings?.delawareSketchR10??!settings?.rawSource,delawarePromptR7:'locked'")
# Existing capture uses one actual camera and returns the raw image. Only the new
# sketch choice changes its diffuse pass; A, B and C remain separately available.
s=once(s,"mode:rawMode,materialGrade:clearDayR193()?copyFoliageGradeR194:null","mode:rawMode,sketch:pid==='project-delaware-premium-r1'&&settings.delawareSketchR10===true,materialGrade:settings.delawareSketchR10?null:(clearDayR193()?copyFoliageGradeR194:null)")
s=once(s,"referencePipeline='PHOTO RAW · '+rawMode;","referencePipeline=settings.delawareSketchR10&&pid==='project-delaware-premium-r1'?'DELAWARE FLAT SKETCH R10':'PHOTO RAW · '+rawMode;")
# Make sure new capture is loaded, while preserving all unrelated raw modes.
s,n=re.subn(r"(from './forma-photo-raw-r1\.js)\?[^']+'",r"\1?v=10-flat-sketch'",s)
if n!=1:raise SystemExit('Raw module import conflict; no changes')
# R9 wire profile remains unchanged to preserve the installed server hash protocol.
# R10 is the newly approved text, independent from the selected input image.
a=s.index('  const fixtures=',s.index('// FORMA DELAWARE LOCKED PHOTO R6'));b=s.index('  delawareLockedPromptR6=',a)
s=s[:a]+json.loads("\"  // FORMA DELAWARE FLAT SKETCH R10 — factual lighting only\\n  const fixtureGroups=new Map();\\n  const addFixture=(label,on)=>{const k=label+' '+(on?'ON':'OFF');fixtureGroups.set(k,(fixtureGroups.get(k)||0)+1);};\\n  for(const o of doc.objects||[]){\\n   if(!gardenLightingSpec[o.catalogId])continue;\\n   const f=gardenLightingState(o.catalogId,{time:a.time,weather:a.weather,height:o.height,brightness:o.brightness,kelvin:o.kelvin});\\n   if(f)addFixture(o.catalogId+' ('+f.kelvin+' K)',f.visible&&f.actualIntensity>0);\\n  }\\n  for(const o of sceneInfo.wallLights||[])addFixture('facade light',o.lit===true);\\n  scene.traverseVisible(g=>{\\n   if(g.name!=='forma-roof-garland'||!g.userData?.garland)return;\\n   let lit=false;g.traverseVisible(n=>{for(const m of [].concat(n.material||[]))if(m?.emissiveIntensity>0&&m.emissive?.getHex()!==0)lit=true;});\\n   const cfg=g.userData.garland;addFixture('roof garland '+cfg.type+' '+cfg.temperature+' '+cfg.placement,lit);\\n  });\\n  const fixtures='Reconstruct existing fixtures in their source positions, with their actual shapes and states. '+(fixtureGroups.size?'Actual scene lighting: '+[...fixtureGroups].map(([k,n])=>n+' '+k).join('; ')+'. ':'')+'Only existing enabled sources may emit light; never invent or switch on other lights. In rain reproduce wet surfaces and reflections; in dry weather keep them dry unless the selected scene specifies wetness.'+(sceneInfo.irrigation?.some(o=>o.active)?' Reconstruct visible active sprinkler droplets naturally.':'');\\n  if(settings?.delawareSketchR10&&captured.referencePipeline!=='DELAWARE FLAT SKETCH R10')throw Error('Flat sketch capture not verified; no paid request.');\\n\"")+s[b:]
pat=r'(?m)^  delawareLockedPromptR6="Create a professional architectural photograph[^\n]+?\.replace\('
template=json.loads("\"Create a professional architectural photograph of this real house, Nikon Z8{lens}. Preserve exactly the house architecture, geometry, proportions, original materials and colors, camera viewpoint, framing, and the layout and positions of all existing objects, paths, fences and fixtures.\\n\\nTreat the source as a geometry, composition and material-color guide, not as a final rendering. Fully redraw the lawn, trees, shrubs, flower beds and distant woodland as living nature, keeping their root positions, approximate sizes and overall arrangement. Rebuild fine branches, leaves, grass blades, bark, reflections and photographic depth from scratch. Do not copy synthetic 3D foliage, tiled grass, contour strokes or source shading. Natural restrained colors.\\n\\n{materials}\\n{lighting}\\n{fixtures}\"")
s,n=re.subn(pat,lambda _: '  delawareLockedPromptR6='+json.dumps(template,ensure_ascii=False)+'.replace(',s)
if n!=1:raise SystemExit('Prompt template conflict; no changes')
s=s.replace("const lighting='Keep the actual '","const lighting='Rebuild the real lighting independently of the unlit guide. Keep the actual '",1)
s=s.replace("+' lighting and existing lamp states.'+direction;","+' lighting and existing lamp states. '+(Number.isFinite(Number(sol.azimuth))&&Number.isFinite(Number(sol.elevation))?'Selected solar azimuth '+Math.round(Number(sol.azimuth))+'°, elevation '+Math.round(Number(sol.elevation))+'°. ':'')+(['overcast','rain','fog','snow'].includes(a.weather)?'Use the weather-appropriate diffuse sky, without inventing hard direct shadows. ': '')+direction;",1)
s=s.replace("captured.rawMode.toUpperCase()+' · LOCKED PHOTO R6 · '","(settings?.delawareSketchR10?'FLAT SKETCH R10':captured.rawMode.toUpperCase())+' · LOCKED PHOTO R10 · '",1)
# The raw pass uses MeshBasic albedo, no lighting or AO, plus a depth edge overlay.
r=once(r,"mode='all',materialGrade=null","mode='all',materialGrade=null,sketch=false")
r=once(r,"const materials=new Map(),swaps=[];","// FORMA DELAWARE FLAT SKETCH R10\n const materials=new Map(),swaps=[],hidden=[];const oldBackground=scene.background,oldEnvironment=scene.environment;")
r=once(r,"  scene.traverseVisible(n=>{\n   if(!n.isMesh||!n.material)return;","""  if(sketch){
   scene.background=new T.Color('#c7d7e1');scene.environment=null;
   scene.traverseVisible(n=>{if(n.isLight||(/sky|cloud|panorama|lens.?flare|light.?halo|sun.?disk|puddle.?reflection/i.test(n.name||'')&&!n.isLight)){hidden.push(n);n.visible=false;}});
  }
  scene.traverseVisible(n=>{
   if(!n.isMesh||!n.material)return;""")
r=once(r,"    if(!m||m.isShaderMaterial||m.isRawShaderMaterial||!m.color||m.displacementMap){special++;return m;}","""    if(!m)return m;
    if(m.isShaderMaterial||m.isRawShaderMaterial||!m.color||m.displacementMap){
     special++;
     if(!sketch)return m;
     if(materials.has(m))return materials.get(m);
     const label=[n.name,n.parent?.name,m.name].join(' ');
     const color=m.color?.isColor?m.color.clone():m.uniforms?.color?.value?.isColor?m.uniforms.color.value.clone():new T.Color(/grass|lawn|turf|terrain|ground|foliage|leaf|tree|plant|shrub/i.test(label)?'#657d49':/water|spray|droplet/i.test(label)?'#a9d2de':'#a7a8a5');
     const flat=new T.MeshBasicMaterial({color,map:m.map||null,alphaMap:m.alphaMap||null,vertexColors:!!m.vertexColors,side:m.side,transparent:!!m.transparent,opacity:m.opacity??1,alphaTest:m.alphaTest||0,depthWrite:m.depthWrite,depthTest:m.depthTest,toneMapped:false,fog:false});
     materials.set(m,flat);return flat;
    }""")
r=once(r,"    raw.name='PHOTO RAW '+(m.name||'');","""    if(sketch&&/grass|lawn|turf|foliage|leaf|leaves|shrub|plant/i.test([n.name,n.parent?.name,m.name].join(' '))&&!m.alphaTest&&!m.transparent&&!m.alphaMap){raw.map=null;}
    raw.name='PHOTO RAW '+(m.name||'');""")
r=once(r,"useAO:{value:0}","useAO:{value:0},useSketch:{value:sketch?1:0}")
r=once(r,"uniform float projScale,useAO;","uniform float projScale,useAO,useSketch;")
r=once(r," gl_FragColor=vec4(base.rgb*ao,1.);",""" float edge=0.;
 if(useSketch>.5&&d0<.99999){
  vec3 p=pos(vUv);float z=max(.1,-p.z);
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  float l=pos(clamp(vUv-dx,0.,1.)).z,r=pos(clamp(vUv+dx,0.,1.)).z,u=pos(clamp(vUv+dy,0.,1.)).z,b=pos(clamp(vUv-dy,0.,1.)).z;
  float jump=max(abs(l+r-2.*p.z),abs(u+b-2.*p.z))/z;
  edge=smoothstep(.003,.022,jump)*.67;
 }
 gl_FragColor=vec4(mix(base.rgb*ao,vec3(.11,.12,.13),edge),1.);""")
r=once(r,"  scene.fog=oldFog;renderer.toneMapping=oldTone;","  for(const n of hidden)n.visible=true;scene.background=oldBackground;scene.environment=oldEnvironment;\n  scene.fog=oldFog;renderer.toneMapping=oldTone;")
if 'exteriorPromptLock' not in s or 'lockedBodyR9' not in s or '&&!series&&!confirm(' not in s:raise SystemExit('R9 safety guard missing; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td);t=d/'raw.mjs';t.write_text(r);subprocess.run(['node','--check',str(t)],check=True)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code);subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; R10 FLAT SKETCH / R9 HASH GUARD PRESERVED',flush=True)
backup=root.parent.parent/'backups'/('delaware-flat-sketch-r10-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=False)
for f in (p,raw):shutil.copy2(f,backup/f.name)
def replace(path,value):
 t=path.with_name(path.name+'.r10-new');t.write_text(value);st=path.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,path)
try:
 replace(raw,r);replace(p,s)
 for f in (p,raw):
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+f.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as z:live=z.read().decode()
  if marker not in live:raise RuntimeError('Live check failed: '+f.name)
except BaseException:
 for f in (p,raw):shutil.copy2(backup/f.name,f)
 print('ROLLED BACK');raise
print('FORMA DELAWARE FLAT SKETCH R10 INSTALLED; backup:',backup)
PY
