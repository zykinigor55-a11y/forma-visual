#!/usr/bin/env bash
set -euo pipefail
MAIN=/var/www/html/forma-visual/editor/forma-house9950-bedroom-r3883.html
test -f "$MAIN"
python3 - "$MAIN" <<'PY'
import os,sys,pathlib,shutil,tempfile,datetime,json,re
p=pathlib.Path(sys.argv[1])
s=p.read_text(encoding='utf-8')
pairs=json.loads("[[\"if(m.type==='vitrine'){m.frameFinish='sinkBronze';m.glassFinish='vitrineClear';\",\"if(m.type==='vitrine'){m.finish='houseSoftOlive';m.frameFinish='sinkBronze';m.glassFinish='vitrineClear';\"],[\"const columnIds=new Set(S.modules.filter(m=>m.type==='stack'||m.type==='tall'||(m.type==='upper'\",\"const columnIds=new Set(S.modules.filter(m=>m.type==='stack'||m.type==='tall'||m.type==='vitrine'||(m.type==='upper'\"]]")
if all(s.count(b)==1 for a,b in pairs):
    print("R38.123 vitrine already installed")
    sys.exit(0)
if any(s.count(a)!=1 for a,b in pairs):
    sys.exit("CONFLICT: expected R38.122 kitchen not found. No changes.")
for a,b in pairs: s=s.replace(a,b,1)
s=re.sub(r'(Дом 9,95 · R38\.)(119|120|121|122)\b',r'\g<1>123',s,count=1)
backup=pathlib.Path('/srv/forma-visual/backups')/('house9950-r38123-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
backup.mkdir(parents=True)
shutil.copy2(p,backup/p.name)
fd,tmp=tempfile.mkstemp(prefix='.r38123-',dir=p.parent)
try:
    with os.fdopen(fd,'w',encoding='utf-8') as f: f.write(s)
    os.chmod(tmp,p.stat().st_mode & 0o777)
    os.replace(tmp,p)
finally:
    if os.path.exists(tmp): os.unlink(tmp)
print('FORMA 9950 R38.123 OK')
print('Backup:',backup)
PY
