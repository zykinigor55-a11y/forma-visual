#!/usr/bin/env python3
# FORMA VISUAL, MCHost image-project workflow. Studio pilot with isolated systemd service.
import sys, pathlib, os, shutil, tempfile, fcntl, hashlib
from pathlib import Path
ROOT=Path('/var/www/html/forma-visual/editor')
BACK=Path('/srv/forma-visual/backups/desk-before-r31')
OLD={'forma-cloud-r31.js': None, 'forma-cloud-r31.css': None, 'forma-review-r31.html': None, 'forma-desk-r28.js': '02f913820b8cb3e80da6b1f3d7236b37cf3d0b84dfe401e06a2d83277ecbd0bf', 'forma-preview.html': 'ad100df18564f988a068af4b13adcd7f8be08f89ae27c7ebc125d23827f2a9f0', 'forma-release.json': 'a98432cd8d380ea00fb15aaf73459fe5211fbf0add657599a5da90df2b6a1b54'}
NEW={'forma-cloud-r31.js': '35a39209e281caef7ea14069a0fb734ff34b9a132293e21639e3f06b6fe9060b', 'forma-cloud-r31.css': '3de9569f2ce8861cdcdf5113ad3fc39ef4e0e9fcf01050241451511415cdce81', 'forma-review-r31.html': '31626ba5459f848a3753364773847c65cbafb33fa03b2417982b2c2ce0d0b182', 'forma-desk-r28.js': '999e1abef6ffa3accc8090209f5e0fe7a967dcd915dc09d1ef89d4f993ac11b9', 'forma-preview.html': '92ee35b0f39663d689addf107a08a8ad1ba19dad76774a1767d5bab2f1b8f4df', 'forma-release.json': '0346a6b0069cf84428e032052d86f5480c8a42a230e8f30457b59d362279328b'}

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
SERVICE='import os,sys,time,json,re,secrets,sqlite3,hashlib,hmac,base64,contextlib\nfrom http.cookies import SimpleCookie\nfrom wsgiref.simple_server import make_server,WSGIRequestHandler\nfrom pathlib import Path\nDB=os.getenv(\'FORMA_DB\',\'/var/lib/forma31/studio.db\')\nDAY=86400\nMB=1048576\ndef now():return int(time.time())\ndef token():return secrets.token_urlsafe(32)\ndef digest(s):return hashlib.sha256(s.encode()).hexdigest()\ndef password(p,s):return hashlib.pbkdf2_hmac(\'sha256\',p.encode(),s,600000)\ndef connect():\n d=sqlite3.connect(DB,timeout=10)\n d.row_factory=sqlite3.Row\n d.execute(\'pragma foreign_keys=on\')\n return d\ndef init():\n with contextlib.closing(connect()) as d:\n  d.executescript("""\n  create table if not exists invites(k primary key,expires);\n  create table if not exists users(id integer primary key,name text unique,salt,secret,until);\n  create table if not exists sessions(k primary key,u references users,expires);\n  create table if not exists ledger(ref primary key,u references users,t,amount,reason);\n  create table if not exists files(id integer primary key autoincrement,u references users,t,name,body blob);\n  create table if not exists reviews(id integer primary key autoincrement,u references users,k unique,expires,name,img,approved);\n  create table if not exists notes(r references reviews on delete cascade,t,x,y,msg);\n  create table if not exists attempts(ip,t);\n  """)\ndef need(ok,msg=\'Проверьте данные\',code=400):\n if not ok:raise ValueError(code,msg)\ndef action(d,e,b,headers):\n q=d.execute\n one=lambda *a:q(*a).fetchone()\n rows=lambda *a:[dict(x) for x in q(*a)]\n path=e[\'PATH_INFO\'].split(\'/\')[-1]\n t=now()\n ck=SimpleCookie(e.get(\'HTTP_COOKIE\',\'\'))\n sid=digest(ck[\'__Host-forma31\'].value if \'__Host-forma31\' in ck else \'\')\n def cookie(v,age):\n  headers.append((\'Set-Cookie\',\'__Host-forma31=\'+v+\'; Path=/; Max-Age=\'+str(age)+\'; Secure; HttpOnly; SameSite=Strict\'))\n if path in (\'login\',\'join\'):\n  ip=e.get(\'HTTP_X_REAL_IP\',e[\'REMOTE_ADDR\'])\n  q(\'delete from attempts where t<?\',(t-300,))\n  need(one(\'select count(*) from attempts where ip=?\',(ip,))[0]<10,\'Повторите через 5 минут\',429)\n  q(\'insert into attempts values(?,?)\',(ip,t));d.commit()\n  name=b[\'name\'].lower().strip();p=b[\'password\']\n  need(re.fullmatch(\'[a-z0-9._-]{3,48}\',name) and 12<=len(p)<=128,\'Логин от 3 до 48 знаков и пароль от 12 до 128 знаков\')\n  if path==\'join\':\n   need(q(\'delete from invites where k=? and expires>?\',(digest(b[\'code\'].strip()),t)).rowcount,\'Приглашение недействительно\')\n   salt=os.urandom(16)\n   need(q(\'insert or ignore into users values(null,?,?,?,?)\',(name,salt,password(p,salt),t+7*DAY)).rowcount,\'Логин занят\')\n  user=one(\'select * from users where name=?\',(name,))\n  actual=password(p,user[\'salt\'] if user else bytes(16))\n  need(user and hmac.compare_digest(actual,user[\'secret\']),\'Проверьте логин и пароль\',401)\n  v=token()\n  q(\'delete from sessions where expires<=? or k=?\',(t,sid))\n  q(\'insert into sessions values(?,?,?)\',(digest(v),user[\'id\'],t+DAY))\n  cookie(v,DAY);return {}\n if path in (\'view\',\'note\',\'approve\'):\n  r=one(\'select * from reviews where k=? and expires>?\',(digest(b[\'key\']),t))\n  need(r,\'Ссылка закрыта или устарела\',404)\n  i=r[\'id\']\n  if path!=\'view\':\n   need(not r[\'approved\'],\'Кадр уже согласован\')\n   if path==\'approve\':q(\'update reviews set approved=? where id=?\',(t,i))\n   else:\n    x,y,msg=b[\'x\'],b[\'y\'],b[\'msg\'].strip()\n    need(0<=x<=1 and 0<=y<=1 and 0<len(msg)<=500 and one(\'select count(*) from notes where r=?\',(i,))[0]<100,\'Проверьте отметку или лимит в 100 комментариев\')\n    q(\'insert into notes values(?,?,?,?,?)\',(i,t,x,y,msg))\n   return {}\n  return dict(name=r[\'name\'],img=r[\'img\'],approved=r[\'approved\'],notes=rows(\'select x,y,msg,t from notes where r=? order by rowid\',(i,)))\n u=one(\'select users.* from sessions join users on users.id=sessions.u where k=? and expires>?\',(sid,t))\n if path==\'me\' and not u:return {}\n need(u,\'Войдите заново\',401)\n if path!=\'me\':need(b.get(\'account\')==u[\'name\'],\'Сменился аккаунт. Обновите кабинет.\',409)\n a=(u[\'id\'],)\n if path==\'logout\':\n  q(\'delete from sessions where k=?\',(sid,));cookie(\'\',0);return {}\n if path==\'me\':\n  return dict(name=u[\'name\'],until=u[\'until\'],active=u[\'until\']>t,balance=one(\'select coalesce(sum(amount),0) from ledger where u=?\',a)[0],\n   history=rows(\'select t,amount,reason from ledger where u=? order by rowid desc limit 30\',a),\n   files=rows(\'select id,t,name,length(body) size from files where u=? order by id desc\',a),\n   reviews=rows(\'select id,name,expires,approved from reviews where u=? order by id desc\',a))\n if path in (\'get\',\'remove\',\'revoke\',\'feedback\'):\n  args=(b[\'id\'],*a)\n  if path==\'get\':\n   f=one(\'select body from files where id=? and u=?\',args);need(f,\'Копия не найдена\',404)\n   return json.loads(f[0])\n  if path==\'feedback\':\n   r=one(\'select img from reviews where id=? and u=?\',args);need(r,\'Кадр удалён\',404)\n   return dict(img=r[0],notes=rows(\'select x,y,msg,t from notes where r=? order by rowid\',(b[\'id\'],)))\n  need(q(\'delete from \'+(\'files\' if path==\'remove\' else \'reviews\')+\' where id=? and u=?\',args).rowcount,\'Уже удалено\',404)\n  return {}\n need(u[\'until\']>t,\'Продлите доступ у владельца студии\',403)\n if path==\'save\':\n  data=b[\'data\'];need(data[\'format\']==\'FORMA-IMAGE\' and data[\'version\']==1)\n  body=json.dumps(data,ensure_ascii=False,separators=(\',\',\':\'),allow_nan=False).encode()\n  size,count=one(\'select coalesce(sum(length(body)),0),count(*) from files where u=?\',a)\n  need(size+len(body)<=256*MB and count<50,\'Лимит облака 256 МБ или 50 копий. Удалите старую копию.\')\n  q(\'insert into files values(null,?,?,?,?)\',(*a,t,str(data[\'project\'][\'name\'])[:80],body));return {}\n if path==\'share\':\n  img=b[\'img\'];need(len(img)<=12*MB and re.fullmatch(\'data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*\',img),\'Нужен кадр до 9 МБ\')\n  need(one(\'select count(*) from reviews where u=?\',a)[0]<12,\'Удалите одну из 12 ссылок\')\n  key=token()\n  q(\'insert into reviews values(null,?,?,?,?,?,0)\',(*a,digest(key),t+7*DAY,str(b[\'name\'])[:80],img))\n  return dict(key=key)\n raise ValueError(404,\'Не найдено\')\ndef app(e,start):\n h=[(\'Content-Type\',\'application/json; charset=utf-8\'),(\'Cache-Control\',\'no-store\'),(\'X-Content-Type-Options\',\'nosniff\')]\n code=200\n try:\n  need(e[\'REQUEST_METHOD\']==\'POST\' and e.get(\'HTTP_X_FORMA\')==\'31\' and e.get(\'HTTP_ORIGIN\')==os.getenv(\'FORMA_ORIGIN\',\'https://abstract-soothing-wheat.mchost.tools\'),\'Запрос отклонён\',403)\n  n=int(e.get(\'CONTENT_LENGTH\') or 0)\n  need(0<n<=64*MB,\'Лимит одной копии 64 МБ\',413)\n  b=json.loads(e[\'wsgi.input\'].read(n))\n  with contextlib.closing(connect()) as d,d:\n   out=json.dumps(action(d,e,b,h),ensure_ascii=False,allow_nan=False).encode()\n except Exception as x:\n  code,msg=x.args if type(x)==ValueError and len(x.args)==2 and type(x.args[0])==int else (400,\'Ошибка запроса или хранилища\')\n  out=json.dumps(dict(error=msg)).encode()\n start(str(code)+(\' OK\' if code==200 else \' Error\'),h)\n return [out]\ndef admin(args):\n with contextlib.closing(connect()) as d,d:\n  q=d.execute;t=now()\n  if args==[\'invite\']:\n   v=token();q(\'insert into invites values(?,?)\',(digest(v),t+7*DAY));print(v)\n  elif args==[\'report\']:\n   for row in q(\'select name,datetime(until,"unixepoch"),coalesce(sum(amount),0),coalesce(sum(case when amount>0 then amount end),0) from users left join ledger on users.id=u group by users.id\'):print(*row)\n  elif len(args)==3 and args[0]==\'paid\':\n   _,name,ref=args\n   need(re.fullmatch(\'[a-zA-Z0-9_-]{4,80}\',ref))\n   d.execute(\'begin immediate\')\n   i=q(\'select id from users where name=?\',(name,)).fetchone()[0]\n   q(\'insert into ledger values(?,?,?,?,?)\',(ref,i,t,7000,\'Оплата подтверждена\'))\n   q(\'insert into ledger values(?,?,?,?,?)\',(\'plan:\'+ref,i,t,-7000,\'Студия · 30 дней\'))\n   q(\'update users set until=max(until,?)+? where id=?\',(t,30*DAY,i))\n  else:sys.exit(\'invite | report | paid LOGIN UNIQUE_PAYMENT_ID\')\nif __name__==\'__main__\':\n os.umask(0o077);init()\n if sys.argv[1:]==[\'serve\']:\n  class Quiet(WSGIRequestHandler):\n   def log_message(self,*a):pass\n  make_server(\'127.0.0.1\',18731,app,handler_class=Quiet).serve_forever()\n else:admin(sys.argv[1:])\n'
import re,subprocess as sp,time,socket,json,urllib.request
APP=Path('/opt/forma31/service.py')
UNIT=Path('/etc/systemd/system/forma31.service')
HOST='abstract-soothing-wheat.mchost.tools'
def call(*args):
 return sp.check_output(args,text=True)
