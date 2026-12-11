#!/usr/bin/env bash
set -Eeuo pipefail
umask 022
WEB=/var/www/html/forma-visual/editor
SRC=/srv/forma-visual/source
PUB=https://abstract-soothing-wheat.mchost.tools/forma-visual/editor
F=forma-house9950-review-r38.html
J=forma-house9950-render-r38-23.js
B=forma-house9950-presentation-board-r3.js
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
BACKUP=/srv/forma-visual/backups/house-board-r3850-$(date +%Y%m%d-%H%M%S)-$$
mkdir -p "$BACKUP"
cp -a "$WEB/$F" "$WEB/$J" "$BACKUP/"
if test -f "$WEB/$B";then cp -a "$WEB/$B" "$BACKUP/";fi
cd "$SRC"
git show fa0d23b23511ce1ef73c4acd59368af23d056313:editor/"$B" > "$STAGE/$B"
export WEB STAGE F J B
python3 - <<'PY'
import os,pathlib,re,subprocess
from html.parser import HTMLParser
w=pathlib.Path(os.environ['WEB']);p=pathlib.Path(os.environ['STAGE']);f=os.environ['F'];j=os.environ['J'];b=os.environ['B']
s=(w/f).read_text();js=(w/j).read_text()
assert 'FORMA_BOARD_R2' in s or 'FORMA_BOARD_R3' in s,'Install R38.49 first'
def once(a,b):
 global s
 assert s.count(a)==1,'Unexpected live source: '+a[:120]
 s=s.replace(a,b,1)
if 'FORMA_BOARD_R3' not in s:
 once('function houseDioFly(){',"""// Fit the actual projected visible geometry, independent of phone viewport.
 function houseDioRenderCamera(aspect){
  if(!houseDio||houseDio.flight)throw Error('Откройте неподвижную диораму');
  const [aw,ah]=aspect.split(':').map(Number),ratio=aw/ah;
  if(!(ratio>0))throw Error('Неверный формат');
  const cam=camera.clone();cam.aspect=ratio;cam.fov=32;cam.updateProjectionMatrix();
  const back=camera.position.clone().sub(controls.target).normalize();
  const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),back).normalize();
  if(right.lengthSq()<.001)right.set(1,0,0);
  const up=new T.Vector3().crossVectors(back,right).normalize();
  // 6% safe inset per side. Account for depth perspective, not just a bounding sphere.
  const ty=Math.tan(cam.fov*Math.PI/360)*.88,tx=ty*ratio;
  const org=controls.target.clone(),v=new T.Vector3();
  let ax=-Infinity,bx=Infinity,ay=-Infinity,by=Infinity,zmax=-Infinity,count=0;
  scene.updateMatrixWorld(true);
  groups[0].traverseVisible(o=>{
   if(!o.isMesh||!o.geometry||!o.material)return;
   if([].concat(o.material).every(m=>m.visible===false||m.opacity===0))return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   const b=o.geometry.boundingBox;if(!b||b.isEmpty())return;
   for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
    v.set(x,y,z).applyMatrix4(o.matrixWorld).sub(org);
    const a=v.dot(right),b=v.dot(up),d=v.dot(back);
    ax=Math.max(ax,a+d*tx);bx=Math.min(bx,a-d*tx);
    ay=Math.max(ay,b+d*ty);by=Math.min(by,b-d*ty);zmax=Math.max(zmax,d);count++;
   }
  });
  if(!count)throw Error('Нет видимой геометрии');
  const dist=Math.max((ax-bx)/(2*tx),(ay-by)/(2*ty),zmax+.15)+.025;
  const center=org.clone().addScaledVector(right,(ax+bx)/2).addScaledVector(up,(ay+by)/2);
  cam.position.copy(center).addScaledVector(back,dist);cam.up.copy(up);cam.lookAt(center);cam.near=.04;cam.far=Math.max(100,dist+50);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);return cam;
 }
 function houseDioFly(){""")
 once("getDiorama:()=>houseDio?houseDioLabel:null,","getDiorama:()=>houseDio?houseDioLabel:null,getDioramaCamera:houseDioRenderCamera,")
 once('getRects:()=>houseDioRects,','getRects:()=>houseDioRects,fitCamera:houseDioRenderCamera,')
 once('forma-house9950-presentation-board-r2.js?v=3849','forma-house9950-presentation-board-r3.js?v=3850')
 s=s.replace('FORMA_BOARD_R2','FORMA_BOARD_R3').replace('R38.49','R38.50')
 s,n=re.subn(r'(forma-house9950-render-r38-23\.js\?v=)[^"\x27]+',r'\g<1>3850-frame',s);assert n==1
