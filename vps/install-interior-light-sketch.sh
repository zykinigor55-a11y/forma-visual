#!/usr/bin/env bash
set -Eeuo pipefail
export LC_ALL=C
exec 9>/run/lock/forma-interior-photo-n3.lock
flock -n 9 || { echo "Another update is running"; exit 1; }
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time
root=pathlib.Path(sys.argv[1]); ed=root/'editor'
repo='https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/'
site='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'
new='1f9b3dbe5f53180432032d35915de9fa09418db8'
bases=['e8a9c8836b0a2e49158e5cf80e648d247dfd6205','d90d8a306a137d925ac07188c77a27f573679825','142a1855a2945139237b5f78c2b35703981ef9c8','f14a9661e66fbe4ce6bc9b69e59d178e9882ec26']
names=['forma-interior-photo-n3.js','forma-house9950-render-r38-23.js','forma-house9950-review-r38.html','forma-house-styling-house9950-r38-23.js','forma-interior-walk20-physical-daylight.html','forma-interior-walk20-1-daylight-quality.html','forma-interior-walk20-2-invisible-corners.html']
markers=['describeInteriorCatalogRows','v=5-light-sketch','v=3836-light-sketch',"bronze.name='Сатиновая бронза'",'v=5-light-sketch','v=5-light-sketch','v=5-light-sketch']
def get(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'FORMA deployment','Cache-Control':'no-cache'}),timeout=45) as r:return r.read()
def source(ref,name):return get(repo+ref+'/editor/'+name)
def check(name,data,d):
 s=data.decode('utf-8')
 scripts=[('module',s)] if name.endswith('.js') else re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)
 for i,(attrs,code) in enumerate(scripts):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  p=d/(name+str(i)+('.mjs' if 'module' in attrs else '.cjs'));p.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(p)],check=True)
 print('SYNTAX OK',name,flush=True)
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td);stage={}
 for name,marker in zip(names,markers):
  p=ed/name;current=p.read_bytes();final=source(new,name)
  if current==final:stage[name]=current
  elif marker.encode() in current and (name!=names[2] or b'v=3836-material-name' in current):stage[name]=current
  else:
   if name==names[0]:
    if b'export function captureInteriorSketch' not in current:raise SystemExit('Unknown helper version; no changes')
    stage[name]=final
   else:
    # Patch the actual deployed file, not a wholesale HTML replacement.
    # This preserves the VPS-local Three.js import map and curtain MIME repair.
    b=d/'base';n=d/'new';t=d/'target';n.write_bytes(final)
    found=False
    for ref in bases:
     try:old=source(ref,name)
     except Exception:continue
     if old==final:continue
     if current==old:stage[name]=final;found=True;break
     # Version-specific source must agree with the live render import.
     oldtext=old.decode('utf-8');curtext=current.decode('utf-8')
     key=r'forma-(?:house9950-render-r38-23|interior-photo-n3)\.js\?v=[\w-]+'
     oldtags=set(re.findall(key,oldtext));curtags=set(re.findall(key,curtext))
     if oldtags and curtags and not oldtags.issubset(curtags):continue
     b.write_bytes(old);t.write_bytes(current)
     diff=subprocess.run(['diff','-U1',str(b),str(n)],capture_output=True)
     if diff.returncode!=1:continue
     run=subprocess.run(['patch','--batch','--forward','--fuzz=0',str(t)],input=diff.stdout,capture_output=True)
     if run.returncode==0 and marker.encode() in t.read_bytes():
      stage[name]=t.read_bytes();found=True;break
    if not found:raise SystemExit('Local version conflict: '+name+'; no files installed')
  check(name,stage[name],d)
 # Ensure already repaired local 3D dependencies stay in place.
 oldhtml=(ed/names[2]).read_bytes()
 for required in (b'./vendor/three-0.169.0/',b'3832-mime'):
  if required in oldhtml and required not in stage[names[2]]:raise SystemExit('Local repair would be lost; no changes')
 helper=d/'helper.mjs';helper.write_bytes(stage[names[0]])
 test=d/'test.mjs';test.write_text("""import {buildInteriorPhotoPrompt as p} from './helper.mjs';
 const n={model:'nano-banana-3'};
 const day=p({weather:'sunny',solar:{intensity:3,elevation:35,azimuth:135,direction:'справа'},groups:{stairs:50},materialLocations:['Подвес — сатиновая бронза'],catalogMaterials:['Пол — дуб']},n,'PBR');
 const night=p({evening:true,solar:{intensity:3,elevation:35,azimuth:135,direction:'справа'}},n);
 if(!day.includes('135°')||!day.includes('бронза')||!day.includes('дуб')||day.includes('PBR')||!night.includes('сумерки')||night.includes('135°'))throw Error('Prompt test failed');
 console.log('DAY / EVENING / MATERIAL PROMPT TEST OK');
 """,encoding='utf-8')
 subprocess.run(['node',str(test)],check=True)
 backup=root.parent.parent/'backups'/('interior-light-sketch-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=True)
 for name in names:shutil.copy2(ed/name,backup/name)
 try:
  for name,data in stage.items():
   p=ed/name;t=p.with_name(name+'.sketch-new');t.write_bytes(data);os.chmod(t,0o644);os.replace(t,p)
  for name,marker in zip(names,markers):
   live=get(site+name+'?verify='+str(time.time_ns()))
   if marker.encode() not in live:raise ValueError('Live check failed: '+name)
 except Exception:
  for name in names:shutil.copy2(backup/name,ed/name)
  print('ROLLED BACK');raise
 print('FORMA LIGHT SKETCH INSTALLED; backup:',backup)
PY