def require(cond,msg):
 if not cond:sys.exit(msg)
def atomic(path,data):
 with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
  f.write(data);tmp=Path(f.name)
 if path.exists():
  shutil.copystat(path,tmp);os.chown(tmp,path.stat().st_uid,path.stat().st_gid)
 else:os.chmod(tmp,0o644)
 os.replace(tmp,path)
def locate(paths):
 matches=[]
 for path in set(paths):
  if not path.is_file():continue
  raw=path.read_text()
  for m in re.finditer(r'(?m)^\s*server\s*\{',raw):
   start=m.end();depth=1
   for k in re.finditer(r'#[^\n]*|"[^"]*"|\x27[^\x27]*\x27|[{}]',raw[start:]):
    if k[0]=='{':depth+=1
    elif k[0]=='}':depth-=1
    if not depth:break
   if depth:continue
   block=re.sub(r'#[^\n]*','',raw[start:start+k.start()])
   if not re.search(r'\blisten\s+[^;]*\b443\b',block):continue
   named=any(HOST in names.split() for names in re.findall(r'\bserver_name\s+([^;]+);',block))
   api=bool(re.search(r'\blocation\s+(?:[=^~]+\s+)?/api(?:/|\s)',block))
   if named or api:matches.append((named,path,raw,start))
 if any(m[0] for m in matches):matches=[m for m in matches if m[0]]
 require(len(matches)==1,'Не удалось однозначно определить HTTPS-блок nginx. Изменений нет.')
 _,path,raw,start=matches[0]
 require('/forma31/' not in raw,'Маршрут уже есть')
 return path,raw,raw[:start]+"""
    location ^~ /forma31/ {
        client_max_body_size 64m;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header Host $host;
        proxy_request_buffering on;
        proxy_pass http://127.0.0.1:18731;
    }
"""+raw[start:]
unit="""[Unit]
Description=FORMA Studio pilot
After=network.target
[Service]
DynamicUser=yes
StateDirectory=forma31
StateDirectoryMode=0700
UMask=0077
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ExecStart=/usr/bin/python3 -I /opt/forma31/service.py serve
Restart=on-failure
[Install]
WantedBy=multi-user.target
"""
def undo():
 config=Path((BACK/'path').read_text())
 require(config.read_bytes()==(BACK/'patched').read_bytes(),'Конфигурация nginx изменилась')
 atomic(config,(BACK/'original').read_bytes())
 call('nginx','-t');call('systemctl','reload','nginx')
 call('systemctl','disable','--now',UNIT.name)
 UNIT.unlink();APP.unlink();APP.parent.rmdir()
 call('systemctl','daemon-reload')
