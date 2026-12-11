#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
F=forma-house9950-review-r38.html
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/house-dio-hall-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$BACKUP/$F"
export WEB F STAGE
python3 - <<'PY'
import os,pathlib,re,subprocess
from html.parser import HTMLParser
w=pathlib.Path(os.environ['WEB']);p=pathlib.Path(os.environ['STAGE']);f=os.environ['F']
s=(w/f).read_text()
assert 'FORMA_DIO_SKETCH_R3' in s,'R38.46 sketch not found'
assert 'internal(a,6.09,5.10,-Math.PI/2,4.375' in s,'Hall partition coordinates changed'
if 'FORMA_DIO_HALL_PIN_R1' not in s:
 def once(a,b):
  global s
  assert s.count(a)==1,'Unexpected live source: '+a[:120]
  s=s.replace(a,b,1)
 once('d.walls.push({o,center,nx,nz});houseDioVisible(d,o,true);',"""// FORMA_DIO_HALL_PIN_R1: preserve the left hall return seen in the presentation view.
  // Existing measured partition: x=6.09, z=5.10, length=4.375, thickness=.12.
  const fixedHall=Math.abs(w.x-6.09)<.005&&Math.abs(w.z-5.10)<.005&&Math.abs(w.len-4.375)<.005&&Math.abs(w.d-.12)<.005;
  d.walls.push({o,center,nx,nz,fixedHall});houseDioVisible(d,o,true);""")
 once('const show=(camera.position.x-w.center.x)*w.nx+(camera.position.z-w.center.z)*w.nz<-.08;', 'const show=w.fixedHall||(camera.position.x-w.center.x)*w.nx+(camera.position.z-w.center.z)*w.nz<-.08;')
 s=s.replace('R38.46','R38.47')
class Parser(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=False);self.a=None;self.buf=[];self.scripts=[]
 def handle_starttag(self,tag,attrs):
  if tag=='script':self.a=dict(attrs);self.buf=[]
 def handle_data(self,data):
  if self.a is not None:self.buf.append(data)
 def handle_endtag(self,tag):
  if tag=='script' and self.a is not None:self.scripts.append((self.a,''.join(self.buf)));self.a=None
parser=Parser();parser.feed(s)
for i,(a,body) in enumerate(parser.scripts):
 if 'src' in a or a.get('type','') not in ('','module','text/javascript','application/javascript') or not body.strip():continue
 q=p/('check-'+str(i)+('.mjs' if a.get('type')=='module' else '.js'));q.write_text(body);subprocess.run(['node','--check',str(q)],check=True)
(p/f).write_text(s)
PY
cmp -s "$BACKUP/$F" "$WEB/$F" || { echo 'Concurrent edit, no publication';exit 1; }
install -m 0644 "$STAGE/$F" "$WEB/$F.new"
mv -f "$WEB/$F.new" "$WEB/$F"
if ! curl -fsS --compressed --max-time 30 "$PUB/$F?v=3847-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$F";then
 install -m 0644 "$BACKUP/$F" "$WEB/$F"
 echo 'HTTP mismatch; rolled back';exit 2
fi
echo 'R38.47 MCHOST OK — hall partition pinned; browser check required'
echo "Backup: $BACKUP"
