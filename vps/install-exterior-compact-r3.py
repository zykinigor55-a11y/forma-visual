#!/usr/bin/env python3
import re,sys,pathlib,subprocess,tempfile,shutil,os,json,time,urllib.request,fcntl
WEB=pathlib.Path('/var/www/html/forma-visual/editor')
Q=pathlib.Path('/opt/forma-banana/queue.cjs')
MARK='FORMA COMPACT EXTERIOR R3'
HELPER="// FORMA COMPACT EXTERIOR R3\nfunction formaCompactRenderR3(card, defaultModel='nano-banana-2.1'){\n if(card.dataset.compactR3)return;card.dataset.compactR3='1';\n const key='forma-exterior-render-ui-r3';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}\n const q=s=>card.querySelector(s),ai=q('[data-ai]'),resolution=q('[data-resolution]'),aspect=q('[data-aspect]');if(!ai||!resolution||!aspect)throw Error('FORMA compact: render menu controls missing');\n const models=['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'];\n const oldModel=[...card.querySelectorAll('select')].find(x=>[...x.options].some(o=>models.includes(o.value)));\n const header=card.firstElementChild,model=oldModel||document.createElement('select');\n model.replaceChildren(...[['nano-banana-2.1','Nano Banana 2.1'],['nano-banana-3','Nano Banana 3'],['seedream-5.0-pro','Seedream 5.0 Pro']].map(([v,t])=>new Option(t,v)));\n model.value=models.includes(saved.model)?saved.model:models.includes(defaultModel)?defaultModel:'nano-banana-2.1';\n const wrap=oldModel?.closest('label')||document.createElement('label');if(!oldModel){wrap.append('Модель',model)}else{for(const n of [...wrap.childNodes])if(n.nodeType===3)n.remove();wrap.prepend('Модель')};\n const mode=q('[data-mode]');let weather=['sunny','overcast','bluehour','evening'].includes(saved.weather)?saved.weather:'scene';\n if([...resolution.options].some(o=>o.value===saved.resolution))resolution.value=saved.resolution;\n if([...aspect.options].some(o=>o.value===saved.aspect))aspect.value=saved.aspect;\n const file=q('[data-file]');if(file&&[...file.options].some(o=>o.value===saved.file))file.value=saved.file;\n const main=document.createElement('div');main.style.cssText='display:grid;gap:12px;min-width:0';const advanced=document.createElement('details');advanced.style.cssText='border:1px solid #ffffff25;border-radius:10px;padding:10px;display:block';const summary=document.createElement('summary');summary.textContent='Дополнительные настройки';summary.style.cssText='cursor:pointer;font-size:13px;font-weight:600;color:#ddd';advanced.append(summary);const extras=document.createElement('div');extras.style.cssText='display:grid;gap:10px;padding-top:12px';advanced.append(extras);\n const labels=[wrap,resolution.closest('label'),aspect.closest('label')];const info=q('[data-info]');const recovery=[...card.querySelectorAll('button')].find(b=>/История\\s*\\/|восстановить рендер/i.test(b.textContent));const preview=q('[data-preview-frame]');\n for(const n of [...card.children])if(![header,...labels,ai,info,recovery,preview].includes(n))extras.append(n);\n for(const l of labels){if(!l)continue;l.style.cssText='display:grid;gap:5px;font-size:12px;color:#c5c6c7';const el=l.querySelector('select');if(el)el.style.cssText='width:100%;padding:10px;min-height:42px;background:#282c31;color:#f5f4f1;border:1px solid #ffffff30;border-radius:8px;font-size:14px';main.append(l)}\n const pair=document.createElement('div');pair.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:9px';pair.append(labels[1],labels[2]);main.append(pair);\n const section=document.createElement('div');section.style.cssText='display:grid;gap:7px';const title=document.createElement('div');title.textContent='Освещение';title.style.cssText='font-size:12px;color:#c5c6c7';const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:7px';const buttons=[];\n function save(){try{localStorage.setItem(key,JSON.stringify({model:model.value,weather,resolution:resolution.value,aspect:aspect.value,file:file?.value||'png'}))}catch{}}\n function sync(){const pro=model.value==='seedream-5.0-pro';const four=[...resolution.options].find(o=>o.value==='4K');if(four)four.disabled=pro;if(pro&&resolution.value==='4K')resolution.value='2K';for(const [v,b] of buttons){const active=v===weather;b.setAttribute('aria-pressed',String(active));b.style.background=active?'#d9c5a5':'#30343a';b.style.color=active?'#25211c':'#f1f0eb'}save()}\n for(const [v,t] of [['sunny','☀ Солнце'],['overcast','☁ Пасмурно'],['bluehour','◐ Синий час'],['evening','☾ Вечер']]){const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='min-height:42px;border:1px solid #ffffff2a;border-radius:8px;font-size:13px;font-weight:600';b.onclick=()=>{weather=v;sync()};buttons.push([v,b]);grid.append(b)}\n const reset=document.createElement('button');reset.type='button';reset.textContent='Как в сцене';reset.style.cssText='font-size:11px;min-height:30px;background:transparent;border:0;color:#d0c4b1;text-align:right;padding:0';reset.onclick=()=>{weather='scene';sync()};buttons.push(['scene',reset]);section.append(title,grid,reset);\n model.addEventListener('change',()=>{if(mode&&mode.value==='precision'&&model.value!=='nano-banana-2.1'){mode.value='photo';mode.dispatchEvent(new Event('change'))}sync()});resolution.addEventListener('change',sync);aspect.addEventListener('change',sync);file?.addEventListener('change',sync);mode?.addEventListener('change',()=>{if(mode.value==='precision'){model.value='nano-banana-2.1';sync()}});\n card.formaCompactSettingsR3=()=>({formaModelR3:model.value,formaWeatherR3:weather,formaSeedreamR1:model.value==='seedream-5.0-pro',model:model.value});\n card.style.width='min(390px,100%)';card.style.padding='15px';card.style.gap='10px';card.style.maxHeight='86dvh';if(header)card.append(header);card.append(main);if(preview){preview.textContent='Предпросмотр · бесплатно';preview.style.minHeight='36px';card.append(preview)}card.append(advanced,section,ai);ai.textContent='Создать рендер';if(recovery){recovery.style.minHeight='36px';card.append(recovery)}if(info)card.append(info);sync();\n}\nfunction formaExteriorWeatherR3(p,settings){\n const w=settings?.formaWeatherR3;\n const moods={sunny:'Natural sunny daylight, clean realistic sky and physically coherent sunlight and shadows.',overcast:'Dry soft overcast daylight, diffuse sky illumination, no hard direct sun shadows.',bluehour:'Natural blue hour after sunset, soft blue ambient sky, realistic exposure and only existing visible architectural fixtures where appropriate.',evening:'Natural warm late-afternoon or early-evening sunlight, soft long shadows, no exaggerated orange cast.'};\n if(!moods[w])return false;\n p.prompt=String(p.prompt||'')+'\\n\\nFINAL REQUESTED PHOTOGRAPHIC ATMOSPHERE — '+moods[w]+' This explicit lighting and time-of-day choice supersedes earlier conflicting weather or lighting directions only. Preserve the exact source camera, building geometry, site layout, water geometry, objects, vegetation positions and base material colors. Lighting, indirect illumination, reflections and photographic exposure are free to be interpreted naturally. Do not invent fixtures or alter the design. No oversaturation or artificial HDR.';\n return true;\n}\n"
def once(s,a,b):
 if s.count(a)!=1:raise ValueError('anchor: '+a[:120]+' '+str(s.count(a)))
 return s.replace(a,b,1)
