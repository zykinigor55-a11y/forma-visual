#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
SRC=/srv/forma-visual/source
REV=2ce0412f9695121b912a063450c3ca8e732dc12d
HTML=forma-house9950-review-r38.html
JS=forma-house9950-render-r38-23.js
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/house-dio-fix-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$HTML" "$WEB/$JS" "$BACKUP/"
OLD=''
for d in $(ls -dt /tmp/forma-backup-* 2>/dev/null || true); do
  if [[ -s "$d/$HTML" && -s "$d/$JS" && -s "$d/$HTML.new" ]] && grep -q 'R38.44' "$d/$HTML" && grep -q 'R38.45' "$d/$HTML.new"; then OLD="$d"; break; fi
done
if [[ -z "$OLD" ]]; then echo 'Не найдена резервная копия R38.44. Файлы не изменены.'; exit 1; fi
cd "$SRC"
git fetch --depth=4 origin "$REV"
git show "$REV^:editor/$HTML" > "$STAGE/base.html"
git show "$REV:editor/$HTML" > "$STAGE/new.html"
git show "$REV^^:editor/$JS" > "$STAGE/base.js"
git show "$REV:editor/$JS" > "$STAGE/new.js"
cp "$OLD/$HTML" "$STAGE/old.html"
cp "$OLD/$JS" "$STAGE/old.js"
export STAGE WEB HTML JS
python3 - <<'PY'
import os,pathlib,re
p=pathlib.Path(os.environ['STAGE'])
# Separate import map from the large first HTML line to avoid false merge conflicts.
for name in ['base.html','new.html','old.html']:
 f=p/name
 s=f.read_text()
 s=re.sub(r'(<script\s+type=["\x27]importmap["\x27][^>]*>[\s\S]*?</script>)',r'\n\1\n',s,count=1)
 f.write_text(s)
PY
for ext in html js; do
 if ! git merge-file -p "$STAGE/old.$ext" "$STAGE/base.$ext" "$STAGE/new.$ext" > "$STAGE/merged.$ext"; then
   echo "Конфликт $ext: оставлена рабочая резервная версия, диорама не установлена."
   install -m 0644 "$OLD/$HTML" "$WEB/$HTML"
   install -m 0644 "$OLD/$JS" "$WEB/$JS"
   exit 2
 fi
done
# Serve the exact pinned Three.js release from the same origin when the old map still uses CDN.
if grep -q 'https://cdn.jsdelivr.net/npm/three@0.169.0/' "$STAGE/merged.html"; then
 VENDOR="$WEB/vendor/three-0.169.0"
 if [[ ! -s "$VENDOR/build/three.module.js" || ! -s "$VENDOR/examples/jsm/loaders/GLTFLoader.js" ]]; then
   curl -fsSL --retry 2 --connect-timeout 15 --max-time 180 https://registry.npmjs.org/three/-/three-0.169.0.tgz -o "$STAGE/three.tgz"
   tar -xzf "$STAGE/three.tgz" -C "$STAGE"
   test -s "$STAGE/package/build/three.module.js"
   mkdir -p "$VENDOR/examples"
   cp -a "$STAGE/package/build" "$VENDOR/"
   cp -a "$STAGE/package/examples/jsm" "$VENDOR/examples/"
   cp -a "$STAGE/package/LICENSE" "$VENDOR/"
   chmod -R a+rX "$VENDOR"
 fi
 sed -i 's|https://cdn.jsdelivr.net/npm/three@0.169.0/|./vendor/three-0.169.0/|g' "$STAGE/merged.html"
fi
python3 - <<'PY'
import os,pathlib,re,json,subprocess
from html.parser import HTMLParser
from urllib.parse import urlparse
p=pathlib.Path(os.environ['STAGE']); web=pathlib.Path(os.environ['WEB'])
s=(p/'merged.html').read_text()
assert 'houseDioToggle' in s and 'getDiorama' in s
assert 'getDiorama' in (p/'merged.js').read_text()
s=s.replace('R38.45','R38.45.1').replace('3845-diorama','38451-diorama')
(p/'merged.html').write_text(s)
class Parser(HTMLParser):
 def __init__(self): super().__init__(convert_charrefs=False); self.a=None;self.buf=[];self.scripts=[]
 def handle_starttag(self,tag,attrs):
  if tag=='script': self.a=dict(attrs);self.buf=[]
 def handle_data(self,data):
  if self.a is not None:self.buf.append(data)
 def handle_endtag(self,tag):
  if tag=='script' and self.a is not None:self.scripts.append((self.a,''.join(self.buf)));self.a=None
parser=Parser();parser.feed(s)
def check_local(u):
 path=urlparse(u).path
 if u.startswith('./'): target=web/path[2:]
 elif u.startswith('/forma-visual/editor/'): target=web/path.removeprefix('/forma-visual/editor/')
 elif u.startswith('../'): target=web/path
 else: return
 assert target.exists(),f'Отсутствует модуль: {target}'
for i,(a,body) in enumerate(parser.scripts):
 if 'src' in a:check_local(a['src']);continue
 if a.get('type')=='importmap':
  m=json.loads(body)['imports']
  print('Three.js:',m.get('three'))
  for u in m.values():check_local(u)
  continue
 if a.get('type','') not in ('','module','text/javascript','application/javascript') or not body.strip():continue
 f=p/('check-'+str(i)+('.mjs' if a.get('type')=='module' else '.js'));f.write_text(body);subprocess.run(['node','--check',str(f)],check=True)
 if a.get('type')=='module':
  for u in re.findall(r'(?:\bfrom\s*|\bimport\s*)["\x27](\./[^"\x27]+)["\x27]',body):check_local(u)
subprocess.run(['node','--input-type=module','--check'],input=(p/'merged.js').read_bytes(),check=True)
PY
install -m 0644 "$STAGE/merged.js" "$WEB/$JS.dio-new"
install -m 0644 "$STAGE/merged.html" "$WEB/$HTML.dio-new"
mv -f "$WEB/$JS.dio-new" "$WEB/$JS"
mv -f "$WEB/$HTML.dio-new" "$WEB/$HTML"
if ! curl -fsS --compressed --max-time 30 "$PUBLIC/$HTML?verify=$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$HTML"; then
 echo "HTTP проверка не прошла; файлы возвращены к R38.44."
 install -m 0644 "$OLD/$HTML" "$WEB/$HTML"
 install -m 0644 "$OLD/$JS" "$WEB/$JS"
 exit 3
fi
echo 'R38.45.1 MCHOST OK — HTML проверен по HTTP; проверка WebGL в браузере ещё нужна.'
echo "Backup: $BACKUP"
