#!/usr/bin/env python3
# FORMA VISUAL, MCHost image-project workflow. Pilot trial gateway.
import sys, pathlib, os, shutil, tempfile, fcntl, hashlib
from pathlib import Path
ROOT=Path('/var/www/html/forma-visual/editor')
BACK=Path('/srv/forma-visual/backups/desk-before-r32')
OLD={'forma-start-r32.css': None, 'forma-cloud-r31.js': '35a39209e281caef7ea14069a0fb734ff34b9a132293e21639e3f06b6fe9060b', 'forma-durable-render-r364.js': 'abb9087465e759dbbf79dd53309f6c3ccb4b1a94304af93135673b840009a89a', 'forma-exterior-queue-r1.js': '5c9c4434b6476d14ccb9eea780611e54e6c1d49908718f46a55e076dda8fc06d', 'forma-home-tools.js': '23b8503af7e4237d67949ad0ad1ac887de0024a497e6dcaae8a70fc8ab71c8ef', 'forma-series-r30.js': '02acaff7c1797120e11f091a877cefc4e48c40900dc2e715bed70b3af87e7f31', 'forma-site-premium-icons.js': 'f1f3a63fa53ff1b553b52ce8d91d3f835bc5924e32c190801d6b60db13b021c1', 'forma-tasks-r29.js': '2e7fee46f4381baf6be1fba3fb8a9a8df020a7d9585ebdc0cbe6421f345ee7f3', 'forma-preview.html': '92ee35b0f39663d689addf107a08a8ad1ba19dad76774a1767d5bab2f1b8f4df', 'forma-release.json': '0346a6b0069cf84428e032052d86f5480c8a42a230e8f30457b59d362279328b'}
NEW={'forma-start-r32.css': '2c4f4cad60ddbfe3edf9e53acc30c7739a166967d0dec453259439309f17c4f3', 'forma-cloud-r31.js': '28ada105a05bde3e931c09d0ec622d08c5e5fd9a843fa0dd0255924d3ab06560', 'forma-durable-render-r364.js': '1b557c7b7a16405fc7f6d42a76f773d3826148d47d00f6e862b09c68d6c7b3e7', 'forma-exterior-queue-r1.js': 'c68023a0b36b38cb552755b1548b8fd70eb8c6fdf59bbdb41f81e2fd8e74efdd', 'forma-home-tools.js': '2f56005219866628bc46de0a0a0a9e3fee84409620f4bf06260d0bace7739c5b', 'forma-series-r30.js': '56717e0cdd5a52287378faf0f26279ab64b968bdfa97f93c126f3384e2f67b2c', 'forma-site-premium-icons.js': 'aab634e2596d5d8e8a79a6a3114b98945d0f967a6aabec4c28c39f5fc18e9685', 'forma-tasks-r29.js': '8eaa793debce8c5400d0cd5a5ebcc160d14768de1e4f1ad27f63a1843e8641a3', 'forma-preview.html': '479ef496916238f5dd0064c090f93e54d6e8ce50dee1345c91ddfb8ee0210403', 'forma-release.json': '8ce576c39c47983c2ed3f3bc3288bb72a8ea6f6ac68c874729e537ae453af9b7'}

def check(folder,expected):
 for n,digest in expected.items():
  p=folder/n
  if p.is_symlink() or (hashlib.sha256(p.read_bytes()).hexdigest() if p.exists() else None)!=digest:
   sys.exit('Версия файла отличается: '+n+'. Установка остановлена.')
def publish(root,expected):
 for n in NEW:
  dst=ROOT/n
  if expected[n] is None:
   dst.unlink(missing_ok=True)
   continue
  with tempfile.NamedTemporaryFile(dir=ROOT,delete=False) as fh:
   temp=Path(fh.name)
  try:
   shutil.copy2(root/n,temp)
   meta=(dst if dst.exists() else ROOT/'app.js').stat()
   if os.getuid()==0:os.chown(temp,meta.st_uid,meta.st_gid)
   os.chmod(temp,meta.st_mode&0o777)
   os.replace(temp,dst)
  finally:temp.unlink(missing_ok=True)
 check(ROOT,expected)