def reg(s,p,f):
 s,n=re.subn(p,f,s)
 if n!=1:raise ValueError('anchor: '+p[:120]+' '+str(n))
 return s
def patch(s):
 if MARK in s:return s
 a=s.index('function openRenderMenuR75(')
 b=s.index('\nfunction ',a+10)
 menu=s[a:b]
 # Add helper just before the menu, after its existing declarations.
 menu=menu.replace('overlay.append(card);document.body.append(overlay);','formaCompactRenderR3(card,typeof pid!==\"undefined\"&&pid===\"project-delaware-premium-r1\"?\"nano-banana-3\":(card.querySelector(\"[data-model]\")?.value||\"nano-banana-2.1\"));overlay.append(card);document.body.append(overlay);')
 if 'formaCompactRenderR3(card,' not in menu:raise ValueError('menu mount not found')
 if 'const frameSettings=()=>({' in menu:
  menu=once(menu,'const frameSettings=()=>({','const frameSettings=()=>({...(card.formaCompactSettingsR3?.()||{}),')
 else:raise ValueError('frame settings not found')
 # Earlier Seedream patch supplies its own key; the model selection remains consistent.
 menu=menu.replace('const settings={model:pick.value,','const settings={...(card.formaCompactSettingsR3?.()||{}),model:pick.value,')
 # Existing free API check should test the model displayed in compact menu.
 menu=menu.replace("landscapeModel:formaProSelectR1.value==='seedream-5.0-pro'?'seedream-5.0-pro':'nano-banana-2.1'","landscapeModel:card.formaCompactSettingsR3?.().model||'nano-banana-2.1'")
 menu=menu.replace("landscapeModel:'nano-banana-2.1',quantity:1,prompt:'FREE TRANSPORT TEST'","landscapeModel:card.formaCompactSettingsR3?.().model||'nano-banana-2.1',quantity:1,prompt:'FREE TRANSPORT TEST'")
 s=s[:a]+HELPER+'\n'+menu+s[b:]
 a=s.index('async function renderAi(')
 # Limit edits to renderAi body (next top-level function).
 b=s.index('\nfunction ',a+10)
 r=s[a:b]
 r=reg(r,r'(?m)^(\s*const model=)([^;\n]+);(?=\s*precision=precision===true;)',lambda m:m[1]+"precision!==true&&['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'].includes(settings?.formaModelR3)?settings.formaModelR3:("+m[2]+");")
 # Some legacy landscape sources still restrict the list to Banana; keep all other checks.
 r=r.replace("!['nano-banana-2.1','nano-banana-3'].includes(model)","!['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'].includes(model)")
 r=re.sub(r"(?m)^(\s*)if\(([^\n]+)\)throw Error\('На GitHub сейчас подключается только фотографический режим Nano Banana\.'\);",lambda m:m[1]+"if(("+m[2]+")&&!['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'].includes(model))throw Error('На GitHub сейчас подключается только фотографический режим Nano Banana.');",r)
 r=r.replace("p.landscapeModel=model==='seedream-5.0-pro'?model:'nano-banana-3';","p.landscapeModel=settings?.formaModelR3?model:(model==='seedream-5.0-pro'?model:'nano-banana-3');")
 r=r.replace("p.landscapeModel='nano-banana-3';","p.landscapeModel=settings?.formaModelR3?model:'nano-banana-3';")
 r=r.replace("p.landscapeModel!==(model==='seedream-5.0-pro'?model:'nano-banana-3')","p.landscapeModel!==(settings?.formaModelR3?model:(model==='seedream-5.0-pro'?model:'nano-banana-3'))")
 r=r.replace("p.landscapeModel!=='nano-banana-3'","p.landscapeModel!==(settings?.formaModelR3?model:'nano-banana-3')")
 r=r.replace("a.model!==(p.landscapeModel==='seedream-5.0-pro'?'bytedance-seed/seedream-5-0-pro':'google/gemini-nano-banana-3')","a.model!==({'seedream-5.0-pro':'bytedance-seed/seedream-5-0-pro','nano-banana-2.1':'google/gemini-nano-banana-2.1','nano-banana-3':'google/gemini-nano-banana-3'}[p.landscapeModel])")
 # Add atmosphere BEFORE calculating the audited hash. No change for "as scene".
 weather="""if(settings?.formaModelR3){
 if(p.landscapeModel!==model)throw Error('FORMA: выбранная модель не совпала с запросом. Запрос не отправлен.');
 if(model==='seedream-5.0-pro'&&p.outputResolution==='4K')throw Error('Seedream: выберите 1K или 2K.');
 const before=p.prompt;
 if(formaExteriorWeatherR3(p,settings)&&typeof delawareLockedPromptR6!=='undefined'&&delawareLockedPromptR6===before)delawareLockedPromptR6=p.prompt;
 }
 """
 if 'let lockedBodyR9=null,lockHashR9=null;' in r:
  r=once(r,'let lockedBodyR9=null,lockHashR9=null;',weather+'let lockedBodyR9=null,lockHashR9=null;')
 else:
  r=once(r,"if(dryPhoto){$('#aiProgress').hidden=true;",weather+"if(dryPhoto){$('#aiProgress').hidden=true;")
 # Explicit selection must use the existing protected queue, never legacy fallback.
 # Set an extra guard immediately after resolving model, before any dispatch.
 r=once(r,'precision=precision===true;',"""precision=precision===true;
 if(settings?.formaModelR3&&!useDurableQueueR364){status('Серверная очередь недоступна. Запрос не отправлен.');return;}
 if(settings?.formaModelR3&&!dryPhoto&&!series&&model!=='seedream-5.0-pro'&&!confirm((model==='nano-banana-3'?'Nano Banana 3':'Nano Banana 2.1')+' · '+settings.resolution+' · один платный запрос. Продолжить?'))return;
 """)
 # Older page lacks the R2 Pro confirmation; the existing confirmation still asks before sending.
 r=r.replace("(model==='nano-banana-3'?'Nano Banana 3':model==='nano-banana-2.1'?'Nano Banana 2.1':'Сбалансированный')","(model==='seedream-5.0-pro'?'Seedream 5.0 Pro':model==='nano-banana-3'?'Nano Banana 3':model==='nano-banana-2.1'?'Nano Banana 2.1':'Сбалансированный')")
 s=s[:a]+r+s[b:]
 # Old landscape page had a direct render shortcut: use the common menu for every project.
 s=s.replace("$('#renderAi').onclick=()=>pid===IOWA_ID?openRenderMenuR75():renderAi();","$('#renderAi').onclick=()=>openRenderMenuR75();")
 return s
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
 if st.get('busy') is not False or not all(x in st.get('models',[]) for x in ['nano-banana-2.1','nano-banana-3','seedream-5.0-pro']):raise RuntimeError('Queue busy or models unavailable; no changes')
