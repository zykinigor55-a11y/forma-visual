#!/usr/bin/env python3
import pathlib,subprocess,urllib.request,json,os,shutil,tempfile,time,fcntl
q=pathlib.Path('/opt/forma-banana/queue.cjs')
def status():
 with urllib.request.urlopen('http://127.0.0.1:3178/api/queue/status',timeout=10) as r:return json.load(r)
def idle():
 if status().get('busy') is not False:raise SystemExit('Queue not idle; no changes')
def put(s):
 t=q.with_name(q.name+'.diag-'+str(os.getpid()));t.write_text(s);st=q.stat();os.chmod(t,st.st_mode&0o777);os.chown(t,st.st_uid,st.st_gid);os.replace(t,q)
with open('/srv/forma-visual/backups/walk-all.lock','a') as lock:
 fcntl.flock(lock,fcntl.LOCK_EX);idle()
 old=q.read_text()
 anchor="if(!r.ok){if(r.body)await r.body.cancel();throw Error('CoreInfra HTTP '+r.status)}"
 replacement=r"""if(!r.ok){
  // FORMA COREINFRA DIAG R2: bounded provider error, no image, prompt or credentials in logs.
  let diagnostic={};try{
   const reader=r.body?.getReader();let parts=[],n=0;
   if(reader){try{while(n<8192){const x=await reader.read();if(x.done)break;const c=Buffer.from(x.value).subarray(0,8192-n);parts.push(c);n+=c.length;}}finally{await reader.cancel().catch(()=>{});}}
   const raw=Buffer.concat(parts).toString('utf8');let d={};try{d=JSON.parse(raw)}catch{}
   const e=d.error||d;
   const safe=v=>typeof v==='string'?v.replace(/data:[^\s"',]+;base64,[A-Za-z0-9+/=_-]+/gi,'[image]').replace(/(?:Bearer\s+|sk[-_])[^\s"',;]+/gi,'[redacted]').replace(/[A-Za-z0-9+/_=-]{40,}/g,'[redacted]').replace(/[\r\n\t]+/g,' ').slice(0,350):typeof v==='number'?v:undefined;
   diagnostic={code:safe(e.code),type:safe(e.type),param:safe(e.param),message:safe(e.message||d.message||(!Object.keys(d).length&&raw.length<350?raw:'')),bodyBytes:n};
  }catch{diagnostic={message:'Unable to read error response'};}
  console.warn('FORMA COREINFRA ERROR',JSON.stringify({jobId:j.jobId,status:r.status,model:request.model,resolution:request.resolution,aspect:request.aspect_ratio,references:request.input_references?.length,promptChars:request.prompt?.length,coreStatus:String(r.headers.get('x-coreinfra-status')||'').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,80),...diagnostic}));
  throw Error('CoreInfra HTTP '+r.status+(r.headers.get('x-coreinfra-status')?' · '+String(r.headers.get('x-coreinfra-status')).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,80):''));
 }"""
 if 'FORMA COREINFRA DIAG R2' in old:raise SystemExit('DIAGNOSTICS ALREADY INSTALLED')
 if old.count(anchor)!=1:raise SystemExit('Queue version mismatch; no changes')
 new=old.replace(anchor,replacement,1)
 subprocess.run(['node','--input-type=commonjs','--check'],input=new.encode(),check=True)
 idle()
 if q.read_text()!=old:raise SystemExit('Concurrent edit; no changes')
 backup=pathlib.Path(tempfile.mkdtemp(prefix='coreinfra-diag-r2-',dir='/srv/forma-visual/backups'))
 shutil.copy2(q,backup/q.name)
 try:
  put(new);subprocess.run(['systemctl','restart','forma-banana.service'],check=True)
  for i in range(20):
   try:
    d=status()
    if d.get('ready') and all(x in d.get('models',[]) for x in ['nano-banana-2.1','nano-banana-3','seedream-5.0-pro']):break
   except Exception:pass
   time.sleep(1)
  else:raise RuntimeError('Queue unavailable')
 except BaseException:
  if q.read_text()==new:put(old)
  subprocess.run(['systemctl','restart','forma-banana.service'],check=False);raise
 print('COREINFRA DIAG R2 OK',backup)
 print('No paid requests. No retry. Existing jobs preserved.')