SERVICE='import os,sys,time,json,re,secrets,sqlite3,hashlib,hmac,base64,contextlib\nfrom http.cookies import SimpleCookie\nfrom wsgiref.simple_server import make_server,WSGIRequestHandler\nfrom pathlib import Path\nDB=os.getenv(\'FORMA_DB\',\'/var/lib/forma31/studio.db\')\nDAY=86400\nMB=1048576\ndef now():return int(time.time())\ndef token():return secrets.token_urlsafe(32)\ndef digest(s):return hashlib.sha256(s.encode()).hexdigest()\ndef password(p,s):return hashlib.pbkdf2_hmac(\'sha256\',p.encode(),s,600000)\ndef connect():\n d=sqlite3.connect(DB,timeout=10)\n d.row_factory=sqlite3.Row\n d.execute(\'pragma foreign_keys=on\')\n return d\ndef init():\n with contextlib.closing(connect()) as d:\n  d.executescript("""\n  create table if not exists invites(k primary key,expires);\n  create table if not exists users(id integer primary key,name text unique,salt,secret,until);\n  create table if not exists sessions(k primary key,u references users,expires);\n  create table if not exists ledger(ref primary key,u references users,t,amount,reason);\n  create table if not exists files(id integer primary key autoincrement,u references users,t,name,body blob);\n  create table if not exists reviews(id integer primary key autoincrement,u references users,k unique,expires,name,img,approved);\n  create table if not exists notes(r references reviews on delete cascade,t,x,y,msg);\n  create table if not exists trials(u primary key references users,expires);\n  create table if not exists renders(id primary key,u references users,state,t);\n  create table if not exists attempts(ip,t);\n  """)\ndef need(ok,msg=\'Проверьте данные\',code=400):\n if not ok:raise ValueError(code,msg)\ndef forward(job,kind,payload):\n import http.client,ssl,socket\n secret=Path(DB).with_name(\'queue.key\')\n need(secret.is_file(),\'Пробный рендер ещё не подключён\',403)\n host=\'abstract-soothing-wheat.mchost.tools\'\n conn=http.client.HTTPSConnection(host,timeout=18,context=ssl.create_default_context())\n conn.sock=conn._context.wrap_socket(socket.create_connection((\'127.0.0.1\',443),timeout=18),server_hostname=host)\n try:\n  conn.request(\'POST\' if kind==\'submit\' else \'GET\',\'/api/queue/jobs/\'+job+(\'/result\' if kind==\'result\' else \'\'),payload,{\'Authorization\':\'Bearer \'+secret.read_text().strip(),\'Content-Type\':\'application/json\'})\n  res=conn.getresponse()\n  return res.status,json.loads(res.read(64*MB))\n finally:conn.close()\n\ndef trial(d,u,b,t):\n job=b[\'job\'];kind=b[\'kind\'];uid=u[\'id\'];q=d.execute\n need(re.fullmatch(\'[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}\',job) and kind in (\'submit\',\'status\',\'result\'))\n payload=None\n if kind==\'submit\':\n  p=b[\'payload\']\n  need(p.get(\'outputResolution\')==\'2K\' and p.get(\'quantity\')==1 and p.get(\'landscapeModel\')==\'nano-banana-2.1\',\'В пробном режиме выберите один кадр 2К · Nano Banana 2.1\',403)\n  need(isinstance(p[\'image\'],str) and p[\'image\'].startswith(\'data:image/\') and isinstance(p[\'prompt\'],str) and isinstance(p[\'outputAspect\'],str))\n  payload=json.dumps(dict(image=p[\'image\'],prompt=p[\'prompt\'],landscapeModel=\'nano-banana-2.1\',quantity=1,quality=\'high\',outputResolution=\'2K\',outputAspect=p[\'outputAspect\'],**({\'brief\':p[\'brief\']} if \'brief\' in p else {}))).encode()\n  q(\'begin immediate\')\n  need(q(\'select 1 from trials where u=? and expires>?\',(uid,t)).fetchone(),\'Пробный период завершён\',403)\n  need(q("select count(*) from renders where u=? and state!=\'released\'",(uid,)).fetchone()[0]<10,\'Доступных токенов нет. Проверьте незавершённые задачи.\',403)\n  need(q("insert or ignore into renders values(?,?,\'held\',?)",(job,uid,t)).rowcount,\'Задание уже зарегистрировано\',409)\n  d.commit()\n else:\n  need(q(\'select 1 from renders where id=? and u=?\',(job,uid)).fetchone(),\'Задание не найдено\',404)\n try:code,data=forward(job,kind,payload)\n except ValueError as err:\n  if err.args[:1]!=(403,):raise ValueError(502,"Проверьте состояние очереди")\n  if kind==\'submit\' and err.args[:1]==(403,):q("update renders set state=\'released\' where id=?",(job,));d.commit()\n  raise\n except Exception:raise ValueError(502,\'Нет подтверждения от очереди. Проверьте задание позже.\')\n state=data.get(\'status\')\n need(data.get(\'jobId\',job)==job,\'Проверьте статус задания\',502)\n final=None\n if code in (200,201,202) and (state==\'completed\' or (kind==\'result\' and data.get(\'images\'))):final=\'spent\'\n elif state==\'failed\' or data.get(\'billing\')==\'not_dispatched\' or (kind==\'submit\' and code in (400,401,403,413,429)):final=\'released\'\n if final:\n  q("update renders set state=? where id=? and state=\'held\'",(final,job));d.commit()\n need(200<=code<300,\'Очередь отклонила запрос\' if final==\'released\' else \'Проверьте состояние очереди\',code if 400<=code<600 else 502)\n return {k:v for k,v in data.items() if k in (\'jobId\',\'status\',\'pollAfterMs\',\'billing\',\'images\',\'mimes\')}\n\ndef action(d,e,b,headers):\n q=d.execute\n one=lambda *a:q(*a).fetchone()\n rows=lambda *a:[dict(x) for x in q(*a)]\n path=e[\'PATH_INFO\'].split(\'/\')[-1]\n t=now()\n ck=SimpleCookie(e.get(\'HTTP_COOKIE\',\'\'))\n sid=digest(ck[\'__Host-forma31\'].value if \'__Host-forma31\' in ck else \'\')\n def cookie(v,age):\n  headers.append((\'Set-Cookie\',\'__Host-forma31=\'+v+\'; Path=/; Max-Age=\'+str(age)+\'; Secure; HttpOnly; SameSite=Strict\'))\n if path in (\'login\',\'join\'):\n  ip=e.get(\'HTTP_X_REAL_IP\',e[\'REMOTE_ADDR\'])\n  q(\'delete from attempts where t<?\',(t-300,))\n  need(one(\'select count(*) from attempts where ip=?\',(ip,))[0]<10,\'Повторите через 5 минут\',429)\n  q(\'insert into attempts values(?,?)\',(ip,t));d.commit()\n  name=b[\'name\'].lower().strip();p=b[\'password\']\n  need(re.fullmatch(\'[a-z0-9._-]{3,48}\',name) and 12<=len(p)<=128,\'Логин от 3 до 48 знаков и пароль от 12 до 128 знаков\')\n  if path==\'join\':\n   need(q(\'delete from invites where k=? and expires>?\',(digest(b[\'code\'].strip()),t)).rowcount,\'Приглашение недействительно\')\n   salt=os.urandom(16)\n   need(q(\'insert or ignore into users values(null,?,?,?,?)\',(name,salt,password(p,salt),t+3*DAY)).rowcount,\'Логин занят\')\n   q(\'insert into trials values(last_insert_rowid(),?)\',(t+3*DAY,))\n  user=one(\'select * from users where name=?\',(name,))\n  actual=password(p,user[\'salt\'] if user else bytes(16))\n  need(user and hmac.compare_digest(actual,user[\'secret\']),\'Проверьте логин и пароль\',401)\n  v=token()\n  q(\'delete from sessions where expires<=? or k=?\',(t,sid))\n  q(\'insert into sessions values(?,?,?)\',(digest(v),user[\'id\'],t+DAY))\n  cookie(v,DAY);return {}\n if path in (\'view\',\'note\',\'approve\'):\n  r=one(\'select * from reviews where k=? and expires>?\',(digest(b[\'key\']),t))\n  need(r,\'Ссылка закрыта или устарела\',404)\n  i=r[\'id\']\n  if path!=\'view\':\n   need(not r[\'approved\'],\'Кадр уже согласован\')\n   if path==\'approve\':q(\'update reviews set approved=? where id=?\',(t,i))\n   else:\n    x,y,msg=b[\'x\'],b[\'y\'],b[\'msg\'].strip()\n    need(0<=x<=1 and 0<=y<=1 and 0<len(msg)<=500 and one(\'select count(*) from notes where r=?\',(i,))[0]<100,\'Проверьте отметку или лимит в 100 комментариев\')\n    q(\'insert into notes values(?,?,?,?,?)\',(i,t,x,y,msg))\n   return {}\n  return dict(name=r[\'name\'],img=r[\'img\'],approved=r[\'approved\'],notes=rows(\'select x,y,msg,t from notes where r=? order by rowid\',(i,)))\n u=one(\'select users.* from sessions join users on users.id=sessions.u where k=? and expires>?\',(sid,t))\n if path==\'me\' and not u:return {}\n need(u,\'Войдите заново\',401)\n if path!=\'me\':need(b.get(\'account\')==u[\'name\'],\'Сменился аккаунт. Обновите кабинет.\',409)\n a=(u[\'id\'],)\n if path==\'logout\':\n  q(\'delete from sessions where k=?\',(sid,));cookie(\'\',0);return {}\n if path==\'trial\':return trial(d,u,b,t)\n if path==\'me\':\n  trialrow=one(\'select expires from trials where u=?\',a)\n  used,held=one("select count(*),coalesce(sum(state=\'held\'),0) from renders where u=? and state!=\'released\'",a)\n  return dict(name=u[\'name\'],trial=trialrow[0] if trialrow and not one(\'select 1 from ledger where u=? and amount>0\',a) else None,tokens=20-2*used,held=held*2,until=u[\'until\'],active=u[\'until\']>t,balance=one(\'select coalesce(sum(amount),0) from ledger where u=?\',a)[0],\n   history=rows(\'select t,amount,reason from ledger where u=? order by rowid desc limit 30\',a),\n   files=rows(\'select id,t,name,length(body) size from files where u=? order by id desc\',a),\n   reviews=rows(\'select id,name,expires,approved from reviews where u=? order by id desc\',a))\n if path in (\'get\',\'remove\',\'revoke\',\'feedback\'):\n  args=(b[\'id\'],*a)\n  if path==\'get\':\n   f=one(\'select body from files where id=? and u=?\',args);need(f,\'Копия не найдена\',404)\n   return json.loads(f[0])\n  if path==\'feedback\':\n   r=one(\'select img from reviews where id=? and u=?\',args);need(r,\'Кадр удалён\',404)\n   return dict(img=r[0],notes=rows(\'select x,y,msg,t from notes where r=? order by rowid\',(b[\'id\'],)))\n  need(q(\'delete from \'+(\'files\' if path==\'remove\' else \'reviews\')+\' where id=? and u=?\',args).rowcount,\'Уже удалено\',404)\n  return {}\n need(u[\'until\']>t,\'Продлите доступ у владельца студии\',403)\n if path==\'save\':\n  data=b[\'data\'];need(data[\'format\']==\'FORMA-IMAGE\' and data[\'version\']==1)\n  body=json.dumps(data,ensure_ascii=False,separators=(\',\',\':\'),allow_nan=False).encode()\n  size,count=one(\'select coalesce(sum(length(body)),0),count(*) from files where u=?\',a)\n  need(size+len(body)<=256*MB and count<50,\'Лимит облака 256 МБ или 50 копий. Удалите старую копию.\')\n  q(\'insert into files values(null,?,?,?,?)\',(*a,t,str(data[\'project\'][\'name\'])[:80],body));return {}\n if path==\'share\':\n  img=b[\'img\'];need(len(img)<=12*MB and re.fullmatch(\'data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*\',img),\'Нужен кадр до 9 МБ\')\n  need(one(\'select count(*) from reviews where u=?\',a)[0]<12,\'Удалите одну из 12 ссылок\')\n  key=token()\n  q(\'insert into reviews values(null,?,?,?,?,?,0)\',(*a,digest(key),t+7*DAY,str(b[\'name\'])[:80],img))\n  return dict(key=key)\n raise ValueError(404,\'Не найдено\')\ndef app(e,start):\n h=[(\'Content-Type\',\'application/json; charset=utf-8\'),(\'Cache-Control\',\'no-store\'),(\'X-Content-Type-Options\',\'nosniff\')]\n code=200\n try:\n  need(e[\'REQUEST_METHOD\']==\'POST\' and e.get(\'HTTP_X_FORMA\')==\'31\' and e.get(\'HTTP_ORIGIN\')==os.getenv(\'FORMA_ORIGIN\',\'https://abstract-soothing-wheat.mchost.tools\'),\'Запрос отклонён\',403)\n  n=int(e.get(\'CONTENT_LENGTH\') or 0)\n  need(0<n<=64*MB,\'Лимит одной копии 64 МБ\',413)\n  b=json.loads(e[\'wsgi.input\'].read(n))\n  with contextlib.closing(connect()) as d,d:\n   out=json.dumps(action(d,e,b,h),ensure_ascii=False,allow_nan=False).encode()\n except Exception as x:\n  code,msg=x.args if type(x)==ValueError and len(x.args)==2 and type(x.args[0])==int else (400,\'Ошибка запроса или хранилища\')\n  out=json.dumps(dict(error=msg)).encode()\n start(str(code)+(\' OK\' if code==200 else \' Error\'),h)\n return [out]\ndef admin(args):\n with contextlib.closing(connect()) as d,d:\n  q=d.execute;t=now()\n  if args==[\'queue\']:\n   import getpass\n   v=getpass.getpass(\'Действующий пароль очереди FORMA (ввод скрыт): \').strip()\n   need(re.fullmatch(\'[!-~]{1,512}\',v))\n   dest=Path(DB).with_name(\'queue.key\')\n   tmp=dest.with_name(token())\n   with tmp.open(\'x\') as out:\n    out.write(v)\n    os.fchown(out.fileno(),Path(DB).stat().st_uid,Path(DB).stat().st_gid)\n   os.replace(tmp,dest)\n  elif args==[\'invite\']:\n   v=token();q(\'insert into invites values(?,?)\',(digest(v),t+7*DAY));print(v)\n  elif args==[\'report\']:\n   for row in q(\'select name,datetime(until,"unixepoch"),coalesce(sum(amount),0),coalesce(sum(case when amount>0 then amount end),0) from users left join ledger on users.id=u group by users.id\'):print(*row)\n  elif len(args)==3 and args[0]==\'paid\':\n   _,name,ref=args\n   need(re.fullmatch(\'[a-zA-Z0-9_-]{4,80}\',ref))\n   d.execute(\'begin immediate\')\n   i=q(\'select id from users where name=?\',(name,)).fetchone()[0]\n   q(\'insert into ledger values(?,?,?,?,?)\',(ref,i,t,7000,\'Оплата подтверждена\'))\n   q(\'insert into ledger values(?,?,?,?,?)\',(\'plan:\'+ref,i,t,-7000,\'Студия · 30 дней\'))\n   q(\'update users set until=max(until,?)+? where id=?\',(t,30*DAY,i))\n  else:sys.exit(\'invite | report | paid LOGIN UNIQUE_PAYMENT_ID\')\nif __name__==\'__main__\':\n os.umask(0o077);init()\n if sys.argv[1:]==[\'serve\']:\n  class Quiet(WSGIRequestHandler):\n   def log_message(self,*a):pass\n  make_server(\'127.0.0.1\',18731,app,handler_class=Quiet).serve_forever()\n else:admin(sys.argv[1:])\n'
PREV='95d86585fe645568a03231191525a1deee90426f05565357dd85cd04b8c33fc5'
import subprocess as sp,time,sqlite3
APP=Path('/opt/forma31/service.py')
DB=Path('/var/lib/forma31/studio.db')
def require(cond):
 if not cond:sys.exit('Проверьте версию службы FORMA 31 и права root')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
