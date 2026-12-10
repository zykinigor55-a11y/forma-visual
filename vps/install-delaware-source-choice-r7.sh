#!/usr/bin/env bash
set -Eeuo pipefail
exec 9>/run/lock/forma-exterior-hybrid.lock
flock -n 9 || exit 1
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time
root=pathlib.Path(sys.argv[1]);p=root/'editor/forma-landscape-projects-r5.html'
s=p.read_text(encoding='utf-8')
marker='FORMA DELAWARE SOURCE CHOICE R7'
if marker in s:print('Already installed');sys.exit(0)
if 'FORMA DELAWARE LOCKED PHOTO R6' not in s:raise SystemExit('Locked R6 not installed; no changes')
def once(a,b):
 global s
 if s.count(a)!=1:raise SystemExit('Version conflict: '+a[:110]+'; no changes')
 s=s.replace(a,b,1)
a=s.index('function delawareSimpleRenderR5(){')
b=s.index('function openRenderMenuR75(',a)
menu=s[a:b]
old='<label>Размер кадра<select data-aspect'
new='<label>Исходник для Banana<select data-del-source style="width:100%;margin-top:5px;padding:10px"><option value="normal">Обычный FORMA · без изменений</option><option value="beauty" selected>A · Beauty — прежний PHOTO PRO</option><option value="diffuse">B · Diffuse — исходные материалы</option><option value="ao">C · Diffuse × AO — материалы и контактные тени</option><option value="locked">A · Beauty — Locked Photo R6</option></select></label><label>Размер кадра<select data-aspect'
if menu.count(old)!=1:raise SystemExit('Menu conflict; no changes')
menu=menu.replace(old,new,1)
menu=menu.replace('Beauty A · Locked Photo R6 · Nano Banana 3','Nano Banana 3',1)
if menu.count("rawSource:'beauty',rawPromptStyle:'detailed'")!=1:raise SystemExit('Menu settings conflict; no changes')
menu=menu.replace("rawSource:'beauty',rawPromptStyle:'detailed'","rawSource:card.querySelector('[data-del-source]').value==='locked'?'beauty':card.querySelector('[data-del-source]').value,delawarePromptR7:card.querySelector('[data-del-source]').value==='locked'?'locked':'original',rawPromptStyle:'detailed'",1)
s=s[:a]+menu+s[b:]
once("if(delawareExteriorR5)settings={resolution:'1K',aspect:'16:9',file:'png',...(settings||{}),rawSource:'beauty',rawPromptStyle:'detailed',referenceLab:false,fitHouse:false,delawareHybrid:false,delawareAutoR3:false};","""// FORMA DELAWARE SOURCE CHOICE R7
 if(delawareExteriorR5)settings={resolution:'1K',aspect:'16:9',file:'png',...(settings||{}),rawSource:['normal','beauty','diffuse','ao'].includes(settings?.rawSource)?settings.rawSource:'beauty',rawPromptStyle:'detailed',referenceLab:false,fitHouse:false,delawareHybrid:false,delawareAutoR3:false};
""")
# Do not let the hybrid viewport replace an explicitly selected source.
for old in ["if(delawareHybridActive()&&!precision&&!['beauty','diffuse','ao','all'].includes(settings?.rawSource))settings=", "if(delawareHybridActive()&&!precision)settings="]:
 if old in s:
  once(old,old.replace('&&!precision','&&!precision&&!(pid===\'project-delaware-premium-r1\'&&settings?.delawarePromptR7)'))
once("let delawareLockedPromptR6=null;\n if(delawareExteriorR5){","""let delawareLockedPromptR6=null;
 if(delawareExteriorR5&&settings?.delawarePromptR7==='original'){
  if(captured.rawMode!==settings.rawSource)throw Error('Выбранный исходник не подтверждён. Платный запрос не отправлен.');
  if(captured.rawMode!=='normal'){
   if(!rawPromptPair?.detailed)throw Error('PHOTO PRO не собран. Платный запрос не отправлен.');
   p.prompt=rawPromptPair.detailed;
  }
  delawareLockedPromptR6=p.prompt;
  p.landscapeModel='nano-banana-3';
  p.landscapeMasterplan={...sceneInfo,photoSourceMode:captured.rawMode,photoPromptStyle:'detailed'};
 }else if(delawareExteriorR5){""")
once("p.landscapeModel!=='nano-banana-3'||captured.rawMode!=='beauty'||p.image!==captured.image","p.landscapeModel!=='nano-banana-3'||captured.rawMode!==(settings?.delawarePromptR7==='original'?settings.rawSource:'beauty')||p.image!==captured.image")
once("h.textContent='Beauty A · LOCKED PHOTO R6 · '+p.landscapeModel+' · бесплатно'","h.textContent=(settings?.delawarePromptR7==='original'?captured.rawMode.toUpperCase()+' · прежний профиль':'Beauty A · LOCKED PHOTO R6')+' · '+p.landscapeModel+' · бесплатно'")
if '&&!series&&!confirm(' not in s:raise SystemExit('Confirmation not verified; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; SOURCE CHOICE; R6 TEMPLATE PRESERVED',flush=True)
 backup=root.parent.parent/'backups'/('delaware-source-r7-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.source-new');t.write_text(s,encoding='utf-8');os.chmod(t,p.stat().st_mode&0o777);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA DELAWARE SOURCE CHOICE R7 INSTALLED; backup:',backup)
PY
