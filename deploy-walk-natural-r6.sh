#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
SRC=/srv/forma-visual/source
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
REV=b139ebb12b5d15a1f5c6898350ec2338cd446e6d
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
git -C "$SRC" show "$REV:editor/patch-walk-frame-r5.cjs" > "$WORK/patch.cjs"
node --check "$WORK/patch.cjs"
git -C "$SRC" show "$REV:editor/patch-walk-natural-r6.cjs" > "$WORK/natural.cjs"
node --check "$WORK/natural.cjs"
mkdir -p "$WORK/r5"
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
grep -q 'walk-photo-test-css' "$WORK/old/${files[0]}" || { echo 'WALK UI R4 missing in lab'; exit 2; }
grep -q 'houseWalkOpenPhoto' "$WORK/old/${files[1]}" || { echo 'WALK UI R4 missing in house'; exit 2; }
kinds=(lab house render)
markers=(walkViewToggleR5 houseWalkLockedFrame walkPreviewUpdate)
natural=(walkPhotoModeRow walk-natural-r6 "Солнечный день.")
for i in 0 1 2; do
 f="${files[i]}"
 if grep -q "${markers[i]}" "$WORK/old/$f"; then cp "$WORK/old/$f" "$WORK/r5/$f"; else node "$WORK/patch.cjs" "${kinds[i]}" "$WORK/old/$f" "$WORK/r5/$f"; fi
 if [[ "$i" == 0 ]] && grep -q 'id="walkPhotoModeRow" hidden>Освещение' "$WORK/r5/$f"; then
   cp "$WORK/r5/$f" "$WORK/new/$f"
 elif [[ "$i" == 1 ]] && grep -q 'walk-natural-r6' "$WORK/r5/$f"; then
   cp "$WORK/r5/$f" "$WORK/new/$f"
 elif [[ "$i" == 2 ]] && grep -Fq "['overcast','Пасмурно']" "$WORK/r5/$f"; then
   cp "$WORK/r5/$f" "$WORK/new/$f"
 else
   node "$WORK/natural.cjs" "${kinds[i]}" "$WORK/r5/$f" "$WORK/new/$f"
 fi
done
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
BACKUP=$(mktemp -d /srv/forma-visual/backups/walk-natural-r6-XXXXXXXX)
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
echo "WALK NATURAL R6 OK — $BACKUP"
echo "$PUBLIC/forma-interior-lab.html?v=walknatural6"
echo "$PUBLIC/forma-house9950-review-r38.html?v=walknatural6"
BACKUP=''