require(os.getuid()==0 and APP.is_file() and not APP.is_symlink() and DB.is_file())
if sys.argv[1:2] in [['invite'],['paid'],['report'],['queue']]:
 require(APP.read_text()==SERVICE)
 os.execv('/usr/bin/python3',['python3','-I',str(APP),*sys.argv[1:]])
def switch(data):
 with tempfile.NamedTemporaryFile(dir=APP.parent,delete=False) as f:
  f.write(data);os.fchmod(f.fileno(),0o644)
 os.replace(f.name,APP)
 sp.run(['systemctl','restart','forma31.service'],check=True)
 for i in range(12):
  time.sleep(.5)
  r=sp.run(['curl','-fs','--max-time','4','--noproxy','*','-H','X-Forma: 31','-H','Origin: https://abstract-soothing-wheat.mchost.tools','-d','{}','http://127.0.0.1:18731/forma31/me'],stdout=sp.PIPE)
  if r.returncode==0 and r.stdout.strip()==b'{}':return
 sys.exit('Ошибка проверки службы')
def backup():
 with sqlite3.connect('file:'+str(DB)+'?mode=ro',uri=True) as db,sqlite3.connect(BACK/'before.db') as copy:db.backup(copy)
 shutil.copy2(APP,BACK/'service.py')
