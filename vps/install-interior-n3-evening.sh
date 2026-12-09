#!/usr/bin/env bash
set -Eeuo pipefail
export LC_ALL=C
exec 9>/run/lock/forma-interior-photo-n3.lock
flock -n 9 || { echo "Another update is running"; exit 1; }
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time,json
root=pathlib.Path(sys.argv[1]); ed=root/'editor'
names=['forma-interior-photo-n3.js','forma-house9950-render-r38-23.js','forma-house9950-review-r38.html','forma-interior-walk20-physical-daylight.html','forma-interior-walk20-1-daylight-quality.html','forma-interior-walk20-2-invisible-corners.html']
day='Сделай профессиональную архитектурную фотографию реального интерьера. Сохрани геометрию, ракурс, материалы и их цвета. Свет, тени, отражения и фотографическую обработку выполни на своё усмотрение.'
evening='Сделай профессиональную архитектурную фотографию реального интерьера вечером, после заката. За окнами сумерки, внутри работает существующее искусственное освещение. Сохрани геометрию, ракурс, материалы и их цвета. Свет, тени и отражения выполни на своё усмотрение.'
q=lambda s:json.dumps(s,ensure_ascii=False)
before=" if(settings.model==='nano-banana-3')return "+q(day)+";"
after=" if(settings.model==='nano-banana-3')return (info.evening||/night|evening|blue.hour|синий час|сумерки|вечер|ночь/i.test(String(info.weather||'')))?"+q(evening)+":"+q(day)+";"
def rep(s,a,b):
 if b in s:return s
 if s.count(a)!=1:raise ValueError('Unexpected version: '+a[:90])
 return s.replace(a,b,1)
stage={}
for i,name in enumerate(names):
 s=(ed/name).read_text(encoding='utf-8')
 if i==0:s=rep(s,before,after)
 elif i==2:s=rep(s,'forma-house9950-render-r38-23.js?v=3833-minimal','forma-house9950-render-r38-23.js?v=3834-evening')
 else:
  s=rep(s,'forma-interior-photo-n3.js?v=2-minimal','forma-interior-photo-n3.js?v=3-evening')
  if 'INTERIOR-PHOTO-N3-MINIMAL-TIME' not in s:s=rep(s,'INTERIOR-PHOTO-N3-MINIMAL','INTERIOR-PHOTO-N3-MINIMAL-TIME')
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
 test=d/'test.mjs';test.write_text("import {buildInteriorPhotoPrompt as p} from './helper.mjs';\nconst n={model:'nano-banana-3'};\nif(p({evening:false},n)!=="+q(day)+"||p({evening:true},n)!=="+q(evening)+"||p({weather:'синий час'},n)!=="+q(evening)+"||p({},{model:'nano-banana-2.1'}).length<500)throw Error('Prompt test');\nconsole.log('DAY AND EVENING PROMPT TEST OK');",encoding='utf-8')
 subprocess.run(['node',str(test)],check=True)
backup=root.parent.parent/'backups'/('interior-evening-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=True)
for name in names:shutil.copy2(ed/name,backup/name)
try:
 for name,s in stage.items():
  p=ed/name;t=p.with_name(name+'.evening-new');t.write_text(s,encoding='utf-8');os.chmod(t,0o644);os.replace(t,p)
 for name,marker in [(names[0],evening),(names[1],'v=3-evening'),(names[2],'v=3834-evening'),*[(n,'v=3-evening') for n in names[3:]]]:
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:
   if marker not in r.read().decode('utf-8'):raise ValueError('Live check failed: '+name)
except Exception:
 for name in names:shutil.copy2(backup/name,ed/name)
 print('ROLLED BACK');raise
print('INTERIOR N3 DAY EVENING INSTALLED; backup:',backup)
PY
