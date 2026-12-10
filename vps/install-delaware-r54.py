#!/usr/bin/env python3
"""R54: verify original Delaware GLB before rendering; recover original house record from local R51 backup."""
import argparse,pathlib,re,subprocess,tempfile,shutil,datetime,os,json,fcntl,urllib.request,time
p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');args=p.parse_args()
lock=open('/run/lock/forma-exterior-hybrid.lock','a');fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
root=pathlib.Path('/var/www/html/forma-visual').resolve()
if not str(root).startswith('/srv/forma-visual/releases/') or not (root/'editor').is_dir():raise SystemExit('Active root not verified; no changes')
target=root/'editor/forma-landscape-projects-r5.html'
s=target.read_text(encoding='utf-8');marker='FORMA DELAWARE ORIGINAL HOUSE R54'
if marker in s:print('R54 already installed');raise SystemExit(0)
if not all(k in s for k in ('FORMA DELAWARE R53','FORMA DELAWARE GARDEN R52','FORMA DELAWARE PROMPT AUDIT R9')):raise SystemExit('R53/R52/R9 not verified; no changes')
def once(a,b):
 global s
 if s.count(a)!=1:raise SystemExit('Unexpected source; no changes: '+a[:120])
 s=s.replace(a,b,1)

helper=json.loads("\"\\n // FORMA DELAWARE ORIGINAL HOUSE R54\\n async function verifyDelawareHouseR54(){\\n  if(pid!=='project-delaware-premium-r1')return;\\n  const model='import-delaware-premium-r1',key='forma-landscape-masterplan-v1-'+pid;\\n  const raw=projectStorage.getItem(key);if(!raw)throw Error('Делавэр: сохранённый проект не найден. Не создаём другой дом.');\\n  const p=JSON.parse(raw);\\n  if(!p?.house)throw Error('Делавэр: отсутствует запись дома.');\\n  const repairing=new URLSearchParams(location.search).get('repairDelaware')==='1';\\n  let snapshot=null;\\n  if(repairing){\\n   try{\\n    const db=await new Promise((ok,fail)=>{const r=indexedDB.open('FORMA_GARDEN_BACKUPS_R51',1);r.onupgradeneeded=()=>r.result.createObjectStore('backups');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});\\n    try{snapshot=await new Promise((ok,fail)=>{const r=db.transaction('backups','readonly').objectStore('backups').get(pid);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});}finally{db.close();}\\n   }catch(e){console.warn('Delaware original backup unavailable',e);}\\n  }\\n  let original=null;\\n  try{const b=JSON.parse(snapshot?.project||'null');if(b?.house?.modelKey===model&&b.site?.width===p.site?.width&&b.site?.height===p.site?.height)original=b.house;}catch{}\\n  if(p.house.modelKey!==model&&!original)throw Error('Делавэр: текущая запись указывает на другой дом, а резервная запись исходного не найдена. Ничего не изменено.');\\n  const bytes=await readGlb(model);\\n  const buffer=bytes instanceof ArrayBuffer?bytes:bytes?.bytes;\\n  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<20||new DataView(buffer).getUint32(0,true)!==0x46546c67)throw Error('Делавэр: исходный Delaware_Premium_R1.glb не найден в IndexedDB этого браузера. Откройте тот браузер, где его импортировали. Другой дом не будет подставлен.');\\n  try{await parseGlb(model,bytes);}catch(e){throw Error('Делавэр: исходный GLB найден ('+Math.round(buffer.byteLength/1024)+' КБ), но не загрузился: '+(e.message||e)+'. Проект сохранён без изменений.');}\\n  const parsed=importedHouseModels.get(model),report=parsed?.userData?.delawareFinishReport;\\n  if(!parsed||!report)throw Error('Делавэр: модель загружена, но не соответствует исходным деталям Delaware R4.3. Другой дом не подставляем.');\\n  if(repairing&&original){\\n   const bkey=key+':before-house-recovery-r54';\\n   if(!localStorage.getItem(bkey))localStorage.setItem(bkey,JSON.stringify({house:p.house,view:projectStorage.getItem(key+':saved-view-r36')}));\\n   p.house=structuredClone(original);\\n   projectStorage.setItem(key,JSON.stringify(p));\\n   // Return to the verified pre-R51 saved camera only once. Keep current garden and camera collection.\\n   if(!localStorage.getItem(key+':house-recovery-r54')){\\n    const valid=c=>Array.isArray(c?.position)&&c.position.length===3&&c.position.every(Number.isFinite)&&Array.isArray(c.target)&&c.target.length===3&&c.target.every(Number.isFinite);\\n    let view=null;try{view=JSON.parse(snapshot.view||'null')}catch{}\\n    if(!valid(view))view=snapshot.cameras?.find(c=>c.id==='delaware-camera-1'&&valid(c));\\n    if(valid(view))projectStorage.setItem(key+':saved-view-r36',JSON.stringify(view));\\n    await projectStorage.flush?.();\\n    localStorage.setItem(key+':house-recovery-r54','1');\\n   }else await projectStorage.flush?.();\\n  }\\n  window.FORMA_DELAWARE_HOUSE_R54={ok:true,model,bytes:buffer.byteLength,report,restored:!!(repairing&&original)};\\n  console.info('Original Delaware house verified',window.FORMA_DELAWARE_HOUSE_R54);\\n }\\n\"")

once('async function restoreHouseGlbs(){',helper+'\nasync function restoreHouseGlbs(){')
once('initialize();setupLabViewportR124();','await verifyDelawareHouseR54();initialize();setupLabViewportR124();')
once('if(bytes)await parseGlb(b.modelKey,bytes);','if(bytes&&!importedHouseModels.has(b.modelKey))await parseGlb(b.modelKey,bytes);')
# Avoid expensive duplicate house rebuild after the verified source was loaded at startup.
once("restoreHouseGlbs().catch(e=>console.warn('Stored house GLB restore:',e));","if(pid!=='project-delaware-premium-r1'||!window.FORMA_DELAWARE_HOUSE_R54?.ok||doc.buildings.some(b=>b.modelKey))restoreHouseGlbs().catch(e=>console.warn('Stored house GLB restore:',e));")
# Never silently display the stock house if a later operation loses the source model.
once("if(!model)return createArchitecturalBuilding(THREE,b,","if(!model&&pid==='project-delaware-premium-r1'&&b===doc.house)throw Error('Делавэр: исходная модель недоступна. Запасной дом отключён.');\n if(!model)return createArchitecturalBuilding(THREE,b,")
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code,encoding='utf-8');subprocess.run(['node','--check',str(t)],check=True)
print('R54 CHECK OK; original house required; garden and render unchanged',flush=True)
if args.check:raise SystemExit(0)
backup=root.parent.parent/'backups'/('delaware-r54-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=False);shutil.copy2(target,backup/target.name)
try:
 fd,tmp=tempfile.mkstemp(prefix='.r54-',dir=target.parent)
 with os.fdopen(fd,'w',encoding='utf-8') as f:f.write(s)
 os.chmod(tmp,0o644);os.replace(tmp,target)
 with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+target.name+'?verify='+str(time.time_ns()),timeout=20) as z:live=z.read().decode()
 if marker not in live:raise RuntimeError('Live check failed')
except BaseException:
 shutil.copy2(backup/target.name,target);print('ROLLED BACK');raise
print('R54 INSTALLED; live file verified; backup:',backup)
