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
marker='FORMA DELAWARE CLASSIC BANANA3 R2'
if marker in s:print('Already installed');sys.exit(0)
if 'FORMA DELAWARE HYBRID R1' not in s:raise SystemExit('Hybrid R1 not found; no changes')
def once(pattern,repl):
 global s
 s,n=re.subn(pattern,repl,s)
 if n!=1:raise SystemExit('Version conflict: '+pattern[:100]+' count='+str(n)+'; no changes')
# Repair the prior manual patch if it actually installed. Never fabricate a series object.
if 'DELAWARE IOWA BANANA3 R1' in s:
 once(r'// DELAWARE IOWA BANANA3 R1\s*function delawareIowaBanana3R1[\s\S]*?(?=async function renderAi\()', '')
 once(r'\(\{series,settings\}=delawareIowaBanana3R1\(series,precision,settings\)\);','')
 once(r"const delawareIowaR48=pid==='project-delaware-premium-r1'&&precision!==true;\s*const captured=captureFramedR277\(precision,\{[\s\S]*?\}\);let image=captured\.image;", "const captured=captureFramedR277(precision,{...(settings||{}),referenceLab:premiumPhoto&&(settings?.referenceLab??referenceLabDefault()),photo:premiumPhoto?selectedPhoto:{fitVehicle:false}});let image=captured.image;")
# Classic = ordinary viewport, hybrid remains separately selectable.
header='async function renderAi(series=null,precision=null,settings=null,dryPhoto=false){'
if s.count(header)!=1:raise SystemExit('Render function conflict; no changes')
s=s.replace(header,header+"""
 // FORMA DELAWARE CLASSIC BANANA3 R2
 const delawareClassicR2=pid==='project-delaware-premium-r1'&&precision!==true&&!delawareHybridActive();
 if(delawareClassicR2&&settings)settings={...settings,rawSource:'normal',referenceLab:false,delawareHybrid:false};
""",1)
once(r'(?m)^(\s*const model=)([^;\n]+);(?=\s*precision=precision===true;)',lambda m:m.group(1)+"delawareClassicR2?'nano-banana-3':("+m.group(2)+");")
# Retain the existing model restriction for every other workflow.
gate=r"(?m)^(\s*)if\(([^\n]+)\)throw Error\('На GitHub сейчас подключается только фотографический режим Nano Banana\.'\);"
if re.search(gate,s):
 once(gate,lambda m:m.group(1)+"if(("+m.group(2)+")&&!(delawareClassicR2&&model==='nano-banana-3'))throw Error('На GitHub сейчас подключается только фотографический режим Nano Banana.');")
# Preserve ordinary R24 prompt builder and confirmation. No changes to hybrid prompt.
if 'p.prompt=buildDelawarePhotoR45(sceneInfo,selectedPhoto' not in s or '&&!series&&!confirm(' not in s:
 raise SystemExit('Classic prompt or confirmation not verified; no changes')
if 'function delawareIowaBanana3R1' in s:raise SystemExit('Obsolete helper remains; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; CLASSIC PROMPT AND PAID CONFIRMATION PRESENT',flush=True)
 backup=root.parent.parent/'backups'/('delaware-classic-b3-r2-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.classic-new');t.write_text(s,encoding='utf-8');os.chmod(t,0o644);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA DELAWARE CLASSIC BANANA3 R2 INSTALLED; backup:',backup)
PY
