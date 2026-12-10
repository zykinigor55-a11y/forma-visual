#!/usr/bin/env bash
set -Eeuo pipefail
exec 9>/run/lock/forma-exterior-hybrid.lock
flock -n 9 || exit 1
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,subprocess,re,tempfile,shutil,datetime,os,urllib.request,time,json
root=pathlib.Path(sys.argv[1]);p=root/'editor/forma-landscape-projects-r5.html';q=pathlib.Path('/opt/forma-banana/queue.cjs')
s=p.read_text();server=q.read_text();marker='FORMA DELAWARE PROMPT AUDIT R9'
if marker in s and marker in server:print('Already installed');sys.exit(0)
if marker in s or marker in server:raise SystemExit('Partial installation; inspect first; no changes')
if 'FORMA DELAWARE SOURCE ONLY R8' not in s:raise SystemExit('R8 not found; no changes')
def once(t,a,b):
 if t.count(a)!=1:raise SystemExit('Version conflict: '+a[:100]+'; no changes')
 return t.replace(a,b,1)
# The approved R6 literal is left byte-for-byte unchanged.
client=r"""// FORMA DELAWARE PROMPT AUDIT R9
   let lockedBodyR9=null,lockHashR9=null;
   if(delawareExteriorR5){
    if(p.prompt!==delawareLockedPromptR6||p.landscapeModel!=='nano-banana-3'||p.material||p.reference||p.precision||captured.rawMode!==(settings?.rawSource||'beauty'))throw Error('Exterior lock: unexpected prompt, model or references. No paid request.');
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p.prompt));
    lockHashR9=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
    p.exteriorPromptLock={profile:'delaware-r6',sha256:lockHashR9,source:captured.rawMode};
    lockedBodyR9=JSON.stringify(p);
   }
   """
s=once(s,"if(dryPhoto){$('#aiProgress').hidden=true;const d=document.createElement('dialog');",client+"if(dryPhoto){$('#aiProgress').hidden=true;const d=document.createElement('dialog');")
button=r"""d.append(h,b,im);if(delawareExteriorR5){
 const out=document.createElement('pre');out.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px';out.textContent='Браузер SHA-256: '+lockHashR9+'\nИсходник: '+captured.rawMode+' · 1 изображение';
 const audit=document.createElement('button');audit.textContent='Проверить цепочку · бесплатно';
 audit.onclick=async()=>{if(!formaAccessTokenR274){out.textContent='Сначала введите пароль FORMA через обычное меню авторизации.';return;}audit.disabled=true;try{const v=await durableQueueR364.test(lockedBodyR9),a=v.exteriorAudit;if(!a||a.sha256!==lockHashR9||a.model!=='google/gemini-nano-banana-3'||a.references!==1||a.source!==captured.rawMode)throw Error('Нет подтверждения одинакового запроса');out.textContent='OK: браузер = сервер = подготовленный запрос CoreInfra\nSHA-256: '+a.sha256+'\nМодель: '+a.model+'\nИсходник: '+a.source+' · '+a.references+' изображение\nГенерация не запускалась. Внутренние операции CoreInfra не проверены.';}catch(e){out.textContent='Проверка не пройдена: '+e.message;}finally{audit.disabled=false;}};
 d.append(audit,out);
}"""
s=once(s,'d.append(h,b,im);',button)
s=once(s,'response=useDurableQueueR364?await durableQueueR364.submit(JSON.stringify(p),',"""if(delawareExteriorR5&&JSON.stringify(p)!==lockedBodyR9){dispatchedR363=false;billingUnknownR363=false;throw Error('Exterior lock: payload changed. No paid request.');}
    response=useDurableQueueR364?await durableQueueR364.submit(lockedBodyR9||JSON.stringify(p),""")
# Reuse the exact existing request constructor for both real dispatch and free tests.
pat=r'(?m)^([ \t]*)const request=(\{model:models\[p\.landscapeModel\],prompt:p\.prompt,[^\n]*\});[ \t]*$'
matches=list(re.finditer(pat,server))
if len(matches)!=1:raise SystemExit('Server request constructor conflict; no changes')
m=matches[0];expr=m.group(2)
helper="""// FORMA DELAWARE PROMPT AUDIT R9
const formaBuildRequestR9=p=>"""+'('+expr+');'+"""
const formaHashR9=s=>require('node:crypto').createHash('sha256').update(s,'utf8').digest('hex');
function formaExteriorAuditR9(p,r){
 const marked=p?.landscapeMasterplan?.photoPromptStyle==='locked-photo-r6'||p?.exteriorPromptLock?.profile==='delaware-r6';
 if(!marked)return null;
 const lock=p.exteriorPromptLock,source=p.landscapeMasterplan?.photoSourceMode;
 if(lock?.profile!=='delaware-r6'||p.landscapeMasterplan?.photoPromptStyle!=='locked-photo-r6'||!['normal','beauty','diffuse','ao'].includes(source)||source!==lock.source||p.landscapeModel!=='nano-banana-3'||p.precision||p.material||p.reference||r.model!=='google/gemini-nano-banana-3'||r.input_references.length!==1||r.prompt!==p.prompt||formaHashR9(p.prompt)!==lock.sha256||formaHashR9(r.prompt)!==lock.sha256)throw Error('Exterior prompt lock mismatch');
 return {sha256:formaHashR9(r.prompt),model:r.model,references:r.input_references.length,source};
}
"""
server=server[:m.start()]+m.group(1)+"""const request=formaBuildRequestR9(p);
 const actualAuditR9=formaExteriorAuditR9(p,request);
 if(actualAuditR9)console.info('FORMA EXTERIOR OUT',JSON.stringify({jobId:j.jobId,...actualAuditR9}));"""+server[m.end():]
