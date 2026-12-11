#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
SRC=/srv/forma-visual/source
REV=2ce0412f9695121b912a063450c3ca8e732dc12d
F=forma-house9950-review-r38.html
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
BACKUP=/srv/forma-visual/backups/house-dio-local-$(date +%Y%m%d-%H%M%S)-$$
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$WEB/forma-house9950-render-r38-23.js" "$BACKUP/"
grep -q 'houseDioToggle' "$WEB/$F"
cd "$SRC"
git cat-file -e "$REV^{commit}" || git fetch origin "$REV"
VENDOR="$WEB/vendor/three-0.169.0"
if [[ ! -s "$VENDOR/build/three.module.js" || ! -s "$VENDOR/examples/jsm/loaders/GLTFLoader.js" ]]; then
 echo 'Installing pinned Three.js 0.169.0 locally'
 curl -fsSL --retry 2 --connect-timeout 15 --max-time 180 https://registry.npmjs.org/three/-/three-0.169.0.tgz -o "$STAGE/three.tgz"
 tar -xzf "$STAGE/three.tgz" -C "$STAGE"
 python3 -c 'import json,sys; assert json.load(open(sys.argv[1]))["version"]=="0.169.0"' "$STAGE/package/package.json"
 mkdir -p "$VENDOR/examples"
 cp -a "$STAGE/package/build" "$VENDOR/"
 cp -a "$STAGE/package/examples/jsm" "$VENDOR/examples/"
 cp -a "$STAGE/package/LICENSE" "$VENDOR/"
 chmod -R a+rX "$VENDOR"
fi
export WEB STAGE F REV SRC
python3 - <<'PY'
import os,re,json,pathlib,subprocess
from urllib.parse import urlsplit
from html.parser import HTMLParser
web=pathlib.Path(os.environ['WEB']); stage=pathlib.Path(os.environ['STAGE']); src=os.environ['SRC']; rev=os.environ['REV']; name=os.environ['F']
s=(web/name).read_text()
s,n=re.subn(r'(<script\s+type=["\x27]importmap["\x27][^>]*>)(.*?)(</script>)',lambda m:m[1]+json.dumps({"imports":{**json.loads(m[2])["imports"],"three":"./vendor/three-0.169.0/build/three.module.js","three/addons/":"./vendor/three-0.169.0/examples/jsm/"}})+m[3],s,count=1,flags=re.S)
assert n==1,'Import map not found'
s=re.sub(r'R38\.45(?:\.\d+)?','R38.45.2',s)
s=s.replace('3845-diorama','38452-diorama')
# Show failing module's URL rather than a generic error when available.
s=s.replace("e.target?.src||'модуль недоступен'","e.target?.src||e.filename||'модуль недоступен (проверьте Network)'")
(stage/'new.html').write_text(s)
class Parser(HTMLParser):
 def __init__(self): super().__init__(convert_charrefs=False); self.a=None;self.buf=[];self.scripts=[]
 def handle_starttag(self,tag,attrs):
  if tag=='script':self.a=dict(attrs);self.buf=[]
 def handle_data(self,data):
  if self.a is not None:self.buf.append(data)
 def handle_endtag(self,tag):
  if tag=='script' and self.a is not None:self.scripts.append((self.a,''.join(self.buf)));self.a=None
parser=Parser();parser.feed(s)
seen=set();missing=[]
def resolve(url,base):
 path=urlsplit(url).path
 if url.startswith(('./','../')):return (base/path).resolve()
 if url=='three':return web/'vendor/three-0.169.0/build/three.module.js'
 if url.startswith('three/addons/'):return web/'vendor/three-0.169.0/examples/jsm'/url[len('three/addons/'):]
 if url.startswith('/forma-visual/editor/'):return web/url[len('/forma-visual/editor/'):].split('?')[0]
 return None
def scan(text,base):
 # ES module imports and reexports (including literal dynamic imports).
 for u in re.findall(r'(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)["\x27]([^"\x27\n]+)["\x27]',text):
  p=resolve(u,base)
  if p is not None:visit(p)
def visit(p):
 if p in seen:return
 seen.add(p)
 if not p.is_relative_to(web.resolve()):return
 if not p.is_file():
  rel=p.relative_to(web.resolve())
  if not str(rel).startswith('vendor/') and p.suffix in ('.js','.mjs'):
   r=subprocess.run(['git','-C',src,'show',rev+':editor/'+str(rel)],capture_output=True)
   if r.returncode==0 and r.stdout:
    dest=stage/'missing'/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(r.stdout);missing.append((dest,p))
    scan(r.stdout.decode(),p.parent);return
  raise RuntimeError('Missing module: '+str(rel))
 if p.suffix in ('.js','.mjs'):scan(p.read_text(),p.parent)
for i,(a,body) in enumerate(parser.scripts):
 if 'src' in a:
  p=resolve(a['src'],web)
  if p:visit(p)
  continue
 if a.get('type')=='importmap':continue
 if a.get('type','') not in ('','module','text/javascript','application/javascript') or not body.strip():continue
 f=stage/('check-'+str(i)+('.mjs' if a.get('type')=='module' else '.js'));f.write_text(body);subprocess.run(['node','--check',str(f)],check=True)
 if a.get('type')=='module':scan(body,web)
# Only add missing files, never replace existing dependencies.
for a,b in missing:
 if not b.exists():
  b.parent.mkdir(parents=True,exist_ok=True)
  subprocess.run(['install','-m','0644',str(a),str(b)],check=True)
  print('Restored:',b.relative_to(web))
print('Local module graph checked:',len(seen),'files')
PY
cmp -s "$BACKUP/$F" "$WEB/$F" || { echo 'Concurrent edit, no HTML changes'; exit 1; }
install -m 0644 "$STAGE/new.html" "$WEB/$F.dio-new"
mv -f "$WEB/$F.dio-new" "$WEB/$F"
for f in "$F" vendor/three-0.169.0/build/three.module.js vendor/three-0.169.0/examples/jsm/loaders/GLTFLoader.js; do
 if ! curl -fsS --compressed --max-time 30 "$PUB/$f?v=38452-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$f"; then
  install -m 0644 "$BACKUP/$F" "$WEB/$F"
  echo "HTTP mismatch: $f; HTML restored";exit 2
 fi
 echo "HTTP OK: $f"
done
echo 'R38.45.2 MCHOST OK — browser/WebGL test still required'
echo "Backup: $BACKUP"
