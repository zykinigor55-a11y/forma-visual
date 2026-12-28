from pathlib import Path
import tempfile,io,os,ast,uuid,json,contextlib
from types import ModuleType
td=tempfile.TemporaryDirectory()
os.environ['FORMA_DB']=td.name+'/studio.db'
s=ModuleType('service')
exec(ast.literal_eval(next(line[8:] for line in Path('install-forma-r32.py').read_text().splitlines() if line.startswith('SERVICE='))),s.__dict__)
s.init()
with contextlib.redirect_stdout(io.StringIO()) as buff:s.admin(['invite'])
cookie=''
def req(path,b={},expected=200):
 global cookie
 data=json.dumps(dict(account='pilot',**b)).encode()
 env=dict(REQUEST_METHOD='POST',PATH_INFO='/forma31/'+path,HTTP_X_FORMA='31',HTTP_ORIGIN='https://abstract-soothing-wheat.mchost.tools',HTTP_COOKIE=cookie,CONTENT_LENGTH=str(len(data)),REMOTE_ADDR='local')
 env['wsgi.input']=io.BytesIO(data)
 a=[]
 res=json.loads(s.app(env,lambda code,h:a.extend([int(code[:3]),dict(h)]))[0])
 assert a[0]==expected,(a[0],res)
 cookie=a[1].get('Set-Cookie',cookie).split(';')[0]
 return res
req('join',dict(name='pilot',password='test_password_1',code=buff.getvalue().strip()))
m=req('me')
assert m['tokens']==20 and 259195<=m['trial']-s.now()<=259200
calls=[]
def forward(job,kind,payload):
 calls.append(job)
 return 200,dict(jobId=job,status=state)
s.forward=forward
def send(kind='submit',expected=200,res='2K'):
 req('trial',dict(kind=kind,job=job,payload=dict(quantity=1,landscapeModel='nano-banana-2.1',image='data:image/png;base64,QQ==',prompt='test',outputResolution=res,outputAspect='auto')),expected)
job=str(uuid.uuid4());state='queued'
send(expected=403,res='4K');assert not calls
send();send(expected=409);assert len(calls)==1 and req('me')['held']==2
state='failed';send('status');assert req('me')['tokens']==20
state='completed'
for i in range(10):
 job=str(uuid.uuid4());send();send('status');send('result')
assert req('me')['tokens']==0
job=str(uuid.uuid4());send(expected=403);assert job not in calls
print('R32 trial OK')
