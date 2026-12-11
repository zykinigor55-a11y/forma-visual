#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
SRC=/srv/forma-visual/source
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
F=forma-house9950-review-r38.html
J=forma-house9950-render-r38-23.js
B=forma-house9950-presentation-board-r1.js
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/house-board-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$WEB/$J" "$BACKUP/"
if test -f "$WEB/$B";then cp -a "$WEB/$B" "$BACKUP/";fi
cd "$SRC"
git show ce9e166d00ac7bf221e6d6abb3d8c40050b13b36:editor/"$B" > "$STAGE/$B"
export WEB STAGE F J B
python3 - <<'PY'
import os,pathlib,re,subprocess
from html.parser import HTMLParser
w=pathlib.Path(os.environ['WEB']);p=pathlib.Path(os.environ['STAGE']);f=os.environ['F'];j=os.environ['J'];b=os.environ['B']
s=(w/f).read_text();js=(w/j).read_text()
assert 'FORMA_DIO_SKETCH_R3' in s,'Install R38.46 sketch first'
assert 'getDiorama' in js,'Diorama render module not found'
def once(a,b):
 global s
 assert s.count(a)==1,'Unexpected live source: '+a[:120]
 s=s.replace(a,b,1)
if 'FORMA_BOARD_R1' not in s:
 once('<button type="button" id="houseDioClose"', '<button type="button" id="houseBoardOpen" style="background:#d7c6ad;color:#222;min-height:44px;font-weight:600">Презентация FORMA</button><button type="button" id="houseDioClose"')
 once("const houseDioBg=new T.Color(0x28292b);","const houseDioBg=new T.Color(0xf4f2ee);")
 once("houseDioBg.set(0x28292b)","houseDioBg.set(0xf4f2ee)")
 once("$('houseDioRender').onclick=()=>$('r38Render').click();", """$('houseDioRender').onclick=()=>$('r38Render').click();
 // FORMA_BOARD_R1 — load locally and preserve live scene/material settings.
 let formaBoard=null,formaBoardJob=null;
 async function formaBoardGet(){
  if(formaBoard)return formaBoard;
  if(!formaBoardJob)formaBoardJob=import('./forma-house9950-presentation-board-r1.js?v=3848').then(m=>formaBoard=m.installFormaBoard({
   T,renderer,scene,view:V,openDiorama:houseDioOpen,getDiorama:()=>houseDio,getSketch:()=>houseDioSketch,
   getCamera:()=>camera,getTarget:()=>controls.target,getLighting:()=>r38Rig?.root,
   getMaterials:()=>({parquet:parquetOak,wood:kitchenOak,paint:wallpaperMat,marble:tileFinish})
  })).finally(()=>formaBoardJob=null);
  return formaBoardJob;
 }
 $('houseBoardOpen').onclick=async()=>{try{const board=await formaBoardGet();board.open()}catch(e){alert('Презентация: '+e.message)}};
 window.addEventListener('forma:board-photo',async e=>{try{const board=await formaBoardGet();await board.usePhoto(e.detail.image)}catch(err){alert('Презентация: '+err.message)}});
 """)
 # Prevent the presentation button from being triggered halfway through a camera flight.
 once("$('houseDioRender').disabled=!!houseDio?.flight;","$('houseDioRender').disabled=!!houseDio?.flight;$('houseBoardOpen').disabled=!!houseDio?.flight;")
 s=re.sub(r'R38\.4[67](?:\.\d+)?','R38.48',s)
 s,n=re.subn(r'(forma-house9950-render-r38-23\.js\?v=)[^"\x27]+',r'\g<1>3848-board',s);assert n==1
if 'data-to-board' not in js:
 old='<small data-meta></small></div></section>'
 assert js.count(old)==1,'Unexpected render result layout'
 js=js.replace(old,'<button data-to-board>В презентацию FORMA</button><small data-meta></small></div></section>')
 old="q(result,'[data-close]').onclick=()=>result.hidden=true;"
 assert js.count(old)==1
 js=js.replace(old,old+"q(result,'[data-to-board]').onclick=()=>{if(!resultUrl)return;if(!confirm('Добавить этот кадр как диораму на презентационный лист? Убедитесь, что кадр соответствует текущей модели.'))return;result.hidden=true;window.dispatchEvent(new CustomEvent('forma:board-photo',{detail:{image:resultUrl}}))};")
js=js.replace('на однотонном графитовом фоне','на светлом нейтральном молочно-сером фоне')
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
for data in [js.encode(),(p/b).read_bytes()]:subprocess.run(['node','--input-type=module','--check'],input=data,check=True)
assert 'houseDioSketch' in s and 'houseDioWall' in s
(p/f).write_text(s);(p/j).write_text(js)
print('Presentation module, HTML and render module syntax verified')
PY
for f in "$F" "$J";do cmp -s "$BACKUP/$f" "$WEB/$f" || { echo "Concurrent edit: $f";exit 1; };done
for f in "$B" "$J" "$F";do install -m 0644 "$STAGE/$f" "$WEB/$f.new";mv -f "$WEB/$f.new" "$WEB/$f";done
for f in "$B" "$J" "$F";do
 if ! curl -fsS --compressed --max-time 30 "$PUB/$f?v=3848-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$f";then
  for x in "$J" "$F";do install -m 0644 "$BACKUP/$x" "$WEB/$x";done
  if test -f "$BACKUP/$B";then install -m 0644 "$BACKUP/$B" "$WEB/$B";else rm -f "$WEB/$B";fi
  echo "HTTP mismatch: $f; rolled back";exit 2
 fi
done
echo 'R38.48 MCHOST OK — presentation board installed; browser preview/export must be tested'
echo "Backup: $BACKUP"
