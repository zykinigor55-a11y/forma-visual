#!/usr/bin/env python3
import re,sys,pathlib,subprocess,tempfile,shutil,os,json,time,urllib.request,fcntl
WEB=pathlib.Path('/var/www/html/forma-visual/editor')
Q=pathlib.Path('/opt/forma-banana/queue.cjs')
ID='seedream-5.0-pro'
MARK='FORMA BANANA ONLY R4'
def syntax(s,p):
 if p.suffix=='.html':
  blocks=re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)
  for a,b in blocks:
   if re.search(r'\bsrc\s*=',a,re.I) or 'importmap' in a or 'application/' in a or not b.strip():continue
   subprocess.run(['node','--input-type='+('module' if 'module' in a else 'commonjs'),'--check'],input=b.encode(),check=True)
 else:subprocess.run(['node','--input-type='+('commonjs' if p.suffix=='.cjs' else 'module'),'--check'],input=s.encode(),check=True)
def status():
 with urllib.request.urlopen('http://127.0.0.1:3178/api/queue/status',timeout=15) as r:return json.load(r)
def idle():
 st=status()
 if st.get('busy') is not False or not all(x in st.get('models',[]) for x in ['nano-banana-2.1','nano-banana-3']):raise RuntimeError('Queue busy or models unavailable; no changes')
def atomic(p,s):
 t=p.with_name(p.name+'.compact-'+str(os.getpid()));t.write_text(s);st=p.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,p)

def single(s,a,b):
 if s.count(a)!=1:raise ValueError('Expected unique anchor: '+a[:90])
 return s.replace(a,b,1)
def patch_ext(s):
 if MARK in s:return s
 if 'FORMA COMPACT EXTERIOR R3' not in s:raise ValueError('Compact R3 missing')
 s=single(s,"const models=['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'];","const models=['nano-banana-2.1','nano-banana-3']; // "+MARK)
 s=single(s,",['seedream-5.0-pro','Seedream 5.0 Pro']","")
 # Older intermediate selector is overwritten by compact UI, remove its old option too.
 s=s.replace("new Option('Текущая модель Banana',''),new Option('Seedream 5.0 Pro','seedream-5.0-pro')","new Option('Текущая модель Banana','')")
 s=s.replace("else if(![...formaProSelectR1.options].some(o=>o.value==='seedream-5.0-pro'))formaProSelectR1.append(new Option('Seedream 5.0 Pro','seedream-5.0-pro'));","")
 s=s.replace('<option value="seedream-5.0-pro">Seedream 5.0 Pro</option>','')
 s=s.replace("formaSeedreamR1:model.value==='seedream-5.0-pro'","formaSeedreamR1:false")
 # Fail closed for a stale selection, do not silently send a different paid model.
 s=single(s,'async function renderAi(series=null,precision=null,settings=null,dryPhoto=false){',"""async function renderAi(series=null,precision=null,settings=null,dryPhoto=false){
 if(settings?.formaModelR3==='seedream-5.0-pro'||settings?.model==='seedream-5.0-pro'||settings?.formaSeedreamR1||series?.model==='seedream-5.0-pro'){status('Seedream отключена. Выберите Nano Banana. Запрос не отправлен.');return;}
 """)
 return s
def patch_house(s):
 if MARK in s:return s
 option='<option value="seedream-5.0-pro">Seedream 5.0 Pro</option>'
 if option not in s:raise ValueError('House Seedream option missing')
 s=single(s,option,'')
 s=single(s,"for(const k of ['model','aspect','resolution'])q(menu,'[data-'+k+']').value=selected[k];","""// """+MARK+"""
 if(!['nano-banana-2.1','nano-banana-3'].includes(selected.model))selected.model='nano-banana-3';
 for(const k of ['model','aspect','resolution'])q(menu,'[data-'+k+']').value=selected[k];""")
 # Keep historical model names in result/history, do not change completed jobs.
 return s