if sys.argv[1:] not in [['--apply'],['--check'],['--rollback']]:sys.exit('--check | --apply | --rollback')
lock=os.open(ROOT,os.O_RDONLY)
fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
if '--rollback' in sys.argv:
 check(ROOT,NEW);check(BACK,OLD)
 require(APP.read_text()==SERVICE and digest(BACK/'service.py')==PREV)
 switch((BACK/'service.py').read_bytes());publish(BACK,OLD);sys.exit(0)
require(digest(APP)==PREV)
compile(SERVICE,'service.py','exec')
sp.run(['systemctl','is-active','--quiet','forma31.service'],check=True)
check(ROOT,OLD)
stage=tempfile.TemporaryDirectory()
root=Path(stage.name)
for n in OLD:
 if OLD[n]:shutil.copy2(ROOT/n,root/n)
def change(n,a,b):
 f=root/n
 s=f.read_text()
 assert s.count(a)==1,a[:65]
 f.write_text(s.replace(a,b))
h='forma-preview.html'
c='forma-cloud-r31.js'
t='forma-home-tools.js'
q='forma-exterior-queue-r1.js'
d='forma-durable-render-r364.js'
f='forma-series-r30.js'
for n in [h,'forma-release.json']:change(n,'R36.14.31','R36.14.32')
for a in ['forma-cloud-r31.js','forma-series-r30.js','forma-home-tools.js?v=20261115-premium-v25','forma-site-premium-icons.js?v=R178-desktop-icons','forma-tasks-r29.js?v=30','forma-exterior-queue-r1.js?v=desk30']:
 change(h,'src="'+a+'"','src="'+a.split('?')[0]+'?v=32"')
