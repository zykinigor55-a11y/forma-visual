#!/usr/bin/env python3
import sys,re,pathlib
src,dst=map(pathlib.Path,sys.argv[1:]);s=src.read_text()
if 'forma-house-detail-refine-r53.js' in s: raise SystemExit('R53 already present')
def patch(pattern,callback,label):
 global s
 s,n=re.subn(pattern,callback,s)
 if n!=1: raise SystemExit(f'Guard: {label}: {n} matches; no changes')
patch(r'(<script\s+type=["\']module["\']\s*>)',lambda m:m[0]+"\nimport {refineVitrines,refineHallConsole,refineSwitches} from './forma-house-detail-refine-r53.js?v=1';", 'module')
patch(r'houseKitchenDetails\(T,KG,S,root,kitchenOak,plaster,box\)',lambda m:m[0]+';refineVitrines(T,S,root)','kitchen')
patch(r'applyHouseDecor\(T,parent,\{[^\n]*?\}\)',lambda m:m[0]+';refineHallConsole(T,parent)','console')
patch(r'r38Electric\s*=\s*buildHouseElectric\(T,root,L\)',lambda m:"ELECTRIC_LAYOUT.forEach(a=>a.color='#f2f2ef');"+m[0]+';refineSwitches(T,r38Electric)','switches')
dst.write_text(s)
print('R53 anchors OK')
