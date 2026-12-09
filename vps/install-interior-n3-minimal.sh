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
names=['forma-interior-photo-n3.js','forma-house9950-render-r38-23.js','forma-house9950-review-r38.html','forma-interior-walk20-physical-daylight.html','forma-interior-walk20-1-daylight-quality.html','forma-interior-walk20-2-invisible-corners.html']
prompt='Сделай профессиональную архитектурную фотографию реального интерьера. Сохрани геометрию, ракурс, материалы и их цвета. Свет, тени, отражения и фотографическую обработку выполни на своё усмотрение.'
def rep(s,a,b):
 if b in s and a not in s: return s
 if s.count(a)!=1: raise ValueError('Unexpected version: '+a[:90])
 return s.replace(a,b,1)
stage={}
for i,name in enumerate(names):
 p=ed/name;s=p.read_text(encoding='utf-8')
 if i==0:
  marker="export function buildInteriorPhotoPrompt(info={},settings={},materials=''){"
  line=" if(settings.model==='nano-banana-3')return "+__import__('json').dumps(prompt,ensure_ascii=False)+";"
  if line not in s: s=rep(s,marker,marker+'\n'+line)
 elif i==1:
  s=rep(s,'forma-interior-photo-n3.js?v=1','forma-interior-photo-n3.js?v=2-minimal')
  s=rep(s,"promptRevision:'INTERIOR-PHOTO-N3-SKETCH'","promptRevision:s.model==='nano-banana-3'&&!getPlan()?'INTERIOR-PHOTO-N3-MINIMAL':'INTERIOR-PHOTO-N3-SKETCH'")
 elif i==2:
  s=rep(s,'forma-house9950-render-r38-23.js?v=3831-photo-n3','forma-house9950-render-r38-23.js?v=3833-minimal')
  # Preserve local import map and curtain MIME repair; do not replace the HTML from GitHub.
 else:
  s=rep(s,'forma-interior-photo-n3.js?v=1','forma-interior-photo-n3.js?v=2-minimal')
  s=rep(s,'buildInteriorPhotoPrompt(s.info,{aspect,resolution},s.materialText)','buildInteriorPhotoPrompt(s.info,{model,aspect,resolution},s.materialText)')
  s=rep(s,"promptRevision:'INTERIOR-PHOTO-N3-SKETCH'","promptRevision:model==='nano-banana-3'?'INTERIOR-PHOTO-N3-MINIMAL':'INTERIOR-PHOTO-N3-SKETCH'")
 stage[name]=s
with tempfile.TemporaryDirectory() as d:
 d=pathlib.Path(d)
 for name,s in stage.items():
  scripts=[('module',s)] if name.endswith('.js') else re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)
  for i,(attrs,code) in enumerate(scripts):
   if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
   p=d/(name+str(i)+('.mjs' if 'module' in attrs else '.cjs'));p.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(p)],check=True)
  print('SYNTAX OK',name)
 helper=d/'helper.mjs';helper.write_text(stage[names[0]],encoding='utf-8')
 test=d/'test.mjs';test.write_text("import {buildInteriorPhotoPrompt as p} from './helper.mjs';\nif(p({},{model:'nano-banana-3'})!=="+__import__('json').dumps(prompt,ensure_ascii=False)+"||p({},{model:'nano-banana-2.1'}).length<500)throw Error('Prompt test');\nconsole.log('PROMPT TEST OK: 3 minimal, 2.1 unchanged');",encoding='utf-8')
 subprocess.run(['node',str(test)],check=True)
backup=root.parent.parent/'backups'/('interior-minimal-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=True)
for name in names:shutil.copy2(ed/name,backup/name)
try:
 for name,s in stage.items():
  p=ed/name;t=p.with_name(name+'.minimal-new');t.write_text(s,encoding='utf-8');os.chmod(t,0o644);os.replace(t,p)
 for name,marker in [(names[0],prompt),(names[1],'v=2-minimal'),(names[2],'v=3833-minimal'),*[(n,'v=2-minimal') for n in names[3:]]]:
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:
   if marker not in r.read().decode('utf-8'):raise ValueError('Live check failed: '+name)
except Exception:
 for name in names:shutil.copy2(backup/name,ed/name)
 print('ROLLED BACK');raise
print('INTERIOR N3 MINIMAL INSTALLED; backup:',backup)
PY
