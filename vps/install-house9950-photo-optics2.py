#!/usr/bin/env python3
"""House 9950, R38.117: 0–100 percent architectural vertical correction. No AI calls."""
from pathlib import Path
import tempfile, os, sys, re, subprocess, shutil, datetime
web=Path(os.environ.get('FORMA_WEB_DIR','/var/www/html/forma-visual/editor'))
html='forma-house9950-bedroom-r3883.html'
photo='forma-house9950-render-r38117-optics1.js'
newphoto='forma-house9950-render-r38117-optics2.js'
def once(s,a,b):
 if s.count(a)!=1: raise ValueError('Expected exactly one anchor: '+a[:75])
 return s.replace(a,b)
def patch(h,p):
 h=once(h,photo+'?v=1',newphoto+'?v=2')
 p=once(p,'export function housePhotoOptics',"""export function formaVerticalStrength(value){
 const n=value===true?100:Number(value);return Number.isFinite(n)?Math.min(100,Math.max(0,Math.round(n))):0;
}
export function housePhotoOptics""")
 p=once(p," if(level){\n  const ray=", " const strength=formaVerticalStrength(level);\n if(strength>0){\n  const ray=")
 p=once(p,"  c.up.set(0,1,0);c.lookAt(c.position.clone().add(new T.Vector3(ray.x/flat,0,ray.z/flat)));\n  c.updateProjectionMatrix();const shift=-.5*h*c.projectionMatrix.elements[5]*ray.y/flat;\n  c.setViewOffset(w,h,0,shift,w,h);","""  const source=c.quaternion.clone();
  c.up.set(0,1,0);c.lookAt(c.position.clone().add(new T.Vector3(ray.x/flat,0,ray.z/flat)));
  const upright=c.quaternion.clone();c.quaternion.copy(source).slerp(upright,strength/100);
  const localRay=ray.clone().applyQuaternion(c.quaternion.clone().invert());
  const depth=-localRay.z;if(depth<.05)throw Error('Наклон слишком велик. Уменьшите коррекцию вертикалей.');
  c.updateProjectionMatrix();
  const dx=.5*w*c.projectionMatrix.elements[0]*localRay.x/depth;
  const dy=-.5*h*c.projectionMatrix.elements[5]*localRay.y/depth;
  c.setViewOffset(w,h,dx,dy,w,h);""")
 p=once(p,'<label style="display:flex;align-items:center;gap:6px;min-height:36px"><input type="checkbox" data-level style="width:auto;margin:0">Ровные вертикали</label>', '<label style="min-width:0"><span>Вертикали <output data-level-text>0%</output></span><input type="range" min="0" max="100" step="1" value="0" data-level aria-label="Коррекция вертикалей" aria-valuetext="0%" style="margin:0;width:100%;height:44px;accent-color:#c5a475;touch-action:pan-y"></label>')
 p=once(p,"level:q(menu,'[data-level]').checked","level:formaVerticalStrength(q(menu,'[data-level]').value)")
 p=once(p,"q(menu,'[data-level]').checked=selected.level===true;","q(menu,'[data-level]').value=String(formaVerticalStrength(selected.level));")
 p=once(p,"for(const key of ['aspect','model','resolution','level','lens'])q(menu,'[data-'+key+']').addEventListener('change',refreshFrame);","""const levelRange=q(menu,'[data-level]');const updateVerticalLabel=()=>{
  const label=formaVerticalStrength(levelRange.value)+'%';
  q(menu,'[data-level-text]').textContent=label;levelRange.setAttribute('aria-valuetext',label);
 };
 updateVerticalLabel();levelRange.addEventListener('input',()=>{updateVerticalLabel();frameCache=null;q(menu,'[data-frame-note]').textContent='Отпустите бегунок, чтобы обновить бесплатный исходник.';});
 for(const key of ['aspect','model','resolution','level','lens'])q(menu,'[data-'+key+']').addEventListener('change',refreshFrame);""")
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
 print('Installed R38.117 optics2; backup:',backup)
if __name__=='__main__':main()
