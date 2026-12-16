#!/usr/bin/env python3
"""House 9950, R38.117: continuous corner voile in scene and Nano Banana. No AI calls."""
from pathlib import Path
import tempfile, os, sys, re, subprocess, shutil, datetime
web=Path('/var/www/html/forma-visual/editor')
html='forma-house9950-bedroom-r3883.html'
cur='forma-curtains-house9950-r38116.js'
photo='forma-house9950-render-boucle-approved-1797013625779314855.js'
newcur='forma-curtains-house9950-r38117-voile1.js'
newphoto='forma-house9950-render-r38117-voile1.js'
def once(s,a,b):
 if s.count(a)!=1: raise ValueError('Expected exactly one anchor: '+a[:75])
 return s.replace(a,b)
def patch(h,c,p):
 if 'R38.117</span>' not in h or "cornerRole:'back'" not in h or "cornerRole:'right'" not in h: raise ValueError('Expected R38.117 with both corner runs')
 h=once(h,cur+'?v=38116',newcur+'?v=1')
 h=once(h,photo+'?v=seedream-pro-r1',newphoto+'?v=1')
 h=once(h,'const housePhotoArgs=()=>({getWalkFrame:',"""function cornerVoileState(){
 const cloth=curtainRoot?.getObjectByName('Тюль · единое полотно с угловым поворотом · до пола');
 if(!cloth||level!==1)return null;
 let visible=true;for(let n=cloth;n;n=n.parent)if(!n.visible)visible=false;
 return {visible,lit:!!curtainLight};
}
const housePhotoArgs=()=>({getCornerVoile:cornerVoileState,getWalkFrame:""")
 h=once(h,'return {canvas,position:shot.position.toArray()', 'return {canvas,cornerVoile:cornerVoileState(),position:shot.position.toArray()')
 c=once(c,'export function bendCatalogSheer',"""// Re-distribute existing folds along the rail. Fixed ends; derivative >= 0.72.
// Corner and both tangencies stay on the original moving frame. No duplicate underlay.
export function cornerStation(s,bend,L){
 if(!(bend>0&&bend<L&&s>0&&s<L))return s;
 const d=s-bend, w=Math.min(.48,bend,L-bend);
 if(Math.abs(d)>=w)return s;
 return s-.28*d*(1-(d/w)**2)**3;
}
export function bendCatalogSheer""")
 c=once(c,'const length=path.getLength(),tiles=', 'const length=path.getLength(),bend=path.curves[0].getLength()+path.curves[1].getLength()/2,tiles=')
 c=once(c,'const u=v.s/length,center=', 'const u=cornerStation(v.s,bend,length)/length,center=')
 c=once(c,'const length=path.getLength(),height=', 'const length=path.getLength(),bend=path.curves[0].getLength()+path.curves[1].getLength()/2,height=')
 c=once(c,'const u=i/cols,s=u*length,p=', 'const s=i/cols*length,u=cornerStation(s,bend,length)/length,p=')
 p=once(p,'export function installHouseRender({getWalkFrame=',"""export function cornerVoilePrompt(model,state,plan,dio){
 if(plan||dio||!state||!['nano-banana-3','nano-banana-2.1'].includes(model))return '';
 const fabric=state.visible?'Молочный полупрозрачный тюль от потолочной ниши до пола идёт по всей видимой длине обеих стен до самого угла и непрерывно огибает его. Продолжи его вертикальные складки за дубовым откосом до стыка со смежной шторой, без голой полосы стены. Не превращай тюль в плотную ткань.':'Тюль открыт или скрыт, не дорисовывай закрытое полотно.';
 const light=state.lit?'Сохрани включённую подсветку ниши по исходнику.':'Подсветка ниши выключена, не добавляй свечение.';
 return '\\nТолько если виден оконный угол у обеденного стола: '+fabric+' Римская штора остаётся внутри проёма с исходной высотой и шириной. Сохрани видимые портьеры и потолочную нишу. '+light;
}
export function installHouseRender({getCornerVoile=()=>null,getWalkFrame=""")
 p=once(p,'prompt:promptFor(getEvening(),s)+','prompt:promptFor(getEvening(),s)+cornerVoilePrompt(s.model,walkLocked?walkLocked.cornerVoile:getCornerVoile(),getPlan(),getDiorama())+')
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
 if '--check' in sys.argv:print('Checks passed. Nothing written.');return
 if any((web/n).exists() for n in (newcur,newphoto)):raise ValueError('Target name conflict')
 backup=Path('/srv/forma-visual/backups')/('voile-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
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
 print('Installed R38.117 voile1; backup:',backup)
if __name__=='__main__':main()