def atomic(p,s):
 t=p.with_name(p.name+'.compact-'+str(os.getpid()));t.write_text(s);st=p.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,p)
with open('/srv/forma-visual/backups/walk-all.lock','a') as lock:
 fcntl.flock(lock,fcntl.LOCK_EX);idle()
 old={};new={};skipped=[]
 for name in ['forma-landscape-projects-r5.html','forma-landscape-3d.html']:
  p=WEB/name
  try:
   h=p.read_text();target=p
   if 'function openRenderMenuR75(' not in h:
    refs=re.findall(r'import\(\s*["\']\./(forma-alpha-boot[\w.-]+\.(?:mjs|js))(?:\?[^"\']*)?["\']\s*\)',h)
    if len(refs)!=1:raise ValueError('active boot not identified')
    target=WEB/refs[0]
   base=target.read_text();result=patch(base);syntax(result,target)
   old[target]=base;new[target]=result
   if target!=p:
    updated=reg(h,r'(import\(\s*["\']\./'+re.escape(target.name)+r')(?:\?[^"\']*)?(["\']\s*\))',lambda m:m[1]+'?v=compact-r3'+m[2])
    syntax(updated,p);old[p]=h;new[p]=updated
   print('PREPARED',name,flush=True)
  except (ValueError,FileNotFoundError,subprocess.CalledProcessError) as e:
   skipped.append(name);print('SKIPPED',name,str(e),flush=True)
 if not new:raise SystemExit('No compatible editors; no files changed')
 # Extend only the existing audited model allowlist, preserving hash/source/reference validation.
 q=Q.read_text()
 if "['nano-banana-3','seedream-5.0-pro'].includes(p.landscapeModel)" in q:
  q2=once(q,"['nano-banana-3','seedream-5.0-pro'].includes(p.landscapeModel)","['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'].includes(p.landscapeModel)")
  syntax(q2,Q);old[Q]=q;new[Q]=q2
 elif 'formaExteriorAuditR9' in q and "['nano-banana-2.1','nano-banana-3','seedream-5.0-pro'].includes(p.landscapeModel)" not in q:
  raise SystemExit('Unrecognized server audit; no changes')
 idle()
 if any(p.read_text()!=s for p,s in old.items()):raise SystemExit('Concurrent edit; no changes')
 backup=pathlib.Path(tempfile.mkdtemp(prefix='exterior-compact-r3-',dir='/srv/forma-visual/backups'));done=[]
 for p in old:shutil.copy2(p,backup/p.name)
 try:
  if Q in new:
   atomic(Q,new[Q]);done.append(Q);subprocess.run(['systemctl','restart','forma-banana.service'],check=True)
   for i in range(25):
    try:
     idle();break
    except Exception:time.sleep(1)
   else:raise RuntimeError('Queue health check failed')
  for p,s in new.items():
   if p==Q:continue
   if p.read_text()!=old[p]:raise RuntimeError('Concurrent edit '+p.name)
   atomic(p,s);done.append(p)
  for p in done:
   if p==Q:continue
   with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?compact='+str(time.time_ns()),timeout=30) as r:
    if r.read().decode()!=new[p]:raise RuntimeError('HTTP mismatch '+p.name)
 except BaseException:
  for p in reversed(done):
   if p.read_text()==new[p]:atomic(p,old[p])
  if Q in done:subprocess.run(['systemctl','restart','forma-banana.service'],check=False)
  print('ROLLED BACK',backup);raise
 print('EXTERIOR COMPACT R3 OK',backup)
 print('Updated:',', '.join(p.name for p in done if p!=Q))
 if skipped:print('Not updated:',', '.join(skipped))
 print('No paid requests.')