change(h,'</head>','<link rel="stylesheet" href="forma-start-r32.css">\n</head>')
change(h,"workspace(false);active=false;phase='done';","workspace(false);active=false;phase='done';window.dispatchEvent(new Event('forma:entered'));")
change('forma-site-premium-icons.js',"if(slot&&!slot.querySelector","if(slot&&!slot.querySelector('.fvLine')&&!slot.querySelector")
p=root/t
s=p.read_text()
p.write_text(s[:s.index(' let dimensionalIcon')]+""" const svg=basicSvg;
"""+s[s.index(' const groups='):])
change(t,'<svg viewBox','<svg class="fvLine" viewBox')
change(t,'stroke-width="1.55"','stroke-width="1.45"')
change(t,"name:'Аккаунты и тарифы',desc:'Подготовка коммерческого SaaS',group:'system',state:'pending',note:'Нужен сервер',type:'pro'","name:'Мой аккаунт',desc:'Токены и подписка',group:'system',state:'cloud',note:'Облако',type:'route'")
change(t,'const badge=t=>',"const badge=t=>t.state==='cloud'?'КАБИНЕТ':")
change(t,"function openRoute(id){","function openRoute(id){if(id==='account')return window.FORMA_CABINET.open('account');")
change(t,'Sketch → Photo · свет и отделка','Свет и отделка по эскизу')
change(t,'Исполняемые AI-цепочки и ветки проекта','Связи и ветки проекта')
draw={
 'render':'M2 11 10 4l8 7v10H3V10M10 4h5l7 6v10l-4 1M7 21v-7h6v7',
 'interior':'M3 13v-2a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v8H3v-6M5 9V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2M5 19v2m14-2v2',
 'cad':'M4 20 12 3l8 17M6 16h12M12 3v4M3 11a11 11 0 0 0 18 0',
 'world':'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
 'preview':'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 'geometry':'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8zM3 21l5-5m8-8 5-5',
 'presentation':'M3 5h6l3 2 3-2h6v14h-6l-3 2-3-2H3zM12 7v14M6 9h3m-3 4h3m6-4h3m-3 4h3'}
