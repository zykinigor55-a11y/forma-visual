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
 formaProSelectR1.addEventListener('change',formaProSyncR1);card.querySelector('[data-resolution]')?.addEventListener('change',formaProSyncR1);formaProSyncR1();
 """
 s=s[:b]+hook+s[b:]
 s=regex(s,r'(const frameSettings=\(\)=>\(\{)',lambda m:m[0]+"formaSeedreamR1:formaProSelectR1.value==='seedream-5.0-pro',")
 # Check the selected model through the existing free transport check when that handler is present.
 ma=s.index('function openRenderMenuR75(');mb=s.index('const frameSettings=',ma)
 menu=s[ma:mb]
 menu=menu.replace("landscapeModel:'nano-banana-2.1',quantity:1,prompt:'FREE TRANSPORT TEST'","landscapeModel:formaProSelectR1.value==='seedream-5.0-pro'?'seedream-5.0-pro':'nano-banana-2.1',quantity:1,prompt:'FREE TRANSPORT TEST'")
 s=s[:ma]+menu+s[mb:]
 # Explicit Pro must not silently revert to Precision/Banana.
 s=once(s,'async function renderAi(series=null,precision=null,settings=null,dryPhoto=false){',"""async function renderAi(series=null,precision=null,settings=null,dryPhoto=false){
 if(settings?.formaSeedreamR1&&precision===true){status('Seedream 5.0 Pro: выберите обычный фоторендер вместо Precision. Запрос не отправлен.');return;}
 if(settings?.formaSeedreamR1&&!dryPhoto&&!confirm('Seedream 5.0 Pro · '+(settings.resolution||'2K')+' · один платный запрос. Продолжить?'))return;
 """)
 # Keep current Banana default/presets byte-for-byte; only explicit Pro overrides.
 s=regex(s,r'(?m)^(\s*const model=)([^;\n]+);(?=\s*precision=precision===true;)',lambda m:m[1]+"settings?.formaSeedreamR1&&precision!==true?'seedream-5.0-pro':("+m[2]+");")
 # Newer MCHost versions have already removed the obsolete GitHub-only gate.
 gate=r"(?m)^(\s*)if\(([^\n]+)\)throw Error\('На GitHub сейчас подключается только фотографический режим Nano Banana\.'\);"
 if re.search(gate,s):
  s=regex(s,gate,lambda m:m[1]+"if(("+m[2]+")&&model!=='seedream-5.0-pro')throw Error('На GitHub сейчас подключается только фотографический режим Nano Banana.');")
 else:print('Legacy model gate absent; retained current routing',flush=True)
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
 s=regex(s,pat,lambda m:m[1]+"if(model==='seedream-5.0-pro'&&(!useDurableQueueR364||p.landscapeModel!==model||(typeof lockedBodyR9!=='undefined'&&lockedBodyR9&&JSON.parse(lockedBodyR9).landscapeModel!==model))){dispatchedR363=false;billingUnknownR363=false;throw Error('Модель или маршрут не подтверждены; платный запрос не отправлен');}"+m[0])
 # Existing confirmation must name the selected provider.
 old="(model==='nano-banana-2.1'?'Фотографический':'Сбалансированный')"
 if old in s:s=s.replace(old,"(model==='seedream-5.0-pro'?'Seedream 5.0 Pro':"+old+")")
 else:print('Existing confirmation retained; explicit Pro confirmation added',flush=True)
 if 'formaSeedreamR1' not in s or 'landscapeModel:model' not in s:raise ValueError('Exterior model transport missing')
 return s
def atomic(p,s):
 t=p.with_name(p.name+'.seedream-'+str(os.getpid()));t.write_text(s)
 st=p.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,p)
with open('/srv/forma-visual/backups/walk-all.lock','a') as lock:
 fcntl.flock(lock,fcntl.LOCK_EX);idle()
 st=status()
 if ID not in st.get('models',[]):raise SystemExit('Seedream is not enabled on server; no changes')
 p=WEB/'forma-landscape-projects-r5.html'
 old=p.read_text()
 if MARK in old:raise SystemExit('Already installed. No files changed.')
 try:
  new=patch_exterior(old);check_html(new)
 except (ValueError,subprocess.CalledProcessError) as e:
  print('EXTERIOR VERSION CONFLICT:',e)
  print('No files changed.')
  sys.exit(2)
 if p.read_text()!=old:raise SystemExit('Concurrent edit; no changes.')
 backup=pathlib.Path(tempfile.mkdtemp(prefix='seedream-exterior-r2-',dir='/srv/forma-visual/backups'))
 shutil.copy2(p,backup/p.name)
 try:
  atomic(p,new)
  with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?seedream='+str(time.time_ns()),timeout=30) as r:body=r.read().decode()
  if body!=new:raise RuntimeError('HTTP mismatch')
 except BaseException:
  if p.read_text()==new:atomic(p,old)
  print('ROLLED BACK:',backup);raise
 print('SEEDREAM EXTERIOR R2 OK:',backup)
 print('No paid requests. Server and interior files unchanged.')
