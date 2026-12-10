#!/usr/bin/env bash
set -Eeuo pipefail
exec 9>/run/lock/forma-exterior-hybrid.lock
flock -n 9 || exit 1
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time,json
root=pathlib.Path(sys.argv[1]);p=root/'editor/forma-landscape-projects-r5.html';raw=p.with_name('forma-photo-raw-r1.js')
s=p.read_text();r=raw.read_text();marker='FORMA DELAWARE EDITORIAL GARDEN R13'
if marker in s and marker in r:print('Already installed');sys.exit(0)
if marker in s or marker in r:raise SystemExit('Partial install; no changes')
for v in ('FORMA DELAWARE AUTHORED ATMOSPHERE R12','FORMA DELAWARE VEGETATION REDRAW R11','FORMA DELAWARE PROMPT AUDIT R9'):
 if v not in s:raise SystemExit(v+' required; no changes')
def once(t,a,b):
 if t.count(a)!=1:raise SystemExit('Version conflict: '+a[:110]+'; no changes')
 return t.replace(a,b,1)
migration=json.loads("\"// FORMA DELAWARE EDITORIAL GARDEN R13\\nasync function delawareEditorialGardenR13(pid,storage){\\n if(pid!=='project-delaware-premium-r1')return;\\n const key='forma-landscape-masterplan-v1-'+pid,ek='forma-landscape-3d-extra-v1-'+pid,tag=key+':editorial-garden-r13';\\n if(storage.getItem(tag)==='1')return;\\n const raw=storage.getItem(key),rawExtra=storage.getItem(ek)||'[]';\\n if(!raw)throw Error('Delaware project missing');\\n const p=JSON.parse(raw),e=JSON.parse(rawExtra);\\n if(p.house?.modelKey!=='import-delaware-premium-r1'||p.site?.width!==44||p.site?.height!==48||p.site.boundary?.length>=3||!Array.isArray(e)||!Array.isArray(p.objects))throw Error('Delaware plot differs; migration skipped');\\n const solarKey='forma-landscape-3d-sun-v1-'+pid,ambientKey='forma-landscape-3d-atmosphere-v1-'+pid,panKey='forma-panorama-r198-'+pid,natKey=key+':nature-r8',camKey=key+':media-v1',viewKey=key+':saved-view-r36',presetKey=key+':light-presets-r9';\\n const sk=[key,ek,solarKey,ambientKey,viewKey],lk=[panKey,natKey,camKey,presetKey,key+':cameras-r5'];\\n const backup={stored:Object.fromEntries(sk.map(k=>[k,storage.getItem(k)])),local:Object.fromEntries(lk.map(k=>[k,localStorage.getItem(k)]))};\\n if(!localStorage.getItem(key+':backup-editorial-r13'))localStorage.setItem(key+':backup-editorial-r13',JSON.stringify(backup));\\n const parse=(v,d)=>{try{return JSON.parse(v)||d}catch{return d}};\\n const solar={...parse(storage.getItem(solarKey),{}).settings,azimuth:320,elevation:24,strength:1.18,softness:2.8};\\n const ambient=normalizeSceneAtmosphere({...parse(storage.getItem(ambientKey),{}),globalFill:95,clouds:27,cloudDensity:50,cloudTransmission:78,haze:22});\\n p.atmosphere={...p.atmosphere,time:'day',weather:'sunny'};\\n const shots=[[10.5,23,0,0,30,1.55],[-11.6,22.8,-.4,.1,30,1.55],[-11.6,-22.3,-.4,0,30,1.55],[11.8,-22.3,.3,0,30,1.55],[4.2,15.7,2.4,3.8,35,1.48],[-16.1,8.2,-7.2,1.3,36,1.52],[-7.8,17.9,-2,6,35,1.18],[14.5,12.8,6.5,5.1,45,1.4]];\\n const cameras=shots.map(([x,z,tx,tz,lens,h])=>{const d=Math.hypot(tx-x,tz-z);return{x,z,tx,tz,lens,h,dx:(tx-x)/d,dz:(tz-z)/d,d}});\\n const seg=(x,y,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a.x-t*dx,y-a.y-t*dy)};\\n const safe=(wx,wz,r,tree)=>{\\n  const x=wx+22,y=wz+24;if(x<.7||x>43.3||y<.7||y>47.3)return false;\\n  for(const h of [p.house,...(p.buildings||[])])if(Number.isFinite(h.x)&&Number.isFinite(h.y)&&Math.abs(x-h.x)<(Number(h.width)||0)/2+r+.65&&Math.abs(y-h.y)<(Number(h.height)||0)/2+r+.65)return false;\\n  if(p.objects.some(o=>o.points?.slice(1).some((b,j)=>['pavers','fills'].includes(o.type)&&seg(x,y,o.points[j],b)<(Number(o.width)||1.2)/2+r+.12)))return false;\\n  if(p.objects.some(o=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&Math.hypot(o.x-x,o.y-y)<(o.type==='trees'?(tree?3.1:.7):o.type==='lights'?r+.3:tree?.8:Math.max(.45,Math.min(1.0,r+(o.diameter||.3)*.3)))))return false;\\n  for(const c of cameras){const dx=wx-c.x,dz=wz-c.z,forward=dx*c.dx+dz*c.dz,side=Math.abs(dx*c.dz-dz*c.dx);if(Math.hypot(dx,dz)<(tree?1.8:1.15))return false;if(tree&&forward>0&&forward<Math.min(12,c.d)&&side<Math.max(1.4,forward*.21))return false;}\\n  return p.objects.length<470;\\n };\\n let trees=0,shrubs=0;\\n const add=(id,catalogId,type,wx,wz,height,diameter,rotation)=>{if(!safe(wx,wz,type==='trees'?.55:diameter*.32,type==='trees'))return false;p.objects.push({id:'del-r13-'+id,catalogId,type,x:wx+22,y:wz+24,height,diameter,rotation,variant:1});if(type==='trees')trees++;else shrubs++;return true;};\\n cameras.forEach((c,i)=>{\\n  for(const side of [-1,1]){\\n   // World-space fixed planting: one side framing tree where clearance allows.\\n   const basis=(depth,lateral)=>[c.x+c.dx*depth+c.dz*side*lateral,c.z+c.dz*depth-c.dx*side*lateral];\\n   const options=[[4,3.2],[5.3,4],[3.3,2.9],[6,4.6],[4.8,5.1]];\\n   for(const [d,l] of options){const [x,z]=basis(d,l);if(p.objects.some(o=>o.type==='trees'&&Math.hypot(o.x-22-x,o.y-24-z)<2.7))break;if(add('tree-'+i+'-'+side,side===-1?'oak':'birch','trees',x,z,side===-1?11.8:10.8,side===-1?7.2:5.5,(i*73+side*35+360)%360))break;}\\n   const mix=[['boxwood',.66,1.05],['hydrangea',.82,1.12],['fern',.48,.8],['juniper',.37,1.25]];\\n   mix.forEach(([id,h,w],j)=>{for(const shift of [0,.5,-.4]){const depth=2.2+j*.64+shift,lateral=depth*(18/c.lens)*(.83+(j%2)*.15);const [x,z]=basis(depth,lateral);if(add('near-'+i+'-'+side+'-'+j,id,'shrubs',x,z,h,w,(i*73+j*137)%360))break;}});\\n  }\\n });\\n let fences=e.filter(o=>o.type==='fence');\\n if(!fences.some(o=>o.perimeter)){const pts=perimeterPoints(p.site);const f={id:'del-r13-perimeter',type:'fence',perimeter:true,points:pts,x:pts[0].x,y:pts[0].y,rotation:0,fence:{openings:[{side:2,kind:'wicket',offset:18.75,width:1.3},{side:2,kind:'gate',offset:5,width:3.6,direction:'right'}]}};e.push(f);fences.push(f);}\\n for(const f of fences){const count=Math.max(1,(f.points?.length||2)-1),old=f.fence||{};f.fence={...old,style:'picket',height:1.75,sectionWidth:2.4,postWidth:.10,pitch:.115,clearance:.055,color:'graphite',sideStyles:Object.fromEntries(Array.from({length:count},(_,i)=>[i,'picket'])),sideFinishes:Object.fromEntries(Array.from({length:count},(_,i)=>[i,{...(old.sideFinishes?.[i]||{}),color:'graphite'}]))};}\\n const panorama=normalizePanorama({near:{type:'mixed',distance:65,height:24,rotation:18},far:{type:'mixed',distance:280,height:34,rotation:78},blur:2,haze:13,season:p.atmosphere.season});\\n const applyCamera=c=>({...c,atmosphere:structuredClone(p.atmosphere),solar:{...solar},ambient:{...ambient},lightPreset:'manual'});\\n try{\\n  storage.setItem(key,JSON.stringify(p));storage.setItem(ek,JSON.stringify(e));storage.setItem(solarKey,JSON.stringify({time:'day',settings:solar}));storage.setItem(ambientKey,JSON.stringify(ambient));\\n  localStorage.setItem(panKey,JSON.stringify(panorama));localStorage.setItem(natKey,JSON.stringify({...parse(localStorage.getItem(natKey),{}),enabled:false}));localStorage.setItem(presetKey,'manual');\\n  const list=parse(localStorage.getItem(camKey),null);\\n  if(Array.isArray(list))localStorage.setItem(camKey,JSON.stringify(list.map(c=>String(c.id||'').startsWith('delaware-camera-')?applyCamera(c):c)));\\n  else if(list!==null)throw Error('Camera storage structure differs');\\n  const saved=parse(storage.getItem(viewKey),null);if(saved)storage.setItem(viewKey,JSON.stringify(applyCamera(saved)));\\n  await storage.flush?.();storage.setItem(tag,'1');await storage.flush?.();\\n  console.info('Delaware editorial R13',{trees,shrubs,fences:fences.length});\\n }catch(err){\\n  for(const [k,v] of Object.entries(backup.stored)){if(v==null)storage.removeItem(k);else storage.setItem(k,v);}\\n  for(const [k,v] of Object.entries(backup.local)){if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}\\n  storage.removeItem(tag);await storage.flush?.();throw err;\\n }\\n}\\n\"")
s=once(s,'function delawareGardenR5(pid,storage){',migration+'\nfunction delawareGardenR5(pid,storage){')
a="try{await delawareGardenR5(pid,projectStorage);}catch(e){console.warn('Delaware garden R5 migration',e);status('Сад R5: '+e.message);}"
s=once(s,a,a+"try{await delawareEditorialGardenR13(pid,projectStorage);}catch(e){console.warn('Delaware R13 migration',e);status('Сад R13: '+e.message);}")
# Preserve exact current R11/R12 prompt; add one approved editorial paragraph
# before the factual slots. No legacy prompt blocks.
a=s.index('  delawareLockedPromptR6="Create a professional architectural photograph');b=s.index('\n',a);line=s[a:b]
photo=json.loads("\"For a high-end real architectural photograph, use the actual foreground trees and shrubs as layered natural framing, with readable shadowed foreground, a sharp house and a gradually softer distant forest. Rebuild the photographic forest horizon from the visible near and far landscape. When the selected weather and solar geometry permit, reproduce sunlight filtering through existing crowns, natural dappled shadows on the lawn and architecture, subtle transmitted leaf light, and realistic reflected light. Do not invent direct sun in overcast weather or force backlighting from a different direction. Preserve the existing dark graphite metal euro-picket fence: narrow vertical steel slats, visible regular gaps and matching posts, never wooden or mesh fencing. Keep natural restrained colors, authentic material texture and subtle optical depth, not artificial vignette or exaggerated blur.\"")
line=once(line,r'\n\n{materials}',r'\n\n'+photo+r'\n\n{materials}')
s=s[:a]+line+s[b:]
# Keep photographic alpha horizon meshes in the unlit source without replacing
# their alpha shader with solid gray materials. Set only weather/tone uniforms
# to neutral during the capture and restore them afterwards.
r=once(r,'const oldBackground=scene.background,oldEnvironment=scene.environment;','const oldBackground=scene.background,oldEnvironment=scene.environment;const horizonRestore=[]; // '+marker)
r=once(r,'    if(!m)return m;',"""    if(!m)return m;
    if(sketch&&n.parent?.userData?.formaDistantBackground&&m.isShaderMaterial&&m.uniforms?.photo){
     const u=m.uniforms;for(const [k,v] of [['tone',1],['haze',0]])if(u[k]){horizonRestore.push([u[k],u[k].value]);u[k].value=v;}
     if(u.tint?.value?.isColor){const c=u.tint.value;horizonRestore.push([u.tint,c.clone()]);u.tint.value=new T.Color(0xffffff);}
     return m;
    }""")
