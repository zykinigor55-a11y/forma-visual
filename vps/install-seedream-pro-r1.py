#!/usr/bin/env python3
import re,sys,pathlib,subprocess,tempfile,shutil,os,json,time,urllib.request,fcntl
WEB=pathlib.Path('/var/www/html/forma-visual/editor')
Q=pathlib.Path('/opt/forma-banana/queue.cjs')
ID='seedream-5.0-pro'
FULL='bytedance-seed/seedream-5-0-pro'
OPTION='<option value="seedream-5.0-pro">Seedream 5.0 Pro</option>'
MARK='FORMA SEEDREAM PRO R1'
def once(s,a,b):
 if s.count(a)!=1:raise ValueError('anchor: '+a[:90])
 return s.replace(a,b,1)
def regex(s,p,f):
 s,n=re.subn(p,f,s)
 if n!=1:raise ValueError('anchor: '+p[:90]+' ('+str(n)+')')
 return s
def status():
 with urllib.request.urlopen('http://127.0.0.1:3178/api/queue/status',timeout=15) as r:return json.load(r)
def idle():
 if status().get('busy') is not False:raise SystemExit('Queue not idle; no changes.')
def check_js(s,mode='module'):
 subprocess.run(['node','--input-type='+mode,'--check'],input=s.encode(),check=True)
def check_html(s):
 for a,b in re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I):
  if re.search(r'\bsrc\s*=',a,re.I) or 'importmap' in a or 'application/' in a or not b.strip():continue
  check_js(b,'module' if 'module' in a else 'commonjs')
def patch_server(s):
 if FULL in s:
  if "'"+ID+"'" not in s:raise ValueError('Unexpected existing Seedream mapping')
  return s
 s=once(s,'const models=Object.freeze({','const models=Object.freeze({'+repr(ID)+':'+repr(FULL)+',')
 # Keep Delaware audit hash and single reference checks; allow the explicit second model.
 if 'function formaExteriorAuditR9' in s:
  s=once(s,"p.landscapeModel!=='nano-banana-3'","!['nano-banana-3','seedream-5.0-pro'].includes(p.landscapeModel)")
  s=once(s,"r.model!=='google/gemini-nano-banana-3'","r.model!==models[p.landscapeModel]")
 # Explicitly reject 4K for this model rather than silently downgrade.
 s=once(s,"if(p.outputResolution&&", "if(p.landscapeModel==='seedream-5.0-pro'&&p.outputResolution==='4K')return false;\n if(p.outputResolution&&")
 return s
def patch_house(s):
 if OPTION in s:return s
 # The currently installed module is selected by the HTML import, not a stale filename.
 s=regex(s,r'(<select\b[^>]*\bdata-model\b[^>]*>)(.*?)(</select>)',lambda m:m[1]+m[2]+OPTION+m[3])
 if 'landscapeModel:s.model' not in s or 'available.models.includes(s.model)' not in s:raise ValueError('House transport/availability changed')
 s=regex(s,r'(function settings\(\)\s*\{)',lambda m:m[0]+"""const mr=q(menu,'[data-model]'),rr=q(menu,'[data-resolution]');if(mr.value==='seedream-5.0-pro'&&rr.value==='4K')rr.value='2K';""")
 # Display actual model in confirmation and result; preserve all other model branches.
 s=s.replace("s.model==='nano-banana-3'?'Nano Banana 3':'Nano Banana 2.1'","s.model==='seedream-5.0-pro'?'Seedream 5.0 Pro':s.model==='nano-banana-3'?'Nano Banana 3':'Nano Banana 2.1'")
 s=s.replace("d.model==='nano-banana-3'?'Nano Banana 3'","d.model==='seedream-5.0-pro'?'Seedream 5.0 Pro':d.model==='nano-banana-3'?'Nano Banana 3'")
 if "s.model==='seedream-5.0-pro'?'Seedream 5.0 Pro'" not in s:raise ValueError('House confirmation format changed')
 anchor="function settings(){"
 if anchor not in s:raise ValueError('House settings hook')
 s=once(s,anchor,"""// """+MARK+"""
 const formaModelR1=q(menu,'[data-model]'),formaResolutionR1=q(menu,'[data-resolution]');
 const formaResSyncR1=()=>{const p=formaModelR1.value==='seedream-5.0-pro';const o=formaResolutionR1.querySelector('option[value="4K"]');if(o)o.disabled=p;if(p&&formaResolutionR1.value==='4K')formaResolutionR1.value='2K';};
 formaModelR1.addEventListener('change',formaResSyncR1);formaResolutionR1.addEventListener('change',formaResSyncR1);queueMicrotask(formaResSyncR1);
 """+anchor)
 return s
