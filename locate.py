import pathlib,re,sys
# nginx -T lists the actual loaded files. Parse tokens, not regexes over nested blocks.
active=pathlib.Path(sys.argv[1]).read_text()
paths=re.findall(r'^# configuration file (.+):\s*$',active,re.M)
pattern=re.compile(r'\#[^\n]*|"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'|[{};]|[^\s{};#]+')
host='abstract-soothing-wheat.mchost.tools'; found=[]; visited=set()
for file in paths:
 p=pathlib.Path(file).resolve()
 if p in visited:continue
 visited.add(p)
 if not p.is_file():continue
 text=p.read_text();tokens=[m for m in pattern.finditer(text) if not m.group().startswith('#')]
 for n,t in enumerate(tokens[:-1]):
  if t.group()!='server' or tokens[n+1].group()!='{':continue
  lvl=1; k=n+2; directives=[]; line=[]
  while k<len(tokens) and lvl:
   v=tokens[k].group()
   if v=='{':
    if lvl==1 and line:directives.append(line);line=[]
    lvl+=1
   elif v=='}':
    lvl-=1
    if lvl==1:line=[]
   elif lvl==1:
    if v==';':directives.append(line);line=[]
    else:line.append(v.strip('"\''))
   k+=1
  if lvl:continue
  names=[x for d in directives if d and d[0]=='server_name' for x in d[1:]]
  roots=[d[1].rstrip('/') for d in directives if len(d)>1 and d[0]=='root']
  locations=[x for d in directives if d and d[0]=='location' for x in d[1:]]
  if host not in names and '/var/www/html' not in roots:continue
  if any(re.match(r'^/vr(?:/|$)',x) for x in locations):
   print('В настройках nginx уже есть отдельный маршрут /vr. Нужна проверка; конфигурация не изменена.');sys.exit(1)
  if any(d and d[0]=='return' for d in directives):continue
  priority=2 if host in names else 1
  found.append((priority,str(p),tokens[k-1].start()))
if not found:
 print('Не найден активный server nginx с нужным доменом или root /var/www/html. Конфигурация не изменена.');sys.exit(1)
best=[r for r in found if r[0]==max(f[0] for f in found)]
if len(best)!=1:
 print('Несколько подходящих server nginx. Не меняю настройки без уточнения.');sys.exit(1)
_,p,offset=best[0]
pathlib.Path(sys.argv[2]).write_text(f'{p}\n{offset}\n')
