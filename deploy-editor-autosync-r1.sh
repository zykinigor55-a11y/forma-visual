#!/usr/bin/env bash
# FORMA: guarded sync of only the interior editor and PWA updater.
# Never replaces the whole web tree, executes fetched code or touches project storage.
set -Eeuo pipefail
umask 022
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STATE=/srv/forma-visual/editor-sync-state
mkdir -p "$STATE"
exec 9>"$STATE/lock"
flock -n 9 || { echo 'FORMA SYNC: another sync is active'; exit 0; }
cd "$SRC"
git fetch origin gh-pages
target=$(git rev-parse FETCH_HEAD)
STAGE=$(mktemp -d)
BACKUP=''
declare -a published=()
rollback(){
 local rc=$?
 if (( rc != 0 )) && [[ -n "$BACKUP" ]]; then
  for f in "${published[@]}"; do
   if cmp -s "$WEB/$f" "$STAGE/new/$f"; then
    cp -a "$BACKUP/$f" "$WEB/$f.rollback-$$"
    mv -f "$WEB/$f.rollback-$$" "$WEB/$f"
   fi
  done
  echo "FORMA SYNC FAILED; backup: $BACKUP"
 fi
 rm -rf "$STAGE"
}
trap rollback EXIT
mkdir "$STAGE/old" "$STAGE/new"
files=(forma-interior-lab.html forma-app-update-r368.js)
all=("${files[@]}" forma-preview.html forma-release.json)
for f in "${all[@]}"; do test -s "$WEB/$f"; cp -a "$WEB/$f" "$STAGE/old/$f"; done
changed=0
for f in "${files[@]}"; do
 if [[ -s "$STATE/$f.base" ]]; then read -r base < "$STATE/$f.base"
 elif [[ "$f" == forma-interior-lab.html ]]; then base=034e68a0754a342fce51b806f629dc777e436b23
 else base=cade8005ac93f4e047cddca72dcd40e1042243e8
 fi
 git merge-base --is-ancestor "$base" "$target" || { echo "History diverged for $f"; exit 1; }
 git show "$base:editor/$f" > "$STAGE/base"
 git show "$target:editor/$f" > "$STAGE/remote"
 if cmp -s "$STAGE/old/$f" "$STAGE/remote" || cmp -s "$STAGE/base" "$STAGE/remote"; then
  cp "$STAGE/old/$f" "$STAGE/new/$f"
 else
  if ! git merge-file -p -L MCHost -L Base -L GitHub "$STAGE/old/$f" "$STAGE/base" "$STAGE/remote" > "$STAGE/new/$f"; then
   echo "MERGE CONFLICT: $f; no server files changed"
   grep -n '^<<<<<<< ' "$STAGE/new/$f" | cut -c1-120 || true
   exit 1
  fi
 fi
 if ! cmp -s "$STAGE/old/$f" "$STAGE/new/$f"; then changed=1; fi
done
# Refuse to mark a successful baseline if the requested features are absent.
grep -q 'function cadFreeTail' "$STAGE/new/forma-interior-lab.html"
grep -q 'r77Delete' "$STAGE/new/forma-interior-lab.html"
grep -q 'function autoOnHome' "$STAGE/new/forma-app-update-r368.js"
if (( changed )); then
 export STAGE
 python3 - <<'PY'
import os,re,json,pathlib,subprocess
from html.parser import HTMLParser
p=pathlib.Path(os.environ['STAGE']); old=p/'old'; new=p/'new'
class Scripts(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=False); self.attrs=None; self.buf=[]; self.scripts=[]
    def handle_starttag(self,tag,attrs):
        if tag=='script': self.attrs=dict(attrs); self.buf=[]
    def handle_data(self,data):
        if self.attrs is not None: self.buf.append(data)
    def handle_endtag(self,tag):
        if tag=='script' and self.attrs is not None:
            self.scripts.append((self.attrs,''.join(self.buf))); self.attrs=None