def patch_exterior(s):
 if MARK in s:return s
 # Append to the existing model selector when present. Keep the approved default otherwise.
 if 'function openRenderMenuR75(' not in s:raise ValueError('Exterior render menu changed')
 a=s.index('function openRenderMenuR75(');b=s.index('const frameSettings=',a)
 if b-a>50000:raise ValueError('Exterior settings not in menu')
 hook="""// FORMA SEEDREAM PRO R1
 let formaProSelectR1=[...card.querySelectorAll('select')].find(x=>[...x.options].some(o=>o.value==='nano-banana-3'||o.value==='nano-banana-2.1'));
 if(!formaProSelectR1){const label=document.createElement('label');label.textContent='Модель';formaProSelectR1=document.createElement('select');formaProSelectR1.append(new Option('Текущая модель Banana',''),new Option('Seedream 5.0 Pro','seedream-5.0-pro'));label.append(formaProSelectR1);card.querySelector('[data-ai]').before(label);}else if(![...formaProSelectR1.options].some(o=>o.value==='seedream-5.0-pro'))formaProSelectR1.append(new Option('Seedream 5.0 Pro','seedream-5.0-pro'));
 const formaProSyncR1=()=>{const r=card.querySelector('[data-resolution]');if(!r)return;const pro=formaProSelectR1.value==='seedream-5.0-pro',o=r.querySelector('option[value="4K"]');if(o)o.disabled=pro;if(pro&&r.value==='4K')r.value='2K';};
 formaProSelectR1.addEventListener('change',formaProSyncR1);formaProSyncR1();
 """
 s=s[:b]+hook+s[b:]
 s=regex(s,r'(const frameSettings=\(\)=>\(\{)',lambda m:m[0]+"formaSeedreamR1:formaProSelectR1.value==='seedream-5.0-pro',")
 # Keep current Banana default/presets byte-for-byte; only explicit Pro overrides.
 s=regex(s,r'(?m)^(\s*const model=)([^;\n]+);(?=\s*precision=precision===true;)',lambda m:m[1]+"settings?.formaSeedreamR1&&precision!==true?'seedream-5.0-pro':("+m[2]+");")
 s=regex(s,r'(?m)^(\s*)if\(([^\n]+)\)throw Error\(\'На GitHub сейчас подключается только фотографический режим Nano Banana\.\'\);',lambda m:m[1]+"if(("+m[2]+")&&model!=='seedream-5.0-pro')throw Error('На GitHub сейчас подключается только фотографический режим Nano Banana.');")
 # If Delaware forces Banana, honor the selected model without changing its prompt or source.
 s=s.replace("p.landscapeModel='nano-banana-3';","p.landscapeModel=model==='seedream-5.0-pro'?model:'nano-banana-3';")
 s=s.replace("p.landscapeModel!=='nano-banana-3'","p.landscapeModel!==(model==='seedream-5.0-pro'?model:'nano-banana-3')")
 s=s.replace("a.model!=='google/gemini-nano-banana-3'","a.model!==(p.landscapeModel==='seedream-5.0-pro'?'bytedance-seed/seedream-5-0-pro':'google/gemini-nano-banana-3')")
 # Never allow a paid Pro request with the wrong model or 4K, even in a project-specific branch.
 anchor='let response;'
 # Insert after parsing payload: this is the durable queue route, with the original prompt preserved.
 s=regex(s,r'(const p=JSON\.parse\(payload\);)',lambda m:m[0]+"if(model==='seedream-5.0-pro'){p.landscapeModel=model;if(p.outputResolution==='4K')throw Error('Seedream: выберите 1K или 2K');}")
 # At the actual submit site enforce model after all project-specific overrides.
 pat=r'(\s*)response=useDurableQueueR364\?await durableQueueR364\.submit\('
 s=regex(s,pat,lambda m:m[1]+"if(model==='seedream-5.0-pro'&&p.landscapeModel!==model)throw Error('Модель была подменена; запрос не отправлен');"+m[0])
 # Existing confirmation must name the selected provider.
 old="(model==='nano-banana-2.1'?'Фотографический':'Сбалансированный')"
 if old in s:s=s.replace(old,"(model==='seedream-5.0-pro'?'Seedream 5.0 Pro':"+old+")")
 else:raise ValueError('Exterior confirmation changed; inspect')
 if 'formaSeedreamR1' not in s or 'landscapeModel:model' not in s:raise ValueError('Exterior model transport missing')
 return s
