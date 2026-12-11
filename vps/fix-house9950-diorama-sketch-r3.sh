#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
F=forma-house9950-review-r38.html
J=forma-house9950-render-r38-23.js
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/house-dio-sketch-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$WEB/$J" "$BACKUP/"
export WEB STAGE F J
python3 - <<'PY'
import os,pathlib,re,subprocess
from html.parser import HTMLParser
w=pathlib.Path(os.environ['WEB']);p=pathlib.Path(os.environ['STAGE'])
f=os.environ['F'];j=os.environ['J']
s=(w/f).read_text();js=(w/j).read_text()
assert 'houseDioToggle' in s and 'getDiorama' in js,'Required diorama version missing'
def once(a,b):
 global s
 assert s.count(a)==1,'Unexpected live source: '+a[:120]
 s=s.replace(a,b,1)
if 'FORMA_DIO_SKETCH_R3' not in s:
 once('let houseLightSketch=null,houseSketchMode=true;','let houseLightSketch=null,houseSketchMode=true;\n // FORMA_DIO_SKETCH_R3: separate lightweight presentation pass, no light glyphs or mirror renders.\n const houseDioSketch=createHouseWorkingSketch(T,renderer,scene);')
 once('if(houseDio){renderer.render(scene,camera);}else if(houseSketchMode&&houseLightSketch)',"if(houseDio){houseDioSketch.render(camera);}else if(houseSketchMode&&houseLightSketch)")
 once('if(tvArtRoot){tvArtRoot.userData.tvArt.tick','if(tvArtRoot&&!houseDio){tvArtRoot.userData.tvArt.tick')
 once('const ratio=houseSketchMode&&houseLightSketch?','const ratio=houseDio?Math.min(devicePixelRatio||1,portable?.80:1.15):houseSketchMode&&houseLightSketch?')
 once('if(portable&&now-lastFrame<40)return;','if((houseDio||portable)&&now-lastFrame<(houseDio?40:40))return;')
 once("if(o.userData.dioWall){houseDioWall(d,o);continue}","if(o===curtainRoot||o.userData.romanShade){houseDioVisible(d,o,false);continue}\n   if(o.userData.dioWall){houseDioWall(d,o);continue}")
 once("if(!o.visible)return;if(o.isLight)","if(!o.visible)return;if(o===curtainRoot||o.userData.romanShade||/^(CURTAIN 006|Curtain 006)/i.test(o.name||'')){houseDioVisible(d,o,false);return}if(o.isLight)")
 once("romanShades.set(key,{group,update:()=>group.userData.update(romanConfig[key])});","romanShades.set(key,{group,update:()=>group.userData.update(romanConfig[key])});if(houseDio)houseDioVisible(houseDio,group,false);")
 once("const b=$('houseDioToggle'),label=","const sketch=$('houseSketchButton');if(sketch){sketch.disabled=!!houseDio;const name=houseDio?'Скетч · диорама':houseSketchMode?'Скетч · рабочий':'Реалистичный 3D';if(sketch.textContent!==name)sketch.textContent=name;}\n  const b=$('houseDioToggle'),label=")
 once("houseSketchButton.type='button';","houseSketchButton.type='button';houseSketchButton.id='houseSketchButton';")
 once("getSketch:()=>houseLightSketch,","getSketch:()=>houseDio?houseDioSketch:houseLightSketch,")
 once("const half=Math.min(camera.fov*Math.PI/360,Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.max(.3,camera.aspect))),distance=6.2/Math.sin(half)*1.03;\n  camera.position.copy(controls.target).add(new T.Vector3(.96,.95,-1.15).normalize().multiplyScalar(distance));","camera.aspect=Math.max(.2,V.clientWidth/Math.max(1,V.clientHeight));camera.updateProjectionMatrix();\n  houseDioFit(new T.Vector3(.96,.95,-1.15));")
 once("function houseDioFly(){","function houseDioFit(direction){\n  const half=Math.min(camera.fov*Math.PI/360,Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.max(.2,camera.aspect))),distance=6.4/Math.sin(half)*1.12;\n  camera.position.copy(controls.target).add(direction.clone().normalize().multiplyScalar(distance));\n }\n function houseDioFly(){")
 once("camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)","camera.aspect=w/Math.max(1,h);camera.updateProjectionMatrix();if(houseDio&&!houseDio.flight){houseDioFit(camera.position.clone().sub(controls.target));controls.update();houseDioFaces(houseDio);}renderer.setSize(w,h)")
 once("if(!startPt||Math.hypot(e.clientX-startPt[0],e.clientY-startPt[1])>7)return;","if(houseDio||!startPt||Math.hypot(e.clientX-startPt[0],e.clientY-startPt[1])>7)return;")
 # Keep the actual wall meshes and their transverse dimensions: only existing longitudinal cut logic is used.
 assert "const rects=merged.map(r=>horizontal?[r[0],r[1],-100,100]:[-100,100,r[0],r[1]]);" in s
 s=re.sub(r'R38\.45(?:\.\d+)?','R38.46',s)
 s,n=re.subn(r'(forma-house9950-render-r38-23\.js\?v=)[^"\x27]+',r'\g<1>3846-dio-sketch',s)
 assert n==1,'Render module URL missing'
if 'Не добавляй шторы, тюль' not in js:
 old='Не дорисовывай скрытые стены, потолок, соседние помещения или весь дом.'
 assert js.count(old)==1,'Unexpected diorama prompt'
 js=js.replace(old,old+' Не добавляй шторы, тюль, римские шторы или жалюзи. Оконные проёмы оставь открытыми. Сохрани точную толщину каждой стены исходного макета, не расширяй и не утончай стены; не изменяй размеры и положение проёмов. Весь макет в кадре с небольшими свободными полями; чистая профессиональная презентация для заказчика.')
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
subprocess.run(['node','--input-type=module','--check'],input=js.encode(),check=True)
(p/f).write_text(s);(p/j).write_text(js)
print('Sketch, curtains, render prompt and wall thickness invariants checked')
PY
for f in "$F" "$J"; do cmp -s "$BACKUP/$f" "$WEB/$f" || { echo "Concurrent edit: $f";exit 1; };done
for f in "$J" "$F"; do install -m 0644 "$STAGE/$f" "$WEB/$f.new";mv -f "$WEB/$f.new" "$WEB/$f";done
for f in "$F" "$J"; do
 if ! curl -fsS --compressed --max-time 30 "$PUB/$f?v=3846-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$f";then
  for x in "$J" "$F";do install -m 0644 "$BACKUP/$x" "$WEB/$x";done
  echo "HTTP mismatch: $f; rolled back";exit 2
 fi
done
echo 'R38.46 MCHOST OK — sketch diorama; browser check required'
echo "Backup: $BACKUP"
