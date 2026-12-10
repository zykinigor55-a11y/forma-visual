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
marker='FORMA DELAWARE SOURCE ONLY R8'
if marker in s:print('Already installed');sys.exit(0)
if 'FORMA DELAWARE SOURCE CHOICE R7' not in s:raise SystemExit('R7 not installed; no changes')
def once(a,b):
 global s
 if s.count(a)!=1:raise SystemExit('Version conflict: '+a[:110]+'; no changes')
 s=s.replace(a,b,1)
a=s.index('function delawareSimpleRenderR5(){')
b=s.index('function openRenderMenuR75(',a)
menu=s[a:b]
old='<option value="beauty" selected>A · Beauty — прежний PHOTO PRO</option>'
if menu.count(old)!=1:raise SystemExit('Menu conflict; no changes')
menu=menu.replace(old,'<option value="beauty" selected>A · Beauty</option>',1)
menu=menu.replace('<option value="locked">A · Beauty — Locked Photo R6</option>','',1)
menu=menu.replace('Nano Banana 3</small>','Nano Banana 3 · Locked Photo R6</small>',1)
old="rawSource:card.querySelector('[data-del-source]').value==='locked'?'beauty':card.querySelector('[data-del-source]').value,delawarePromptR7:card.querySelector('[data-del-source]').value==='locked'?'locked':'original'"
if menu.count(old)!=1:raise SystemExit('Menu source binding conflict; no changes')
menu=menu.replace(old,"rawSource:card.querySelector('[data-del-source]').value,delawarePromptR7:'locked'",1)
s=s[:a]+menu+s[b:]
# Keep exactly the approved R6 template. Remove R7's legacy prompt branch.
start="if(delawareExteriorR5&&settings?.delawarePromptR7==='original'){"
end="}else if(delawareExteriorR5){"
a=s.index(start,s.index('let delawareLockedPromptR6=null;'))
b=s.index(end,a)
if 'p.prompt=rawPromptPair.detailed;' not in s[a:b]:raise SystemExit('Legacy branch not verified; no changes')
s=s[:a]+'// '+marker+'\n if(delawareExteriorR5){'+s[b+len(end):]
once("if(captured.rawMode!=='beauty')throw Error('Beauty A не подтверждён. Платный запрос не отправлен.');","if(captured.rawMode!==(settings?.rawSource||'beauty'))throw Error('Выбранный исходник не подтверждён. Платный запрос не отправлен.');")
once("photoSourceMode:'beauty',photoPromptStyle:'locked-photo-r6'","photoSourceMode:captured.rawMode,photoPromptStyle:'locked-photo-r6'")
once("captured.rawMode!==(settings?.delawarePromptR7==='original'?settings.rawSource:'beauty')","captured.rawMode!==(settings?.rawSource||'beauty')")
once("h.textContent=(settings?.delawarePromptR7==='original'?captured.rawMode.toUpperCase()+' · прежний профиль':'Beauty A · LOCKED PHOTO R6')+' · '+p.landscapeModel+' · бесплатно'","h.textContent=captured.rawMode.toUpperCase()+' · LOCKED PHOTO R6 · '+p.landscapeModel+' · бесплатно'")
# The R7 source selector already sets a nonempty prompt flag. Enforce it for media requests too.
once("rawSource:['normal','beauty','diffuse','ao'].includes(settings?.rawSource)?settings.rawSource:'beauty',rawPromptStyle:'detailed'","rawSource:['normal','beauty','diffuse','ao'].includes(settings?.rawSource)?settings.rawSource:'beauty',delawarePromptR7:'locked',rawPromptStyle:'detailed'")
# Avoid executing older prompt builders for Delaware at all. The independent R6
# block follows them and needs only the captured scene and its actual properties.
a=s.index("const usePhotoFreedomR10=")
b=s.index("let delawareLockedPromptR6=null;",a)
oldblock=s[a:b]
# Old builders also declare trace variables used by other projects. Leave their
# declarations and computation intact; their output is discarded by R6.
# Verify the canonical literal has not been changed by this patch.
before=p.read_text(encoding='utf-8')
pat=r'delawareLockedPromptR6="Create a professional architectural photograph[^\n]+'
if len(re.findall(pat,before))!=1 or re.findall(pat,before)!=re.findall(pat,s):raise SystemExit('R6 literal changed; no changes')
if '&&!series&&!confirm(' not in s:raise SystemExit('Confirmation not verified; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; R6 TEMPLATE UNCHANGED; SOURCE SELECTOR INDEPENDENT',flush=True)
 backup=root.parent.parent/'backups'/('delaware-source-r8-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.source-new');t.write_text(s,encoding='utf-8');os.chmod(t,p.stat().st_mode&0o777);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA DELAWARE SOURCE ONLY R8 INSTALLED; backup:',backup)
PY
