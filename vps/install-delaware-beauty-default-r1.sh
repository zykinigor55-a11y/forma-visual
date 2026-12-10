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
marker='FORMA DELAWARE BEAUTY DEFAULT R1'
if marker in s:print('Already installed');sys.exit(0)
if 'function delawareIowaBanana3R1' in s:raise SystemExit('Obsolete manual patch present; no changes')
def once(a,b):
 global s
 if s.count(a)!=1:raise SystemExit('Version conflict: '+a[:110]+'; no changes')
 s=s.replace(a,b,1)
def optional(a,b):
 global s
 n=s.count(a)
 if n>1:raise SystemExit('Ambiguous patch: '+a[:100]+'; no changes')
 if n:s=s.replace(a,b,1)
# Set the defaults in the real render menu, not by overriding the user's choices later.
anchor='const frameSettings=()=>({'
once(anchor,'''// FORMA DELAWARE BEAUTY DEFAULT R1
 if(pid==='project-delaware-premium-r1'&&mode.value!=='precision'){
  const rawOk=Array.from(rawSelect.options).some(o=>o.value==='beauty');
  const promptOk=Array.from(promptSelect.options).some(o=>o.value==='detailed');
  if(rawOk&&promptOk){
   rawSelect.value='beauty';promptSelect.value='detailed';syncRawPrompt();
   const modelSelect=Array.from(card.querySelectorAll('select')).find(e=>Array.from(e.options).some(o=>o.value==='nano-banana-3'))||document.querySelector('#aiRenderModel');
   if(modelSelect&&Array.from(modelSelect.options).some(o=>o.value==='nano-banana-3'))modelSelect.value='nano-banana-3';
   rawNote.textContent='Делавэр: проверенная связка A · Beauty + PHOTO PRO. Остальные исходники доступны для сравнения.';
  }
 }
 const frameSettings=()=>({''')
# Auto Sketch R3 remains accessible only when expressly requested, never by default.
if 'function delawareAutoSketchR3(' in s:
 once("new URLSearchParams(location.search).get('source')!=='classic'","new URLSearchParams(location.search).get('source')==='sketch'")
# Classic R2 previously replaced the selected RAW source with normal.
optional("if(delawareClassicR2&&settings)settings={...settings,rawSource:'normal',referenceLab:false,delawareHybrid:false};",
         "if(delawareClassicR2&&settings)settings={...settings,referenceLab:false,delawareHybrid:false};")
# The old sketch viewport must not override an explicit A/B/C selection.
optional("if(delawareHybridActive()&&!precision)settings=","if(delawareHybridActive()&&!precision&&!['beauty','diffuse','ao','all'].includes(settings?.rawSource))settings=")
optional("if(delawareHybridActive()&&precision!==true)settings=","if(delawareHybridActive()&&precision!==true&&!['beauty','diffuse','ao','all'].includes(settings?.rawSource))settings=")
optional("rawSource:mode.value==='precision'||delawareHybridActive()?'normal':rawSelect.value","rawSource:mode.value==='precision'?'normal':rawSelect.value")
# Verify that the existing, successful RAW generator and confirmation are still present.
if "if(['beauty','diffuse','ao'].includes(captured.rawMode))" not in s or 'rawPromptPair={detailed:rawPhotoPrompt(' not in s:
 raise SystemExit('Existing PHOTO RAW branch not verified; no changes')
if '&&!series&&!confirm(' not in s:raise SystemExit('Paid confirmation not verified; no changes')
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK; BEAUTY / PHOTO PRO DEFAULT; EXISTING RAW PROMPT PRESERVED',flush=True)
 backup=root.parent.parent/'backups'/('delaware-beauty-default-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
 backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name)
 try:
  t=p.with_name(p.name+'.beauty-new');t.write_text(s,encoding='utf-8');os.chmod(t,p.stat().st_mode&0o777);os.replace(t,p)
  url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns())
  with urllib.request.urlopen(url,timeout=30) as r:live=r.read().decode('utf-8')
  if marker not in live:raise RuntimeError('Live check failed')
 except BaseException:
  shutil.copy2(backup/p.name,p);print('ROLLED BACK');raise
 print('FORMA DELAWARE BEAUTY DEFAULT R1 INSTALLED; backup:',backup)
PY
