#!/usr/bin/env python3
import re,sys,pathlib
src,dst=map(pathlib.Path,sys.argv[1:]);s=src.read_text()
def patch(pattern,callback,label):
 global s
 s,n=re.subn(pattern,callback,s)
 if n!=1: raise SystemExit(f'Guard: {label}: {n} matches; no changes')
if 'forma-house-detail-refine-r53.js' in s:
 patch(r'forma-house-detail-refine-r53\.js(?:\?[^\'"]*)?',lambda m:'forma-house-detail-refine-r54.js?v=1','detail module')
elif 'forma-house-detail-refine-r54.js' not in s:
 patch(r'(<script\s+type=["\']module["\']\s*>)',lambda m:m[0]+"\nimport {refineVitrines,refineHallConsole,refineSwitches} from './forma-house-detail-refine-r54.js?v=1';",'detail module')
 patch(r'houseKitchenDetails\(T,KG,S,root,kitchenOak,plaster,box\)',lambda m:m[0]+';refineVitrines(T,S,root)','kitchen')
 patch(r'applyHouseDecor\(T,parent,\{[^\n]*?\}\)',lambda m:m[0]+';refineHallConsole(T,parent)','console')
 patch(r'r38Electric\s*=\s*buildHouseElectric\(T,root,L\)',lambda m:"ELECTRIC_LAYOUT.forEach(a=>a.color='#f2f2ef');"+m[0]+';refineSwitches(T,r38Electric)','switches')
if 'forma-house-walk-object-edit-r1.js' not in s:
 patch(r'(<script\s+type=["\']module["\']\s*>)',lambda m:m[0]+"\nimport {installWalkObjectEditor} from './forma-house-walk-object-edit-r1.js?v=1';",'object editor import')
 anchor=r'renderer\.setAnimationLoop\(now=>\{'
 code="""const formaWalkObjects=installWalkObjectEditor(T,{view:V,renderer,camera,getRoot:()=>root,isWalking:()=>walking,stopMotion:()=>{walkHeld=0;walkKeys.clear();walkDrag=null;if(typeof joyEnd==='function')joyEnd();},changed:()=>{sun.shadow.needsUpdate=true;houseLightSketch?.invalidate?.();},getLightValues:()=>r38Values,applyLights:r38Apply,toggleLights:r38Toggle,masterOff:r38MasterOff,zoneNames:R38_ZONES,openSettings:o=>{for(let p=o;p;p=p.parent){if(p.userData?.romanShade){romanPanel(p.userData.romanShade);return true}if(p.userData?.r38SwitchGroups?.length||/^Электрика ·/.test(p.name)){ $('r38LightsPanel').hidden=false;return true}if(p.userData?.id&&wins.some(w=>w.id===p.userData.id)){ $('sel').value=p.userData.id;inspect();return true}}return false}});
"""
 patch(anchor,lambda m:code+m[0]+'formaWalkObjects.update(now);','animation hook')
dst.write_text(s)
print('R54 anchors OK')
