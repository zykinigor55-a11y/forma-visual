#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
REV=${1:?pass pinned release commit}
BASE=d0637191fd222e60927b1d3fc0c83fa2541d7d87
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
HTML=forma-house9950-bedroom-r3883.html
test -d "$SRC/.git"; test -s "$WEB/$HTML"
grep -q 'R38.115' "$WEB/$HTML" || { echo 'Expected R38.115; nothing changed.'; exit 1; }
STAGE=$(mktemp -d)
BACKUP=/srv/forma-visual/backups/house9950-r38116-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$HTML" "$BACKUP/$HTML"
modules=(forma-curtains-house9950-r38116.js forma-house9950-decor-r38116.js)
for f in "${modules[@]}"; do if [[ -f "$WEB/$f" ]]; then cp -a "$WEB/$f" "$BACKUP/$f"; fi; done
armed=0
cleanup(){ rc=$?; if (( rc != 0 && armed == 1 )); then install -m 0644 "$BACKUP/$HTML" "$WEB/$HTML"; for f in "${modules[@]}"; do if [[ -f "$BACKUP/$f" ]]; then install -m 0644 "$BACKUP/$f" "$WEB/$f"; else rm -f "$WEB/$f"; fi; done; echo "Rollback: $BACKUP"; fi; rm -rf "$STAGE"; }
trap cleanup EXIT
git -C "$SRC" fetch origin gh-pages
for f in "${modules[@]}"; do git -C "$SRC" show "$REV:editor/$f" > "$STAGE/$f"; node --input-type=module --check < "$STAGE/$f"; done
test -s "$WEB/assets/curtain006-light.glb" || { echo 'Missing original curtain GLB'; exit 1; }
test -s "$WEB/wood-collection/oak06/oak_01_albedo.webp" || { echo "Missing existing oak06 texture"; exit 1; }
git -C "$SRC" show "$BASE:editor/$HTML" > "$STAGE/base.html"
git -C "$SRC" show "$REV:editor/$HTML" > "$STAGE/new.html"
git merge-file -p "$WEB/$HTML" "$STAGE/base.html" "$STAGE/new.html" > "$STAGE/merged.html" || { echo 'Local HTML conflict; no files installed.'; exit 2; }
if [[ -s "$WEB/vendor/three-0.169.0/build/three.module.js" && -d "$WEB/vendor/three-0.169.0/examples/jsm" ]]; then sed -i 's|https://cdn.jsdelivr.net/npm/three@0.169.0/|./vendor/three-0.169.0/|g' "$STAGE/merged.html"; fi
grep -q 'R38.116' "$STAGE/merged.html"
grep -q 'buildEntry9950' "$STAGE/merged.html"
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
armed=1
for f in "${modules[@]}"; do install -m 0644 "$STAGE/$f" "$WEB/$f"; done
install -m 0644 "$STAGE/merged.html" "$WEB/.$HTML.r38116-$$"
mv -f "$WEB/.$HTML.r38116-$$" "$WEB/$HTML"
curl -fsSL --compressed --retry 1 --max-time 45 "$PUBLIC/$HTML?verify=$(date +%s)" -o "$STAGE/http"
cmp "$STAGE/http" "$WEB/$HTML"
for f in "${modules[@]}"; do curl -fsSL --compressed --retry 1 --max-time 45 "$PUBLIC/$f?verify=$(date +%s)" -o "$STAGE/http"; cmp "$STAGE/http" "$WEB/$f"; done
armed=0
echo "R38.116 HTTP OK; WebGL verification pending."
echo "Backup: $BACKUP"
echo "$PUBLIC/$HTML?v=38116&shot=H115"