html=new/'forma-interior-lab.html'
parser=Scripts();parser.feed(html.read_text())
for i,(a,body) in enumerate(parser.scripts):
    typ=a.get('type','')
    if 'src' in a or typ not in ('','module','text/javascript','application/javascript') or not body.strip(): continue
    f=p/('check-'+str(i)+('.mjs' if typ=='module' else '.js'))
    f.write_text(body);subprocess.run(['node','--check',str(f)],check=True)
subprocess.run(['node','--check',str(new/'forma-app-update-r368.js')],check=True)
data=json.loads((old/'forma-release.json').read_text())
s=(old/'forma-preview.html').read_text()
m=re.search(r'<meta name="forma-release" content="(R\d+(?:\.\d+)+)">',s)
assert m and m.group(1)==data['version'],'HTML/manifest version mismatch; no files changed'
v=data['version'][1:].split('.');v[-1]=str(int(v[-1])+1);v='R'+'.'.join(v)
s=s[:m.start(1)]+v+s[m.end(1):]
s,n=re.subn(r'(forma-app-update-r368\.js\?v=)[^"]+',lambda m:m.group(1)+v,s)
assert n==1,'updater URL missing or ambiguous'
s,n=re.subn(r'(forma-interior-lab\.html\?v=)[^"&]+',lambda m:m.group(1)+v,s)
assert n>=1,'interior URL missing'
(new/'forma-preview.html').write_text(s)
data['version']=v
(new/'forma-release.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Validated release:',v)
PY
 for f in "${all[@]}"; do cmp -s "$WEB/$f" "$STAGE/old/$f" || { echo "Concurrent server edit: $f"; exit 1; }; done
 BACKUP=/srv/forma-visual/backups/editor-sync-$(date +%Y%m%d-%H%M%S)-$$
 mkdir -p "$BACKUP"
 for f in "${all[@]}"; do cp -a "$STAGE/old/$f" "$BACKUP/$f"; done
 # The release manifest is published last, after all code.
 for f in "${all[@]}"; do
  if cmp -s "$STAGE/old/$f" "$STAGE/new/$f"; then continue; fi
  install -m 0644 "$STAGE/new/$f" "$WEB/$f.sync-$$"
  mv -f "$WEB/$f.sync-$$" "$WEB/$f"
  published+=("$f")
 done
 for f in "${all[@]}"; do
  curl -fsS --compressed --max-time 30 "$PUBLIC/$f?_update=$(date +%s)-$$" -o "$STAGE/http"
  cmp -s "$WEB/$f" "$STAGE/http" || { echo "HTTP mismatch: $f"; exit 1; }
 done
 echo "FORMA EDITOR SYNC OK. Backup: $BACKUP"
 # Deployment verified; no rollback if subsequent timer installation fails.
 BACKUP=''
else
 echo 'FORMA EDITOR SYNC: already current'
fi
for f in "${files[@]}"; do printf '%s\n' "$target" > "$STATE/$f.base.new"; mv "$STATE/$f.base.new" "$STATE/$f.base"; done
if [[ "${1:-}" == --install ]]; then
 install -m 0755 "$0" /usr/local/sbin/forma-editor-sync
 cat > /etc/systemd/system/forma-editor-sync.service <<'UNIT'
[Unit]
Description=FORMA guarded interior editor release sync
[Service]
Type=oneshot
ExecStart=/usr/local/sbin/forma-editor-sync
UNIT
 cat > /etc/systemd/system/forma-editor-sync.timer <<'UNIT'
[Unit]
Description=Check FORMA interior editor releases
[Timer]
OnBootSec=60s
OnUnitActiveSec=2min
Unit=forma-editor-sync.service
[Install]
WantedBy=timers.target
UNIT
 systemctl daemon-reload
 systemctl enable --now forma-editor-sync.timer
 systemctl is-active forma-editor-sync.timer
 echo 'FORMA AUTO SYNC ENABLED (interior editor and updater only)'
fi