for k,v in draw.items():
 s=p.read_text();line=next(x for x in s.splitlines() if x.startswith('  '+k+":'"))
 change(t,line,"  "+k+":'<path d=\""+v+"\"/>',")
change(c,"let account,busy=false","let account,busy=false,gate,home")
change(c,"await load()})};","await load();if(gate?.open)gate.close()})};")
change(c,"'По приглашению'","'Регистрация'")
change(c,"title('Облако студии'),el('p','7 дней для знакомства, затем 7 000 ₽ за 30 дней. Оплату подтверждает владелец. Генерации учитываются отдельно.'),f","""title(join?'Создать аккаунт':'Войти в студию'),el('p','Первые 3 дня · 20 токенов на весь срок. До 10 рендеров экстерьера в 2К. Далее 7 000 ₽ за 30 дней без автосписания.'),f""")
change(c,"account=s.name;if(!s.name)return auth();","""account=s.name;window.fvTrial=s.trial?s:null;if(!s.name)return auth(!!gate?.open&&!localStorage.fvKnown);localStorage.fvKnown='1';""")
change(c,"await api('logout');auth()","await api('logout');window.fvTrial=null;account=null;auth()")
change(c,"el('p','Студия · 7 000", """...(s.trial?[el('strong',s.trial>Date.now()/1000?s.tokens+' из 20 токенов доступно · в резерве '+s.held:'Пробный период завершён'),el('p','Экстерьер 2К · 2 токена за кадр. Пробный доступ до '+date(s.trial))]:[]),el('p','Студия · 7 000""")
change(c," const cover=document.querySelector('#cabinetCover');",""" const cover=document.querySelector('#cabinetCover');
 home=root.parentElement;
 gate=el('dialog');gate.id='fvGate';gate.setAttribute('aria-label','Вход в FORMA');
 gate.append(el('div','FORMA   /   VISUAL','fvBrand'));
 const skip=el('button','Продолжить локально');skip.type='button';skip.onclick=()=>gate.close();
 gate.onclose=()=>{home.prepend(root);body.replaceChildren();alert.textContent=''};
 document.body.append(gate);
 async function enter(){
  if(gate.open||!cover.hidden)return;
  try{
   const s=await api('me');account=s.name;window.fvTrial=s.trial?s:null;if(account)return
  }catch{}
  gate.append(root,skip);auth(!localStorage.fvKnown);gate.showModal()
 }
 window.addEventListener('forma:entered',enter,{once:true});
 if(!window.FORMA_INTRO?.active)enter();
 window.fvRequest=(job,kind,payload)=>fetch('/forma31/trial',{method:'POST',headers:{'X-Forma':'31','Content-Type':'application/json'},body:JSON.stringify({job,kind,payload,account}),cache:'no-store',signal:AbortSignal.timeout(45000)});
""")
for n in [q,f]:change(n,'forma-durable-render-r364.js?v=desk29','forma-durable-render-r364.js?v=32')
change(f,'forma-exterior-queue-r1.js?v=desk30','forma-exterior-queue-r1.js?v=32')
change(q,'export function token(){','export function token(){if(window.fvTrial)return "trial";')
change(q,"if(!s.models.includes(read().model))","if(window.fvTrial)return info('Очередь доступна · 2 токена за кадр 2К.');if(!s.models.includes(read().model))")
change(q,"'Один платный рендер: '","(window.fvTrial?'2 токена за рендер 2К · ':'Один платный рендер: ')")
change(f,"'До '+pending.length+' платных запросов · '","(window.fvTrial?'До '+(pending.length*2)+' токенов за серию 2К · ':'До '+pending.length+' платных запросов · ')")
change(d,"const call=(url,options={})=>fetch(url,","""const call=(url,options={})=>{
  const id=url.split('/jobs/')[1]?.split('/')[0];
  const owner=id&&read().find(j=>j.id===id)?.trialOwner;
  if(owner){
   if(owner!==window.fvTrial?.name)throw Object.assign(Error('Войдите в пробный аккаунт'),{terminal:true});
   return window.fvRequest(id,options.body?'submit':url.endsWith('/result')?'result':'status',options.body?JSON.parse(options.body):undefined)
  }
  return fetch(url,""")
