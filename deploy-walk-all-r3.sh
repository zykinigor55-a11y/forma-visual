#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
REV=b16e0b449bc1d5e57d7c686ac262caf494edefb9
WORK=$(mktemp -d)
BACKUP=''
declare -a published=()
cleanup(){
 rc=$?
 if (( rc != 0 )) && [[ -n "$BACKUP" ]]; then
   for f in "${published[@]}"; do
     if cmp -s "$WEB/$f" "$WORK/new/$f"; then
       install -m 0644 "$BACKUP/$f" "$WEB/$f.rollback-$$"
       mv -f "$WEB/$f.rollback-$$" "$WEB/$f"
     fi
   done
   echo "Ошибка — опубликованные файлы возвращены к резервной версии: $BACKUP" >&2
 fi
 rm -rf "$WORK"
}
trap cleanup EXIT
command -v node >/dev/null
mkdir -p "$WORK/old" "$WORK/new" /srv/forma-visual/backups
exec 9>/srv/forma-visual/backups/walk-all.lock
flock -x 9
if ! git -C "$SRC" cat-file -e "$REV^{commit}" 2>/dev/null; then git -C "$SRC" fetch --no-tags --depth=1 origin "$REV"; fi
git -C "$SRC" show "$REV:editor/patch-walk-photo-test-r1.cjs" > "$WORK/lab.cjs"
git -C "$SRC" show "$REV:editor/patch-house-walk-photo-r3.cjs" > "$WORK/house.cjs"
HOUSE=forma-house9950-review-r38.html
RENDER=$(python3 - "$WEB/$HOUSE" <<'PYMODULE'
import pathlib,re,sys
s=pathlib.Path(sys.argv[1]).read_text()
m=re.findall(r"""import\(\s*['"]\./(forma-house9950-render[-\w.]+\.js)(?:\?[^'"]*)?['"]\s*\)""",s)
assert len(m)==1, 'Active house render import not unique'
print(m[0])
PYMODULE
)
[[ "$RENDER" =~ ^forma-house9950-render[-a-zA-Z0-9._]+\.js$ ]]
echo "Active MCHost render: $RENDER"
files=(forma-interior-lab.html "$HOUSE" "$RENDER")
for f in "${files[@]}"; do test -s "$WEB/$f"; cp -a "$WEB/$f" "$WORK/old/$f"; done
if grep -q 'walk-photo-test-css' "$WORK/old/${files[0]}"; then cp "$WORK/old/${files[0]}" "$WORK/new/${files[0]}"; else node "$WORK/lab.cjs" "$WORK/old/${files[0]}" "$WORK/new/${files[0]}"; fi
if grep -q 'houseWalkOpenPhoto' "$WORK/old/${files[1]}"; then cp "$WORK/old/${files[1]}" "$WORK/new/${files[1]}"; else node "$WORK/house.cjs" house "$WORK/old/${files[1]}" "$WORK/new/${files[1]}"; fi
if grep -q 'captureWalkPhoto' "$WORK/old/${files[2]}"; then cp "$WORK/old/${files[2]}" "$WORK/new/${files[2]}"; else node "$WORK/house.cjs" render "$WORK/old/${files[2]}" "$WORK/new/${files[2]}"; fi
export WORK RENDER
python3 - <<'PY'
import os,pathlib,subprocess
from html.parser import HTMLParser
p=pathlib.Path(os.environ['WORK']); new=p/'new'
class Parser(HTMLParser):
 def __init__(self): super().__init__(convert_charrefs=False); self.a=None;self.buf=[];self.scripts=[]
 def handle_starttag(self,tag,attrs):
  if tag=='script': self.a=dict(attrs);self.buf=[]
 def handle_data(self,data):
  if self.a is not None:self.buf.append(data)
 def handle_endtag(self,tag):
  if tag=='script' and self.a is not None:self.scripts.append((self.a,''.join(self.buf)));self.a=None
for f in new.glob('*.html'):
 parser=Parser();parser.feed(f.read_text())
 for i,(a,body) in enumerate(parser.scripts):
  if 'src' in a or a.get('type','') not in ('','module','text/javascript','application/javascript') or not body.strip():continue
  t=p/(f.stem+'-'+str(i)+('.mjs' if a.get('type')=='module' else '.js'));t.write_text(body);subprocess.run(['node','--check',str(t)],check=True)
subprocess.run(['node','--input-type=module','--check'],input=(new/os.environ['RENDER']).read_bytes(),check=True)
print('JS syntax OK')
PY
for f in "${files[@]}"; do cmp -s "$WEB/$f" "$WORK/old/$f" || { echo "Concurrent change: $f; no files changed" >&2; exit 2; }; done
BACKUP=$(mktemp -d /srv/forma-visual/backups/walk-all-XXXXXXXX)
for f in "${files[@]}"; do cp -a "$WORK/old/$f" "$BACKUP/$f"; done
# Module first, then HTML pages. Existing API routing and stored projects remain unchanged.
for f in "${files[2]}" "${files[1]}" "${files[0]}"; do
 if cmp -s "$WORK/old/$f" "$WORK/new/$f"; then continue; fi
 install -m 0644 "$WORK/new/$f" "$WEB/$f.new-$$"
 mv -f "$WEB/$f.new-$$" "$WEB/$f"
 published+=("$f")
done
for f in "${files[@]}"; do
 curl -fsS --compressed --max-time 30 "$PUBLIC/$f?walkall=$(date +%s)-$$" -o "$WORK/http"
 cmp -s "$WEB/$f" "$WORK/http" || { echo "HTTP mismatch: $f" >&2; exit 3; }
done
echo "WALK ALL R3 OK — $BACKUP"
echo "$PUBLIC/forma-interior-lab.html?v=walkall3"
echo "$PUBLIC/forma-house9950-review-r38.html?v=walkall3"
BACKUP=''
