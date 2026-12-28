current='pilot'
from pathlib import Path
import tempfile,io,os,ast,uuid,json,contextlib
from types import ModuleType
td=tempfile.TemporaryDirectory()
os.environ['FORMA_DB']=td.name+'/studio.db'
s=ModuleType('service')
exec(ast.literal_eval(next(line[8:] for line in Path('install-forma-r33.py').read_text().splitlines() if line.startswith('SERVICE='))),s.__dict__)
s.init()
with contextlib.redirect_stdout(io.StringIO()) as buff:s.admin(['invite'])
cookie=''
def req(path,b={},expected=200):
 global cookie
 data=json.dumps(dict(account=current,**b)).encode()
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
print('R33 trial OK')
def manage(op,status=200,**b):return req('manage',dict(op=op,**b),status)
manage('list',403)
with contextlib.redirect_stdout(io.StringIO()) as buff:s.admin(['team'])
owner,team=[line.split()[-1] for line in buff.getvalue().splitlines()]
cookie=''
def join(name,code,status=200):req('join',dict(name=name,code=code,password='test_password_1'),status)
join('boss',owner)
current='boss'
admincookie=cookie
assert req('me')['role']=='owner'
manage('grant',target=1,amount=10,key='testgrant')
manage('grant',409,target=1,amount=10,key='testgrant')
manage('expense',amount=1560,key='cost1',note='API')
manage('paid',target=1,key='pay1')
manage('paid',409,target=1,key='pay1')
view=manage('list')
assert view['costs']==1560 and view['people'][-1]['paid']==7000 and view['people'][-1]['tokens']==10
manage('block',target=1,key='block')
req('login',dict(name='pilot',password='test_password_1'),403)
manage('unblock',target=1,key='unblock')
cookie=''
join('boss2',owner,400)
join('mate',team)
assert req('me')['role']=='team'
cookie=admincookie
manage('block',403,target=3,key='block2')
print('R33 owner OK')
period=manage('list',month='2001-01')
assert not period['costs'] and not period['events'] and not any(p['done'] for p in period['people'])
cookie=''
req('login',dict(name='pilot',password='test_password_1'))
current='pilot'
assert req('me')['tokens']==10
manage('list',403)
print('Filter and re-login OK')
s.DB=td.name+'/new.db';s.init();cookie=''
with contextlib.redirect_stdout(io.StringIO()) as buff:s.admin(['invite'])
join('existing',buff.getvalue().strip())
current='existing'
with contextlib.redirect_stdout(io.StringIO()) as buff:s.admin(['team'])
req('claim',dict(code=buff.getvalue().splitlines()[0].split()[-1]))
assert req('me')=={}
req('login',dict(name=current,password='test_password_1'))
assert req('me')['role']=='owner'
for i in range(12):
 job=str(uuid.uuid4());send(res='4K')
assert manage('list')['people'][0]['done']==12
print('Existing account upgrade OK')
