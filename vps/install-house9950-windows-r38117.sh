#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
HTML=forma-house9950-bedroom-r3883.html
BASE=a338313c70e7823f3d91185324cdb67726f1f857
REV=fbfbd2c37a2f79f6a6d2b71e0f8b39724ee6844d
test -d "$SRC/.git"; test -s "$WEB/$HTML"
if grep -q 'R38.117</span>' "$WEB/$HTML" && grep -q 'win.userData.houseBronzeHandles=installHouseWindowHandlesR3(win);' "$WEB/$HTML"; then echo 'R38.117 already installed'; exit 0; fi
grep -q 'R38.116</span>' "$WEB/$HTML" || { echo 'Expected R38.116; no changes made.'; exit 1; }
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
git -C "$SRC" fetch origin gh-pages
git -C "$SRC" show "$BASE" > "$STAGE/base.html"
git -C "$SRC" show "$REV:editor/$HTML" > "$STAGE/new.html"
git merge-file -p "$WEB/$HTML" "$STAGE/base.html" "$STAGE/new.html" > "$STAGE/merged.html" || { echo 'Local changes conflict; no changes made.'; exit 2; }
grep -q 'R38.117</span>' "$STAGE/merged.html"
grep -q 'win.userData.houseBronzeHandles=installHouseWindowHandlesR3(win);' "$STAGE/merged.html"
python3 - "$STAGE/merged.html" "$STAGE" <<'PY'
from html.parser import HTMLParser
import sys,pathlib,subprocess
class P(HTMLParser):
 def __init__(self): super().__init__(convert_charrefs=False); self.a=None; self.buf=[]; self.scripts=[]
 def handle_starttag(self,t,a):
  if t=='script': self.a=dict(a); self.buf=[]
 def handle_data(self,d):
  if self.a is not None: self.buf.append(d)
 def handle_endtag(self,t):
  if t=='script' and self.a is not None: self.scripts.append((self.a,''.join(self.buf))); self.a=None
p=P();p.feed(pathlib.Path(sys.argv[1]).read_text())
for i,(a,s) in enumerate(p.scripts):
 if 'src' in a or a.get('type','') not in ('','module','text/javascript','application/javascript') or not s.strip(): continue
 f=pathlib.Path(sys.argv[2],f'check-{i}.mjs' if a.get('type')=='module' else f'check-{i}.js');f.write_text(s);subprocess.run(['node','--check',str(f)],check=True)
PY
BACKUP=/srv/forma-visual/backups/house9950-r38117-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$HTML" "$BACKUP/$HTML"
install -m 0644 "$STAGE/merged.html" "$WEB/.$HTML.r38117-$$"
mv -f "$WEB/.$HTML.r38117-$$" "$WEB/$HTML"
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
echo "Installed R38.117; backup: $BACKUP"
echo "$PUBLIC/$HTML?v=38117"
if curl -fsSL --compressed --max-time 25 "$PUBLIC/$HTML?verify=$(date +%s)" -o "$STAGE/http" && cmp -s "$STAGE/http" "$WEB/$HTML"; then
 echo 'HTTP content verified; WebGL visual verification pending.'
else
 echo 'HTTP verification failed; local file installed. Check hosting and cache.'
fi