def patch_lab(s):
 # Older lab uses a different, non-durable endpoint; do not graft model routing without queue support.
 return None
def atomic(p,s):
 t=p.with_name(p.name+'.seedream-'+str(os.getpid()));t.write_text(s)
 st=p.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,p)
with open('/srv/forma-visual/backups/walk-all.lock','a') as lock:
 fcntl.flock(lock,fcntl.LOCK_EX);idle()
 orig={Q:Q.read_text()};new={Q:patch_server(orig[Q])};check_js(new[Q],'commonjs')
 house=WEB/'forma-house9950-review-r38.html';hs=house.read_text()
 refs=re.findall(r'import\(\s*["\']\./(forma-house9950-render[-\w.]+\.js)(?:\?[^"\']*)?["\']\s*\)',hs)
 if len(refs)==1:
  hp=WEB/refs[0]
  try:
   old=hp.read_text();v=patch_house(old);check_js(v);orig[hp]=old;new[hp]=v
   hnew=regex(hs,r'(import\(\s*["\']\./'+re.escape(hp.name)+r')(?:\?[^"\']*)?(["\']\s*\))',lambda m:m[1]+'?v=seedream-pro-r1'+m[2])
   orig[house]=hs;new[house]=hnew;check_html(hnew);print('HOUSE: prepared',flush=True)
  except (ValueError,subprocess.CalledProcessError) as e:
   orig.pop(hp,None);new.pop(hp,None);orig.pop(house,None);new.pop(house,None);print('HOUSE SKIPPED:',e,flush=True)
 else:print('HOUSE SKIPPED: active module not unique',flush=True)
 exterior=WEB/'forma-landscape-projects-r5.html'
 try:
  es=exterior.read_text();en=patch_exterior(es);check_html(en);orig[exterior]=es;new[exterior]=en;print('EXTERIOR: prepared',flush=True)
 except (ValueError,subprocess.CalledProcessError) as e:print('EXTERIOR SKIPPED:',e,flush=True)
 if len(new)==1:raise SystemExit('No compatible menu found; no files changed.')
 idle()
 if any(p.read_text()!=s for p,s in orig.items()):raise SystemExit('Concurrent change; no changes.')
 backup=pathlib.Path(tempfile.mkdtemp(prefix='seedream-pro-r1-',dir='/srv/forma-visual/backups'))
 for p in orig:shutil.copy2(p,backup/p.name)
 done=[]
 try:
  if new[Q]!=orig[Q]:
   atomic(Q,new[Q]);done.append(Q);subprocess.run(['systemctl','restart','forma-banana.service'],check=True)
  for i in range(25):
   try:
    st=status()
    if st.get('ready') and all(m in st.get('models',[]) for m in ['nano-banana-2.1','nano-banana-3',ID]):break
   except Exception:pass
   time.sleep(1)
  else:raise RuntimeError('Model availability check failed')
  for p,s in new.items():
   if p==Q:continue
   if p.read_text()!=orig[p]:raise RuntimeError('Concurrent edit: '+p.name)
   atomic(p,s);done.append(p)
  for p in done:
   if p==Q:continue
   with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?seedream='+str(time.time_ns()),timeout=30) as r:body=r.read().decode()
   if body!=new[p]:raise RuntimeError('HTTP mismatch: '+p.name)
 except BaseException:
  for p in reversed(done):
   if p.read_text()==new[p]:atomic(p,orig[p])
  if Q in done:subprocess.run(['systemctl','restart','forma-banana.service'],check=False)
  print('ROLLED BACK:',backup);raise
 print('SEEDREAM PRO R1 OK:',backup)
 print('Available:',', '.join(st['models']))
 print('Updated:',', '.join(p.name for p in new if p!=Q))
 print('No paid requests. General apartment editor not modified.')
