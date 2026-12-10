#!/usr/bin/env bash
set -Eeuo pipefail
exec 9>/run/lock/forma-exterior-hybrid.lock
flock -n 9 || exit 1
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time,json
root=pathlib.Path(sys.argv[1]);p=root/'editor/forma-landscape-projects-r5.html'
s=p.read_text(encoding='utf-8')
marker='FORMA DELAWARE LOCKED PHOTO R6'
if marker in s:print('Already installed');sys.exit(0)
if 'FORMA DELAWARE GARDEN R5' not in s:raise SystemExit('Garden R5 not installed; no changes')
pat=r"if\(delawareExteriorR5\)\{\s*if\(captured\.rawMode!=='beauty'\|\|!rawPromptPair\?\.detailed\)[\s\S]*?\n\s*\}(?=\s*if\(dryPhoto\)\{)"
s,n=re.subn(pat,lambda _:json.loads("\"let delawareLockedPromptR6=null;\\n if(delawareExteriorR5){\\n  if(captured.rawMode!=='beauty')throw Error('Beauty A не подтверждён. Платный запрос не отправлен.');\\n  // FORMA DELAWARE LOCKED PHOTO R6 — do not append legacy prompts.\\n  const cm=captured.cameraMeta||{},fov=Number(cm.cameraFovDegrees),aspect=Number(cm.cameraAspect),lens=fov>0&&fov<179&&aspect>0?Math.round(18/(aspect*Math.tan(fov*Math.PI/360))):null;\\n  const a=sceneInfo.atmosphere||{},sol=sceneInfo.solarAngles||{},sunR6=scene.getObjectByName('sun');\\n  let direction='';\\n  if(sunR6?.visible&&sunR6.intensity>.2&&Number(sol.elevation)>0&&!['overcast','rain','fog','snow'].includes(a.weather)&&Array.isArray(cm.cameraQuaternion)){\\n   const v=sunR6.getWorldPosition(new THREE.Vector3()).sub(sunR6.target.getWorldPosition(new THREE.Vector3())).normalize().applyQuaternion(new THREE.Quaternion().fromArray(cm.cameraQuaternion).invert());\\n   const side=Math.abs(v.x)>.15?(v.x>0?'camera right':'camera left'):'center';\\n   const depth=v.z>.18?'from the camera side':v.z<-.18?'from beyond the subject toward the camera':'side lighting';\\n   direction=' Sun direction: '+side+', '+depth+'; azimuth '+Math.round(Number(sol.azimuth))+'°, elevation '+Math.round(Number(sol.elevation))+'°.';\\n  }\\n  const names=[...new Set((sceneInfo.importedMaterialPassport||[]).flatMap(b=>b.materials||[]).map(m=>String(m.name||'').replace(/^Delaware\\\\s*·\\\\s*/i,'').replace(/[\\\\r\\\\n<>]/g,' ').trim()).filter(Boolean))].slice(0,12);\\n  const materials=names.length?'Existing materials: '+names.join('; ')+'. Preserve the actual source colors.':'Preserve the visible original finishes and colors.';\\n  const lighting='Keep the actual '+(a.season||'')+' '+(a.time||'')+' '+(a.weather||'')+' lighting and existing lamp states.'+direction;\\n  const fixtures='Reconstruct existing fixtures and landscape surfaces faithfully. '+(sceneInfo.irrigation?.some(o=>o.active)?'Where the active sprinkler is visible, reconstruct its fine sunlit water droplets.':'');\\n  delawareLockedPromptR6=\\\"Create a professional architectural photograph of this real house, Nikon Z8{lens}. Preserve exactly the house architecture, geometry, proportions, original materials and colors, camera viewpoint and framing. Keep the existing layout, scale and positions of all objects and plants.\\\\n\\\\nReconstruct the entire visible scene as a real photograph: natural vegetation, grass, trees, distant woodland, paving, glass, reflections, surface detail, light and shadows. Do not copy the artificial appearance of the 3D models. Preserve the existing design and arrangement. Natural restrained colors and photographic depth.\\\\n\\\\n{materials}\\\\n{lighting}\\\\n{fixtures}\\\".replace(/\\\\{(lens|materials|lighting|fixtures)\\\\}/g,(_,k)=>({lens:lens?' with the current '+lens+' mm equivalent lens':'',materials,lighting,fixtures})[k]).trim();\\n  p.prompt=delawareLockedPromptR6;\\n  p.landscapeModel='nano-banana-3';\\n  p.landscapeMasterplan={...sceneInfo,photoSourceMode:'beauty',photoPromptStyle:'locked-photo-r6'};\\n  rawPromptPair=null;\\n }\\n\""),s)
if n!=1:raise SystemExit('R5 final prompt block conflict; no changes')
anchor='dispatchedR363=true;billingUnknownR363=true;\n    const traceR11='
# whitespace differs between deployed variants; find trace rather than dispatch flag alone.
pat=r'dispatchedR363=true;billingUnknownR363=true;(?=\s*const traceR11=)'
guard="""if(delawareExteriorR5&&(p.prompt!==delawareLockedPromptR6||!delawareLockedPromptR6||p.landscapeModel!=='nano-banana-3'||captured.rawMode!=='beauty'||p.image!==captured.image))throw Error('LOCKED PHOTO R6: запрос изменён. Платный запрос не отправлен.');
    dispatchedR363=true;billingUnknownR363=true;"""
s,n=re.subn(pat,lambda _:guard,s)
if n!=1:raise SystemExit('Dispatch guard conflict; no changes')
s=s.replace("h.textContent='Beauty A · Photo Pro · '+p.landscapeModel+' · бесплатно'","h.textContent='Beauty A · LOCKED PHOTO R6 · '+p.landscapeModel+' · бесплатно'",1)
s=s.replace('Beauty A · Photo Pro · Nano Banana 3','Beauty A · Locked Photo R6 · Nano Banana 3',1)
if '&&!series&&!confirm(' not in s:raise SystemExit('Confirmation not verified; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; LOCKED PROMPT R6 / BEAUTY / BANANA 3 GUARD PRESENT',flush=True)
 backup=root.parent.parent/'backups'/('delaware-locked-photo-r6-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.locked-new');t.write_text(s,encoding='utf-8');os.chmod(t,p.stat().st_mode&0o777);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA DELAWARE LOCKED PHOTO R6 INSTALLED; backup:',backup)
PY
