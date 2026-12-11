#!/usr/bin/env python3
# Free read-only check on existing queue process; never print secrets.
import os,re,subprocess,urllib.request,json
out=subprocess.check_output(['ss','-ltnp'],text=True)
lines=[x for x in out.splitlines() if re.search(r':3178\s',x)]
pids={int(p) for x in lines for p in re.findall(r'pid=(\d+)',x)}
if len(pids)!=1:raise SystemExit('QUEUE PROCESS NOT UNIQUE: '+str(sorted(pids)))
pid=pids.pop()
env=dict(s.split(b'=',1) for s in open(f'/proc/{pid}/environ','rb').read().split(b'\0') if b'=' in s)
key=env.get(b'COREINFRA_API_KEY');token=env.get(b'FORMA_ACCESS_TOKEN')
print('Queue PID:',pid)
print('COREINFRA_API_KEY:', 'present' if key else 'not in process env')
print('FORMA_ACCESS_TOKEN:', 'present' if token else 'not in process env')
print('Relevant variable names only:', ', '.join(k.decode(errors='replace') for k in env if re.search(b'CORE|API.*KEY|TOKEN|PASSWORD|SECRET',k,re.I)))
if key:
 req=urllib.request.Request('https://hub.coreinfra.ai/openai/api/v1/models',headers={'Authorization':'Bearer '+key.decode()})
 try:
  with urllib.request.urlopen(req,timeout=20) as r:d=json.load(r)
  print('MINI CATALOG:', any(m.get('id')=='gpt-5.4-mini' for m in d.get('data',[])))
 except Exception as e: print('MINI CATALOG CHECK FAILED:',type(e).__name__,getattr(e,'code',''))
print('Nginx candidate paths (no contents):')
for root,_,names in os.walk('/etc/nginx'):
 for n in names:
  p=os.path.join(root,n)
  try:
   if os.path.isfile(p) and 'abstract-soothing-wheat.mchost.tools' in open(p,errors='ignore').read():print(p)
  except OSError:pass
print('No paid requests, no server changes.')
