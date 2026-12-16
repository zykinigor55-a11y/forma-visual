#!/usr/bin/env python3
"""House 9950, R38.117: photo-only lens and leveled architectural verticals. No AI calls."""
from pathlib import Path
import tempfile, os, sys, re, subprocess, shutil, datetime
web=Path(os.environ.get('FORMA_WEB_DIR','/var/www/html/forma-visual/editor'))
html='forma-house9950-bedroom-r3883.html'
photo='forma-house9950-render-r38117-voile2.js'
newphoto='forma-house9950-render-r38117-optics1.js'
def once(s,a,b):
 if s.count(a)!=1: raise ValueError('Expected exactly one anchor: '+a[:75])
 return s.replace(a,b)
OPTICS="export function housePhotoOptics(T,base,aspect,lens,level){\n const [a,b]=aspect.split(':').map(Number),ratio=a/b;\n if(!(ratio>0))throw Error('Неверные пропорции кадра');\n const w=ratio>=1?1536:Math.round(1536*ratio),h=ratio>=1?Math.round(1536/ratio):1536;\n const c=base.clone();base.updateWorldMatrix(true,false);base.getWorldPosition(c.position);base.getWorldQuaternion(c.quaternion);\n c.aspect=w/h;c.clearViewOffset();\n if(lens){const fy=Number(lens);if(![18,24,28,35,50].includes(fy))throw Error('Неизвестный объектив');const sensorH=c.aspect>=1?Math.min(24,36/c.aspect):Math.min(36,24/c.aspect);c.fov=2*Math.atan(sensorH/(2*fy))*180/Math.PI;c.zoom=1;}\n if(level){\n  const ray=new T.Vector3(0,0,-1).applyQuaternion(c.quaternion),flat=Math.hypot(ray.x,ray.z);\n  if(flat<.10)throw Error('Камера почти вертикальна. Немного опустите наклон и обновите исходник.');\n  c.up.set(0,1,0);c.lookAt(c.position.clone().add(new T.Vector3(ray.x/flat,0,ray.z/flat)));\n  c.updateProjectionMatrix();const shift=-.5*h*c.projectionMatrix.elements[5]*ray.y/flat;\n  c.setViewOffset(w,h,0,shift,w,h);\n }\n c.updateProjectionMatrix();c.updateMatrixWorld(true);return c;\n}\n"
def patch(h,p):
 h=once(h,photo+'?v=2',newphoto+'?v=1')
 p=once(p,'export function cornerVoilePrompt',OPTICS+'export function cornerVoilePrompt')
 p=once(p,'<div data-frame hidden',"""<div data-optics style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:4px 12px;align-items:end"><label style="display:flex;align-items:center;gap:6px;min-height:36px"><input type="checkbox" data-level style="width:auto;margin:0">Ровные вертикали</label><label>Объектив<select data-lens><option value="">Исходный</option><option value="18">18 мм</option><option value="24">24 мм</option><option value="28">28 мм</option><option value="35">35 мм</option><option value="50">50 мм</option></select></label></div><div data-frame hidden""")
 p=once(p,"const v={model:q(menu,","const v={level:q(menu,'[data-level]').checked,lens:q(menu,'[data-lens]').value,model:q(menu,")
 p=once(p," let walkLocked=null,"," q(menu,'[data-level]').checked=selected.level===true;q(menu,'[data-lens]').value=String(selected.lens||'');\n let walkLocked=null,")
 p=once(p,"walkPreviewImage.src=walkCrop(walkLocked,menu.querySelector('[data-aspect]')?.value||'16:9');walkPreviewNote.textContent='Именно этот кадр уйдёт в Banana. Другой формат — центральное кадрирование. Старые задания в истории не являются новым кадром.';","walkPreviewImage.style.display='none';walkPreviewNote.textContent='Ракурс прогулки зафиксирован. Ниже показан точный исходник выбранного формата.';")
 p=once(p,"if(walkLocked)return walkCrop(walkLocked,s.aspect);const plan=getPlan();let shot=getDiorama()?getDioramaCamera(s.aspect):camera;", """const plan=getPlan(),dio=getDiorama(),optics=!plan&&!dio&&(s.level||s.lens);
 if(walkLocked&&!optics)return walkCrop(walkLocked,s.aspect);
 let shot=dio?getDioramaCamera(s.aspect):camera;
 if(optics){if(walkLocked){
  shot=camera.clone();shot.position.fromArray(walkLocked.position);shot.quaternion.fromArray(walkLocked.quaternion);shot.fov=walkLocked.fov;shot.updateMatrixWorld(true);
 }shot=housePhotoOptics(T,shot,s.aspect,s.lens,s.level);}
 """)
 p=once(p,"const aspect=q(menu,'[data-aspect]').value,image=capture({aspect});", """const v=settings(),{aspect}=v;const image=capture(v);""")
 p=once(p,"const v=settings();frameCache={aspect,image,","frameCache={aspect,image,level:v.level,lens:v.lens,")
 p=once(p,"panel.hidden=false;frameCache=null;", """panel.hidden=false;frameCache=null;
  const disabled=!!(getPlan()||getDiorama());q(menu,'[data-optics]').style.display=disabled?'none':'grid';
  for(const key of ['level','lens'])q(menu,'[data-'+key+']').disabled=disabled;""")
 p=once(p,"['aspect','model','resolution'])q(menu", "['aspect','model','resolution','level','lens'])q(menu")
 p=once(p,"frameCache.resolution!==s.resolution","frameCache.resolution!==s.resolution||frameCache.level!==s.level||frameCache.lens!==s.lens")
 return h,p
def check(h,p):
 for s in [p]+re.findall(r'<script type="module">(.*?)</script>',h,re.S):
  subprocess.run(['node','--input-type=module','--check'],input=s,text=True,check=True)
 if not re.findall(r'<script type="module">(.*?)</script>',h,re.S):raise ValueError('No entry script')
 if 'const image=locked.image;' not in p or 'HOUSE9950-CORNER-VOILE-V2' not in p:raise ValueError('Expected locked voile2 preview')
def main():
 files=[web/n for n in (html,photo)]
 if newphoto in files[0].read_text() and (web/newphoto).is_file():print('Already installed');return
 orig=[f.read_text() for f in files];h,p=patch(*orig);check(h,p)
 if '--check' in sys.argv or '--dry-run' in sys.argv:print('Checks passed. Nothing written.');return
 if (web/newphoto).exists():raise ValueError('Target name conflict')
 backup=Path(os.environ.get('FORMA_BACKUP_DIR','/srv/forma-visual/backups'))/('optics-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
 backup.mkdir(mode=0o700,parents=True)
 for f in files:shutil.copy2(f,backup/f.name)
 with tempfile.TemporaryDirectory(dir=web) as temp:
  stage=Path(temp)
  for n,s in [(newphoto,p),(html,h)]:
   f=stage/n;f.write_text(s);f.chmod(0o644)
  if any(f.read_text()!=s for f,s in zip(files,orig)):raise ValueError('Source changed during validation')
  os.link(stage/newphoto,web/newphoto)
  if files[0].read_text()!=orig[0]:raise ValueError('Concurrent edit; entry unchanged')
  os.replace(stage/html,files[0])
 print('Installed R38.117 optics1; backup:',backup)
if __name__=='__main__':main()