server=once(server,'const models=Object.freeze(',helper+'\nconst models=Object.freeze(')
anchor="if(!await check(p.landscapeModel))"
server=once(server,anchor,"""let exteriorAuditR9=null;
 try{exteriorAuditR9=formaExteriorAuditR9(p,formaBuildRequestR9(p));}catch{return send(400,{error:'Exterior prompt lock mismatch; reload editor R9',billing:'not_dispatched'});}
 if(exteriorAuditR9)console.info('FORMA EXTERIOR IN',JSON.stringify({jobId:id,...exteriorAuditR9,test:!!test}));
 """+anchor)
server=once(server,'output:{test:true,paid_generation:false,jobId:id}','output:{test:true,paid_generation:false,jobId:id,exteriorAudit:exteriorAuditR9}')
# Refuse to restart an active queue; status must explicitly report idle.
def idle():
 with urllib.request.urlopen('http://127.0.0.1:3178/api/queue/status',timeout=15) as r:d=json.load(r)
 if d.get('busy') is not False:raise SystemExit('Queue idle not explicitly confirmed; no changes. Inspect /api/queue/status.')
idle()
with tempfile.TemporaryDirectory() as td:
 d=pathlib.Path(td)
 t=d/'queue.cjs';t.write_text(server);subprocess.run(['node','--check',str(t)],check=True)
 # Unit-test exact shared constructor and hash guard with no network.
 test=d/'audit.cjs'
 model_match=re.search(r"const models=Object\.freeze\((\{[^\n]*?\})\)",server)
 if not model_match:raise SystemExit('Model map conflict; no changes')
 test.write_text('const models='+model_match.group(1)+';\n'+helper+"""
const assert=require('node:assert/strict');
const p={prompt:'test prompt',landscapeModel:'nano-banana-3',image:'test-image',landscapeMasterplan:{photoPromptStyle:'locked-photo-r6',photoSourceMode:'beauty'},exteriorPromptLock:{profile:'delaware-r6',source:'beauty',sha256:formaHashR9('test prompt')}};
assert.equal(formaExteriorAuditR9(p,formaBuildRequestR9(p)).references,1);
assert.throws(()=>formaExteriorAuditR9({...p,prompt:'changed'},formaBuildRequestR9({...p,prompt:'changed'})));
assert.throws(()=>formaExteriorAuditR9({...p,material:'second'},formaBuildRequestR9({...p,material:'second'})));
assert.equal(formaExteriorAuditR9({prompt:'interior'},{}),null);
console.log('AUDIT TEST OK');
""")
 subprocess.run(['node',str(test)],check=True)
 for i,(attrs,code) in enumerate(re.findall(r'<script\b([^>]*)>(.*?)</script\s*>',s,re.S|re.I)):
  if re.search(r'\bsrc\s*=',attrs,re.I) or 'importmap' in attrs or 'application/' in attrs or not code.strip():continue
  t=d/(str(i)+('.mjs' if 'module' in attrs else '.cjs'));t.write_text(code);subprocess.run(['node','--check',str(t)],check=True)
 print('SYNTAX OK',flush=True)
backup=root.parent.parent/'backups'/('delaware-prompt-audit-r9-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=False);shutil.copy2(p,backup/p.name);shutil.copy2(q,backup/q.name)
def replace(path,value):
 t=path.with_name(path.name+'.r9-new');t.write_text(value);st=path.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,path)
idle()
try:
 replace(q,server);subprocess.run(['systemctl','restart','forma-banana.service'],check=True)
 for i in range(20):
  try:
   with urllib.request.urlopen('http://127.0.0.1:3178/api/queue/status',timeout=5) as r:json.load(r)
   break
  except Exception:time.sleep(1)
 else:raise RuntimeError('Queue unavailable')
 replace(p,s)
 with urllib.request.urlopen('https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+p.name+'?verify='+str(time.time_ns()),timeout=30) as r:live=r.read().decode()
 if marker not in live:raise RuntimeError('Live check failed')
except BaseException:
 shutil.copy2(backup/p.name,p);shutil.copy2(backup/q.name,q);subprocess.run(['systemctl','restart','forma-banana.service'],check=False);print('ROLLED BACK');raise
print('FORMA DELAWARE PROMPT AUDIT R9 INSTALLED; backup:',backup)
PY
