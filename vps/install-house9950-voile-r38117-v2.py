#!/usr/bin/env python3
"""House 9950, R38.117: continuous corner voile in scene and Nano Banana. No AI calls."""
from pathlib import Path
import tempfile, os, sys, re, subprocess, shutil, datetime
web=Path(os.environ.get('FORMA_WEB_DIR','/var/www/html/forma-visual/editor'))
html='forma-house9950-bedroom-r3883.html'
cur='forma-curtains-house9950-r38117-voile1.js'
photo='forma-house9950-render-r38117-voile1.js'
newcur='forma-curtains-house9950-r38117-voile2.js'
newphoto='forma-house9950-render-r38117-voile2.js'
def once(s,a,b):
 if s.count(a)!=1: raise ValueError('Expected exactly one anchor: '+a[:75])
 return s.replace(a,b)
def patch(h,c,p):
 if 'R38.117</span>' not in h:raise ValueError('Expected R38.117')
 h=once(h,cur+'?v=1',newcur+'?v=2')
 h=once(h,photo+'?v=1',newphoto+'?v=2')
 h=once(h,'return {visible,lit:!!curtainLight};',"""const shadow=camera;shadow.updateMatrixWorld(true);
 const inDining=shadow.position.x>5.5&&shadow.position.z<4.8;
 const direction=shadow.getWorldDirection(new T.Vector3());
 const forwardToCorner=new T.Vector3(9.30,1.52,.645).sub(shadow.position);
 return {visible,lit:!!curtainLight,dining:activePresentationCamera==='04'||(inDining&&direction.dot(forwardToCorner.normalize())>.32)};""")
 c=once(c,"const length=path.getLength(),bend=path.curves[0].getLength()+path.curves[1].getLength()/2,tiles=", "const length=path.getLength(),bend=path.curves[0].getLength()+path.curves[1].getLength()/2,tiles=")
 c=once(c,'P=[],U=[],I=[];', 'P=[],U=[],I=[],C=[];')
 c=once(c, 'P.push(center.x-dz/n*v.offset,v.y,center.z+dx/n*v.offset);', '''// A shallow secondary crease makes the real fabric legible over the light wall.
   const corner=Math.exp(-((v.s-bend)**2)/.20), crease=.006*corner*Math.sin((v.s-bend)*2*Math.PI/.085+.25*v.y);
   const offset=v.offset+crease;
   P.push(center.x-dz/n*offset,v.y,center.z+dx/n*offset);''')
 c=once(c,'U.push((v.s+v.offset*.65)/.05,v.y/.05);','''U.push((v.s+v.offset*.65)/.05,v.y/.05);
   const contrast=Math.exp(-((v.s-bend)**2)/.48), fold=(v.offset/.041+1)/2;
   const shade=1-contrast*(.025+.075*Math.max(0,Math.min(1,fold)));
   C.push(shade,shade,shade,(.74+.05*contrast)/.79);
''')
 c=once(c,"g.setIndex(I);g.computeVertexNormals();", "g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setIndex(I);g.computeVertexNormals();")
 c=once(c,"cloth.geometry=replacement;cloth.userData.modelId=", "cloth.geometry=replacement;material.vertexColors=true;material.opacity=.79;material.needsUpdate=true;cloth.userData.modelId=")
 p=once(p,'panel.hidden=!getDiorama();frameCache=null;if(panel.hidden)return;', 'panel.hidden=false;frameCache=null;')
 p=once(p,"frameCache={aspect,image};im.src=image;note.textContent=aspect+' · макет целиком, безопасные поля 6%. Этот исходник уйдёт в Banana.'", """const voile=walkLocked?walkLocked.cornerVoile:getCornerVoile(),plan=getPlan(),dio=getDiorama(),night=getEvening();
   const v=settings();frameCache={aspect,image,voile,plan,dio,night,model:v.model,resolution:v.resolution,camera:getCamera(),prompt:promptFor(night,v)};
   im.src=image;note.textContent=aspect+' · Бесплатный исходник. В рендер уйдёт именно этот кадр. Проверьте угол до запуска.'""")
 p=once(p,"const s=settings();if(!confirm(", "const s=settings();if(frameCache?.aspect!==s.aspect||frameCache.model!==s.model||frameCache.resolution!==s.resolution){info.textContent='Сначала обновите бесплатный исходник и проверьте угол.';return}const locked=frameCache;const prefabric=cornerVoilePrompt(s.model,locked.voile,locked.plan,locked.dio);if(!confirm(")
 p=once(p,"const image=getDiorama()&&frameCache?.aspect===s.aspect?frameCache.image:capture(s);","const image=locked.image;")
 p=once(p,"prompt:promptFor(getEvening(),s)+cornerVoilePrompt(s.model,walkLocked?walkLocked.cornerVoile:getCornerVoile(),getPlan(),getDiorama())+(s.model==='nano-banana-3'&&!getPlan()&&!getDiorama()?", "prompt:locked.prompt+prefabric+(s.model==='nano-banana-3'&&!locked.plan&&!locked.dio&&!locked.voile?.dining?")
 p=once(p,"camera:getCamera(),settings:s,styleReference:false,promptRevision:", "camera:locked.camera,settings:s,styleReference:false,promptRevision:locked.voile?.dining?'HOUSE9950-CORNER-VOILE-V2':")
 p=once(p,"q(menu,'[data-aspect]').addEventListener('change',refreshFrame);", "for(const key of ['aspect','model','resolution'])q(menu,'[data-'+key+']').addEventListener('change',refreshFrame);")
 return h,c,p
