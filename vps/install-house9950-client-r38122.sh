#!/usr/bin/env bash
set -euo pipefail
MAIN=/var/www/html/forma-visual/editor/forma-house9950-bedroom-r3883.html
test -f "$MAIN"
python3 - "$MAIN" <<'PY'
import os,sys,pathlib,shutil,tempfile,datetime,json,re
p=pathlib.Path(sys.argv[1])
s=p.read_text(encoding='utf-8')
pairs=json.loads("[[\"m.finish=overFridge?marker:'houseSoftOlive';m.facadeTech=overFridge?'original':'enamel';\",\"m.finish=overFridge?'houseSoftOlive':marker;m.facadeTech=overFridge?'original':'enamel';\"],[\"if(m.type==='stack'||m.type==='tall')m.finish=marker;\",\"if(m.type==='stack'||m.type==='tall')m.finish='houseSoftOlive';\"],[\"const markerColor=new T.Color('#b17f52');const clientSage=\",\"const markerColor=new T.Color('#b17f52');const columnIds=new Set(S.modules.filter(m=>m.type==='stack'||m.type==='tall'||(m.type==='upper'&&m.r===-90&&Math.abs(m.z-2685)<10)).map(m=>m.id));const columnOlive=new T.MeshPhysicalMaterial({color:0xa0aa8e,roughness:.65,clearcoat:.06,clearcoatRoughness:.65});columnOlive.name='Кухня · левая колонна · светлая олива';const clientSage=\"],[\"root.traverse(o=>{if(o.isMesh&&(o.material===kitchenOak||o.material?.color?.equals(markerColor))){\\n  o.material=clientSage;\",\"root.traverse(o=>{if(o.isMesh&&(o.material===kitchenOak||o.material?.color?.equals(markerColor)||o.material?.color?.equals(columnOlive.color))){\\n  let owner=o;while(owner&&owner!==root&&!owner.userData.moduleId)owner=owner.parent;\\n  o.material=columnIds.has(owner?.userData.moduleId)?columnOlive:clientSage;\"]]")
if all(s.count(b)==1 for a,b in pairs):
    print("R38.122 kitchen already installed")
    sys.exit(0)
if any(s.count(a)!=1 for a,b in pairs):
    sys.exit("CONFLICT: expected R38.121 kitchen not found. No changes.")
for a,b in pairs: s=s.replace(a,b,1)
s=re.sub(r'(Дом 9,95 · R38\.)(119|120|121)\b',r'\g<1>122',s,count=1)
backup=pathlib.Path('/srv/forma-visual/backups')/('house9950-r38122-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
backup.mkdir(parents=True)
shutil.copy2(p,backup/p.name)
fd,tmp=tempfile.mkstemp(prefix='.r38122-',dir=p.parent)
try:
    with os.fdopen(fd,'w',encoding='utf-8') as f: f.write(s)
    os.chmod(tmp,p.stat().st_mode & 0o777)
    os.replace(tmp,p)
finally:
    if os.path.exists(tmp): os.unlink(tmp)
print('FORMA 9950 R38.122 OK')
print('Backup:',backup)
PY