def patch_server(s):
 mapping="'seedream-5.0-pro':'bytedance-seed/seedream-5-0-pro',"
 if mapping in s:s=single(s,mapping,'')
 elif 'bytedance-seed/seedream-5-0-pro' in s:raise ValueError('Unrecognized server mapping')
 s=s.replace("['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'].includes(p.landscapeModel)","['nano-banana-2.1','nano-banana-3'].includes(p.landscapeModel)")
 s=s.replace("['nano-banana-3','seedream-5.0-pro'].includes(p.landscapeModel)","['nano-banana-3'].includes(p.landscapeModel)")
 return s
def replace_ref(s,name):
 pat=r'(import\(\s*["\']\./'+re.escape(name)+r')(?:\?[^"\']*)?(["\']\s*\))'
 out,n=re.subn(pat,lambda m:m[1]+'?v=banana-only-r4'+m[2],s)
 if n!=1:raise ValueError('Active module reference not unique: '+name)
 return out
with open('/srv/forma-visual/backups/walk-all.lock','a') as lock:
 fcntl.flock(lock,fcntl.LOCK_EX);idle()
 old={};new={}
 def add(p,base,result):
  syntax(result,p)
  old[p]=base;new[p]=result
 for name in ['forma-landscape-projects-r5.html','forma-landscape-3d.html']:
  p=WEB/name;h=p.read_text();target=p
  if 'function openRenderMenuR75(' not in h:
   refs=re.findall(r'import\(\s*["\']\./(forma-alpha-boot[\w.-]+\.(?:mjs|js))(?:\?[^"\']*)?["\']\s*\)',h)
   if len(refs)!=1:raise ValueError('Active boot not identified: '+name)
   target=WEB/refs[0]
  base=target.read_text();add(target,base,patch_ext(base))
  if target!=p:add(p,h,replace_ref(h,target.name))
  print('PREPARED',name,flush=True)
 house=WEB/'forma-house9950-review-r38.html';h=house.read_text()
 refs=re.findall(r'import\(\s*["\']\./(forma-house9950-render[-\w.]+\.js)(?:\?[^"\']*)?["\']\s*\)',h)
 if len(refs)!=1:raise ValueError('Active house render module not identified')
 hp=WEB/refs[0];base=hp.read_text();add(hp,base,patch_house(base));add(house,h,replace_ref(h,hp.name))
 q=Q.read_text();add(Q,q,patch_server(q))
 idle()
 if any(p.read_text()!=s for p,s in old.items()):raise SystemExit('Concurrent edit; no files changed')
 backup=pathlib.Path(tempfile.mkdtemp(prefix='banana-only-r4-',dir='/srv/forma-visual/backups'))
 for p in old:shutil.copy2(p,backup/p.name)
 done=[]
 try:
  if new[Q]!=old[Q]:
   atomic(Q,new[Q]);done.append(Q);subprocess.run(['systemctl','restart','forma-banana.service'],check=True)
  for _ in range(25):
   try:
    d=status()
    if d.get('ready') and set(d.get('models',[]))=={'nano-banana-2.1','nano-banana-3'}:break
   except Exception:pass
   time.sleep(1)
  else:raise RuntimeError('Banana-only server check failed')
  for p,s in new.items():
   if p==Q or s==old[p]:continue
   if p.read_text()!=old[p]:raise RuntimeError('Concurrent edit: '+p.name)
   atomic(p,s);done.append(p)
  for p in new:
   if p==Q:continue
   with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?bananaonly='+str(time.time_ns()),timeout=30) as r:
    if r.read().decode()!=new[p]:raise RuntimeError('HTTP mismatch: '+p.name)
 except BaseException:
  for p in reversed(done):
   if p.read_text()==new[p]:atomic(p,old[p])
  if Q in done:subprocess.run(['systemctl','restart','forma-banana.service'],check=False)
  print('ROLLED BACK',backup);raise
 print('BANANA ONLY R4 OK',backup)
 print('Available:',', '.join(d['models']))
 print('No paid requests. Existing render history preserved.')