def check(h,c,p):
 for s in [c,p]+re.findall(r'<script type="module">(.*?)</script>',h,re.S):
  subprocess.run(['node','--input-type=module','--check'],input=s,text=True,check=True)
 if not re.findall(r'<script type="module">(.*?)</script>',h,re.S):raise ValueError('No entry script')
 code=c[c.index('export function cornerStation'):c.index('export function bendCatalogSheer')]+p[p.index('export function cornerVoilePrompt'):p.index('export function installHouseRender')]
 code+="""
 import assert from 'node:assert/strict';
 for(const b of [0.2,3.1,6.99]){let last=-1;for(let i=0;i<=7000;i++){const s=cornerStation(i/1000,b,7);assert(s>last && s>=0 && s<=7);last=s;}assert.equal(cornerStation(b,b,7),b);}
 for(const model of ['nano-banana-3','nano-banana-2.1']){
 const st={visible:true,lit:true};assert.match(cornerVoilePrompt(model,st,false,false),/до самого угла/);
 assert.match(cornerVoilePrompt(model,{visible:false,lit:false},false,false),/открыт.*выключена/);
 assert.equal(cornerVoilePrompt(model,st,true,false),'');assert.equal(cornerVoilePrompt(model,st,false,true),'');
 }assert.equal(cornerVoilePrompt('seedream-5.0-pro',{visible:true},false,false),'');
 """
 subprocess.run(['node','--input-type=module'],input=code,text=True,check=True)
def main():
 files=[web/n for n in (html,cur,photo)]
 if newcur in files[0].read_text() and newphoto in files[0].read_text() and all((web/n).is_file() for n in (newcur,newphoto)):print('Already installed');return
 orig=[f.read_text() for f in files]
 h,c,p=patch(*orig);check(h,c,p)
 if '--check' in sys.argv or '--dry-run' in sys.argv:print('Checks passed. Nothing written.');return
 if any((web/n).exists() for n in (newcur,newphoto)):raise ValueError('Target name conflict')
 backup=Path(os.environ.get('FORMA_BACKUP_DIR','/srv/forma-visual/backups'))/('voile-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
 backup.mkdir(mode=0o700,parents=True)
 for f in files:shutil.copy2(f,backup/f.name)
 with tempfile.TemporaryDirectory(dir=web) as temp:
  stage=Path(temp)
  for n,s in [(newcur,c),(newphoto,p),(html,h)]:
   f=stage/n;f.write_text(s);f.chmod(0o644)
  if any(f.read_text()!=s for f,s in zip(files,orig)):raise ValueError('Source changed during validation')
  for n in (newcur,newphoto):os.link(stage/n,web/n)
  if files[0].read_text()!=orig[0]:raise ValueError('Concurrent edit; entry unchanged')
  os.replace(stage/html,files[0])
 print('Installed R38.117 voile2; backup:',backup)
if __name__=='__main__':main()