change(d,"submissionTimeoutMs:requestTimeoutMs)});","submissionTimeoutMs:requestTimeoutMs)})};")
change(d,"status:'submitting',...meta","status:'submitting',...meta,trialOwner:window.fvTrial?.name")
change('forma-tasks-r29.js'," const token=localStorage.getItem(tokenKey);",""" if(j.trialOwner){
  if(window.fvTrial?.name!==j.trialOwner)throw Error('Войдите в пробный аккаунт');
  const r=await window.fvRequest(j.id,suffix?'result':'status');if(!r.ok)throw Error('Проверьте доступ к заданию');return r.json()
 }
 const token=localStorage.getItem(tokenKey);""")
change(c,'Логин · латинские буквы и цифры','Логин · от 3 латинских букв или цифр')
(root/'forma-start-r32.css').write_text(r'''#fvGate{color:#f3f1ea;background:#222527;border:1px solid #494d4e;border-radius:20px;box-shadow:0 24px 75px #0006;padding:clamp(20px,5vw,36px);width:min(440px,94vw);max-height:92dvh;box-sizing:border-box;overflow:auto;margin:auto}
#fvGate::backdrop{background:#121516ee;backdrop-filter:blur(16px)}
#fvGate .fvBrand{font:600 12px system-ui;color:#d7bf98;letter-spacing:4px;padding-bottom:18px;border-bottom:1px solid #ffffff25}
#fvGate #fc31 h3{font-size:26px;margin:20px 0 10px}
#fvGate #fc31 p{color:#c7cbcc;line-height:1.55}
#fvGate #fc31 input{background:#191c1e;border-color:#515659}
#fvGate>button{display:block;color:#c7cbcc;background:none;border:none;min-height:44px;font:14px system-ui;margin:8px auto 0;cursor:pointer}
#formaProjectPanel .fa-home-tool .fa-home-tool-icon{background:none!important;border:none!important;box-shadow:none!important;filter:none!important;width:34px!important;height:34px!important;flex:0 0 34px!important;padding:0!important;color:inherit!important;opacity:.9}
#formaProjectPanel .fa-home-tool-icon::before,#formaProjectPanel .fa-home-tool-icon::after{display:none!important}
#formaProjectPanel .fa-home-tool-icon svg.fvLine{display:block!important;width:29px!important;height:29px!important;filter:none!important;fill:none!important;stroke:currentColor!important}
#formaProjectPanel .fa-home-tool.selected .fa-home-tool-icon{color:#bd9969!important}
@media(max-width:600px){
#formaProjectPanel .fa-home-tool-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
#formaProjectPanel .fa-home-tool:not([hidden]){display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;padding:12px!important;gap:7px!important;height:auto!important;min-height:138px!important}
#formaProjectPanel .fa-home-tool-body{width:100%!important;text-align:left!important}
#formaProjectPanel .fa-home-tool-body strong{font-size:14px!important;white-space:normal!important;line-height:1.2!important}
#formaProjectPanel .fa-home-tool-body small{font-size:12px!important;line-height:1.35!important}
}
@media(max-width:600px){
#formaProjectPanel .fa-home-tool .fa-home-tool-icon{align-self:flex-start!important;margin:0!important;justify-content:flex-start!important}
#formaProjectPanel .fa-home-tool .fa-home-tool-status{font-size:10px!important;letter-spacing:.03em!important;line-height:1.4!important}
}
''')

check(root,NEW)
if '--check' in sys.argv:print('R36.14.31 совместима');sys.exit(0)
if not BACK.exists():
 BACK.mkdir(parents=True,mode=0o700)
 for n in OLD:
  if OLD[n]:shutil.copy2(ROOT/n,BACK/n)
check(BACK,OLD);check(ROOT,OLD)
backup()
require(digest(BACK/'service.py')==PREV)
try:
 switch(SERVICE.encode())
 publish(root,NEW)
except BaseException:
 switch((BACK/"service.py").read_bytes());publish(BACK,OLD)
 raise
print('FORMA R36.14.32 установлена. Резервная копия:',BACK)