def probe():
 result=call('curl','-fsS','--max-time','12','--noproxy','*','--resolve',HOST+':443:127.0.0.1','-H','X-Forma: 31','-H','Origin: https://'+HOST,'-d','{}','https://'+HOST+'/forma31/me')
 require(result=='{}','Маршрут облака не отвечает')
def install():
 BACK.mkdir(parents=True,mode=0o700,exist_ok=True)
 for name,value in [('path',str(config)),('original',original),('patched',patched)]:
  (BACK/name).write_text(value)
 APP.parent.mkdir(mode=0o755)
 APP.parent.chmod(0o755)
 atomic(APP,SERVICE.encode());atomic(UNIT,unit.encode())
 try:
  call('systemctl','daemon-reload')
  call('systemctl','enable','--now',UNIT.name)
  atomic(config,patched.encode())
  call('nginx','-t');call('systemctl','reload','nginx')
  for i in range(10):
   time.sleep(.6)
   try:probe();break
   except sp.CalledProcessError:
    if i==9:raise
 except BaseException:
  atomic(config,original.encode())
  sp.run(['systemctl','reload','nginx'])
  sp.run(['systemctl','disable','--now',UNIT.name])
  UNIT.unlink();APP.unlink();APP.parent.rmdir();call('systemctl','daemon-reload')
  raise