def jonce(a,b):
 global js
 assert js.count(a)==1,'Unexpected render source: '+a[:120]
 js=js.replace(a,b,1)
if 'FORMA_DIO_FRAME_R1' not in js:
 jonce('getDiorama=()=>null,getSketch','getDiorama=()=>null,getDioramaCamera=()=>camera,getSketch')
 jonce('<button data-run class="h14-primary">Создать фото</button>','<div data-frame hidden style="display:grid;gap:6px"><small>Предпросмотр исходного кадра · бесплатно</small><img data-frame-img style="width:100%;max-height:42dvh;object-fit:contain;background:#f4f2ee;border-radius:6px"><small data-frame-note></small><button data-frame-refresh>Обновить кадр</button></div><button data-run class="h14-primary">Создать фото</button>')
 # Explicit hidden style overrides inline display grid.
 jonce(' .h14-overlay[hidden]{display:none!important}', ' .h14-overlay[hidden],.h14-card [hidden]{display:none!important}')
 jonce("function capture(s){const plan=getPlan();let shot=camera;","function capture(s){const plan=getPlan();let shot=getDiorama()?getDioramaCamera(s.aspect):camera;")
 jonce("function open(){if(busy){progress.hidden=false;resume.hidden=true;return}menu.hidden=false;","function open(){if(busy){progress.hidden=false;resume.hidden=true;return}menu.hidden=false;frameCache=null;refreshFrame();")
 jonce("function promptFor(night,s){", """// FORMA_DIO_FRAME_R1: preview and submitted image are the same source.
 let frameCache=null;
 function refreshFrame(){
  const panel=q(menu,'[data-frame]'),note=q(menu,'[data-frame-note]'),im=q(menu,'[data-frame-img]');
  panel.hidden=!getDiorama();frameCache=null;if(panel.hidden)return;
  try{const aspect=q(menu,'[data-aspect]').value,image=capture({aspect});frameCache={aspect,image};im.src=image;note.textContent=aspect+' · макет целиком, безопасные поля 6%. Этот исходник уйдёт в Banana.'}
  catch(e){im.removeAttribute('src');note.textContent='Не удалось построить кадр: '+e.message}
 }
 q(menu,'[data-aspect]').addEventListener('change',refreshFrame);
 q(menu,'[data-frame-refresh]').onclick=refreshFrame;
 function promptFor(night,s){""")
 jonce("const image=capture(s);status('submitting'","const image=getDiorama()&&frameCache?.aspect===s.aspect?frameCache.image:capture(s);status('submitting'")
 # Strengthen existing prompt without changing billing or transport.
 key='Весь макет в кадре с небольшими свободными полями; чистая профессиональная презентация для заказчика.'
 extra=' Макет занимает максимально возможную площадь кадра, отступы минимальные и равномерные, примерно 6% с каждой стороны. Не уменьшай масштаб объекта, не отдаляй камеру, не создавай большие пустые поля. Не обрезай ни одну часть модели. Точно повтори кадрирование исходника.'
 if key in js:js=js.replace(key,key+extra,1)
 else:
  key='Не дорисовывай скрытые стены, потолок, соседние помещения или весь дом.'
  assert key in js
  js=js.replace(key,key+extra,1)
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
(p/f).write_text(s);(p/j).write_text(js)
PY
for f in "$F" "$J";do cmp -s "$BACKUP/$f" "$WEB/$f" || { echo "Concurrent edit: $f";exit 1; };done
for f in "$B" "$J" "$F";do install -m 0644 "$STAGE/$f" "$WEB/$f.new";mv -f "$WEB/$f.new" "$WEB/$f";done
for f in "$B" "$J" "$F";do
 if ! curl -fsS --compressed --max-time 30 "$PUB/$f?v=3850-$(date +%s)" -o "$STAGE/http" || ! cmp -s "$STAGE/http" "$WEB/$f";then
  for x in "$J" "$F";do install -m 0644 "$BACKUP/$x" "$WEB/$x";done
  if test -f "$BACKUP/$B";then install -m 0644 "$BACKUP/$B" "$WEB/$B";else rm -f "$WEB/$B";fi
  echo "HTTP mismatch: $f; rolled back";exit 2
 fi
done
echo 'R38.50 MCHOST OK — orthogonal plan and framed preview; browser check required'
echo "Backup: $BACKUP"
