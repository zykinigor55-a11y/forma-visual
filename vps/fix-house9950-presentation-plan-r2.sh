#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
SRC=/srv/forma-visual/source
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
F=forma-house9950-review-r38.html
B=forma-house9950-presentation-board-r2.js
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/house-board-r3849-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$BACKUP/"
if test -f "$WEB/$B";then cp -a "$WEB/$B" "$BACKUP/";fi
cd "$SRC"
git show 6c3309b4d59271fb86becd92a25f8f5015e71965:editor/"$B" > "$STAGE/$B"
export WEB STAGE F B
python3 - <<'PY'
import os,pathlib,re,subprocess
from html.parser import HTMLParser
w=pathlib.Path(os.environ['WEB']);p=pathlib.Path(os.environ['STAGE']);f=os.environ['F'];b=os.environ['B']
s=(w/f).read_text()
assert 'FORMA_BOARD_R1' in s,'Install R38.48 first'
def once(a,b):
 global s
 assert s.count(a)==1,'Unexpected live source: '+a[:120]
 s=s.replace(a,b,1)
if 'FORMA_BOARD_R2' not in s:
 once('g.userData.dioWall={x,z,ang,len,d};','g.userData.dioWall={x,z,ang,len,d,openings:os.map(o=>({x:o.x,w:o.w,h:o.h,s:o.s,kind:o.kind}))};')
 once('getLighting:()=>r38Rig?.root,','getLighting:()=>r38Rig?.root,getRects:()=>houseDioRects,')
 once('forma-house9950-presentation-board-r1.js?v=3848','forma-house9950-presentation-board-r2.js?v=3849')
 s=s.replace('FORMA_BOARD_R1','FORMA_BOARD_R2').replace('R38.48','R38.49')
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
subprocess.run(['node','--input-type=module','--check'],input=(p/b).read_bytes(),check=True)
(p/f).write_text(s)
PY
cmp -s "$BACKUP/$F" "$WEB/$F" || { echo 'Concurrent edit, no publication';exit 1; }
for f in "$B" "$F";do install -m 0644 "$STAGE/$f" "$WEB/$f.new";mv -f "$WEB/$f.new" "$WEB/$f";done
for f in "$B" "$F";do
 if ! curl -fsS --compressed --max-time 30 "$PUB/$f?v=3849-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$f";then
  install -m 0644 "$BACKUP/$F" "$WEB/$F"
  if test -f "$BACKUP/$B";then install -m 0644 "$BACKUP/$B" "$WEB/$B";else rm -f "$WEB/$B";fi
  echo "HTTP mismatch: $f; rolled back";exit 2
 fi
done
echo 'R38.49 MCHOST OK — plan alignment and wall caps; browser check required'
echo "Backup: $BACKUP"