def owner(*args):
 call('systemctl','is-active','--quiet',UNIT.name)
 require(APP.read_text()==SERVICE and Path('/var/lib/forma31/studio.db').is_file(),'Проверьте версию службы')
 os.execv('/usr/bin/python3',['python3','-I',str(APP),*args])
require(os.getuid()==0,'Нужен root')
if sys.argv[1:2] in [['invite'],['report'],['paid']]:owner(*sys.argv[1:])
if sys.argv[1:] not in [['--apply'],['--check'],['--rollback']]:sys.exit('--check | --apply | --rollback')
lock=os.open(ROOT,os.O_RDONLY)
fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
if '--rollback' in sys.argv:
 check(ROOT,NEW);check(BACK,OLD);undo();publish(BACK,OLD);sys.exit(0)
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
change('forma-desk-r28.js','window.formaDesk={saved','window.formaDesk={pack:()=>{idle();return pack()},restore,saved')
change(h,'forma-desk-r28.js?v=30','forma-desk-r28.js?v=31')
change(h,'<div id="cabinetAccount" class="cabinet-view">','<div id="cabinetAccount" class="cabinet-view"><section id="fc31"></section>')
change(h,'</head>','<link rel="stylesheet" href="forma-cloud-r31.css">\n<script defer src="forma-cloud-r31.js"></script>\n</head>')
for n in [h,'forma-release.json']:change(n,'R36.14.30','R36.14.31')
(root/'forma-cloud-r31.js').write_text(r'''(()=>{
'use strict';
const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(cls)a.className=cls;return a};
const root=document.querySelector('#fc31'),body=el('div'),alert=el('p'),guest=root.dataset.client;
alert.setAttribute('role','status');root.append(body,alert);
const date=t=>new Date(t*1000).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});
async function api(path,data={}){
 const r=await fetch('/forma31/'+path,{method:'POST',headers:{'X-Forma':'31','Content-Type':'application/json'},body:JSON.stringify({...data,account}),cache:'no-store'});
 if(r.status===413)throw Error('Размер копии превышает 64 МБ');
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Облако недоступно. Попробуйте позже.');
 const v=await r.json();if(!r.ok)throw Error(v.error||'Ошибка сервера');return v;
}
let account,busy=false;
async function run(fn){
 if(busy)return;
 busy=true;alert.textContent='Подождите…';body.inert=true;
 try{await fn();alert.textContent=''}catch(e){alert.textContent=e.message;alert.scrollIntoView({block:'nearest'})}
 finally{busy=false;body.inert=false}
}
function btn(label,fn,primary){
 const a=el('button',label,primary?'main':'');a.type='button';a.onclick=()=>run(fn);return a;
}
function row(...items){const a=el('div',null,'line');a.append(...items);return a}
function title(x){return el('h3',x)}
function field(label,name,type='text'){
 const l=el('label',label),a=el('input');a.required=true;a.name=name;a.type=type;l.append(a);return l;
}
function auth(join=false){
 const f=el('form'),login=field('Логин · латинские буквы и цифры','name'),pass=field('Пароль · от 12 символов','password','password');
 login.lastChild.autocomplete='username';pass.lastChild.autocomplete=join?'new-password':'current-password';
 f.append(login,pass);if(join)f.append(field('Код приглашения','code'));
 const submit=el('button',join?'Создать аккаунт':'Войти','main');
 f.append(row(submit,btn(join?'Уже есть аккаунт':'По приглашению',()=>auth(!join))));
 f.onsubmit=e=>{e.preventDefault();run(async()=>{await api(join?'join':'login',Object.fromEntries(new FormData(f)));await load()})};
 body.replaceChildren(title('Облако студии'),el('p','7 дней для знакомства, затем 7 000 ₽ за 30 дней. Оплату подтверждает владелец. Генерации учитываются отдельно.'),f);
}
function board(data,editable=false){
 const wrap=el('div',null,'frame'),img=el('img'),list=el('ol');
 img.alt='Кадр на согласовании';img.src=data.img;wrap.append(img);
 function pin(x,y,n){const p=el('b',n);p.style.left=x*100+'%';p.style.top=y*100+'%';wrap.append(p);return p}
 data.notes.forEach(({x,y,msg},i)=>{pin(x,y,i+1);list.append(el('li',msg))});
 body.append(wrap,list);
 if(!editable)return;
 let pos,marker;
 const comment=el('textarea');comment.maxLength=500;comment.placeholder='Что нужно изменить?';comment.setAttribute('aria-label','Правка');
 img.style.cursor='crosshair';
 img.onclick=e=>{const r=img.getBoundingClientRect();pos={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};marker?.remove();marker=pin(pos.x,pos.y,'+');comment.focus()};
 body.append(comment,row(btn('Добавить правку',async()=>{
  if(!pos||!comment.value.trim())throw Error('Отметьте точку на кадре и напишите правку');
  await api('note',{key,...pos,msg:comment.value});await view()
 }),btn('Согласовать кадр',async()=>{
  if(confirm('Согласовать окончательно? Добавить правки после этого будет нельзя.')){await api('approve',{key});await view()}
 },true)));
}
const key=location.hash.slice(1);
async function view(){
 const v=await api('view',{key});
 body.replaceChildren(title(v.name),el('p',v.approved?'Согласовано · '+date(v.approved):'Нажмите на деталь кадра и опишите правку. Все, у кого есть ссылка, могут оставить комментарий или согласовать кадр.'));
 board(v,!v.approved);
}
async function load(url){
 const s=await api('me');account=s.name;if(!s.name)return auth();
 const history=el('details');history.append(el('summary','Баланс '+s.balance+' ₽ · История операций'));
 for(const h of s.history)history.append(el('p',date(h.t)+' · '+h.reason+' · '+h.amount+' ₽'));
 if(!s.history.length)history.append(el('p','Операций пока нет'));
 body.replaceChildren(row(title(s.name),btn('Обновить',()=>load()),btn('Выйти',async()=>{await api('logout');auth()})),
 el('p','Студия · 7 000 ₽ за 30 дней · '+(s.active?'Доступ до ':'Доступ завершён ')+date(s.until)+'. Продление через владельца. Генерации отдельно.'),history);
 if(url){
  const link=el('input');link.readOnly=true;link.value=url;link.setAttribute('aria-label','Ссылка для клиента');
  body.append(el('p','Сохраните ссылку сейчас. Повторно она не показывается.'),link,btn('Скопировать ссылку',async()=>{link.select();await navigator.clipboard.writeText(url);toast('Ссылка скопирована')},true));
 }
 body.append(title('Проекты в облаке'),el('p',(s.files.reduce((v,f)=>v+f.size,0)/1048576).toFixed(1)+' из 256 МБ · До 64 МБ на копию. При выходе локальные проекты и галерея остаются на устройстве.'));
 if(s.active)body.append(btn('Сохранить текущий проект',async()=>{
  if(project.demo)throw Error('Откройте свой проект с изображением');
  if(confirm('Загрузить в облако проект «'+project.name+'» с исходником, материалами и кадрами?')){
   await api('save',{data:await window.formaDesk.pack()});await load()
  }
 },true));
 for(const f of s.files)body.append(row(el('span',f.name+' · '+date(f.t)),btn('Открыть копию',async()=>{
  if(!confirm('Открыть отдельную копию на этом устройстве?'))return;
  const data=await api('get',{id:f.id});await window.formaDesk.restore(data);window.FORMA_CABINET.close()
 }),btn('Удалить',async()=>{if(confirm('Удалить облачную копию «'+f.name+'»?')){await api('remove',{id:f.id});await load()}})));
 body.append(title('Согласование'),el('p','По ссылке можно смотреть и согласовывать один кадр в течение 7 дней. Любой получатель сможет переслать ссылку.'));
 if(s.active)body.append(btn('Создать ссылку на выбранный рендер',async()=>{
  const id=project.activeRender,name=project.name;
  if(project.demo||!id)throw Error('Выберите готовый рендер в своём проекте');
  const img=await getMedia(mediaKey('render_'+id,project.id));
  if(!img)throw Error('Кадр не найден');
  const preview=el('img');preview.src=img;preview.alt=name;
  body.replaceChildren(title(name),preview,row(btn('Назад',()=>load()),btn('Поделиться этим кадром',async()=>{
   const r=await api('share',{name,img});await load(new URL('forma-review-r31.html#'+r.key,location.href).href)
  },true)))
 }));
 for(const r of s.reviews)body.append(row(el('span',r.name+' · '+(r.approved?'Согласовано '+date(r.approved):r.expires<Date.now()/1000?'Срок истёк':'До '+date(r.expires))),
 btn('Правки',async()=>{const v=await api('feedback',{id:r.id});body.replaceChildren(btn('← Назад',()=>load()),title(r.name));board(v);if(!v.notes.length)body.append(el('p','Правок пока нет'))}),
 btn('Отозвать',async()=>{if(confirm('Удалить ссылку вместе с кадром и комментариями?')){await api('revoke',{id:r.id});await load()}})));
}
if(guest)run(view);
else{
 const shortcut=btn('Облако и согласование',()=>{});shortcut.id='fcLaunch';shortcut.onclick=()=>{if(window.FORMA_STUDIO?.close()!==false)window.FORMA_CABINET.open('account')};document.querySelector('#fdTools .fdGrid')?.append(shortcut);
 const cover=document.querySelector('#cabinetCover');
 const refresh=()=>{if(!cover.hidden)run(()=>load())};
 new MutationObserver(refresh).observe(cover,{attributes:true,attributeFilter:['hidden']});
 document.querySelector('#cabinetRefresh').addEventListener('click',refresh);refresh();
}
})();
''')
(root/'forma-cloud-r31.css').write_text(r'''#fc31{color:inherit;font:15px/1.45 system-ui;overflow-wrap:anywhere;min-width:0}
#fc31 *{box-sizing:border-box}
#fc31 h3{font:600 21px/1.2 system-ui;margin:16px 0 8px;letter-spacing:-.5px}
#fc31 p{margin:8px 0 14px;font-size:14px}
#fc31 label,#fc31 summary{display:block;font-size:14px;margin:12px 0}
#fc31 summary{cursor:pointer;text-decoration:underline;text-underline-offset:4px}
#fc31 input,#fc31 textarea{display:block;width:100%;margin-top:5px;border:1px solid #93988f;background:transparent;color:inherit;padding:12px;border-radius:10px;font:16px system-ui}
#fc31 button{cursor:pointer;min-height:44px;background:transparent;color:inherit;border:1px solid #92968f;border-radius:10px;padding:10px 14px;font:600 14px system-ui}
#fc31 button.main{background:#234e40;color:white;border-color:#234e40}
#fc31 button:hover{box-shadow:inset 0 0 0 1px currentColor}
#fc31 .line{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;border-bottom:1px solid #8885}
#fc31 .line>span,#fc31 .line>h3{margin:0;flex:1 1 155px}
#fc31 img{width:100%;display:block;border-radius:10px}
#fc31 .frame{position:relative;margin:18px 0}
#fc31 .frame b{position:absolute;transform:translate(-50%,-50%);border-radius:50%;background:#ffcf77;color:#1b231f;box-shadow:0 0 0 2px #252722;min-width:24px;line-height:24px;text-align:center;pointer-events:none}
#fc31 [role=status]:not(:empty){background:#ffeacb;color:#613900;padding:12px;border-radius:8px}
#fc31[data-client]{max-width:980px;margin:auto;padding:2vw;color:#24382e}
#fc31[data-client] small{letter-spacing:3px;font-weight:650}
#cabinetAccount>.cabinet-stats,#cabinetAccount>.cabinet-disclaimer,#cabinetAccount>.cabinet-actions a,#cabinetContacts>.cabinet-disclaimer{display:none!important}
#fc31 .line>h3{flex-basis:80px}
#fc31 .line>span{flex-basis:100%}
#fc31 .line button{flex:auto}
#fc31 .line:has(h3) button{flex:none;padding-inline:10px}
#fc31:not([data-client]) button.main{background:#ccb08a;color:#202427;border-color:#ab9171}
#fc31 .frame{margin-inline:12px}
#fdTools #fcLaunch{grid-column:1/-1}
''')
(root/'forma-review-r31.html').write_text(r'''<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex"><title>Согласование · FORMA</title><link rel="stylesheet" href="forma-cloud-r31.css"><main id="fc31" data-client="1"><small>FORMA / СОГЛАСОВАНИЕ</small></main><script src="forma-cloud-r31.js"></script></html>
''')

check(root,NEW)
require(not APP.parent.exists() and not UNIT.exists(),'Служба уже установлена')
call('systemctl','is-active','--quiet','nginx')
call('/usr/bin/python3','-I','-c','import sqlite3,wsgiref.simple_server,hashlib;assert hasattr(hashlib,"pbkdf2_hmac")')
with socket.socket() as sock:sock.bind(('127.0.0.1',18731))
config,original,patched=locate([Path(p).resolve() for p in re.findall(r'^# configuration file (.+):$',call('nginx','-T'),re.M)])
if '--check' in sys.argv:print('R36.14.30 совместима');sys.exit(0)
if not BACK.exists():
 BACK.mkdir(parents=True,mode=0o700)
 for n in OLD:
  if OLD[n]:shutil.copy2(ROOT/n,BACK/n)
check(BACK,OLD);check(ROOT,OLD)
install()
try:publish(root,NEW)
except BaseException:
 publish(BACK,OLD);undo()
 raise
print('FORMA R36.14.31 установлена. Резервная копия:',BACK)
