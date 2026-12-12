#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
PUBLIC=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
REV=01031602168ec99e829438ff917f742e868e83b0
RAW=https://raw.githubusercontent.com/zykinigor55-a11y/forma-visual/$REV/editor
HOUSE=forma-house9950-review-r38.html
MOD=forma-house-detail-refine-r53.js
WORK=$(mktemp -d)
BACKUP=''
CHANGED=0
cleanup(){
 rc=$?
 if (( rc != 0 && CHANGED == 1 )); then
  if cmp -s "$WEB/$HOUSE" "$WORK/new.html"; then install -m 0644 "$BACKUP/$HOUSE" "$WEB/$HOUSE.rollback-$$"; mv -f "$WEB/$HOUSE.rollback-$$" "$WEB/$HOUSE"; fi
  echo "Ошибка — восстановлена прежняя страница. $BACKUP" >&2
 fi
 rm -rf "$WORK"
}
trap cleanup EXIT
mkdir -p /srv/forma-visual/backups
exec 9>/srv/forma-visual/backups/walk-all.lock
flock -x 9
test -s "$WEB/$HOUSE"
cp -a "$WEB/$HOUSE" "$WORK/old.html"
curl -fsSL --max-time 40 "$RAW/$MOD" -o "$WORK/$MOD"
curl -fsSL --max-time 40 "$RAW/patch-house-detail-r53.py" -o "$WORK/patch.py"
node --input-type=module --check < "$WORK/$MOD"
if grep -Fq "$MOD" "$WORK/old.html"; then
 cp "$WORK/old.html" "$WORK/new.html"
else
 python3 "$WORK/patch.py" "$WORK/old.html" "$WORK/new.html"
fi
python3 - "$WORK/new.html" "$WORK" <<'PY'
import pathlib,subprocess,sys
from html.parser import HTMLParser
class P(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=False);self.a=None;self.buf=[];self.scripts=[]
 def handle_starttag(self,t,a):
  if t=='script':self.a=dict(a);self.buf=[]
 def handle_data(self,d):
  if self.a is not None:self.buf.append(d)
 def handle_endtag(self,t):
  if t=='script' and self.a is not None:self.scripts.append((self.a,''.join(self.buf)));self.a=None
p=P();p.feed(pathlib.Path(sys.argv[1]).read_text())
for i,(a,s) in enumerate(p.scripts):
 if 'src' in a or a.get('type','') not in ('','module','text/javascript','application/javascript') or not s.strip():continue
 t=pathlib.Path(sys.argv[2])/(str(i)+('.mjs' if a.get('type')=='module' else '.js'));t.write_text(s);subprocess.run(['node','--check',str(t)],check=True)
print('JS syntax OK')
PY
cmp -s "$WEB/$HOUSE" "$WORK/old.html" || { echo 'Concurrent edit detected: no files changed'; exit 2; }
BACKUP=$(mktemp -d /srv/forma-visual/backups/house-detail-r53-XXXXXXXX)
cp -a "$WORK/old.html" "$BACKUP/$HOUSE"
if [[ -f "$WEB/$MOD" ]] && ! cmp -s "$WEB/$MOD" "$WORK/$MOD"; then echo 'Detail module already exists with different content; no files changed'; exit 2; fi
install -m 0644 "$WORK/$MOD" "$WEB/$MOD.new-$$"; mv -f "$WEB/$MOD.new-$$" "$WEB/$MOD"
install -m 0644 "$WORK/new.html" "$WEB/$HOUSE.new-$$"; mv -f "$WEB/$HOUSE.new-$$" "$WEB/$HOUSE"; CHANGED=1
for f in "$MOD" "$HOUSE"; do
 curl -fsS --compressed --max-time 30 "$PUBLIC/$f?detailr53=$(date +%s)-$$" -o "$WORK/http"
 cmp -s "$WEB/$f" "$WORK/http" || { echo "HTTP mismatch: $f"; exit 3; }
done
CHANGED=0
echo "HOUSE DETAIL R53 OK — $BACKUP"
echo "$PUBLIC/$HOUSE?v=detailr53"
