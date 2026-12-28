"""Run alongside install-forma-r31.py in an isolated temporary database. No external traffic."""
from pathlib import Path
import tempfile,subprocess,sys,os,time,ast,json,urllib.request,urllib.error
with tempfile.TemporaryDirectory() as td:
 src=Path('install-forma-r31.py').read_text()
 path=Path(td)/'server.py'
 path.write_text(ast.literal_eval(next(line[8:] for line in src.splitlines() if line.startswith('SERVICE='))))
 env=dict(os.environ,FORMA_DB=td+'/studio.db',FORMA_ORIGIN='https://test.local')
 def cli(*args):return subprocess.check_output([sys.executable,str(path),*args],env=env,text=True).strip()
 invite=cli('invite')
 proc=subprocess.Popen([sys.executable,str(path),'serve'],env=env)
 def req(route,payload,cookie='',status=200):
  request=urllib.request.Request('http://127.0.0.1:18731/forma31/'+route,json.dumps(payload).encode(),{'X-Forma':'31','Origin':'https://test.local','Cookie':cookie,'Content-Type':'application/json'})
  try:resp=urllib.request.urlopen(request,timeout=5)
  except urllib.error.HTTPError as error:resp=error
  assert resp.status==status,(resp.status,route)
  return json.load(resp),resp.headers.get('Set-Cookie','').split(';')[0]
 try:
  time.sleep(.5);assert proc.poll() is None
  def join(name,code,status=200):return req('join',dict(name=name,code=code,password='example-password'),status=status)[1]
  a=join('first',invite);join('second',invite,400);b=join('second',cli('invite'))
  req('save',dict(account='first',data=dict(format='FORMA-IMAGE',version=1,project=dict(name='x'))),a)
  assert len(req('me',{},a)[0]['files'])==1 and not req('me',{},b)[0]['files']
  for action in ['get','remove']:req(action,dict(account='second',id=1),b,404)
  req('remove',dict(account='first',id=1),b,409)
  cli('paid','first','test01')
  assert len(req('me',{},a)[0]['history'])==2
  req('logout',dict(account='first'),a)
  assert req('me',{},a)[0]=={}
  c=req('login',dict(name='first',password='example-password'))[1]
  assert req('me',{},c)[0]['name']=='first'
  print('R31 HTTP OK')
 finally:proc.terminate();proc.wait()
