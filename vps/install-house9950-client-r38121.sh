#!/usr/bin/env bash
set -euo pipefail
MAIN=/var/www/html/forma-visual/editor/forma-house9950-bedroom-r3883.html
test -f "$MAIN"
python3 - "$MAIN" <<'PY'
import os,sys,pathlib,shutil,tempfile,datetime
p=pathlib.Path(sys.argv[1])
s=p.read_text(encoding='utf-8')
pairs=[
("KG.MAT.houseSoftOlive=['Мягкая олива · матовая эмаль','#777b60','matte'];","KG.MAT.houseSoftOlive=['Светлая олива · матовая эмаль','#a0aa8e','matte'];"),
("m.finish=marker;m.facadeTech=overFridge?'original':'enamel';","m.finish=overFridge?marker:'houseSoftOlive';m.facadeTech=overFridge?'original':'enamel';"),
("const clientSage=new T.MeshPhysicalMaterial({color:0xa0aa8e,roughness:.65,clearcoat:.06,clearcoatRoughness:.65});clientSage.name='Кухня · светлый шалфей · матовая эмаль';","const clientSage=new T.MeshPhysicalMaterial({color:0xd9d0c3,roughness:.65,clearcoat:.06,clearcoatRoughness:.65});clientSage.name='Кухня · светлый кашемир · матовая эмаль';")]
if all(s.count(b)==1 for a,b in pairs):
    print("R38.121 kitchen already installed")
    sys.exit(0)
if any(s.count(a)!=1 for a,b in pairs):
    sys.exit("CONFLICT: expected R38.120 kitchen not found. No changes.")
for a,b in pairs: s=s.replace(a,b,1)
# Only change the visible version label if it is present.
s=s.replace('Дом 9,95 · R38.119','Дом 9,95 · R38.121',1).replace('Дом 9,95 · R38.120','Дом 9,95 · R38.121',1)
backup=pathlib.Path('/srv/forma-visual/backups')/('house9950-r38121-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
backup.mkdir(parents=True)
shutil.copy2(p,backup/p.name)
fd,tmp=tempfile.mkstemp(prefix='.r38121-',dir=p.parent)
try:
    with os.fdopen(fd,'w',encoding='utf-8') as f: f.write(s)
    os.chmod(tmp,p.stat().st_mode & 0o777)
    os.replace(tmp,p)
finally:
    if os.path.exists(tmp): os.unlink(tmp)
print('FORMA 9950 R38.121 OK')
print('Backup:',backup)
PY