r=once(r,'  for(const n of hidden)n.visible=true;','  for(const [u,v] of horizonRestore)u.value=v;\n  for(const n of hidden)n.visible=true;')
s,n=re.subn(r"(from './forma-photo-raw-r1\.js)\?[^']+'",r"\1?v=13-editorial-horizon'",s)
if n!=1:raise SystemExit('Raw module import conflict; no changes')
if 'lockedBodyR9' not in s or 'exteriorPromptLock' not in s:raise SystemExit('Audit guard missing; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td);t=d/'raw.mjs';t.write_text(r);subprocess.run(['node','--check',str(t)],check=True)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code);subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; EDITORIAL GARDEN / PNG HORIZON / R9 AUDIT',flush=True)
backup=root.parent.parent/'backups'/('delaware-editorial-r13-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=False)
for f in (p,raw):shutil.copy2(f,backup/f.name)
def replace(path,value):
 t=path.with_name(path.name+'.r13-new');t.write_text(value);st=path.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,path)
try:
 replace(raw,r);replace(p,s)
 for f in (p,raw):
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+f.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as z:live=z.read().decode()
  if marker not in live:raise RuntimeError('Live check failed: '+f.name)
except BaseException:
 for f in (p,raw):shutil.copy2(backup/f.name,f)
 print('ROLLED BACK');raise
print('FORMA DELAWARE EDITORIAL GARDEN R13 INSTALLED; backup:',backup)
PY
