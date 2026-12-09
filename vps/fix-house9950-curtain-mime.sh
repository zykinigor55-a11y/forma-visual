#!/usr/bin/env bash
set -Eeuo pipefail
export LC_ALL=C
root=$(readlink -f /var/www/html/forma-visual)
[[ "$root" == /srv/forma-visual/releases/* && -d "$root/editor" ]] || { echo "Active root not verified"; exit 1; }
python3 - "$root" <<'PY'
import sys,pathlib,shutil,datetime,os,urllib.request,subprocess
root=pathlib.Path(sys.argv[1]); ed=root/'editor'
fabric=ed/'forma-curtain006-fabrics.mjs'; alias=ed/'forma-curtain006-fabrics.js'
curtain=ed/'forma-house-curtains006-r38-22.js'; html=ed/'forma-house9950-review-r38.html'
original=curtain.read_text(); page=html.read_text()
a="./forma-curtain006-fabrics.mjs?v=9"; b="./forma-curtain006-fabrics.js?v=9-mime"
x="./forma-house-curtains006-r38-22.js'"; y="./forma-house-curtains006-r38-22.js?v=3832-mime'"
if not (a in original or b in original) or not (x in page or y in page): raise SystemExit("Unexpected import; no changes")
data=fabric.read_bytes()
if alias.exists() and alias.read_bytes()!=data: raise SystemExit("Existing alias differs; no changes")
updated=original.replace(a,b)
subprocess.run(['node','--input-type=module','--check'],input=data,check=True)
subprocess.run(['node','--input-type=module','--check'],input=updated.encode(),check=True)
backup=root.parent.parent/'backups'/('curtain-mime-'+datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d-%H%M%S'))
backup.mkdir(parents=True,exist_ok=True)
for p in (curtain,html): shutil.copy2(p,backup/p.name)
def save(p,content):
 t=p.with_name(p.name+'.mime-new');t.write_bytes(content);os.chmod(t,0o644);os.replace(t,p)
save(alias,data)
url='https://abstract-soothing-wheat.mchost.tools/forma-visual/editor/'+alias.name+'?verify=3832-mime'
with urllib.request.urlopen(url,timeout=30) as r:
 if r.headers.get_content_type() not in ('application/javascript','text/javascript','application/ecmascript','text/ecmascript') or r.read()!=data: raise SystemExit('Alias MIME check failed; imports unchanged')
save(curtain,updated.encode());save(html,page.replace(x,y).encode())
print('CURTAIN MODULE MIME OK; original fabric preserved; backup:',backup)
PY
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
curl -fsSL --max-time 60 https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/1f0ce9ac5b701a1b8c865cacbe9273a81bad9966/vps/fix-house9950-local-three.sh -o "$tmp"
bash "$tmp"
